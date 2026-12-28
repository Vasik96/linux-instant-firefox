let keeper = null;
const promoted = new Set();  // former keepers, now normal windows
const isMarker = w => /^FF-KEEPALIVE($| [—-] )/.test(w.caption);
function hide(w, on) {
    w.skipTaskbar = on;
    w.skipPager = on;
    w.skipSwitcher = on;
    w.minimized = on;
}
function check(w) {
    if (!/firefox/i.test(w.resourceClass) || promoted.has(w)) return;
    if (w === keeper) {
        if (isMarker(w)) return;
        // a link opened in the hidden window: show it and start a new keeper
        keeper = null;
        promoted.add(w);
        hide(w, false);
        workspace.activeWindow = w;
        callDBus("org.freedesktop.systemd1", "/org/freedesktop/systemd1",
                 "org.freedesktop.systemd1.Manager", "StartUnit", "ff-keepalive.service", "replace");
    } else if (isMarker(w)) {
        if (keeper) { w.closeWindow(); return; }
        keeper = w;
        hide(w, true);
    }
}
function watch(w) {
    w.captionChanged.connect(() => check(w));
    w.minimizedChanged.connect(() => { if (w === keeper && !w.minimized) w.minimized = true; });
    check(w);
}
workspace.windowRemoved.connect(w => { if (w === keeper) keeper = null; promoted.delete(w); });
workspace.windowList().forEach(watch);
workspace.windowAdded.connect(watch);
