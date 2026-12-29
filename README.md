# linux-instant-firefox

Keeps a hidden Firefox window (your normal profile) running, so opening Firefox is just a new window in a running process.

## Requirements
- KDE Plasma 6 (built on CachyOS, Wayland; other setups are untested)
- Firefox at `firefox` in your PATH (Flatpak and Snap are not supported)
- systemd user session

## Install
```bash
git clone https://github.com/Vasik96/linux-instant-firefox.git
cd linux-instant-firefox
./install.sh
```

Then in `about:config`:

| Setting | Value | Why |
|---|---|---|
| `browser.quitShortcut.disabled` | `true` | Ctrl+Q would also close the hidden window |
| `browser.link.open_newwindow.override.external` | `-1` (default) | Links open as tabs in your last used window |

## How it works
- A systemd user service (`ff-keepalive-login`) opens a marker page titled `FF-KEEPALIVE` in a private window, at login, as soon as KWin is up.
- Links from other apps do not open in private windows, so they never land in the hidden one.
- A KWin script makes new Firefox windows invisible until their title is known (only while there is no hidden window yet), then minimizes the marker window and hides it from the taskbar, pager and Alt+Tab.
- If a link opens in the hidden window (nothing else was open), the window is shown and a systemd user service starts a new hidden one.

## Limitations
- "Quit" in Firefox's menu, logging out or a Firefox restart closes the hidden window. Bring it back with `systemctl --user start ff-keepalive`.
- A shown window keeps an extra `FF-KEEPALIVE` tab that you can close.
- Closing your last visible window no longer ends the session, so its tabs are not restored next time.
- Because a private window always stays open, private browsing cookies and logins last until Firefox quits, not until you close your private windows.
- Uses memory while idle.
- Lightly tested.

## Uninstall
```bash
./uninstall.sh
```
