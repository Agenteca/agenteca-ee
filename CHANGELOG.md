# Changelog

This project follows [Semantic Versioning](https://semver.org/) and the
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

## [Unreleased]

## [1.0.0-rc.3] - 2026-12-31

To install over 1.0.0-rc.2 or 1.0.0-rc.1: unpack it over the folder, then `./update.sh`.

### Security

- The site uses newer versions of its libraries (Astro 7, `domutils`, `css-what`), whose earlier versions have known vulnerabilities.
- When a page cannot be served, the log of the front server (Caddy) no longer keeps the address of the visitor nor the words of the search.

### Added

- The page of a skill, and the page that asks before an installation, say which parts are not installed, such as the automations that start a program of the extension. The workflows of an extension are installed for Claude Code (`ahub` 0.15.0 or later).

### Fixed

- A server or a site that no longer answers, without having stopped, is started again by itself after two to three minutes.
- `backup.sh` erases the copies after the number of days asked: they stayed up to two days more.

### Changed

- `update.sh` loads the images of the new version only, not again those of the versions installed before. Their files, in `images/`, can be erased.

## [1.0.0-rc.2] - 2026-12-28

To install over 1.0.0-rc.1: unpack it over the folder, then `./update.sh`.

### Changed

- A computer is connected to the site with one command, or from the Agenteca app, VS Code or a JetBrains IDE with no terminal. The authority of the company is taken from the certificate store of the computer. The page of each skill shows these steps.
- When Agenteca does not start, `install.sh` and `update.sh` show the last lines of every container, not only those of the server.

### Fixed

- `install.sh`, `update.sh` and `restore.sh` open the site before they say that it is ready. With a key that was not the one of the certificate, they said so while the site was closed. They also warn when the certificate is not for this address, or ends soon.
- After the certificate of the site or the authority of the company was replaced, `./install.sh` kept the old one until the next start.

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
