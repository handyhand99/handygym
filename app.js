'use strict';

/* =========================================================
   HandyGym – workout log (PWA)
   Data is stored locally in localStorage on the device.
   ========================================================= */

const STORE_KEY = 'silka.v1'; // do not change – user data lives under this key
const BACKUP_KEY = 'silka.v1.backup-pl'; // copy of the Polish data made before the v2 migration
const DATA_VERSION = 2;
const LOCALE = 'en-GB';
// exercise categories and their subcategories
const GROUPS = {
  Neck: [],
  Shoulders: ['Front delts', 'Side delts', 'Rear delts'],
  Chest: [],
  Back: ['Traps', 'Lats', 'Lower back'],
  Arms: ['Biceps', 'Triceps'],
  Forearms: [],
  Core: [],
  Legs: ['Quads', 'Hamstrings', 'Glutes', 'Adductors', 'Abductors', 'Calves'],
  Cardio: [],
  Other: []
};
const DEFAULT_EX = {
  Chest: ['Bench Press (Barbell)', 'Incline Bench Press (Barbell)', 'Bench Press (Dumbbell)', 'Incline Bench Press (Dumbbell)', 'Chest Fly (Dumbbell)', 'Chest Fly (Cable)', 'Dips', 'Push-Up'],
  Back: ['Deadlift (Barbell)', 'Pull-Up', 'Chin-Up', 'Bent-Over Row (Barbell)', 'Single-Arm Row (Dumbbell)', 'Lat Pulldown (Cable)', 'Seated Row (Cable)', 'Shrug (Dumbbell)'],
  Legs: ['Squat (Barbell)', 'Front Squat', 'Romanian Deadlift', 'Leg Press', 'Lunges', 'Bulgarian Split Squat', 'Leg Extension', 'Leg Curl', 'Hip Thrust', 'Calf Raise'],
  Shoulders: ['Overhead Press (Barbell)', 'Overhead Press (Dumbbell)', 'Lateral Raise (Dumbbell)', 'Rear Delt Raise (Dumbbell)', 'Face Pull', 'Arnold Press'],
  Arms: ['Bicep Curl (Barbell)', 'Bicep Curl (Dumbbell)', 'Hammer Curl', 'Preacher Curl (Barbell)', 'Triceps Pushdown (Cable)', 'Skull Crusher', 'Close-Grip Bench Press'],
  Core: ['Plank', 'Kneeling Cable Crunch', 'Hanging Leg Raise', 'Crunch', 'Russian Twist'],
  Other: ['Treadmill', 'Stationary Bike', 'Rowing Machine']
};
const TYPES = { gym: 'Gym', run: 'Run', football: 'Football' };

