export class NoteResponseDto {
  id: number;
  title: string;
  content: string | null;
  tags: string[];
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}
