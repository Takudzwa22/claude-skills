import { createGlass } from './glass.js';
import { createLiquid } from './liquid.js';
import * as X from './data.js';
import * as P from './plan.js';
import { createConnections, onDay } from './connect.js';
import { createCards, NOTE } from './cards.js';
import * as M from './magic.js';
import { createTower } from './tower.js';
const { iso, at, ago, DAY, STREAMS, SPLIT, HABITS, KINDS } = X;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sum = a => a.reduce((x, y) => x + y, 0);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt = (v, d = 0) => (+v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }), eur = v => X.MONEY.sign + fmt(Math.round(v));
const hm = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;

/* What data.js leaves out or switches off is false here, and its cards, buttons and words are gone. */
const ON = { mail: X.APPS.mail, cal: X.APPS.calendar, ig: X.APPS.instagram, kg: X.CFG.goalKg != null, money: X.CFG.rev != null, food: !!X.MACROS, train: Object.keys(SPLIT).length > 0 };
const SIGN = X.MONEY.sign.trim(), CUR = `(?:[€£$]|${SIGN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`;

/* Icons */
const COIN = SIGN === '€' ? '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.7A4.6 4.6 0 1 0 15.5 15.300M7 11h6M7 13.400h5"/>' : SIGN.length === 1 ? `<circle cx="12" cy="12" r="8.5"/><text x="12" y="16.200" text-anchor="middle" font-size="12" font-weight="500" fill="currentColor" stroke="none">${esc(SIGN)}</text>` : '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.700 3.100 3 7 3s7-1.300 7-3V7M5 12v5c0 1.700 3.100 3 7 3s7-1.300 7-3v-5"/>';
const IC = {
  today: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', body: '<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>', capital: COIN,
  week: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', year: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9.500" ry="4.500" transform="rotate(-28 12 12)"/>', mind: '<path d="M12 5c-1.500-2-5.500-1.500-6 1.500C3.500 7.500 3.500 11 5 12c-1 2.500.5 5 3 5 .8 2 3.200 2.300 4 .5V5zm0 0c1.500-2 5.500-1.500 6 1.500 2.500 1 2.500 4.500 1 5.500 1 2.500-.5 5-3 5-.8 2-3.200 2.300-4 .5"/>',
  pen: '<path d="M5 19l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L9 18z"/>', find: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/>', focus: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', plus: '<path d="M12 5.500v13M5.500 12h13"/>', minus: '<path d="M5.500 12h13"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', x: '<path d="m7 7 10 10M17 7 7 17"/>',
  send: '<path d="M20 4 4 11l6 2.500L12.500 20z"/>', build: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>', film: '<rect x="3.500" y="6" width="12" height="12" rx="3"/><path d="m15.500 11 5-3v8l-5-3"/>', book: '<path d="M12 6.500C10 5 7 4.700 4 5v13c3-.3 6 0 8 1.500 2-1.500 5-1.800 8-1.500V5c-3-.3-6 0-8 1.500zm0 0v13"/>',
  fork: '<path d="M8 4v16M5 4v4.500a3 3 0 0 0 6 0V4M17 20v-7c-2-.5-2.500-3-2.500-5 0-2.500 1-4 2.500-4z"/>', disc: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.500"/><path d="M12 6.500a5.500 5.500 0 0 1 5.500 5.500"/>', moon: '<path d="M19.500 14A8 8 0 0 1 10 4.500a8 8 0 1 0 9.500 9.500z"/>',
  app: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M10.500 17.500h3"/>', case: '<rect x="4" y="8" width="16" height="11" rx="2.500"/><path d="M9 8V5.500h6V8M4 13h16"/>', content: '<rect x="3.500" y="6" width="12" height="12" rx="3"/><path d="m15.500 11 5-3v8l-5-3"/>', bag: '<path d="M5 8h14l-1 12H6zM9 10V7a3 3 0 0 1 6 0v3"/>', turn: '<path d="M4.500 12a7.500 7.500 0 1 0 2.500-5.600L4.500 8.500M4.500 4v4.500H9"/>', play: '<path d="M8 5.500v13l10.500-6.500z"/>', left: '<path d="m14.500 6-6 6 6 6"/>', right: '<path d="m9.500 6 6 6-6 6"/>', dot: '<circle cx="12" cy="12" r="4.500"/>', inbox: '<path d="M4 13.500 6.500 5.500h11L20 13.500V18a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18z"/><path d="M4 13.500h4.500l1.500 2.500h4l1.500-2.500H20"/>', insta: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.700"/><path d="M16.600 7.400v.01"/>', flag: '<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>', ig: '<path fill="currentColor" stroke="none" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/>', arrow: '<path d="M7 17 17 7M9 7h8v8"/>'
};
$('#icons').innerHTML = Object.entries(IC).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* State. Private to each viewer: Claude's database when it is there, this browser when it is not. */
const S = {
  cfg: { ...X.CFG },
  tx: [], weights: [], tasks: [], kept: {}, events: X.EVENTS, goals: X.GOALS, wheel: { ...X.WHEEL }, books: X.BOOKS, mantra: X.MANTRA
};
let lost = '', touched = false; /* Why nothing is being saved: none, refused, late or failed. Empty: all is well. */
const KEY = 'planner:', PENDING = 'planner~', START = JSON.stringify(S); let col = null, dbs = null, ready = false;
const wrote = new Map(); /* What this page put in the browser, with what stood there before. */
const store = { get(k) { try { return localStorage[k]; } catch { return undefined; } }, set(k, v) { if (lost === 'none' || lost === 'refused') return; try { if (!wrote.has(k)) wrote.set(k, localStorage[k]); localStorage[k] = v; } catch { /* Private browsing: the page works without a local copy. */ } }, drop(k) { try { delete localStorage[k]; } catch { /* no local copy */ } }, keys() { try { return Object.keys(localStorage); } catch { return []; } } };
for (const k of store.keys()) if (k.startsWith(KEY)) try { S[k.slice(KEY.length)] = JSON.parse(store.get(k)); } catch (e) { console.error('A local copy could not be read', e); }
/* Changes the database has not confirmed yet, each with the copy it began from. They outlive a closed page. */
const unsent = new Map(store.keys().filter(k => k.startsWith(PENDING)).map(k => [k.slice(PENDING.length), store.get(k)]));
const begin = k => store.get(KEY + k) ?? JSON.stringify(k.startsWith('day-') ? X.emptyDay() : JSON.parse(START)[k] ?? null);
const timers = {}, round = {};
/* What has been typed and not yet kept. It survives a change of view and a new version of the page. */
const draft = { get(id) { try { return sessionStorage[KEY + 'draft:' + id] || ''; } catch { return ''; } }, set(id, v) { try { if (v) sessionStorage[KEY + 'draft:' + id] = v; else delete sessionStorage[KEY + 'draft:' + id]; } catch { /* nothing to keep it in */ } } };
/* The bar at the top of the page. It stands there for as long as something is not saved. */
function trouble(why) {
  if (why === 'none' || why === 'refused') { for (const [k, v] of wrote) v === undefined ? store.drop(k) : store.set(k, v); wrote.clear(); }
  lost = why; const e = $('#unsaved'), kept = [...unsent.keys()].every(k => store.get(PENDING + k) !== undefined) ? 'It is kept in this browser only.' : 'It is only on this screen.';
  const words = { none: 'Nothing you enter here is saved. It is gone when this page is closed or reloaded. Saving needs this planner to be open in Claude, on a plan that lets artifacts store data.', refused: 'Claude did not let this page use its storage, so nothing you enter now is saved. It is gone when this page is closed or reloaded.', late: 'The storage in Claude has not answered yet, so nothing is saved there so far. The page keeps trying.', failed: `The last change could not be saved in Claude. ${kept}` }[why];
  e.hidden = !words; e.innerHTML = words ? `<p>${words}</p>${why === 'failed' ? '<button class="chip" data-a="retry">Try again</button>' : ''}` : ''; glass?.track();
}
function save(k) {
  touched = true; queueMicrotask(() => { touched = false; });
  if (!unsent.has(k)) { const b = begin(k); unsent.set(k, b); store.set(PENDING + k, b); }
  const n = round[k] = (round[k] || 0) + 1; store.set(KEY + k, JSON.stringify(S[k])); if (!ready) return; clearTimeout(timers[k]);
  timers[k] = setTimeout(() => {
    delete timers[k];
    dbs.doc(col + '/' + k).set({ v: JSON.stringify(S[k]) }).then(() => { if (round[k] === n) { unsent.delete(k); store.drop(PENDING + k); } if (lost === 'failed' && !unsent.size) trouble(''); }).catch(() => trouble('failed'));
  }, 500);
}
/* One note, removed everywhere. */
function forget(k) {
  delete S[k]; unsent.delete(k); round[k] = (round[k] || 0) + 1; clearTimeout(timers[k]); delete timers[k]; store.drop(KEY + k); store.drop(PENDING + k);
  if (ready) dbs.doc(col + '/' + k).delete().catch(() => say('It could not be removed from the database. Try again'));
}
const dayNow = () => S['day-' + iso(new Date())] ??= X.emptyDay();
const T = () => dayNow(), saveDay = () => save('day-' + iso(new Date()));
(async () => {
  setTimeout(() => { if (!ready && !lost) trouble('late'); }, 10000);
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); if (!db || !user) return trouble('none');
    const id = await user.id(); if (!id) return trouble('none'); dbs = db; col = 'data/users/' + id;
    db.collection(col).onSnapshot(s => {
      let hit = false; const first = !s.metadata?.fromCache && !ready, seen = new Set(s.docs.map(d => d.id));
      for (const d of s.docs) {
        try {
          const k = d.id, v = d.data().v; if (typeof v !== 'string') continue;
          if (unsent.has(k)) { if (first) { S[k] = P.fuse(JSON.parse(v), S[k], JSON.parse(unsent.get(k))); hit = true; } continue; }
          if (JSON.stringify(S[k]) === v) continue;
          S[k] = JSON.parse(v); store.set(KEY + k, v); hit = true;
        } catch (e) { console.error('A stored document could not be read', e); }
      }
      if (!s.metadata?.fromCache) for (const k of Object.keys(S)) if (k.startsWith(NOTE) && !seen.has(k) && !unsent.has(k)) { delete S[k]; store.drop(KEY + k); hit = true; }
      if (first) { ready = true; trouble(''); [...unsent.keys()].forEach(save); }
      if (hit) draw(false);
    }, () => { if (!ready) trouble('refused'); });
    if (ON.ig) db.doc('snapshots/instagram').onSnapshot(s => { if (!s.exists && s.metadata?.fromCache) return; ui.ig = s.exists ? igFrom(s.data()) : ui.ig || false; up('insta', 'igsum', 'igbars', 'igposts', 'links'); }, () => { ui.ig ||= false; up('insta', 'igsum', 'igbars', 'igposts', 'links'); });
  } catch { trouble('refused'); } finally { setTimeout(() => { if (ui.ig === null) { ui.ig = false; up('insta', 'igsum', 'igbars', 'igposts', 'links'); } }, 10000); }
})();

/* Derived figures */
const total = () => sum(S.tx.map(x => x.v)), kg = () => S.weights.at(-1)?.v ?? null, from0 = () => S.weights[0]?.v ?? null, bmi = k => k / (S.cfg.height / 100) ** 2, lean = () => kg() * (1 - S.cfg.bf / 100);
const wd = d => (d.getDay() + 6) % 7, now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
/* The money and the weight to reach. A saved copy from before there was such a goal does not know them. */
const aimRev = () => S.cfg.rev ?? X.CFG.rev, aimKg = () => S.cfg.goalKg ?? X.CFG.goalKg;
/* A step is done when it is ticked, and a step of the money goal also when its amount is logged. */
const reached = (g, s) => g.id === 'cap' && s.sum != null && total() >= s.sum, stepDone = (g, s) => s.d || reached(g, s);
let split = X.PLAN[wd(new Date())], exi = 0, massAt = 0;
/* The part of the plan on screen. A day without one is a rest day. */
const part = () => SPLIT[split] || { ...X.REST, clip: '', ex: [] };
const setsOf = () => part().ex.map((e, i) => T().sets[split + i] || 0), setsDone = () => sum(Object.values(T().sets));
const macros = () => T().meals.reduce((a, m) => [a[0] + m[0], a[1] + m[1], a[2] + m[2]], [0, 0, 0]), kcal = m => m[0] * 4 + m[1] * 4 + m[2] * 9;
/* From the first weight to the goal, up or down. */
const bodyP = () => { const a = from0(), k = kg(), g = aimKg(); return !ON.kg || k == null ? 0 : a === g ? 1 : clamp((k - a) / (g - a), 0, 1); };
const gp = g => { if (g.id === 'cap' && ON.money) return total() / aimRev(); if (g.id === 'body' && ON.kg) return bodyP(); return g.steps.filter(s => s.d).length / (g.steps.length || 1); };
const planned = () => { const m = {}; part().ex.forEach((e, i) => { const q = (T().sets[split + i] || 0) / e[2]; for (const k in e[3]) m[k] = Math.max(m[k] || 0, e[3][k] * (.62 + .5 * q)); }); return m; };
/* One day, by the hour: the weekly schedule, the calendar, and tasks that have a time. */
const dayItems = (date = new Date()) => { const k = iso(date), w = wd(date); return [...S.events.filter(e => e.d === w), ...onDay(conn.cal.items, date), ...S.tasks.filter(t => !t.gone && t.day === k && t.at != null).map(t => ({ id: t.id, t: t.t, s: t.at, e: Math.min(24, t.at + .5), k: 'task', task: true, done: !!t.done }))].sort((a, b) => a.s - b.s || a.e - b.e); };
/* What is still to come, over the next two weeks. */
const calKnown = () => !ON.cal || ['ok', 'stale'].includes(conn.cal.state);
const comingUp = n => { const o = [], h = now(); for (let i = 0; i < 14 && o.length < n; i++) { const d = ago(-i), k = iso(d); o.push(...dayItems(d).filter(e => !e.done && (i || (!e.all && e.s > h))).map(e => ({ ...e, day: k })), ...S.tasks.filter(t => i && !t.gone && !t.done && t.day === k && t.at == null).map(t => ({ t: t.t, k: 'task', all: true, day: k }))); } return o.slice(0, n); };
const words = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] ?? n;

