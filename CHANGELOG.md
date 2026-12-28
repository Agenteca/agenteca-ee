# Changelog

This project follows [Semantic Versioning](https://semver.org/) and the
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

## [Unreleased]

### Added

- Installation of the whole site on a machine of a company, with Docker (`install/`): sign-in with its directory, its own certificates, backup, restoration and update. `tools/pack.sh` makes the archive, which installs without access to the Internet.

### Changed

- The license is now the AGPL-3.0, like the server and the site. No use requires a subscription any more.

### Removed

- The skeleton of the premium features, which did nothing. The private spaces and their teams are in the free server.

## [0.1.0] - 2026-11-14

### Added

- Skeleton: interfaces for SSO, SCIM, fine-grained rights, audit, validation before publication, policies.
- Hook into the extension point of `agenteca-server`.
