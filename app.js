'use strict';

/* =========================================================
   HandyGym – dziennik treningów (PWA)
   Dane trzymane lokalnie w localStorage na urządzeniu.
   ========================================================= */

const STORE_KEY = 'silka.v1';
const CATS = ['Klatka', 'Plecy', 'Nogi', 'Barki', 'Ramiona', 'Brzuch', 'Inne'];
const DEFAULT_EX = {
  Klatka: ['Wyciskanie sztangi leżąc', 'Wyciskanie sztangi skos dodatni', 'Wyciskanie hantli leżąc', 'Wyciskanie hantli skos dodatni', 'Rozpiętki z hantlami', 'Krzyżowanie linek wyciągu', 'Pompki na poręczach', 'Pompki'],
  Plecy: ['Martwy ciąg', 'Podciąganie nachwytem', 'Podciąganie podchwytem', 'Wiosłowanie sztangą', 'Wiosłowanie hantlem', 'Ściąganie drążka wyciągu górnego', 'Przyciąganie linki wyciągu dolnego', 'Szrugsy'],
  Nogi: ['Przysiad ze sztangą', 'Przysiad przedni', 'Martwy ciąg rumuński', 'Wypychanie nogami (suwnica)', 'Wykroki', 'Przysiad bułgarski', 'Prostowanie nóg na maszynie', 'Uginanie nóg na maszynie', 'Hip thrust', 'Wspięcia na palce'],
  Barki: ['Wyciskanie żołnierskie', 'Wyciskanie hantli siedząc', 'Unoszenie hantli bokiem', 'Unoszenie hantli w opadzie', 'Face pull', 'Arnoldki'],
  Ramiona: ['Uginanie ramion ze sztangą', 'Uginanie ramion z hantlami', 'Uginanie młotkowe', 'Modlitewnik', 'Prostowanie ramion na wyciągu', 'Wyciskanie francuskie', 'Wyciskanie wąsko'],
  Brzuch: ['Plank', 'Allahy', 'Unoszenie nóg w zwisie', 'Spięcia brzucha', 'Russian twist'],
  Inne: ['Bieżnia', 'Rower', 'Wioślarz']
};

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
const fmtNum = n => n == null ? '' : String(Math.round(n * 100) / 100).replace('.', ',');
const norm = s => String(s).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const fmtDate = t => new Date(t).toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtDateLong = t => new Date(t).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtTime = t => new Date(t).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
const fmtDur = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const fmtClock = sec => {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
};
const fmtVol = v => v >= 1000 ? fmtNum(Math.round(v / 100) / 10) + ' t' : Math.round(v) + ' kg';
const e1rm = (w, r) => (w && r) ? w * (1 + r / 30) : 0; // wzór Epleya
const setTxt = s => s.w != null ? `${fmtNum(s.w)} kg × ${fmtNum(s.r)}` : `${fmtNum(s.r)} powt.`;
const volume = w => w.exercises.reduce((a, ex) => a + ex.sets.reduce((b, s) => b + (s.w || 0) * (s.r || 0), 0), 0);
const setCount = w => w.exercises.reduce((a, ex) => a + ex.sets.length, 0);
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- state ---------- */
function defaults() {
  return {
    version: 1,
    workouts: [],
    active: null,
    exercises: Object.entries(DEFAULT_EX).flatMap(([cat, list]) => list.map(name => ({ name, cat }))),
    settings: { rest: 90, sound: true, autoRest: true }
  };
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE_KEY));
    if (d && Array.isArray(d.workouts)) {
      const base = defaults();
      return { ...base, ...d, settings: { ...base.settings, ...d.settings } };
    }
  } catch (e) { /* uszkodzone dane – start od zera */ }
  return defaults();
}
let S = load();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { toast('Nie udało się zapisać danych!'); }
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
      for (const s of ex.sets) { const v = e1rm(s.w, s.r); if (v && (!best || v > best.v)) best = { v, s }; }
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
function catOf(name) { return (S.exercises.find(e => e.name === name) || {}).cat || 'Inne'; }

/* ---------- navigation ---------- */
let tab = sessionStorage.getItem('tab') || 'workout';
const TITLES = { workout: 'Trening', history: 'Historia', progress: 'Postępy', settings: 'Więcej' };
const VIEWS = { workout: viewWorkout, history: viewHistory, progress: viewProgress, settings: viewSettings };

