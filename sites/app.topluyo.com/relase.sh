#!/bin/bash
# app.topluyo.com yayinlama betigi.
# Kullanim: ./relase.sh [KAYNAK_DIZIN]
# Kaynak verilmezse eski davranis korunur: /web/sites/alfa.topluyo.com
set -euo pipefail

SRC="${1:-/web/sites/alfa.topluyo.com}"
DEST="/web/sites/app.topluyo.com"
RELASES="/web/sites/relases"
DATE="$(date +"%Y-%m-%d_%H.%M")"
BACKUP="$RELASES/$DATE"

read -p "Are you sure? (y/n): " answer
if [[ "$answer" != "y" ]]; then
  echo "Exiting program."
  exit 1
fi

# --- Guvenlik kontrolleri: yanlis surumu yayinlamayi engelle ---
if [[ ! -d "$SRC" ]]; then
  echo "HATA: kaynak dizin yok: $SRC" >&2
  exit 1
fi
if [[ ! -d "$DEST" ]]; then
  echo "HATA: hedef dizin yok: $DEST" >&2
  exit 1
fi

SRC_REAL="$(cd "$SRC" && pwd -P)"
DEST_REAL="$(cd "$DEST" && pwd -P)"
if [[ "$SRC_REAL" == "$DEST_REAL" || "$SRC_REAL" == "$DEST_REAL"/* || "$DEST_REAL" == "$SRC_REAL"/* ]]; then
  echo "HATA: kaynak ve hedef ayni ya da ic ice: $SRC_REAL -> $DEST_REAL" >&2
  exit 1
fi
if [[ ! -e "$SRC_REAL/frontend/rendex.php" && ! -e "$SRC_REAL/backend" && ! -e "$SRC_REAL/index.html" ]]; then
  echo "HATA: $SRC_REAL bir topluyo site koku gibi gorunmuyor (frontend/rendex.php, backend veya index.html yok)." >&2
  exit 1
fi
if [[ -e "$BACKUP" ]]; then
  echo "HATA: ayni dakika icin yedek zaten var: $BACKUP" >&2
  exit 1
fi

echo "Kaynak : $SRC_REAL"
echo "Hedef  : $DEST_REAL"
echo "Yedek  : $BACKUP"
read -p "Bu kaynaktan yayinlamayi onayliyor musun? (y/n): " answer2
if [[ "$answer2" != "y" ]]; then
  echo "Iptal edildi."
  exit 1
fi

mkdir -p "$RELASES"
mv "$DEST_REAL" "$BACKUP"
if ! cp -a "$SRC_REAL" "$DEST_REAL"; then
  echo "HATA: kopyalama basarisiz; yedek geri aliniyor." >&2
  rm -rf "$DEST_REAL"
  mv "$BACKUP" "$DEST_REAL"
  exit 1
fi

echo "Yedek hazir: $BACKUP"
echo "Geri almak icin: rm -rf '$DEST_REAL' && mv '$BACKUP' '$DEST_REAL' && systemctl restart kuruyo-sevgi-20101"
systemctl restart kuruyo-sevgi-20101
echo "Yayin tamam: $SRC_REAL -> $DEST_REAL"
