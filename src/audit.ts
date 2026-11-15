import type { AuditEvent, AuditSink } from '@agenteca/server/extensions';

export interface AuditQuery {
  from?: string;
  to?: string;
  actor?: string;
  action?: string;
  limit?: number;
}

/** Durable, queryable storage of the audit log. */
export interface AuditLogStore {
  append(event: AuditEvent): Promise<void>;
  query(query: AuditQuery): Promise<AuditEvent[]>;
  /** Exports to a third-party system (SIEM), in JSON Lines format. */
  export(query: AuditQuery): AsyncIterable<string>;
}

/**
 * Persistent audit log. Without a store, it delegates to the
 * server's base log (standard output): no event is lost.
 */
export class PersistentAuditSink implements AuditSink {
  constructor(
    private readonly fallback: AuditSink,
    private readonly store?: AuditLogStore,
  ) {}

  async record(event: AuditEvent): Promise<void> {
    if (this.store) await this.store.append(event);
    else await this.fallback.record(event);
  }
}
