# Your git

An administrator links the repositories on the page « Repositories » of the site. Agenteca reads them, every six hours and on request; it never writes there.

| Your git                          | What to give                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| GitLab, GitLab on your own server | the address of a group or a repository, and an access token that only reads                                 |
| Bitbucket, Bitbucket Data Center  | the same                                                                                                    |
| GitHub, GitHub Enterprise Server  | nothing on the page: GitHub says who administers what. It needs a GitHub App, below, made once for the site |

The page says, for each, where to create the key and which rights to tick. The keys are encrypted in the database with a secret that the backups leave out: save it once with `./backup.sh --key <file>`.

If your git shows a certificate that your company signs, put its authority in `authorities/`.

## GitHub App

In the settings of your organization: Developer settings > GitHub Apps > New.

| Setting                                                | Value                                                  |
| ------------------------------------------------------ | ------------------------------------------------------ |
| Callback URL                                           | `<AGENTECA_ADDRESS>/spaces/github`                     |
| Setup URL, and « Redirect on update »                  | `<AGENTECA_ADDRESS>/spaces/github`, on                 |
| Expire user authorization tokens                       | on                                                     |
| Request user authorization (OAuth) during installation | off                                                    |
| Webhook                                                | off                                                    |
| Repository permissions                                 | Contents: read-only, Metadata: read-only, nothing else |
| Where can this GitHub App be installed?                | only on this account                                   |

Generate a client secret and a private key on its page. Write the client ID and the secret in `.env`, with `AGENTECA_GITHUB_APP_KEY_FILE=/data/github-app.pem`, put the key where the server alone reads it, then run `./install.sh`:

```bash
docker compose run --rm --no-deps -T server sh -c 'umask 077; cat > /data/github-app.pem' < github-app.pem
```

Delete the file you downloaded. The backups leave this key out: if it is lost, generate another one on GitHub and delete the old one there.
