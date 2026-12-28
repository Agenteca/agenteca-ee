# agenteca-ee — Agenteca on the machines of a company

Installs the whole Agenteca site on a machine of a company, with Docker: its people sign in with their work account (OpenID Connect), its directory says who comes in and who is in which group, and its administrators link the repositories of its own git. The code of the site and of the server is the one of [agenteca-web](https://github.com/Agenteca/agenteca-web) and [agenteca-server](https://github.com/Agenteca/agenteca-server); this repository holds what installs it.

- [`install/`](install/README.md): what a company receives, with its guides.
- `tools/pack.sh <version>`: makes the archive to give them, with the images inside, from the sources side by side. The machine then needs no access to the Internet.

## The rest of this repository: a skeleton

Premium features of Agenteca: SSO (OIDC, SAML), SCIM provisioning, custom roles, per-team and per-folder rights, audit log, validation before publication, organisation policies.

> **This repository is a skeleton.** It defines the interfaces and plugs into the server, but **no premium feature is implemented**. Installing it changes no access decision.

License: proprietary — see [LICENSE.md](LICENSE.md) (French, binding) and its [English translation](LICENSE.en.md) (version 1.0, written without review by a lawyer). This repository is not free software: the code can be read and tried freely, production use requires a subscription.

## How it plugs in

`agenteca-server` exposes five extension points and, at start-up, tries to load `@agenteca/ee`. If it is installed, its `register()` function is called. If it is absent, the server works normally with its default implementations (local accounts, three roles).

Today, `register()` only returns the name of the edition (`enterprise-skeleton`): it replaces neither authentication, nor the access policy, nor the publication workflow.

## Status of each feature

| Feature                                      | File              | Standard                      | Status                                                                                                                                           |
| -------------------------------------------- | ----------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| SSO                                          | `src/sso.ts`      | OIDC, SAML 2.0                | Configuration types. `SsoAuthProvider` authenticates nobody and hands over to local authentication.                                              |
| Provisioning                                 | `src/scim.ts`     | SCIM 2.0 (RFC 7643, 7644)     | Types. The `/scim/v2/*` routes answer 501.                                                                                                       |
| Custom roles, per-team and per-folder rights | `src/access.ts`   | —                             | Model (`CustomRole`, `Team`, `RoleBinding`). `FineGrainedAccessPolicy` delegates entirely to the base policy: a declared binding grants nothing. |
| Audit log                                    | `src/audit.ts`    | —                             | `AuditLogStore` interface. Without a store, events go to the base log: nothing is lost.                                                          |
| Validation before publication                | `src/approval.ts` | —                             | Stateless rule applied (rejection on a blocking scan, holding). Tracking of approvals does not exist: a held package stays held.                 |
| Organisation policies                        | `src/policy.ts`   | `apm-policy.yml` (OpenAPM §6) | Types and `PolicyEngine` interface. No loading, inheritance or enforcement.                                                                      |

Rule followed everywhere: a feature that is not implemented **fails visibly or does nothing**; it never pretends to protect.

## Left to do before a first use

- Implement each feature, starting with the evaluation of `RoleBinding`s.
- License check (none for now).
- Storage: tables for roles, teams, bindings, validation requests and the audit log.
- Have the license text reviewed by a lawyer before the first sale.

## Development

```bash
npm test
```

The tests load the module through the server's real extension point.
