#!/bin/bash
# Builds imagezoom_<version>.xpi from the source folder.
set -euo pipefail

cd "$(dirname "$0")"
VERSION=$(sed -n 's/^ *"version": "\(.*\)",$/\1/p' source/manifest.json)
XPI="$PWD/imagezoom_${VERSION}.xpi"

rm -f "$XPI"
(cd source && zip -r -D -q "$XPI" . -x '*.DS_Store')
echo "XPI file written to \"$(basename "$XPI")\""
