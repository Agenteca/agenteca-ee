# shellcheck shell=sh
# Shared by the scripts of this folder.
set -eu
from="$PWD"
cd "$(dirname "$0")"
say() { printf '%s\n' "$*"; }
stop() { printf '\n%s\n' "$*" >&2; exit 1; }

command -v docker >/dev/null 2>&1 || stop "Docker is missing: https://docs.docker.com/engine/install/"
docker compose version >/dev/null 2>&1 || stop "The compose plugin of Docker is missing: https://docs.docker.com/compose/install/linux/"
docker info >/dev/null 2>&1 || stop "Docker does not answer: is it started, and may $(id -un) use it?"

# A path given by the person, from the folder where they are.
place() { case "$1" in /*) printf '%s' "$1" ;; *) printf '%s' "$from/$1" ;; esac; }

# Value of a setting in .env, without its quotes.
setting() { sed -n "s/^$1=//p" .env | tail -n 1 | sed "s/^[\"']//; s/[\"']\$//"; }

# Changes a setting in .env, in place: the file keeps its rights.
write_setting() {
  if grep -q "^$1=" .env; then
    changed="$(sed "s|^$1=.*|$1=$2|" .env)"
    printf '%s\n' "$changed" > .env
  else
    printf '%s=%s\n' "$1" "$2" >> .env
  fi
}

# Loads the images that come with this folder, unless they are already there.
load_images() {
  docker image inspect "agenteca-server:$1" "agenteca-web:$1" caddy:2 >/dev/null 2>&1 && return
  # Those of the versions installed before may still be in the folder: only this one is needed.
  file="images/agenteca-$1.tar.gz"
  [ -s "$file" ] || stop "$file is missing: take the whole folder again."
  say "Loading the images of $file…"
  gunzip -c "$file" | docker load >/dev/null
}

version_of_folder() {
  [ -s VERSION ] || stop "The file VERSION is missing: take the whole folder again."
  cat VERSION
}

# What changes when one of these files does.
fingerprint() { cat "$@" 2>/dev/null | cksum | tr ' ' '-'; }

# Starts what must be, waits until every container answers, or says which one does not.
wait_started() {
  # A new certificate or a new authority is taken at once, not at the next start.
  write_setting AGENTECA_SITE_FILES "$(fingerprint Caddyfile certificates/site.crt certificates/site.key)"
  write_setting AGENTECA_SERVER_FILES "$(fingerprint start-server.sh authorities/*)"
  if ! docker compose up -d --wait --wait-timeout 180 --remove-orphans; then
    docker compose ps --all
    docker compose logs --tail 15
    stop "Agenteca did not start: the reason is most often in the lines above."
  fi
  check_site
}

# Opens the site as a browser does: a container that runs does not say that its certificate works.
check_site() {
  certificate="$(setting AGENTECA_CERTIFICATE)"
  # Let's Encrypt can take a minute to answer.
  if [ "$certificate" = public ]; then patience=120; else patience=30; fi
  docker compose exec -T server node -e "
    const { request } = require('node:https');
    const { checkServerIdentity } = require('node:tls');
    const [certificate, patience] = process.argv.slice(1);
    const { hostname, host, port } = new URL(process.env.AGENTECA_PUBLIC_URL);
    const ask = () => new Promise((resolve, reject) => {
      const asked = request(
        { host: 'caddy', port: port || 443, path: '/healthz', servername: hostname, headers: { host },
          agent: false, rejectUnauthorized: false, timeout: 5000 },
        (answer) => {
          const shown = answer.socket.getPeerCertificate();
          answer.resume();
          if (answer.statusCode === 200) resolve(shown);
          else reject(new Error('it answers ' + answer.statusCode));
        },
      );
      asked.on('timeout', () => asked.destroy(new Error('no answer')));
      asked.on('error', reject);
      asked.end();
    });
    (async () => {
      const end = Date.now() + patience * 1000;
      for (;;) {
        try {
          const shown = await ask();
          if ((certificate || 'company') !== 'company') return;
          if (checkServerIdentity(hostname, shown)) console.log('Careful: the certificate is not for ' + hostname + '. Browsers will refuse it.');
          const days = Math.floor((new Date(shown.valid_to) - Date.now()) / 86400000);
          if (days < 0) console.log('Careful: the certificate ended on ' + shown.valid_to + '. Browsers will refuse it.');
          else if (days < 21) console.log('Careful: the certificate ends in ' + days + ' days, on ' + shown.valid_to + '.');
          return;
        } catch (e) {
          if (Date.now() > end) { console.error('The site does not open: ' + e.message); process.exit(1); }
          await new Promise((r) => setTimeout(r, 1000));
        }
      }
    })();
  " "$certificate" "$patience" || {
    docker compose logs --no-log-prefix --tail 5 caddy
    stop "Agenteca runs, but its site does not open: the reason is most often in the lines above.
With your own certificate, check that certificates/site.key is the key of certificates/site.crt, without a password."
  }
}
