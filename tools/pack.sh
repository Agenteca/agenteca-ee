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

docker build -q -f "$sources/agenteca-server/docker/Dockerfile.workspace" -t "agenteca-server:$version" "$sources"
docker build -q -t "agenteca-web:$version" "$sources/agenteca-web"
docker image inspect caddy:2 >/dev/null 2>&1 || docker pull -q caddy:2

out="$root/dist/agenteca-company-$version"
rm -rf "$out"
mkdir -p "$out/images" "$out/certificates" "$out/authorities"
cd "$root/install"
cp -p compose.yaml Caddyfile .env.example ./*.sh "$out/"
cp -Rp docs "$out/"
cp certificates/README.md "$out/certificates/"
cp authorities/README.md "$out/authorities/"
cp README.md "$out/"
echo "$version" > "$out/VERSION"
docker save "agenteca-server:$version" "agenteca-web:$version" caddy:2 | gzip > "$out/images/agenteca-$version.tar.gz"
tar -C "$root/dist" -czf "$out.tar.gz" "agenteca-company-$version"
echo "$out.tar.gz"
