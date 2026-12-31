# Agenteca for your company

The skills and extensions that your company has made for its AI assistants, on a site of its own, on a machine of its own. Your people sign in with their work account; your directory says who comes in and who is in which group; your administrators link the repositories of your git and choose who sees what.

Nothing goes out of your network: this server talks to your directory and to your git, and to nobody else. (With `AGENTECA_CERTIFICATE=public`, it also asks Let's Encrypt for its certificate.)

## What you need

- a Linux machine (x86-64) with 2 processors, 4 GB of memory and 40 GB of disk, with [Docker](https://docs.docker.com/engine/install/) and its compose plugin;
- a name for the site, for example `agenteca.your-company.com`, that leads to this machine, and its certificate;
- an application registered in your directory: Microsoft Entra ID, Okta, Keycloak, Google Workspace, or another one that speaks OpenID Connect. [docs/directory.md](docs/directory.md) says how.

## Install

Unpack the archive where Agenteca will stay, for example `/opt/agenteca`, then, in this folder:

1. `./install.sh` creates the file `.env`. Fill it in: each line is explained there.
2. Put the certificate of the site in `certificates/`, and the authority of your company in `authorities/` if it signs its certificates itself. Each folder has a note that says which files.
3. `./install.sh` again: it checks what you wrote, asks your directory if it answers, and starts everything.

The first person to sign in who is in the group of administrators finds the site empty: they link the repositories, on the page « Repositories » ([docs/git.md](docs/git.md)).

## Every day

| To do                                    | How                                                                     |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| Change a setting                         | Edit `.env`, then `./install.sh`                                        |
| Renew the certificate of the site        | Replace the two files in `certificates/`, then `./install.sh`           |
| Save the data, every night               | `./backup.sh <folder> [days to keep]`, from cron                        |
| Save the key of your access to git, once | `./backup.sh --key <file>`, kept elsewhere than the backups             |
| Put a backup back                        | `./restore.sh <copy.sqlite>`, with the key after it on a new machine    |
| Install a new version                    | Unpack it over this folder, then `./update.sh`: it makes a backup first |
| See what happens                         | `docker compose logs -f server`                                         |
| Stop, start                              | `docker compose stop`, `docker compose start`                           |

After a restart of the machine, or if a part of Agenteca stops or no longer answers, it starts again by itself, within about three minutes.

## Someone leaves the company

Close their account in your directory, as you do already. They can no longer sign in, and what was signed in before stops after `AGENTECA_SIGN_IN_DAYS` days at most (7 by default). To close it at once, an administrator removes them on the page « People » of the site.

What someone has installed on their computer stays there, like any file they copied: Agenteca does not erase it from afar.

## On the computers

[docs/computers.md](docs/computers.md): how each person connects their computer, and what to give them if your company signs its certificates itself.
