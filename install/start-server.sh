#!/bin/sh
# Runs in the container of the server: makes it trust the authorities of your company, besides the public
# ones, for your directory and for your git.
set -eu
if ls /authorities/*.crt >/dev/null 2>&1; then
  cat /authorities/*.crt > /tmp/company.crt
  cat /etc/ssl/certs/ca-certificates.crt /tmp/company.crt > /tmp/all.crt
  export NODE_EXTRA_CA_CERTS=/tmp/company.crt GIT_SSL_CAINFO=/tmp/all.crt
fi
exec "$@"
