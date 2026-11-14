import type { ProvisioningSource } from '@agenteca/server/extensions';

/** Sous-ensemble des ressources SCIM 2.0 (RFC 7643) utiles à Agenteca. */
export interface ScimUser {
  id: string;
  userName: string;
  active: boolean;
  emails: Array<{ value: string; primary?: boolean }>;
  externalId?: string;
}

export interface ScimGroup {
  id: string;
  displayName: string;
  members: Array<{ value: string }>;
}

export interface ScimConfig {
  /** Nom de la variable d'environnement qui porte le jeton du fournisseur d'identité. */
  bearerTokenEnv: string;
  basePath: string;
}

/** Application minimale attendue pour monter des routes (compatible avec Hono). */
interface Mountable {
  all(path: string, handler: (c: { json(body: unknown, status: number): Response }) => Response): unknown;
}

/**
 * Approvisionnement SCIM 2.0 (RFC 7644). NON IMPLÉMENTÉ : les routes existent
 * et répondent 501, pour qu'un annuaire mal configuré échoue visiblement au
 * lieu de croire que ses comptes sont synchronisés.
 */
export class ScimProvisioning implements ProvisioningSource {
  readonly name = 'scim';

  constructor(
    readonly config: ScimConfig = { bearerTokenEnv: 'AGENTECA_SCIM_TOKEN', basePath: '/scim/v2' },
  ) {}

  mount(app: unknown): void {
    (app as Mountable).all(`${this.config.basePath}/*`, (c) =>
      c.json(
        {
          schemas: ['urn:ietf:params:scim:api:messages:2.0:Error'],
          status: '501',
          detail: 'SCIM n’est pas encore implémenté dans cette version.',
        },
        501,
      ),
    );
  }
}
