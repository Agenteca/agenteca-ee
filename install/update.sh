#!/bin/sh
# Installs the version of this folder over the one that runs, after a backup.
# Unpack the new folder over this one first: .env, certificates and backups stay as they are.
. "$(dirname "$0")/lib.sh"
[ -e .env ] || stop "Agenteca is not installed here: run ./install.sh"
before="$(setting AGENTECA_VERSION)"
new="$(version_of_folder)"
if docker compose ps --status running --services | grep -qx server; then ./backup.sh; else say "Agenteca is stopped: no backup is made."; fi
load_images "$new"
write_setting AGENTECA_VERSION "$new"
wait_started
say "Agenteca went from ${before:-nothing} to $new."
say "To go back: write AGENTECA_VERSION=$before in .env, then ./restore.sh with the backup made just now."
