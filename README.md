# agenteca-ee: Agenteca on a machine of your company

Installs the whole Agenteca site on a machine of a company, with Docker. Its people sign in with their work account, its directory says who comes in and who is in which group, and its administrators link the repositories of its own git and choose who sees what.

It is free, and free software, like the rest of Agenteca: no subscription, no license key, nothing kept for customers.

> **This is a trial version.** It has been tried on one machine, with one real directory: see [what has been tried](#what-has-been-tried) before you count on it.

## Install

1. Download the archive of the last version, `agenteca-company-<version>.tar.gz`, about 240 MB, from the [releases](https://github.com/Agenteca/agenteca-ee/releases).
2. Unpack it on the machine of your company: `tar -xzf agenteca-company-<version>.tar.gz`.
3. Follow its README, which is [`install/README.md`](install/README.md).

You can also make the archive yourself, on a Linux machine with Docker and access to the Internet:

```bash
for name in core server web ee; do git clone https://github.com/Agenteca/agenteca-$name; done
./agenteca-ee/tools/pack.sh 1.0.0-rc.3
```

## What is here

- [`install/`](install/README.md): what a company receives. The settings, the start, the backup, the restoration, the update, and the guides for its [directory](install/docs/directory.md), its [git](install/docs/git.md) and the [computers](install/docs/computers.md) of its people.
- `tools/pack.sh <version>`: makes the archive to give them, with the images inside, from the sources of [agenteca-core](https://github.com/Agenteca/agenteca-core), [agenteca-server](https://github.com/Agenteca/agenteca-server) and [agenteca-web](https://github.com/Agenteca/agenteca-web) side by side. The machine of the company then needs no access to the Internet.

The code of the site and of the server is in their own repositories: this one only installs them.

## What has been tried

From the archive, on one Linux machine: installation, sign-in with Keycloak 26.8 and with another OpenID Connect server, teams that follow the groups of the directory, who sees what, removal of a person, `ahub`, the desktop app, the extension for VS Code and the plugin for JetBrains, backup, restoration on a new machine, update from the version before, return to it, and a server and a site that freeze: they are back in less than three minutes.

Not tried yet: a real Microsoft Entra ID, Okta or Google Workspace, a real company GitLab or Bitbucket, a certificate from Let's Encrypt, a machine that is not x86-64, computers with Windows or macOS and a certificate signed by the company. If you try one of them, [tell us how it went](https://github.com/Agenteca/agenteca-ee/issues).

## Checks

```bash
shellcheck -x -P SCRIPTDIR install/*.sh tools/*.sh
```

## License

[AGPL-3.0](LICENSE), like the server and the site.
