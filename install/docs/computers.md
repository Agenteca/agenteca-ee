# On the computers

The page of each skill says how to install it, step by step. The first time, the computer is connected to the site, in one of these ways. The app, the editors and the command line of a computer share this sign-in: once is enough for all of them.

**In the Agenteca app**: « Settings », then « Site of your company »: enter `agenteca.your-company.com` and choose « Sign in ». Or, on the page of a skill, choose « Open in the app »: the address is already there.

**In VS Code or a JetBrains IDE**: « Sign in », at the top of the Agenteca view, then the same field.

**In a terminal**, with [Node.js](https://nodejs.org) 22 or later:

```bash
npx -y @agenteca/cli login https://agenteca.your-company.com
```

A code appears. The person enters it on the page « Sign in a computer » of the site, where they are signed in with their work account. The catalog of the company is then there, with no other step.

A sign-in ends after seven days (`AGENTECA_SIGN_IN_DAYS`): the app says so, and « Sign in again » shows a new code.

This needs version 0.12.0 or later of the app and of the command line, 0.10.0 of the extension for VS Code, 0.9.0 of the plugin for JetBrains.

These computers also show the public catalog of agenteca.org, if they can reach it. An administrator can close it, for everyone or for some teams, on the page « Public catalog »: only the extensions of your company can then be installed.

Tell your people: **only enter a code that you have just asked for yourself**. A code sent by someone else would give that person your access.

## If your company signs its certificates itself

Nothing to do when the authority of your company is in the certificate store of the computers, as it is for their browsers: Agenteca looks there too.

In a terminal, this needs Node.js 22.19 or later. With an older one, give the certificate of the authority with this variable:

```bash
export NODE_EXTRA_CA_CERTS=/path/to/company-ca.crt
```
