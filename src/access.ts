import type { AccessPolicy, Action, CatalogRef, Role, User } from '@agenteca/server/extensions';

/** Rôle personnalisé : un nom et la liste des actions qu'il autorise. */
export interface CustomRole {
  name: string;
  description?: string;
  actions: Action[];
}

/** Sujet d'un droit : un utilisateur ou une équipe. */
export type Subject = { kind: 'user'; email: string } | { kind: 'team'; name: string };

/** Portée d'un droit : tout, un catalogue, ou un dossier de paquets dans un catalogue. */
export type Scope =
  | { kind: 'global' }
  | { kind: 'catalog'; slug: string }
  | { kind: 'folder'; catalog: string; pathPrefix: string };

/** Attribution d'un rôle à un sujet sur une portée. */
export interface RoleBinding {
  subject: Subject;
  role: string;
  scope: Scope;
}

export interface Team {
  name: string;
  members: string[];
}

export interface AccessModel {
  roles: CustomRole[];
  teams: Team[];
  bindings: RoleBinding[];
}

/**
 * Droits fins par équipe et par dossier. NON IMPLÉMENTÉ : cette politique
 * délègue intégralement à la politique de base du serveur. Tant que
 * l'évaluation des `RoleBinding` n'est pas écrite, elle n'accorde rien de plus
 * et ne retire rien : elle ne doit pas être présentée comme un contrôle d'accès.
 */
export class FineGrainedAccessPolicy implements AccessPolicy {
  constructor(
    private readonly base: AccessPolicy,
    readonly model: AccessModel = { roles: [], teams: [], bindings: [] },
  ) {}

  can(user: User | null, action: Action, catalog?: CatalogRef, membershipRole?: Role): boolean {
    return this.base.can(user, action, catalog, membershipRole);
  }
}
