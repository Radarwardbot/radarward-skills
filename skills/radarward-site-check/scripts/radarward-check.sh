#!/bin/sh
# Radarward free one-time website check. No API key. Needs curl; jq is optional.
# Usage: sh radarward-check.sh <domain> [site|ai|ssl|robots]
# With jq: readable summary. Without jq, or with RADARWARD_JSON=1: raw JSON.
# Exit codes: 0 done, 1 site could not be checked, 2 bad arguments, 3 API/network error
# Docs: https://github.com/Radarwardbot/radarward-skills
set -u

API="https://radarward.com/api/ucretsiz-kontrol"
SITE="${1:-}"
KIND="${2:-site}"
MAX_POLLS=30

usage() {
  echo "Kullanım: sh radarward-check.sh <alan-adı> [site|ai|ssl|robots]" >&2
  exit 2
}

[ -n "$SITE" ] && [ "$#" -le 2 ] || usage
case "$KIND" in site|ai|ssl|robots) ;; *) usage ;; esac
# The value goes into a JSON string, so refuse characters that would need escaping.
case "$SITE" in -*|*[\"\\[:space:][:cntrl:]]*) usage ;; esac

# Reads a top-level string field from the compact JSON in $BODY.
field() {
  printf '%s' "$BODY" | sed -n "s/.*[{,]\"$1\":\"\([^\"]*\)\".*/\1/p"
}

# Runs curl, then sets BODY and CODE from its output.
call() {
  RESPONSE=$(curl -sS --max-time 30 -w '\n%{http_code}' "$@") || {
    echo "Radarward'a bağlanılamadı." >&2
    exit 3
  }
  CODE=$(printf '%s\n' "$RESPONSE" | tail -n 1)
  BODY=$(printf '%s\n' "$RESPONSE" | sed '$d')
  case "$CODE" in
    2??) ;;
    *) echo "API hatası (HTTP $CODE): $BODY" >&2; exit 3 ;;
  esac
}

call -X POST "$API" -H "Content-Type: application/json" \
  -d "{\"site\":\"$SITE\",\"kind\":\"$KIND\"}"
ID=$(field id)
[ -n "$ID" ] || { echo "API yanıtında kontrol kimliği yok: $BODY" >&2; exit 3; }

n=0
while :; do
  call "$API/$ID"
  STATUS=$(printf '%s' "$BODY" | grep -oE '"status":"(done|failed)"' | head -n 1)
  [ -n "$STATUS" ] && break
  n=$((n + 1))
  [ "$n" -lt "$MAX_POLLS" ] || { echo "Sonuç zamanında hazır olmadı: $API/$ID" >&2; exit 3; }
  sleep 2
done

if [ "${RADARWARD_JSON:-0}" != "1" ] && command -v jq >/dev/null 2>&1; then
  printf '%s' "$BODY" | jq -r '
    .summary, "",
    (.items[] | "[\(.status)] \(.title)\n  \(.detail)"), "",
    "Sonuç sayfası: \(.report_url)",
    "Bu tek seferlik bir kontroldür. 7/24 izleme: https://radarward.com/fiyatlandirma"'
else
  printf '%s\n' "$BODY"
fi

[ "$STATUS" = '"status":"done"' ] || exit 1