/* How much of today is earned. The gold in the room rises with it. */
const glory = () => { const l = P.forToday(S.tasks, iso(new Date())); return (HABITS.filter(h => T().h[h[0]]).length + l.filter(t => t.done).length) / (HABITS.length + l.length || 1); };
let won = false, at0 = null;
function tide() { const g = glory(), p = Math.round(g * 100), e = $('#tide b'); glass?.tide(g < .01 ? 0 : g); if (e) e.textContent = p + '%'; const n = $('#tide small.n'); if (n) n.textContent = g > .995 ? X.WON.short : g > .6 ? 'The room is turning' : 'Fill the room with gold'; if (g > .995 && !won) { won = true; if (ready0) setTimeout(conquer, 900); } if (g < .95) won = false; }
let ready0 = false;
function gild(n = 26, home) { const p = at0 || [innerWidth / 2, innerHeight / 2], t = $('#tide')?.getBoundingClientRect(), h = home || (t && t.width ? [t.left + t.width / 2, t.top + 24] : null); M.burst(p[0], p[1], n, h); glass?.ripple(p[0], p[1], .9); M.ting(); }
function conquer(txt = X.WON.day, sub = X.WON.rest) { const e = $('#vict'); e.innerHTML = `<h2>${txt}</h2><p>${sub}</p>`; e.hidden = false; document.body.classList.add('victor'); M.chord(); M.rain(420); glass?.ripple(innerWidth / 2, innerHeight / 2, 1.6); setTimeout(() => glass?.ripple(innerWidth / 2, innerHeight / 2, 1.2), 380); clearTimeout(conquer.t); conquer.t = setTimeout(unvict, 4600); }
function unvict() { $('#vict').hidden = true; document.body.classList.remove('victor'); }

/* Persistent stages: they move between views and keep their pictures */
const cv = l => { const c = document.createElement('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', l); return c; };
const figC = cv('Anatomical figure. Drag to turn it.'), orbC = cv('Capital, as a tower of one hundred gold ingots. Drag to turn it.'), watC = cv('Water drunk today');
let figure = null, orb = null, water = null, glass = null;
try { glass = createGlass($('#field')); } catch (e) { console.error(e); } if (!glass) document.body.classList.add('noglass');
try { orb = createTower(orbC, { onLand: q => q || M.ting() }); water = createLiquid(watC, { shape: 1, colors: [[.52, .13, .05], [.93, .47, .26], [1, .86, .70]], energy: .8 }); } catch (e) { console.error(e); }

/* Pieces */
const prev = {};
const num = (id, v, f = 'n') => `<span data-n="${id}" data-v="${v}" data-f="${f}">${show(prev[id] ?? v, f)}</span>`;
function show(v, f) { return f === 'e' ? eur(v) : f === '1' ? fmt(v, 1) : f === 'p' ? Math.round(v) + '%' : fmt(Math.round(v)); }
function roll(r) { $$('[data-n]', r).forEach(e => { const id = e.dataset.n, to = +e.dataset.v, a = prev[id] ?? (calm ? to : 0), f = e.dataset.f; prev[id] = to; if (a === to || calm) return e.textContent = show(to, f); const t0 = performance.now(); (function go(t) { const k = clamp((t - t0) / 900, 0, 1), q = 1 - (1 - k) ** 4; e.textContent = show(a + (to - a) * q, f); if (k < 1 && e.isConnected) requestAnimationFrame(go); })(t0); }); }
const tick = `<span class="tick">${ic('check')}</span>`;
const head = (t, r = '') => `<header><h2>${t}</h2>${r}</header>`;
const rb = (a, i, l) => `<button class="rb" data-a="${a}" aria-label="${l}">${ic(i)}</button>`;
const ring = (r, p, c, w = 13, bg = 1) => { const L = 2 * Math.PI * r; return `${bg ? `<circle r="${r}" fill="none" stroke="${c}" stroke-opacity=".15" stroke-width="${w}"/>` : ''}<circle r="${r}" fill="none" stroke="${c}" stroke-width="${p > 0 ? w : 0}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - clamp(p, .004, 1))}" transform="rotate(-90)"/>`; };
const arc = (p, l) => `<svg viewBox="-29 -29 58 58" role="img" aria-label="${Math.round(p * 100)} percent">${ring(24, p, '#3795ff', 5)}<text text-anchor="middle" dy=".35em" fill="#e7f3fd" font-size="14" font-weight="500">${Math.round(clamp(p, 0, 1) * 100)}</text></svg>`;

function area(box, pts, { f, min, goal, label, gold }) {
  const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; const L = 8, R = 58, Tp = 16, B = 26, vs = pts.map(p => p.v), lo = min ?? Math.min(...vs), hi = Math.max(...vs, goal ?? -1e9), pad = (hi - lo) * .06 || 1;
  const x = i => L + i * (w - L - R) / Math.max(1, pts.length - 1), y = v => h - B - (v - lo) / (hi + pad - lo) * (h - B - Tp);
  const xy = pts.map((p, i) => [x(i), y(p.v)]); let d = `M${xy[0]}`; for (let i = 1; i < xy.length; i++) { const [a, b] = xy[i - 1], [c, e] = xy[i], m = (a + c) / 2; d += `C${m},${b} ${m},${e} ${c},${e}`; }
  const ticks = [0, 1, 2, 3].map(i => lo + (hi - lo) * i / 3), every = Math.max(1, Math.ceil(pts.length / Math.max(2, Math.floor(w / 110))));
  box.innerHTML = `<svg role="img" aria-label="${esc(label)}">${ticks.map(v => `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(190,222,255,.09)"/><text x="${w - R + 12}" y="${y(v) + 4}">${f(v, 1)}</text>`).join('')}${goal ? `<line x1="${L}" x2="${w - R}" y1="${y(goal)}" y2="${y(goal)}" stroke="#91d2ff" stroke-dasharray="3 6"/>` : ''}<path d="${d}L${xy.at(-1)[0]},${h - B}L${L},${h - B}Z" fill="url(#${gold ? 'gG' : 'gA'})"/><path d="${d}" fill="none" stroke="${gold ? '#ffb650' : '#3795ff'}" stroke-width="2.500" stroke-linecap="round" style="filter:drop-shadow(0 0 9px ${gold ? 'rgba(255,165,60,.7)' : 'rgba(36,128,255,.8)'})"/>${pts.map((p, i) => i % every === Math.floor(every / 2) ? `<text x="${x(i)}" y="${h - 5}" text-anchor="middle">${at(p.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</text>` : '').join('')}<g class="cur"><line y1="${Tp}" y2="${h - B}" stroke="rgba(222,240,255,.5)"/><circle r="6" fill="#eaf6ff" stroke="#2b88ff" stroke-width="3"/></g></svg><div class="tip"></div>`;
  const g = $('.cur', box), tip = $('.tip', box), place = (i, on) => { const [a, b] = xy[i]; $('line', g).setAttribute('transform', `translate(${a})`); $('circle', g).setAttribute('cx', a); $('circle', g).setAttribute('cy', b); $('line', g).style.opacity = on ? 1 : 0; tip.style.opacity = on ? 1 : 0; tip.innerHTML = `<b>${f(pts[i].v)}</b>${at(pts[i].d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`; tip.style.transform = `translate(${clamp(a - tip.offsetWidth / 2, 0, w - tip.offsetWidth)}px,${Math.max(-10, b - 66)}px)`; };
  place(pts.length - 1, false); box.onpointermove = e => place(clamp(Math.round((e.clientX - box.getBoundingClientRect().left - L) / ((w - L - R) / Math.max(1, pts.length - 1))), 0, pts.length - 1), true); box.onpointerleave = () => place(pts.length - 1, false);
}
const cum = days => { const a = S.tx.slice().sort((p, q) => p.d < q.d ? -1 : 1), o = [], st = Math.max(1, Math.round(days / 26)); for (let i = days; i >= 0; i -= st) { const k = iso(ago(i)); o.push({ d: k, v: sum(a.filter(x => x.d <= k).map(x => x.v)) }); } if (o.at(-1).d !== iso(new Date())) o.push({ d: iso(new Date()), v: total() }); return o; };

