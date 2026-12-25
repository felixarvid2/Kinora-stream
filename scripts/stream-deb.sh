#!/usr/bin/env bash
# Keep the original Kinora executable and icons available alongside Kinora Stream.
set -euo pipefail
export SOURCE_DATE_EPOCH=1577836800
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
dpkg-deb -R "$1" "$work"
(
  cd "$work"
  mv usr/bin/kinora usr/bin/kinora-stream
  for icon in usr/share/icons/hicolor/*/apps/kinora.png; do
    mv "$icon" "${icon%kinora.png}kinora-stream.png"
  done
  sed -i -E 's/^(Exec|StartupWMClass|Icon)=kinora$/\1=kinora-stream/' "usr/share/applications/Kinora Stream.desktop"
  find usr -type f -print0 | LC_ALL=C sort -z | xargs -0 md5sum >DEBIAN/md5sums
  chmod 755 .
  chmod 644 DEBIAN/md5sums
)
dpkg-deb --root-owner-group --threads-max=1 -Zxz -z6 --build "$work" "$2"