function setTab(t) {
  tab = t;
  sessionStorage.setItem('tab', t);
  render();
  window.scrollTo(0, 0);
}
function render() {
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#title').textContent = TITLES[tab];
  $('#view').innerHTML = VIEWS[tab]();
  tick();
}

/* =========================================================
   VIEW: Trening
   ========================================================= */
const ICON_DUMBBELL = '<svg viewBox="0 0 24 24"><path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function viewWorkout() {
  const w = S.active;
  if (!w) return viewStart();

  return `
    ${w.editingId ? `<div class="editing-banner">Edytujesz zapisany trening z ${esc(fmtDate(w.start))}</div>` : ''}
    <input class="wk-name" data-field="name" value="${esc(w.name)}" placeholder="Nazwa treningu" enterkeyhint="done">
    ${w.exercises.map((ex, i) => exCard(ex, i, w)).join('')}
    <button class="btn ghost big" data-action="add-ex">+ Dodaj ćwiczenie</button>
    <h2 class="sec">Notatka</h2>
    <textarea class="note" data-field="note" placeholder="Samopoczucie, uwagi…">${esc(w.note || '')}</textarea>
    <div class="btns">
      <button class="btn danger" data-action="cancel-wk">${w.editingId ? 'Odrzuć zmiany' : 'Anuluj'}</button>
      <button class="btn primary" data-action="finish-wk">${w.editingId ? 'Zapisz zmiany' : 'Zakończ trening'}</button>
    </div>`;
}

function viewStart() {
  const total = S.workouts.length;
  const last = S.workouts[total - 1];
  const weekAgo = Date.now() - 7 * 864e5;
  const week = S.workouts.filter(w => w.start >= weekAgo);
  const recent = [];
  for (let i = total - 1; i >= 0 && recent.length < 5; i--) {
    const w = S.workouts[i];
    if (!recent.some(r => r.name === w.name)) recent.push(w);
  }
  return `
    <div class="card hero">
      ${ICON_DUMBBELL}
      <p class="muted">${last ? `Ostatni trening: ${esc(fmtDate(last.start))}` : 'Zacznij swój pierwszy trening'}</p>
      <button class="btn primary big" data-action="start">Rozpocznij trening</button>
    </div>
    ${total ? `
    <div class="stats">
      <div class="stat"><b>${week.length}</b><span>treningi / 7 dni</span></div>
      <div class="stat"><b>${fmtVol(week.reduce((a, w) => a + volume(w), 0))}</b><span>objętość / 7 dni</span></div>
      <div class="stat"><b>${total}</b><span>wszystkich</span></div>
    </div>` : ''}
    ${recent.length ? `<h2 class="sec">Powtórz trening</h2>` + recent.map(w => `
      <button class="card row-btn" data-action="repeat" data-id="${w.id}">
        <div class="grow">
          <div class="row-title">${esc(w.name)}</div>
          <div class="muted small">${esc(fmtDate(w.start))} · ${w.exercises.map(e => esc(e.name)).join(', ')}</div>
        </div>
        <span class="chev">›</span>
      </button>`).join('') : ''}`;
}

