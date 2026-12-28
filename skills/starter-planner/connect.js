/* The connections: Gmail and Google Calendar, both read only, through the viewer's own connectors.
   What they answer stays in memory. It is never written to the database or to this browser. */
import { iso, APPS } from './data.js';

export const GMAIL = 'Gmail', CALENDAR = 'Google Calendar';
const MAIL_INPUT = { query: 'in:inbox (is:unread OR is:important) newer_than:30d', pageSize: 25, view: 'THREAD_VIEW_MINIMAL' };
const MAIL_EVERY = 2 * 6e4, CAL_EVERY = 5 * 6e4, DAYS_AHEAD = 14;

/* After these the viewer has lost, or never had, the right to see the data: it leaves the screen. */
const DENIED = new Set(['absent', 'needs_reauth', 'server_not_connected', 'selection_required', 'server_not_found', 'not_in_manifest', 'blocked_by_policy', 'approval_required', 'consent_required', 'user_changed', 'held_export', 'not_granted', 'capability_disabled', 'capability_removed', 'self_only']);
/* For these a click may ask Claude to allow the connection. */
const ASKABLE = new Set(['approval_required', 'consent_required', 'selection_required']);

export function explain(name, st) {
  switch (st.code) {
    case 'absent': return `${name} cannot be reached from this page. It needs the planner to be open in Claude, on a plan with connected apps.`;
    case 'needs_reauth': return `${name} needs to be connected again, in Claude under Settings, Connectors.`;
    case 'server_not_connected': case 'server_not_found': return `${name} is not connected. Add it in Claude under Settings, Connectors.`;
    case 'selection_required': return `There is more than one ${name} account. Choose one when Claude asks.`;
    case 'approval_required': case 'consent_required': return `${name} is waiting for your approval.`;
    case 'held_export': return st.msg || `${name} is not available on this page.`;
    case 'shape': return `${name} answered in a form this page cannot read.`;
    default: return DENIED.has(st.code) ? `${name} is not available on this page.` : `${name} did not answer. The page will ask again.`;
  }
}

/* The answer can come as an object, as text, or as several text blocks. Null means it could not be read. */
function read(result, key) {
  const parse = v => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return undefined; } };
  const blocks = Array.isArray(result?.content) ? result.content.filter(b => b?.type === 'text').map(b => b.text) : [];
  const all = [result?.structuredContent, result?.payload, ...blocks].map(parse).filter(v => v && typeof v === 'object');
  const hit = all.find(v => Array.isArray(v[key]));
  return hit ? { list: hit[key], more: !!hit.nextPageToken } : all.length ? { list: [], more: false } : null;
}
const text = v => typeof v === 'string' ? v : '';
const link = v => /^https:\/\//.test(text(v)) ? v : '';
const labels = m => Array.isArray(m?.labelIds) ? m.labelIds : [];
const when = m => Number(m?.internalDate) || Date.parse(m?.date) || 0;

/* One row a thread, showing the newest message received, not the person's own reply. */
export function parseMail(threads) {
  return threads.flatMap(th => {
    const ms = (Array.isArray(th?.messages) ? th.messages : []).filter(Boolean).sort((a, b) => when(a) - when(b)); if (!ms.length) return [];
    const last = ms.filter(m => !labels(m).includes('SENT')).at(-1) || ms.at(-1), all = ms.flatMap(labels), who = text(last.sender);
    const named = (Array.isArray(last.addressDisplayNames) ? last.addressDisplayNames : []).find(a => a?.emailAddress === who);
    return [{ id: text(th.id), from: text(named?.displayName) || who || 'Unknown sender', subject: text(last.subject) || text(ms[0].subject) || 'No subject', at: when(last), unread: all.includes('UNREAD'), important: all.includes('IMPORTANT'), url: link(th.viewUrl) || link(last.viewUrl) }];
  }).sort((a, b) => b.at - a.at);
}

export function parseEvents(events) {
  return events.flatMap(e => {
    if (!e || e.status === 'cancelled' || (Array.isArray(e.attendees) && e.attendees.some(a => a?.self && a.responseStatus === 'declined'))) return [];
    const base = { t: text(e.summary) || 'Busy', url: link(e.htmlLink) };
    if (e.start?.date) return [{ ...base, all: true, from: text(e.start.date), to: text(e.end?.date) }];
    const s = Date.parse(e.start?.dateTime), n = Date.parse(e.end?.dateTime); return s && n && n > s ? [{ ...base, all: false, s, n }] : [];
  });
}

