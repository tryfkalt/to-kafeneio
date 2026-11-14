#!/bin/bash
# Το Καφενείο: διπλό κλικ για να ανοίξει το παιχνίδι.
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "  Λείπει το Node.js. Κατέβασέ το δωρεάν από https://nodejs.org (LTS) και ξαναδοκίμασε."
  echo ""
  open "https://nodejs.org" 2>/dev/null
  read -p "  Πάτα Enter για έξοδο."
  exit 1
fi
node server.js
