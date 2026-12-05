// Rule-based hook grader. Pure functions, no network. Used by app.js and grader.test.mjs.

const WEAK_OPENERS = [
  /^so\b/i, /^hey (guys|everyone|y'all)\b/i, /^hi\b/i, /^hello\b/i,
  /^in this video\b/i, /^welcome( back)?\b/i, /^today (i|we)\b/i,
  /^what'?s up\b/i, /^okay so\b/i, /^um+\b/i,
];
const CURIOSITY = [
  'secret', 'nobody', 'no one', 'why', 'mistake', 'truth', 'wrong', 'stop',
  'never', "here's", 'actually', 'until', 'hidden', 'nobody tells', 'what happens',
  'the reason', 'turns out', 'instead', 'but', 'before you',
];
const NUMBER_WORDS = /\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|half|double|twice)\b/i;
const WORDS_PER_SEC = 2.7; // ponytail: average speaking pace; real pace varies by creator

const words = (s) => (s.match(/[A-Za-z0-9$%'’]+/g) || []);
const sentences = (t) => t.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
const clamp = (n, max) => Math.max(0, Math.min(max, Math.round(n)));

function curiosityHits(text) {
  const low = text.toLowerCase();
  return CURIOSITY.filter((w) => new RegExp(`\\b${w.replace("'", "['’]")}\\b`).test(low)).length
    + (text.includes('?') ? 1 : 0);
}

export function grade(input) {
  const text = (input || '').trim();
  const sents = sentences(text);
  const first = sents[0] || '';
  const firstWords = words(first);
  const opening = sents.slice(0, 2).join(' ');
  const threeSecWords = words(text).slice(0, Math.round(WORDS_PER_SEC * 3));
  const threeSec = threeSecWords.join(' ');
  const checks = [];

  // 1. First sentence length (20)
  const n = firstWords.length;
  let s1 = n === 0 ? 0 : n <= 12 ? 20 : n <= 18 ? 12 : n <= 25 ? 6 : 2;
  checks.push({
    id: 'length', label: 'First sentence length', score: s1, max: 20,
    feedback: n === 0 ? 'Write a first line.'
      : n <= 12 ? `${n} words. Short enough to land before the swipe.`
      : `${n} words. Cut the first sentence to 12 words or fewer.`,
  });

  // 2. Curiosity gap (20)
  const ch = curiosityHits(opening);
  checks.push({
    id: 'curiosity', label: 'Curiosity gap', score: clamp(ch * 8, 20), max: 20,
    feedback: ch >= 2 ? 'Opens a question the viewer wants answered.'
      : ch === 1 ? 'Some tension. Hint at what they will learn without giving it away.'
      : 'No open loop. Tease a result, a mistake, or a reason before explaining it.',
  });

  // 3. Specificity / numbers (15)
  const hasNum = /\d/.test(opening) || /[$%]/.test(opening) || NUMBER_WORDS.test(opening);
  checks.push({
    id: 'specific', label: 'Specificity / numbers', score: hasNum ? 15 : first ? 3 : 0, max: 15,
    feedback: hasNum ? 'Has a concrete number or detail.'
      : 'Add a real number, time, or amount (e.g. "in 7 days", "$40").',
  });

  // 4. Second person (15)
  const you = (opening.match(/\b(you|your|you're|yours|you’re)\b/gi) || []).length;
  checks.push({
    id: 'you', label: 'Talks to "you"', score: clamp(you * 8, 15), max: 15,
    feedback: you ? 'Speaks directly to the viewer.'
      : 'Make it about the viewer: use "you" or "your" in the first line.',
  });

  // 5. Weak opener (15)
  const weak = WEAK_OPENERS.find((r) => r.test(first));
  checks.push({
    id: 'opener', label: 'No weak opener', score: weak || !first ? 0 : 15, max: 15,
    feedback: weak ? `Drop "${first.match(weak)[0]}". Start with the payoff or the problem.`
      : first ? 'Starts straight into the point.' : 'Write a first line.',
  });

  // 6. First 3 seconds (15)
  const early = curiosityHits(threeSec) + (/\d/.test(threeSec) ? 1 : 0)
    + (/\b(you|your)\b/i.test(threeSec) ? 1 : 0);
  checks.push({
    id: 'first3', label: 'First 3 seconds', score: clamp(early * 5, 15), max: 15,
    feedback: `First ~3s ≈ "${threeSec || '…'}". `
      + (early >= 2 ? 'Hook lands early.' : 'Move the most interesting word into this window.'),
  });

  const score = checks.reduce((a, c) => a + c.score, 0);
  return { score, checks };
}

export function topicOf(input) {
  let first = sentences((input || '').trim())[0] || '';
  for (let i = 0; i < 3; i++) {
    const w = WEAK_OPENERS.find((r) => r.test(first));
    if (!w) break;
    first = first.replace(w, '').replace(/^[\s,.!:-]+/, '');
  }
  first = first.replace(/^(i'?m going to|i will|we'?re going to|let me|i want to) (show|tell|talk|explain)( you)?( about)?\s*/i, '');
  const t = words(first).slice(0, 8).join(' ') || 'this';
  return t.charAt(0).toLowerCase() + t.slice(1);
}

export function rewrites(input) {
  const t = topicOf(input);
  const T = t.charAt(0).toUpperCase() + t.slice(1);
  return [
    { style: 'Curiosity', text: `Most people get ${t} wrong. Here's the part nobody explains.` },
    { style: 'Bold claim', text: `${T} is not what you think. I'll show you why in 30 seconds.` },
    { style: 'Question', text: `What if everything you know about ${t} is wrong?` },
  ];
}
