import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { MetricsService } from '../metrics/metrics.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { SearchNotesDto } from './dto/search-notes.dto';
import { NoteResponseDto } from './dto/note-response.dto';
import { Note, Prisma } from '@prisma/client';

@Injectable()
export class NotesService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private metrics: MetricsService,
  ) {}

  async create(
    userId: number,
    createNoteDto: CreateNoteDto,
  ): Promise<NoteResponseDto> {
    const note = await this.prisma.note.create({
      data: {
        title: createNoteDto.title,
        content: createNoteDto.content,
        tags: createNoteDto.tags || [],
        userId,
      },
    });

    // Invalidate user's notes cache
    await this.invalidateUserNotesCache(userId);

    // Record metrics
    this.metrics.recordNoteCreated();

    return this.mapToResponseDto(note);
  }

  async findAll(
    userId: number,
    searchDto: SearchNotesDto,
  ): Promise<{
    notes: NoteResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { search, tags, page = 1, limit = 10 } = searchDto;
    const skip = (page - 1) * limit;

    // Create cache key
    const cacheKey = `notes:${userId}:${JSON.stringify({ search, tags, page, limit })}`;

    // Try to get from cache
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // Build where clause
    const where: Prisma.NoteWhereInput = { userId };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (tags && tags.length > 0) {
      where.tags = {
        hasSome: tags,
      };
    }

    // Execute query
    const [notes, total] = await Promise.all([
      this.prisma.note.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.note.count({ where }),
    ]);

    const result = {
      notes: notes.map((note) => this.mapToResponseDto(note)),
      total,
      page,
      limit,
    };

    // Cache the result for 5 minutes
    await this.redis.setex(cacheKey, 300, JSON.stringify(result));

    return result;
  }

  async findOne(userId: number, id: number): Promise<NoteResponseDto> {
    const note = await this.prisma.note.findUnique({
      where: { id },
    });

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    if (note.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.mapToResponseDto(note);
  }

  async update(
    userId: number,
    id: number,
    updateNoteDto: UpdateNoteDto,
  ): Promise<NoteResponseDto> {
    const existingNote = await this.prisma.note.findUnique({
      where: { id },
    });

    if (!existingNote) {
      throw new NotFoundException('Note not found');
    }

    if (existingNote.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const note = await this.prisma.note.update({
      where: { id },
      data: updateNoteDto,
    });

    // Invalidate user's notes cache
    await this.invalidateUserNotesCache(userId);

    // Record metrics
    this.metrics.recordNoteUpdated();

    return this.mapToResponseDto(note);
  }

  async remove(userId: number, id: number): Promise<void> {
    const existingNote = await this.prisma.note.findUnique({
      where: { id },
    });

    if (!existingNote) {
      throw new NotFoundException('Note not found');
    }

    if (existingNote.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.note.delete({
      where: { id },
    });

    // Invalidate user's notes cache
    await this.invalidateUserNotesCache(userId);

    // Record metrics
    this.metrics.recordNoteDeleted();
  }

  async getTags(userId: number): Promise<string[]> {
    const cacheKey = `tags:${userId}`;

    // Try to get from cache
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // Get all notes for the user and extract unique tags
    const notes = await this.prisma.note.findMany({
      where: { userId },
      select: { tags: true },
    });

    const allTags = notes.flatMap((note: Note) => note.tags);
    const uniqueTags = [...new Set(allTags)].sort();

    // Cache for 10 minutes
    await this.redis.setex(cacheKey, 600, JSON.stringify(uniqueTags));

    return uniqueTags;
  }

  private async invalidateUserNotesCache(userId: number): Promise<void> {
    // Get all cache keys for this user's notes
    const pattern = `notes:${userId}:*`;
    const keys = await this.redis.keys(pattern);

    if (keys.length > 0) {
      await this.redis.del(...keys);
    }

    // Also invalidate tags cache
    await this.redis.del(`tags:${userId}`);
  }

  private mapToResponseDto(note: Note): NoteResponseDto {
    return {
      id: note.id,
      title: note.title,
      content: note.content,
      tags: note.tags,
      userId: note.userId,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    };
  }
}
