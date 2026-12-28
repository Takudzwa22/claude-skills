/* Sparks, the ting. */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Gold sparks: they burst where you earned them, then fly home. */
const cv = document.getElementById('fx'), x = cv.getContext('2d'); let ps = [], live = false, last = 0;
const spr = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'), g = q.createRadialGradient(16, 16, 0, 16, 16, 16); [[0, 'rgba(255,250,232,1)'], [.22, 'rgba(255,206,120,.95)'], [.5, 'rgba(255,160,52,.32)'], [1, 'rgba(255,140,30,0)']].forEach(s => g.addColorStop(...s)); q.fillStyle = g; q.fillRect(0, 0, 32, 32); return c; })();
export function burst(px, py, n = 26, home) {
  if (calm) return;
  for (let i = 0; i < n && ps.length < 700; i++) { const a = Math.random() * 6.283, v = 90 + Math.random() * 330; ps.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, r: 2.5 + Math.random() * 6.5, t: 0, l: home ? 1.05 + Math.random() * .75 : 1 + Math.random() * 1.3, h: home, g: home ? 60 : 320 }); }
  if (!live) { live = true; last = performance.now(); requestAnimationFrame(tick); }
}
export function rain(n = 260) { if (calm) return; for (let i = 0; i < n; i++) ps.push({ x: Math.random() * innerWidth, y: innerHeight + Math.random() * 160, vx: (Math.random() - .5) * 60, vy: -190 - Math.random() * 560, r: 2 + Math.random() * 7.5, t: -Math.random() * 1.4, l: 2.4 + Math.random() * 2, g: 70 }); if (!live) { live = true; last = performance.now(); requestAnimationFrame(tick); } }
function tick(n) {
  const dt = Math.min(.04, (n - last) / 1000), D = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * D), h = Math.round(innerHeight * D); last = n;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight); x.globalCompositeOperation = 'lighter';
  ps = ps.filter(p => { p.t += dt; if (p.t < 0) return true; const k = p.t / p.l; if (k >= 1) return false; if (p.h && k > .25) { const s = (k - .25) * 26; p.vx += (p.h[0] - p.x) * s * dt * 3.4; p.vy += (p.h[1] - p.y) * s * dt * 3.4; const d = 1 - dt * (3 + k * 9); p.vx *= d; p.vy *= d; } else { p.vy += p.g * dt; const d = 1 - dt * 1.7; p.vx *= d; p.vy *= d; } p.x += p.vx * dt; p.y += p.vy * dt; const r = p.r * (1 - k * k) * 2.3; x.globalAlpha = Math.min(1, (1 - k) * 2.2) * (.75 + .25 * Math.sin(n * .02 + p.r * 9)); x.drawImage(spr, p.x - r, p.y - r, r * 2, r * 2); return true; });
  if (ps.length) requestAnimationFrame(tick); else { live = false; x.clearRect(0, 0, innerWidth, innerHeight); }
}

/* Sound, synthesised. A marble falls into a bowl: ting. Each one in a run climbs the scale. */
let ac = null, out = null, on = true, run = 0, lastT = 0;
export const sound = v => on = v;
function wake() { if (!on || navigator.userActivation?.hasBeenActive === false) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; const d = ac.createDelay(1), f = ac.createGain(), lp = ac.createBiquadFilter(); d.delayTime.value = .19; f.gain.value = .34; lp.type = 'lowpass'; lp.frequency.value = 2600; out.connect(ac.destination); out.connect(d); d.connect(lp); lp.connect(f); f.connect(d); f.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } }
function bell(hz, vol = .22, len = 1.9, at = 0) { const c = wake(); if (!c) return; const t = c.currentTime + at; [[1, 1, 1], [2.01, .34, .7], [2.76, .42, .5], [5.4, .16, .26], [8.93, .07, .12]].forEach(([m, v, l]) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = hz * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + len * l); o.connect(g).connect(out); o.start(t); o.stop(t + len * l + .05); }); }
const SC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
export function ting() { const n = performance.now(); run = n - lastT < 4200 ? Math.min(run + 1, SC.length - 1) : 0; lastT = n; bell(SC[run]); }
export function chord() { [261.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, .15, 4, i * .085)); }
export function hush() { const c = wake(); if (!c) return; const t = c.currentTime, n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * .6, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1500, t + .28); f.frequency.exponentialRampToValueAtTime(220, t + .55); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.055, t + .16); g.gain.linearRampToValueAtTime(0, t + .55); n.connect(f).connect(g).connect(ac.destination); n.start(t); }
export function deep() { const c = wake(); if (!c) return; const t = c.currentTime; [55, 82.4, 110].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + 1.6); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 / (i + 1), t + .7); g.gain.exponentialRampToValueAtTime(.0001, t + 3.4); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 3.5); }); }
