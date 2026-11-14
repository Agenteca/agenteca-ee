import type { AuthProvider, User } from '@agenteca/server/extensions';

/** Fournisseur d'identité OpenID Connect. */
export interface OidcConfig {
  issuer: string;
  clientId: string;
  /** Nom de la variable d'environnement qui porte le secret : jamais le secret lui-même. */
  clientSecretEnv: string;
  redirectUri: string;
  scopes: string[];
  /** Revendication (claim) qui porte l'adresse de l'utilisateur. */
  emailClaim: string;
  /** Revendication qui porte les groupes, pour la correspondance groupes → rôles. */
  groupsClaim?: string;
}

/** Fournisseur d'identité SAML 2.0. */
export interface SamlConfig {
  entityId: string;
  ssoUrl: string;
  /** Certificat de signature du fournisseur d'identité, au format PEM. */
  idpCertificatePem: string;
  assertionConsumerServiceUrl: string;
  emailAttribute: string;
  groupsAttribute?: string;
}

/** Correspondance entre un groupe de l'annuaire et un rôle Agenteca. */
export interface GroupMapping {
  group: string;
  role: string;
  /** Catalogue concerné ; absent : rôle global. */
  catalog?: string;
}

export interface SsoConfig {
  oidc?: OidcConfig;
  saml?: SamlConfig;
  groupMappings: GroupMapping[];
  /** Désactive la connexion par mot de passe local une fois le SSO en place. */
  disableLocalLogin: boolean;
}

/**
 * Authentification unique. NON IMPLÉMENTÉ : cette classe ne valide aucun jeton
 * et ne reconnaît aucun utilisateur. Elle rend toujours la main au fournisseur
 * suivant (`undefined`), de sorte que l'authentification locale du serveur
 * continue de s'appliquer telle quelle.
 */
export class SsoAuthProvider implements AuthProvider {
  readonly name = 'sso';

  constructor(readonly config: SsoConfig) {}

  async authenticate(_request: Request): Promise<User | null | undefined> {
    return undefined;
  }
}
