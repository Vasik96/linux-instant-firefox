#!/usr/bin/env bash
set -uo pipefail
QDBUS=$(command -v qdbus6 || command -v qdbus-qt6)
systemctl --user disable ff-keepalive-login.service 2>/dev/null
rm -f ~/.config/autostart/ff-keepalive.desktop ~/.config/systemd/user/ff-keepalive.service ~/.config/systemd/user/ff-keepalive-login.service
rm -rf ~/.local/share/kwin/scripts/ff-keepalive ~/.local/share/ff-keepalive
kwriteconfig6 --file kwinrc --group Plugins --key ff-keepaliveEnabled --delete
"$QDBUS" org.kde.KWin /Scripting org.kde.kwin.Scripting.unloadScript ff-keepalive >/dev/null
"$QDBUS" org.kde.KWin /KWin reconfigure
systemctl --user daemon-reload
echo "Removed. Restart Firefox to drop the hidden window."
