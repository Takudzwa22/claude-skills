/* ALL PERSONAL CONTENT LIVES IN THIS FILE. To make the planner yours, change what stands here.
   Everything below belongs to a made-up person called Alex. Nothing is a measurement: these are goals, plans and empty
   places. What you tick, write or log on the page is saved by the page, never here.
   Ids (the short words in small letters) are what saved progress hangs on. Do not change them once you use the planner. */

/* Four small helpers for dates. Leave them as they are. */
export const DAY = 864e5;
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const at = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const ago = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };

/* The connected apps. false takes an app away everywhere: its page, its cards, its row in the connections and every word
   about it. The cards beside it grow, so nothing is left empty. */
export const APPS = { mail: true, calendar: true, instagram: true };

/* Money. sign stands before every amount (write 'CHF ' with a space for letters). one and many are the word for it,
   log is the button, goal the name of the goal in the settings, total the title of the line, what the word in a sentence.
   Somebody who saves could have: log 'Log savings', goal 'Savings goal', total 'Saved', what 'savings'. */
export const MONEY = { sign: '€', one: 'euro', many: 'euros', log: 'Log revenue', goal: 'Revenue goal', total: 'Accumulated', what: 'revenue' };

/* The name of the planner, shown in the corner and in the opening. One word looks best. */
export const BRAND = 'Planner';
/* The sign in the corner, as the lines of a letter in a box of 46 by 46. This one is a P. */
export const SEAL = 'M17 34V13h7.500a6.500 6.500 0 0 1 0 13H17';
/* The year the goals are for. */
export const YEAR = '2027';

/* You. height in cm, bf is body fat now in percent: null means not set, both can be entered in the settings.
   goalKg and goalBf are the body goal in kilograms and percent, rev is the money goal.
   goalKg: null means no weight goal: weight, height and body fat then leave the whole planner.
   rev: null means no money goal: Capital and its button leave too. */
export const CFG = { name: 'Alex', height: null, goalKg: 70, goalBf: 18, bf: null, rev: 20000 };
/* The same two goals in words, for the titles "To seventy, strong" and "To twenty thousand". */
export const WORDS = { kg: 'seventy', body: 'strong', rev: 'twenty thousand' };

/* What the page says when everything of a day is kept, and when the money goal is reached. */
export const WON = { short: 'The day is complete', day: 'The day is complete.', rest: 'Everything you planned is kept.', money: 'The goal you set is reached.' };

/* Where money can come from: id and name. */
export const STREAMS = { app: 'Demo App', studio: 'Demo Studio', lessons: 'Workshops', shop: 'Demo Shop' };
/* The icon of each source. Any name from the list IC in app.js. */
export const STREAM_ICONS = { app: 'app', studio: 'case', lessons: 'content', shop: 'bag' };
/* The three big cards in Capital: the id of a source above, and what kind of thing it is. One to three, or [] for none. */
export const COMPANIES = [['studio', 'Services'], ['app', 'Software'], ['shop', 'Retail']];
/* One goal can follow what came in over the last 30 days from one source. target is the amount a month.
   No such goal: MONTHLY = null. */
export const MONTHLY = { goal: 'app', stream: 'app', target: 1000 };

/* The kinds an entry in the week can have. Only change the names on the right. */
export const KINDS = { body: 'Body', work: 'Work', build: 'Build', create: 'Create', rest: 'Rest' };
/* The line in Mind. It can also be changed on the page. */
export const MANTRA = 'Small steps, every day.';
/* Fixed things of every week, for example a class or a weekly call. d is the day, 0 is Monday. s and e are the start and the
   end in hours, 18.5 is half past six. k is one of the kinds above. They can be changed on the page, and once that has
   happened the page's own list counts, not this one. An entry looks like this:
   { id: 'w-call', t: 'Call home', d: 6, k: 'rest', s: 18, e: 18.5 } */
