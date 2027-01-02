'use strict';
const KEY = 'nidhi-v1';
const T = {
  en: { wholemonth:'Show whole month', clear:'Clear date',date:'Date', dueshort:'Due', dayadd:'Add for this day',debts:'Dues', toget:'To receive', togive:'To pay', person:'Person’s name', due:'Due date (optional)', settle:'Settled', settled:'Settled ✓',account:'Account', balance:'Balance',savings:'Total balance', overview:'Spending overview', recent:'Transactions',saved:'Savings',one:'1 month', threeb:'3 months', sixb:'6 months', yearb:'1 year', three:'Last 3 months', year:'Last 1 year',calendar:'Calendar',cash:'Cash', bank1:'PNB', bank2:'SBI',source:'Received from where?', left:'Left to spend this month', aside:'Set aside for savings', monthsave:'Savings set aside this month', pct:'Save % of monthly income', allsave:'Set aside in all months', income:'Income', expense:'Expense', amount:'Amount', note:'Note (optional)', add:'Add', apply:'Apply', manage:'Categories', lcat:'Expense categories', lwho:'For whom', linc:'Income sources', lwork:'Work types', remind:'Bill reminders', paid:'Paid', stoprepeat:'Stop reminding about this?', opening:'Amount you already have', edit:'Edit', update:'Update', cancel:'Cancel',
    home:'Home', insights:'Insights', bucket:'Bucket list', most:'You spend the most on', bycat:'Spending by category', byinc:'Income by source', six:'Last 6 months',
    free:'Available for your wishes', newgoal:'New wish', goalname:'What do you wish for?', cost:'How much it costs', by:'By when (optional)',
    put:'Put', pickacc:'Cash or bank…', otheracc:'Other…', done:'Fulfilled ✓', finish:'Mark as fulfilled', permonth:'month', none:'Nothing yet', more:'{x} more spent than the period before', less:'{x} less spent than the period before',
    backup:'Backup', backupnote:'Data stays on this phone only. Back it up now and then.', save:'Save backup', restore:'Restore', del:'Delete this?', replace:'Replace current data with the backup?', badfile:'This file is not valid', short:'Not that much is available' }
};
const CATS = {
  exp: [['essentials','അത്യാവശ്യം','Essentials'],['food','ഭക്ഷണം','Eating Out'],['bakery','ബേക്കറി','Bakery'],['travel','യാത്ര','Travel'],['bills','ബില്ലുകൾ','Bills'],['shop','ഷോപ്പിംഗ്','Shopping'],['health','മെഡിക്കൽ','Medical'],['fun','വിനോദം','Entertainment'],['edu','പഠനം','Education'],['charity','ചാരിറ്റി','Charity'],['other','മറ്റുള്ളവ','Other']],
  inc: [['upscale','Upscale','Upscale'],['ozone','Ozone Media','Ozone Media'],['colors','Colors Studio','Colors Studio'],['other','മറ്റുള്ളവ','Others']]
};

const WHO = [['personal','വ്യക്തിപരം','Personal'],['family','കുടുംബം','Family'],['home','വീട്','Home'],['office','ഓഫീസ്','Office'],['friends','സുഹൃത്തുക്കൾ','Friends'],['other','മറ്റുള്ളവ','Other']];
// the dropdown lists can be changed by the user; removed items stay (off) so old entries keep their name
const DEFAULTS = {
  exp: CATS.exp.map(c => ({ id: c[0], name: c[2] })),
  inc: CATS.inc.map(c => ({ id: c[0], name: c[2] })),
  who: WHO.map(w => ({ id: w[0], name: w[2] })),
  work: [{ id: 'Salary', name: 'Profit' }, ...['Design', 'Print', 'Others'].map(n => ({ id: n, name: n }))],
  acc: [{ id: 'cash', name: 'Cash' }, { id: 'bank1', name: 'PNB' }, { id: 'bank2', name: 'SBI' }]
};
const items = kind => data.lists?.[kind] || DEFAULTS[kind];
const nameOf = (kind, id) => items(kind).find(i => i.id === id)?.name || id;
const whoName = id => id ? nameOf('who', id) : '';
let managing = false;
const $ = s =>document.querySelector(s);
const num = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const str = s => typeof s === 'string';
const valid = d => d && Array.isArray(d.tx) && Array.isArray(d.goals) &&
  d.tx.every(t => t && (t.type === 'inc' || t.type === 'exp') && num(t.amount) && str(t.cat) && str(t.note) && (t.party === undefined || str(t.party)) && (t.who === undefined || str(t.who)) && (t.work === undefined || str(t.work)) && /^\d{4}-\d{2}-\d{2}$/.test(t.date)) &&
  d.goals.every(g => g && str(g.name) && num(g.cost) && num(g.saved) && str(g.by)) &&
  (d.repeats === undefined || Array.isArray(d.repeats) && d.repeats.every(r => r && str(r.id) && num(r.amount) && str(r.cat) && str(r.note) && str(r.from) && num(r.dom) && (r.every === undefined || num(r.every) && r.every > 0))) && (d.lists === undefined || d.lists && Object.values(d.lists).every(l => Array.isArray(l) && l.every(i => i && str(i.id) && str(i.name)))) && (d.opening === undefined || d.opening && Object.values(d.opening).every(num)) && (d.limit === undefined || num(d.limit)) && (d.savePct === undefined || num(d.savePct) && d.savePct <= 100) && (d.debts === undefined || Array.isArray(d.debts) && d.debts.every(x => x && (x.kind === 'get' || x.kind === 'give') && str(x.name) && num(x.amount) && str(x.due) && str(x.note) && (x.date === undefined || str(x.date)) && (x.mode === undefined || str(x.mode))));

let data = { tx: [], goals: [], debts: [], repeats: [], lang: 'en' };
const accName = id => nameOf('acc', id);
// known banks get their icon from the account name, so a newly added bank shows it too
const BANK_LOGOS = [[/\bpnb\b|punjab national/i, 'pnb.svg'], [/\bsbi\b|state bank/i, 'sbi.svg'], [/hdfc/i, 'bank-hdfc.svg'], [/icici/i, 'bank-icici.png'], [/\baxis\b/i, 'bank-axis.svg'], [/south indian|\bsib\b/i, 'bank-sib.svg'], [/canara/i, 'bank-canara.svg'], [/baroda|\bbob\b/i, 'bank-bob.svg'], [/kotak/i, 'bank-kotak.svg'], [/federal/i, 'bank-federal.svg'], [/\bcash\b/i, 'bank-cash.svg']];
const BANK_NAMES = ['SBI', 'PNB', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'Canara', 'BoB', 'SIB', 'Federal'];
const PLUS_STYLE = 'font-size:20px;font-weight:700;line-height:1;width:34px;height:35px;padding:0;flex:none';
const logoOf = id => BANK_LOGOS.find(([name]) => name.test(accName(id)))?.[1] || '';
const upgrade = d => { d.lang = 'en'; d.debts = d.debts || []; d.repeats = d.repeats || [];d.tx.forEach(x => { if (x.mode === 'online') x.mode = 'bank1'; }); return d; };
try { const d = JSON.parse(localStorage.getItem(KEY)); if (valid(d)) data = upgrade(d); } catch {}

const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
let month = today().slice(0, 7);
let day = null;
let span = 1;
let editing = null; // the entry being changed in the Home form
let tab = 'home';
const short = n => new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const shift = (m, n) => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo - 1 + n, 1)).toISOString().slice(0, 7); };
const monthName = (m, style) => new Intl.DateTimeFormat(data.lang === 'ml' ? 'ml-IN' : 'en-IN', { month: style, year: style === 'long' ? 'numeric' : undefined, timeZone: 'UTC' }).format(new Date(m + '-01T00:00:00Z'));
const money = n => (n < 0 ? '-₹' : '₹') + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const t = k => T[data.lang][k];
const catName = (type, id) => nameOf(type, id);
const sum = (list, type) => list.filter(x => x.type === type).reduce((a, x) => a + x.amount, 0);
const inMonth = m => data.tx.filter(x => x.date.startsWith(m));
// first the amount already in the account; after that, "Add money" tops it up
const fixing = new Set();
function openingField(mode) {
  const have = data.opening?.[mode] || 0, adding = have > 0 && !fixing.has(mode);
  const input = el('input', { type: 'number', inputMode: 'decimal', min: '0', step: '0.01', placeholder: t('amount'), value: adding ? '' : have || '' });
  const save = () => {
    const v = Number(input.value);
    if (!(v >= 0) || (adding && !v)) return; // clearing the box while editing means 0
    fixing.delete(mode);
    data.opening = { ...data.opening, [mode]: adding ? Math.round((have + v) * 100) / 100 : v };
    commit();
  };
  input.onkeydown = e => { if (e.key === 'Enter') save(); };
  if (!adding) input.onchange = save;
  if (!adding) return el('label', {}, el('small', { textContent: t('opening') }), input);
  return el('div', { className: 'addmoney' },
    el('small', { textContent: 'Add money' }),
    el('div', {}, input, el('button', { type: 'button', className: 'plus', textContent: '+', title: 'Add money', ariaLabel: 'Add money', onclick: save })),
    el('button', { type: 'button', className: 'fix', textContent: 'Edit', onclick: () => { fixing.add(mode); render(); } }));
}
const openingTotal = () => Object.values(data.opening || {}).reduce((a, v) => a + v, 0);
const available = () => openingTotal() + sum(data.tx, 'inc') - sum(data.tx, 'exp') - data.goals.reduce((a, g) => a + g.saved, 0);

