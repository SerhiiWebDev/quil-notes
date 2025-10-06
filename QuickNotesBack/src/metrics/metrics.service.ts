import { Injectable } from '@nestjs/common';
import {
  register,
  collectDefaultMetrics,
  Counter,
  Histogram,
} from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly httpRequestDuration: Histogram<string>;
  private readonly httpRequestTotal: Counter<string>;
  private readonly notesCreated: Counter<string>;
  private readonly notesUpdated: Counter<string>;
  private readonly notesDeleted: Counter<string>;

  constructor() {
    // Enable default metrics collection
    collectDefaultMetrics({ register });

    // HTTP request metrics
    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.1, 0.5, 1, 2, 5],
    });

    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
    });

    // Notes metrics
    this.notesCreated = new Counter({
      name: 'notes_created_total',
      help: 'Total number of notes created',
    });

    this.notesUpdated = new Counter({
      name: 'notes_updated_total',
      help: 'Total number of notes updated',
    });

    this.notesDeleted = new Counter({
      name: 'notes_deleted_total',
      help: 'Total number of notes deleted',
    });

    // Register all metrics
    register.registerMetric(this.httpRequestDuration);
    register.registerMetric(this.httpRequestTotal);
    register.registerMetric(this.notesCreated);
    register.registerMetric(this.notesUpdated);
    register.registerMetric(this.notesDeleted);
  }

  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    duration: number,
  ) {
    this.httpRequestDuration
      .labels(method, route, statusCode.toString())
      .observe(duration);

    this.httpRequestTotal.labels(method, route, statusCode.toString()).inc();
  }

  recordNoteCreated() {
    this.notesCreated.inc();
  }

  recordNoteUpdated() {
    this.notesUpdated.inc();
  }

  recordNoteDeleted() {
    this.notesDeleted.inc();
  }

  async getMetrics(): Promise<string> {
    return register.metrics();
  }
}