/* What is happening, or what comes next, over the whole day */
const span = h => { const m = Math.max(1, Math.round(h * 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
function nextUp() {
  const h = now(), l = dayItems().filter(e => !e.all), cur = l.find(e => !e.done && e.s <= h && e.e > h), nx = comingUp(1)[0];
  const at1 = nx && (nx.day === iso(new Date()) ? `in ${span(nx.s - h)}` : `${K.dayName(at(nx.day))}${nx.all ? '' : `, ${hm(nx.s)}`}`);
  const lab = cur ? `Now, until ${hm(cur.e)}` : 'Now', big = cur ? esc(cur.t) : 'Open time', line = cur ? `${span(cur.e - h)} left` : nx ? `Next: ${esc(nx.t)}, ${at1}` : calKnown() ? 'Nothing is booked in the next two weeks' : 'The calendar has not been read';
  return `<div class="nxt"><small>${lab}</small><b>${big}</b><span>${line}</span>
  <div class="trk" role="img" aria-label="Today, hour by hour">${l.map(e => `<i class="k-${e.k} ${e.e <= h ? 'dn' : ''}" style="left:${e.s / 24 * 100}%;width:${(Math.min(24, e.e) - e.s) / 24 * 100}%"></i>`).join('')}<u style="left:${h / 24 * 100}%"></u></div><div class="hrs"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
  <div class="row foc"><button class="cta" data-a="camp:60">${ic('play')}Focus, 1 hour</button><button class="chip" data-a="camp:120">2 hours</button></div></div>`;
}
const heroLine = () => { const { l, d, o } = (() => { const l = P.forToday(S.tasks, iso(new Date())), d = l.filter(t => t.done).length; return { l, d, o: l.length - d }; })(), ev = dayItems().filter(e => !e.task && (e.all || e.e > now())).length; return `${!l.length ? 'No tasks yet today.' : !o ? 'Every task today is done.' : `${words(o)} ${o === 1 ? 'task is' : 'tasks are'} open${d ? `, ${words(d).toLowerCase()} ${d === 1 ? 'is' : 'are'} done` : ''}.`} ${ev ? `${words(ev)} ${ev === 1 ? 'engagement remains' : 'engagements remain'}.` : calKnown() ? 'Nothing else is booked.' : ''}`; };

/* Small print that earns its place */
const treasury = () => { const t = total(), g = aimRev(), per = g / 100, laid = Math.min(100, Math.floor(t / per)), nxt = per - t % per, m = sum(S.tx.filter(x => x.d >= iso(ago(30))).map(x => x.v)), days = m > 0 && t < g ? Math.ceil((g - t) / m * 30) : 0, by = new Date(Date.now() + days * DAY); return { per, laid, nxt, m, by: t >= g ? 'Complete' : days && days < 2000 ? by.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not yet known' }; };
const pace = () => { const w = S.weights.slice(-9); if (w.length < 3) return w.length ? 'Three weights are needed to show the pace.' : ''; const k = (w.at(-1).v - w[0].v) / ((at(w.at(-1).d) - at(w[0].d)) / DAY / 7 || 1), left = aimKg() - kg(); return `${k >= 0 ? '+' : ''}${fmt(k, 2)} kg a week${Math.abs(k) > .02 && left * k > 0 ? `, ${aimKg()} kg by ${new Date(Date.now() + left / k * 7 * DAY).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}` : ''}`; };
const spark = s => { const n = 12, o = Array(n).fill(0), t0 = ago(178).getTime(), sp = Date.now() - t0; S.tx.filter(x => x.s === s).forEach(x => { const k = Math.floor((at(x.d) - t0) / sp * n); if (k >= 0) o[Math.min(n - 1, k)] += x.v; }); let c = 0; const v = o.map(x => c += x), mx = Math.max(1, c); return v.map((y, i) => `${i ? 'L' : 'M'}${i / (n - 1) * 100},${26 - y / mx * 22}`).join(''); };

/* Cards */
let range = 178, topCard = 0, wkOff = 0, book = 'b0', br = null;
const ui = { goal: null, own: false, tab: 'all', find: '', ig: null, year: new Date().getFullYear(), month: new Date().getMonth() };
const none = (t, b = '') => `<div class="none"><p>${t}</p>${b}</div>`;
/* Days in a row a discipline was kept, up to today. Today counts once it is kept. */
const streak = k => { let n = T().h[k] ? 1 : 0; for (let i = 1; S['day-' + iso(ago(i))]?.h?.[k]; i++) n++; return n; };
const streakText = k => { const n = streak(k); return n > 1 ? `${n} days` : ''; };
const igFrom = d => d && Array.isArray(d.posts) && d.at ? d : false;
const conn = createConnections(k => { if (k === 'mail') up('mail', 'inbox', 'links'); else { up('day', 'week', 'aims', 'links'); freshHero(); } });
const freshHero = () => { const n = $('.nxt'), p = $('#hline'); if (n) n.outerHTML = nextUp(); if (p) p.textContent = heroLine(); };
const K = createCards({ S, conn, ui, ic, head, rb, tick, num, esc, fmt, eur, hm, now, wd, span, gp, kg, total, dayItems, comingUp, calKnown, ON, stepDone, aimKg, aimRev });
const HCOLS = [1, 1, 2, 3, 2, 3, 3, 4, 4][HABITS.length] ?? (HABITS.length % 3 ? 4 : 3);
const C = {
  ...K.cards,
  hero: { c: 's7', h() { const h = now(), g = h < 5 ? 'Burning late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; return `<h2>${g}, ${esc(S.cfg.name)}</h2><p id="hline">${heroLine()}</p><div class="fig" data-slot="fig"></div>${nextUp()}`; } },
  water: { c: 's3 c', h: () => `${head('Water')}<div class="liq" data-slot="water" data-a="water:1"></div><p class="sm wl">${fmt(T().water * .25, 2)} of 2 litres</p><div class="row"><div class="big" style="font-size:38px;margin-right:auto">${T().water}<sub>/ 8</sub></div>${rb('water:-1', 'minus', 'One glass fewer')}${rb('water:1', 'plus', 'One more glass')}</div>` },
  sleep: { c: 's3 c', h() {
    const rec = T().sleep, v = rec ?? 4, q = (v - 4) / 6, a = Math.PI * (1 - q), hx = Math.cos(a) * 100, hy = -Math.sin(a) * 100, L = Math.PI * 100, hist = [6, 5, 4, 3, 2, 1].map(i => S['day-' + iso(ago(i))]?.sleep ?? 0);
    return `${head('Sleep', `<small>${rec == null ? 'Drag to record' : v >= 7.5 ? 'Well restored' : v >= 6 ? 'Sufficient' : 'In debt'}</small>`)}<div class="dial" data-dial role="slider" tabindex="0" aria-label="Hours slept" aria-valuemin="4" aria-valuemax="10" aria-valuenow="${v}" ${rec == null ? 'aria-valuetext="Not recorded"' : ''}><svg viewBox="-122 -118 244 132"><path d="M-100 0A100 100 0 0 1 100 0" fill="none" stroke="rgba(150,203,255,.12)" stroke-width="13" stroke-linecap="round"/><path class="dp" d="M-100 0A100 100 0 0 1 100 0" fill="none" stroke="url(#gE)" stroke-width="13" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - q)}"/><g class="dh" transform="translate(${hx} ${hy})"><circle r="17" fill="#3795ff" opacity=".35"/><circle r="12.500" fill="#dff3ff"/></g></svg><div class="big"><span class="dv">${rec == null ? 0 : fmt(v, 1)}</span><sub>h</sub></div></div><div class="nights">${[...hist, rec ?? 0].map((n, i) => `<div class="${i === 6 ? 't' : ''}"><i style="--h:${clamp(n * 10, 0, 100)}%"></i>${ago(6 - i).toLocaleDateString('en-GB', { weekday: 'narrow' })}</div>`).join('')}</div>`; } },
  macro: { c: 's5 c', h() {
    const m = macros(), k = kcal(m), G = X.MACROS, P = [m[0] * 4, m[1] * 4, m[2] * 9], CO = ['#85ccff', '#2b88ff', '#0f47c9'], L = 2 * Math.PI * 50; let o = 0;
    return `${head('Nutrition', rb('meal', 'plus', 'Add a meal'))}<div class="mac"><div class="ring"><svg viewBox="-60 -60 120 120"><circle r="50" fill="none" stroke="rgba(150,203,255,.1)" stroke-width="13"/>${k ? P.map((p, i) => { const f = p / k * L, s = `<circle r="50" fill="none" stroke="${CO[i]}" stroke-width="13" stroke-dasharray="${Math.max(0, f - 3)} ${L}" stroke-dashoffset="${-o}" transform="rotate(-90)"/>`; o += f; return s; }).join('') : ''}</svg><div><span class="big">${num('kc', k)}</span><span class="sm">of ${fmt(kcal(G))}</span></div></div><ul>${['Carbs', 'Protein', 'Fat'].map((t, i) => `<li><span><b style="font-weight:500">${t}</b><small>${m[i]} / ${G[i]} g</small></span><div class="bar"><i style="width:${clamp(m[i] / G[i] * 100, 0, 100)}%;background:${CO[i]}"></i></div></li>`).join('')}</ul></div><p class="sm">${fmt(Math.max(0, kcal(G) - k))} kcal and ${Math.max(0, G[1] - m[1])} g of protein remain</p>`; } },
  habits: { c: 's6 c', h: () => `${head('Disciplines', `<small>${HABITS.filter(h => T().h[h[0]]).length} of ${HABITS.length} kept</small>`)}<div class="hab${HABITS.length === 8 ? '"' : ` few" style="--n:${HCOLS}"`}>${HABITS.map(([k, t, s, i]) => { const on = !!T().h[k]; return `<button data-a="habit:${k}" aria-pressed="${on}"><span class="row">${ic(i)}<span>${streakText(k)}</span></span><b>${t}</b><small>${s}</small></button>`; }).join('')}</div>` },
  count: { c: 's7 c wide', h() { const d = new Date(), y = d.getFullYear(), left = Math.ceil((new Date(y + 1, 0, 1) - d) / DAY), wk = Math.min(51, Math.floor((d - new Date(y, 0, 1)) / DAY / 7)); return `${head(`Until ${y + 1}`)}<div class="big">${num('left', left)}</div><p style="color:var(--dim);margin-top:4px">${left === 1 ? 'day remains' : 'days remain'} in ${y}</p><div class="into">${S.goals.map(g => { const p = Math.round(clamp(gp(g), 0, 1) * 100); return `<div><span>${esc(g.t)}</span><b>${p}%</b><div class="bar"><i style="width:${p}%"></i></div></div>`; }).join('')}</div><div class="weeks" role="img" aria-label="Week ${wk + 1} of 52">${Array.from({ length: 52 }, (_, i) => `<i class="${i === wk ? 'n' : i > wk ? 'f' : ''}"></i>`).join('')}</div>`; } },

  frame: { c: 's3 c', h() {
    const k = kg(), g = aimKg(), t = S.cfg.height, pos = v => clamp((v - 17) / 16 * 100, 0, 100), hd = head(`To ${g === X.CFG.goalKg ? X.WORDS.kg : g + ' kg'}${X.WORDS.body ? `, ${X.WORDS.body}` : ''}`, rb('weigh', 'plus', 'Log weight'));
    const fat = S.cfg.goalBf ? `<div class="metric"><span>Goal body fat</span><b>${S.cfg.goalBf}<sub>%</sub></b></div>` : '', aims = `<div class="metric"><span>Goal weight</span><b>${g}<sub>kg</sub></b></div>${fat}`;
    if (k == null) return `${hd}<div class="big" style="font-size:66px">${g}<sub>kg</sub></div><p style="color:var(--dim);margin:10px 0 18px">is the goal. Log the first weight and the road begins there.</p><button class="cta" data-a="weigh">${ic('plus')}Log weight</button><div class="end" style="padding-top:18px"><div class="metric"><span>Weight now</span><b class="un">Not logged</b></div><div class="metric"><span>Body fat now</span><b class="un">${S.cfg.bf ? fmt(S.cfg.bf, 1) + ' %' : 'Not set'}</b></div>${fat}</div>`;
    return `${hd}<div class="big" style="font-size:66px">${num('kg', k, '1')}<sub>kg</sub></div><div class="bar" style="margin:14px 0 8px"><i style="width:${bodyP() * 100}%"></i></div><p class="sm" style="margin-bottom:8px">${fmt(bodyP() < 1 ? Math.abs(g - k) : 0, 1)} kg to the goal, from ${fmt(from0(), 1)}</p>${aims}
    ${t ? `<div class="metric"><span>BMI</span><b>${fmt(bmi(k), 1)}</b><div class="scale"><i style="left:${pos(bmi(k))}%"></i><i class="gl" style="left:${pos(bmi(g))}%"></i></div><small class="sm" style="grid-column:1/-1">${fmt(bmi(g), 1)} at ${g} kg. BMI cannot tell muscle from fat.</small></div>` : ''}${S.cfg.bf ? `<div class="metric"><span>Body fat</span><b>${fmt(S.cfg.bf, 1)}<sub>%</sub></b></div><div class="metric"><span>Lean mass</span><b>${fmt(lean(), 1)}<sub>kg</sub></b></div>` : `<p class="sm" style="margin-top:10px">Add height and body fat in the settings to see more.</p>`}`; } },
  fig: { c: 's5 c', h: () => `<header><h2 style="font-size:26px">${ON.train ? part().name : 'The body'}</h2>${Object.keys(SPLIT).map(k => `<button class="chip" data-a="split:${k}" aria-pressed="${k === split}">${SPLIT[k].name}</button>`).join('')}</header><div class="fig" data-slot="fig"></div><div class="ft">${!ON.kg ? '' : `<label class="mass"><span>Watch the body arrive</span><b id="massv">${massText()}</b><input type="range" id="mass" min="0" max="1" step="0.01" value="${massAt}" style="--v:${massAt * 100}%" aria-label="Preview the body at the goal weight"></label>`}<div class="row"><button class="chip" data-a="xray" aria-pressed="${xr}">X-ray</button>${rb('turn', 'turn', 'Turn the figure')}${part().clip ? `<button class="cta" data-a="move">${ic('play')}Show the movement</button>` : ''}</div></div>` },
  work: { c: 's4 c', h() { if (!part().ex.length) return `${head('Session')}${none(part().sub)}`; const d = setsOf(), q = part().ex, all = sum(q.map(e => e[2])); return `${head('Session', `<small>${sum(d)} of ${all} sets</small>`)}<p class="sm" style="margin:-8px 0 10px">${part().sub}</p>${q.map((e, i) => `<div class="ex ${i === exi ? 'on' : ''}" data-a="ex:${i}"><div><b>${e[0]}</b><small>${e[1]}, ${e[2]} sets</small></div><div class="sets">${Array.from({ length: e[2] }, (_, n) => `<button data-a="set:${i}:${n}" aria-pressed="${n < d[i]}" aria-label="Set ${n + 1} of ${e[0]}">${n + 1}</button>`).join('')}</div></div>`).join('')}<div class="end" style="padding-top:14px"><div class="bar"><i style="width:${sum(d) / all * 100}%"></i></div></div>`; } },
  trend: { c: 's3 c', h: () => `${head('Weight', S.weights.length ? `<small>${S.weights.length} logged</small>` : '')}${S.weights.length > 1 ? '<div class="plot" data-plot="kg"></div>' : none(S.weights.length ? 'One weight is logged. The line begins with the second.' : 'The line begins with your first weight.', S.weights.length ? '' : `<button class="chip" data-a="weigh">Log weight</button>`)}<p class="sm" style="margin-top:10px">${pace()}</p>` },
  vol: { c: 's4 c', h() { const b = {}, w = wd(new Date()), days = Array.from({ length: w + 1 }, (_, i) => S['day-' + iso(ago(i))]?.sets || {}), n = { chest: 'Chest', lats: 'Back', shoulders: 'Shoulders', quads: 'Quads', hamstrings: 'Hamstrings', biceps: 'Biceps', triceps: 'Triceps', abs: 'Abs' }; for (const s in SPLIT) SPLIT[s].ex.forEach((e, i) => { const c = sum(days.map(x => x[s + i] || 0)); for (const k in e[3]) if (e[3][k] >= .8 && n[k]) b[k] = (b[k] || 0) + c; }); return `${head('Weekly volume', '<small>Sets since Monday</small>')}<div class="hb">${Object.keys(n).map(k => `<div><span>${n[k]}</span><span class="bar"><i style="width:${clamp((b[k] || 0) / 20 * 100, 0, 100)}%"></i></span><b>${b[k] || 0} sets</b></div>`).join('')}</div>`; } },

  capo: { id: 'v-cap', c: 's5 c', h() { const t = total(), q = treasury(); return `${head(`To ${aimRev() === X.CFG.rev ? X.WORDS.rev : eur(aimRev())}`, `<button class="cta" data-a="earn">${ic('plus')}${X.MONEY.log}</button>`)}<div class="vaultw"><div class="liq" data-slot="orb"></div><div class="mil">${[1, .75, .5, .25].map(m => `<span data-m="${m}" class="${t >= m * aimRev() ? 'got' : ''}">${eur(aimRev() * m)}</span>`).join('')}</div></div><div class="row" style="align-items:flex-end"><div class="big" style="margin-right:auto">${num('cap2', t, 'e')}</div><div class="up" style="font-size:22px">${num('cp2', t / aimRev() * 100, 'p')}</div></div><dl class="facts"><div><dt>Bars laid</dt><dd>${q.laid} of 100</dd></div><div><dt>Next bar in</dt><dd>${eur(q.nxt)}</dd></div><div><dt>Last 30 days</dt><dd>${eur(q.m)}</dd></div><div><dt>Complete by</dt><dd>${q.by}</dd></div></dl>`; } },
  line: { c: 's7 c', h: () => `${head(X.MONEY.total, [[30, '1M'], [90, '3M'], [178, '6M']].map(([d, l]) => `<button class="chip" data-a="range:${d}" aria-pressed="${range === d}">${l}</button>`).join(''))}${S.tx.length ? '<div class="plot" data-plot="cap"></div>' : none(`The line begins with the first ${X.MONEY.one} you log.`, `<button class="chip" data-a="earn">${ic('plus')}${X.MONEY.log}</button>`)}` },
  cards: { c: 's4 c', h() { const k = X.COMPANIES.map(c => c[0]), kind = X.COMPANIES.map(c => c[1]), bg = ['linear-gradient(140deg,#5aa4ff,#1b55e0 55%,#0a2680)', 'linear-gradient(140deg,#26354f,#0f1728 58%,#070b14)', 'linear-gradient(140deg,#fff0d4,#f5c57c 55%,#d8933a)'], o = k.map((_, i) => (i - topCard + k.length) % k.length); return `${head('Companies', '<small>Tap to draw one forward</small>')}<div class="stack end">${k.map((s, i) => { const v = sum(S.tx.filter(x => x.s === s).map(x => x.v)), m = sum(S.tx.filter(x => x.s === s && x.d >= iso(ago(30))).map(x => x.v)); return `<button data-a="card:${i}" class="bk ${i === 2 ? 'lt' : ''}" style="background:${bg[i]};z-index:${3 - o[i]};transform:translateY(${-o[i] * 44}px) scale(${1 - o[i] * .05});${o[i] ? 'filter:brightness(.74)' : ''}"><svg class="gui" viewBox="0 0 340 210" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 11 }, (_, n) => `<path d="M${-40 + n * 9} 230C${70 + n * 11} ${130 - n * 9},${190 + n * 7} ${190 - n * 12},${390} ${-10 + n * 13}"/>`).join('')}</svg><span class="row"><span><b>${STREAMS[s]}</b><small>${kind[i]}</small></span><svg class="i big-i" aria-hidden="true"><use href="#i-${X.STREAM_ICONS[s]}"/></svg></span><span class="row bt"><span><small>Logged here</small><span class="big">${eur(v)}</span></span><span class="mo">${v ? `<svg viewBox="0 0 100 28" preserveAspectRatio="none"><path d="${spark(s)}"/></svg>` : ''}<small>${eur(m)} in 30 days</small></span></span></button>`; }).join('')}</div>`; } },
  streams: { c: 's4 c', h() { const t = total() || 1, v = Object.keys(STREAMS).map(s => [s, sum(S.tx.filter(x => x.s === s).map(x => x.v))]).sort((a, b) => b[1] - a[1]), mx = v[0][1] || 1; return `${head('Sources')}<div class="hb" style="gap:17px;margin:auto 0">${v.map(([s, n]) => `<div><span>${STREAMS[s]}</span><span class="bar" style="height:13px;border-radius:7px"><i style="width:${n / mx * 100}%;border-radius:7px"></i></span><b>${eur(n)}</b></div>`).join('')}</div><p class="sm"${X.COMPANIES.length ? '' : ' style="padding-top:14px"'}>${v[0][1] ? `${STREAMS[v[0][0]]} carries ${Math.round(v[0][1] / t * 100)}% of the total.` : `Log the first ${X.MONEY.what} to see where it comes from.`}</p>`; } },
  ledger: { c: 's4 c', h: () => `${head('Ledger')}<div class="led">${S.tx.slice().sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0).slice(0, 5).map(x => `<div><i>${ic(X.STREAM_ICONS[x.s])}</i><span><b>${esc(x.t)}</b><small>${STREAMS[x.s]}, ${at(x.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></span><em>+${eur(x.v)}</em></div>`).join('') || none('The ledger awaits its first entry.')}</div>` },

  week: { id: 'v-week', c: 's12', h() {
    const m = new Date(); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - wd(m) + wkOff * 7); const td = iso(new Date()), dt = i => { const d = new Date(m); d.setDate(d.getDate() + i); return d; };
    const tag = e => e.cal && e.url ? ['a', `href="${esc(e.url)}" target="_blank" rel="noopener"`] : e.cal ? ['div', ''] : ['button', `data-a="${e.task ? 'edit' : 'ev'}:${e.id}"`];
    const col = i => { const t = iso(dt(i)) === td, l = P.lanes(dayItems(dt(i)).filter(e => !e.all && e.e > 6).map(e => ({ ...e, s0: e.s, s: Math.max(6, e.s) }))); return `<div class="col ${t ? 't' : ''}" data-col="${i}">${l.map(e => { const [g, x] = tag(e); return `<${g} class="ev k-${e.k} ${e.done ? 'dn' : ''}" ${x} style="top:calc(var(--hh)*${e.s - 6} + 2px);height:calc(var(--hh)*${Math.max(.5, e.e - e.s)} - 4px);left:calc(${e.lane / e.of * 100}% + 4px);width:calc(${100 / e.of}% - 8px)"><b>${esc(e.t)}</b>${e.e - e.s >= 1 ? `<small>${hm(e.s0)}</small>` : ''}</${g}>`; }).join('')}${t && now() > 6 ? `<i class="nowl" style="top:calc(var(--hh)*${now() - 6})"></i>` : ''}</div>`; };
    const top = i => dayItems(dt(i)).filter(e => e.all || e.e <= 6).slice(0, 2).map(e => `<span class="allday">${esc(e.t)}</span>`).join('');
    return `<div class="wk" style="--hh:52px"><div class="hd"></div>${Array.from({ length: 7 }, (_, i) => `<div class="hd ${iso(dt(i)) === td ? 't' : ''}">${dt(i).toLocaleDateString('en-GB', { weekday: 'short' })}<b>${dt(i).getDate()}</b>${top(i)}</div>`).join('')}<div class="hr">${Array.from({ length: 17 }, (_, i) => `<span style="top:calc(var(--hh)*${i + 1})">${hm(i + 7)}</span>`).join('')}</div>${Array.from({ length: 7 }, (_, i) => col(i)).join('')}</div>`; } },

  map: { c: 's7 c', h: () => `${head(X.MAP_TITLE, '<small>Select a world. Drag to turn it.</small>')}<canvas></canvas>` },
  wheel: { c: 's5 c', h() { const k = Object.keys(S.wheel), set = k.filter(n => S.wheel[n]), R = n => S.wheel[n] ? S.wheel[n] * 10 : 50, lo = k.reduce((a, b) => S.wheel[a] <= S.wheel[b] ? a : b), P = (i, r) => { const a = i / k.length * 2 * Math.PI - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; }; return `${head('Life in balance', '<small>Drag a point</small>')}<div class="wheel" data-wheel><svg viewBox="-150 -132 300 264">${[2, 4, 6, 8, 10].map(n => `<polygon points="${k.map((_, i) => P(i, n * 10).join()).join(' ')}" fill="none" stroke="rgba(178,215,255,${n === 10 ? .24 : .1})"/>`).join('')}${k.map((_, i) => `<line x2="${P(i, 100)[0]}" y2="${P(i, 100)[1]}" stroke="rgba(178,215,255,.1)"/>`).join('')}${set.length === k.length ? `<polygon points="${k.map((n, i) => P(i, R(n)).join()).join(' ')}" fill="rgba(38,128,255,.34)" stroke="#4ca4ff" stroke-width="2" stroke-linejoin="round"/>` : ''}${k.map((n, i) => { const [x, y] = P(i, R(n)), [a, b] = P(i, 119); return `<circle class="h" data-ax="${i}" cx="${x}" cy="${y}" r="6.500" fill="${S.wheel[n] ? '#dff3ff' : '#0b1d42'}" stroke="#2b88ff" stroke-width="2.500"/><text x="${a}" y="${b + 4}" text-anchor="${Math.abs(a) < 8 ? 'middle' : a > 0 ? 'start' : 'end'}" dx="${Math.abs(a) < 8 ? 0 : a > 0 ? -8 : 8}">${n} ${S.wheel[n] || ''}</text>`; }).join('')}</svg></div><p class="sm">${set.length === k.length ? `${lo} stands lowest. Begin there.` : set.length ? `${set.length} of ${k.length} parts of life are scored.` : 'Nothing is scored yet. Drag each point to where life stands today.'}</p>`; } },
  heat: { c: 's12 c', h() { const n = 44 * 7, day = wd(new Date()), kept = i => HABITS.filter(h => S['day-' + iso(ago(n - 7 + day - i))]?.h?.[h[0]]).length, a = Array.from({ length: n }, (_, i) => i > n - 7 + day ? 0 : Math.ceil(kept(i) / HABITS.length * 4)); return `${head('Constancy', `<small>${sum(a) ? '44 weeks' : 'Each discipline you keep lights the day'}</small>`)}<div class="heat" role="img" aria-label="Disciplines kept each day">${a.map((v, i) => `<i class="${i > n - 7 + day ? '' : 'l' + v} ${i === n - 7 + day ? 't' : ''}"></i>`).join('')}</div>`; } },

  journal: { c: 's5 c', h: () => `${head('One line a day', `<small>${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</small>`)}<textarea class="field" id="line" rows="4" placeholder="What deserves to be remembered about today?" aria-label="Journal">${esc(T().line)}</textarea><div class="jr">${[1, 2, 3, 4, 5, 6, 7].map(n => [n, S['day-' + iso(ago(n))]?.line]).filter(x => x[1]).slice(0, 2).map(([n, t]) => `<p><time>${ago(n).toLocaleDateString('en-GB', { weekday: 'long' })}</time>${esc(t)}</p>`).join('')}</div>` },
  breathe: { c: 's4 c', h: () => `${head('Breathe', `<button class="chip" data-a="breathe">${br ? 'End' : 'Begin'}</button>`)}<div class="bre">${Array.from({ length: 8 }, (_, i) => `<i class="p" style="--k:${i};--b:.35"></i>`).join('')}<strong>${br ? 'Inhale' : 'Four, four, six'}</strong></div>` },
  mood: { c: 's3 c', h: () => `${head('Temper')}<div class="mood">${['Low', 'Flat', 'Even', 'Keen', 'Lit'].map((t, i) => `<button data-a="mood:${i + 1}" aria-pressed="${T().mood === i + 1}"><i style="height:${14 + i * 14}%"></i>${t}</button>`).join('')}</div><div class="end" style="padding-top:16px"><span class="row"><span style="margin-right:auto;color:var(--dim)">Energy</span><b id="enl" style="font-weight:400">${T().energy == null ? 'Not set' : T().energy + '%'}</b></span><input type="range" id="energy" min="0" max="100" value="${T().energy ?? 50}" style="--v:${T().energy ?? 0}%" aria-label="Energy"></div>` },
  quote: { c: 's7 c quo', h() {
    const m = S.mantra || X.MANTRA, z = t => clamp(Math.sqrt(26 / Math.max(26, t.length)), .42, 1).toFixed(2);
    return mant == null ? `${head('Mantra', rb('mantra', 'pen', 'Change the mantra'))}<button class="say" data-a="mantra" aria-label="Change the mantra: ${esc(m)}" style="--f:${z(m)}">${esc(m)}</button>`
      : `${head('Mantra', '<small>Return to keep, Esc to leave it</small>')}<form data-f="mantra"><textarea id="mant" class="say" rows="3" maxlength="140" aria-label="Your mantra" placeholder="Write the line you live by" style="--f:${z(mant)}">${esc(mant)}</textarea><div class="ft"><button type="button" class="chip" data-a="mantra:x">Cancel</button><button class="cta">Keep it</button></div></form>`; } },
  shelf: { c: 's5 c', h() { if (!S.books.length) return `${head('The library')}${none('No book is chosen yet. Tell Claude the title and the page count of the first one.')}`; const b = S.books.find(x => x.id === book) || S.books[0]; return `${head('The library', rb('pages', 'plus', 'Read ten pages'))}<div class="row" style="margin-bottom:12px"><div style="flex:1"><b style="font-weight:500">${esc(b.t)}</b><div class="sm">${esc(b.a)}, ${b.p} of ${b.n} pages</div><div class="bar" style="margin-top:9px"><i style="width:${b.p / b.n * 100}%"></i></div></div></div><div class="shelf">${S.books.map(x => ({ ...x, c: X.BOOKS.find(b => b.id === x.id)?.c || x.c })).map(x => `<button data-a="book:${x.id}" aria-pressed="${x.id === b.id}" style="--h:${x.h}px;--c:${x.c};${['#4d9de9', '#6297c9'].includes(x.c) ? 'color:#04122c' : ''}"><span>${esc(x.t)}</span></button>`).join('')}</div>`; } }
};
/* The tasks that move a goal */
const moves = id => { const l = S.tasks.filter(t => t.g === id && !t.gone), d = l.filter(t => t.done).length; return l.length ? `<p class="sm end mv">${d} of ${l.length} ${l.length === 1 ? 'task' : 'tasks'} done for this goal</p>` : ''; };
const goalCard = id => ({ c: 's4 c goal', h() { const g = S.goals.find(x => x.id === id); if (!g) return ''; const p = gp(g); return `<div class="row"><h3>${esc(g.t)}</h3>${arc(p)}</div><ul>${g.steps.map((s, i) => `<li><button role="checkbox" aria-checked="${stepDone(g, s)}" data-a="step:${g.id}:${i}">${tick}<span>${esc(s.t)}</span></button></li>`).join('')}</ul>${moves(id)}`; } });
C.count4 = { ...C.count, c: 's12 c wide' };
const PAGES = {
  today: ['Today', ['hero', 'tasks', 'day', 'mail', 'insta', 'habits', 'water', 'sleep', 'macro', 'count'], [.50, .70, 6, .34, 1]],
  inbox: ['Inbox', ['inbox', 'frommail', 'links'], [.62, .40, 5, .34, .9]],
  insta: ['Instagram', ['igsum', 'igbars', 'igposts'], [.40, .55, 5, .36, .95]],
  body: ['Body', ['frame', 'fig', 'work', 'trend', 'vol'], [.48, .52, 4.5, .42, .85]],
  capital: ['Capital', ['capo', 'line', 'aims', 'cards', 'streams', 'ledger'], [.24, .60, 6, .42, 1.05]],
  week: ['The week', ['week', 'record', ...(!ON.mail && (ON.cal || ON.ig) ? ['links'] : [])], [.80, .92, 3, .34, .9]],
  year: [X.YEAR, ['aims', 'map', 'wheel', ...X.GOALS.map(g => 'g:' + g.id), 'heat', 'count4'], [.36, .66, 6, .30, .95]],
  mind: ['Mind', ['dump', 'notes', 'journal', 'breathe', 'mood', 'quote', 'shelf'], [.55, .30, 4, .36, .9]]
};
/* A card goes when what it shows is off or empty, a page goes when its subject does. */
const GONE = { mail: !ON.mail, insta: !ON.ig, habits: !HABITS.length, heat: !HABITS.length, macro: !ON.food, frame: !ON.kg, trend: !ON.kg, work: !ON.train, vol: !ON.train, cards: !X.COMPANIES.length, map: !X.WORLD.length, wheel: !Object.keys(X.WHEEL).length };
const SHUT = { inbox: !ON.mail, insta: !ON.ig, body: !ON.kg && !ON.train, capital: !ON.money };
const VIEWS = Object.fromEntries(Object.entries(PAGES).filter(([v]) => !SHUT[v]).map(([v, [t, cs, mood]]) => [v, [t, cs.filter(c => !GONE[c]), mood]]));
/* How wide each card is, in twelfths. A row that is not full is given to the cards in it, from the last one on. */
function widths(cs) {
  if (cs.includes('fig')) return GONE.work ? { frame: 5, fig: 7, trend: 5 } : GONE.frame ? { fig: 6, work: 6, vol: 6 } : {};
  const n = X.GOALS.length, goals = cs.filter(c => c.startsWith('g:')), own = c => goals.includes(c) && n % 3 === 1 && goals.indexOf(c) >= n - 4 ? 6 : +card(c).c.match(/^s(\d+)/)[1], rows = [[]];
  for (const c of cs) { if (sum(rows.at(-1).map(own)) + own(c) > 12) rows.push([]); rows.at(-1).push(c); }
  return Object.fromEntries(rows.flatMap(r => { const left = 12 - sum(r.map(own)), k = r.length; return r.map((c, i) => [c, own(c) + Math.floor((left + i) / k)]); }));
}
const ICON = { today: 'today', inbox: 'inbox', insta: 'insta', body: 'body', capital: 'capital', week: 'week', year: 'year', mind: 'mind' };
$('#rail nav').innerHTML = `<button id="seal" data-a="settings" aria-label="${X.BRAND}, settings"><svg viewBox="0 0 46 46" width="46" height="46"><circle cx="23" cy="23" r="21" fill="url(#gE)"/><path d="${X.SEAL}" stroke="#03102a" stroke-width="3.200" stroke-linecap="round" fill="none"/></svg><span class="lb">${X.BRAND}</span></button>${Object.keys(VIEWS).map(v => `<button data-a="go:${v}" aria-label="${v === 'week' ? 'Week' : VIEWS[v][0]}"><span class="ib">${ic(ICON[v])}</span><span class="lb">${v === 'week' ? 'Week' : VIEWS[v][0]}</span></button>`).join('')}<span class="sp"></span><div id="tide"><small>Earned today</small><b>0%</b><small class="n"></small></div>`;

let mant = null;
let view = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'today', raf = null;
const card = n => n.startsWith('g:') ? goalCard(n.slice(2)) : C[n], cid = n => n === 'count4' ? 'v-count' : card(n).id || 'v-' + n.replace(':', '-');
function mount(el) {
  $$('[data-slot]', el).forEach(s => { const k = s.dataset.slot; s.append(k === 'fig' ? figC : k === 'orb' ? orbC : watC); });
  $$('[data-plot]', el).forEach(p => p.dataset.plot === 'cap' ? area(p, cum(range), { f: (v, s) => s && total() >= 5000 ? X.MONEY.sign + fmt(v / 1000) + 'K' : eur(v), min: 0, label: `${X.MONEY.total} ${X.MONEY.what} over time`, gold: 1 }) : S.weights.length > 1 && area(p, S.weights.slice(-27), { f: (v, s) => fmt(v, s ? 0 : 1) + ' kg', min: Math.min(...S.weights.map(w => w.v)) - 1, goal: aimKg(), label: 'Body weight over time' }));
  $$('[data-keep]', el).forEach(e => { if (!e.value) e.value = draft.get(e.id); });
  roll(el);
}
/* A card is redrawn whole, but whoever is typing in it keeps the cursor. */
function holding(fn) {
  const f = document.activeElement, id = f?.closest?.('#view') && f.id, at2 = id && 'selectionStart' in f ? [f.selectionStart, f.selectionEnd] : null; fn();
  const n = id && document.getElementById(id); if (!n || n === document.activeElement) return; n.focus({ preventScroll: true }); try { if (at2?.[0] != null) n.setSelectionRange(...at2); } catch { /* this field has no cursor */ }
}
function up(...ns) { holding(() => { for (const n of ns) { const el = document.getElementById(cid(n)); if (el) { const o = $('.wk', el), at = o && [o.scrollTop, o.scrollLeft]; el.innerHTML = card(n).h(); mount(el); const w = at && $('.wk', el); if (w) [w.scrollTop, w.scrollLeft] = at; } } }); if (ns.includes('map')) startMap(); sync(); }
function draw(enter = true) {
  const [t, cs, mood] = VIEWS[view]; $('#title').textContent = t; $('#cred').hidden = !cs.some(c => c === 'hero' || c === 'fig');
  $$('#rail [data-a^="go:"]').forEach(b => b.dataset.a === 'go:' + view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const wide = widths(cs); holding(() => { $('#view').innerHTML = cs.map(n => `<section class="g ${wide[n] ? card(n).c.replace(/^s\d+/, 's' + wide[n]) : card(n).c}" id="${cid(n)}">${card(n).h()}</section>`).join('');
  $$('#view>section').forEach(mount); }); if (enter) { $('#main').scrollTop = 0; if (figure) { figure.stop(); figure.turn(0); } } if (view === 'week') { const w = $('.wk'), t = $('.wk .col.t'); w.scrollTop = clamp(now() - 9, 2.6, 9) * 52; if (t) w.scrollLeft = t.offsetLeft - w.clientWidth / 2; }
  if (view === 'year') startMap(); sync(); glass?.mood(...mood); glass?.track();
}
function sync() {
  const f = ON.money ? total() / aimRev() : 0; orb?.set(f); water?.set(T().water / 8);
  if (figure) { figure.view(view === 'body' ? 'body' : 'hero'); figure.heat(planned()); figure.bulk(massAt ? .55 + massAt * 1.45 : .55 + bodyP() * .6); }
  glass?.track(); tide();
}
function go(v, quiet) { if (!VIEWS[v]) return; view = v; mant = null; if (v === 'today') { split = X.PLAN[wd(new Date())]; exi = 0; } history.replaceState(null, '', '#' + v); if (figure) { xr = false; figure.xray(0); } draw(); condense(); if (!quiet) M.hush(); }
let xr = false;
/* Panels condense out of the air like droplets, outward from the middle */
function condense(d0 = 0) { if (calm) return; const c = [innerWidth / 2, innerHeight / 2], L = $$('#view>section').map(e => [e, e.getBoundingClientRect()]).sort((a, b) => Math.hypot(a[1].left + a[1].width / 2 - c[0], a[1].top + a[1].height / 2 - c[1]) - Math.hypot(b[1].left + b[1].width / 2 - c[0], b[1].top + b[1].height / 2 - c[1])); L.forEach(([e, b], i) => { const w = d0 + i * 48; e.__t0 = performance.now() + w; e.animate([{ opacity: 0, transform: `translate(${(c[0] - b.left - b.width / 2) * .16}px,${(c[1] - b.top - b.height / 2) * .16 + 26}px) scale(.8)`, borderRadius: '110px' }, { opacity: 1, offset: .5 }, { opacity: 1, transform: 'none', borderRadius: '26px' }], { duration: 760, delay: w, easing: 'cubic-bezier(.2,1.25,.32,1)', fill: 'backwards' }); }); glass?.birth(d0 + L.length * 48 + 800); }
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS[v] && v !== view) go(v); });

/* The mantra is rewritten where it stands */
function keepMantra() { const t = $('#mant').value.replace(/\s+/g, ' ').trim(), was = S.mantra || X.MANTRA; mant = null; if (!t || t === was) return up('quote'); act('mantra', () => S.mantra = t, 'The mantra is changed', 'quote'); }

/* Toast with undo */
let tt; function say(m, undo) { const e = $('#toast'); if (touched && lost) m += ', but not saved'; e.innerHTML = `<span>${esc(m)}</span>${undo ? '<button class="chip">Undo</button>' : ''}`; if (undo) $('button', e).onclick = () => { undo(); e.classList.remove('on'); }; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), undo ? 6000 : 2600); }
function act(k, f, m, ...cs) { const was = JSON.stringify(S[k]); f(); save(k); up(...cs); if (m) say(m, () => { S[k] = JSON.parse(was); save(k); up(...cs); }); }

/* Dialogs */
let back = null;
function open(html, cls = '') { back = document.activeElement; const m = $('#modal'); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" id="${cls}">${html}</div>`; m.hidden = false; $('input,textarea', m)?.focus(); }
function close() { $('#modal').hidden = true; back?.focus?.(); }
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') close(); });
const inp = (id, l, v, x = '') => `<label>${l}<input class="field" id="${id}" value="${esc(v)}" ${x}></label>`, foot = (l, x = '') => `<div class="ft">${x}<span style="flex:1"></span><button type="button" class="chip" data-a="close" style="height:42px;border-radius:21px">Cancel</button><button class="cta">${l}</button></div>`;
const val = id => $('#' + id).value.trim(), dec = id => parseFloat(val(id).replace(',', '.'));
const hours = Array.from({ length: 37 }, (_, i) => 6 + i / 2), pick = (id, l, o, v, c = '') => `<label class="${c}">${l}<select class="field" id="${id}">${o.map(([a, b]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${b}</option>`).join('')}</select></label>`;
const WD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function editEv(e, fresh) {
  open(`<h2>${fresh ? 'A new engagement' : 'Amend the engagement'}</h2><form data-f="ev:${e.id}" class="gridf"><label class="w">Title<input class="field" id="evt" value="${esc(e.t)}" required autocomplete="off"></label>${pick('evd', 'Day, every week', WD.map((d, i) => [i, d]), e.d)}${pick('evk', 'Kind', Object.entries(KINDS), e.k)}${pick('evs', 'From', hours.map(h => [h, hm(h)]), Math.round(e.s * 2) / 2)}${pick('eve', 'Until', hours.map(h => [h, hm(h)]), Math.round(e.e * 2) / 2)}<div class="w">${foot('Save', fresh ? '' : `<button type="button" class="chip" style="height:42px;border-radius:21px" data-a="delev:${e.id}">Remove</button>`)}</div></form>`);
  if (fresh) S._new = e;
}
function earn(v = '', s = Object.keys(STREAMS)[0]) { open(`<h2>${X.MONEY.log}</h2><form data-f="earn" class="gridf">${inp('rv', `Amount in ${X.MONEY.many}`, v, 'inputmode="decimal" required')}${pick('rs', 'Source', Object.entries(STREAMS), s)}<label class="w">For<input class="field" id="rt" placeholder="What was it for?" autocomplete="off"></label><div class="w">${foot('Add to the total')}</div></form>`); }
function addTx(v, s, t) { act('tx', () => S.tx = [...S.tx, { id: 'x' + Date.now(), d: iso(new Date()), s, t: t || STREAMS[s], v }], `${eur(v)} added from ${STREAMS[s]}`, 'capo', 'line', 'cards', 'streams', 'ledger', 'g:cap', 'aims', 'count'); orb?.kick(1 + Math.min(1.5, v / 4000)); const b = orbC.isConnected && orbC.getBoundingClientRect(); at0 = [innerWidth / 2, innerHeight * .3]; gild(Math.min(160, 50 + v / 90), b ? [b.left + b.width / 2, b.top + b.height * .55] : null); if (total() >= aimRev() && total() - v < aimRev()) setTimeout(() => conquer(`${eur(aimRev())}. It is done.`, X.WON.money), 1700); }
function settings() {
  const c = S.cfg, given = [ON.mail && 'Gmail', ON.cal && 'Google Calendar', ON.ig && 'the Instagram snapshot'].filter(Boolean), big = 'style="height:42px;border-radius:21px"'; open(`<h2>Settings</h2><form data-f="cfg" class="gridf">${inp('cn', 'Name', c.name)}${ON.kg ? inp('ch', 'Height, cm', c.height ?? '', 'inputmode="numeric" placeholder="Not set"') + inp('cg', 'Goal weight, kg', aimKg(), 'inputmode="decimal"') + inp('cb', 'Body fat now, %', c.bf ?? '', 'inputmode="decimal" placeholder="Not set"') + inp('cf', 'Goal body fat, %', c.goalBf ?? '', 'inputmode="decimal"') : ''}${ON.money ? inp('cr', `${X.MONEY.goal}, ${SIGN}`, aimRev(), 'inputmode="numeric"') : ''}<div class="w">${foot('Save')}</div></form><p>Every figure here is one you entered${given.length ? `, or one that ${given.join(', ').replace(/, (?!.*, )/, ' or ')} gave` : ''}.</p><div class="row wrap" style="margin-top:14px"><button type="button" class="chip" ${big} id="sndb" data-a="sound">${S.cfg.mute ? 'Sound off' : 'Sound on'}</button><span id="inst"></span></div><p>Figure: human-muscle-rig © 2026 Robin Neubauer, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, modified. Adapted from BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Drawn with three.js, © 2010-2024 three.js authors, MIT. Fonts: Geist and Libre Caslon Condensed, SIL Open Font License. More in LICENSES.md.</p>`);
  desktop?.install?.state().then(s => { if (s === 'available' && $('#inst')) { $('#inst').innerHTML = `<button type="button" class="chip" ${big} data-a="install">Install as an app</button>`; } }).catch(() => { /* not offered here */ });
}
/* Change one task: its words, its day, its hour and the goal it moves */
function editTask(id) {
  const t = S.tasks.find(x => x.id === id); if (!t) return; const h = Array.from({ length: 48 }, (_, i) => i / 2);
  open(`<h2>Change the task</h2><form data-f="etask:${id}" class="gridf"><label class="w">Task<input class="field" id="tt" value="${esc(t.t)}" required autocomplete="off"></label><label>Day<input class="field" type="date" id="td" value="${t.day}" required></label>${pick('ta', 'Time', [['', 'No time'], ...h.map(x => [x, hm(x)])], t.at ?? '')}${pick('tg', 'Goal it moves', [['', 'No goal'], ...S.goals.map(g => [g.id, esc(g.t)])], t.g ?? '', 'w')}<div class="w">${foot('Save', `<button type="button" class="chip" style="height:42px;border-radius:21px" data-a="deltask:${id}">Remove</button>`)}</div></form>`);
}

/* Command palette */
const RX = [
  ON.money && [new RegExp(`^\\+?\\s*${CUR}?\\s*(\\d[\\d.,]*)\\s*${CUR}?\\s*((?:${Object.keys(STREAMS).join('|')})\\w*)?$`, 'i'), m => { const v = +m[1].replace(/[.,](?=\d{3})/g, ''), s = Object.keys(STREAMS).find(k => m[2]?.toLowerCase().startsWith(k)) || Object.keys(STREAMS)[0]; return [`Log ${eur(v)} from ${STREAMS[s]}`, () => addTx(v, s)]; }],
  [/^sleep (\d+(?:[.,]\d+)?)/i, m => { const v = clamp(+m[1].replace(',', '.'), 4, 10); return [`Record ${v} hours of sleep`, () => { T().sleep = v; saveDay(); up('sleep'); say(`${v} hours recorded`); }]; }],
  ON.kg && [/^weight (\d+(?:[.,]\d+)?)/i, m => { const v = +m[1].replace(',', '.'); return [`Log ${v} kg`, () => logKg(v)]; }],
  [/^focus (\d+)/i, m => [`Focus for ${m[1]} minutes`, () => campaign(+m[1])]],
  [/^(?:task|todo) (.+)/i, m => [`Add the task: ${m[1]}`, () => addTask(m[1])]],
  [/^note (.+)/i, m => [`Keep the note: ${m[1]}`, () => keepNote(m[1])]]
].filter(Boolean);
const CMDS = [...Object.entries(VIEWS).map(([k, v]) => [v[0], () => go(k), 'View']), ...(ON.money ? [[X.MONEY.log, () => earn(), `Try 100 ${Object.keys(STREAMS)[0]}`]] : []), ['Change the mantra', () => { go('mind'); A.mantra(); }, 'Mind'], ...(ON.kg ? [['Log weight', () => weigh(), `Try weight ${X.CFG.goalKg}`]] : []), ['Drink a glass of water', () => A.water(1), 'Today'], ['Focus for one hour', () => campaign(60), 'Try focus 60'], ['Focus for two hours', () => campaign(120), 'Try focus 120'], ['Brain dump', () => { go('mind'); $('#dump')?.focus(); }, 'Mind'], ['New engagement', () => A.newev(), 'Week'], ['Replay the opening', () => opening(true), ''], ['Sound on or off', () => A.sound(), 'Press S'], ['Settings', () => settings(), '']];
let hits = [], hi = 0;
function hitsFor(q) { q = q.trim(); const o = []; for (const [r, f] of RX) { const m = q.match(r); if (m) { const [l, g] = f(m); o.push([l, g, 'Return']); } } o.push(...CMDS.filter(c => c[0].toLowerCase().includes(q.toLowerCase()))); if (q && !o.length) o.push([`Add the task: ${q}`, () => addTask(q), 'Return']); return o.slice(0, 8); }
function palette() { open(`<input class="field" id="q" placeholder="Command, or simply write a task" aria-label="Command" autocomplete="off"><div id="hits"></div>`, 'cmd'); const l = () => { hits = hitsFor($('#q').value); hi = clamp(hi, 0, hits.length - 1); $('#hits').innerHTML = hits.map((h, i) => `<button data-a="hit:${i}" class="${i === hi ? 'on' : ''}">${esc(h[0])}<small>${h[2]}</small></button>`).join(''); }; hi = 0; l(); $('#q').oninput = () => { hi = 0; l(); }; $('#q').onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; l(); e.preventDefault(); } if (e.key === 'Enter') { e.preventDefault(); const h = hits[hi]; close(); h?.[1](); } }; }

/* Focus: one task on the whole screen, and nothing else */
let camp = null;
const LENGTHS = [[25, '25 min'], [50, '50 min'], [60, '1 hour'], [120, '2 hours']];
const focusOn = () => { const h = now(), cur = dayItems().find(e => !e.all && !e.done && e.s <= h && e.e > h), t = P.forToday(S.tasks, iso(new Date())).find(x => !x.done); return cur?.t || t?.t || ''; };
function campaign(min = 60) { camp = { end: Date.now() + min * 6e4, left: null, min }; document.body.classList.add('focusing'); const e = $('#camp'), t = focusOn(); e.hidden = false; e.innerHTML = `<p>${t ? esc(t) : 'One task. Nothing else exists.'}</p><div class="big" role="timer"></div><div class="row wrap">${LENGTHS.map(([m, l]) => `<button class="chip" data-a="camp:${m}" aria-pressed="${m === min}">${l}</button>`).join('')}<button class="chip" data-a="pause">Pause</button><button class="cta" data-a="endcamp">Return</button></div>`; glass?.mood(.5, .42, 7, .62, 1.2); clockCamp(); }
function clockCamp() { if (!camp) return; const l = camp.left ?? Math.max(0, camp.end - Date.now()), s = Math.ceil(l / 1000), k = l / (camp.min * 6e4), two = n => String(n).padStart(2, '0'), b = $('#camp .big'); b.textContent = s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${two(Math.floor(s / 60))}:${two(s % 60)}`; b.classList.toggle('long', s >= 3600); glass?.mood(.5, .02 + .5 * k, 6, .34 + .3 * k, .8 + .4 * k); if (!l) { A.endcamp(); M.chord(); say('Focus complete'); } }

/* Tasks: every change goes through plan.js, then to the cards that show it */
const TASK_CARDS = ['tasks', 'day', 'frommail', 'mail', 'inbox', 'week', 'record', 'aims', 'count', ...X.GOALS.map(g => 'g:' + g.id)];
const today = () => iso(new Date()); let tid = 0;
function setTasks(next, msg, skip = []) { const was = S.tasks, kept = S.kept, cs = TASK_CARDS.filter(c => !skip.includes(c)), show = () => { save('tasks'); up(...cs); freshHero(); }; S.tasks = next; show(); if (msg) say(msg, () => { S.tasks = was; S.kept = kept; save('tasks'); save('kept'); up(...TASK_CARDS); freshHero(); }); }
function addTask(t, o = {}) {
  const f = P.fold(S.tasks, S.kept, today(), iso(ago(60))); if (f.kept !== S.kept) { S.kept = f.kept; save('kept'); }
  setTasks([...f.tasks, P.make(`t${Date.now()}${tid++}`, t, today(), o)], o.mail ? 'The mail is a task now' : 'Task added');
}
/* The goal a task most likely moves, from the goal's own name in the text */
const guess = t => S.goals.find(g => g.n && t.toLowerCase().includes(g.n.toLowerCase()))?.id ?? null;
function lightGoal() { $$('[data-a^="pick:"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === 'pick:' + ui.goal)); }

/* Notes: one document each */
function keepNote(t) { const n = Date.now(), k = NOTE + n; S[k] = { t, at: n }; ui.year = new Date().getFullYear(); ui.month = new Date().getMonth(); ui.find = ''; save(k); up('notes'); say('Note kept'); }
const weigh = () => open(`<h2>Log weight</h2><form data-f="kg">${inp('kgv', 'Kilograms this morning', kg() == null ? '' : fmt(kg(), 1), 'inputmode="decimal" required')}${foot('Record')}</form>`);
const logKg = v => { if (!(v > 30 && v < 250)) return say('Enter a weight between 30 and 250 kg'); act('weights', () => { const d = iso(new Date()); S.weights = [...S.weights.filter(w => w.d !== d), { d, v }]; }, `${fmt(v, 1)} kg recorded`, 'frame', 'trend', 'g:body', 'aims', 'count', 'fig'); };
const massText = () => massAt >= .995 ? `${aimKg()} kg` : massAt <= .005 ? 'Today' : kg() != null && bodyP() < 1 ? `${fmt(kg() + (aimKg() - kg()) * massAt, 1)} kg` : 'On the way';

/* Actions */
const A = {
  mantra(x) { mant = x ? null : S.mantra || X.MANTRA; up('quote'); if (!x) { const e = $('#mant'); e.focus(); e.select(); } else $('#v-quote .say')?.focus(); },
  go: v => go(v), palette, settings, close, unvict, sound() { S.cfg.mute = !S.cfg.mute; save('cfg'); M.sound(!S.cfg.mute); say(S.cfg.mute ? 'Silence' : 'Sound on'); if (!S.cfg.mute) M.ting(); if ($('#sndb')) $('#sndb').textContent = S.cfg.mute ? 'Sound off' : 'Sound on'; }, earn: () => earn(), weigh, install() { desktop.install.request().then(s => { if (s === 'installed') say('Installed. Look in your applications'); }).catch(() => say('Install it from the menu above this page')); },
  retry: () => [...unsent.keys()].forEach(save),
  hit(i) { const h = hits[i]; close(); h?.[1](); }, 
  water(n) { const d = T(), v = clamp(d.water + +n, 0, 12); if (v === d.water) return; d.water = v; saveDay(); if (+n > 0) { glass?.ripple(...(at0 || [innerWidth / 2, 400]), .7); M.ting(); } const e = $('#v-water .big'); if (e) e.firstChild.nodeValue = v; const wl = $('.wl'); if (wl) wl.textContent = fmt(v * .25, 2) + ' of 2 litres'; water?.kick(.7); sync(); },
  habit(k) { const d = T(), b = $(`[data-a="habit:${k}"]`); d.h[k] = d.h[k] ? 0 : 1; saveDay(); if (d.h[k]) gild(34); tide(); if (b) { b.setAttribute('aria-pressed', !!d.h[k]); $('.row span', b).textContent = streakText(k); } const s = $('#v-habits header small'); if (s) s.textContent = `${HABITS.filter(h => d.h[h[0]]).length} of ${HABITS.length} kept`; },
  meal() { open(`<h2>Add a meal</h2><form data-f="meal" class="gridf">${inp('mc', 'Carbs, grams', '', 'inputmode="decimal" placeholder="0"')}${inp('mp', 'Protein, grams', '', 'inputmode="decimal" placeholder="0"')}${inp('mf', 'Fat, grams', '', 'inputmode="decimal" placeholder="0"')}<div class="w">${foot('Add the meal')}</div></form>`); },
  task(i) {
    const was = S.tasks.find(t => t.id === i); if (!was) return; const done = !was.done, late = P.isMissed(was, today()), b = $(`#v-tasks [data-a="task:${i}"]`);
    if (b) b.setAttribute('aria-checked', done); setTasks(P.toggle(S.tasks, i, today()), '', late || !b ? [] : ['tasks']);
    const c = $('#tcount'); if (c) c.textContent = K.countLine(); if (done) gild(30);
  },
  edit: i => editTask(i), deltask(i) { close(); setTasks(P.remove(S.tasks, i, today()), 'Task removed'); },
  today(i) { const ids = i === 'all' ? P.missed(S.tasks, today()).map(t => t.id) : [i]; setTasks(P.moveToToday(S.tasks, ids, today()), ids.length === 1 ? 'Moved to today' : `${ids.length} tasks moved to today`); },
  pick(g) { ui.goal = ui.goal === g ? null : g; ui.own = true; lightGoal(); $('#newtask')?.focus(); },
  mailtask(n) { const m = K.mailOf(n); if (m && !S.tasks.some(t => t.mail === m.id && !t.gone)) addTask(m.subject, { mail: m.id, g: guess(m.subject) }); },
  tab(k) { ui.tab = k; up('inbox'); }, ask(k) { conn.ask(k); },
  month(i) { ui.month = +i; ui.find = ''; up('notes'); }, year(n) { ui.year += +n; up('notes'); },
  dropnote(k) { const n = S[k]; if (!n) return; forget(k); up('notes'); say('Note removed', () => { S[k] = n; save(k); up('notes'); }); },
  ev(i) { const e = S.events.find(x => x.id === i); if (e) editEv(e); }, delev(i) { close(); act('events', () => S.events = S.events.filter(e => e.id !== i), 'Engagement removed', 'hero', 'day', 'week'); },
  newev() { const s = clamp(Math.ceil(now()), 6, 22); editEv({ id: 'n' + Date.now(), d: wd(new Date()), s, e: s + 1, t: '', k: 'work' }, true); },
  split(s) { split = s; exi = 0; figure?.stop(); up('fig', 'work'); figure?.turn(SPLIT[s].back); }, ex(i) { exi = +i; up('work'); figure?.heat(SPLIT[split].ex[i][3]); clearTimeout(A.t); A.t = setTimeout(sync, 2600); },
  set(i, n) { const k = split + i, d = T(), c = d.sets[k] || 0; d.sets[k] = +n + 1 === c ? +n : +n + 1; exi = +i; if (d.sets[k] > c) { const b = figC.getBoundingClientRect(); gild(30, [b.left + b.width / 2, b.top + b.height * .32]); } if (setsDone() > 0) d.h.gym = 1; saveDay(); up('work', 'vol'); figure?.heat(Object.fromEntries(Object.entries(SPLIT[split].ex[i][3]).map(([a, b]) => [a, b * 1.35]))); clearTimeout(A.t); A.t = setTimeout(sync, 1500); },
  xray() { xr = !xr; figure?.xray(xr); $('[data-a=xray]')?.setAttribute('aria-pressed', xr); M.hush(); }, turn() { A.tn = !A.tn; figure?.turn(A.tn); }, move() { figure?.playing ? figure.stop() : figure?.play(part().clip, 13, clockT); },
  range(d) { range = +d; up('line'); }, card(i) { topCard = topCard === +i ? (topCard + 1) % X.COMPANIES.length : +i; up('cards'); },
  step(g, i) { const o = S.goals.find(x => x.id === g); if (!o.steps[i].d && reached(o, o.steps[i])) return say('This step follows the money you log'); act('goals', () => { const s = S.goals.find(x => x.id === g).steps[i]; s.d = !s.d; if (s.d) gild(30); }, '', 'g:' + g, 'aims', 'count'); },
  mood(n) { T().mood = +n; saveDay(); $$('.mood button').forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === +n)); },
  book(i) { book = i; up('shelf'); }, pages() { act('books', () => { const b = S.books.find(x => x.id === book); b.p = Math.min(b.n, b.p + 10); }, 'Ten pages read', 'shelf'); },
  breathe() { br = br ? null : { t: performance.now() }; $('[data-a=breathe]').textContent = br ? 'End' : 'Begin'; if (!br) { $$('.bre .p').forEach(p => p.style.setProperty('--b', .35)); $('.bre strong').textContent = 'Four, four, six'; } },
  focus: () => campaign(60), camp: m => campaign(+m), pause() { if (camp.left != null) { camp.end = Date.now() + camp.left; camp.left = null; } else camp.left = camp.end - Date.now(); $('[data-a=pause]').textContent = camp.left != null ? 'Resume' : 'Pause'; }, endcamp() { camp = null; $('#camp').hidden = true; document.body.classList.remove('focusing'); glass?.mood(...VIEWS[view][2]); },
};
document.addEventListener('click', e => { if (e.isTrusted && e.clientX) at0 = [e.clientX, e.clientY]; const b = e.target.closest('[data-a]'); if (b) { const [f, ...a] = b.dataset.a.split(':'); A[f]?.(...a); return; } const c = e.target.closest('[data-col]'); if (c) { const s = clamp(6 + Math.floor((e.clientY - c.getBoundingClientRect().top) / c.clientHeight * 36) / 2, 6, 23); editEv({ id: 'n' + Date.now(), d: +c.dataset.col, s, e: Math.min(24, s + 1), t: '', k: 'work' }, true); } });
document.addEventListener('submit', e => {
  e.preventDefault(); const [f, id] = (e.target.dataset.f || '').split(':');
  if (f === 'task') { const t = val('newtask'); if (t) { const g = ui.goal; ui.goal = null; ui.own = false; draft.set('newtask', ''); $('#newtask').value = ''; addTask(t, { g }); $('#newtask')?.focus(); } }
  if (f === 'etask') { const v = { t: val('tt'), day: val('td'), at: val('ta') === '' ? null : +val('ta'), g: val('tg') || null }; if (!v.t || !/^\d{4}-\d\d-\d\d$/.test(v.day)) return say('A task needs words and a day'); close(); setTasks(P.change(S.tasks, id, v), 'Task changed'); }
  if (f === 'dump') { const t = val('dump'); if (!t) return $('#dump').focus(); draft.set('dump', ''); $('#dump').value = ''; keepNote(t); }
  if (f === 'meal') { const m = ['mc', 'mp', 'mf'].map(i => Math.max(0, dec(i) || 0)); if (!sum(m)) return say('Enter at least one amount'); close(); const d = T(), was = d.meals; d.meals = [...was, m]; saveDay(); up('macro'); say('Meal recorded', () => { d.meals = was; saveDay(); up('macro'); }); }
  if (f === 'earn') { const v = +val('rv').replace(new RegExp(`${CUR}|\\s`, 'g'), '').replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'); if (!(v > 0)) return say('Enter an amount above zero'); const s = val('rs'), t = val('rt'); close(); addTx(v, s, t); }
  if (f === 'mantra') keepMantra();
  if (f === 'kg') { const v = dec('kgv'); close(); logKg(v); }
  if (f === 'ev') { const s = +val('evs'), en = +val('eve'); if (en <= s) return say('The end must follow the beginning'); const n = { id, t: val('evt'), d: +val('evd'), k: val('evk'), s, e: en }; close(); act('events', () => { S.events = [...S.events.filter(x => x.id !== id), n]; delete S._new; }, 'Schedule updated', 'hero', 'day', 'week'); }
  if (f === 'cfg') { const g = (i, a, b, d) => { const v = dec(i); return v >= a && v <= b ? v : d; }, c = S.cfg; S.cfg = { ...c, name: val('cn') || c.name, ...(ON.kg ? { height: val('ch') === '' ? null : g('ch', 120, 230, c.height), goalKg: g('cg', 40, 200, aimKg()), bf: val('cb') === '' ? null : g('cb', 3, 60, c.bf), goalBf: g('cf', 5, 40, c.goalBf) } : {}), ...(ON.money ? { rev: g('cr', 1, 1e10, aimRev()) } : {}) }; save('cfg'); close(); draw(false); say('Settings changed'); }
});
document.addEventListener('input', e => { if (e.target.id === 'mant') { mant = e.target.value; e.target.style.setProperty('--f', clamp(Math.sqrt(26 / Math.max(26, mant.length)), .42, 1).toFixed(2)); } if (e.target.id === 'mass') { massAt = +e.target.value; e.target.style.setProperty('--v', (massAt - e.target.min) / (e.target.max - e.target.min) * 100 + '%'); $('#massv').textContent = massText(); sync(); } if (e.target.dataset.keep != null) draft.set(e.target.id, e.target.value); if (e.target.id === 'newtask' && !ui.own) { ui.goal = guess(e.target.value); lightGoal(); } if (e.target.id === 'nfind') { ui.find = e.target.value; $('#nlist').innerHTML = K.noteList(); } if (e.target.id === 'line') { T().line = e.target.value; saveDay(); } if (e.target.id === 'energy') { T().energy = +e.target.value; e.target.style.setProperty('--v', e.target.value + '%'); $('#enl').textContent = e.target.value + '%'; saveDay(); } });
addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return $('#modal').hidden ? palette() : close(); }
  if (e.target.id === 'mant' && $('#modal').hidden) { if (e.key === 'Escape') return A.mantra('x'); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); keepMantra(); } return; }
  if (e.target.id === 'dump' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); return e.target.form.requestSubmit(); }
  if (e.key === 'Escape') { if (!$('#vict').hidden) return unvict(); if (!$('#modal').hidden) close(); else if (camp) A.endcamp(); return; }
  if (e.target.closest?.('input,textarea,select') || e.metaKey || e.ctrlKey || !$('#modal').hidden) return;
  const d = e.target.closest?.('[data-dial]'); if (d && /Arrow/.test(e.key)) { T().sleep = clamp((T().sleep ?? 7) + (/Up|Right/.test(e.key) ? .1 : -.1), 4, 10); saveDay(); up('sleep'); $('[data-dial]').focus(); return e.preventDefault(); }
  if (e.key === 's' || e.key === 'S') return A.sound();
  const v = Object.keys(VIEWS)[+e.key - 1]; if (v) go(v);
});

