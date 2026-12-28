# Changelog

This project follows [Semantic Versioning](https://semver.org/) and the
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

## [Unreleased]

### Changed

- A computer is connected to the site with one command, or from the Agenteca app, VS Code or a JetBrains IDE with no terminal. The authority of the company is taken from the certificate store of the computer.

## [1.0.0-rc.1] - 2026-12-28

First version to install, for a trial.

### Added

- Installation of the whole site on a machine of a company, with Docker (`install/`): sign-in with its directory, its own certificates, backup, restoration and update. `tools/pack.sh` makes the archive, which installs without access to the Internet.
- `AGENTECA_OIDC_MEMBER_GROUP`: only the people of this group of the directory come in, with the administrators.
- Guide for Keycloak followed and corrected with Keycloak 26.8: the groups are sent with their path, so that two groups of the same name are never taken for one another.

### Changed

- The license is now the AGPL-3.0, like the server and the site. No use requires a subscription any more.

### Removed

- The skeleton of the premium features, which did nothing. The private spaces and their teams are in the free server.

## [0.1.0] - 2026-11-14

### Added

- Skeleton: interfaces for SSO, SCIM, fine-grained rights, audit, validation before publication, policies.
- Hook into the extension point of `agenteca-server`.