const COLORS = ['#5b3fd6', '#f5a43a', '#ec6f9e', '#3aa6e0', '#a95bd0', '#2fbf8f', '#e2634f', '#8b8fa8'];
// a colour stays with its category when the list is reordered: built-in ones first, then added ones by age
const colorOf = (type, id) => {
  const built = DEFAULTS[type].map(c => c.id), added = items(type).map(c => c.id).filter(x => !built.includes(x)).sort();
  return COLORS[Math.max(0, [...built, ...added].indexOf(id)) % COLORS.length];
};
const ICONS = {
  food: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 1-3 4-3 8h3v10',
  travel: 'M5 16V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10zM5 11h14M8 16v3M16 16v3',
  bills: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  charity: 'M12 20s-8-5-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z',
  bakery: 'M4 11a8 5 0 0 1 16 0v8H4zM9 11v3M14 11v3',
  essentials: 'M3 10h18l-2 10H5zM8 10l4-6 4 6',
  shop: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
  health: 'M12 5v14M5 12h14',
  fun: 'M4 6h16v12H4zM10 9l5 3-5 3z',
  edu: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
  work: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18',
  other: 'M5 12h.01M12 12h.01M19 12h.01'
};
function svg(tag, attrs = {}, ...kids) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  e.append(...kids);
  return e;
}
function tile(type, id) {
  const icon = ICONS[id] || (type === 'inc' ? ICONS.work : ICONS.other);
  const box = el('i', { className: 'tile' }, svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: icon })));
  box.style.background = colorOf(type, id);
  return box;
}
const whoTile = (name, color) => { const box = el('i', { className: 'tile letter', textContent: name.charAt(0).toUpperCase() }); box.style.background = color; return box; };
// smooth line through the monthly totals, with the expense area filled
function areaChart(months) {
  const max = Math.max(1, ...months.flatMap(x => [x.inc, x.exp])), W = 320, H = 130;
  const px = i => 14 + i * (W - 28) / Math.max(1, months.length - 1), py = v => H - 8 - v / max * (H - 24);
  const line = key => months.map((x, i) => {
    if (!i) return `M${px(0)} ${py(x[key])}`;
    const mid = (px(i - 1) + px(i)) / 2;
    return `C${mid} ${py(months[i - 1][key])} ${mid} ${py(x[key])} ${px(i)} ${py(x[key])}`;
  }).join('');
  const dots = key => months.map((x, i) => svg('circle', { cx: px(i), cy: py(x[key]), r: 3.5, class: key }, svg('title', {}, monthName(x.m, 'long') + ': ' + money(x[key]))));
  const fade = key => svg('linearGradient', { id: 'g-' + key, x1: 0, y1: 0, x2: 0, y2: 1 }, svg('stop', { offset: '0', class: key }), svg('stop', { offset: '1', class: key + ' end' }));
  const area = key => svg('path', { d: line(key) + `L${px(months.length - 1)} ${H}L${px(0)} ${H}Z`, class: 'fill', style: 'fill:url(#g-' + key + ')' });
  const last = months[months.length - 1];
  const tag = key => { const other = key === 'inc' ? 'exp' : 'inc', above = last[key] > last[other] || last[key] === last[other] && key === 'inc'; return svg('text', { x: W - 4, y: py(last[key]) + (above ? -9 : 15), class: key }, short(last[key])); };
  return [svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Income and expense by month' },
    svg('defs', {}, fade('inc'), fade('exp')),
    ...[.25, .5, .75, 1].map(f => svg('line', { x1: 0, x2: W, y1: py(max * f), y2: py(max * f), class: 'grid' })),
    area('inc'), area('exp'),
    svg('path', { d: line('inc'), class: 'inc' }), svg('path', { d: line('exp'), class: 'exp' }), ...dots('inc'), ...dots('exp'), ...['inc', 'exp'].filter(k => last[k]).map(tag)),
    el('div', { className: 'axis' }, ...months.map(x => el('small', { textContent: monthName(x.m, 'short') })))];
}
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
const bar = pct => { const i = el('i'); i.style.width = Math.min(100, pct) + '%'; return el('div', { className: 'bar' }, i); };
const empty = () => el('p', { textContent: t('none') });

let picking = null; // the date field whose calendar is open: { input, month }
function monthCells(input) {
  const year = picking.month.slice(0, 4);
  const nav = (label, n) => el('button', { type: 'button', textContent: label, onclick: () => { picking.month = shift(picking.month, n); dateButtons(); } });
  const pick = value => { input.value = value; picking = null; dateButtons(); };
  const cells = [el('div', { className: 'calsum' }, nav('‹', -12), el('b', { textContent: year }), nav('›', 12))];
  for (let n = 1; n <= 12; n++) {
    const m = year + '-' + String(n).padStart(2, '0');
    cells.push(el('button', { type: 'button', textContent: monthName(m, 'short'), className: (m === input.value ? 'picked ' : '') + (m === today().slice(0, 7) ? 'now' : ''), onclick: () => pick(m) }));
  }
  if (input.value) cells.push(el('button', { type: 'button', className: 'clear', textContent: t('clear'), onclick: () => pick('') }));
  return cells;
}
function pickerCells(input) {
  const m = picking.month, [y, mo] = m.split('-').map(Number), home = input.form.id === 'entry';
  const nav = (label, n) => el('button', { type: 'button', textContent: label, onclick: () => { picking.month = shift(picking.month, n); dateButtons(); } });
  const cells = [el('div', { className: 'calsum' }, nav('‹', -1), el('b', { textContent: monthName(m, 'long') }), nav('›', 1))];
  for (let i = 0; i < 7; i++) cells.push(el('small', { textContent: new Intl.DateTimeFormat(data.lang === 'ml' ? 'ml-IN' : 'en-IN', { weekday: 'short', timeZone: 'UTC' }).format(Date.UTC(2023, 0, 1 + i)) }));
  for (let i = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay(); i > 0; i--) cells.push(el('span'));
  for (let n = 1, days = new Date(Date.UTC(y, mo, 0)).getUTCDate(); n <= days; n++) {
    const date = m + '-' + String(n).padStart(2, '0');
    const cell = el('button', { type: 'button', className: (date === input.value ? 'picked ' : '') + (date === today() ? 'now' : ''), onclick: () => {
      input.value = date; picking = null;
      if (home) { day = date; month = m; render(); } else dateButtons();
    } }, String(n));
    for (const [kind, cls] of home ? [] : [['get', 'good'], ['give', 'bad']]) {
      const total = data.debts.filter(x => x.kind === kind && !x.done && x[input.name] === date).reduce((a, x) => a + x.amount, 0);
      if (total) cell.append(el('b', { className: cls, textContent: short(total) }));
    }
    if (home) {
      const entries = data.tx.filter(x => x.date === date), got = sum(entries, 'inc'), paid = sum(entries, 'exp');
      // both on one day: the larger total decides; equal totals stay half and half
      if (got || paid) cell.classList.add(got > paid ? 'earned' : paid > got ? 'spent' : 'both');
    }
    cells.push(cell);
  }
  if (input.name === 'due' && input.value) cells.push(el('button', { type: 'button', className: 'clear', textContent: t('clear'), onclick: () => { input.value = ''; picking = null; dateButtons(); } }));
  if (home && day) cells.push(el('button', { type: 'button', className: 'clear', textContent: t('wholemonth'), onclick: () => { day = null; input.value = today(); picking = null; render(); } }));
  return cells;
}
function dateButtons() {
  document.querySelectorAll('.datebtn').forEach(box => {
    const [button, input, grid] = box.children;
    const shown = !input.value ? '' : input.name === 'by' ? monthName(input.value, 'long') : input.value === today() ? 'Today' : input.value.split('-').reverse().join('-');
    button.textContent = input.name === 'date' && shown ? shown : t(button.dataset.label) + (shown ? ': ' + shown : '');
    const open = picking?.input === input;
    grid.hidden = !open;
    button.setAttribute('aria-expanded', open);
    grid.replaceChildren(...(open ? (input.name === 'by' ? monthCells : pickerCells)(input) : []));
  });
}
document.querySelectorAll('.datebtn').forEach(box => {
  const [button, input] = box.children;
  button.onclick = () => {
    picking = picking?.input === input ? null : { input, month: (input.value || today()).slice(0, 7) };
    dateButtons();
  };
});

function commit() { localStorage.setItem(KEY, JSON.stringify(data)); render(); }