/* Drags: the sleep dial and the wheel */
let dr = null;
document.addEventListener('pointerdown', e => { const d = e.target.closest('[data-dial]'), w = e.target.closest('[data-ax]'); if (d) { dr = { k: 'd' }; drag(e); } else if (w) dr = { k: 'w', i: +w.dataset.ax }; });
document.addEventListener('pointermove', e => dr && drag(e)); addEventListener('pointerup', () => { if (dr?.k === 'd') { saveDay(); up('sleep'); } if (dr?.k === 'w') save('wheel'); dr = null; });
function drag(e) {
  if (dr.k === 'd') { const el = $('[data-dial] svg'); if (!el) return; const b = el.getBoundingClientRect(), s = b.width / 244, cx = b.left + 122 * s, cy = b.top + 118 * s + (b.height - 132 * s) / 2; let q = 1 - Math.atan2(cy - e.clientY, e.clientX - cx) / Math.PI; if (e.clientY > cy) q = e.clientX > cx ? 1 : 0; q = clamp(q, 0, 1); const v = Math.round((4 + q * 6) * 10) / 10; T().sleep = v; const a = Math.PI * (1 - q); $('.dh').setAttribute('transform', `translate(${Math.cos(a) * 100} ${-Math.sin(a) * 100})`); $('.dp').setAttribute('stroke-dashoffset', Math.PI * 100 * (1 - q)); $('.dv').textContent = fmt(v, 1); }
  else { const el = $('[data-wheel] svg'); if (!el) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse()), k = Object.keys(S.wheel), a = dr.i / k.length * 2 * Math.PI - Math.PI / 2, v = clamp(Math.round((p.x * Math.cos(a) + p.y * Math.sin(a)) / 10), 1, 10); if (v !== S.wheel[k[dr.i]]) { S.wheel[k[dr.i]] = v; up('wheel'); } }
}

