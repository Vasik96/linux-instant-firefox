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
- Autostart opens a marker page titled `FF-KEEPALIVE`.
- A KWin script minimizes that window and hides it from the taskbar, pager and Alt+Tab.
- If a link opens in the hidden window (nothing else was open), the window is shown and a systemd user service starts a new hidden one.

## Limitations
- "Quit" in Firefox's menu, logging out or a Firefox restart closes the hidden window. Bring it back with `systemctl --user start ff-keepalive`.
- A shown window keeps an extra `FF-KEEPALIVE` tab that you can close.
- Closing your last visible window no longer ends the session, so its tabs are not restored next time.
- Uses memory while idle.
- Lightly tested.

## Uninstall
```bash
./uninstall.sh
```