function startEdit(x) {
  const f = $('#entry').elements;
  editing = x;
  f.type.value = x.type;
  fillCats();
  f.amount.value = x.amount;
  fillAccounts(x.mode || 'cash');
  f.cat.value = x.cat;
  if (x.who) f.who.value = x.who;
  if (x.work) f.work.value = x.work;
  f.note.value = x.note;
  const rep = data.repeats.find(r => r.id === x.rid);
  f.repeat.value = rep ? String(rep.every || 1) : '0';
  f.date.value = x.date;
  picking = null;
  render();
  $('#entry').scrollIntoView({ behavior: 'smooth' });
}
function stopEdit() {
  editing = null;
  const f = $('#entry').elements;
  f.amount.value = f.note.value = '';
  f.repeat.value = '0';
  $('#scanmsg').hidden = true;
  f.date.value = day || today();
}
function fillCats() {
  const f = $('#entry').elements, type = f.type.value;
  const fill = (select, kind, key) => {
    const chosen = select.value;
    // a removed item is still offered while editing an entry that uses it
    const shown = items(kind).filter(i => !i.off || editing && editing[key] === i.id);
    select.replaceChildren(...shown.map(i => el('option', { value: i.id, textContent: i.name })));
    if (shown.some(i => i.id === chosen)) select.value = chosen;
  };
  fill(f.who, 'who', 'who');
  fill(f.work, 'work', 'work');
  fill(f.cat, type, 'cat');
  f.who.hidden = type !== 'exp';
  $('#repeatrow').hidden = type !== 'exp';
  f.work.hidden = type !== 'inc';
  fillAccounts();
}
// the account buttons of the Home form and the account list of Dues
function fillAccounts(pick) {
  const box = $('#modes'), chosen = pick || box.querySelector('input:checked')?.value;
  const open = items('acc').filter(i => !i.off || i.id === chosen && editing?.mode === i.id);
  const selected = open.some(i => i.id === chosen) ? chosen : open[0].id;
  box.replaceChildren(...open.map(i => el('label', {},
    el('input', { type: 'radio', name: 'mode', value: i.id, checked: i.id === selected }),
    el('span', {}, ...(logoOf(i.id) ? [el('img', { className: 'logo', src: logoOf(i.id), alt: '' }), ' '] : []), i.name))));
  const select = $('#debt').elements.mode, before = select.value;
  select.replaceChildren(...items('acc').filter(i => !i.off).map(i => el('option', { value: i.id, textContent: i.name })));
  if (items('acc').some(i => !i.off && i.id === before)) select.value = before;
}
function changeList(kind, change) {
  const list = items(kind).map(i => ({ ...i }));
  change(list);
  data.lists = { ...data.lists, [kind]: list };
  fillCats();
  commit();
}
// add an option and select it in its dropdown straight away
function addItem(kind, text) {
  const name = text.trim();
  if (!name) return;
  const id = kind + Date.now().toString(36);
  changeList(kind, list => list.push({ id, name }));
  if (kind === 'acc') return fillAccounts(id);
  const f = $('#entry').elements;
  (kind === 'who' ? f.who : kind === 'work' ? f.work : f.cat).value = id;
}
function applyLists() {
  const typed = [...document.querySelectorAll('#manage input[data-kind]')].map(i => [i.dataset.kind, i.value]);
  typed.forEach(([kind, value]) => addItem(kind, value));
  managing = false;
  render();
  scrollTo(0, 0);
}
function listEditor(kind, title) {
  const shown = items(kind).filter(i => !i.off);
  const rows = shown.map(i => {
    const input = el('input', { value: i.name, maxLength: 30, onchange: () => {
      const name = input.value.trim();
      if (name) changeList(kind, list => list.find(x => x.id === i.id).name = name); else render();
    } });
    input.setAttribute('aria-label', title);
    const del = el('button', { type: 'button', textContent: '✕', disabled: shown.length < 2, onclick: () => { if (confirm(t('del'))) changeList(kind, list => list.find(x => x.id === i.id).off = true); } });
    const row = el('div', { className: 'row' }, input, del);
    row.dataset.id = i.id;
    row.dataset.list = kind;
    if (shown.length > 1) {
      // drag the handle up or down to reorder; the order is saved when you let go
      const grip = el('button', { type: 'button', className: 'grip', textContent: '⠿', ariaLabel: 'Reorder', title: 'Drag to reorder',
        style: 'width:26px;flex:none;padding:0;border:0;background:none;color:inherit;opacity:.7;font-size:20px;cursor:grab;touch-action:none' });
      // one card holds two lists, so only rows of the same list count
      const rowsOf = () => [...row.parentElement.children].filter(c => c.dataset.list === kind);
      let startY = 0;
      grip.onpointerdown = e => {
        e.preventDefault(); grip.setPointerCapture(e.pointerId);
        startY = e.clientY; row.dataset.drag = '1';
        row.style.cssText += ';position:relative;z-index:5;opacity:.75;transform:scale(1.02)';
      };
      // the row follows the finger; nothing is moved in the page until you let go
      grip.onpointermove = e => { if (row.dataset.drag) row.style.transform = `translateY(${e.clientY - startY}px) scale(1.02)`; };
      const drop = e => {
        if (!row.dataset.drag) return;
        delete row.dataset.drag;
        const mid = row.getBoundingClientRect().top + row.offsetHeight / 2;
        row.style.position = row.style.zIndex = row.style.opacity = row.style.transform = '';
        const others = rowsOf().filter(r => r !== row);
        const at = others.filter(r => r.getBoundingClientRect().top + r.offsetHeight / 2 < mid).length;
        const ids = others.map(r => r.dataset.id);
        ids.splice(at, 0, i.id);
        if (e.type === 'pointercancel' || ids.join() === shown.map(x => x.id).join()) return;
        changeList(kind, list => {
          const byId = new Map(list.map(x => [x.id, x]));
          list.map((x, idx) => ids.includes(x.id) ? idx : -1).filter(idx => idx >= 0).forEach((idx, k) => { list[idx] = byId.get(ids[k]); });
        });
      };
      grip.onpointerup = drop; grip.onpointercancel = drop;
      row.prepend(grip);
    }
    return row;
  });
  const fresh = el('input', { placeholder: t('add'), maxLength: 30 });
  fresh.dataset.kind = kind;
  if (kind === 'acc') {
    // accounts are picked from a list (Cash + known banks); "Other" lets you type any name
    const taken = new Set(shown.map(i => i.name.toLowerCase()));
    const names = ['Cash', ...BANK_NAMES].filter(n => !taken.has(n.toLowerCase()));
    const pick = el('select', { ariaLabel: title }, el('option', { value: '', textContent: t('pickacc') }),
      ...names.map(n => el('option', { value: n, textContent: n })), el('option', { value: '__other', textContent: t('otheracc') }));
    const otherRow = el('div', { className: 'row' }, fresh);
    otherRow.hidden = true;
    pick.onchange = () => { otherRow.hidden = pick.value !== '__other'; if (!otherRow.hidden) fresh.focus(); };
    const addAcc = () => { const v = pick.value === '__other' ? fresh.value : pick.value; if (v) addItem(kind, v); };
    fresh.onkeydown = e => { if (e.key === 'Enter') addAcc(); };
    return [el('h2', { textContent: title }), ...rows, el('div', { className: 'row' }, pick, el('button', { type: 'button', textContent: '+', ariaLabel: t('add'), title: t('add'), style: PLUS_STYLE, onclick: addAcc })), otherRow];
  }
  const add = () => addItem(kind, fresh.value);
  fresh.onkeydown = e => { if (e.key === 'Enter') add(); };
  return [el('h2', { textContent: title }), ...rows, el('div', { className: 'row' }, fresh, el('button', { type: 'button', textContent: t('add'), onclick: add }))];
}

// bills like electricity and water change each time: expect the average of the last 3 payments
function billEstimate(r) {
  const paid = data.tx.filter(x => x.rid === r.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map(x => x.amount);
  const list = paid.length ? paid : [r.amount], varies = new Set(list).size > 1;
  return { varies, amount: varies ? Math.round(list.reduce((a, v) => a + v, 0) / list.length) : list[0] };
}

// expenses expected in the next 30 days: unpaid repeating bills and dues to pay
function renderUpcoming(monthNo) {
  const now = today(), end = new Date(Date.parse(now) + 30 * 86400000).toISOString().slice(0, 10);
  const coming = [];
  data.repeats.forEach(r => {
    const every = r.every || 1;
    // start at the cycle that is running now, or the first one if it has not begun
    let m = shift(r.from, Math.max(0, Math.floor((monthNo(now.slice(0, 7)) - monthNo(r.from)) / every)) * every);
    for (; m <= end.slice(0, 7); m = shift(m, every)) {
      const days = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5)), 0)).getUTCDate();
      const date = m + '-' + String(Math.min(r.dom, days)).padStart(2, '0');
      if (date > end || data.tx.some(x => x.rid === r.id && x.date.slice(0, 7) >= m)) continue;
      coming.push({ date, ...billEstimate(r), name:catName('exp', r.cat) + (r.note ? ' · ' + r.note : '') });
    }
  });
  data.debts.filter(x => x.kind === 'give' && !x.done && x.due && x.due <= end)
    .forEach(x => coming.push({ date: x.due, amount: x.amount, name: x.name + (x.note ? ' · ' + x.note : '') }));
  coming.sort((a, b) => a.date.localeCompare(b.date));

  const title = el('h2', { textContent: 'Upcoming expenses (30 days)' });
  if (!coming.length) return $('#upcoming').replaceChildren(title, el('small', { textContent: 'Nothing coming up. Add a repeating expense, or a “To pay” entry with a due date in Dues.' }));
  const total = coming.reduce((a, x) => a + x.amount, 0);
  const rest = openingTotal() + sum(data.tx, 'inc') - sum(data.tx, 'exp') - total;
  $('#upcoming').replaceChildren(title,
    ...coming.map(x => el('div', { className: 'row' },
      el('span', {}, x.name, el('small', { className: x.date < now ? 'bad' : '', textContent: x.date.split('-').reverse().join('-') + (x.date < now ? ' · Overdue' : x.date === now ? ' · Today' : '') })),
      el('b', { className: 'bad', textContent: (x.varies ? '≈ ' : '') + money(x.amount) }))),
    el('div', { className: 'row' }, el('span', { textContent: 'Total coming' }), el('b', { className: 'bad', textContent: money(total) })),
    el('div', { className: 'row' }, el('span', { textContent: rest < 0 ? 'Short of money by' : 'Balance after paying these' }), el('b', { className: rest < 0 ? 'bad' : 'good', textContent: money(Math.abs(rest)) })));
}

