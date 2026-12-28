# On the computers

The page of each skill says how to install it, step by step. The first time, the computer is connected to the site with two commands, which need [Node.js](https://nodejs.org) 22 or later (`acme` stands for the short name that the page gives):

```bash
npx -y @agenteca/cli registry add https://agenteca.your-company.com --name acme
```

```bash
npx -y @agenteca/cli login --registry acme
```

A code appears. The person enters it on the page « Sign in a computer » of the site, where they are signed in with their work account. The Agenteca app and its extensions for the editors on this computer then show the catalog of the company, with no other step.

These computers also show the public catalog of agenteca.org, if they can reach it. An administrator can close it, for everyone or for some teams, on the page « Public catalog »: only the extensions of your company can then be installed.

Tell your people: **only enter a code that you have just asked for yourself**. A code sent by someone else would give that person your access.

## If your company signs its certificates itself

The browsers of your people know its authority, but Node.js has its own list. Give them the certificate of the authority, and this variable on each computer, with the rest of your settings:

```bash
export NODE_EXTRA_CA_CERTS=/path/to/company-ca.crt
```
