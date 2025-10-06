import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
      log: [
        { level: 'error', emit: 'stdout' },
        { level: 'info', emit: 'stdout' },
        { level: 'warn', emit: 'stdout' },
      ],
      errorFormat: 'pretty',
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      console.log('✅ Database connected successfully');
    } catch (error) {
      console.error('❌ Failed to connect to database:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
      console.log('✅ Database disconnected successfully');
    } catch (error) {
      console.error('❌ Error disconnecting from database:', error);
    }
  }

  async checkConnection() {
    try {
      await this.$queryRaw`SELECT 1`;
      return { status: 'connected', timestamp: new Date().toISOString() };
    } catch (error) {
      console.error('❌ Database health check failed:', error);
      return {
        status: 'disconnected',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      };
    }
  }

  async ensureConnected() {
    try {
      await this.$queryRaw`SELECT 1`;
    } catch {
      console.warn('⚠️ Lost DB connection, reconnecting...');
      await this.$disconnect();
      await this.$connect();
      console.log('✅ Reconnected to database');
    }
  }
}