/* The orbital map */
const WORLD = X.WORLD;
let map = null;
function startMap() {
  const c = $('#v-map canvas'); if (!c || map?.c === c) return; map = { c, x: c.getContext('2d'), yaw: map?.yaw || 0, v: 0, sel: map?.sel ?? 0, z: 0, hit: [] };
  let px = null, mv = 0; c.onpointerdown = e => { px = e.clientX; mv = 0; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (px !== null) { map.v = (e.clientX - px) * .006; map.yaw += map.v; mv += Math.abs(e.clientX - px); px = e.clientX; } };
  c.onpointerup = e => { px = null; if (mv < 5) { const b = c.getBoundingClientRect(), h = map.hit.map((p, i) => [Math.hypot(p[0] - e.clientX + b.left, p[1] - e.clientY + b.top), i]).sort((a, b) => a[0] - b[0])[0]; map.sel = h && h[0] < 46 ? h[1] : -1; } };
}
function drawMap(t, dt) {
  const { c, x } = map; if (!c.isConnected) return; const D = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight; if (!W) return; if (c.width !== Math.round(W * D)) { c.width = Math.round(W * D); c.height = Math.round(H * D); }
  x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); map.v *= .95; map.yaw += dt * .09 + map.v * .4;
  const cx = W / 2, cy = H / 2 + 6, R = Math.min(W * .30, H * .43), tilt = .40, P = (r, a, y = 0) => { const X0 = Math.cos(a + map.yaw) * r, Z = Math.sin(a + map.yaw) * r, k = 1 / (1 - Z * .22); return [cx + X0 * R * k, cy + (Z * Math.sin(tilt) - y) * R * k, Z, k]; };
  for (const r of [1, 1.42]) { x.beginPath(); for (let i = 0; i <= 90; i++) { const p = P(r, i / 90 * 6.2832); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.strokeStyle = 'rgba(140,195,255,.20)'; x.lineWidth = 1; x.stroke(); }
  const ball = (X0, Y, r, hot, a = 1) => { const G9 = hot === 'g'; x.globalAlpha = a; let g = x.createRadialGradient(X0, Y, r * .4, X0, Y, r * (hot ? 3.4 : 2)); g.addColorStop(0, G9 ? 'rgba(255,170,70,' + 'rgba(34,128,255,.62)'.split(',')[3] : hot ? 'rgba(34,128,255,.62)' : 'rgba(34,123,255,.22)'); g.addColorStop(.35, G9 ? 'rgba(255,170,70,' + 'rgba(24,107,255,.24)'.split(',')[3] : hot ? 'rgba(24,107,255,.24)' : 'rgba(24,107,255,.09)'); g.addColorStop(.7, 'rgba(20,99,255,.05)'); g.addColorStop(1, 'rgba(20,99,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(X0, Y, r * (hot ? 3.4 : 2), 0, 7); x.fill(); g = x.createRadialGradient(X0 - r * .35, Y - r * .42, r * .05, X0, Y, r); (G9 ? [[0, '#fff6e4'], [.35, '#ffd58c'], [.75, '#f59a2c'], [1, '#8a4408']] : hot ? [[0, '#ddf3ff'], [.35, '#5cb5ff'], [.75, '#1a65ee'], [1, '#062f8d']] : [[0, '#9cd2ff'], [.3, '#1a53b9'], [.8, '#0a1e4a'], [1, '#4295ff']]).forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.beginPath(); x.arc(X0, Y, r, 0, 7); x.fill(); x.globalAlpha = 1; };
  const items = [[0, () => { const k = 1 + Math.sin(t * 1.4) * .02; ball(cx, cy, R * .235 * k, 'g'); x.fillStyle = '#2b1602'; x.textAlign = 'center'; x.font = `500 ${Math.round(R * .125)}px "Libre Caslon Condensed",Georgia,serif`; x.fillText(S.cfg.name, cx, cy + R * .04); }]];
  map.hit = WORLD.map(([n, r, a, sz, sub], i) => { const p = P(r, a + t * .02 * (r > 1.2 ? -1 : 1)), s = sz * p[3] * R / 190, on = map.sel === i; items.push([p[2], () => { x.beginPath(); x.moveTo(cx, cy); x.lineTo(p[0], p[1]); x.strokeStyle = on ? 'rgba(90,171,255,.55)' : 'rgba(130,187,255,.10)'; x.lineWidth = on ? 1.5 : 1; x.globalCompositeOperation = 'destination-over'; x.stroke(); x.globalCompositeOperation = 'source-over';
    if (on) sub.forEach((q, j) => { const b = t * .5 + j * 2.094, X1 = p[0] + Math.cos(b) * s * 3.1, Y1 = p[1] + Math.sin(b) * s * 1.7; x.beginPath(); x.ellipse(p[0], p[1], s * 3.1, s * 1.7, 0, 0, 7); x.strokeStyle = 'rgba(150,203,255,.16)'; x.stroke(); ball(X1, Y1, 4.2, true); x.font = '400 13px Geist,system-ui,sans-serif'; x.fillStyle = 'rgba(223,239,253,.86)'; x.textAlign = Math.cos(b) > 0 ? 'left' : 'right'; x.fillText(q, X1 + (Math.cos(b) > 0 ? 10 : -10), Y1 + 4); });
    ball(p[0], p[1], s, on, clamp(.72 + p[2] * .22, .5, 1)); x.font = `${on ? 600 : 500} ${on ? 16 : 14}px Geist,system-ui,sans-serif`; x.textAlign = 'center'; x.fillStyle = `rgba(231,243,253,${clamp(.72 + p[2] * .2, .55, 1)})`; x.fillText(n, p[0], p[1] + s + (on ? s * 1.0 + 26 : 20)); }]); return p; });
  items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
}

/* Clock and the one loop that drives every surface */
const clock = () => { const d = new Date(); $('#clock').innerHTML = `${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}<span>${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span>`; };
clock(); let mi = new Date().getMinutes(), dday = iso(new Date()); setInterval(() => { clock(); clockCamp(); if (dday !== iso(new Date())) { dday = iso(new Date()); won = false; conn.turn(); return draw(false); } const m = new Date().getMinutes(); if (m !== mi) { mi = m; if (view === 'today' && !dr) { up('day'); freshHero(); } if (view === 'week' && !dr) up('week'); } }, 1000);
let last = performance.now(), clockT = 0;
function loop(n) {
  const dt = Math.min(.1, (n - last) / 1000); last = n; clockT += dt; const t = clockT;
  try {
    glass?.frame(calm ? 40 : t, dt); if (!camp) { if (figC.isConnected) figure?.frame(t, dt); if (orbC.isConnected) orb?.frame(t, dt); if (watC.isConnected) water?.frame(t, dt); if (view === 'capital' && orb) $$('.mil span').forEach(e => e.style.top = orb.y(+e.dataset.m) + 'px'); if (view === 'year' && map) drawMap(t, dt); }
    if (br && view === 'mind') { const s = (n - br.t) / 1000 % 14, b = s < 4 ? s / 4 : s < 8 ? 1 : 1 - (s - 8) / 6, e = b * b * (3 - 2 * b); $$('.bre .p').forEach(p => p.style.setProperty('--b', e)); const w = s < 4 ? 'Inhale' : s < 8 ? 'Hold' : 'Exhale', q = $('.bre strong'); if (q && q.textContent !== w) q.textContent = w; }
  } catch (e) { console.error(e); return; }
  if (!document.hidden || !raf) raf = requestAnimationFrame(loop);
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { $$('#view>section').forEach(s => $('[data-plot]', s) && mount(s)); glass?.track(); }, 120); });
/* The opening */
function opening(force) {
  const e = $('#intro'); let seen = false; try { seen = sessionStorage[KEY + 'seen']; sessionStorage[KEY + 'seen'] = 1; } catch { }
  if (calm || (seen && !force)) { e.hidden = true; document.body.classList.remove('dark'); ready0 = true; return; }
  document.body.classList.add('dark'); e.hidden = false; e.innerHTML = `<div class="wm">${[...X.BRAND].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div><p>${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>`;
  glass?.tide(0); glass?.mood(.5, .5, 9, .5, .15); if (force) M.deep();
  let done = false; const lift = () => { if (done) return; done = true; e.classList.add('off'); document.body.classList.remove('dark'); for (const k in prev) delete prev[k]; orb?.empty(); water?.empty(); figure?.cold(); draw(); condense(60); glass?.ripple(innerWidth / 2, innerHeight / 2, 1.5); if (force) M.hush(); setTimeout(() => { e.hidden = true; e.classList.remove('off'); ready0 = true; }, 900); };
  setTimeout(lift, 2300); e.onpointerdown = lift;
}


