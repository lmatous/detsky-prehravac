#!/usr/bin/env bash
# Testy přehrávače: node --test (Node 24 nebo novější), bez knihoven.
#   bash tools/dev/test.sh            všechny testy tests/*.test.js
#   bash tools/dev/test.sh catalog    jen testy, jejichž název obsahuje „catalog“
set -e
cd "$(dirname "$0")/../.."
if [ $# -eq 0 ]; then
  set -- tests/*.test.js
else
  pat=$1; set --
  for f in tests/*"$pat"*.test.js; do [ -f "$f" ] && set -- "$@" "$f"; done
  [ $# -gt 0 ] || { echo "test.sh: žádný test neodpovídá „$pat“" >&2; exit 1; }
fi
node --test "$@"
