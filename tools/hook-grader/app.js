import { grade, rewrites } from './grader.js';

// TODO: replace '#' with your real checkout links (Gumroad product URL / Polar checkout URL).
const GUMROAD_URL = '#';
const POLAR_URL = '#';
const FREE_PER_DAY = 3;
const KEY = 'hookgrader-usage';

const $ = (id) => document.getElementById(id);
$('gumroad').href = GUMROAD_URL;
$('polar').href = POLAR_URL;

const today = () => new Date().toISOString().slice(0, 10);
function used() {
  try {
    const u = JSON.parse(localStorage.getItem(KEY) || '{}');
    return u.date === today() ? u.count : 0;
  } catch { return 0; }
}
function bump() {
  try { localStorage.setItem(KEY, JSON.stringify({ date: today(), count: used() + 1 })); } catch {}
}
const showLeft = () => { $('left').textContent = `${Math.max(0, FREE_PER_DAY - used())} free grades left today`; };

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };

$('grade').addEventListener('click', () => {
  const text = $('input').value;
  if (!text.trim()) { $('input').focus(); return; }
  if (used() >= FREE_PER_DAY) { $('result').hidden = true; $('paywall').hidden = false; return; }
  bump(); showLeft();

  const r = grade(text);
  $('score').textContent = r.score;
  $('checks').replaceChildren(...r.checks.map((c) => {
    const li = el('li', c.score >= c.max * 0.7 ? 'good' : 'bad');
    li.append(el('strong', '', `${c.label} ${c.score}/${c.max}`), el('span', '', c.feedback));
    return li;
  }));
  $('rewrites').replaceChildren(...rewrites(text).map((w) => {
    const li = el('li');
    li.append(el('strong', '', w.style), el('span', '', w.text));
    return li;
  }));
  $('paywall').hidden = true;
  $('result').hidden = false;
});

showLeft();