function render() {
  document.documentElement.lang = data.lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll('[data-p]').forEach(e => e.placeholder = t(e.dataset.p));
  $('#month').textContent = monthName(month, 'long');
  $('header').hidden = tab !== 'home';

  const list = inMonth(month), inc = sum(list, 'inc'), exp = sum(list, 'exp');
  $('#inc').textContent = money(inc);
  $('#exp').textContent = money(exp);
  const pct = data.savePct ?? 20, setAside = amount => Math.round(amount * pct) / 100;
  const reserve = setAside(inc);
  $('#left').textContent = money(inc - reserve - exp);
  $('#aside').textContent = pct + '% of this month\'s income';
  $('#msave').textContent = money(openingTotal() + sum(data.tx, 'inc') - sum(data.tx, 'exp')); // total balance
  if (document.activeElement !== $('#pct')) $('#pct').value = pct;
  const incomeByMonth = {};
  data.tx.filter(x => x.type === 'inc').forEach(x => incomeByMonth[x.date.slice(0, 7)] = (incomeByMonth[x.date.slice(0, 7)] || 0) + x.amount);
  $('#asave').textContent = money(Object.values(incomeByMonth).reduce((a, v) => a + setAside(v), 0));
  $('#accounts').style.cssText = 'display:flex;flex-direction:column;gap:10px';
  if (day && !day.startsWith(month)) { day = null; $('#entry').elements.date.value = today(); }
  const shown = day ? list.filter(x => x.date === day) : list;

  const rows = items => items.length ? [...items].sort((a, b) => b.date.localeCompare(a.date)).map(x => {
    const del = el('button', { type: 'button', className: 'mini', textContent: '✕', onclick: () => { if (confirm(t('del'))) { data.tx.splice(data.tx.indexOf(x), 1); commit(); } } });
    del.setAttribute('aria-label', 'Delete');
    const change = el('button', { type: 'button', className: 'mini', textContent: '✎', title: t('edit'), onclick: () => startEdit(x) });
    change.setAttribute('aria-label', t('edit'));
    return el('div', { className: 'row' }, tile(x.type, x.cat),
      el('span', {}, x.party ? x.party + ' · ' + catName(x.type, x.cat) : catName(x.type, x.cat),el('small', { textContent: x.date.slice(8) + ' ' + monthName(month, 'short') + (x.mode ? ' · ' + accName(x.mode) : '') + (x.who ? ' · ' + whoName(x.who) : '') + (x.work ? ' · ' + nameOf('work', x.work) : '') + (x.note ? ' · ' + x.note : '') })),
      el('b', { className: x.type === 'inc' ? 'good' : 'bad', textContent: (x.type === 'inc' ? '+' : '−') + money(x.amount) }), change, del);
  }) : [empty()];
  if (editing && !data.tx.includes(editing)) editing = null;
  $('#submit').textContent = t(editing ? 'update' : 'add');
  $('#cancel').hidden = !editing;
  const spentBy = {};
  list.filter(x => x.type === 'exp').forEach(x => spentBy[x.cat] = (spentBy[x.cat] || 0) + x.amount);
  const top = Object.entries(spentBy).sort((a, b) => b[1] - a[1]);
  let from = 0;
  $('#htotal').textContent = money(exp);
  $('#hpie').style.background = top.length ? 'conic-gradient(' + top.map(([id, v]) => `${colorOf('exp', id)} ${from}% ${from += v / exp * 100}%`).join(',') + ')' : 'var(--line)';
  $('#hcats').replaceChildren(...(top.length ? top.slice(0, 5).map(([id, v]) => {
    const dot = el('i', { className: 'dot' });
    dot.style.background = colorOf('exp', id);
    return el('div', { className: 'row' }, dot, el('span', { textContent: catName('exp', id) }), el('small', { textContent: Math.round(v / exp * 100) + '%' }));
  }) : [empty()]));
  $('#list').className = 'card';
  $('#list').replaceChildren(...rows(shown));

  const monthsBack = (count, skip = 0) => Array.from({ length: count }, (_, i) => shift(month, i - count + 1 - skip));
  const range = monthsBack(span).flatMap(inMonth), spent = sum(range, 'exp');
  const before = sum(monthsBack(span, span).flatMap(inMonth), 'exp');
  document.querySelectorAll('#period button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.span) === span));
  $('#savings').textContent = money(reserve); // this month's savings
  const got = sum(range, 'inc'), kept = got - spent;
  $('#psave').textContent = t('saved') + ' ' + money(kept) + (got && kept > 0 ? ' (' + Math.round(kept / got * 100) + '%)' : '');
  $('#ptotal').replaceChildren(
    el('b', { className: 'good', textContent: t('income') + ' ' + money(sum(range, 'inc')) }),
    el('b', { className: 'bad', textContent: t('expense') + ' ' + money(spent) }));
  const savedPct = got ? Math.max(0, Math.round(kept / got * 100)) : 0;
  $('#ppct').textContent = savedPct + '%';
  $('#pring').style.setProperty('--p', Math.min(100, savedPct) + '%');
  const totals = {};
  range.filter(x => x.type === 'exp').forEach(x => totals[x.cat] = (totals[x.cat] || 0) + x.amount);
  const ranked = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  $('#top').textContent = ranked.length ? catName('exp', ranked[0][0]) : t('none');
  $('#topicon').replaceChildren(ranked.length ? tile('exp', ranked[0][0]) : '');
  const diff = spent - before;
  $('#compare').textContent = diff && before ? t(diff > 0 ? 'more' : 'less').replace('{x}', money(Math.abs(diff))) : '';
  const drawPie = (type, pie, listBox, key = 'cat') => {
    const sums = {};
    range.filter(x => x.type === type).forEach(x => sums[x[key] || ''] = (sums[x[key] || ''] || 0) + x.amount);
    const parts = Object.entries(sums).sort((a, b) => b[1] - a[1]), whole = sum(range, type);
    const kind = key === 'who' ? 'who' : type;
    const color = id => colorOf(kind, id);
    const label = id => key === 'who' ? whoName(id) || 'Not mentioned' : catName(type, id);
    let start = 0;
    $(pie).parentElement.hidden = !parts.length;
    const [big, small] = $(pie).parentElement.querySelectorAll('.hole b, .hole small');
    if (parts.length) { big.textContent = Math.round(parts[0][1] / whole * 100) + '%'; small.textContent = label(parts[0][0]); }
    $(pie).style.background = 'conic-gradient(' + parts.map(([id, v]) => { const from = start; start += v / whole * 100; const to = parts.length > 1 ? Math.max(from, start - .9) : start; return `${color(id)} ${from}% ${to}%,var(--card) ${to}% ${start}%`; }).join(',') + ')';
    $(listBox).replaceChildren(...(parts.length ? parts.map(([id, v]) => {
      const meter = bar(v / whole * 100);
      meter.firstChild.style.background = color(id);
      const row = el('div', { className: 'row' }, key === 'who' ? whoTile(label(id), color(id)) : tile(type, id), el('span', {}, label(id), el('small', { textContent: Math.round(v / whole * 100) + '%' }), meter), el('b', { textContent: money(v) }));
      row.style.setProperty('--c', color(id));
      return row;
    }) : [empty()]));
  };
  drawPie('exp', '#pie', '#cats');
  drawPie('exp', '#whopie', '#whocats', 'who');
  drawPie('inc', '#incpie', '#inccats');

  const shownMonths = span === 1 ? 6 : span;
  $('#charttitle').textContent = t(shownMonths === 3 ? 'three' : shownMonths === 12 ? 'year' : 'six');
  const six = monthsBack(shownMonths).map(m => { const l = inMonth(m); return { m, inc: sum(l, 'inc'), exp: sum(l, 'exp') }; });
  $('#chart').replaceChildren(...areaChart(six));
  $('#pspent').textContent = money(spent);

  const limit = Math.max(0, inc - reserve);
  $('#limitlabel').textContent = !limit ? 'Monthly limit' : exp > limit ? 'Over the monthly limit by' : 'Left in monthly limit';
  $('#limitleft').textContent = limit ? money(Math.abs(limit - exp)) : 'No income yet';
  $('#limitinfo').textContent = limit ? 'Spent ' + money(exp) + ' of ' + money(limit) + ' (income − savings)' : 'The limit is set from your income minus savings';
  $('#limitbar').hidden = !limit;
  $('#limitbar').firstElementChild.style.width = limit ? Math.min(100, exp / limit * 100) + '%' : '0';
  const balanceOf = id => (data.opening?.[id] || 0) + sum(data.tx.filter(x => x.mode === id), 'inc') - sum(data.tx.filter(x => x.mode === id), 'exp');
  // a removed account keeps its card while it still holds money
  $('#accounts').replaceChildren(...items('acc').filter(i => !i.off || balanceOf(i.id)).map(({ id: mode, name }) => {
    const now = list.filter(x => x.mode === mode);
    const card = el('div', { className: 'card' },
      el('small', {}, ...(logoOf(mode) ? [el('img', { className: 'logo', src: logoOf(mode), alt: '' }), ' '] : []), name + ' · ' + t('balance')),
      el('strong', { textContent: money(balanceOf(mode)) }),
      openingField(mode),
      el('small', { textContent: monthName(month, 'long') }),
      el('div', { className: 'flows' }, ...['inc', 'exp'].map(k => el('div', {}, el('small', { textContent: t(k === 'inc' ? 'income' : 'expense') }), el('b', { textContent: money(sum(now, k)) })))));
    card.dataset.art = logoOf(mode) || (mode === 'cash' ? 'cash' : 'other');
    card.dataset.letter = name.charAt(0).toUpperCase();
    if (logoOf(mode)) card.style.setProperty('--logo', `url(${logoOf(mode)})`);
    return card;
  }));

  const type = $('#entry').elements.type.value;
  $('#manage').hidden = !managing;
  $('#manage-toggle').setAttribute('aria-expanded', managing === 'cat');
  $('#acc-toggle').setAttribute('aria-expanded', managing === 'acc');
  $('#manage').replaceChildren(...(!managing ? [] : managing === 'acc' ? [el('div', { className: 'card' }, ...listEditor('acc', 'Accounts'))] : [['expense', ['exp', 'cat'], ['who', 'who']], ['income', ['inc', 'inc'], ['work', 'work']]].map(([title, ...kinds]) => el('div', { className: 'card' }, el('h2', { textContent: t(title) }), ...kinds.flatMap(([k, label]) => listEditor(k, t('l' + label)))))));
  if (managing) $('#manage').append(el('button', { type: 'button', className: 'primary', textContent: t('apply'), onclick: applyLists }));
  const nowMonth = today().slice(0, 7);
  // each reminder falls due every `every` months, counted from the first bill
  const monthNo = m => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7));
  const dueMonth = r => shift(r.from, Math.floor((monthNo(nowMonth) - monthNo(r.from)) / (r.every || 1)) * (r.every || 1));
  const pending = data.repeats.filter(r => r.from <= nowMonth && !data.tx.some(x => x.rid === r.id && x.date.slice(0, 7) >= dueMonth(r))).sort((a, b) => dueMonth(a).localeCompare(dueMonth(b)) || a.dom - b.dom);
    $('#remind').hidden = !pending.length;
  $('#remind').replaceChildren(el('h2', { textContent: t('remind') }), ...pending.map(r => {
    const due = dueMonth(r), dom = Math.min(r.dom, new Date(Date.UTC(Number(due.slice(0, 4)), Number(due.slice(5)), 0)).getUTCDate()), late = due < nowMonth || dom <= Number(today().slice(8));
    // filled with the expected amount; type the figure on the bill before pressing Paid
    const actual = el('input', { type: 'number', inputMode: 'decimal', min: '0.01', step: '0.01', value: billEstimate(r).amount, ariaLabel: t('amount'), title: t('amount'), style: 'width:90px;flex:none' });
    const paid = el('button', { type: 'button', textContent: t('paid'), onclick: () => {
      const amount = Number(actual.value);
      if (!(amount > 0)) return actual.focus();
      data.tx.push({ type: 'exp', amount,cat: r.cat, mode: r.mode, who: r.who, work: '', note: r.note, date: today(), rid: r.id });
      commit();
    } });
    const stop = el('button', { type: 'button', textContent: '✕', onclick: () => { if (confirm(t('stoprepeat'))) { data.repeats.splice(data.repeats.indexOf(r), 1); commit(); } } });
    return el('div', { className: 'row' },
      el('span', {}, catName('exp', r.cat) + (r.note ? ' · ' + r.note : ''), el('small', { className: late ? 'bad' : '', textContent: dom + ' ' + monthName(due, 'short') + ' ' + due.slice(0, 4) + (r.mode ? ' · ' + accName(r.mode) : '') + (r.who ? ' · ' + whoName(r.who) : '') })),
      actual, paid, stop);
  }));

  renderUpcoming(monthNo);

  const owed = kind =>data.debts.filter(x => x.kind === kind && !x.done).reduce((a, x) => a + x.amount, 0);
  $('#dsum').replaceChildren(...[['get', 'toget', 'good'], ['give', 'togive', 'bad']].map(([kind, label, cls]) =>
    el('div', { className: 'row' }, el('span', { textContent: t(label) }), el('b', { className: cls, textContent: money(owed(kind)) }))));
  $('#dlist').className = 'card';
  $('#dlist').replaceChildren(...(data.debts.length ? [...data.debts].sort((a, b) => !!a.done - !!b.done || (a.due || '9').localeCompare(b.due || '9')).map(x => {
    const tick = el('button', { textContent: '✓', title: t('settle'), onclick: () => { x.done = !x.done; commit(); } });
    tick.setAttribute('aria-label', t('settle'));
    const del = el('button', { textContent: '✕', onclick: () => { if (confirm(t('del'))) { data.debts.splice(data.debts.indexOf(x), 1); commit(); } } });
    const dmy = s => s.split('-').reverse().join('-');
    const info = t(x.kind === 'get' ? 'toget' : 'togive') + (x.mode ? ' · ' + accName(x.mode) : '') + (x.date ? ' · ' + dmy(x.date) : '') + (x.due ? ' · ' + t('dueshort') + ' ' + dmy(x.due) : '') + (x.note ? ' · ' + x.note : '') + (x.done ? ' · ' + t('settled') : '');
    return el('div', { className: 'row' + (x.done ? ' settled' : '') },
      el('span', {}, x.name, el('small', { textContent: info })),
      el('b', { className: x.kind === 'get' ? 'good' : 'bad', textContent: money(x.amount) }), tick, del);
  }) : [empty()]));

  dateButtons();

  $('#free').textContent = money(available());
  const open = data.goals.filter(g => !g.done), needed = open.reduce((a, g) => a + Math.max(0, g.cost - g.saved), 0);
  $('#wishnote').textContent = available() < 0 ? 'Fill the bucket: add income or the amount you already have'
    : open.length ? '✨ ' + open.length + (open.length > 1 ? ' wishes' : ' wish') + ' waiting · ' + money(needed) + ' to go'
    : '✨ Make your first wish below';
  $('#goals').style.cssText = 'display:flex;flex-direction:column;gap:10px';
  $('#goals').replaceChildren(...data.goals.map(g => {
    const rest = Math.max(0, g.cost - g.saved);
    const [y, m] = g.by.split('-').map(Number), now = today();
    const months = g.by ? Math.max(1, (y - now.slice(0, 4)) * 12 + (m - now.slice(5, 7)) + 1) : 0;
    const info = money(g.saved) + ' / ' + money(g.cost) + (months && rest && !g.done ? ' · ' + money(Math.ceil(rest / months)) + ' / ' + t('permonth') : '');
    const remove = el('button', { textContent: '✕', onclick: () => { if (confirm(t('del'))) { data.goals.splice(data.goals.indexOf(g), 1); commit(); } } });
    const card = el('div', { className: 'card' },
      el('div', { className: 'row' }, el('span', {}, el('h2', { textContent: g.name }), el('small', { textContent: info })), remove),
      bar(g.saved / g.cost * 100));
    if (g.done) card.append(el('b', { className: 'good', textContent: t('done') }));
    else if (rest) {
      const input = el('input', { type: 'number', inputMode: 'decimal', min: '1', placeholder: t('amount') });
      card.append(el('div', { className: 'row' }, input, el('button', { textContent: '+', ariaLabel: t('put'), title: t('put'), style: PLUS_STYLE, onclick: () => {
        const v = Math.min(Number(input.value), rest);
        if (!(v > 0)) return;
        if (v > available()) return alert(t('short'));
        g.saved += v; commit();
      } })));
    } else card.append(el('button', { className: 'primary', textContent: t('finish'), onclick: () => { g.done = true; commit(); } }));
    return card;
  }));
}

