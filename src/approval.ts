import type { PublishGate, PublishRequest } from '@agenteca/server/extensions';

export type ApprovalState = 'pending' | 'approved' | 'rejected';

/** Règle de validation : qui doit approuver quoi. */
export interface ApprovalRule {
  /** Catalogue concerné ; absent : tous. */
  catalog?: string;
  /** Nombre d'approbations requises. */
  requiredApprovals: number;
  /** Rôles autorisés à approuver. */
  approverRoles: string[];
  /** Une version dont le scan est bloquant ne peut pas être approuvée. */
  rejectOnBlockedScan: boolean;
}

export interface ApprovalRequest {
  id: string;
  packageName: string;
  source: string;
  catalog: string;
  requestedBy: string;
  state: ApprovalState;
  approvals: Array<{ by: string; at: string }>;
  reason?: string;
}

/** Magasin des demandes de validation en cours. */
export interface ApprovalStore {
  create(request: Omit<ApprovalRequest, 'id' | 'state' | 'approvals'>): Promise<ApprovalRequest>;
  approve(id: string, by: string): Promise<ApprovalRequest>;
  reject(id: string, by: string, reason: string): Promise<ApprovalRequest>;
  list(state?: ApprovalState): Promise<ApprovalRequest[]>;
}

/**
 * Circuit de validation avant publication. Seule la règle sans état est
 * appliquée ici : un paquet au scan bloquant est rejeté si la règle le demande,
 * tout le reste est mis en attente. Le suivi des approbations (ApprovalStore)
 * n'est pas implémenté : un paquet « en attente » le reste.
 */
export class ApprovalWorkflow implements PublishGate {
  constructor(readonly rules: ApprovalRule[]) {}

  ruleFor(catalog: string): ApprovalRule | undefined {
    return this.rules.find((r) => r.catalog === catalog) ?? this.rules.find((r) => r.catalog === undefined);
  }

  async review(
    request: PublishRequest,
  ): Promise<{ decision: 'publish' | 'pending' | 'reject'; reason?: string }> {
    const rule = this.ruleFor(request.catalog.slug);
    if (!rule) return { decision: 'publish' };
    if (rule.rejectOnBlockedScan && request.scanBlocked) {
      return { decision: 'reject', reason: 'le scan de sécurité a relevé un problème critique' };
    }
    return rule.requiredApprovals > 0 ? { decision: 'pending' } : { decision: 'publish' };
  }
}
