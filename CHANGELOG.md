# Changelog

This project follows [Semantic Versioning](https://semver.org/) and the
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

## [Unreleased]

### Added

- Installation of the whole site on a machine of a company, with Docker (`install/`): sign-in with its directory, its own certificates, backup, restoration and update. `tools/pack.sh` makes the archive, which installs without access to the Internet.

### Changed

- Requires `@agenteca/server` 0.2 (new actions `package.submit` and `report.review`, handled by the base policy).

## [0.1.0] - 2026-11-14

### Added

- Skeleton: interfaces for SSO, SCIM, fine-grained rights, audit, validation before publication, policies.
- Hook into the extension point of `agenteca-server`.