$('#entry').addEventListener('change', e => { if (e.target.name === 'type' || e.target.name === 'cat') fillCats(); if (e.target.name === 'type') render(); });
const openManage = which => { managing = managing === which ? false : which; render(); if (managing) $('#manage').scrollIntoView({ behavior: 'smooth' }); };
$('#manage-toggle').onclick = () => openManage('cat');
$('#acc-toggle').onclick = () => openManage('acc');
// ---------- scan a shop bill: read the total and date from a photo, then the user checks and presses Add ----------
// The reader (Tesseract.js) runs inside the browser; the photo is not sent anywhere.
function parseBill(text, todayIso) {
  const lines = text.split('\n').map(l => l.replace(/(\d)\s*([.,])\s*(?=\d)/g, '$1$2').trim()).filter(Boolean);
  const numbers = l => (l.match(/\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?/g) || []).map(n => Number(n.replace(/,/g, ''))).filter(n => n > 0 && n < 10000000);
  // the most certain wording first; "sub total" and item counts are never the bill total
  const wanted = [/grand\s*total|net\s*(amount|payable|total)|amount\s*payable|bill\s*amount|total\s*(amount|payable)/i, /\btotal\b/i, /\b(amount|amt|cash|paid)\b/i];
  const not = /sub\s*-?\s*total|total\s*(qty|quantity|items?|discount|savings?|gst|tax|cgst|sgst)|balance|change|tendered|you\s*saved/i;
  // UPI receipts (GPay): "Payment of X35 completed", where the reader turns the rupee sign into some other symbol.
  // A symbol is required: a rupee sign misread as a digit would give a wrong amount, so that is left blank.
  const upi = text.match(/payment\s+of\s*(?:rs\.?|[^\sa-z0-9])\s*(\d[\d,]*(?:\.\d{1,2})?)\s+(?:completed|successful)/i);
  let amount = upi ? Number(upi[1].replace(/,/g, '')) : 0;
  // GPay also shows the amount alone in large figures above "Completed" (the only place on received money)
  const isUpi = /\bUPI\b|google\s*pay|paid to|banking name/i.test(text);
  if (!amount && isUpi) {
    const end = lines.findIndex(l => /completed|\b20\d\d\b/i.test(l));
    const big = lines.slice(0, Math.max(0, end)).map(l => l.match(/^[^\w\s+]{0,2}\s*(\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?|\d{1,6}(?:\.\d{1,2})?)$/)?.[1]).find(Boolean);
    if (big) amount = Number(big.replace(/,/g, ''));
  }
  for (const word of amount ? [] : wanted) {
    const hits = lines.filter(l => word.test(l) && !not.test(l)).map(l => numbers(l).pop()).filter(Boolean);
    if (hits.length) { amount = hits[hits.length - 1]; break; }
  }
  // no such words: the largest figure written with paise
  if (!amount) amount = Math.max(0, ...lines.flatMap(l => (l.match(/\d[\d,]*\.\d{2}\b/g) || []).map(n => Number(n.replace(/,/g, '')))));

  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const iso = (y, m, d) => {
    y = Number(y) < 100 ? 2000 + Number(y) : Number(y);
    const t = new Date(Date.UTC(y, m - 1, d));
    if (y < 2015 || t.getUTCMonth() !== m - 1) return '';
    const s = t.toISOString().slice(0, 10);
    return s <= todayIso ? s : '';
  };
  let date = '';
  for (const l of lines) {
    let m;
    if ((m = l.match(/\b(20\d\d)[-\/.](\d{1,2})[-\/.](\d{1,2})\b/))) date = iso(m[1], Number(m[2]), Number(m[3]));
    if (!date && (m = l.match(/\b(\d{1,2})[-\/.](\d{1,2})[-\/.](20\d\d|\d\d)\b/))) date = iso(m[3], Number(m[2]), Number(m[1]));
    if (!date && (m = l.match(/\b(\d{1,2})[-\s]?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[-\s,]*(20\d\d|\d\d)\b/i))) date = iso(m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, Number(m[1]));
    if (date) break;
  }
  return { amount, date };
}

