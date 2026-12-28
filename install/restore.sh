#!/bin/sh
# Puts back a copy made by ./backup.sh, in place of the present data.
#   ./restore.sh <copy.sqlite> [key]        the key: only on a new machine
. "$(dirname "$0")/lib.sh"
copy="${1:-}"
key="${2:-}"
[ -n "$copy" ] || stop "Which copy? ./restore.sh <copy.sqlite> [key]"
copy="$(place "$copy")"
[ -s "$copy" ] || stop "$copy is empty or missing."
[ -z "$key" ] || key="$(place "$key")"
[ -z "$key" ] || [ -s "$key" ] || stop "$key is empty or missing."
[ "$(head -c 15 "$copy")" = 'SQLite format 3' ] || stop "$copy is not a copy made by ./backup.sh."
[ -n "$(setting AGENTECA_VERSION 2>/dev/null)" ] || stop "Run ./install.sh first."

if [ "${AGENTECA_YES:-}" != 1 ]; then
  printf 'Everything changed since this copy will be lost. Type yes to go on: '
  read -r answer
  [ "$answer" = yes ] || stop "Nothing was changed."
fi
docker compose stop caddy web server
run() { docker compose run --rm --no-deps -T server sh -c "umask 077; $1"; }
# The present data stays beside, in case this was a mistake: the next restoration replaces it.
run 'cat > /data/restored.sqlite && if [ -e /data/agenteca.sqlite ]; then node -e "
  const Database = require(\"better-sqlite3\");
  const db = new Database(\"/data/agenteca.sqlite\");
  db.backup(\"/data/before-restore.sqlite\").then(() => db.close());
"; fi && rm -f /data/agenteca.sqlite-wal /data/agenteca.sqlite-shm && mv /data/restored.sqlite /data/agenteca.sqlite' < "$copy"
[ -z "$key" ] || run 'cat > /data/space.key' < "$key"
wait_started
say "Restored. The data from before is kept in the volume, in before-restore.sqlite."
