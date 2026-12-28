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
  for file in images/*.tar.gz; do
    [ -e "$file" ] || continue
    say "Loading the images of $file…"
    gunzip -c "$file" | docker load >/dev/null
  done
}

version_of_folder() {
  [ -s VERSION ] || stop "The file VERSION is missing: take the whole folder again."
  cat VERSION
}

# Waits until every container answers, or says which one does not.
wait_started() {
  if ! docker compose up -d --wait --wait-timeout 180 --remove-orphans; then
    docker compose ps
    docker compose logs --tail 25 server
    stop "Agenteca did not start: the reason is most often in the lines above."
  fi
}