const loadScript = src => new Promise((ok, no) => {
  const s = el('script', { src, onload: ok, onerror: () => { s.remove(); no(new Error('missing')); } });
  document.head.append(s);
});
let reader = null;
async function readText(file, progress) {
  if (!window.Tesseract) await loadScript('ocr.min.js');
  reader = reader || window.Tesseract.createWorker('eng', 1, {
    workerPath: 'ocr-worker.min.js', corePath: 'ocr-core.wasm.js', langPath: '.', workerBlobURL: false,
    logger: m => { if (m.status === 'recognizing text') progress(Math.round(m.progress * 100)); }
  }).catch(e => { reader = null; throw e; });
  return (await (await reader).recognize(file)).data.text;
}
// the same picture at another width, or with light and dark swapped, is often read differently
async function redraw(file, width, invert) {
  const img = await createImageBitmap(file);
  const c = el('canvas', { width, height: Math.round(img.height * width / img.width) }), g = c.getContext('2d');
  if (invert) g.filter = 'grayscale(1) invert(1)';
  g.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok));
}
// amount buttons under the scan message
function scanChoices(choices) {
  const choose = n => () => { $('#entry').elements.amount.value = n; scanSay('Check the amount and date, then press Add.'); };
  if (choices.length) $('#scanmsg').append(el('span', { className: 'scanpick' }, ...choices.map(n => el('button', { type: 'button', textContent: money(n), onclick: choose(n) }))));
}
// No amount: offer what the payment line may say, and show what was read.
// The reader can take the rupee sign for a digit, so "335" offers 35 and 335 for the user to choose.
function scanHelp(texts) {
  const seen = texts.map(x => x.match(/payment\s+of\D{0,3}?(\d[\d,]*(?:\.\d{1,2})?)\s+(?:completed|successful)/i)?.[1].replace(/,/g, '')).filter(Boolean);
  const choices = [...new Set(seen.flatMap(n => [n.slice(1), n]).map(Number).filter(n => n > 0))].slice(0, 4);
  scanChoices(choices);
  $('#scanmsg').append(el('details', {}, el('summary', { textContent: 'Show what was read' }), el('pre', { textContent: texts[0].trim() || '(nothing)' })));
}
// the card line of a UPI receipt: a bank name and the last four digits of the account
// the reader can slip on the card line ("Punieb National Bank 008s"), so allow for that
const bankLine = text => text.split('\n').filter(l => /ba[nr]k\W{0,3}[a-z ]*\d{3}\w\b/i.test(l)).join(' ').replace(/\bn[aeo]t[il]on\w*\W{0,3}ba[nr]k/gi, 'Punjab National Bank');
// money received is headed "From Name"; the "From: Name" further down every receipt has a colon
const isReceived = text => /^\W*received from\b/im.test(text) || /\bUPI\b|google\s*pay/i.test(text) && /^\W*From\s+\w/m.test(text);
// A UPI receipt names the user's bank: pick the account of that bank.
// Paper bills are left alone, and so is the choice when no account or more than one fits.
function scanAccount(text) {
  const all = text.replace(/\S*@\S+/g, '@').replace(/\s+/g, ' '); // ids like x@okicici are not the user's bank
  if (!/\bUPI\b|google\s*pay|payment of/i.test(all)) return;
  const fits = part => items('acc').filter(a => !a.off && BANK_LOGOS.some(([bank]) => bank.test(a.name) && bank.test(part)));
  // "Punjab National Bank 0085" is the user's own account; on received money "From:" is the other person's
  let found = fits(bankLine(text));
  if (!found.length && !isReceived(text)) found = fits(all.match(/From:[^@]{0,120}/i)?.[0] || '');
  if (!found.length && !isReceived(text)) found = fits(all);
  const radio = found.length === 1 && [...$('#modes').querySelectorAll('input')].find(i => i.value === found[0].id);
  if (radio) radio.checked = true;
}
// who it was: "From Name" on money received, "To Name" on money paid
function receiptName(text) {
  // the success screen has the name on the line under "Paid to" or "Received from"
  const under = text.match(/^\W*(paid to|received from)\s*\n\s*([A-Za-z][^\n(]*)/im);
  if (under) return ((/^paid/i.test(under[1]) ? 'To ' : 'From ') + under[2].trim()).slice(0, 60);
  if (!/\bUPI\b|google\s*pay/i.test(text)) return '';
  const head = isReceived(text) ? 'From' : 'To';
  const m = text.match(new RegExp('^\\W*' + head + '\\s+([A-Za-z][^\\n(]*)', 'm')) || text.match(new RegExp('^\\W*' + head + ':\\s*([A-Za-z][^\\n(]*)', 'm'));
  return m ? (head + ' ' + m[1].trim()).slice(0, 60) : '';
}
// a note typed by the user is kept; one filled by an earlier scan is replaced
let scannedNote = '';
function scanNote(text) {
  const note = $('#entry').elements.note;
  if (note.value && note.value !== scannedNote) return;
  note.value = scannedNote = receiptName(text);
}
// Turn a tilted photo level: at the right angle the lines of text fall into the fewest rows.
async function straighten(file) {
  const img = await createImageBitmap(file), w = 500, h = Math.round(img.height * w / img.width);
  const small = el('canvas', { width: w, height: h }), s = small.getContext('2d', { willReadFrequently: true });
  s.drawImage(img, 0, 0, w, h);
  const px = s.getImageData(0, 0, w, h).data, edges = [];
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) {
    if (Math.abs(px[(y * w + x) * 4 + 1] - px[((y - 1) * w + x) * 4 + 1]) > 40) edges.push(x, y);
  }
  let best = 0, top = 0;
  for (let deg = -15; deg <= 15; deg++) {
    const sin = Math.sin(deg * Math.PI / 180), cos = Math.cos(deg * Math.PI / 180), rows = new Float64Array(h + w);
    for (let i = 0; i < edges.length; i += 2) rows[Math.round(edges[i] * sin + edges[i + 1] * cos) + (w >> 1)]++;
    const score = rows.reduce((a, n) => a + n * n, 0) * (deg ? 1 : 1.02); // a level picture is left alone
    if (score > top) { top = score; best = deg; }
  }
  if (!best) return file;
  const c = el('canvas', { width: img.width, height: img.height }), g = c.getContext('2d');
  g.fillStyle = 'rgb(' + px[0] + ',' + px[1] + ',' + px[2] + ')';
  g.fillRect(0, 0, c.width, c.height);
  g.translate(c.width / 2, c.height / 2);
  g.rotate(best * Math.PI / 180);
  g.drawImage(img, -img.width / 2, -img.height / 2);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .95));
}
// GPay's large figures are often skipped when the whole page is read, and the rupee sign in front of
// them gets read as a digit. So find the tallest line between the "From/To Name" heading and
// "Completed", drop its first shape (always the rupee sign) and read only the digits after it.
async function readBig(file) {
  const wide = await redraw(file, 1000, false);
  const data = (await (await reader).recognize(wide)).data;
  const head = data.lines.find(l => /^\W*(from|to)\s+\w/i.test(l.text));
  let done = head && data.lines.find(l => l.bbox.y0 > head.bbox.y1 && /completed/i.test(l.text));
  const paid = !done && data.lines.find(l => /^\W*(paid to|received from)/i.test(l.text));
  if (!done && !paid) return 0;
  const img = await createImageBitmap(wide);
  const top = paid ? Math.max(0, paid.bbox.y0 - 300) : head.bbox.y1, W = 700, H = (paid || done).bbox.y0 - top, X = 150;
  if (H < 20) return 0;
  const src = el('canvas', { width: W, height: H }), s = src.getContext('2d', { willReadFrequently: true });
  s.drawImage(img, X, top, W, H, 0, 0, W, H);
  const px = s.getImageData(0, 0, W, H).data, lum = i => px[i * 4] * .3 + px[i * 4 + 1] * .6 + px[i * 4 + 2] * .1;
  const back = [...Array(W).keys()].map(i => lum(i * Math.floor(W * H / W))).sort((a, b) => a - b)[W >> 1];
  const ink = (x, y) => Math.abs(lum(y * W + x) - back) > 70;
  // runs of rows (or columns) that have ink in them
  const runs = (n, has) => { const out = []; for (let i = 0, from = -1; i <= n; i++) { if (i < n && has(i)) { if (from < 0) from = i; } else if (from >= 0) { out.push([from, i]); from = -1; } } return out; };
  const [y0, y1] = runs(H, y => { for (let x = 0; x < W; x++) if (ink(x, y)) return true; return false; }).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0] || [0, 0];
  if (y1 - y0 < 30) return 0;
  const cols = runs(W, x => { for (let y = y0; y < y1; y++) if (ink(x, y)) return true; return false; }).filter(c => c[1] - c[0] > 3);
  if (cols.length < 2) return 0;
  const from = cols[1][0] - 4, to = cols[cols.length - 1][1] + 4, h = y1 - y0, found = [];
  for (const height of [60, 90]) {
    const k = height / h, c = el('canvas', { width: Math.round((to - from) * k) + 60, height: height + 60 }), g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.filter = back < 128 ? 'grayscale(1) invert(1) contrast(1.8)' : 'grayscale(1) contrast(1.8)';
    g.drawImage(src, from, y0, to - from, h, 30, 30, (to - from) * k, height);
    const text = (await (await reader).recognize(await new Promise(ok => c.toBlob(ok)))).data.text.trim().replace(/\s+/g, '');
    if (/^(\d{1,3}(,\d{2,3})+|\d{1,7})(\.\d\d)?$/.test(text)) found.push(Number(text.replace(/,/g, '')));
  }
  return found.length && found.every(n => n === found[0]) ? found[0] : 0;
}
const scanSay = text => { const p = $('#scanmsg'); p.textContent = text; p.hidden = !text; };
$('#scan').onchange = async e => {
  const picked = e.target.files[0];
  e.target.value = '';
  if (!picked) return;
  scanSay('Reading the bill...');
  try {
    const file = await straighten(picked);
    const progress = n => scanSay('Reading the bill... ' + n + '%');
    const texts = [await readText(file, progress)];
    const found = parseBill(texts[0], today());
    let sure = false;
    if (/\bUPI\b|google\s*pay|completed|transaction|paid to|banking name/i.test(texts[0])) {
      const big = await readBig(file);
      if (big) { found.amount = big; sure = true; }
    }
    // no total, or a UPI receipt whose bank line was missed: read it again another way
    for (const [width, invert] of [[1080, false], [1000, true], [540, true]]) {
      const upi = texts.some(x => /\bUPI\b|google\s*pay|completed|transaction/i.test(x)); // the "Paid to" screen names no bank
      if (found.amount && (!upi || texts.some(x => BANK_LOGOS.some(([bank]) => bank.test(bankLine(x)))))) break;
      texts.push(await readText(await redraw(file, width, invert), progress));
      const again = parseBill(texts[texts.length - 1], today());
      found.amount = found.amount || again.amount;
      found.date = found.date || again.date;
    }
    const received = texts.some(isReceived), f = $('#entry').elements;
    if (found.amount || found.date) {
      f.type.value = received ? 'inc' : 'exp';
      fillCats();
      render();
    }
    if (found.amount) f.amount.value = found.amount;
    if (found.date) { f.date.value = found.date; dateButtons(); }
    scanSay(found.amount && found.date ? (received ? 'Money received. Check Income, amount, date and account, then press Add.' : 'Check the amount and date, then press Add.')
      : found.amount ? 'No date found. Check the amount, pick the date, then press Add.'
      : found.date ? 'No total found. Type the amount, check the date, then press Add.'
      : 'Could not read this bill. Take the photo flat, in good light, or type it in.');
    if (!found.amount) scanHelp(texts);
    // the reader can take the rupee sign for a 2, 3 or 7 in the large figures: let the user pick
    else if (!sure && texts.some(x => /google\s*pay|\bUPI\b|completed|paid to|banking name/i.test(x)) && /^[237][1-9]/.test(String(found.amount)) && !/payment\s+of\s*\W/i.test(texts.join('\n'))) scanChoices([Number(String(found.amount).slice(1)), found.amount]);
    scanAccount(texts.join('\n'));
    scanNote(texts[0]);
  } catch {
    scanSay('The bill reader could not start. Type the amount in.');
  }
};
// A photo or screenshot shared to Nidhi from another app is scanned straight away.
// It is removed only after reading, so a reload for an app update does not lose it.
async function scanShared() {
  if (!new URLSearchParams(location.search).has('shared') || !window.caches) return;
  const box = await caches.open('shared-bill'), hit = await box.match('bill');
  if (hit) {
    $('#scanrow').scrollIntoView({ block: 'center' });
    await $('#scan').onchange({ target: { files: [await hit.blob()], value: '' } });
    await box.delete('bill');
  }
  history.replaceState(null, '', location.pathname);
}
// Scan bill opens a camera inside the app, with Gallery on the same screen
function openCamera() {
  let stream = null, closed = false;
  const video = el('video', { muted: true, playsInline: true, autoplay: true });
  const note = el('p', { role: 'status', textContent: 'Starting the camera...' });
  const close = () => {
    closed = true;
    stream?.getTracks().forEach(track => track.stop());
    $('#camera')?.remove();
  };
  const shot = el('button', { type: 'button', className: 'shutter', ariaLabel: 'Take photo', disabled: true, onclick: () => {
    const c = el('canvas', { width: video.videoWidth, height: video.videoHeight });
    c.getContext('2d').drawImage(video, 0, 0);
    c.toBlob(blob => {
      close();
      $('#scan').onchange({ target: { files: [blob], value: '' } });
    }, 'image/jpeg', .92);
  } });
  document.body.append(el('div', { id: 'camera' }, video, note, el('div', { className: 'camrow' },
    el('button', { type: 'button', textContent: 'Gallery', onclick: () => { close(); $('#scan').click(); } }),
    shot,
    el('button', { type: 'button', textContent: 'Close', onclick: close }))));
  const failed = () => { note.textContent = 'Camera is not available. Allow it, or use Gallery.'; };
  if (!navigator.mediaDevices?.getUserMedia) return failed();
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 2560 }, height: { ideal: 1440 } } }).then(s => {
    stream = s;
    if (closed) return close();
    video.srcObject = s;
    video.onloadedmetadata = () => { note.textContent = 'Keep the bill flat and fill the screen'; shot.disabled = false; };
  }, failed);
}
$('#scanrow label').onclick = e => {
  if (e.target === $('#scan')) return; // Gallery opens the file chooser itself
  e.preventDefault();
  openCamera();
};
$('#entry').onsubmit = e => {
  e.preventDefault();
  const f = e.target.elements, amount = Number(f.amount.value);
  if (!(amount > 0)) return;
  const entry = { type: f.type.value, amount, cat: f.cat.value, mode: f.mode.value,who: f.type.value === 'exp' ? f.who.value : '',work: f.type.value === 'inc' ? f.work.value : '', note: f.note.value.trim(), date: f.date.value };
  const at = data.tx.indexOf(editing);
  // link the entry to its monthly reminder, or drop the reminder when unticked
  const rid = editing?.rid, others = data.repeats.filter(r => r.id !== rid);
  const every = Number(f.repeat.value), old = data.repeats.find(r => r.id === rid);
  // with earlier payments on record, keep the cycle where it started
  const keep = old && (old.every || 1) === every && data.tx.filter(x => x.rid === rid).length > 1;
  if (entry.type === 'exp' && every) {
    entry.rid = rid || Date.now().toString(36);
    data.repeats = [...others, { id: entry.rid, amount, cat: entry.cat, mode: entry.mode, who: entry.who, note: entry.note, every, from: keep ? old.from : entry.date.slice(0, 7), dom: keep ? old.dom : Number(entry.date.slice(8)) }];
  } else data.repeats = others;
  if (at >= 0) data.tx[at] = entry; else data.tx.push(entry);
  f.repeat.value = '0';
  editing = null;
  managing = false;
  month =f.date.value.slice(0, 7);
  if (day) day = f.date.value;
  f.amount.value = f.note.value = '';
  commit();
};
$('#debt').onsubmit = e => {
  e.preventDefault();
  const f = e.target.elements, name = f.name.value.trim(), amount = Number(f.amount.value);
  if (!name || !(amount > 0)) return;
  data.debts.push({ kind: f.kind.value, name, amount, mode: f.mode.value, date: f.date.value, due: f.due.value, note: f.note.value.trim() });
  f.name.value = f.amount.value = f.due.value = f.note.value = '';
  picking = null;
  commit();
};
$('#goal').onsubmit = e => {
  e.preventDefault();
  const f = e.target.elements, name = f.name.value.trim(), cost = Number(f.cost.value);
  if (!name || !(cost > 0)) return;
  data.goals.push({ name, cost, saved: 0, by: f.by.value });
  e.target.reset();
  f.by.value = '';
  picking = null;
  commit();
};
document.querySelectorAll('#period button').forEach(b => b.onclick = () => { span = Number(b.dataset.span); render(); });
$('#pct').onchange = e => {
  const v = Number(e.target.value);
  if (e.target.value !== '' && v >= 0 && v <= 100) { data.savePct = v; e.target.blur(); commit(); } else render();
};
$('#cancel').onclick =() => {
  stopEdit();
  picking = null;
  render();
};
const setTheme = name => {
  document.documentElement.dataset.theme = name;
  $('meta[name=theme-color]').content = name === 'light' ? '#f6f4fb' : '#121022';
  $('#theme').checked = name === 'dark';
};
setTheme(localStorage.getItem('nidhi-theme') === 'light' ? 'light' : 'dark');
$('#theme').onchange = e => { const name = e.target.checked ? 'dark' : 'light'; localStorage.setItem('nidhi-theme', name); setTheme(name); };
$('#prev').onclick = () => { month = shift(month, -1); render(); };
$('#next').onclick = () => { month = shift(month, 1); render(); };
document.querySelectorAll('nav button, #gear').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('section').forEach(s => s.hidden = s.id !== (b.dataset.tab || 'settings'));
  tab = b.dataset.tab || 'settings';
  const home = tab === 'home';
  ['#prev', '#next'].forEach(s => $(s).style.visibility = home ? '' : 'hidden');
  if (!home) { month = today().slice(0, 7); picking = null; }
  render();
  scrollTo(0, 0);
});
$('#export').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  el('a', { href: url, download: 'nidhi-backup-' + today() + '.json' }).click();
  URL.revokeObjectURL(url);
};
$('#reset').onclick = () => {
  if (!confirm('Delete all income, expense and dues entries, and set every amount to 0? This cannot be undone. Save a backup first if you may need them.')) return;
  data.tx = []; data.debts = []; data.opening = {}; data.limit = 0;
  data.goals.forEach(g => { g.saved = 0; delete g.done; });
  editing = null; day = null;
  stopEdit();
  commit();
};
$('#import').onchange =async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (!valid(d)) throw 0;
    if (confirm(t('replace'))) { data = upgrade({ tx: d.tx, goals: d.goals, debts: d.debts, savePct: d.savePct, limit: d.limit,opening: d.opening, lists: d.lists, repeats: d.repeats, lang: 'en' }); fillCats(); commit(); }
  } catch { alert(t('badfile')); }
};

