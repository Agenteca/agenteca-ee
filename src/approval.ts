import type { PublishGate, PublishRequest } from '@agenteca/server/extensions';

export type ApprovalState = 'pending' | 'approved' | 'rejected';

/** Validation rule: who must approve what. */
export interface ApprovalRule {
  /** Catalog concerned; absent: all of them. */
  catalog?: string;
  /** Nombre d'approbations requises. */
  requiredApprovals: number;
  /** Roles allowed to approve. */
  approverRoles: string[];
  /** A version whose scan is blocking cannot be approved. */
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

/** Store of the pending validation requests. */
export interface ApprovalStore {
  create(request: Omit<ApprovalRequest, 'id' | 'state' | 'approvals'>): Promise<ApprovalRequest>;
  approve(id: string, by: string): Promise<ApprovalRequest>;
  reject(id: string, by: string, reason: string): Promise<ApprovalRequest>;
  list(state?: ApprovalState): Promise<ApprovalRequest[]>;
}

/**
 * Validation workflow before publication. Only the stateless rule is
 * applied here: a package with a blocking scan is rejected if the rule asks for it,
 * everything else is held. Tracking of approvals (ApprovalStore)
 * is not implemented: a "held" package stays held.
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
      return { decision: 'reject', reason: 'the security scan found a critical problem' };
    }
    return rule.requiredApprovals > 0 ? { decision: 'pending' } : { decision: 'publish' };
  }
}
