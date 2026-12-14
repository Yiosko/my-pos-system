let ctx;
export function beep(ok = true) {
    try {
        ctx ??= new AudioContext();
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = ok ? 880 : 220;
        g.gain.value = 0.08;
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + (ok ? 0.08 : 0.25));
    } catch {}
}