export const EVENTS = [];
/* What you want to keep every day: id, name, target, icon. Eight fill the card, fewer stand larger, [] takes it away.
   Keep the id gym: a logged set ticks it. */
export const HABITS = [
  ['gym', 'Move', 'One session', 'body'], ['reach', 'Reach out', 'One message sent', 'send'], ['make', 'Deep work', 'One hour, unbroken', 'build'], ['photo', 'Create', 'One picture taken', 'film'],
  ['read', 'Read', 'Ten pages', 'book'], ['cook', 'Cook', 'One meal', 'fork'], ['lang', 'Language', 'Half an hour', 'disc'], ['calm', 'Stretch', 'Five minutes', 'moon']
];
/* Food for one day, in grams: carbs, protein, fat. An example, not advice. No food targets: MACROS = null. */
export const MACROS = [260, 110, 70];

/* The training split. Each exercise: name, repetitions, sets, and the muscles that light up on the body, from 0 to 1.
   A plan, not a record, and not advice. Muscles: neck, traps, shoulders, chest, serratus, biceps, triceps, forearm_flexors,
   forearm_extensors, abs, obliques, lats, upper_back, lower_back, glutes, quads, hamstrings, adductors, calves, shins.
   clip is the movement the body can show: push_up, chin_up, squat, crunch, or '' for none. No training at all: SPLIT = {}. */
export const SPLIT = {
  push: { name: 'Push', sub: 'Chest, shoulders and triceps', clip: 'push_up', ex: [
    ['Push up', '8 reps', 4, { chest: 1, triceps: .6, shoulders: .5 }], ['Dumbbell shoulder press', '10 reps', 4, { shoulders: 1, triceps: .7, traps: .4 }],
    ['Incline push up', '10 reps', 4, { chest: .95, shoulders: .6, serratus: .5 }], ['Front raise', '12 reps', 4, { shoulders: 1 }], ['Band pushdown', '15 reps', 3, { triceps: 1 }]] },
  pull: { name: 'Pull', sub: 'Back, traps and biceps', clip: 'chin_up', back: 1, ex: [
    ['Assisted pull up', '5 reps', 4, { lats: 1, biceps: .8, upper_back: .7 }], ['Dumbbell row', '10 reps', 4, { upper_back: 1, lats: .9, lower_back: .5 }],
    ['Band pulldown', '12 reps', 4, { lats: 1, biceps: .5 }], ['Farmer walk', '30 steps', 3, { traps: 1 }], ['Dumbbell curl', '12 reps', 3, { biceps: 1, forearm_flexors: .6 }]] },
  legs: { name: 'Legs', sub: 'Quads, hamstrings and glutes', clip: 'squat', ex: [
    ['Goblet squat', '10 reps', 5, { quads: 1, glutes: .9, adductors: .6, lower_back: .4 }], ['Hip hinge', '10 reps', 4, { hamstrings: 1, glutes: .8, lower_back: .7 }],
    ['Step up', '10 reps', 4, { quads: 1, glutes: .5 }], ['Glute bridge', '15 reps', 3, { hamstrings: 1 }], ['Heel raise', '20 reps', 4, { calves: 1 }]] },
  core: { name: 'Core', sub: 'Abs, obliques and lower back', clip: 'crunch', ex: [
    ['Dead bug', '10 reps', 4, { abs: 1, obliques: .5 }], ['Knee raise', '10 reps', 4, { abs: 1, quads: .3 }], ['Side plank', '20 seconds', 3, { obliques: 1 }], ['Bird dog', '10 reps', 3, { lower_back: 1, glutes: .5 }]] }
};
/* Which part is trained on which day, Monday first. null is a rest day. */
export const PLAN = ['push', 'legs', 'core', 'push', 'pull', 'legs', 'core'];
/* What Body says on a rest day. */
export const REST = { name: 'Rest day', sub: 'Nothing is planned for today. To train anyway, choose a part in the card with the body.' };

