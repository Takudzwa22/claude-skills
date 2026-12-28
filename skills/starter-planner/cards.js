/* The connected cards: tasks, schedule, emails, Instagram, goals, the week's record and the brain dump.
   Each card is { c: classes, h(): html }. Every value from a connector or from the viewer goes through esc(). */
import { iso, at, DAY, KINDS, MONTHLY, MONEY, YEAR } from './data.js';
import { explain, GMAIL, CALENDAR } from './connect.js';
import * as P from './plan.js';

const LOGO = {
  gmail: '<svg class="lg" viewBox="52 42 88 66" aria-hidden="true"><path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.320 2.690 6 6 6"/><path fill="#34a853" d="M120 108h14c3.320 0 6-2.690 6-6V59l-20 15"/><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.420-8.470-11.650-14.400-7.200"/><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/><path fill="#c5221f" d="M52 51v8l20 15V48l-5.600-4.200c-5.940-4.450-14.400-.220-14.400 7.200"/></svg>'
};
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const NOTE = 'note-';

export function createCards({ S, conn, ui, ic, head, rb, tick, num, esc, fmt, eur, hm, now, wd, span, gp, kg, total, dayItems, comingUp, calKnown, ON, stepDone, aimKg, aimRev }) {
  const today = () => iso(new Date());
  const long = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), short = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const clockOf = ms => hm(new Date(ms).getHours() + new Date(ms).getMinutes() / 60);
  const dayName = d => { const n = Math.round((at(iso(d)) - at(today())) / DAY); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 1 && n < 7 ? d.toLocaleDateString('en-GB', { weekday: 'long' }) : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const none = (t, b = '') => `<div class="none"><p>${t}</p>${b}</div>`;
  const goalOf = id => S.goals.find(g => g.id === id);

  /* How a connection stands: the time of its last answer, or a calm reason why there is none. */
  const stamp = (name, st) => st.state === 'ok' ? `${name}, checked ${clockOf(st.at)}` : st.state === 'stale' ? `${name} did not answer just now. Last checked ${clockOf(st.at)}` : st.state === 'wait' ? `Asking ${name}` : '';
  const closed = (k, name, st) => st.state === 'wait' ? none(`Asking ${name} for the latest.`) : st.state === 'denied' || st.state === 'error' ? none(esc(explain(name, st)), conn.askable(k) ? `<button class="chip" data-a="ask:${k}">Allow ${name}</button>` : '') : '';

  /* Tasks */
  const goalTag = g => g ? `<small>${ic(g.i)}${esc(g.t)}</small>` : '';
  const taskRow = (t, extra = '') => `<div class="tk"><button role="checkbox" aria-checked="${!!t.done}" data-a="task:${t.id}">${tick}<span class="tt"><b>${esc(t.t)}</b>${goalTag(goalOf(t.g))}</span></button>${t.at != null ? `<time>${hm(t.at)}</time>` : ''}${extra}<button class="x" data-a="edit:${t.id}" aria-label="Change ${esc(t.t)}">${ic('pen')}</button></div>`;
  const counts = () => { const l = P.forToday(S.tasks, today()), d = l.filter(t => t.done).length, m = P.missed(S.tasks, today()).length; return { l, d, m, o: l.length - d }; };
  const countLine = () => { const { l, d, o, m } = counts(); return [l.length ? `${d} done, ${o} open` : '', m ? `${m} missed` : ''].filter(Boolean).join(', '); };

  /* Mail */
  const mailTime = ms => { const d = new Date(ms); return iso(d) === today() ? clockOf(ms) : iso(d) === iso(new Date(Date.now() - DAY)) ? 'Yesterday' : short(d); };
  const handles = new Map(); const handle = id => { if (!handles.has(id)) handles.set(id, handles.size + 1); return handles.get(id); };
  const mailOf = n => conn.mail.items.find(m => handle(m.id) === +n);
  const mailRow = (m, wide) => { const made = S.tasks.some(t => t.mail === m.id && !t.gone); return `<div class="ml ${m.unread ? 'un' : ''}"><i class="ud" ${m.unread ? 'role="img" aria-label="Unread"' : ''}></i><span class="mt"><b class="who">${esc(m.from)}</b><span class="subj">${esc(m.subject)}</span></span><time>${wide ? clockOf(m.at) : mailTime(m.at)}</time><button class="${wide ? 'chip' : 'rb'}" data-a="mailtask:${handle(m.id)}" ${made ? 'disabled' : ''} aria-label="${made ? 'Already a task' : 'Make a task from this mail'}">${ic(made ? 'check' : 'plus')}${wide ? made ? 'Task made' : 'Make a task' : ''}</button></div>`; };
  const unread = () => conn.mail.items.filter(m => m.unread).length;

  /* Instagram, from the snapshot in the database */
  const igLogo = () => `<svg class="lg" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-ig"/></svg>`;
  const igAsOf = g => { const d = new Date(g.at); return `As of ${short(d)}, ${clockOf(+d)}`; };
  const igSpan = g => `${short(new Date(g.since))} to ${short(new Date(g.until))}`;
  const igNone = () => none(ui.ig === null ? 'Reading the last Instagram snapshot.' : 'There is no Instagram snapshot yet. Send Claude your numbers and ask it to save them here.');
  const n0 = v => v == null ? 'Not given' : fmt(v);
  const igPosts = n => ui.ig.posts.slice(0, n);

  /* Notes */
  const notes = () => Object.keys(S).filter(k => k.startsWith(NOTE) && S[k]).map(k => ({ k, ...S[k] })).sort((a, b) => b.at - a.at);
  const noteList = () => {
    const q = ui.find.trim().toLowerCase(), l = notes().filter(n => { const d = new Date(n.at); return q ? n.t.toLowerCase().includes(q) : d.getFullYear() === ui.year && d.getMonth() === ui.month; });
    return l.map(n => `<article class="nt"><time>${long(new Date(n.at))}, ${clockOf(n.at)}</time><p>${esc(n.t)}</p><button class="x" data-a="dropnote:${n.k}" aria-label="Remove this note">${ic('x')}</button></article>`).join('') || none(q ? 'No note holds those words.' : notes().length ? `No notes in ${new Date(ui.year, ui.month).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}.` : 'Your first note will stand here, with its date and time.');
  };

  /* Goals: what each one stands at, only from what was entered here */
  const aim = g => {
    const next = g.steps.find(s => !stepDone(g, s)), mine = S.tasks.filter(t => t.g === g.id && !t.gone), done = mine.filter(t => t.done).length, steps = g.steps.filter(s => stepDone(g, s)).length;
    const cap = g.id === 'cap' && ON.money, body = g.id === 'body' && ON.kg, monthly = !!MONTHLY && ON.money && g.id === MONTHLY.goal;
    const month = !monthly ? 0 : S.tx.filter(x => x.s === MONTHLY.stream && x.d > iso(new Date(Date.now() - 30 * DAY))).reduce((a, x) => a + x.v, 0);
    const fig = monthly ? eur(month) : cap ? eur(total()) : body ? (kg() ? `${fmt(kg(), 1)} kg` : `${aimKg()} kg`) : `${steps} of ${g.steps.length}`;
    const lead = monthly ? `of ${eur(MONTHLY.target)}, last 30 days` : cap ? `of ${eur(aimRev())}` : body ? (kg() ? `of ${aimKg()} kg` : 'is the goal. No weight logged yet') : 'steps taken';
    return { fig, lead, p: monthly ? month / MONTHLY.target : gp(g), next: next ? `Next: ${next.t}` : 'Complete', tasks: mine.length ? `${done} of ${mine.length} ${mine.length === 1 ? 'task' : 'tasks'} done` : '' };
  };

  const cards = {
    tasks: { c: 's5 c', h() {
      const { l } = counts(), m = P.missed(S.tasks, today());
      return `${head('Tasks', `<small id="tcount">${countLine()}</small>`)}<div class="tks">${l.map(t => taskRow(t)).join('') || none('What has to be done today? Write the first task below, and choose the goal it moves.')}</div>
      ${m.length ? `<div class="miss"><div class="row"><h3>Missed</h3><button class="chip" data-a="today:all">Move ${m.length === 1 ? 'it' : 'all'} to today</button></div>${m.slice(0, 4).map(t => taskRow({ ...t, at: null }, `<span class="sm">${dayName(at(t.day))}</span><button class="rb" data-a="today:${t.id}" aria-label="Move to today">${ic('arrow')}</button>`)).join('')}${m.length > 4 ? `<p class="sm">And ${m.length - 4} more</p>` : ''}</div>` : ''}
      <form class="end" data-f="task"><div class="row"><input class="field" id="newtask" data-keep spellcheck="false" placeholder="Add a task" aria-label="New task" autocomplete="off"><button class="cta" aria-label="Add the task">${ic('plus')}Add</button></div><div class="gpick" role="group" aria-label="Which goal does it move?">${S.goals.map(g => `<button type="button" class="chip" data-a="pick:${g.id}" aria-pressed="${ui.goal === g.id}" aria-label="${esc(g.t)}">${esc(g.n || g.t)}</button>`).join('')}</div></form>`; } },

    day: { c: 's4 c', h() {
      const h = now(), l = dayItems(), up = comingUp(3).filter(x => x.day !== today());
      const row = e => { const live = !e.all && e.s <= h && e.e > h, past = !e.all && e.e <= h, st = e.task ? e.done ? 'Done' : past ? 'Not done' : 'Task' : live ? `${span(e.e - h)} left` : e.cal ? 'Calendar' : KINDS[e.k];
        const inner = `<time>${e.all ? 'All day' : hm(e.s)}</time><b>${esc(e.t)}</b><span class="sm">${st}</span>`, cls = `it k${e.k} ${past ? 'past' : ''} ${live ? 'now' : ''}`;
        return e.cal ? (e.url ? `<a class="${cls}" href="${esc(e.url)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="${cls}">${inner}</div>`) : `<button class="${cls}" data-a="${e.task ? 'edit' : 'ev'}:${e.id}">${inner}</button>`; };
      const shut = ['denied', 'error'].includes(conn.cal.state) ? closed('cal', CALENDAR, conn.cal) : '';
      return `${head('Schedule', rb('newev', 'plus', 'Add to the schedule'))}<div class="ag">${l.map(row).join('') || (calKnown() ? none('Nothing is booked today.') : conn.cal.state === 'wait' ? closed('cal', CALENDAR, conn.cal) : '')}</div>
      ${up.length ? `<div class="nextup"><h3>Coming up</h3>${up.map(e => `<div class="cu"><i class="mk k-${e.k}"></i><b>${esc(e.t)}</b><span class="sm">${dayName(at(e.day))}${e.all ? '' : `, ${hm(e.s)}`}</span></div>`).join('')}</div>` : ''}${shut}<p class="sm end stamp">${stamp(CALENDAR, conn.cal)}</p>`; } },

    mail: { c: 's4 c', h() {
      const st = conn.mail, n = unread();
      return `${head(`${LOGO.gmail}Emails`, `<small>${st.items.length ? n ? `${n} unread` : 'All read' : ''}</small>${rb('go:inbox', 'arrow', 'Open the inbox')}`)}${st.items.length ? `<div class="mls">${[...st.items].sort((a, b) => b.unread - a.unread || b.at - a.at).slice(0, 5).map(m => mailRow(m)).join('')}</div>` : st.state === 'ok' ? none('No unread or important mail in the last 30 days.') : closed('mail', GMAIL, st)}<p class="sm end stamp">${stamp(GMAIL, st)}</p>`; } },

    insta: { c: 's4 c', h() {
      const g = ui.ig; if (!g) return `${head(`${igLogo()}Instagram`, rb('go:insta', 'arrow', 'Open Instagram'))}${igNone()}`;
      return `${head(`${igLogo()}Instagram`, `<small>${esc(g.handle)}</small>${rb('go:insta', 'arrow', 'Open Instagram')}`)}<div class="igf"><div><span class="big">${num('igf', g.followers)}</span><small>followers</small></div><div><span class="big">${num('igr', g.reach)}</span><small>reached</small></div><div><span class="big">${num('igv', g.views)}</span><small>views</small></div></div><p class="sm">Reach and views, ${igSpan(g)}</p>
      <div class="igl">${igPosts(3).map(p => `<div><b>${esc(p.cap)}</b><span>${n0(p.views)} views</span></div>`).join('')}</div><p class="sm end stamp">${igAsOf(g)}</p>`; } },

    inbox: { c: 's8 c', h() {
      const st = conn.mail, tab = ui.tab, l = st.items.filter(m => tab === 'all' || m[tab]); let was = '';
      return `${head(`${LOGO.gmail}Inbox`, ['all', 'unread', 'important'].map(k => `<button class="chip" data-a="tab:${k}" aria-pressed="${tab === k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join(''))}<div class="mls wide">${l.map(m => { const d = dayName(new Date(m.at)), t = d === was ? '' : `<h3>${d}</h3>`; was = d; return t + mailRow(m, true); }).join('')}</div>${l.length ? '' : st.state === 'ok' || st.state === 'stale' ? none(tab === 'all' ? 'No unread or important mail in the last 30 days.' : `No ${tab} mail here.`) : closed('mail', GMAIL, st)}<p class="sm end stamp">${stamp(GMAIL, st)}${st.more && tab === 'all' ? `. The newest ${st.items.length} are shown, the rest are in Gmail` : ''}</p>`; } },

    frommail: { c: 's4 c', h() { const l = S.tasks.filter(t => t.mail && !t.gone).slice(-8).reverse(); return `${head('Tasks from mail')}<div class="tks">${l.map(t => taskRow(t)).join('') || none('Press Make a task beside a mail. It moves to today, and the mail itself is left alone.')}</div>`; } },

    links: { c: 's12 c', h() {
      const say = (name, st) => st.state === 'ok' || st.state === 'stale' || st.state === 'wait' ? stamp(name, st).replace(name + ', c', 'C') : explain(name, st), on = st => ['ok', 'stale'].includes(st.state);
      const row = (logo, name, what, line, ok) => `<div class="lk"><span class="lo">${logo}</span><span><b>${name}</b><small>${what}</small></span><span class="sm"><i class="ud ${ok ? 'on' : ''}"></i>${esc(line)}</span></div>`;
      const rows = [ON.mail && row(LOGO.gmail, GMAIL, 'Reads unread and important mail', say(GMAIL, conn.mail), on(conn.mail)), ON.cal && row(ic('week'), CALENDAR, 'Reads this week and the next', say(CALENDAR, conn.cal), on(conn.cal)), ON.ig && row(igLogo(), 'Instagram', 'A saved snapshot of the account', ui.ig ? igAsOf(ui.ig) : 'No snapshot yet', !!ui.ig)].filter(Boolean);
      return `${head('Connections')}<div class="lks"${rows.length === 3 ? '' : ` style="--n:${rows.length}"`}>${rows.join('')}</div>`; } },

    igsum: { c: 's5 c', h() {
      const g = ui.ig; if (!g) return `${head(`${igLogo()}Instagram`)}${igNone()}`;
      return `${head(`${igLogo()}${esc(g.handle)}`, `<small>${igAsOf(g)}</small>`)}<div class="igs">${[['igF', g.followers, 'followers'], ['igP', g.media, 'posts'], ['igR', g.reach, 'accounts reached'], ['igV', g.views, 'views'], ['igVi', g.visits, 'profile visits']].filter(x => x[1] != null).map(([i, v, l]) => `<div><span class="big">${num(i, v)}</span><small>${l}</small></div>`).join('')}</div><p class="sm end stamp">Reach, views and visits cover ${igSpan(g)}</p>`; } },

    igbars: { c: 's7 c', h() {
      const g = ui.ig; if (!g) return `${head('Views by post')}${igNone()}`; const l = igPosts(10).reverse(), mx = Math.max(1, ...l.map(p => p.views || 0));
      return `${head('Views by post', `<small>The last ${l.length} posts</small>`)}<div class="bars" role="img" aria-label="Views on each of the last ${l.length} posts">${l.map(p => `<div class="${p.views === mx ? 'top' : ''}" title="${esc(p.cap)}"><b>${n0(p.views)}</b><i style="height:${Math.max(1, (p.views || 0) / mx * 100)}%"></i><small>${new Date(p.at).getDate()}<span> ${MON[new Date(p.at).getMonth()]}</span></small></div>`).join('')}</div>`; } },

    igposts: { c: 's12 c', h() {
      const g = ui.ig; if (!g) return `${head('Posts')}${igNone()}`; const cell = (v, l) => `<td data-l="${l}">${n0(v)}</td>`;
      return `${head('The last posts', `<small>${igAsOf(g)}</small>`)}<table class="igt"><thead><tr><th>Post</th><th>Views</th><th>Likes</th><th>Comments</th><th>Saves</th><th>Shares</th></tr></thead><tbody>${igPosts(12).map(p => `<tr><td>${/^https:\/\//.test(p.url) ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.cap)}</a>` : `<b>${esc(p.cap)}</b>`}<small>${short(new Date(p.at))}</small></td>${cell(p.views, 'Views')}${cell(p.likes, 'Likes')}${cell(p.comments, 'Comments')}${cell(p.saves, 'Saves')}${cell(p.shares, 'Shares')}</tr>`).join('')}</tbody></table>`; } },

    aims: { c: 's12 c', h() {
      const up = comingUp(5), n = S.goals.length, cols = n < 3 ? n : n === 4 ? 2 : 3;
      return `${head(`Goals for ${YEAR}`, `${ON.kg ? `<button class="chip" data-a="weigh">${ic('plus')}Weight</button>` : ''}${ON.money ? `<button class="cta" data-a="earn">${ic('plus')}${MONEY.log}</button>` : ''}`)}<div class="aims">${!n ? none('No goal is set yet. Tell Claude what you want from this year.') : `<div class="aimg"${cols === 3 ? '' : ` style="--n:${cols}"`}>${S.goals.map(g => { const a = aim(g); return `<div class="aim" id="aim-${g.id}"><b>${esc(g.t)}</b><div class="af"><span class="big">${esc(a.fig)}</span><small>${esc(a.lead)}</small></div><div class="bar"><i style="width:${Math.max(0, Math.min(1, a.p)) * 100}%"></i></div><p><span>${esc(a.next)}</span><span>${a.tasks}</span></p></div>`; }).join('')}</div>`}
      <div class="soon"><h3>Coming up</h3>${up.map(e => `<div class="cu"><i class="mk k-${e.k}"></i><b>${esc(e.t)}</b><span class="sm">${dayName(at(e.day))}${e.all ? '' : `, ${hm(e.s)}`}</span></div>`).join('') || none(calKnown() ? 'Nothing is booked in the next two weeks.' : 'The calendar has not been read, so nothing can be shown here.')}</div></div>`; } },

    record: { c: 's12 c', h() {
      const m = new Date(); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - wd(m)); const td = today();
      return `${head('What was done, and what was not')}<div class="rec">${Array.from({ length: 7 }, (_, i) => { const d = new Date(m); d.setDate(d.getDate() + i); const k = iso(d), l = P.record(S.tasks, k, td), c = P.tally(S.tasks, S.kept, k, td), open = l.filter(x => x.s === 'open').length; return `<div class="${k === td ? 't' : ''}"><h3>${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.getDate()}</h3><small>${[c.done ? `${c.done} done` : '', c.missed ? `${c.missed} missed` : '', open ? `${open} open` : ''].filter(Boolean).join(', ') || 'No tasks'}</small>${l.slice(0, 6).map(x => `<p class="${x.s}">${ic(x.s === 'done' ? 'check' : x.s === 'missed' ? 'x' : 'dot')}<span>${esc(x.t)}</span></p>`).join('')}</div>`; }).join('')}</div>`; } },

    dump: { c: 's7 c', h: () => `${head('Brain dump', `<small>${long(new Date())}</small>`)}<form data-f="dump"><textarea class="field" id="dump" data-keep spellcheck="false" placeholder="What is on your mind? Write it, or paste it." aria-label="Brain dump"></textarea><div class="row"><small class="sm" style="margin-right:auto">Each one is kept as its own note, with the date.</small><button class="cta">Keep this note</button></div></form>` },

    notes: { c: 's5 c', h() {
      const all = notes(), y = all.filter(n => new Date(n.at).getFullYear() === ui.year), by = MON.map((_, i) => y.filter(n => new Date(n.at).getMonth() === i).length), mx = Math.max(1, ...by);
      return `${head(`${ui.year}`, `<small>${y.length} ${y.length === 1 ? 'note' : 'notes'}</small>${rb('year:-1', 'left', 'The year before')}${rb('year:1', 'right', 'The year after')}`)}<div class="mons">${MON.map((n, i) => `<button data-a="month:${i}" aria-pressed="${i === ui.month}" aria-label="${n}, ${by[i]} notes"><i style="--f:${by[i] ? .3 + .7 * by[i] / mx : 0}">${by[i] || ''}</i>${n}</button>`).join('')}</div><input class="field" id="nfind" type="search" value="${esc(ui.find)}" placeholder="Search every note" aria-label="Search every note" autocomplete="off"><div class="nts" id="nlist">${noteList()}</div>`; } }
  };
  return { cards, countLine, noteList, mailOf, notes, dayName, long };
}
