import type { ServerExtensions } from '@agenteca/server/extensions';

export * from './access.js';
export * from './approval.js';
export * from './audit.js';
export * from './policy.js';
export * from './scim.js';
export * from './sso.js';

export const EE_VERSION = '0.1.0';

/**
 * Entry point called by agenteca-server at start-up.
 *
 * SKELETON: no premium feature is active. `register` replaces neither
 * the authentication, nor the access policy, nor the publication workflow of the
 * server: installing this module changes no access decision. It only
 * signals its presence through the name of the edition.
 */
export function register(_base: ServerExtensions): Partial<ServerExtensions> {
  return { edition: 'enterprise-skeleton' };
}