/* Your goals: id, the goal in your words, a short name for the button under a task, icon, and the steps on the way.
   Two ids are special. cap follows the money logged in Capital, body follows the weight logged in Body.
   A step of cap is written with its amount, ['First 5,000', 5000], and ticks itself when that much is logged.
   Six goals fill the page evenly, fewer or more also work. */
const G = (id, t, n, i, steps) => ({ id, t, n, i, steps: steps.map(x => Array.isArray(x) ? { t: x[0], d: false, sum: x[1] } : { t: x, d: false }) });
export const GOALS = [
  G('cap', 'Reach €20,000', 'Capital', 'capital', [['First €5,000', 5000], ['Halfway, €10,000', 10000], ['€15,000', 15000], ['All of it', 20000]]),
  G('body', 'Seventy kilos, strong', 'Body', 'body', ['Train twice a week', 'Ten push ups in a row', 'Train three times a week', 'Seventy, at eighteen percent']),
  G('app', 'Demo App to €1,000 a month', 'Demo App', 'app', ['First version ready', 'Ten people try it', 'First paying customer', '€1,000 a month by June']),
  G('course', 'Finish the photo course', 'Course', 'film', ['Module I', 'Module II, people', 'Module III, editing', 'Hand in the final project']),
  G('run', 'Run a half marathon in autumn', 'Running', 'flag', ['Run 5 km', 'Run 10 km', 'Run 16 km', 'Finish the race']),
  G('trip', 'Two weeks in Portugal, paid', 'Trip', 'send', ['Dates', 'Budget', 'Tickets', 'The first evening'])
];

/* The parts of life in the wheel. 0 means not scored yet: the points are dragged on the page. */
export const WHEEL = { Body: 0, Mind: 0, Money: 0, Work: 0, Family: 0, Friends: 0, Home: 0, Rest: 0 };

/* The map in the year view. Its title, then each world: name, ring (1 inner, 1.42 outer), where it starts on the ring
   (0 to 6.28), size, and three things that circle it. */
export const MAP_TITLE = 'Your life, in orbit';
export const WORLD = [['Demo App', 1, .2, 17, ['Users', 'Product', 'Pricing']], ['Demo Studio', 1, 2.35, 16, ['Clients', 'Offers', 'Delivery']], ['Photo course', 1.42, 1.2, 15, ['Light', 'People', 'Editing']], ['Body', 1.42, 3.5, 14, ['Running', 'Food', 'Sleep']], ['Demo Shop', 1.42, 5.3, 14, ['Stock', 'Website', 'Market days']], ['Day job', 1, 3.4, 15, ['Projects', 'Meetings', 'Reviews']], ['Mind', 1, 4.6, 12, ['Reading', 'Notes', 'Language']]];

/* The shelf: title, writer, pages, colour of the spine, its height. Every book starts at page 0.
   Take the page count from your own copy. No books: put nothing between [ and ].map. */
export const BOOKS = [
  ['Pride and Prejudice', 'Jane Austen', 432, '#0c307e', 214], ['The Secret Garden', 'Frances Hodgson Burnett', 288, '#2b6dd4', 228], ['Great Expectations', 'Charles Dickens', 544, '#0a1a3c', 196],
  ['The Time Machine', 'H. G. Wells', 128, '#4d9de9', 172], ['Little Women', 'Louisa May Alcott', 528, '#0b2359', 220], ['Treasure Island', 'Robert Louis Stevenson', 240, '#1244a5', 162],
  ['Frankenstein', 'Mary Shelley', 288, '#6297c9', 178], ['Jane Eyre', 'Charlotte Bronte', 576, '#08132c', 188]
].map(([t, a, n, c, h], i) => ({ id: 'b' + i, t, a, n, p: 0, c, h }));

/* What an untouched day looks like. Leave it as it is. */
export const emptyDay = () => ({ water: 0, sleep: null, h: {}, sets: {}, meals: [], mood: 0, energy: null, line: '' });
