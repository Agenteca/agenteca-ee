#!/bin/sh
# Installs Agenteca on this machine, or applies the changes made to .env. Can be run again at any time.
. "$(dirname "$0")/lib.sh"

if [ ! -e .env ]; then
  cp .env.example .env
  chmod 600 .env
  stop "The file .env has just been created: fill it in, then run ./install.sh again."
fi
chmod 600 .env

missing=''
for name in AGENTECA_COMPANY AGENTECA_ADDRESS AGENTECA_OIDC_ISSUER AGENTECA_OIDC_CLIENT_ID AGENTECA_OIDC_CLIENT_SECRET; do
  [ -n "$(setting $name)" ] || missing="$missing $name"
done
[ -z "$missing" ] || stop "Still to fill in, in .env:$missing"
[ -n "$(setting AGENTECA_OIDC_ADMIN_GROUP)$(setting AGENTECA_OIDC_ADMINS)" ] ||
  stop "Nobody would administer: give AGENTECA_OIDC_ADMIN_GROUP or AGENTECA_OIDC_ADMINS in .env."

address="$(setting AGENTECA_ADDRESS)"
port="$(setting AGENTECA_HTTPS_PORT)"
case "$address" in
  https://*.example.com*) stop "AGENTECA_ADDRESS is still the one of the example: write yours in .env." ;;
  https://*/*) stop "AGENTECA_ADDRESS must end with the name of the site, without a slash: https://agenteca.your-company.com" ;;
  https://*) ;;
  *) stop "AGENTECA_ADDRESS must begin with https://" ;;
esac
if [ "${port:-443}" != 443 ]; then
  case "$address" in *":$port") ;; *) stop "AGENTECA_ADDRESS must end with :$port, the port of AGENTECA_HTTPS_PORT." ;; esac
fi

case "$(setting AGENTECA_CERTIFICATE)" in
  company | '')
    for file in certificates/site.crt certificates/site.key; do
      [ -s "$file" ] || stop "$file is missing: put your certificate there, or choose another AGENTECA_CERTIFICATE in .env."
    done
    ;;
  public | trial) ;;
  *) stop "AGENTECA_CERTIFICATE is company, public or trial." ;;
esac

version="$(version_of_folder)"
load_images "$version"
write_setting AGENTECA_VERSION "$version"

if [ "$(setting AGENTECA_NO_NEW_PRIVILEGES)" != false ] &&
  ! docker run --rm --security-opt no-new-privileges:true --entrypoint true "agenteca-server:$version" 2>/dev/null; then
  stop "Your Docker refuses one of the protections of the containers (no-new-privileges), as the one of the snap store does.
Best: install Docker from https://docs.docker.com/engine/install/ and run ./install.sh again.
Otherwise: write AGENTECA_NO_NEW_PRIVILEGES=false in .env. The containers still run without any other right."
fi

say "Asking your directory…"
docker compose run --rm --no-deps -T server node -e "
  const issuer = process.env.AGENTECA_OIDC_ISSUER.replace(/\/+\$/, '');
  fetch(issuer + '/.well-known/openid-configuration', { signal: AbortSignal.timeout(15000) })
    .then(async (r) => {
      const { issuer: said } = await r.json();
      if (!r.ok || !said) throw new Error('answered ' + r.status);
      if (said.replace(/\/+\$/, '') !== issuer) throw new Error('it calls itself ' + said + ': write this in .env');
    })
    .catch((e) => {
      console.error(issuer + ': ' + (e.cause?.message ?? e.message));
      if (/certificate|self.signed/i.test(String(e.cause?.message)))
        console.error('Its certificate is not known: put the authority of your company in the folder authorities');
      process.exit(1);
    });
" || stop "This machine does not reach your directory: check AGENTECA_OIDC_ISSUER in .env."

wait_started
say ""
say "Agenteca is ready: $address"
say "Redirect address that your directory must accept: $address/auth/company/callback"
if [ ! -e .key-reminder ]; then
  say ""
  say "Save now the key that protects your access to git, somewhere else than the backups:"
  say "  ./backup.sh --key <file>"
  : > .key-reminder
fi
