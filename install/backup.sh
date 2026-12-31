#!/bin/sh
# Copies the data of Agenteca, while it runs, and erases the old copies.
#   ./backup.sh [folder] [days to keep]     ./backups and 14 days by default
#   ./backup.sh --key <file>                the key that protects your access to git: once, kept elsewhere
# Every night, from cron:  15 3 * * *  /opt/agenteca/backup.sh /var/backups/agenteca
. "$(dirname "$0")/lib.sh"
umask 077

if [ "${1:-}" = --key ]; then
  [ -n "${2:-}" ] || stop "Where to? ./backup.sh --key <file>"
  file="$(place "$2")"
  [ ! -e "$file" ] || stop "$file already exists: choose another name."
  docker compose exec -T server cat /data/space.key > "$file" || { rm -f "$file"; stop "The key could not be read: is Agenteca started?"; }
  say "Saved $file. Keep it apart from the backups: with both, someone could read your repositories."
  exit 0
fi

folder="$(place "${1:-$PWD/backups}")"
days="${2:-14}"
mkdir -p "$folder"
file="$folder/agenteca-$(date -u +%Y%m%dT%H%M%SZ).sqlite"
# SQLite makes the copy itself: it is whole even if someone is writing.
docker compose exec -T server node -e "
  const Database = require('better-sqlite3');
  const db = new Database('/data/agenteca.sqlite', { readonly: true });
  db.backup('/data/backup.sqlite').then(() => db.close());
"
docker compose exec -T server sh -c 'cat /data/backup.sqlite && rm -f /data/backup.sqlite' > "$file.part"
mv "$file.part" "$file"
# In minutes: find counts whole days, and would keep a copy up to two days more than asked.
find "$folder" -name 'agenteca-*.sqlite' -mmin +$((days * 1440 - 60)) ! -name "${file##*/}" -delete
say "Saved $file"
