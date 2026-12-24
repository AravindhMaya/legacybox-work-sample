#!/bin/sh
# Compile the card for the one-file site: plain JS plus only the CSS it uses.
set -e
cd "$(dirname "$0")"
OUT="${1:-dist-site}"
mkdir -p "$OUT/js"
npx tailwindcss -i site.css -o "$OUT/card.css"
npx tsc -p tsconfig.site.json --outDir "$OUT/js"
{
  echo 'var CardDemo = (() => {'
  echo '  const { useEffect, useRef, useState } = React;'
  printf '  const library = %s;\n' "$(cat src/library-excerpt.json)"
  for f in SuggestionCard examples CardDemo; do
    sed -E '/^import /d; s/^export (const|function)/\1/; /^export \{/d' "$OUT/js/$f.js"
  done
  echo '  return CardDemo;'
  echo '})();'
} > "$OUT/card.js"
