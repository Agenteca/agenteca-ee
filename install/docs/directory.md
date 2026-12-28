# Your directory

Agenteca recognises people with OpenID Connect. Register an application in your directory:

- type: **web application**, confidential, with a client secret;
- sign-in with the authorization code (Agenteca always adds PKCE);
- redirect address: `<AGENTECA_ADDRESS>/auth/company/callback`, for example `https://agenteca.your-company.com/auth/company/callback`.

Then copy into `.env` the issuer, the client ID and the client secret.

**Who comes in**: everyone whom your directory lets into this application. Limit it there to the right people, or name a group in `AGENTECA_OIDC_MEMBER_GROUP`: only its people then come in, with the administrators. Someone who leaves this group is refused at their next sign-in, which also closes what they had open.

Agenteca reads the name, the address and the groups of the person who signs in, at that moment. It does not read the rest of your directory, and never sees a password.

**Groups** serve twice: `AGENTECA_OIDC_ADMIN_GROUP` says who administers, and a team of the site can be a group. The directory has to send them, in the claim `groups` unless `AGENTECA_OIDC_GROUPS_CLAIM` says otherwise. Change someone's groups in the directory: it applies at their next sign-in.

If someone cannot sign in, `docker compose logs server` says why, on the lines `auth.company`.

Agenteca has been tried with Keycloak 26.8, following the steps below. It has not been tried yet with the three others: take their steps as a guide, and the documentation of your directory as the reference. Tell us what differs.

## Microsoft Entra ID

| Setting                     | Value                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `AGENTECA_OIDC_ISSUER`      | `https://login.microsoftonline.com/<tenant ID>/v2.0`, never `common` or `organizations` |
| `AGENTECA_OIDC_ADMIN_GROUP` | the **object ID** of the group, not its name                                            |

1. App registrations > New registration, accounts in this directory only, platform **Web** with the redirect address.
2. Certificates & secrets > New client secret. Note its end date: nobody can sign in after it.
3. Token configuration > Add groups claim > **Groups assigned to the application**, then Add optional claim > ID > `email`.
4. Enterprise applications > your application > Properties: **Assignment required**, then Users and groups: add the groups that may come in.

- Entra sends the identifiers of the groups, not their names: a team of the site is given the identifier.
- Give administrators by group: Entra does not say whether it has checked an address, so `AGENTECA_OIDC_ADMINS` does not work with it.
- With « Security groups » instead of « Groups assigned to the application », Entra stops sending the groups of someone who is in about 200 of them: this person would then be in no team.

## Okta

| Setting                | Value                             |
| ---------------------- | --------------------------------- |
| `AGENTECA_OIDC_ISSUER` | `https://<your company>.okta.com` |
| `AGENTECA_OIDC_SCOPES` | `openid profile email groups`     |

1. Applications > Create App Integration > OIDC, **Web Application**, with the redirect address.
2. Assignments: the groups that may come in.
3. Sign On > OpenID Connect ID Token > Groups claim: `groups`, with a filter that keeps the useful groups.

## Keycloak

| Setting                      | Value                                                                 |
| ---------------------------- | --------------------------------------------------------------------- |
| `AGENTECA_OIDC_ISSUER`       | `https://<host>/realms/<realm>`                                       |
| `AGENTECA_OIDC_ADMIN_GROUP`  | the group with its path, for example `/it-admins`                     |
| `AGENTECA_OIDC_MEMBER_GROUP` | the same, for example `/agenteca`: otherwise the whole realm comes in |

1. Clients > Create client: type OpenID Connect, a client ID, for example `agenteca`.
2. Capability config: **Client authentication** on, **Require PKCE** on with the method S256, and « Standard flow » alone.
3. Login settings > Valid redirect URIs: the redirect address. Save. The secret is on the tab Credentials.
4. Tab Client scopes > `agenteca-dedicated` > Configure a new mapper > **Group Membership**: name `groups`, token claim name `groups`. Leave « Full group path » **on**.

- With « Full group path » on, the groups are written with their path (`/it-admins`, `/france/support`): write them so in `.env` and in the teams of the site. With it off, a group of the same name anywhere in the tree would count as this one, and whoever can make a sub-group could name administrators.
- For `AGENTECA_OIDC_ADMINS`, the address of the person must be marked as verified.

## Google Workspace

| Setting                 | Value                                                          |
| ----------------------- | -------------------------------------------------------------- |
| `AGENTECA_OIDC_ISSUER`  | `https://accounts.google.com`                                  |
| `AGENTECA_OIDC_DOMAINS` | the domain of your company: anyone in the world has an account |
| `AGENTECA_OIDC_ADMINS`  | the addresses of the administrators                            |

In Google Cloud, Google Auth Platform: audience **Internal**, then a client of the type Web application with the redirect address. Google does not send the groups: the people of each team are chosen on the site.

## If it does not work

- « This machine does not reach your directory », with a word about a certificate: put the authority of your company in `authorities/`, then `./install.sh`.
- The directory refuses before coming back to the site: the redirect address is not exactly the same in both.
- « This account is not one of … »: the domain is not in `AGENTECA_OIDC_DOMAINS`, or the directory does not say it has checked the address.
- Nobody administers: the group is not sent, or it is written otherwise. The page « Teams » suggests the groups that the server has received, once an administrator is in; until then, `AGENTECA_OIDC_ADMINS` helps out, except with Entra.
- The rest is in `docker compose logs server`.
