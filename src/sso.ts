import type { AuthProvider, User } from '@agenteca/server/extensions';

/** OpenID Connect identity provider. */
export interface OidcConfig {
  issuer: string;
  clientId: string;
  /** Name of the environment variable that carries the secret: never the secret itself. */
  clientSecretEnv: string;
  redirectUri: string;
  scopes: string[];
  /** Claim that carries the user's address. */
  emailClaim: string;
  /** Claim that carries the groups, for the groups → roles mapping. */
  groupsClaim?: string;
}

/** SAML 2.0 identity provider. */
export interface SamlConfig {
  entityId: string;
  ssoUrl: string;
  /** Signing certificate of the identity provider, in PEM format. */
  idpCertificatePem: string;
  assertionConsumerServiceUrl: string;
  emailAttribute: string;
  groupsAttribute?: string;
}

/** Mapping between a directory group and an Agenteca role. */
export interface GroupMapping {
  group: string;
  role: string;
  /** Catalog concerned; absent: global role. */
  catalog?: string;
}

export interface SsoConfig {
  oidc?: OidcConfig;
  saml?: SamlConfig;
  groupMappings: GroupMapping[];
  /** Disables local password sign-in once SSO is in place. */
  disableLocalLogin: boolean;
}

/**
 * Single sign-on. NOT IMPLEMENTED: this class validates no token
 * and recognises no user. It always hands over to the next
 * provider (`undefined`), so that the server's local authentication
 * keeps applying unchanged.
 */
export class SsoAuthProvider implements AuthProvider {
  readonly name = 'sso';

  constructor(readonly config: SsoConfig) {}

  async authenticate(_request: Request): Promise<User | null | undefined> {
    return undefined;
  }
}