function exCard(ex, i, w) {
  const prev = lastSetsFor(ex.name, w.editingId);
  const prevSets = prev ? prev.sets : [];
  return `
    <section class="card" id="ex-${i}">
      <div class="ex-head">
        <h3>${esc(ex.name)}</h3>
        <button class="icon-btn" data-action="ex-menu" data-ex="${i}" aria-label="Opcje">⋯</button>
      </div>
      <div class="prev">${prev ? `Ostatnio (${esc(fmtDate(prev.date))}): ${prevSets.map(setTxt).join(', ')}` : 'Pierwszy raz – powodzenia!'}</div>
      <div class="sets-head"><span>Seria</span><span>kg</span><span>Powt.</span><span></span></div>
      ${ex.sets.map((s, j) => setRow(s, i, j, placeholderFor(ex, j, prevSets))).join('')}
      <button class="btn small ghost add-set" data-action="add-set" data-ex="${i}">+ Seria</button>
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
function setRow(s, i, j, ph) {
  return `
    <div class="set ${s.done ? 'done' : ''}" data-ex="${i}" data-set="${j}">
      <button class="set-no" data-action="set-menu">${j + 1}</button>
      <input inputmode="decimal" data-sfield="w" value="${esc(fmtNum(s.w))}" placeholder="${esc(fmtNum(ph.w) || '–')}" aria-label="Ciężar">
      <input inputmode="numeric" data-sfield="r" value="${esc(fmtNum(s.r))}" placeholder="${esc(fmtNum(ph.r) || '–')}" aria-label="Powtórzenia">
      <button class="check" data-action="toggle-set" aria-label="Seria zrobiona">${ICON_CHECK}</button>
    </div>`;
}

function newWorkout(name, exercises = []) {
  return { id: uid(), name, start: Date.now(), end: null, note: '', exercises };
}
function defaultName() {
  const d = new Date().toLocaleDateString('pl-PL', { weekday: 'long' });
  return 'Trening – ' + d;
}
function startWorkout(src) {
  if (S.active) { toast('Masz już rozpoczęty trening'); setTab('workout'); return; }
  const exercises = src
    ? src.exercises.map(e => ({ name: e.name, sets: e.sets.map(() => ({ w: null, r: null, done: false })) }))
    : [];
  S.active = newWorkout(src ? src.name : defaultName(), exercises);
  save();
  unlockAudio();
  setTab('workout');
}

function finishWorkout() {
  const w = S.active;
  const clean = clone(w);
  clean.exercises = clean.exercises
    .map(ex => ({ name: ex.name, sets: ex.sets.filter(s => s.r != null && s.r > 0).map(s => ({ w: s.w, r: s.r })) }))
    .filter(ex => ex.sets.length);

  if (!clean.exercises.length) {
    if (confirm('Brak zapisanych serii (wpisz powtórzenia). Odrzucić ten trening?')) discardActive();
    return;
  }
  const notDone = w.exercises.reduce((a, ex) => a + ex.sets.filter(s => !s.done && s.r != null).length, 0);
  if (!w.editingId && notDone && !confirm(`${notDone} seri${notDone === 1 ? 'a nie jest odhaczona' : 'e nie są odhaczone'}, ale mają wpisane powtórzenia – zostaną zapisane. Kontynuować?`)) return;

  // rekordy (porównanie z historią sprzed tego treningu)
  const records = [];
  for (const ex of clean.exercises) {
    const prevBest = bestFor(ex.name, w.editingId);
    let top = null;
    for (const s of ex.sets) { const v = e1rm(s.w, s.r); if (v && (!top || v > top.v)) top = { v, s }; }
    if (top && prevBest && top.v > prevBest.v + 0.01) records.push({ name: ex.name, s: top.s, prev: prevBest.s });
  }

  delete clean.editingId;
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

  if (w.editingId) { toast('Zmiany zapisane'); return; }
  openSheet(`
    <div class="center">
      <div style="font-size:48px">💪</div>
      <h3 class="sheet-title">Trening zapisany!</h3>
    </div>
    <div class="stats">
      <div class="stat"><b>${fmtDur(clean.end - clean.start)}</b><span>czas</span></div>
      <div class="stat"><b>${setCount(clean)}</b><span>serii</span></div>
      <div class="stat"><b>${fmtVol(volume(clean))}</b><span>objętość</span></div>
    </div>
    ${records.length ? `<h2 class="sec">🏆 Nowe rekordy</h2>` + records.map(r => `
      <div class="detail-set"><span>${esc(r.name)}</span><span class="pr">${setTxt(r.s)}</span></div>`).join('') : ''}
    <button class="btn primary block" data-action="close-sheet">Super</button>`);
}

function discardActive() {
  S.active = null;
  stopRest();
  save();
  render();
}

/* ---------- exercise picker ---------- */
function openPicker() {
  openSheet(`
    <h3 class="sheet-title">Dodaj ćwiczenie</h3>
    <input id="pk-q" class="search" type="search" placeholder="Szukaj lub wpisz nową nazwę…" autocomplete="off" autocorrect="off" enterkeyhint="search">
    <div id="pk-list"></div>`);
  const q = $('#pk-q');
  q.addEventListener('input', () => renderPicker(q.value));
  renderPicker('');
}
function renderPicker(q) {
  const n = norm(q);
  const inWk = new Set((S.active?.exercises || []).map(e => e.name));
  const item = name => `<button class="pk-item ${inWk.has(name) ? 'in' : ''}" data-action="pk-add" data-name="${esc(name)}"><span>${esc(name)}</span>${inWk.has(name) ? '<span class="small">✓ w treningu</span>' : ''}</button>`;
  let html = '';
  if (n && !S.exercises.some(e => norm(e.name) === n)) {
    html += `
      <div class="card create">
        <div>Nowe ćwiczenie: <b>${esc(q.trim())}</b></div>
        <div class="row" style="margin-top:10px">
          <select id="pk-cat">${CATS.map(c => `<option${c === 'Inne' ? ' selected' : ''}>${c}</option>`).join('')}</select>
          <button class="btn primary" data-action="pk-create">Utwórz</button>
        </div>
      </div>`;
  }
  if (!n) {
    const recent = recentExerciseNames();
    if (recent.length) html += `<div class="pk-cat">Ostatnio używane</div>` + recent.map(item).join('');
  }
  for (const c of CATS) {
    const items = S.exercises.filter(e => e.cat === c && (!n || norm(e.name).includes(n)));
    if (items.length) html += `<div class="pk-cat">${c}</div>` + items.map(e => item(e.name)).join('');
  }
  $('#pk-list').innerHTML = html || '<p class="muted center">Brak wyników</p>';
}
function addExercise(name) {
  const prev = lastSetsFor(name, S.active.editingId);
  const count = prev ? prev.sets.length : 3;
  S.active.exercises.push({ name, sets: Array.from({ length: count }, () => ({ w: null, r: null, done: false })) });
  save();
  closeSheet();
  render();
  const el = $('#ex-' + (S.active.exercises.length - 1));
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* =========================================================
   VIEW: Historia
   ========================================================= */
function viewHistory() {
  if (!S.workouts.length) return `<div class="empty">Brak zapisanych treningów.<br>Zakończ pierwszy trening, a pojawi się tutaj.</div>`;
  let html = '', lastMonth = '';
  for (let i = S.workouts.length - 1; i >= 0; i--) {
    const w = S.workouts[i];
    const month = new Date(w.start).toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
    if (month !== lastMonth) { html += `<h2 class="sec">${esc(month)}</h2>`; lastMonth = month; }
    html += `
      <button class="card row-btn" data-action="hist-open" data-id="${w.id}">
        <div class="grow">
          <div class="row-title">${esc(w.name)}</div>
          <div class="muted small">${esc(fmtDate(w.start))} · ${fmtDur(w.end - w.start)} · ${setCount(w)} serii</div>
          <div class="chips">${w.exercises.map(e => `<span class="chip">${esc(e.name)} ×${e.sets.length}</span>`).join('')}</div>
        </div>
        <div class="vol">${fmtVol(volume(w))}</div>
      </button>`;
  }
  return html;
}
function openWorkoutDetail(id) {
  const w = S.workouts.find(x => x.id === id);
  if (!w) return;
  openSheet(`
    <h3 class="sheet-title" style="margin-bottom:2px">${esc(w.name)}</h3>
    <div class="muted small" style="margin-bottom:14px">${esc(fmtDateLong(w.start))}, ${fmtTime(w.start)}–${fmtTime(w.end)}</div>
    <div class="stats">
      <div class="stat"><b>${fmtDur(w.end - w.start)}</b><span>czas</span></div>
      <div class="stat"><b>${setCount(w)}</b><span>serii</span></div>
      <div class="stat"><b>${fmtVol(volume(w))}</b><span>objętość</span></div>
    </div>
    ${w.exercises.map(ex => `
      <div class="card detail-ex">
        <h4>${esc(ex.name)}</h4>
        ${ex.sets.map((s, j) => `<div class="detail-set"><span class="muted">${j + 1}.</span><span>${setTxt(s)}</span></div>`).join('')}
      </div>`).join('')}
    ${w.note ? `<div class="card"><div class="muted small">Notatka</div>${esc(w.note).replace(/\n/g, '<br>')}</div>` : ''}
    <button class="btn primary block" data-action="repeat" data-id="${w.id}">Powtórz ten trening</button>
    <div class="btns" style="margin-top:8px">
      <button class="btn" data-action="hist-edit" data-id="${w.id}">Edytuj</button>
      <button class="btn danger" data-action="hist-del" data-id="${w.id}">Usuń</button>
    </div>`);
}

/* =========================================================
   VIEW: Postępy
   ========================================================= */
function exerciseSessions(name) {
  const out = [];
  for (const w of S.workouts) {
    const ex = w.exercises.find(e => e.name === name);
    if (!ex) continue;
    let best = null, maxW = 0, vol = 0, reps = 0;
    for (const s of ex.sets) {
      const v = e1rm(s.w, s.r);
      if (v && (!best || v > best.v)) best = { v, s };
      maxW = Math.max(maxW, s.w || 0);
      vol += (s.w || 0) * (s.r || 0);
      reps += s.r || 0;
    }
    out.push({ t: w.start, sets: ex.sets, best, maxW, vol, reps });
  }
  return out;
}
function viewProgress() {
  const names = {};
  for (const w of S.workouts) for (const ex of w.exercises) {
    names[ex.name] = names[ex.name] || { n: 0, last: 0 };
    names[ex.name].n++;
    names[ex.name].last = Math.max(names[ex.name].last, w.start);
  }
  const list = Object.entries(names).sort((a, b) => b[1].last - a[1].last);
  if (!list.length) return `<div class="empty">Tu zobaczysz postępy w każdym ćwiczeniu – po pierwszym zapisanym treningu.</div>`;
  return list.map(([name, info]) => {
    const best = bestFor(name);
    return `
      <button class="card row-btn" data-action="prog-open" data-name="${esc(name)}">
        <div class="grow">
          <div class="row-title">${esc(name)}</div>
          <div class="muted small">${info.n} ${info.n === 1 ? 'sesja' : (info.n % 10 >= 2 && info.n % 10 <= 4 && (info.n % 100 < 10 || info.n % 100 >= 20) ? 'sesje' : 'sesji')} · ostatnio ${esc(fmtDate(info.last))}</div>
        </div>
        ${best ? `<div class="center"><div class="vol">${setTxt(best.s)}</div><div class="muted small">rekord</div></div>` : ''}
        <span class="chev">›</span>
      </button>`;
  }).join('');
}

let progMetric = 'e1rm';
let progName = '';
function openProgress(name) {
  progName = name;
  const sessions = exerciseSessions(name);
  const best = bestFor(name);
  const maxW = Math.max(0, ...sessions.map(s => s.maxW));
  openSheet(`
    <h3 class="sheet-title">${esc(name)}</h3>
    <div class="stats">
      <div class="stat"><b>${best ? fmtNum(Math.round(best.v * 10) / 10) : '–'}</b><span>szac. 1RM (kg)</span></div>
      <div class="stat"><b>${maxW ? fmtNum(maxW) : '–'}</b><span>max ciężar (kg)</span></div>
      <div class="stat"><b>${sessions.length}</b><span>sesji</span></div>
    </div>
    <div class="seg" id="prog-seg">
      <button data-action="prog-metric" data-m="e1rm">1RM</button>
      <button data-action="prog-metric" data-m="maxW">Max kg</button>
      <button data-action="prog-metric" data-m="vol">Objętość</button>
      <button data-action="prog-metric" data-m="reps">Powt.</button>
    </div>
    <div class="card" id="prog-chart"></div>
    <h2 class="sec">Historia</h2>
    ${sessions.slice().reverse().map(s => `
      <div class="card detail-ex">
        <div class="row"><b class="grow">${esc(fmtDate(s.t))}</b>${best && s.best && s.best.s === best.s ? '<span class="pr">🏆 REKORD</span>' : ''}</div>
        <div class="muted small" style="margin-top:4px">${s.sets.map(setTxt).join(' · ')}</div>
      </div>`).join('')}`);
  drawChart();
}
function drawChart() {
  $$('#prog-seg button').forEach(b => b.classList.toggle('on', b.dataset.m === progMetric));
  const sessions = exerciseSessions(progName);
  const pts = sessions.map(s => ({ t: s.t, v: progMetric === 'e1rm' ? (s.best ? s.best.v : 0) : s[progMetric] }));
  const box = $('#prog-chart');
  if (!box) return;
  if (pts.length < 2) { box.innerHTML = '<p class="muted center small">Wykres pojawi się po co najmniej 2 sesjach.</p>'; return; }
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
  const label = v => progMetric === 'vol' && v >= 1000 ? fmtNum(Math.round(v / 100) / 10) + 't' : fmtNum(Math.round(v));
  const d0 = new Date(pts[0].t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
  const d1 = new Date(pts[pts.length - 1].t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
  box.innerHTML = `
    <svg class="chart" viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c6f432" stop-opacity=".35"/><stop offset="1" stop-color="#c6f432" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="#2a2e37"/><text x="${P.l - 6}" y="${y(v) + 4}" fill="#8b909c" font-size="10" text-anchor="end">${label(v)}</text>`).join('')}
      <polygon points="${area}" fill="url(#g)"/>
      <polyline points="${line}" fill="none" stroke="#c6f432" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${pts.length <= 40 ? pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="3.5" fill="#0e0f12" stroke="#c6f432" stroke-width="2"/>`).join('') : ''}
      <text x="${P.l}" y="${H - 6}" fill="#8b909c" font-size="10">${esc(d0)}</text>
      <text x="${W - P.r}" y="${H - 6}" fill="#8b909c" font-size="10" text-anchor="end">${esc(d1)}</text>
    </svg>`;
}

/* =========================================================
   VIEW: Więcej (ustawienia)
   ========================================================= */
function viewSettings() {
  const st = S.settings;
  const restOpts = [0, 30, 45, 60, 90, 120, 150, 180, 240, 300];
  const standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const custom = S.exercises.length;
  return `
    <h2 class="sec">Przerwa między seriami</h2>
    <div class="card">
      <div class="set-row">
        <span>Czas przerwy</span>
        <select data-setting="rest">${restOpts.map(v => `<option value="${v}"${v === st.rest ? ' selected' : ''}>${v ? fmtClock(v) : 'wyłączona'}</option>`).join('')}</select>
      </div>
      <div class="set-row">
        <span>Startuj po odhaczeniu serii</span>
        <input type="checkbox" class="switch" data-setting="autoRest"${st.autoRest ? ' checked' : ''}>
      </div>
      <div class="set-row">
        <span>Dźwięk końca przerwy</span>
        <input type="checkbox" class="switch" data-setting="sound"${st.sound ? ' checked' : ''}>
      </div>
    </div>

    <h2 class="sec">Ćwiczenia</h2>
    <div class="card">
      <button class="row-btn set-row" data-action="manage-ex">
        <span class="grow">Lista ćwiczeń</span><span class="muted">${custom}</span><span class="chev">›</span>
      </button>
    </div>

    <h2 class="sec">Kopia zapasowa</h2>
    <div class="card">
      <p class="muted small" style="margin-top:0">Dane są zapisane tylko na tym telefonie. Rób co jakiś czas kopię – np. do aplikacji Pliki lub iCloud Drive.</p>
      <button class="btn block primary" data-action="export">Eksportuj dane (JSON)</button>
      <button class="btn block" data-action="import">Importuj z pliku</button>
      <input type="file" id="import-file" accept="application/json,.json" hidden>
    </div>

    ${standalone ? '' : `
    <h2 class="sec">Instalacja na iPhonie</h2>
    <div class="card">
      <ol class="howto">
        <li>Otwórz tę stronę w <b>Safari</b>.</li>
        <li>Stuknij <b>Udostępnij</b> (kwadrat ze strzałką).</li>
        <li>Wybierz <b>Do ekranu początkowego</b>.</li>
        <li>Uruchamiaj aplikację z ikony – działa też offline.</li>
      </ol>
    </div>`}

    <h2 class="sec">Dane</h2>
    <div class="card">
      <div class="set-row"><span>Zapisane treningi</span><b>${S.workouts.length}</b></div>
      <button class="btn block danger" data-action="reset">Usuń wszystkie dane</button>
    </div>
    <p class="muted small center">HandyGym · wersja 1.1</p>`;
}

function openManageExercises() {
  openSheet(`
    <h3 class="sheet-title">Lista ćwiczeń</h3>
    <p class="muted small" style="margin-top:0">Stuknij ćwiczenie, by zmienić jego nazwę lub usunąć. Nowe dodasz w trakcie treningu przyciskiem „Dodaj ćwiczenie”.</p>
    ${CATS.map(c => {
      const items = S.exercises.filter(e => e.cat === c);
      return items.length ? `<div class="pk-cat">${c}</div>` + items.map(e => `<button class="pk-item" data-action="ex-edit" data-name="${esc(e.name)}"><span>${esc(e.name)}</span><span class="chev">›</span></button>`).join('') : '';
    }).join('')}`);
}
function editExercise(name) {
  actionSheet(name, [
    { label: 'Zmień nazwę', fn: () => {
      const nn = (prompt('Nowa nazwa ćwiczenia:', name) || '').trim();
      if (!nn || nn === name) return openManageExercises();
      if (S.exercises.some(e => e.name === nn)) { toast('Takie ćwiczenie już istnieje'); return openManageExercises(); }
      S.exercises.find(e => e.name === name).name = nn;
      for (const w of S.workouts) for (const ex of w.exercises) if (ex.name === name) ex.name = nn;
      if (S.active) for (const ex of S.active.exercises) if (ex.name === name) ex.name = nn;
      save(); render(); openManageExercises(); toast('Zmieniono nazwę');
    } },
    { label: 'Zmień kategorię', fn: () => actionSheet('Kategoria: ' + name, CATS.map(c => ({ label: c, fn: () => {
      S.exercises.find(e => e.name === name).cat = c; save(); openManageExercises();
    } }))) },
    { label: 'Usuń z listy', danger: true, fn: () => {
      if (!confirm(`Usunąć „${name}” z listy? Historia treningów zostanie zachowana.`)) return openManageExercises();
      S.exercises = S.exercises.filter(e => e.name !== name);
      save(); render(); openManageExercises();
    } }
  ]);
}

async function exportData() {
  const data = JSON.stringify({ app: 'handygym', exported: new Date().toISOString(), ...S }, null, 2);
  const fname = `handygym-kopia-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([data], fname, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'HandyGym – kopia zapasowa' });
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
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.workouts)) throw new Error('format');
      if (!confirm(`Plik zawiera ${d.workouts.length} treningów. Zastąpić obecne dane (${S.workouts.length} treningów)?`)) return;
      const base = defaults();
      S = {
        ...base,
        workouts: d.workouts,
        active: d.active || null,
        exercises: Array.isArray(d.exercises) && d.exercises.length ? d.exercises : base.exercises,
        settings: { ...base.settings, ...d.settings }
      };
      save(); render(); toast('Dane zaimportowane');
    } catch (e) {
      alert('Nie udało się odczytać pliku. Upewnij się, że to kopia z aplikacji HandyGym.');
    }
  };
  r.readAsText(file);
}

/* =========================================================
   Sheet / toast
   ========================================================= */
let sheetItems = [];
function openSheet(html) {
  const root = $('#sheet');
  root.innerHTML = `<div class="sheet-bg" data-action="close-sheet"></div><div class="sheet-panel"><div class="grab"></div>${html}</div>`;
  root.offsetHeight; // reflow, żeby animacja zadziałała
  root.classList.add('open');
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
    <button class="btn block ghost" data-action="close-sheet">Anuluj</button>`);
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
  } catch (e) { /* brak audio */ }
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
  // czas trwania treningu
  const el = $('#elapsed');
  el.textContent = (S.active && !S.active.editingId && tab === 'workout') ? fmtClock((Date.now() - S.active.start) / 1000) : '';

  // przerwa
  const bar = $('#rest');
  if (!rest) { bar.classList.add('hidden'); return; }
  const left = (rest.end - Date.now()) / 1000;
  bar.classList.remove('hidden');
  if (left > 0) {
    bar.classList.remove('over');
    $('.rest-label', bar).textContent = 'Przerwa';
    $('.rest-time', bar).textContent = fmtClock(Math.ceil(left));
    $('.rest-fill', bar).style.width = (100 * (1 - left / rest.total)) + '%';
  } else {
    if (!rest.firedAt) {
      rest.firedAt = Date.now();
      // dźwięk tylko jeśli przerwa skończyła się "na żywo" (nie po powrocie z tła)
      if (-left < 3) beep();
    }
    bar.classList.add('over');
    $('.rest-label', bar).textContent = 'Koniec przerwy';
    $('.rest-time', bar).textContent = 'Do roboty!';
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
  'sheet-item': el => { const it = sheetItems[+el.dataset.i]; closeSheet(); if (it) setTimeout(it.fn, 10); },

  start: () => startWorkout(),
  repeat: el => { closeSheet(); startWorkout(S.workouts.find(w => w.id === el.dataset.id)); },

  'add-ex': () => openPicker(),
  'pk-add': el => addExercise(el.dataset.name),
  'pk-create': () => {
    const name = $('#pk-q').value.trim().replace(/\s+/g, ' ');
    if (!name) return;
    if (!S.exercises.some(e => e.name === name)) S.exercises.push({ name, cat: $('#pk-cat').value });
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
        toast('Wpisz liczbę powtórzeń');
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
    actionSheet(`${ex.name} – seria ${j + 1}`, [
      { label: 'Duplikuj serię', fn: () => { ex.sets.splice(j + 1, 0, { ...ex.sets[j], done: false }); save(); render(); } },
      { label: 'Usuń serię', danger: true, fn: () => { ex.sets.splice(j, 1); if (!ex.sets.length) S.active.exercises.splice(i, 1); save(); render(); } }
    ]);
  },

  'ex-menu': el => {
    const i = +el.dataset.ex;
    const list = S.active.exercises;
    const ex = list[i];
    const items = [];
    if (i > 0) items.push({ label: 'Przesuń w górę', fn: () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; save(); render(); } });
    if (i < list.length - 1) items.push({ label: 'Przesuń w dół', fn: () => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; save(); render(); } });
    items.push({ label: 'Pokaż postępy', fn: () => openProgress(ex.name) });
    items.push({ label: 'Usuń ćwiczenie', danger: true, fn: () => {
      if (ex.sets.some(s => s.done) && !confirm(`Usunąć „${ex.name}” razem z zapisanymi seriami?`)) return;
      list.splice(i, 1); save(); render();
    } });
    actionSheet(ex.name, items);
  },

  'finish-wk': () => finishWorkout(),
  'cancel-wk': () => {
    const msg = S.active.editingId ? 'Odrzucić zmiany w tym treningu?' : 'Anulować trening? Wpisane serie zostaną usunięte.';
    if (confirm(msg)) discardActive();
  },

  'rest-minus': () => { if (rest) { rest.end -= 15000; rest.total = Math.max(1, rest.total - 15); tick(); } },
  'rest-plus': () => { if (rest) { if (rest.firedAt) { rest.end = Date.now() + 15000; rest.firedAt = 0; rest.total = 15; } else { rest.end += 15000; rest.total += 15; } tick(); } },
  'rest-skip': () => stopRest(),

  'hist-open': el => openWorkoutDetail(el.dataset.id),
  'hist-del': el => {
    if (!confirm('Usunąć ten trening na stałe?')) return;
    S.workouts = S.workouts.filter(w => w.id !== el.dataset.id);
    save(); closeSheet(); render(); toast('Trening usunięty');
  },
  'hist-edit': el => {
    if (S.active) { alert('Najpierw zakończ lub anuluj bieżący trening.'); return; }
    const w = clone(S.workouts.find(x => x.id === el.dataset.id));
    w.editingId = w.id;
    w.id = uid();
    w.exercises.forEach(ex => ex.sets.forEach(s => s.done = true));
    S.active = w;
    save(); closeSheet(); setTab('workout');
  },

  'prog-open': el => openProgress(el.dataset.name),
  'prog-metric': el => { progMetric = el.dataset.m; drawChart(); },

  'manage-ex': () => openManageExercises(),
  'ex-edit': el => editExercise(el.dataset.name),

  export: () => exportData(),
  import: () => $('#import-file').click(),
  reset: () => {
    if (!confirm('Na pewno usunąć WSZYSTKIE treningi i ustawienia? Tego nie da się cofnąć.')) return;
    if (!confirm('Ostatnie ostrzeżenie – usunąć wszystko?')) return;
    S = defaults(); stopRest(); save(); render(); toast('Dane usunięte');
  }
};

document.addEventListener('click', e => {
  const tabBtn = e.target.closest('.tabs button');
  if (tabBtn) { setTab(tabBtn.dataset.tab); return; }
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
  if (t.dataset.setting) {
    S.settings[t.dataset.setting] = t.type === 'checkbox' ? t.checked : +t.value;
    save();
    toast('Zapisano');
  } else if (t.id === 'import-file' && t.files[0]) {
    importData(t.files[0]);
    t.value = '';
  }
});

// zaznacz zawartość pola przy wejściu – szybsza poprawa wartości
document.addEventListener('focusin', e => {
  const t = e.target;
  if (t.dataset && t.dataset.sfield) setTimeout(() => { try { t.setSelectionRange(0, t.value.length); } catch (_) {} }, 0);
});

/* =========================================================
   Start
   ========================================================= */
render();

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
