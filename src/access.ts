import type { AccessPolicy, Action, CatalogRef, Role, User } from '@agenteca/server/extensions';

/** Custom role: a name and the list of actions it allows. */
export interface CustomRole {
  name: string;
  description?: string;
  actions: Action[];
}

/** Subject of a right: a user or a team. */
export type Subject = { kind: 'user'; email: string } | { kind: 'team'; name: string };

/** Scope of a right: everything, a catalog, or a folder of packages in a catalog. */
export type Scope =
  | { kind: 'global' }
  | { kind: 'catalog'; slug: string }
  | { kind: 'folder'; catalog: string; pathPrefix: string };

/** Binding of a role to a subject on a scope. */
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
 * Fine-grained rights per team and per folder. NOT IMPLEMENTED: this policy
 * delegates entirely to the base policy of the server. As long as the
 * evaluation of `RoleBinding`s is not written, it grants nothing more
 * and removes nothing: it must not be presented as an access control.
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
