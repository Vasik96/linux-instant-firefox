#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
QDBUS=$(command -v qdbus6 || command -v qdbus-qt6) || { echo "qdbus6 not found"; exit 1; }
FF=$(command -v firefox) || { echo "firefox not found"; exit 1; }
command -v kwriteconfig6 >/dev/null || { echo "KDE Plasma 6 is required"; exit 1; }

install -Dm644 kwin/metadata.json ~/.local/share/kwin/scripts/ff-keepalive/metadata.json
install -Dm644 kwin/contents/code/main.js ~/.local/share/kwin/scripts/ff-keepalive/contents/code/main.js
install -Dm644 keepalive.html ~/.local/share/ff-keepalive/keepalive.html
install -d ~/.config/systemd/user
sed "s|/usr/bin/firefox|$FF|" ff-keepalive.service > ~/.config/systemd/user/ff-keepalive.service
sed "s|/usr/bin/firefox|$FF|" ff-keepalive-login.service > ~/.config/systemd/user/ff-keepalive-login.service
rm -f ~/.config/autostart/ff-keepalive.desktop  # used by older versions
systemctl --user daemon-reload
systemctl --user enable ff-keepalive-login.service
kwriteconfig6 --file kwinrc --group Plugins --key ff-keepaliveEnabled true
"$QDBUS" org.kde.KWin /Scripting org.kde.kwin.Scripting.unloadScript ff-keepalive >/dev/null
"$QDBUS" org.kde.KWin /KWin reconfigure
echo "Installed. Log out and back in, or run: systemctl --user start ff-keepalive"
