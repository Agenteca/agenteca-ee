#!/bin/sh
# Makes the folder that a company unpacks on its machine, with the images inside: it then needs no access
# to the Internet to install Agenteca.
#   tools/pack.sh <version> [folder of the sources]     writes dist/agenteca-company-<version>.tar.gz
# The sources are agenteca-core, agenteca-server and agenteca-web, side by side (by default, next to this
# repository).
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
version="${1:?which version? tools/pack.sh <version>}"
sources="$(cd "${2:-$root/..}" && pwd)"
echo "$version" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.]+)?$' || { echo "$version is not a version" >&2; exit 1; }

docker build -q --pull -f "$sources/agenteca-server/docker/Dockerfile.workspace" -t "agenteca-server:$version" "$sources"
docker build -q --pull -t "agenteca-web:$version" "$sources/agenteca-web"
docker pull -q caddy:2

out="$root/dist/agenteca-company-$version"
rm -rf "$out"
mkdir -p "$out/images" "$out/certificates" "$out/authorities"
cd "$root/install"
cp -p compose.yaml Caddyfile .env.example ./*.sh "$out/"
cp -Rp docs "$out/"
cp certificates/README.md "$out/certificates/"
cp authorities/README.md "$out/authorities/"
cp README.md "$root/LICENSE" "$out/"
# The license gives everyone the right to the source of what they run: say where it is, to the commit.
{
  printf '# Sources\n\nAgenteca %s is free software, under the AGPL-3.0 (see LICENSE). It was made from:\n\n' "$version"
  for name in core server web ee; do
    folder="$sources/agenteca-$name"
    if [ "$name" = ee ]; then folder="$root"; fi
    commit="$(git -C "$folder" rev-parse HEAD)"
    changed=''
    if [ -n "$(git -C "$folder" status --porcelain)" ]; then changed=', with changes that are not published'; fi
    echo "- <https://github.com/Agenteca/agenteca-$name/tree/$commit>$changed"
  done
  printf '\nIt comes with [Caddy](https://github.com/caddyserver/caddy), under the Apache License 2.0.\n'
} > "$out/SOURCES.md"
echo "$version" > "$out/VERSION"
docker save "agenteca-server:$version" "agenteca-web:$version" caddy:2 | gzip > "$out/images/agenteca-$version.tar.gz"
tar -C "$root/dist" --owner=0 --group=0 --numeric-owner -czf "$out.tar.gz" "agenteca-company-$version"
echo "$out.tar.gz"