/* The part of each event that falls on one local day, in hours. */
export function onDay(items, date) {
  const a = new Date(date); a.setHours(0, 0, 0, 0); const b = new Date(a); b.setDate(b.getDate() + 1); const key = iso(a);
  const hour = ms => { const d = new Date(ms); return d.getHours() + d.getMinutes() / 60; };
  return items.flatMap(e => {
    const base = { t: e.t, url: e.url, cal: true, k: 'cal' };
    if (e.all) return key === e.from || (key > e.from && key < e.to) ? [{ ...base, all: true, s: 0, e: 0 }] : [];
    if (e.s >= +b || e.n <= +a) return [];
    return [{ ...base, all: false, s: e.s <= +a ? 0 : hour(e.s), e: e.n >= +b ? 24 : hour(e.n) }];
  });
}

/* From Monday of this week, two weeks on: the week itself, and what is coming up. */
export function calendarInput(now) {
  const a = new Date(now); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() - (a.getDay() + 6) % 7); const b = new Date(a); b.setDate(b.getDate() + DAYS_AHEAD);
  return { startTime: iso(a) + 'T00:00:00', endTime: iso(b) + 'T00:00:00', pageSize: 100, orderBy: 'startTime' };
}

export function createConnections(onChange) {
  const fresh = () => ({ state: 'wait', items: [], at: null, more: false, code: null });
  const on = { mail: APPS.mail, cal: APPS.calendar }, kinds = Object.keys(on).filter(k => on[k]); /* an app that is off is never asked and says nothing */
  const st = { mail: on.mail ? fresh() : { ...fresh(), state: 'off' }, cal: on.cal ? fresh() : { ...fresh(), state: 'off' } }, off = {}; let mcp = null, week = '';
  const parts = {
    mail: { server: GMAIL, tool: 'search_threads', key: 'threads', parse: parseMail, every: MAIL_EVERY, input: () => MAIL_INPUT },
    cal: { server: CALENDAR, tool: 'list_events', key: 'events', parse: parseEvents, every: CAL_EVERY, input: () => calendarInput(new Date()) }
  };
  const set = (k, v) => { st[k] = { ...st[k], ...v }; onChange(k); };
  const take = (k, result) => {
    const r = read(result, parts[k].key); if (!r) return set(k, { state: st[k].at ? 'stale' : 'error', code: 'shape' });
    set(k, { state: 'ok', items: parts[k].parse(r.list), more: r.more, at: result?.cache?.storedAt || Date.now(), code: null });
  };
  const fail = (k, e) => { const code = e?.code || 'upstream_error'; set(k, DENIED.has(code) ? { ...fresh(), state: 'denied', code, msg: text(e?.message) } : { state: st[k].at ? 'stale' : 'error', code }); };
  const watch = k => {
    const p = parts[k]; off[k]?.();
    try { off[k] = mcp.watchTool(p.server, p.tool, p.input(), ev => ev.type === 'data' ? take(k, ev.result) : fail(k, ev.error), { cache: { staleTime: 6e4, gcTime: 36e5 }, refetchInterval: p.every }); } catch (e) { fail(k, e); }
  };
  return {
    get mail() { return st.mail; }, get cal() { return st.cal; }, askable: k => ASKABLE.has(st[k].code),
    async start() {
      if (!kinds.length) return; let code = 'absent'; try { mcp = await window.claude?.use?.('mcp') ?? null; } catch { mcp = null; code = 'not_granted'; }
      if (!mcp) { kinds.forEach(k => fail(k, { code })); return; }
      week = calendarInput(new Date()).startTime; kinds.forEach(watch);
    },
    /* Called when the date changes: a new week needs a new question. */
    turn() { const w = calendarInput(new Date()).startTime; if (mcp && on.cal && w !== week) { week = w; watch('cal'); } },
    /* Only ever from a click. */
    async ask(k) { if (!mcp) return; const p = parts[k]; try { take(k, await mcp.callTool(p.server, p.tool, p.input(), { cache: { refresh: true } })); } catch (e) { fail(k, e); } }
  };
}
