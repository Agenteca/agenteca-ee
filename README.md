# agenteca-ee — Agenteca Enterprise (squelette)

Fonctions premium d'Agenteca : SSO (OIDC, SAML), approvisionnement SCIM, rôles personnalisés, droits par équipe et par dossier, journal d'audit, validation avant publication, politiques d'organisation.

> **Ce dépôt est un squelette.** Il définit les interfaces et se branche sur le serveur, mais **aucune fonction premium n'est implémentée**. L'installer ne change aucune décision d'accès.

Licence : propriétaire — voir [LICENSE.md](LICENSE.md) (version 1.0, rédigée sans relecture par un juriste). Ce dépôt n'est pas un logiciel libre : le code se lit et s'essaie librement, l'usage en production demande un abonnement.

## Comment il se branche

`agenteca-server` expose cinq points d'extension et tente, au démarrage, de charger `@agenteca/ee`. S'il est installé, sa fonction `register()` est appelée. S'il est absent, le serveur fonctionne normalement avec ses implémentations par défaut (comptes locaux, trois rôles).

Aujourd'hui, `register()` renvoie seulement le nom de l'édition (`enterprise-skeleton`) : il ne remplace ni l'authentification, ni la politique d'accès, ni le circuit de publication.

## État de chaque fonction

| Fonction | Fichier | Standard | État |
|---|---|---|---|
| SSO | `src/sso.ts` | OIDC, SAML 2.0 | Types de configuration. `SsoAuthProvider` n'authentifie personne et rend la main à l'authentification locale. |
| Approvisionnement | `src/scim.ts` | SCIM 2.0 (RFC 7643, 7644) | Types. Les routes `/scim/v2/*` répondent 501. |
| Rôles personnalisés, droits par équipe et dossier | `src/access.ts` | — | Modèle (`CustomRole`, `Team`, `RoleBinding`). `FineGrainedAccessPolicy` délègue entièrement à la politique de base : une attribution déclarée n'accorde rien. |
| Journal d'audit | `src/audit.ts` | — | Interface `AuditLogStore`. Sans magasin, les événements vont au journal de base : rien n'est perdu. |
| Validation avant publication | `src/approval.ts` | — | Règle sans état appliquée (rejet d'un scan bloquant, mise en attente). Le suivi des approbations n'existe pas : un paquet en attente le reste. |
| Politiques d'organisation | `src/policy.ts` | `apm-policy.yml` (OpenAPM §6) | Types et interface `PolicyEngine`. Ni chargement, ni héritage, ni application. |

Règle suivie partout : une fonction non implémentée **échoue visiblement ou ne fait rien**, elle ne prétend jamais protéger.

## Reste à faire avant un premier usage

- Implémenter chaque fonction, à commencer par l'évaluation des `RoleBinding`.
- Vérification de licence (aucune pour l'instant).
- Stockage : tables pour les rôles, équipes, attributions, demandes de validation et journal d'audit.
- Faire relire le texte de licence par un juriste avant la première vente.

## Développement

```bash
npm test
```

Les tests chargent le module par le point d'extension réel du serveur.