/* ---------- migration of Polish data (v1 -> v2) ---------- */
const PL_CATS = { Klatka: 'Chest', Plecy: 'Back', Nogi: 'Legs', Barki: 'Shoulders', Ramiona: 'Arms', Brzuch: 'Core', Inne: 'Other' };
const PL_EX = {
  // built-in list
  'Wyciskanie sztangi leżąc': 'Bench Press (Barbell)',
  'Wyciskanie sztangi skos dodatni': 'Incline Bench Press (Barbell)',
  'Wyciskanie hantli leżąc': 'Bench Press (Dumbbell)',
  'Wyciskanie hantli skos dodatni': 'Incline Bench Press (Dumbbell)',
  'Rozpiętki z hantlami': 'Chest Fly (Dumbbell)',
  'Krzyżowanie linek wyciągu': 'Chest Fly (Cable)',
  'Pompki na poręczach': 'Dips',
  'Pompki': 'Push-Up',
  'Martwy ciąg': 'Deadlift (Barbell)',
  'Podciąganie nachwytem': 'Pull-Up',
  'Podciąganie podchwytem': 'Chin-Up',
  'Wiosłowanie sztangą': 'Bent-Over Row (Barbell)',
  'Wiosłowanie hantlem': 'Single-Arm Row (Dumbbell)',
  'Ściąganie drążka wyciągu górnego': 'Lat Pulldown (Cable)',
  'Przyciąganie linki wyciągu dolnego': 'Seated Row (Cable)',
  'Szrugsy': 'Shrug (Dumbbell)',
  'Przysiad ze sztangą': 'Squat (Barbell)',
  'Przysiad przedni': 'Front Squat',
  'Martwy ciąg rumuński': 'Romanian Deadlift',
  'Wypychanie nogami (suwnica)': 'Leg Press',
  'Wykroki': 'Lunges',
  'Przysiad bułgarski': 'Bulgarian Split Squat',
  'Prostowanie nóg na maszynie': 'Leg Extension',
  'Uginanie nóg na maszynie': 'Leg Curl',
  'Hip thrust': 'Hip Thrust',
  'Wspięcia na palce': 'Calf Raise',
  'Wyciskanie żołnierskie': 'Overhead Press (Barbell)',
  'Wyciskanie hantli siedząc': 'Overhead Press (Dumbbell)',
  'Unoszenie hantli bokiem': 'Lateral Raise (Dumbbell)',
  'Unoszenie hantli w opadzie': 'Rear Delt Raise (Dumbbell)',
  'Face pull': 'Face Pull',
  'Arnoldki': 'Arnold Press',
  'Uginanie ramion ze sztangą': 'Bicep Curl (Barbell)',
  'Uginanie ramion z hantlami': 'Bicep Curl (Dumbbell)',
  'Uginanie młotkowe': 'Hammer Curl',
  'Modlitewnik': 'Preacher Curl (Barbell)',
  'Prostowanie ramion na wyciągu': 'Triceps Pushdown (Cable)',
  'Wyciskanie francuskie': 'Skull Crusher',
  'Wyciskanie wąsko': 'Close-Grip Bench Press',
  'Plank': 'Plank',
  'Allahy': 'Kneeling Cable Crunch',
  'Unoszenie nóg w zwisie': 'Hanging Leg Raise',
  'Spięcia brzucha': 'Crunch',
  'Russian twist': 'Russian Twist',
  'Bieżnia': 'Treadmill',
  'Rower': 'Stationary Bike',
  'Wioślarz': 'Rowing Machine',
  // imported from Strive
  'Rozpiętki (Hantle)': 'Chest Fly (Dumbbell)',
  'Rozpiętki (Maszyna)': 'Chest Fly (Machine)',
  'Rozpiętki (Wyciąg)': 'Chest Fly (Cable)',
  'Wyciskanie na klatkę w skosie dodatnim (Maszyna)': 'Incline Chest Press (Machine)',
  'Wyciskanie na klatkę w skosie dodatnim (Smith)': 'Incline Bench Press (Smith Machine)',
  'Wyciskanie na ławce (Hantle)': 'Bench Press (Dumbbell)',
  'Wyciskanie na ławce (Sztanga)': 'Bench Press (Barbell)',
  'Wyciskanie na ławce w skosie dodatnim (Sztanga)': 'Incline Bench Press (Barbell)',
  'Jefferson curl': 'Jefferson Curl',
  'Martwy ciąg sztangą hex': 'Trap Bar Deadlift',
  'Meadows row': 'Meadows Row',
  'Unoszenie tułowia w opadzie': 'Back Extension',
  'Unoszenie tułowia w opadzie (Maszyna)': 'Back Extension (Machine)',
  'Wiosłowanie (Sztanga)': 'Bent-Over Row (Barbell)',
  'Wiosłowanie niskie': 'Low Row',
  'Wiosłowanie podchwytem (Sztanga)': 'Underhand Row (Barbell)',
  'Wiosłowanie siedząc': 'Seated Row',
  'Wiosłowanie siedząc na wyciągu': 'Seated Row (Cable)',
  'Wiosłowanie T-bar': 'T-Bar Row',
  'Wzruszanie ramionami (Hantle)': 'Shrug (Dumbbell)',
  'Ściąganie drążka (Maszyna)': 'Lat Pulldown (Machine)',
  'Ściąganie drążka (Wyciąg)': 'Lat Pulldown (Cable)',
  'Hack przysiady': 'Hack Squat',
  'Martwy ciąg (Sztanga)': 'Deadlift (Barbell)',
  'Martwy ciąg na prostych nogach (Sztanga)': 'Stiff-Leg Deadlift (Barbell)',
  'Odwodzenie nóg': 'Hip Abduction',
  'One Leg Extension': 'Single-Leg Extension',
  'Prostowanie nóg siedząc': 'Leg Extension',
  'Przysiad Bułgarski (Hantle)': 'Bulgarian Split Squat (Dumbbell)',
  'Przysiady (Sztanga)': 'Squat (Barbell)',
  'Przywodzenie nóg': 'Hip Adduction',
  'Seated cable deadlift': 'Seated Cable Deadlift',
  'Uginanie jednej nogi': 'Single-Leg Curl',
  'Uginanie nóg leżąc': 'Lying Leg Curl',
  'Uginanie nóg siedząc': 'Seated Leg Curl',
  'Wspięcia siedząc': 'Seated Calf Raise',
  'Wspięcia stojąc (Maszyna)': 'Standing Calf Raise (Machine)',
  'Wykroki w miejscu (Sztanga)': 'Split Squat (Barbell)',
  'Wypychanie na suwnicy': 'Leg Press',
  'Powell raise (Hantle)': 'Powell Raise (Dumbbell)',
  'Wyciskanie nad głowę (Hantle)': 'Overhead Press (Dumbbell)',
  'Wyciskanie nad głowę (Sztanga)': 'Overhead Press (Barbell)',
  'Wznosy ramion do przodu': 'Front Raise',
  'Wznosy ramion do tyłu (Hantle)': 'Rear Delt Raise (Dumbbell)',
  'Wznosy ramion do tyłu (Wyciąg)': 'Rear Delt Raise (Cable)',
  'Wznosy ramion na boki (Hantle)': 'Lateral Raise (Dumbbell)',
  'Wznosy ramion na boki (Wyciąg)': 'Lateral Raise (Cable)',
  'Dipy na triceps': 'Triceps Dips',
  'Dipy siedząc na maszynie': 'Seated Dip (Machine)',
  'Prostowanie ramienia na wyciągu': 'Single-Arm Triceps Extension (Cable)',
  'Prostowanie ramion (Maszyna)': 'Triceps Extension (Machine)',
  'Seated bicep curl': 'Seated Bicep Curl',
  'Uginanie jednego ramienia (Wyciąg)': 'Single-Arm Curl (Cable)',
  'Uginanie ramion (Hantle)': 'Bicep Curl (Dumbbell)',
  'Uginanie ramion (Sztanga)': 'Bicep Curl (Barbell)',
  'Uginanie ramion (Wyciąg)': 'Bicep Curl (Cable)',
  'Uginanie ramion na modlitewniku (Sztanga)': 'Preacher Curl (Barbell)',
  'Uginanie ramion w nachwycie (Sztanga)': 'Reverse Curl (Barbell)',
  'Ab wheel': 'Ab Wheel',
  'Skręt tułowia na wyciągu': 'Torso Rotation (Cable)',
  'Standing cable crunch': 'Standing Cable Crunch',
  'Unoszenie kolan': 'Knee Raise',
  'Unoszenie prostych nóg': 'Straight Leg Raise',
  'Zgięcia do boku (Hantle)': 'Side Bend (Dumbbell)',
  'Zgięcie szyi (Wyciąg)': 'Neck Flexion (Cable)'
};
function migrate(d) {
  // names given automatically up to version 1.6.1 also had the weekday
  for (const w of [...d.workouts, d.active])
    if (w && w.name) w.name = w.name.replace(/^(Gym|Run|Football) - (Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day$/, '$1');
  if ((d.version || 1) >= DATA_VERSION) return d;
  const exName = n => Object.hasOwn(PL_EX, n) ? PL_EX[n] : n;
  const fixWorkout = w => {
    w.type = /^Bieg/.test(w.name) ? 'run' : /^Piłka nożna/.test(w.name) ? 'football' : 'gym';
    if (/^(Trening – |Bieg|Piłka nożna)/.test(w.name)) w.name = autoName(w.type);
    const m = /^(Bieganie|Piłka nożna): (.*)$/s.exec(w.note || '');
    if (m) {
      w.note = (m[1] === 'Bieganie' ? 'Run: ' : 'Football: ') + m[2].replace(/(\d),(\d)/g, '$1.$2').replace('czas ', 'time ');
      const t = /time ([\d:]+)/.exec(w.note);
      if (t && w.end === w.start) w.end = w.start + t[1].split(':').reduce((a, x) => a * 60 + +x, 0) * 1000;
    }
    // two Polish names can map to one English name – merge them inside a workout
    const out = [];
    for (const ex of w.exercises) {
      const name = exName(ex.name), same = out.find(e => e.name === name);
      if (same) same.sets.push(...ex.sets); else out.push({ ...ex, name });
    }
    w.exercises = out;
  };
  d.workouts.forEach(fixWorkout);
  if (d.active) fixWorkout(d.active);
  if (Array.isArray(d.exercises)) {
    const seen = new Set();
    d.exercises = d.exercises
      .map(e => ({ ...e, name: exName(e.name), cat: PL_CATS[e.cat] || e.cat }))
      .filter(e => !seen.has(e.name) && seen.add(e.name));
  }
  d.version = DATA_VERSION;
  return d;
}

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => {
  if (v === '' || v == null) return null;
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const fmtNum = n => n == null ? '' : String(Math.round(n * 100) / 100);
const norm = s => String(s).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const fmtDate = t => new Date(t).toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' });
const fmtDay = t => new Date(t).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
const fmtDateLong = t => new Date(t).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtTime = t => new Date(t).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
const fmtDur = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const autoName = type => TYPES[type] || TYPES.gym;
const titleOf = w => autoName(w.type);
const hasDur = w => w.end > w.start;
const durTxt = w => hasDur(w) ? fmtDur(w.end - w.start) : '–';
const fmtClock = sec => {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
};
const e1rm = (w, r) => (w && r) ? w * (1 + r / 30) : 0; // Epley formula
// order of sets for records: any set with weight by its 1RM, above sets without weight by their reps
const setRank = s => e1rm(s.w, s.r) ? 1e6 + e1rm(s.w, s.r) : s.r || 0;
const setTxt = s => s.w != null ? `${fmtNum(s.w)} kg × ${fmtNum(s.r)}` : `${fmtNum(s.r)} reps`;
const setCount = w => w.exercises.reduce((a, ex) => a + ex.sets.length, 0);
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- state ---------- */
function defaults() {
  return {
    version: DATA_VERSION,
    workouts: [],
    templates: [], // { id, name, parts: [body part of each exercise] }
    active: null,
    exercises: Object.entries(DEFAULT_EX).flatMap(([cat, list]) => list.map(name => ({ name, cat }))),
    notes: {}, // exercise name -> permanent note
    settings: { rest: 90, sound: true, autoRest: true }
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    let d = JSON.parse(raw);
    if (d && Array.isArray(d.workouts)) {
      if ((d.version || 1) < DATA_VERSION) {
        try { if (!localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, raw); } catch (e) { /* no room for a backup */ }
      }
      d = migrate(d);
      const base = defaults();
      return { ...base, ...d, settings: { ...base.settings, ...d.settings } };
    }
  } catch (e) { /* corrupted data – start fresh */ }
  return defaults();
}
let S = load();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { toast('Could not save your data!'); }
}

/* ---------- history queries ---------- */
function lastSetsFor(name, excludeId) {
  for (let i = S.workouts.length - 1; i >= 0; i--) {
    const w = S.workouts[i];
    if (w.id === excludeId) continue;
    const ex = w.exercises.find(e => e.name === name);
    if (ex && ex.sets.length) return { sets: ex.sets, date: w.start };
  }
  return null;
}
function bestFor(name, excludeId) {
  let best = null;
  for (const w of S.workouts) {
    if (w.id === excludeId) continue;
    for (const ex of w.exercises) if (ex.name === name)
      for (const s of ex.sets) { const v = setRank(s); if (v && (!best || v > best.v)) best = { v, s }; }
  }
  return best;
}
function recentExerciseNames(limit = 8) {
  const seen = [];
  for (let i = S.workouts.length - 1; i >= 0 && seen.length < limit; i--)
    for (const ex of S.workouts[i].exercises)
      if (!seen.includes(ex.name) && seen.length < limit) seen.push(ex.name);
  return seen;
}
// category of an exercise: chosen by the user (sub), from the exercise table, or the old general one (cat)
const OLD_SUBS = { Abs: 'Core', Erectors: 'Lower back' }; // names used in version 1.7
const catFor = e => OLD_SUBS[e.sub] || e.sub || exerciseCat(e.fig || e.name) || e.cat || 'Other';
function catOf(name) { return catFor(S.exercises.find(e => e.name === name) || { name }); }
// renamed exercises keep their illustration
function figOf(name) { return (S.exercises.find(e => e.name === name) || {}).fig || name; }
const fig = (name, cls) => exFigure(figOf(name), catOf(name), cls);
// labels: W = warm-up, working sets are numbered
function setLabels(sets) { let n = 0; return sets.map(s => s.t === 'warmup' ? 'W' : String(++n)); }

/* ---------- navigation ---------- */
let tab = sessionStorage.getItem('tab') || 'workout';
const TITLES = { workout: 'Dashboard', history: 'History', progress: 'Summary', settings: 'More' };
// a saved workout is edited in History, a new one is logged on the Dashboard
const editing = () => !!(S.active && S.active.editingId);
const activeTab = () => editing() ? 'history' : 'workout';
let histScroll = 0;
const VIEWS = { workout: viewWorkout, history: viewHistory, progress: viewProgress, settings: viewSettings };

function setTab(t) {
  if (t !== tab) calMonth = null; // the calendar opens on the current month
  tab = t;
  sessionStorage.setItem('tab', t);
  render();
  window.scrollTo(0, 0);
}
function render() {
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#title').textContent = S.active && tab === activeTab() ? (editing() ? 'Edit workout' : 'Workout') : TITLES[tab];
  $('#view').innerHTML = VIEWS[tab]();
  initCalendar();
  tick();
}

/* =========================================================
   VIEW: Dashboard / active workout
   ========================================================= */
const ICON_DUMBBELL = '<svg viewBox="0 0 24 24"><path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/></svg>';
const TYPE_ICONS = {
  gym: ICON_DUMBBELL,
  run: '<svg viewBox="0 0 24 24"><circle cx="15.5" cy="4.5" r="1.8"/><path d="M7 9.5l4-2 3.5 2-3 5 3.5 2.5V22M11 14.5l-2 3.5H5M14.5 9.5l2 2.5H20"/></svg>',
  football: '<svg class="ball" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.2" stroke-width="1.9"/><path stroke-width="1.5" d="M12 7.9L15.9 10.7L14.4 15.3L9.6 15.3L8.1 10.7zM12 7.9L12 4.8M8.3 2.5L12 4.8L15.7 2.5M15.9 10.7L18.8 9.8M19.9 5.6L18.8 9.8L22.2 12.5M14.4 15.3L16.2 17.8M20.6 17.6L16.2 17.8L14.6 21.9M9.6 15.3L7.8 17.8M9.4 21.9L7.8 17.8L3.4 17.6M8.1 10.7L5.2 9.8M1.8 12.5L5.2 9.8L4.1 5.6"/></svg>'
};
const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function viewWorkout() { return S.active && !editing() ? viewActive() : viewStart(); }
function viewActive() {
  const w = S.active;

  return `
    ${w.editingId ? `<div class="editing-banner">Editing saved workout from ${esc(fmtDate(w.start))}</div>` : ''}
    <input class="wk-name" data-field="name" value="${esc(w.name)}" placeholder="Workout name" enterkeyhint="done">
    ${exerciseCards(w)}
    <button class="btn ghost big" data-action="add-ex">+ Add exercise</button>
    <h2 class="sec">Note</h2>
    <textarea class="note" data-field="note" placeholder="How it felt, remarks…">${esc(w.note || '')}</textarea>
    <div class="btns">
      <button class="btn danger" data-action="cancel-wk">${w.editingId ? 'Discard changes' : 'Cancel'}</button>
      <button class="btn primary" data-action="finish-wk">${w.editingId ? 'Save changes' : 'Finish workout'}</button>
    </div>`;
}

// exercises with the still empty places of the template between them
function exerciseCards(w) {
  const slots = [...(w.slots || [])];
  const empty = s => `
    <section class="card slot">
      <button class="slot-pick" data-action="slot-pick" data-n="${s.n}"><span class="slot-no">${s.n}</span><span class="grow"><b>${esc(partLabel(s.part))}</b><span class="muted small">Choose exercise</span></span><span class="chev">›</span></button>
      <button class="icon-btn" data-action="slot-skip" data-n="${s.n}" aria-label="Skip">✕</button>
    </section>`;
  const html = w.exercises.map((ex, i) => {
    const before = slots.filter(s => ex.slot && s.n < ex.slot.n);
    slots.splice(0, before.length);
    return before.map(empty).join('') + exCard(ex, i, w);
  }).join('');
  return html + slots.map(empty).join('');
}
// a removed exercise gives its place in the template back
function removeFromWorkout(i) {
  const [ex] = S.active.exercises.splice(i, 1);
  if (ex.slot) S.active.slots = [...(S.active.slots || []), ex.slot].sort((a, b) => a.n - b.n);
}

function viewStart() {
  return `
    ${calendar()}
    <div id="month-map"></div>
    <button class="btn primary big" data-action="start">Start workout</button>
    <h2 class="sec">Templates</h2>
    ${S.templates.map(t => `
      <div class="card tpl">
        <button class="grow" data-action="tpl-start" data-id="${t.id}"><div class="row-title">${esc(t.name)}</div><div class="muted small">${t.parts.map(p => esc(partLabel(p))).join(' · ')}</div></button>
        <button class="icon-btn" data-action="tpl-edit" data-id="${t.id}" aria-label="Edit template">⋯</button>
      </div>`).join('')}
    <button class="btn ghost block" data-action="tpl-new">+ New template</button>`;
}

/* ---------- workout templates ---------- */
const partLabel = p => (GROUPS[p] || []).length ? `${p} (any)` : p;
// does the exercise train the body part: by its category or main muscles
function trains(e, part) {
  const cat = catFor(e), parts = [part, ...(GROUPS[part] || [])];
  if (parts.includes(cat)) return true;
  if (cat === 'Cardio' || part === 'Abductors') return false;
  return musclesFor(e.fig || e.name, cat).main.some(k => parts.includes(MUSCLES[k]));
}
// options of a body part select; any = whole groups can be chosen too
function partOptions(selected, any) {
  const opt = (v, label = v) => `<option value="${v}"${v === selected ? ' selected' : ''}>${label}</option>`;
  return Object.entries(GROUPS).map(([g, subs]) => subs.length
    ? `<optgroup label="${g}">${any ? opt(g, partLabel(g)) : ''}${subs.map(c => opt(c)).join('')}</optgroup>`
    : opt(g)).join('');
}
let tplDraft = null;
function openTemplate(draft) {
  tplDraft = draft;
  const saved = S.templates.find(t => t.id === draft.id);
  openPage(saved ? 'Edit template' : 'New template', `
    <input id="tpl-name" class="search" value="${esc(draft.name)}" placeholder="Template name, e.g. Push" autocomplete="off" enterkeyhint="done">
    <h2 class="sec">Exercises</h2>
    <div id="tpl-parts"></div>
    <button class="btn ghost block" data-action="tpl-add">+ Add exercise</button>
    <button class="btn primary block" data-action="tpl-save">Save template</button>`,
    () => {
      readTemplate();
      const before = saved || { name: '', parts: [''] };
      if ((draft.name !== before.name || draft.parts.join() !== before.parts.join()) && !confirm('Discard changes to this template?')) openTemplate(draft);
    },
    saved ? `<button class="danger" data-action="tpl-del">Delete</button>` : '');
  renderTemplateParts();
}
function readTemplate() {
  tplDraft.name = $('#tpl-name').value.trim();
  tplDraft.parts = $$('#tpl-parts select').map(x => x.value);
}
function renderTemplateParts() {
  const last = tplDraft.parts.length - 1;
  $('#tpl-parts').innerHTML = tplDraft.parts.map((p, i) => `
    <div class="tpl-part">
      <span class="slot-no">${i + 1}</span>
      <select aria-label="Body part of exercise ${i + 1}"><option value="">Body part…</option>${partOptions(p, true)}</select>
      <button class="icon-btn" data-action="tpl-up" data-i="${i}" aria-label="Move up"${i ? '' : ' disabled'}>↑</button>
      <button class="icon-btn" data-action="tpl-down" data-i="${i}" aria-label="Move down"${i < last ? '' : ' disabled'}>↓</button>
      <button class="icon-btn" data-action="tpl-remove" data-i="${i}" aria-label="Remove">✕</button>
    </div>`).join('');
}
function changeTemplate(fn) { readTemplate(); fn(tplDraft.parts); renderTemplateParts(); }
function saveTemplate() {
  readTemplate();
  const t = { ...tplDraft, parts: tplDraft.parts.filter(Boolean) };
  if (!t.name) { toast('Enter a template name'); $('#tpl-name').focus(); return; }
  if (!t.parts.length) { toast('Choose a body part for at least one exercise'); return; }
  const i = S.templates.findIndex(x => x.id === t.id);
  if (i >= 0) S.templates[i] = t; else S.templates.push(t);
  save(); closeSheet(); render(); toast('Template saved');
}

/* ---------- calendar ---------- */
let calMonth = null; // month index (year * 12 + month) the user is looking at, null = current month
const monthIdx = t => { const d = new Date(t); return d.getFullYear() * 12 + d.getMonth(); };
const dayKey = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
function workoutsPerDay() {
  const count = {};
  for (const w of S.workouts) { const k = dayKey(new Date(w.start)); count[k] = (count[k] || 0) + 1; }
  return count;
}
function calRange() {
  const now = monthIdx(Date.now());
  return [Math.min(now - 11, ...S.workouts.map(w => monthIdx(w.start))), Math.max(now, ...S.workouts.map(w => monthIdx(w.start)))];
}
function calendar() {
  const count = workoutsPerDay(), today = dayKey(new Date());
  const [from, to] = calRange();
  const month = m => {
    const y = Math.floor(m / 12), mo = m % 12;
    const lead = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate(); // Monday first
    return `<div class="cal-month">${Array.from({ length: 42 }, (_, i) => {
      const n = i - lead + 1;
      if (n < 1 || n > days) return '<span></span>';
      const k = `${y}-${mo}-${n}`, on = count[k] || 0;
      const cls = `day${on ? ' on' : ''}${on > 1 ? ' multi' : ''}${k === today ? ' today' : ''}`;
      return on
        ? `<button class="${cls}" data-action="cal-day" data-day="${k}" aria-label="${n}, ${on} workout${on > 1 ? 's' : ''}">${n}</button>`
        : `<span class="${cls}">${n}</span>`;
    }).join('')}</div>`;
  };
  return `
    <section class="card cal">
      <div class="cal-head">
        <button class="icon-btn" data-action="cal-prev" aria-label="Previous month">‹</button>
        <b id="cal-title"></b>
        <button class="icon-btn" data-action="cal-next" aria-label="Next month">›</button>
      </div>
      <div class="cal-week">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}</div>
      <div class="cal-strip" id="cal">${Array.from({ length: to - from + 1 }, (_, i) => month(from + i)).join('')}</div>
    </section>`;
}
// workouts of the tapped day, each opens its details
function openDay(key) {
  const list = S.workouts.filter(w => dayKey(new Date(w.start)) === key);
  if (list.length) openSheet(`<h3 class="sheet-title">${esc(fmtDateLong(list[0].start))}</h3><div data-day-list="${key}">${list.map(workoutTile).join('')}</div>`);
}
function calTitle() {
  const [from, to] = calRange(), m = calMonth ?? Math.min(to, monthIdx(Date.now()));
  $('#cal-title').textContent = new Date(Math.floor(m / 12), m % 12, 1).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' });
  $('[data-action="cal-prev"]').disabled = m <= from;
  $('[data-action="cal-next"]').disabled = m >= to;
  const map = $('#month-map');
  if (map.dataset.m === String(m)) return;
  const open = !!$('.mmap.open', map);
  map.dataset.m = m;
  map.innerHTML = periodCard(S.workouts.filter(w => monthIdx(w.start) === m));
  if (open && $('.mmap', map)) toggleMap($('.mmap', map), true);
}
function initCalendar() {
  const el = $('#cal');
  if (!el) return;
  const [from] = calRange();
  el.scrollLeft = ((calMonth ?? monthIdx(Date.now())) - from) * el.clientWidth;
  calTitle();
  el.addEventListener('scroll', () => {
    if (!el.clientWidth) return;
    const m = from + Math.round(el.scrollLeft / el.clientWidth);
    if (m !== calMonth) { calMonth = m; calTitle(); }
  }, { passive: true });
}
function calMove(step) { const el = $('#cal'); el.scrollTo({ left: (Math.round(el.scrollLeft / el.clientWidth) + step) * el.clientWidth, behavior: 'smooth' }); }

// permanent note of an exercise, shown in every workout
const exNote = (name, back) => S.notes[name]
  ? `<button class="ex-note" data-action="ex-note" data-name="${esc(name)}"${back ? ` data-back="${back}"` : ''} aria-label="Edit note">${esc(S.notes[name])}</button>` : '';
function openNote(name, back) {
  openPage('Note', `
    <h3 class="sheet-title">${esc(name)}</h3>
    <textarea class="note" id="ex-note-text" rows="4" data-name="${esc(name)}" placeholder="e.g. seat on 4, narrow grip">${esc(S.notes[name] || '')}</textarea>
    <p class="muted small">Saved as you type and shown every time you do this exercise.</p>
    <button class="btn primary big" data-action="page-back">Done</button>`, back);
  const t = $('#ex-note-text');
  t.focus({ preventScroll: true });
  t.setSelectionRange(t.value.length, t.value.length);
}
function setNote(name, text) {
  if (text.trim()) S.notes[name] = text.trim(); else delete S.notes[name];
  save();
  if ($('#ex-0')) render(); // the workout behind
}
function exCard(ex, i, w) {
  const prev = lastSetsFor(ex.name, w.editingId);
  const prevSets = prev ? prev.sets : [];
  return `
    <section class="card" id="ex-${i}">
      <div class="ex-head">
        <button data-action="ex-info" data-name="${esc(ex.name)}" aria-label="Show exercise">${fig(ex.name)}</button>
        <h3>${esc(ex.name)}</h3>
        <button class="icon-btn" data-action="ex-menu" data-ex="${i}" aria-label="Options">⋯</button>
      </div>
      ${exNote(ex.name)}
      <div class="prev">${prev ? `Last time: ${esc(fmtDate(prev.date))}` : 'First time – good luck!'}</div>
      <div class="sets-head"><span>Set</span><span>kg</span><span>Reps</span><span></span></div>
      ${ex.sets.map((s, j) => setRow(s, i, j, placeholderFor(ex, j, prevSets), setLabels(ex.sets)[j])).join('')}
      <button class="btn small ghost add-set" data-action="add-set" data-ex="${i}">+ Set</button>
    </section>`;
}
function placeholderFor(ex, j, prevSets) {
  const p = prevSets[j] || prevSets[prevSets.length - 1];
  if (p) return p;
  for (let k = j - 1; k >= 0; k--) if (ex.sets[k].r != null || ex.sets[k].w != null) return ex.sets[k];
  return { w: null, r: null };
}
function refreshPlaceholders(i) {
  const ex = S.active.exercises[i];
  const prev = lastSetsFor(ex.name, S.active.editingId);
  $$(`.set[data-ex="${i}"]`).forEach(row => {
    const ph = placeholderFor(ex, +row.dataset.set, prev ? prev.sets : []);
    $('[data-sfield="w"]', row).placeholder = fmtNum(ph.w) || '–';
    $('[data-sfield="r"]', row).placeholder = fmtNum(ph.r) || '–';
  });
}
function setRow(s, i, j, ph, label) {
  return `
    <div class="set ${s.done ? 'done' : ''}" data-ex="${i}" data-set="${j}">
      <button class="set-no ${label === 'W' ? 'warm' : ''}" data-action="set-menu">${label}</button>
      <input inputmode="decimal" data-sfield="w" value="${esc(fmtNum(s.w))}" placeholder="${esc(fmtNum(ph.w) || '–')}" aria-label="Weight">
      <input inputmode="numeric" data-sfield="r" value="${esc(fmtNum(s.r))}" placeholder="${esc(fmtNum(ph.r) || '–')}" aria-label="Reps">
      <button class="check" data-action="toggle-set" aria-label="Set done">${ICON_CHECK}</button>
    </div>`;
}

function newWorkout(name, exercises = []) {
  return { id: uid(), type: 'gym', name, start: Date.now(), end: null, note: '', exercises };
}
function defaultName() {
  return autoName('gym');
}
function startWorkout(tpl) {
  if (S.active) { toast(editing() ? 'Save or discard your changes first' : 'You already have a workout in progress'); setTab(activeTab()); return; }
  S.active = newWorkout(tpl ? tpl.name : defaultName());
  if (tpl) S.active.slots = tpl.parts.map((part, i) => ({ n: i + 1, part }));
  save();
  unlockAudio();
  setTab('workout');
}

function finishWorkout() {
  const w = S.active;
  const clean = clone(w);
  clean.exercises = clean.exercises
    .map(ex => ({ name: ex.name, sets: ex.sets.filter(s => s.r != null && s.r > 0).map(s => ({ w: s.w, r: s.r, ...(s.t ? { t: s.t } : {}) })) }))
    .filter(ex => ex.sets.length);

  if (!clean.exercises.length && !(w.editingId && w.type && w.type !== 'gym')) {
    if (confirm('No sets logged (enter your reps). Discard this workout?')) discardActive();
    return;
  }
  const notDone = w.exercises.reduce((a, ex) => a + ex.sets.filter(s => !s.done && s.r != null).length, 0);
  if (!w.editingId && notDone && !confirm(`${notDone} ${notDone === 1 ? 'set is' : 'sets are'} not ticked off but ${notDone === 1 ? 'has' : 'have'} reps entered and will be saved. Continue?`)) return;

  // records (compared with the history before this workout)
  const records = [];
  for (const ex of clean.exercises) {
    const prevBest = bestFor(ex.name, w.editingId);
    let top = null;
    for (const s of ex.sets) { const v = setRank(s); if (v && (!top || v > top.v)) top = { v, s }; }
    if (top && prevBest && top.v > prevBest.v + 0.01) records.push({ name: ex.name, s: top.s, prev: prevBest.s });
  }

  delete clean.editingId;
  delete clean.slots;
  if (w.editingId) {
    clean.id = w.editingId;
    const idx = S.workouts.findIndex(x => x.id === w.editingId);
    if (idx >= 0) S.workouts[idx] = clean; else S.workouts.push(clean);
  } else {
    clean.end = Date.now();
    S.workouts.push(clean);
  }
  S.workouts.sort((a, b) => a.start - b.start);
  S.active = null;
  stopRest();
  save();
  render();

  if (w.editingId) { window.scrollTo(0, histScroll); toast('Changes saved'); return; }
  openSheet(`
    <div class="center">
      <div style="font-size:48px">💪</div>
      <h3 class="sheet-title">Workout saved!</h3>
    </div>
    ${overview(clean)}
    ${records.length ? `<h2 class="sec">🏆 New records</h2>` + records.map(r => `
      <div class="detail-set"><span>${esc(r.name)}</span><span class="pr">${setTxt(r.s)}</span></div>`).join('') : ''}
    <button class="btn primary block" data-action="close-sheet">Great</button>`);
}

function discardActive() {
  const wasEdit = editing();
  S.active = null;
  stopRest();
  save();
  render();
  if (wasEdit) window.scrollTo(0, histScroll);
}

/* ---------- exercise picker ---------- */
// exercises in expandable categories, with a heading for each subcategory
function groupedList(exercises, item, open) {
  const names = c => exercises.filter(e => catFor(e) === c).map(e => e.name);
  return Object.entries(GROUPS).map(([g, subs]) => {
    const parts = [g, ...subs].map(c => [c, names(c)]).filter(([, list]) => list.length);
    if (!parts.length) return '';
    return groupBox(g, parts.reduce((a, [, list]) => a + list.length, 0),
      parts.map(([c, list]) => (c === g ? '' : `<div class="pk-cat">${c}</div>`) + list.map(item).join('')).join(''), open);
  }).join('');
}
const groupBox = (title, count, html, open) => `
  <details class="pk-group"${open ? ' open' : ''}>
    <summary><span class="grow">${title}</span><span class="muted small">${count}</span><i class="chev"></i></summary>
    ${html}
  </details>`;
let pickSlot = null, pickAll = true; // place of the template being filled, and whether to list every exercise
function openPicker(slot = null) {
  pickSlot = slot;
  pickAll = !slot;
  openPage(slot ? partLabel(slot.part) : 'Add exercise', `
    <input id="pk-q" class="search" type="search" placeholder="Search or type a new name…" autocomplete="off" autocorrect="off" enterkeyhint="search">
    <div id="pk-list"></div>`);
  const q = $('#pk-q');
  q.addEventListener('input', () => { renderPicker(q.value); $('#pk-list').scrollTop = 0; });
  renderPicker('');
}
function renderPicker(q) {
  const n = norm(q);
  const inWk = new Set((S.active?.exercises || []).map(e => e.name));
  const item = name => `<button class="pk-item ${inWk.has(name) ? 'in' : ''}" data-action="pk-add" data-name="${esc(name)}">${fig(name)}<span class="grow">${esc(name)}</span>${inWk.has(name) ? '<span class="small">✓ in workout</span>' : ''}</button>`;
  let html = '', create = ''; // the card for a new exercise goes below the results, so they stay in place
  if (n && !S.exercises.some(e => norm(e.name) === n)) {
    create = `
      <div class="card create">
        <div>New exercise: <b>${esc(q.trim())}</b></div>
        <div class="row" style="margin-top:10px">
          <select id="pk-cat">${partOptions(pickSlot ? GROUPS[pickSlot.part]?.[0] || pickSlot.part : 'Other')}</select>
          <button class="btn primary" data-action="pk-create">Create</button>
        </div>
      </div>`;
  }
  if (!pickAll) { // only the body part of the template, last used first
    const used = recentExerciseNames(Infinity), rank = e => (used.indexOf(e.name) + 1) || Infinity;
    const list = S.exercises.filter(e => trains(e, pickSlot.part) && norm(e.name).includes(n)).sort((a, b) => rank(a) === rank(b) ? 0 : rank(a) - rank(b));
    $('#pk-list').innerHTML = (list.map(e => item(e.name)).join('') || '<p class="muted center">No results</p>') + create
      + '<button class="btn ghost block" data-action="pk-all">Show all exercises</button>';
    return;
  }
  if (!n) {
    const recent = recentExerciseNames();
    if (recent.length) html += groupBox('Recently used', recent.length, recent.map(item).join(''));
  }
  html += groupedList(S.exercises.filter(e => !n || norm(e.name).includes(n)), item, !!n);
  $('#pk-list').innerHTML = (html || '<p class="muted center">No results</p>') + create;
}
function addExercise(name) {
  const prev = lastSetsFor(name, S.active.editingId);
  const ex = { name, sets: (prev ? prev.sets : [{}, {}, {}]).map(s => ({ w: null, r: null, done: false, ...(s.t ? { t: s.t } : {}) })) };
  const list = S.active.exercises;
  let at = list.length;
  if (pickSlot) { // keep the order of the template
    ex.slot = pickSlot;
    S.active.slots = S.active.slots.filter(s => s.n !== pickSlot.n);
    const next = list.findIndex(e => e.slot && e.slot.n > pickSlot.n);
    if (next >= 0) at = next;
  }
  list.splice(at, 0, ex);
  save();
  closeSheet();
  render();
  const el = $('#ex-' + at);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* =========================================================
   VIEW: History
   ========================================================= */
const kmTxt = m => `${(m / 1000).toFixed(2)} km`;
const paceTxt = r => r.dist ? `${fmtClock(Math.round(r.time / r.dist * 1000))} /km` : '–';
// numbers of a run or match read from a watch file
function runCard(r) {
  const cell = (label, v) => v ? `<div><span>${label}</span><b>${v}</b></div>` : '';
  const laps = r.laps || [];
  return `
    <div class="card run-stats">
      ${cell('Distance', r.dist && kmTxt(r.dist))}${cell('Time', fmtClock(r.time))}${cell('Avg pace', r.dist && paceTxt(r))}
      ${cell('Calories', r.kcal && `${r.kcal} kcal`)}${cell('Avg heart rate', r.hr && `${r.hr} bpm`)}${cell('Max heart rate', r.maxHr && `${r.maxHr} bpm`)}
      ${cell('Ascent', r.up != null && `${r.up} m`)}${cell('Cadence', r.cad && `${r.cad} spm`)}
    </div>
    ${laps.length > 1 ? `<div class="card laps">
      <div class="lap lap-head"><span>Lap</span><span>Distance</span><span>Pace</span><span>Heart rate</span></div>
      ${laps.map((l, i) => `<div class="lap"><span>${i + 1}</span><span>${kmTxt(l.dist)}</span><b>${paceTxt(l)}</b><span>${l.hr || '–'}</span></div>`).join('')}
    </div>` : ''}`;
}
function workoutTile(w) {
  return `
    <button class="card row-btn" data-action="hist-open" data-id="${w.id}">
      <span class="type-ico">${TYPE_ICONS[w.type] || TYPE_ICONS.gym}</span>
      <div class="grow">
        <div class="row-title">${esc(titleOf(w))}</div>
        <div class="muted small">${esc(fmtDay(w.start))}${w.run ? `${w.run.dist ? ' · ' + kmTxt(w.run.dist) : ''} · ${fmtClock(w.run.time)}` : hasDur(w) ? ` · ${durTxt(w)}` : ''}</div>
      </div>
      <span class="chev">›</span>
    </button>`;
}
function viewHistory() {
  if (editing()) return viewActive();
  if (!S.workouts.length) return `<div class="empty">No workouts yet.<br>Finish your first workout and it will show up here.</div>`;
  let html = '', lastMonth = '';
  for (let i = S.workouts.length - 1; i >= 0; i--) {
    const w = S.workouts[i];
    const month = new Date(w.start).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' });
    if (month !== lastMonth) { html += `<h2 class="sec">${esc(month)}</h2>`; lastMonth = month; }
    html += workoutTile(w);
  }
  return html;
}
// duration and sets next to a small body; tapping the body opens the full muscle map
function overview(w) {
  return bodyCard(w, { Duration: durTxt(w), ...(w.exercises.length ? { Sets: setCount(w) } : {}) });
}
// the same for all workouts of a month or year, with the sets of each exercise added up
function periodCard(workouts, football) {
  const byName = new Map();
  for (const w of workouts) for (const ex of w.exercises) {
    if (!byName.has(ex.name)) byName.set(ex.name, { name: ex.name, sets: [] });
    byName.get(ex.name).sets.push(...ex.sets);
  }
  const sum = (list, f) => list.reduce((a, w) => a + f(w), 0), of = type => workouts.filter(w => w.type === type);
  return bodyCard({ exercises: [...byName.values()].sort((a, b) => b.sets.length - a.sets.length) }, {
    Workouts: workouts.length,
    Sets: sum(workouts, setCount),
    Running: kmSum(of('run')),
    ...(football ? { Football: kmSum(of('football')) } : {}),
    Time: hoursTxt(sum(workouts, timeOf))
  }, true);
}
// distance (m) and time (s) of a run or match: from the watch file, or from the note of older ones
function activityOf(w) {
  if (w.type === 'gym') return { dist: 0, time: 0 };
  if (w.run) return w.run;
  const km = /([\d.]+) km/.exec(w.note || ''), t = /time ([\d:]+)/.exec(w.note || '');
  return { dist: km ? Math.round(parseFloat(km[1]) * 1000) : 0, time: t ? t[1].split(':').reduce((a, x) => a * 60 + +x, 0) : 0 };
}
const timeOf = w => activityOf(w).time * 1000 || Math.max(0, w.end - w.start);
const kmSum = list => `${(list.reduce((a, w) => a + activityOf(w).dist, 0) / 1000).toFixed(1).replace(/\.0$/, '')} km`;
const hoursTxt = ms => ms >= 36e6 ? `${Math.round(ms / 36e5)} h` : fmtDur(ms);
function bodyCard(w, numbers, always) {
  const stats = `
      <div class="ov-stats${always ? ' list' : ''}">${Object.entries(numbers).map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
  const list = muscleSets(w, catOf, figOf);
  if (!list.length && always) return `<div class="card overview period">${stats}<div class="mm-fig">${bodyFigures(new Map())}</div></div>`;
  if (!list.length) return `<div class="card overview open">${stats}</div>`;
  const worked = w.exercises.map(ex => Object.fromEntries(muscleSets({ exercises: [ex] }, catOf, figOf)));
  const exRow = (ex, i, k) => worked[i][k] ? `
          <button class="mm-ex" data-action="mm-ex" data-i="${i}" data-name="${esc(ex.name)}">${fig(ex.name)}<span class="grow">${esc(ex.name)}</span><span>${worked[i][k]}</span></button>` : '';
  return `
    <div class="card overview mmap${always ? ' period' : ''}">${stats}
      <div class="mm-fig" data-action="mm-open">${bodyFigures(new Map(list.map(([k, v]) => [k, v / list[0][1]])))}</div>
      <button class="mm-toggle" data-action="mm-toggle" aria-label="Muscle map" aria-expanded="false"><i class="chev"></i></button>
      <div class="mm-more">
        <p class="muted small center">Tap a muscle or a row to see its exercises</p>
        <div class="mm-row mm-head"><span>Body parts</span><span>Sets</span></div>
        ${list.map(([k, v]) => `<button class="mm-row" data-muscle="${k}"><span>${MUSCLES[k]}</span><span>${v}</span></button>
        <div class="mm-exs" data-for="${k}" hidden>${w.exercises.map((ex, i) => exRow(ex, i, k)).join('')}</div>`).join('')}
      </div>
    </div>`;
}
function toggleMap(box, open) {
  if (!open && box.dataset.sel) selectMuscle(box, box.dataset.sel); // closing the map also ends the selection
  box.classList.toggle('open', open);
  $('.mm-toggle', box).setAttribute('aria-expanded', open);
}
function selectMuscle(box, k) {
  if (!$(`.mm-row[data-muscle="${k}"]`, box)) return; // not trained in this workout
  const on = box.dataset.sel === k ? '' : k;
  box.dataset.sel = on;
  $$('[data-muscle]', box).forEach(x => {
    x.classList.toggle('sel', x.dataset.muscle === on);
    x.classList.toggle('dim', !!on && x.dataset.muscle !== on);
  });
  $$('.mm-exs', box).forEach(x => {
    x.hidden = x.dataset.for !== on;
    if (!x.hidden) x.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  // the workout's exercises below: mark those that worked this muscle, with the sets they added
  $$('[data-worked]', box.parentElement).forEach(x => {
    const n = on && JSON.parse(x.dataset.worked)[on];
    x.classList.toggle('sel', !!n);
    x.classList.toggle('dim', !!on && !n);
    $('.worked', x).textContent = n ? `${MUSCLES[on]} · ${n}` : '';
  });
}
function openWorkoutDetail(id, onBack) {
  const w = S.workouts.find(x => x.id === id);
  if (!w) return;
  openPage(titleOf(w), `
    ${w.name && w.name !== titleOf(w) ? `<div>${esc(w.name)}</div>` : ''}
    <div class="muted small" style="margin-bottom:14px">${esc(fmtDateLong(w.start))}, ${fmtTime(w.start)}${hasDur(w) ? '–' + fmtTime(w.end) : ''}</div>
    ${w.run ? runCard(w.run) : overview(w)}
    ${w.exercises.map(ex => `
      <div class="card detail-ex" data-worked="${esc(JSON.stringify(Object.fromEntries(muscleSets({ exercises: [ex] }, catOf, figOf))))}">
        <div class="ex-head">${fig(ex.name)}<h4>${esc(ex.name)}</h4><span class="worked"></span></div>
        ${setLabels(ex.sets).map((l, j) => `<div class="detail-set"><span class="badge ${l === 'W' ? 'warm' : ''}">${l}</span><span>${setTxt(ex.sets[j])}</span></div>`).join('')}
      </div>`).join('')}
    ${w.note ? `<div class="card"><div class="muted small">Note</div>${esc(w.note).replace(/\n/g, '<br>')}</div>` : ''}
  `, onBack, `
    <button data-action="hist-edit" data-id="${w.id}">Edit</button>
    <button class="danger" data-action="hist-del" data-id="${w.id}">Delete</button>`);
}

/* =========================================================
   VIEW: Summary
   ========================================================= */
function exerciseSessions(name) {
  const out = [];
  for (const w of S.workouts) {
    const ex = w.exercises.find(e => e.name === name);
    if (!ex) continue;
    let best = null, maxW = 0, maxR = 0, vol = 0, reps = 0;
    for (const s of ex.sets) {
      const v = setRank(s);
      if (v && (!best || v > best.v)) best = { v, s };
      maxW = Math.max(maxW, s.w || 0);
      maxR = Math.max(maxR, s.r || 0);
      vol += (s.w || 0) * (s.r || 0);
      reps += s.r || 0;
    }
    out.push({ t: w.start, sets: ex.sets, best, e1rm: best ? e1rm(best.s.w, best.s.r) : 0, maxW, maxR, vol, reps });
  }
  return out;
}
// one year as a strip of days: columns are weeks (Monday on top), months are pushed apart by a small gap
function yearStrip(year, count) {
  const step = 6.2, cell = 5.2, gap = 4, top = 14;
  const lead = (new Date(year, 0, 1).getDay() + 6) % 7;
  let cells = '', labels = '', n = lead;
  for (let m = 0; m < 12; m++) {
    const days = new Date(year, m + 1, 0).getDate(), shift = m * gap;
    labels += `<text x="${(Math.ceil(n / 7) * step + shift).toFixed(1)}" y="8">${new Date(year, m, 1).toLocaleDateString('en-US', { month: 'short' })}</text>`;
    for (let d = 1; d <= days; d++, n++) {
      const c = count[`${year}-${m}-${d}`] || 0;
      cells += `<rect x="${(Math.floor(n / 7) * step + shift).toFixed(1)}" y="${(top + (n % 7) * step).toFixed(1)}" width="${cell}" height="${cell}" rx="1.3"${c ? ` class="${c > 1 ? 'multi' : 'on'}"` : ''}/>`;
    }
  }
  const width = Math.ceil(n / 7) * step + 11 * gap - (step - cell);
  return `<svg class="year-strip" viewBox="0 0 ${width.toFixed(1)} ${(top + 7 * step - (step - cell)).toFixed(1)}" role="img" aria-label="Workout days in ${year}">${labels}${cells}</svg>`;
}
// only the current year is shown; tapping it opens / closes the earlier ones
let yearsOpen = false;
function yearStrips() {
  const count = workoutsPerDay(), now = new Date().getFullYear(), total = { [now]: 0 };
  for (const w of S.workouts) { const y = new Date(w.start).getFullYear(); total[y] = (total[y] || 0) + 1; }
  const block = (y, chev = '') => `
    <div class="year-head"><h2>${y}${chev}</h2><span>${total[y]} ${ICON_DUMBBELL}</span></div>
    <div class="card year">${yearStrip(+y, count)}</div>`;
  const map = y => periodCard(S.workouts.filter(w => new Date(w.start).getFullYear() === +y), true);
  const others = Object.keys(total).filter(y => +y !== now).sort((a, b) => b - a);
  if (!others.length) return block(now) + map(now);
  return `<button class="year-btn" data-action="years" aria-expanded="${yearsOpen}">${block(now, '<i class="chev"></i>')}</button>
    ${map(now)}
    <div id="years-more"${yearsOpen ? '' : ' hidden'}>${others.map(y => block(y) + map(y)).join('')}</div>`;
}
// exercises done so far, in categories; a search opens the matching ones
function progressList(q = '') {
  const names = {}, n = norm(q);
  for (const w of S.workouts) for (const ex of w.exercises) {
    names[ex.name] = names[ex.name] || { n: 0, last: 0 };
    names[ex.name].n++;
    names[ex.name].last = Math.max(names[ex.name].last, w.start);
  }
  const item = name => {
    const best = bestFor(name), info = names[name];
    return `
      <button class="card row-btn" data-action="prog-open" data-name="${esc(name)}">
        ${fig(name)}
        <div class="grow">
          <div class="row-title">${esc(name)}</div>
          <div class="muted small">${info.n} ${info.n === 1 ? 'session' : 'sessions'} · last ${esc(fmtDate(info.last))}</div>
        </div>
        ${best ? `<div class="center"><div class="vol">${setTxt(best.s)}</div><div class="muted small">record</div></div>` : ''}
        <span class="chev">›</span>
      </button>`;
  };
  const list = Object.keys(names).filter(name => norm(name).includes(n)).sort((a, b) => names[b].last - names[a].last);
  if (!list.length) return '<p class="muted center">No results</p>';
  const recent = list.slice(0, 8);
  return (n ? '' : groupBox('Recently used', recent.length, recent.map(item).join('')))
    + groupedList(list.map(name => S.exercises.find(e => e.name === name) || { name }), item, !!n);
}
// this year's runs and matches
function sportCards() {
  const now = new Date(), year = S.workouts.filter(w => new Date(w.start).getFullYear() === now.getFullYear());
  const runs = year.filter(w => w.type === 'run'), games = year.filter(w => w.type === 'football');
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7).getTime();
  const card = (title, cells, more = '') => `
    <h2 class="sec">${title}</h2>
    <div class="card sport"><div class="sport-stats">${cells.map(([label, v]) => `<div><span>${label}</span><b>${v}</b></div>`).join('')}</div>${more}</div>`;
  const paced = runs.map(w => ({ t: w.start, ...activityOf(w) })).filter(r => r.dist && r.time);
  const played = games.reduce((a, w) => a + timeOf(w), 0);
  let html = '';
  if (runs.length) html += card('Running', [
    ['This week', kmSum(S.workouts.filter(w => w.type === 'run' && w.start >= monday))],
    ['This month', kmSum(runs.filter(w => monthIdx(w.start) === monthIdx(now)))],
    [`In ${now.getFullYear()}`, kmSum(runs)]
  ], paced.length > 1 ? `<div class="muted small sport-label">Average pace (min/km), faster is higher</div>
    ${lineChart(paced.map(r => ({ t: r.t, v: -r.time / r.dist * 1000 })), v => fmtClock(Math.round(-v)))}` : '');
  if (games.length) html += card('Football', [['Matches', games.length], ['Distance', kmSum(games)], ['Time', hoursTxt(played)]]);
  return html;
}
function viewProgress() {
  if (!S.workouts.length) return `<div class="empty">Your year overview and progress in each exercise will appear here after your first saved workout.</div>`;
  return yearStrips() + sportCards() + (S.workouts.some(w => w.exercises.length) ? `<h2 class="sec">Exercises</h2>
    <input id="prog-q" class="search" type="search" placeholder="Search exercises…" autocomplete="off" autocorrect="off" enterkeyhint="search">
    <div id="prog-list">${progressList()}</div>` : '');
}

function exInfo(name) {
  const m = musclesFor(figOf(name), catOf(name)), names = l => l.map(k => MUSCLES[k]).join(', ');
  return `<div class="card ex-info">${fig(name, 'big')}<div>
    ${m.main.length ? `<div class="muted small">Main muscles</div><b class="accent">${names(m.main)}</b>` : ''}
    ${m.other.length ? `<div class="muted small" style="margin-top:8px">Also works</div><b>${names(m.other)}</b>` : ''}
  </div></div>`;
}
let progMetric = 'vol';
let progName = '';
// exercises done only with body weight are measured in reps
const metricsFor = sessions => sessions.some(s => s.maxW)
  ? { vol: 'Volume', reps: 'Reps', maxW: 'Max kg', e1rm: '1RM' }
  : { reps: 'Total reps', maxR: 'Best set' };
function openProgress(name, manage) {
  progName = name;
  const sessions = exerciseSessions(name);
  const best = bestFor(name);
  const maxW = Math.max(0, ...sessions.map(s => s.maxW));
  openSheet(`
    <h3 class="sheet-title">${esc(name)}</h3>
    ${exInfo(name)}
    ${exNote(name, manage ? 'manage' : 'progress') || `<button class="btn small ghost add-note" data-action="ex-note" data-name="${esc(name)}" data-back="${manage ? 'manage' : 'progress'}">+ Note</button>`}
    ${sessions.length ? `<div class="stats">
      ${maxW ? `<div class="stat"><b>${best ? fmtNum(Math.round(e1rm(best.s.w, best.s.r) * 10) / 10) : '–'}</b><span>est. 1RM (kg)</span></div>
      <div class="stat"><b>${fmtNum(maxW)}</b><span>max weight (kg)</span></div>`
      : `<div class="stat"><b>${best ? fmtNum(best.s.r) : '–'}</b><span>best set (reps)</span></div>
      <div class="stat"><b>${fmtNum(sessions.reduce((a, s) => a + s.reps, 0))}</b><span>total reps</span></div>`}
      <div class="stat"><b>${sessions.length}</b><span>sessions</span></div>
    </div>
    <div class="seg" id="prog-seg">
      ${Object.entries(metricsFor(sessions)).map(([m, label]) => `<button data-action="prog-metric" data-m="${m}">${label}</button>`).join('')}
    </div>
    <div class="card" id="prog-chart"></div>
    <h2 class="sec">History</h2>` : '<div class="empty">No sessions with this exercise yet.</div>'}
    ${sessions.slice().reverse().map(s => `
      <div class="card detail-ex row">
        <div class="grow"><b>${esc(fmtDate(s.t))}</b>
        <div class="muted small" style="margin-top:4px">${s.sets.map(setTxt).join(' · ')}</div></div>
        ${best && s.best && s.best.s === best.s ? '<span class="pr">🏆 RECORD</span>' : ''}
      </div>`).join('')}
    ${manage ? `<h2 class="sec">Options</h2>
    <button class="btn block" data-action="ex-rename">Rename</button>
    <button class="btn block" data-action="ex-cat">Change category (${esc(catOf(name))})</button>
    <button class="btn block danger" data-action="ex-remove">Remove from list</button>` : ''}`);
  drawChart();
}
function drawChart() {
  const sessions = exerciseSessions(progName), metrics = metricsFor(sessions);
  const metric = metrics[progMetric] ? progMetric : Object.keys(metrics)[0];
  $$('#prog-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === metric));
  const pts = sessions.map(s => ({ t: s.t, v: s[metric] }));
  const box = $('#prog-chart');
  if (!box) return;
  if (pts.length < 2) { box.innerHTML = '<p class="muted center small">The chart appears after at least 2 sessions.</p>'; return; }
  box.innerHTML = lineChart(pts, v => metric === 'vol' && v >= 1000 ? fmtNum(Math.round(v / 100) / 10) + 't' : fmtNum(Math.round(v)));
}
function lineChart(pts, label) {
  const W = 320, H = 170, P = { l: 36, r: 10, t: 12, b: 24 };
  const vals = pts.map(p => p.v);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.1; min -= pad; max += pad;
  const x = i => P.l + (W - P.l - P.r) * (i / (pts.length - 1));
  const y = v => P.t + (H - P.t - P.b) * (1 - (v - min) / (max - min));
  const line = pts.map((p, i) => `${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = `${x(0)},${H - P.b} ${line} ${x(pts.length - 1)},${H - P.b}`;
  const ticks = [min + pad, (min + max) / 2, max - pad];
  const d0 = new Date(pts[0].t).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
  const d1 = new Date(pts[pts.length - 1].t).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
  return `
    <svg class="chart" viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffcc00" stop-opacity=".35"/><stop offset="1" stop-color="#ffcc00" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="#2b2b2b"/><text x="${P.l - 6}" y="${y(v) + 4}" fill="#9a9a9a" font-size="10" text-anchor="end">${label(v)}</text>`).join('')}
      <polygon points="${area}" fill="url(#g)"/>
      <polyline points="${line}" fill="none" stroke="#ffcc00" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${pts.length <= 40 ? pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="#000000" stroke="#ffcc00" stroke-width="2"/>`).join('') : ''}
      <text x="${P.l}" y="${H - 6}" fill="#9a9a9a" font-size="10">${esc(d0)}</text>
      <text x="${W - P.r}" y="${H - 6}" fill="#9a9a9a" font-size="10" text-anchor="end">${esc(d1)}</text>
    </svg>`;
}

/* =========================================================
   VIEW: More (settings)
   ========================================================= */
function viewSettings() {
  const custom = S.exercises.length;
  return `
    <h2 class="sec">Exercises</h2>
    <div class="card">
      <button class="row-btn set-row" data-action="manage-ex">
        <span class="grow">Exercise list</span><span class="muted">${custom}</span><span class="chev">›</span>
      </button>
    </div>

    <h2 class="sec">Backup</h2>
    <div class="card">
      <button class="btn block primary" data-action="export">Export data (JSON)</button>
      <button class="btn block" data-action="import">Import from file</button>
      <input type="file" id="import-file" multiple hidden>
    </div>

    <h2 class="sec">Data</h2>
    <div class="card">
      <div class="set-row"><span>Saved workouts</span><b>${S.workouts.length}</b></div>
      <button class="btn block danger" data-action="reset">Delete all data</button>
    </div>
    <p class="muted small center">HandyGym · version 1.11</p>`;
}

function openManageExercises() {
  openSheet(`
    <h3 class="sheet-title">Exercise list</h3>
    <p class="muted small" style="margin-top:0">Tap an exercise to see its history. Add new ones during a workout with “Add exercise”.</p>
    ${groupedList(S.exercises, name => `<button class="pk-item" data-action="ex-edit" data-name="${esc(name)}">${fig(name)}<span class="grow">${esc(name)}</span><span class="chev">›</span></button>`)}`);
}
function renameExercise(name) {
  const nn = (prompt('New exercise name:', name) || '').trim();
  if (!nn || nn === name) return;
  if (S.exercises.some(e => e.name === nn)) { toast('That exercise already exists'); return; }
  const entry = S.exercises.find(e => e.name === name);
  entry.fig = entry.fig || name;
  entry.name = nn;
  if (S.notes[name]) { S.notes[nn] = S.notes[name]; delete S.notes[name]; }
  for (const w of S.workouts) for (const ex of w.exercises) if (ex.name === name) ex.name = nn;
  if (S.active) for (const ex of S.active.exercises) if (ex.name === name) ex.name = nn;
  save(); render(); openProgress(nn, true); toast('Renamed');
}
function changeCategory(name) {
  actionSheet('Category: ' + name, Object.entries(GROUPS).flatMap(([g, subs]) => subs.length ? subs.map(c => [c, `${g} · ${c}`]) : [[g, g]]).map(([c, label]) => ({ label, fn: () => {
    S.exercises.find(e => e.name === name).sub = c; save(); openProgress(name, true); toast('Category changed');
  } })));
}
function removeExercise(name) {
  if (!confirm(`Remove “${name}” from the list? Your workout history will be kept.`)) return;
  S.exercises = S.exercises.filter(e => e.name !== name);
  save(); render(); openManageExercises();
}

/* ---------- FIT files from a sports watch ---------- */
// reads only the summary and the laps; the GPS track is not kept
function parseFit(buf) {
  const d = new DataView(buf), text = String.fromCharCode(...new Uint8Array(buf, 8, 4));
  if (text !== '.FIT') throw new Error('format');
  const defs = {}, sessions = [], laps = [];
  let p = d.getUint8(0);
  const end = Math.min(buf.byteLength, p + d.getUint32(4, true));
  while (p < end) {
    const h = d.getUint8(p++), compressed = h & 0x80, id = compressed ? (h >> 5) & 3 : h & 15;
    if (!compressed && h & 0x40) { // definition of a message
      const le = !d.getUint8(p + 1), msg = d.getUint16(p + 2, le), n = d.getUint8(p + 4), fields = [];
      p += 5;
      for (let i = 0; i < n; i++, p += 3) fields.push([d.getUint8(p), d.getUint8(p + 1)]);
      let extra = 0;
      if (h & 0x20) { const m = d.getUint8(p++); for (let i = 0; i < m; i++, p += 3) extra += d.getUint8(p + 1); }
      defs[id] = { le, msg, fields, extra };
      continue;
    }
    const def = defs[id];
    if (!def) throw new Error('format');
    const out = def.msg === 18 ? sessions : def.msg === 19 ? laps : null, r = {};
    for (const [num, size] of def.fields) {
      if (out) {
        const v = size === 1 ? d.getUint8(p) : size === 2 ? d.getUint16(p, def.le) : size === 4 ? d.getUint32(p, def.le) : null;
        if (v != null && v !== [0, 0xff, 0xffff, 0, 0xffffffff][size]) r[num] = v;
      }
      p += size;
    }
    p += def.extra;
    if (out) out.push(r);
  }
  const s = sessions[0];
  if (!s || !s[2]) throw new Error('format');
  const type = { 1: 'run', 7: 'football' }[s[5]];
  if (!type) throw new Error('sport');
  const part = r => ({ dist: Math.round((r[9] || 0) / 100), time: Math.round((r[8] ?? r[7] ?? 0) / 1000) });
  const start = (s[2] + 631065600) * 1000; // FIT counts seconds from 31 December 1989
  const run = { ...part(s), kcal: s[11], hr: s[16], maxHr: s[17], up: s[22], cad: type === 'run' && s[18] ? s[18] * 2 : undefined,
    laps: laps.map(l => ({ ...part(l), hr: l[15] })) };
  return { id: uid(), type, name: autoName(type), start, end: start + Math.round(s[7] ?? s[8] ?? 0), note: '', exercises: [], run };
}
// adds everything from the chosen files: .fit workouts, single workouts (.json) and whole backups (.json)
async function importFiles(files) {
  let added = 0, known = 0;
  const failed = [];
  const isKnown = w => S.workouts.some(x => x.id === w.id || (x.type === w.type && Math.abs(x.start - w.start) < 60000));
  for (const f of files) {
    try {
      if (/\.fit$/i.test(f.name) || await f.slice(8, 12).text() === '.FIT') {
        const w = JSON.parse(JSON.stringify(parseFit(await f.arrayBuffer()))); // drops the empty fields
        if (isKnown(w)) { known++; continue; }
        const same = S.workouts.some(x => x.type === w.type && dayKey(new Date(x.start)) === dayKey(new Date(w.start)));
        if (same && !confirm(`You already have a ${titleOf(w).toLowerCase()} on ${fmtDay(w.start)}. Add this one (${fmtTime(w.start)}, ${kmTxt(w.run.dist)}) as well?`)) { known++; continue; }
        S.workouts.push(w);
        added++;
        continue;
      }
      const d = readJson(await f.text());
      if (!S.workouts.length && d.full) { // nothing here yet: restore the whole backup
        const base = defaults();
        S = {
          ...base,
          active: S.active || d.active || null,
          exercises: Array.isArray(d.exercises) && d.exercises.length ? d.exercises : S.exercises,
          templates: S.templates,
          notes: S.notes,
          settings: { ...base.settings, ...d.settings }
        };
      }
      for (const w of d.workouts) {
        if (isKnown(w)) { known++; continue; }
        S.workouts.push(w);
        added++;
        for (const ex of w.exercises) if (!S.exercises.some(e => e.name === ex.name))
          S.exercises.push((d.exercises || []).find(e => e.name === ex.name) || { name: ex.name, cat: 'Other' });
      }
      for (const t of Array.isArray(d.templates) ? d.templates : []) if (!S.templates.some(x => x.id === t.id)) S.templates.push(t);
      for (const [name, text] of Object.entries(d.notes || {})) if (typeof text === 'string' && text && !S.notes[name]) S.notes[name] = text;
    } catch (e) { failed.push(`${f.name}: ${e.message === 'sport' ? 'not a run or football' : 'not a workout (.fit, .json) or a backup (.json)'}`); }
  }
  S.workouts.sort((a, b) => a.start - b.start);
  save(); render();
  toast([added ? `${added} added to History` : '', known ? `${known} skipped, already there` : ''].filter(Boolean).join(' · ') || 'Nothing added');
  if (failed.length) alert('Could not import:\n' + failed.join('\n'));
}
// a backup, one workout or a list of workouts
function readJson(text) {
  let d = JSON.parse(text);
  const full = !!d && Array.isArray(d.workouts);
  if (!full) d = { version: DATA_VERSION, workouts: Array.isArray(d) ? d : [d] };
  if (!d.workouts.every(w => w && Number.isFinite(w.start) && Array.isArray(w.exercises || []))) throw new Error('format');
  for (const w of d.workouts) {
    w.exercises = (w.exercises || []).filter(ex => ex && ex.name && Array.isArray(ex.sets));
    w.name = w.name || autoName(w.type);
  }
  d = migrate(d);
  for (const w of d.workouts) {
    if (!/^[\w-]+$/.test(w.id || '')) w.id = uid();
    if (!TYPES[w.type]) w.type = 'gym';
    w.end = w.end || w.start;
    w.note = w.note || '';
  }
  return { ...d, full };
}

async function exportData() {
  const data = JSON.stringify({ app: 'handygym', exported: new Date().toISOString(), ...S }, null, 2);
  const fname = `handygym-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([data], fname, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'HandyGym – backup' });
      return;
    }
  } catch (e) {
    if (e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
/* =========================================================
   Sheet / toast
   ========================================================= */
let sheetItems = [];
// full screen page with a back button on top; onBack runs after leaving it that way, menu = buttons under the three dots
let pageBack = null;
function openPage(title, html, onBack = null, menu = '') {
  $('#sheet').classList.remove('open'); // so it slides in also when it replaces a sheet
  openSheet(`
    <div class="page-head">
      <button class="page-back" data-action="page-back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button>
      <h3>${esc(title)}</h3>
      ${menu ? `<button class="page-more" data-action="page-menu" aria-label="Options" aria-expanded="false"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
      <div class="page-menu" hidden>${menu}</div>` : ''}
    </div>${html}`, true);
  pageBack = onBack;
}
function togglePageMenu(open) {
  const menu = $('.page-menu');
  if (!menu) return;
  menu.hidden = !open;
  $('.page-more').setAttribute('aria-expanded', open);
}
function openSheet(html, page = false) {
  const root = $('#sheet');
  root.classList.toggle('page', page);
  root.innerHTML = `<div class="sheet-bg" data-action="close-sheet"></div><div class="sheet-panel"><div class="grab"></div>${html}</div>`;
  root.offsetHeight; // reflow so the animation runs
  root.classList.add('open');
  animateFigures(root);
  document.body.classList.add('noscroll');
}
function closeSheet() {
  const root = $('#sheet');
  root.classList.remove('open');
  document.body.classList.remove('noscroll');
  setTimeout(() => { if (!root.classList.contains('open')) root.innerHTML = ''; }, 260);
}
function actionSheet(title, items) {
  sheetItems = items;
  openSheet(`
    <h3 class="sheet-title">${esc(title)}</h3>
    ${items.map((it, i) => `<button class="btn block ${it.danger ? 'danger' : ''}" data-action="sheet-item" data-i="${i}">${esc(it.label)}</button>`).join('')}
    <button class="btn block ghost" data-action="close-sheet">Cancel</button>`);
}
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2200);
}

/* =========================================================
   Rest timer + sound
   ========================================================= */
let rest = null; // { end, total, firedAt }
let actx = null;
function unlockAudio() {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { /* no audio */ }
}
function beep() {
  if (!S.settings.sound || !actx) return;
  [0, 0.28, 0.56].forEach((d, i) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = i === 2 ? 1320 : 880;
    o.connect(g); g.connect(actx.destination);
    const t = actx.currentTime + d;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.start(t); o.stop(t + 0.24);
  });
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
function startRest(sec) {
  if (!sec) return;
  rest = { end: Date.now() + sec * 1000, total: sec, firedAt: 0 };
  sessionStorage.setItem('rest', JSON.stringify(rest));
  tick();
}
function stopRest() {
  rest = null;
  sessionStorage.removeItem('rest');
  $('#rest').classList.add('hidden');
}
try { rest = JSON.parse(sessionStorage.getItem('rest')); } catch (e) { rest = null; }

function tick() {
  // workout duration
  const el = $('#elapsed');
  el.textContent = (S.active && !S.active.editingId && tab === 'workout') ? fmtClock((Date.now() - S.active.start) / 1000) : '';

  // rest
  const bar = $('#rest');
  if (!rest) { bar.classList.add('hidden'); return; }
  const left = (rest.end - Date.now()) / 1000;
  bar.classList.remove('hidden');
  if (left > 0) {
    bar.classList.remove('over');
    $('.rest-label', bar).textContent = 'Rest';
    $('.rest-time', bar).textContent = fmtClock(Math.ceil(left));
    $('.rest-fill', bar).style.width = (100 * (1 - left / rest.total)) + '%';
  } else {
    if (!rest.firedAt) {
      rest.firedAt = Date.now();
      // beep only if the rest ended live (not after returning from background)
      if (-left < 3) beep();
    }
    bar.classList.add('over');
    $('.rest-label', bar).textContent = 'Rest over';
    $('.rest-time', bar).textContent = 'Let’s go!';
    $('.rest-fill', bar).style.width = '100%';
    if (Date.now() - rest.firedAt > 6000) stopRest();
  }
}
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

/* =========================================================
   Actions
   ========================================================= */
function setCtx(el) {
  const row = el.closest('.set');
  const i = +row.dataset.ex, j = +row.dataset.set;
  return { row, i, j, ex: S.active.exercises[i], s: S.active.exercises[i].sets[j] };
}

const ACTIONS = {
  'close-sheet': () => closeSheet(),
  'page-menu': () => togglePageMenu($('.page-menu').hidden),
  'page-back': () => { closeSheet(); if (pageBack) pageBack(); },
  'sheet-item': el => { const it = sheetItems[+el.dataset.i]; closeSheet(); if (it) setTimeout(it.fn, 10); },

  'cal-prev': () => calMove(-1),
  'cal-next': () => calMove(1),
  'cal-day': el => openDay(el.dataset.day),

  start: () => startWorkout(),

  'tpl-new': () => openTemplate({ id: uid(), name: '', parts: [''] }),
  'tpl-edit': el => openTemplate(clone(S.templates.find(t => t.id === el.dataset.id))),
  'tpl-start': el => startWorkout(S.templates.find(t => t.id === el.dataset.id)),
  'tpl-add': () => changeTemplate(p => p.push('')),
  'tpl-remove': el => changeTemplate(p => p.splice(+el.dataset.i, 1)),
  'tpl-up': el => changeTemplate(p => p.splice(+el.dataset.i - 1, 0, ...p.splice(+el.dataset.i, 1))),
  'tpl-down': el => changeTemplate(p => p.splice(+el.dataset.i + 1, 0, ...p.splice(+el.dataset.i, 1))),
  'tpl-save': () => saveTemplate(),
  'tpl-del': () => {
    if (!confirm('Delete this template? Your workouts will be kept.')) return;
    S.templates = S.templates.filter(t => t.id !== tplDraft.id);
    save(); closeSheet(); render(); toast('Template deleted');
  },
  'slot-pick': el => openPicker(S.active.slots.find(s => s.n === +el.dataset.n)),
  'slot-skip': el => { S.active.slots = S.active.slots.filter(s => s.n !== +el.dataset.n); save(); render(); },

  'add-ex': () => openPicker(),
  'pk-all': () => { pickAll = true; renderPicker($('#pk-q').value); },
  'pk-add': el => addExercise(el.dataset.name),
  'pk-create': () => {
    const name = $('#pk-q').value.trim().replace(/\s+/g, ' ');
    if (!name) return;
    if (!S.exercises.some(e => e.name === name)) S.exercises.push({ name, cat: 'Other', sub: $('#pk-cat').value });
    addExercise(name);
  },

  'add-set': el => {
    const ex = S.active.exercises[+el.dataset.ex];
    const last = ex.sets[ex.sets.length - 1];
    ex.sets.push({ w: last ? last.w : null, r: last ? last.r : null, done: false });
    save(); render();
  },

  'toggle-set': el => {
    unlockAudio();
    const { row, ex, s, j } = setCtx(el);
    if (!s.done) {
      const prev = lastSetsFor(ex.name, S.active.editingId);
      const ph = placeholderFor(ex, j, prev ? prev.sets : []);
      if (s.w == null && ph.w != null) s.w = ph.w;
      if (s.r == null && ph.r != null) s.r = ph.r;
      if (s.r == null) {
        row.classList.remove('shake'); row.offsetWidth; row.classList.add('shake');
        $('[data-sfield="r"]', row).focus();
        toast('Enter the number of reps');
        return;
      }
      s.done = true;
      if (S.settings.autoRest && !S.active.editingId) startRest(S.settings.rest);
    } else {
      s.done = false;
    }
    save();
    row.classList.toggle('done', s.done);
    $('[data-sfield="w"]', row).value = fmtNum(s.w);
    $('[data-sfield="r"]', row).value = fmtNum(s.r);
    refreshPlaceholders(+row.dataset.ex);
    if (document.activeElement && row.contains(document.activeElement)) document.activeElement.blur();
  },

  'set-menu': el => {
    const { i, j, ex } = setCtx(el);
    const s = ex.sets[j], warm = s.t === 'warmup';
    actionSheet(`${ex.name} – ${warm ? 'warm-up' : 'set ' + setLabels(ex.sets)[j]}`, [
      { label: warm ? 'Mark as working set' : 'Mark as warm-up', fn: () => { if (warm) delete s.t; else s.t = 'warmup'; save(); render(); } },
      { label: 'Duplicate set', fn: () => { ex.sets.splice(j + 1, 0, { ...ex.sets[j], done: false }); save(); render(); } },
      { label: 'Delete set', danger: true, fn: () => { ex.sets.splice(j, 1); if (!ex.sets.length) removeFromWorkout(i); save(); render(); } }
    ]);
  },

  'ex-info': el => openSheet(`<h3 class="sheet-title">${esc(el.dataset.name)}</h3>${exInfo(el.dataset.name)}<button class="btn block" data-action="close-sheet">Close</button>`),

  'ex-note': el => {
    const { name, back } = el.dataset;
    openNote(name, back ? () => openProgress(name, back === 'manage') : null);
  },

  'ex-menu': el => {
    const i = +el.dataset.ex;
    const list = S.active.exercises;
    const ex = list[i];
    const items = [];
    if (i > 0) items.push({ label: 'Move up', fn: () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; save(); render(); } });
    if (i < list.length - 1) items.push({ label: 'Move down', fn: () => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; save(); render(); } });
    items.push({ label: S.notes[ex.name] ? 'Edit note' : 'Add note', fn: () => openNote(ex.name) });
    items.push({ label: 'Show progress', fn: () => openProgress(ex.name) });
    items.push({ label: 'Remove exercise', danger: true, fn: () => {
      if (ex.sets.some(s => s.done) && !confirm(`Remove “${ex.name}” and its logged sets?`)) return;
      removeFromWorkout(i); save(); render();
    } });
    actionSheet(ex.name, items);
  },

  'finish-wk': () => finishWorkout(),
  'cancel-wk': () => {
    const msg = S.active.editingId ? 'Discard changes to this workout?' : 'Cancel workout? The sets you entered will be deleted.';
    if (confirm(msg)) discardActive();
  },

  'rest-minus': () => { if (rest) { rest.end -= 15000; rest.total = Math.max(1, rest.total - 15); tick(); } },
  'rest-plus': () => { if (rest) { if (rest.firedAt) { rest.end = Date.now() + 15000; rest.firedAt = 0; rest.total = 15; } else { rest.end += 15000; rest.total += 15; } tick(); } },
  'rest-skip': () => stopRest(),

  'hist-open': el => {
    const day = el.closest('[data-day-list]'); // opened from the calendar: back returns to that day
    openWorkoutDetail(el.dataset.id, day && (() => openDay(day.dataset.dayList)));
  },
  'hist-del': el => {
    if (!confirm('Permanently delete this workout?')) return;
    S.workouts = S.workouts.filter(w => w.id !== el.dataset.id);
    save(); closeSheet(); render(); toast('Workout deleted');
  },
  'hist-edit': el => {
    if (S.active) { alert('Finish or cancel your current workout first.'); return; }
    histScroll = window.scrollY;
    const w = clone(S.workouts.find(x => x.id === el.dataset.id));
    w.editingId = w.id;
    w.id = uid();
    w.exercises.forEach(ex => ex.sets.forEach(s => s.done = true));
    S.active = w;
    save(); closeSheet(); setTab('history');
  },

  'mm-open': el => toggleMap(el.closest('.mmap'), true),
  'mm-toggle': el => { const box = el.closest('.mmap'); toggleMap(box, !box.classList.contains('open')); },
  'mm-ex': el => {
    const card = $$('#sheet [data-worked]')[el.dataset.i];
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' }); else openProgress(el.dataset.name);
  },
  years: el => {
    yearsOpen = !yearsOpen;
    el.setAttribute('aria-expanded', yearsOpen);
    $('#years-more').hidden = !yearsOpen;
  },
  'prog-open': el => openProgress(el.dataset.name),
  'prog-metric': el => { progMetric = el.dataset.m; drawChart(); },

  'manage-ex': () => openManageExercises(),
  'ex-edit': el => openProgress(el.dataset.name, true),
  'ex-rename': () => renameExercise(progName),
  'ex-cat': () => changeCategory(progName),
  'ex-remove': () => removeExercise(progName),

  export: () => exportData(),
  import: () => $('#import-file').click(),
  reset: () => {
    if (!confirm('Delete ALL workouts and settings? This cannot be undone.')) return;
    if (!confirm('Last warning – delete everything?')) return;
    S = defaults(); localStorage.removeItem(BACKUP_KEY); stopRest(); save(); render(); toast('Data deleted');
  }
};

document.addEventListener('input', e => {
  if (e.target.id === 'ex-note-text') setNote(e.target.dataset.name, e.target.value);
  if (e.target.id === 'prog-q') $('#prog-list').innerHTML = progressList(e.target.value);
});

document.addEventListener('click', e => {
  if (!e.target.closest('.page-more')) togglePageMenu(false); // any other tap closes the menu
  const tabBtn = e.target.closest('.tabs button');
  if (tabBtn) { setTab(tabBtn.dataset.tab); return; }
  const muscle = e.target.closest('.mmap [data-muscle]');
  if (muscle) {
    const box = muscle.closest('.mmap');
    if (box.classList.contains('open')) selectMuscle(box, muscle.dataset.muscle); else toggleMap(box, true);
    return;
  }
  const el = e.target.closest('[data-action]');
  if (el && ACTIONS[el.dataset.action]) ACTIONS[el.dataset.action](el, e);
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.sfield && S.active) {
    const { s, i } = setCtx(t);
    s[t.dataset.sfield] = num(t.value);
    save();
    refreshPlaceholders(i);
  } else if (t.dataset.field && S.active) {
    S.active[t.dataset.field] = t.value;
    save();
  }
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'import-file' && t.files.length) {
    importFiles([...t.files]);
    t.value = '';
  }
});

// select the field content on focus – faster corrections
document.addEventListener('focusin', e => {
  const t = e.target;
  if (t.dataset && t.dataset.sfield) setTimeout(() => { try { t.setSelectionRange(0, t.value.length); } catch (_) {} }, 0);
});

/* =========================================================
   Start
   ========================================================= */
save(); // persist migrated data
render();

// iOS home screen apps can get a page that is shorter than the screen by the status bar height,
// which leaves a strip under the bottom bar. Measure it and move the bottom elements down by that much.
function screenGap(screenH, pageH, statusBar, current) {
  const gap = screenH - pageH;
  if (gap <= 0) return 0;
  return gap <= statusBar + 2 ? gap : current; // a bigger difference is something else, e.g. the keyboard
}
if (navigator.standalone) {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top)';
  document.body.appendChild(probe);
  let gap = 0;
  const fitScreen = () => {
    gap = screenGap(screen.height, probe.offsetHeight, parseFloat(getComputedStyle(probe).paddingTop) || 0, gap);
    document.documentElement.style.setProperty('--gap', gap + 'px');
  };
  fitScreen();
  [100, 500, 1500].forEach(ms => setTimeout(fitScreen, ms));
  ['resize', 'pageshow', 'orientationchange'].forEach(ev => window.addEventListener(ev, fitScreen));
  document.addEventListener('visibilitychange', fitScreen);
}

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