draw(); M.sound(!S.cfg.mute); opening(); glass?.settle(); requestAnimationFrame(loop); conn.start();
document.fonts?.ready.then(() => glass?.track());
import('./figure.js').then(m => m.createFigure(figC, { still: calm })).then(f => { figure = f; f.xray(0); sync(); f.snap(); }).catch(e => console.error('figure', e)).finally(() => dispatchEvent(new Event('planner:figure')));

/* When it runs as a desktop app */
let desktop = null;
(async () => {
  desktop = await window.claude?.use?.('desktop').catch(() => null); if (!desktop?.window) return; document.body.classList.add('desk');
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.beginPath(); x.roundRect(12, 12, 232, 232, 54); x.clip(); let g = x.createRadialGradient(92, 70, 10, 128, 130, 190); [[0, '#a2dcff'], [.34, '#2b89ff'], [.68, '#0c44c4'], [1, '#05153a']].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); g = x.createLinearGradient(0, 12, 0, 130); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(128, 44, 128, 74, 0, 0, 7); x.fill(); x.strokeStyle = '#020e25'; x.lineWidth = 17; x.lineCap = 'round'; x.translate(11, 8); x.scale(5.1, 5.1); x.lineWidth = 3.3; x.stroke(new Path2D(X.SEAL));
  desktop.app?.dock.setIcon(c.toDataURL('image/png')).catch(() => { });
  desktop.window.setOptions({ titleBarStyle: 'hiddenInset', dragHeight: 30, backgroundColor: '#03050a', width: 1480, height: 940, minWidth: 760, minHeight: 600 }).catch(() => { }); glass?.track();
})();
