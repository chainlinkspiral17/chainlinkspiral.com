// Modern Mythology: generated sound. Nothing plays until the visitor turns it on.
{
  const KEY = 'mm-sound';
  const mood = document.body.dataset.mood || 'drone';
  let ctx = null, master = null, on = false, bed = [];
  const btn = document.createElement('button');
  btn.className = 'snd'; btn.type = 'button';
  const label = () => { btn.textContent = on ? '♪ sound on' : '♪ sound off'; btn.setAttribute('aria-pressed', on); };
  label();
  document.body.appendChild(btn);

  const noiseBuf = () => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  };
  const osc = (type, f, g, dest = master) => {
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.type = type; o.frequency.value = f; v.gain.value = g; o.connect(v).connect(dest); o.start(); bed.push(o); return { o, v };
  };
  const lfo = (target, rate, depth) => {
    const l = ctx.createOscillator(), g = ctx.createGain();
    l.frequency.value = rate; g.gain.value = depth; l.connect(g).connect(target); l.start(); bed.push(l);
  };
  const noise = (gain, freq, q = 1, type = 'bandpass') => {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf(); s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = gain; s.connect(f).connect(g).connect(master); s.start(); bed.push(s); return g;
  };
  const Bb = 58.27;
  const beds = {
    drone() { osc('sine', Bb, .18); osc('sine', Bb * 1.5, .07); const t = osc('triangle', Bb * 2, .04); lfo(t.v.gain, .07, .03); noise(.015, 1800, .7); },
    hum() { osc('sawtooth', Bb, .05); osc('sine', Bb * 2, .12); const h = osc('square', Bb * 4, .012); lfo(h.v.gain, 3.1, .01); noise(.02, 120, 2, 'lowpass'); },
    radio() { osc('sine', Bb, .1); const s = noise(.05, 2400, .5); lfo(s.gain, .23, .04); const w = osc('sine', 880, .01); lfo(w.o.frequency, .5, 300); },
    paper() { noise(.05, 900, .3, 'lowpass'); osc('sine', Bb * 2, .05); const c = osc('triangle', Bb * 3, .02); lfo(c.v.gain, .05, .02); },
    pixel() { osc('sine', Bb, .08); arp([0, 3, 7, 10, 12, 10, 7, 3], 233.08, 'square', .035, .18); },
    corporate() { arp([0, 4, 7, 11, 9, 4, 7, 2], 293.66, 'sine', .05, .45); osc('sine', Bb, .06); const h = osc('sine', Bb * 4, .02); lfo(h.v.gain, .3, .02); },
    club() { osc('sine', Bb / 2, .1); arp([0, 0, 12, 0, 7, 0, 12, 10], 58.27, 'sine', .14, .24); const h = noise(.02, 6000, .4); lfo(h.gain, 4.17, .02); },
    modem() { osc('sine', Bb, .08); const c = osc('sine', 1200, .012); lfo(c.v.gain, .9, .012); const n = noise(.02, 2100, .8); lfo(n.gain, .31, .02); },
    puesto() { osc('sine', Bb / 2, .09); arp([0, 7, 12, 7, 4, 7, 12, 16], 233.08, 'triangle', .045, .2); const g = noise(.018, 5200, .6); lfo(g.gain, 3.33, .018); },
    wheel() { osc('sine', Bb, .14); osc('sine', Bb * 1.5, .06); arp([0, 7, 12, 19, 12, 7], 116.54, 'triangle', .04, .6); }
  };
  let arpTimer = null;
  function arp(steps, root, type, gain, dur) {
    let i = 0;
    const tick = () => {
      if (!on) return;
      const f = root * Math.pow(2, steps[i++ % steps.length] / 12);
      blip(f, type, gain, dur * .9);
      arpTimer = setTimeout(tick, dur * 1000);
    };
    tick();
  }
  function blip(f, type = 'sine', gain = .06, len = .12) {
    if (!ctx || !on) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + .02);
  }
  function burst(len = .25, gain = .12, freq = 2000) {
    if (!ctx || !on) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf();
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = ctx.createGain(), t = ctx.currentTime;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + len);
  }
  function start() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) { btn.textContent = '♪ no sound here'; return; } ctx = new C(); }
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    master.gain.linearRampToValueAtTime(.8, ctx.currentTime + 2);
    ctx.resume(); on = true; (beds[mood] || beds.drone)();
  }
  function stop() {
    on = false; clearTimeout(arpTimer);
    if (master) { const m = master; m.gain.linearRampToValueAtTime(0, ctx.currentTime + .4); setTimeout(() => { bed.forEach(n => { try { n.stop(); } catch (_) {} }); bed = []; m.disconnect(); }, 450); }
  }
  btn.addEventListener('click', () => {
    if (on) { stop(); try { localStorage.setItem(KEY, '0'); } catch (_) {} }
    else { start(); blip(466.16, 'sine', .08, .3); try { localStorage.setItem(KEY, '1'); } catch (_) {} }
    label();
  });
  // Browsers only allow sound after a tap, so a remembered "on" waits for the first one.
  let want = false; try { want = localStorage.getItem(KEY) === '1'; } catch (_) {}
  if (want) {
    btn.textContent = '♪ tap anywhere for sound';
    const go = () => { if (!on) { start(); label(); } removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true); };
    addEventListener('pointerdown', go, true); addEventListener('keydown', go, true);
  }
  // Effects
  document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('a,.ic,.card,.flyer,.ad')) blip(1200 + Math.random() * 600, 'square', .012, .03); });
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a')) { burst(.18, .08, 3000); blip(233.08, 'triangle', .07, .25); } });
  document.addEventListener('input', () => blip(900 + Math.random() * 300, 'square', .02, .02));
  addEventListener('mm-door', e => {
    if (e.detail) { [466.16, 587.33, 698.46, 932.33].forEach((f, i) => setTimeout(() => blip(f, 'triangle', .08, .5), i * 110)); }
    else burst(.5, .14, 1400);
  });
  addEventListener('mm-modem', () => { [[2100, .5], [1300, .3], [2400, .4], [980, .3], [1650, .6]].forEach(([f, l], i) => setTimeout(() => { blip(f, 'square', .04, l); burst(l, .06, f); }, i * 220)); });
  addEventListener('mm-unlock', () => { [233.08, 349.23, 466.16, 698.46].forEach((f, i) => setTimeout(() => blip(f, 'sine', .09, .8), i * 160)); });
}
