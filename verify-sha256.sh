#!/usr/bin/env bash
# Offline SHA-256 checksum verifier for macOS and Linux.
# Usage:
#   ./verify-sha256.sh <file> [expected_sha256]

set -euo pipefail

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  echo "Usage: $0 <file> [expected_sha256]" >&2
  exit 2
fi

FILE_PATH="$1"
EXPECTED_RAW="${2:-}"

if [ ! -f "$FILE_PATH" ]; then
  echo "[ERROR] File not found: $FILE_PATH" >&2
  exit 2
fi

compute_sha256() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print tolower($1)}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print tolower($1)}'
  elif command -v openssl >/dev/null 2>&1; then
    openssl dgst -sha256 "$1" | awk '{print tolower($NF)}'
  else
    echo "[ERROR] No SHA-256 tool found (requires sha256sum, shasum, or openssl)." >&2
    exit 2
  fi
}

ACTUAL_HASH="$(compute_sha256 "$FILE_PATH")"
FILE_NAME="$(basename "$FILE_PATH")"
FILE_BYTES="$(wc -c < "$FILE_PATH" | tr -d '[:space:]')"

echo "File   : $FILE_NAME"
echo "Size   : $FILE_BYTES bytes"
echo "SHA256 : $ACTUAL_HASH"

if [ -n "$EXPECTED_RAW" ]; then
  EXPECTED_HASH="$(printf '%s' "$EXPECTED_RAW" | tr -d '[:space:]' | tr '[:upper:]' '[:lower:]')"
  if ! printf '%s' "$EXPECTED_HASH" | grep -Eq '^[0-9a-f]{64}$'; then
    echo "[ERROR] Expected value is not a valid 64-char hex SHA-256 digest." >&2
    exit 2
  fi

  if [ "$ACTUAL_HASH" = "$EXPECTED_HASH" ]; then
    echo "[PASS] Checksum matches expected SHA-256."
    exit 0
  else
    echo "[FAIL] Checksum mismatch!" >&2
    echo "Expect : $EXPECTED_HASH" >&2
    echo "Do NOT install this file until you verify its source." >&2
    exit 1
  fi
fi

exit 0
