#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p .browser-test
for extension in mjs css; do
 url=$(sed -n "s|.*[\"']\(https://unpkg.com/maplibre-gl@[^\"']*/dist/maplibre-gl\.$extension\)[\"'].*|\1|p" index.html)
 test -n "$url"
 curl --fail --silent --show-error --location --retry 3 "$url" -o ".browser-test/maplibre-gl.$extension"
done
worker="${url%/*}/maplibre-gl-worker.mjs"
curl --fail --silent --show-error --location --retry 3 "$worker" -o ".browser-test/maplibre-gl-worker.mjs"
