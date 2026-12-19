#!/usr/bin/env sh
# phalanxd'i yerel gelistirme icin derler ve baslatir (Linux/macOS).
# Kullanim: ./scripts/start.sh [config.yaml]
set -eu
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
CONFIG="${1:-config.yaml}"
cd "$ROOT"
mkdir -p bin
go build -o bin/phalanxd ./cmd/phalanxd
echo "phalanxd basliyor (config: $CONFIG)..."
exec ./bin/phalanxd -config "$CONFIG"