$('#entry').elements.date.value = $('#debt').elements.date.value = today();
fillCats();
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // when a new version takes over, reload once so the new files show straight away
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(reg => reg.update()).catch(() => {});
}

// ---------- app lock: a 4-digit PIN, and the phone's own fingerprint check ----------
// It keeps others out of the screen; the entries themselves are not encrypted.
// Kept under its own key, so backup and restore never carry the PIN to another phone.
const LOCK_KEY = 'nidhi-lock';
const lockRead = () => { try { return JSON.parse(localStorage.getItem(LOCK_KEY)); } catch { return null; } };
const lockWrite = v => v ? localStorage.setItem(LOCK_KEY, JSON.stringify(v)) : localStorage.removeItem(LOCK_KEY);
const toText = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const toBytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const random = n => crypto.getRandomValues(new Uint8Array(n));
async function pinHash(pin, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return toText(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: toBytes(salt), iterations: 100000 }, key, 256));
}
const pinBox = label => el('input', { type: 'password', inputMode: 'numeric', maxLength: 4, autocomplete: 'off', placeholder: label, ariaLabel: label });

async function fingerprintReady() {
  return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
}
async function addFingerprint() {
  const made = await navigator.credentials.create({ publicKey: {
    challenge: random(32), rp: { name: 'Nidhi' }, user: { id: random(16), name: 'Nidhi', displayName: 'Nidhi' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000
  } });
  return toText(made.rawId);
}
const askFingerprint = id => navigator.credentials.get({ publicKey: {
  challenge: random(32), allowCredentials: [{ type: 'public-key', id: toBytes(id) }], userVerification: 'required', timeout: 60000
} });

const shut = on => document.querySelectorAll('body > header, body > main, body > nav').forEach(e => e.inert = on);
let wrong = 0, waitUntil = 0;
function showLock() {
  const lock = lockRead();
  if (!lock || $('#lock')) return;
  const pin = pinBox('PIN'), note = el('p', { role: 'status' });
  const open = () => { wrong = 0; $('#lock').remove(); shut(false); };
  pin.oninput = async () => {
    if (pin.value.length < 4) return;
    const typed = pin.value;
    pin.value = '';
    if (Date.now() < waitUntil) { note.textContent = 'Wait a little, then try again.'; return; }
    if (await pinHash(typed, lock.salt) === lock.hash) return open();
    if (++wrong >= 5) { waitUntil = Date.now() + 30000; wrong = 0; note.textContent = 'Too many tries. Wait 30 seconds.'; }
    else note.textContent = 'Wrong PIN';
  };
  const box = el('div', {}, el('img', { src: 'icon.svg', alt: '' }), el('h2', { textContent: 'Nidhi is locked' }), pin, note);
  const finger = () => askFingerprint(lock.cred).then(open, () => { note.textContent = 'Fingerprint not read. Use the PIN.'; });
  if (lock.cred) box.append(el('button', { type: 'button', textContent: 'Use fingerprint', onclick: finger }));
  document.body.append(el('div', { id: 'lock' }, box));
  shut(true);
  if (lock.cred) finger(); else pin.focus();
}

function lockCard() {
  const card = $('#lockcard'), lock = lockRead();
  const note = el('p', { role: 'status' });
  const first = pinBox(lock ? 'New PIN' : '4-digit PIN'), again = pinBox('PIN again');
  const save = el('button', { type: 'button', textContent: lock ? 'Change PIN' : 'Turn on lock', onclick: async () => {
    if (!/^\d{4}$/.test(first.value)) { note.textContent = 'Type 4 digits.'; return; }
    if (first.value !== again.value) { note.textContent = 'The two PINs are not the same.'; return; }
    const salt = toText(random(16));
    lockWrite({ salt, hash: await pinHash(first.value, salt), cred: lock?.cred || null });
    lockCard();
  } });
  card.replaceChildren(el('h2', { textContent: 'App lock' }),
    el('p', { textContent: lock ? 'Lock is on.' : 'Ask for a PIN when Nidhi opens. If you forget the PIN, the entries on this phone cannot be opened, so save a backup first.' }),
    first, again, save, note);
  if (!lock) return;
  const finger = el('button', { type: 'button', textContent: lock.cred ? 'Stop using fingerprint' : 'Use fingerprint', onclick: async () => {
    try {
      lockWrite({ ...lockRead(), cred: lock.cred ? null : await addFingerprint() });
      lockCard();
    } catch { note.textContent = 'Fingerprint was not set up.'; }
  } });
  finger.hidden = !lock.cred;
  if (!lock.cred) fingerprintReady().then(ok => { finger.hidden = !ok; });
  card.append(finger, el('button', { type: 'button', textContent: 'Turn off lock', onclick: () => {
    if (confirm('Turn off the app lock?')) { lockWrite(null); lockCard(); }
  } }));
}
// lock again after two minutes away; shorter trips (camera, file picker) stay open
let leftAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leftAt = Date.now();
  else if (leftAt && Date.now() - leftAt > 120000) showLock();
});
lockCard();
showLock();
scanShared();
