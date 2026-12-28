/* Tasks, as pure functions. Every function returns new values and changes nothing it is given.
   A task: { id, t: text, day: the day it is for, at: hour or null, done: the day it was done or null, g: goal id or null,
             miss: [days it was missed on before it was moved], gone: removed but still counted, mail: Gmail thread id }
   Days are local dates, YYYY-MM-DD, so they compare as text. */
export const make = (id, t, day, { g = null, mail = null, at = null } = {}) => ({ id, t, day, at, done: null, g, ...(mail ? { mail } : {}) });
export const isMissed = (t, today) => !t.gone && !t.done && t.day < today;
export const missed = (tasks, today) => tasks.filter(t => isMissed(t, today)).sort((a, b) => a.day < b.day ? 1 : a.day > b.day ? -1 : 0);
export const forToday = (tasks, today) => tasks.filter(t => !t.gone && (t.done ? t.done === today : t.day === today));
export const toggle = (tasks, id, today) => tasks.map(t => t.id === id ? { ...t, done: t.done ? null : today } : t);
export const change = (tasks, id, v) => tasks.map(t => t.id === id ? { ...t, ...v } : t);
export const moveToToday = (tasks, ids, today) => tasks.map(t => ids.includes(t.id) && isMissed(t, today) ? { ...t, day: today, at: null, miss: [...(t.miss || []), t.day] } : t);
/* A task that already counted for a day stays in the count after it is removed. */
export const remove = (tasks, id, today) => tasks.flatMap(t => t.id !== id ? [t] : t.done || t.day < today || t.miss?.length ? [{ ...t, gone: true }] : []);

const missedOn = (t, day, today) => (t.miss || []).includes(day) || (t.day === day && day < today && (!t.done || t.done > day));

/* Done and missed for one day. A task finished late counts as missed on its day and done on the day it was finished. */
export function tally(tasks, kept, day, today) {
  const old = kept?.[day] || { done: 0, missed: 0 };
  return { done: old.done + tasks.filter(t => t.done === day).length, missed: old.missed + tasks.filter(t => missedOn(t, day, today)).length };
}
/* The tasks behind that count: what was done, what was not, and what is still open. */
export function record(tasks, day, today) {
  const l = tasks.filter(t => !t.gone);
  return [...l.filter(t => t.done === day).map(t => ({ id: t.id, t: t.t, s: 'done' })), ...l.filter(t => missedOn(t, day, today)).map(t => ({ id: t.id, t: t.t, s: 'missed' })), ...l.filter(t => !t.done && t.day === day && day >= today).map(t => ({ id: t.id, t: t.t, s: 'open' }))];
}

/* Finished tasks older than the given day become two numbers a day, so the document stays small. */
export function fold(tasks, kept, today, before) {
  const settled = t => (t.done || t.gone) && t.day < before && (!t.done || t.done < before);
  const old = tasks.filter(settled); if (!old.length) return { tasks, kept };
  const days = [...new Set(old.flatMap(t => [t.day, ...(t.done ? [t.done] : []), ...(t.miss || [])]))];
  return { tasks: tasks.filter(t => !settled(t)), kept: { ...kept, ...Object.fromEntries(days.map(d => [d, tally(old, kept, d, today)])) } };
}

/* Events that overlap stand side by side. Gives each its lane and how many lanes its group needs. */
export function lanes(items) {
  const out = []; let group = [], end = -1;
  const close = () => { const n = Math.max(1, ...group.map(x => x.lane + 1)); out.push(...group.map(x => ({ ...x, of: n }))); group = []; };
  for (const e of [...items].sort((a, b) => a.s - b.s || b.e - a.e)) {
    if (group.length && e.s >= end) close();
    const busy = group.filter(x => x.e > e.s).map(x => x.lane); let lane = 0; while (busy.includes(lane)) lane++;
    group = [...group, { ...e, lane }]; end = group.length === 1 ? e.e : Math.max(end, e.e);
  }
  if (group.length) close(); return out;
}

/* Brings a change made here together with the document in the database. `base` is the copy the change began from:
   what differs from it was changed here and stays, everything else comes from the database. */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), plain = v => v && typeof v === 'object' && !Array.isArray(v);
/* What tells two entries of a list apart: an id, a step's words, or a weight's day. Revenue and meals have none, each entry stands alone. */
const keyOf = x => !plain(x) ? null : x.id != null ? 'i' + x.id : typeof x.d === 'boolean' ? 't' + x.t : typeof x.d === 'string' && !('s' in x) ? 'd' + x.d : null;
function fuseList(stored, local, base) {
  if (![...stored, ...local, ...base].every(keyOf)) { const has = (l, x) => l.some(y => same(x, y)); return [...stored.filter(x => !has(base, x) || has(local, x)), ...local.filter(x => !has(base, x) && !has(stored, x))]; }
  const by = l => new Map(l.map(x => [keyOf(x), x])), S = by(stored), L = by(local), B = by(base);
  return [...stored.filter(x => L.has(keyOf(x)) || !B.has(keyOf(x))).map(x => L.has(keyOf(x)) ? fuse(x, L.get(keyOf(x)), B.get(keyOf(x))) : x), ...local.filter(x => !S.has(keyOf(x)) && !same(x, B.get(keyOf(x))))];
}
export function fuse(stored, local, base) {
  if (stored === undefined || stored === null) return local;
  if (same(local, base)) return stored;
  if (Array.isArray(stored) && Array.isArray(local)) return fuseList(stored, local, Array.isArray(base) ? base : []);
  if (plain(stored) && plain(local)) { const b = plain(base) ? base : {}, keys = [...new Set([...Object.keys(stored), ...Object.keys(local)])].filter(k => k in local || !(k in b)); return Object.fromEntries(keys.map(k => [k, k in local ? fuse(stored[k], local[k], b[k]) : stored[k]])); }
  return local;
}
