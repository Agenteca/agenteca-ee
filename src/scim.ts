import type { ProvisioningSource } from '@agenteca/server/extensions';

/** Subset of the SCIM 2.0 resources (RFC 7643) useful to Agenteca. */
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
  /** Name of the environment variable that carries the identity provider's token. */
  bearerTokenEnv: string;
  basePath: string;
}

/** Minimal application expected to mount routes (compatible with Hono). */
interface Mountable {
  all(path: string, handler: (c: { json(body: unknown, status: number): Response }) => Response): unknown;
}

/**
 * SCIM 2.0 provisioning (RFC 7644). NOT IMPLEMENTED: the routes exist
 * and answer 501, so that a misconfigured directory fails visibly instead
 * of believing its accounts are synchronised.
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
          detail: 'SCIM is not implemented yet in this version.',
        },
        501,
      ),
    );
  }
}
