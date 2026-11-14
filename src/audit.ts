import type { AuditEvent, AuditSink } from '@agenteca/server/extensions';

export interface AuditQuery {
  from?: string;
  to?: string;
  actor?: string;
  action?: string;
  limit?: number;
}

/** Stockage durable et interrogeable du journal d'audit. */
export interface AuditLogStore {
  append(event: AuditEvent): Promise<void>;
  query(query: AuditQuery): Promise<AuditEvent[]>;
  /** Exporte vers un système tiers (SIEM), au format JSON Lines. */
  export(query: AuditQuery): AsyncIterable<string>;
}

/**
 * Journal d'audit persistant. Sans magasin fourni, il délègue au journal de
 * base du serveur (sortie standard) : aucun événement n'est perdu.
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
