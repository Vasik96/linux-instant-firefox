let keeper = null;
const promoted = new Set();  // former keepers, now normal windows
const pending = new Map();   // new windows hidden until their title says what they are
const isMarker = w => /^FF-KEEPALIVE($| [—-] )/.test(w.caption);
const isBlank = w => /^Mozilla Firefox( Private Browsing)?$/.test(w.caption);
const isFirefox = w => /firefox/i.test(w.resourceClass);
function hide(w, on) {
    w.opacity = on ? 0 : 1;
    w.skipTaskbar = on;
    w.skipPager = on;
    w.skipSwitcher = on;
    w.minimized = on;
}
function settle(w) {  // stop waiting for this window's title
    const timer = pending.get(w);
    if (!timer) return false;
    timer.stop();
    pending.delete(w);
    return true;
}
function reveal(w) {
    if (!settle(w)) return;
    hide(w, false);
    workspace.activeWindow = w;
}
// Firefox titles the keeper only after it appears, so hide it right away to avoid a flash
function holdBack(w) {
    if (keeper || !isFirefox(w) || !w.normalWindow || !isBlank(w)) return;
    const timer = new QTimer();
    timer.singleShot = true;
    timer.timeout.connect(() => reveal(w));  // never leave a real window invisible
    pending.set(w, timer);
    hide(w, true);
    timer.start(2000);
}
function check(w) {
    if (!isFirefox(w) || promoted.has(w)) return;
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
        settle(w);
        if (keeper) { w.closeWindow(); return; }
        keeper = w;
        hide(w, true);
        [...pending.keys()].forEach(reveal);  // the others are real windows: show them now
    } else if (!isBlank(w)) {
        reveal(w);
    }
}
function watch(w) {
    w.captionChanged.connect(() => check(w));
    w.minimizedChanged.connect(() => { if (w === keeper && !w.minimized) w.minimized = true; });
    check(w);
}
workspace.windowRemoved.connect(w => {
    settle(w);
    if (w === keeper) keeper = null;
    promoted.delete(w);
});
workspace.windowList().forEach(watch);
workspace.windowAdded.connect(w => { holdBack(w); watch(w); });
