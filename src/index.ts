import type { ServerExtensions } from '@agenteca/server/extensions';

export * from './access.js';
export * from './approval.js';
export * from './audit.js';
export * from './policy.js';
export * from './scim.js';
export * from './sso.js';

export const EE_VERSION = '0.1.0';

/**
 * Point d'entrée appelé par agenteca-server au démarrage.
 *
 * SQUELETTE : aucune fonction premium n'est active. `register` ne remplace ni
 * l'authentification, ni la politique d'accès, ni le circuit de publication du
 * serveur : installer ce module ne change aucune décision d'accès. Il signale
 * seulement sa présence par le nom de l'édition.
 */
export function register(_base: ServerExtensions): Partial<ServerExtensions> {
  return { edition: 'enterprise-skeleton' };
}
