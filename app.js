'use strict';

const CATS = [
  ['life', 'ライフプランニングと資金計画'],
  ['risk', 'リスク管理'],
  ['finance', '金融資産運用'],
  ['tax', 'タックスプランニング'],
  ['estate', '不動産'],
  ['inherit', '相続・事業承継'],
];
const CAT_NAME = Object.fromEntries(CATS);
const EXAM = { perCat: 10, seconds: 120 * 60, passRate: 0.6 };
const RANDOM_COUNT = 10;
const KEY = 'fp-study-v1';

let questions = [];   // 全問（分野順）
let byId = {};
let session = null;   // 演習中の { title, ids, pos, picks }
let result = null;    // 採点直後または過去の模試
let view = null;     // 解説を見ている模試の問題番号
let examJustDone = false; // 採点直後だけお祝いを出す（過去の結果を見返すときは出さない）
let tick = null;      // 模試のタイマー

/* ---------- 履歴（localStorage） ---------- */
// answers: { 問題ID: { n: 解答回数, c: 正解回数, last: 最後に正解したか } }
// exams: 終了した模試、exam: 途中の模試
let store = { answers: {}, exams: [], exam: null };
let storageOk = true;

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === 'object') store = { answers: s.answers || {}, exams: s.exams || [], exam: s.exam || null };
  } catch (e) { /* 壊れた履歴は使わず、空から始める */ }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); storageOk = true; }
  catch (e) { storageOk = false; }
}
function record(q, pick) {
  const a = store.answers[q.id] || { n: 0, c: 0, last: false };
  a.last = pick === q.answer;
  a.n += 1;
  if (a.last) a.c += 1;
  store.answers[q.id] = a;
  oshi('answered');
}
function stats(cat) {
  const list = cat ? questions.filter(q => q.cat === cat) : questions;
  const s = { total: list.length, done: 0, n: 0, c: 0 };
  for (const q of list) {
    const a = store.answers[q.id];
    if (a) { s.done += 1; s.n += a.n; s.c += a.c; }
  }
  s.rate = s.n ? Math.round(s.c / s.n * 100) + '％' : '—';
  return s;
}
const wrongIds = () => questions.filter(q => store.answers[q.id] && !store.answers[q.id].last).map(q => q.id);

/* ---------- 推し活モード（oshi.js）との接点 ---------- */
// 推し活側で何が起きても学習機能を止めない
function oshi(name, ...args) {
  try { return typeof Oshi === 'undefined' ? null : Oshi[name](...args); }
  catch (e) { console.warn('oshi', name, e); return null; }
}

/* ---------- 表示の共通部品 ---------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'onclick') el.addEventListener('click', v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter(x => x != null && x !== false));
  return el;
}
const app = document.getElementById('app');
function show(...els) {
  app.replaceChildren(...els.flat().filter(Boolean));
  if (!storageOk) app.prepend(h('p', { class: 'warn', role: 'alert' }, '学習履歴を保存できませんでした。プライベートブラウズを使っている場合は、通常の画面で開き直してください。'));
  scrollTo(0, 0);
  app.focus({ preventScroll: true });
}
const go = name => { if (location.hash === '#' + name) render(); else location.hash = name; };
const homeLink = (label = 'ホームへ戻る') => h('button', { class: 'link', type: 'button', onclick: () => go('home') }, label);
const row = (name, small, val, onclick, disabled) =>
  h('li', {}, h('button', { class: 'row', type: 'button', onclick, disabled },
    h('span', { class: 'name' }, name, small && h('small', {}, small)), h('span', { class: 'val num' }, val)));
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function stem(q) {
  // 「適切／不適切」の読み違いを防ぐため、問われている方を強調する
  const p = h('p', { class: 'stem' });
  q.question.split(/(最も不適切なもの|最も適切なもの)/).forEach((t, i) => p.append(i % 2 ? h('strong', {}, t) : t));
  return p;
}
function choices(q, pick, graded, onpick) {
  return q.choices.map((text, i) => {
    const no = i + 1;
    const right = graded && no === q.answer;
    const wrong = graded && no === pick && !right;
    return h('button', {
      class: 'choice' + (right ? ' ok' : wrong ? ' ng' : ''), type: 'button', disabled: graded,
      'aria-pressed': String(no === pick), onclick: () => onpick(no),
    }, h('span', { class: 'no' }, no + '.'), h('span', {},
      (right || wrong) && h('span', { class: 'mark' }, right ? (no === pick ? '○ 正解（あなたの解答）' : '○ 正解') : '× あなたの解答'), text));
  });
}
function explain(q, pick) {
  const ok = pick === q.answer;
  const label = i => {
    if (q.kind === 'value') return i + 1 === q.answer ? '正解' : '誤り';
    const proper = (q.kind === 'correct') === (i + 1 === q.answer);
    return proper ? '適切な記述' : '不適切な記述';
  };
  return [
    h('p', { class: 'verdict ' + (ok ? 't-ok' : 't-ng'), id: 'verdict', role: 'status' }, ok ? '○ 正解です' : pick ? '× 不正解です' : '× 未解答'),
    h('p', {}, `正解は ${q.answer} です。`),
    h('h3', {}, '解説'), h('p', {}, q.explanation),
    q.calculation && [h('h3', {}, '計算の途中式'), h('ol', { class: 'calc' }, q.calculation.map(c => h('li', {}, c)))],
    h('h3', {}, '各選択肢について'),
    h('ul', { class: 'reasons' }, q.choiceReasons.map((r, i) => {
      const l = label(i);
      return h('li', {}, h('b', { class: /不適切|誤り/.test(l) ? 't-ng' : 't-ok' }, `${i + 1}. ${l}`), r);
    })),
    h('h3', {}, '根拠資料'),
    h('ul', { class: 'sources' }, q.sources.map(s => h('li', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title)))),
    h('p', { class: 'sub' }, `法令基準日 ${jpDate(q.basisDate)}／内容確認日 ${jpDate(q.verifiedOn)}`),
  ].flat();
}
const jpDate = s => { const [y, m, d] = s.split('-').map(Number); return `${y}年${m}月${d}日`; };

/* ---------- ホーム ---------- */
function home() {
  const s = stats(), wrong = wrongIds();
  show(
    h('h1', {}, 'FP Study'),
    h('p', { class: 'sub' }, 'FP2級 学科対策'),
    oshi('homeTop'),
    totals(s),
    h('h2', {}, '演習'),
    h('ul', { class: 'rows' },
      row('ランダム演習', `全分野から${RANDOM_COUNT}問`, '', () => start('ランダム演習', shuffle(questions.map(q => q.id)).slice(0, RANDOM_COUNT))),
      row('間違えた問題の復習', '正解すると一覧から外れます', `${wrong.length}問`, () => start('間違えた問題の復習', shuffle(wrong)), !wrong.length),
      row('学科模擬試験', store.exam ? '途中から再開します' : '60問・120分。最後にまとめて採点', store.exam ? '再開' : '', () => go('exam')),
      row('成績', '分野別の正答率と模試の結果', '', () => go('stats')),
      oshi('homeRows') || []),
    h('h2', {}, '分野別演習'),
    h('ul', { class: 'rows' }, CATS.map(([c, name]) => {
      const t = stats(c);
      return row(name, null, `${t.done}/${t.total}問`, () => start(name, categoryOrder(c)));
    })),
    h('div', { class: 'note' },
      h('p', {}, '法令基準日は2026年4月1日です。2027年5月22日までの受検に対応しています。'),
      h('details', {}, h('summary', {}, 'この教材について'),
        h('p', {}, '問題はすべてオリジナルです。2027年6月以降に受検する場合は法令基準日が2027年4月1日に変わるため、問題の見直しが必要です。'),
        h('p', {}, '改正の適用時期が2026年4月以降にまたがる次の内容は出題していません。受検前に最新の教材で確認してください：所得税の基礎控除と給与所得控除の額、扶養親族等の所得要件、青色申告特別控除の額、法人の交際費の限度額、住宅取得等資金の贈与の非課税限度額、iDeCoの拠出限度額、高額療養費の自己負担限度額。'),
        h('p', {}, '学習履歴は、このブラウザの中だけに保存されます。iPhoneやiPadでは、しばらく使わないと消えることがあるため、共有メニューの「ホーム画面に追加」から開くことをおすすめします。'))),
    oshi('homeBottom'),
  );
}
const totals = s => h('dl', { class: 'totals num' },
  h('div', {}, h('dt', {}, '学習済み'), h('dd', { id: 'done' }, String(s.done), h('small', {}, ` / ${s.total}問`))),
  h('div', {}, h('dt', {}, '正答率'), h('dd', { id: 'rate' }, s.rate)));
// 未学習 → 前回不正解 → 前回正解 の順（同じ組の中では収録順）
function categoryOrder(cat) {
  const rank = q => { const a = store.answers[q.id]; return !a ? 0 : a.last ? 2 : 1; };
  return questions.filter(q => q.cat === cat).sort((a, b) => rank(a) - rank(b)).map(q => q.id);
}

/* ---------- 演習 ---------- */
function start(title, ids) {
  if (!ids.length) return;
  session = { title, ids, pos: 0, picks: [] };
  go('practice');
}
function practice() {
  if (!session) return go('home');
  const { title, ids, pos, picks } = session;
  if (pos >= ids.length) {
    const c = ids.filter((id, i) => picks[i] === byId[id].answer).length;
    return show(
      h('h1', {}, '演習が終わりました'), h('p', { class: 'sub' }, title),
      h('p', { class: 'score num', id: 'score' }, `${c} / ${ids.length}問 正解`),
      oshi('doneTop', c === ids.length),
      c < ids.length && h('p', {}, '間違えた問題は、ホームの「間違えた問題の復習」に入っています。'),
      h('div', { class: 'next' }, h('button', { class: 'btn primary', type: 'button', onclick: () => go('home') }, 'ホームへ戻る')));
  }
  const q = byId[ids[pos]], pick = picks[pos], graded = pick != null;
  show(
    h('div', { class: 'bar' }, homeLink('終了する'), h('span', { class: 'sub num' }, `${pos + 1} / ${ids.length}問`)),
    h('p', { class: 'sub' }, `${CAT_NAME[q.cat]}｜${q.topic}`),
    stem(q),
    choices(q, pick, graded, no => {
      picks[pos] = no;
      record(q, no); save();
      practice();
      document.getElementById('verdict').scrollIntoView();
    }),
    graded && [explain(q, pick), oshi('hint') || [], h('div', { class: 'next' }, h('button', {
      class: 'btn primary', type: 'button', id: 'next', onclick: () => { session.pos += 1; practice(); },
    }, pos + 1 < ids.length ? '次の問題へ' : '結果を見る'))].flat(),
  );
}

/* ---------- 学科模擬試験 ---------- */
function examIntro() {
  const total = EXAM.perCat * CATS.length;
  show(
    homeLink(), h('h1', {}, '学科模擬試験'),
    h('ul', {},
      h('li', {}, `${total}問（6分野から${EXAM.perCat}問ずつ、本番と同じ分野順）`),
      h('li', {}, '制限時間120分'),
      h('li', {}, `${Math.ceil(total * EXAM.passRate)}問以上の正解で合格`),
      h('li', {}, '正誤と解説は、試験を終了した後に表示されます'),
      h('li', {}, '途中で閉じても、続きから再開できます。閉じている間は時計が止まります')),
    h('div', { class: 'next' }, h('button', { class: 'btn primary', type: 'button', id: 'begin', onclick: () => {
      const ids = CATS.flatMap(([c]) => shuffle(questions.filter(q => q.cat === c)).slice(0, EXAM.perCat).map(q => q.id));
      store.exam = { ids, picks: ids.map(() => null), pos: 0, left: EXAM.seconds };
      save(); exam();
    } }, '試験を始める')));
}
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function stopClock() { clearInterval(tick); tick = null; }
function startClock() {
  stopClock();
  let prev = Date.now();
  tick = setInterval(() => {
    const now = Date.now(), e = store.exam;
    if (!e) return stopClock();
    // 画面を隠している間や端末のスリープ中は進めない
    if (!document.hidden) e.left = Math.max(0, e.left - Math.min(2, (now - prev) / 1000));
    prev = now;
    const el = document.getElementById('clock');
    if (el) el.textContent = `残り ${clock(e.left)}`;
    if (e.left <= 0) { finish(); alert('制限時間になりました。採点結果を表示します。'); }
    else if (Math.floor(e.left) % 10 === 0) save();
  }, 1000);
}
function exam() {
  // 問題データの差替えで存在しない問題を含む途中データは破棄する
  if (store.exam && store.exam.ids.some(id => !byId[id])) { store.exam = null; save(); }
  const e = store.exam;
  if (!e) return examIntro();
  if (!tick) startClock();
  const q = byId[e.ids[e.pos]], last = e.pos === e.ids.length - 1;
  const move = d => { e.pos += d; save(); exam(); };
  show(
    h('div', { class: 'bar' }, homeLink('中断する'), h('span', { class: 'sub num', id: 'clock', role: 'timer' }, `残り ${clock(e.left)}`)),
    h('p', { class: 'sub num' }, `問${e.pos + 1} / ${e.ids.length}｜${CAT_NAME[q.cat]}`),
    stem(q),
    h('div', { id: 'choices' }, choices(q, e.picks[e.pos], false, no => {
      e.picks[e.pos] = no; save();
      document.querySelectorAll('#choices .choice').forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === no)));
    })),
    h('div', { class: 'pair' },
      h('button', { class: 'btn', type: 'button', disabled: e.pos === 0, onclick: () => move(-1) }, '前の問題'),
      last ? h('button', { class: 'btn primary', type: 'button', id: 'next', onclick: examList }, '解答一覧へ')
        : h('button', { class: 'btn primary', type: 'button', id: 'next', onclick: () => move(1) }, '次の問題')),
    h('button', { class: 'link', type: 'button', id: 'list', onclick: examList }, '解答一覧・試験の終了'));
}
function examList() {
  const e = store.exam, blank = e.picks.filter(p => p == null).length;
  show(
    h('div', { class: 'bar' }, h('button', { class: 'link', type: 'button', onclick: exam }, '問題へ戻る'), h('span', { class: 'sub num', id: 'clock', role: 'timer' }, `残り ${clock(e.left)}`)),
    h('h1', {}, '解答一覧'),
    h('p', {}, blank ? `未解答が${blank}問あります。番号を押すと、その問題へ移動します。` : 'すべて解答しました。番号を押すと、その問題へ移動します。'),
    h('div', { class: 'grid num' }, e.ids.map((id, i) => h('button', {
      type: 'button', class: e.picks[i] != null ? 'done' : '', 'aria-label': `問${i + 1} ${e.picks[i] != null ? '解答済み' : '未解答'}`,
      onclick: () => { e.pos = i; save(); exam(); },
    }, String(i + 1)))),
    h('button', { class: 'btn primary', type: 'button', id: 'finish', onclick: () => {
      if (confirm(blank ? `未解答が${blank}問あります（不正解として採点します）。試験を終了しますか？` : '試験を終了して採点しますか？')) finish();
    } }, '試験を終了して採点する'));
}
function gradeExam(ids, picks) {
  const score = Object.fromEntries(CATS.map(([c]) => [c, 0]));
  ids.forEach((id, i) => { if (picks[i] === byId[id].answer) score[byId[id].cat] += 1; });
  const correct = Object.values(score).reduce((a, b) => a + b, 0);
  return { score, correct, total: ids.length, pass: correct >= Math.ceil(ids.length * EXAM.passRate) };
}
function finish() {
  stopClock();
  const { ids, picks } = store.exam;
  ids.forEach((id, i) => { if (picks[i] != null) record(byId[id], picks[i]); }); // 未解答は学習済みに数えない
  result = { at: Date.now(), ids, picks, ...gradeExam(ids, picks) };
  if (result.pass) oshi('passed');
  examJustDone = true;
  store.exams.push(result);
  store.exam = null;
  save();
  go('result');
}
function examResult() {
  if (!result) return go('stats');
  const r = result, cheer = examJustDone && oshi('examTop', r);
  examJustDone = false;
  show(
    homeLink(), h('h1', {}, '模擬試験の結果'),
    h('p', { class: 'score num', id: 'score' }, `${r.correct} / ${r.total}問 正解`),
    h('p', { class: r.pass ? 't-ok' : 't-ng', id: 'pass' }, r.pass ? '合格ラインに達しています' : `合格ライン（${Math.ceil(r.total * EXAM.passRate)}問）まであと${Math.ceil(r.total * EXAM.passRate) - r.correct}問`),
    cheer,
    h('h2', {}, '分野別'),
    h('ul', { class: 'rows' }, CATS.map(([c, name]) => h('li', { class: 'row' }, h('span', { class: 'name' }, name), h('span', { class: 'val num' }, `${r.score[c]} / ${EXAM.perCat}`)))),
    h('h2', {}, '問題ごとの解説'),
    h('ul', { class: 'rows', id: 'review' }, r.ids.map((id, i) => {
      const q = byId[id];
      if (!q) return null;
      const ok = r.picks[i] === q.answer;
      return row(`問${i + 1} ${q.topic}`, null, h('span', { class: ok ? 't-ok' : 't-ng' }, ok ? '○ 正解' : r.picks[i] == null ? '× 未解答' : '× 不正解'), () => { view = i; go('review'); });
    })));
}
function examReview() {
  if (!result || view == null) return go('stats');
  const i = view, q = byId[result.ids[i]], pick = result.picks[i];
  const to = n => () => { view = n; examReview(); };
  show(
    h('button', { class: 'link', type: 'button', onclick: () => go('result') }, '結果一覧へ戻る'),
    h('p', { class: 'sub num' }, `問${i + 1} / ${result.ids.length}｜${CAT_NAME[q.cat]}｜${q.topic}`),
    stem(q), choices(q, pick, true), explain(q, pick),
    h('div', { class: 'pair' },
      h('button', { class: 'btn', type: 'button', disabled: i === 0, onclick: to(i - 1) }, '前の解説'),
      h('button', { class: 'btn primary', type: 'button', disabled: i === result.ids.length - 1, onclick: to(i + 1) }, '次の解説')));
}

/* ---------- 成績 ---------- */
function statsPage() {
  show(
    homeLink(), h('h1', {}, '成績'), totals(stats()),
    h('p', { class: 'sub' }, '正答率は、同じ問題の解き直しを含むすべての解答から計算しています。'),
    h('h2', {}, '分野別'),
    h('ul', { class: 'rows' }, CATS.map(([c, name]) => {
      const s = stats(c);
      return h('li', { class: 'row' }, h('span', { class: 'name' }, name, h('small', {}, `学習済み ${s.done}/${s.total}問`)), h('span', { class: 'val num' }, s.rate));
    })),
    h('h2', {}, '模擬試験'),
    store.exams.length
      ? h('ul', { class: 'rows' }, [...store.exams].reverse().map(e => row(
        new Date(e.at).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }), e.pass ? '合格ライン到達' : '合格ライン未到達',
        `${e.correct} / ${e.total}問`, () => { result = e; go('result'); })))
      : h('p', {}, 'まだ受験していません。'));
}

/* ---------- 起動 ---------- */
const SCREENS = { home, practice, exam, result: examResult, review: examReview, stats: statsPage,
  settings: () => oshi('settings'), oshi: () => oshi('page'), party: () => oshi('partyPage') };
function render() {
  const name = location.hash.slice(1);
  if (name !== 'exam') { if (tick) save(); stopClock(); }
  (SCREENS[name] || home)();
}
addEventListener('hashchange', render);
addEventListener('pagehide', () => { if (store.exam) save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && store.exam) save(); });

(async () => {
  load();
  try {
    const lists = await Promise.all(CATS.map(async ([c]) => {
      const r = await fetch(`data/${c}.json`, { cache: 'no-cache' });
      if (!r.ok) throw new Error(`${c}.json: ${r.status}`);
      return (await r.json()).map(q => ({ ...q, cat: c }));
    }));
    questions = lists.flat();
    byId = Object.fromEntries(questions.map(q => [q.id, q]));
  } catch (e) {
    return show(h('h1', {}, 'FP Study'), h('p', { class: 'warn', role: 'alert' }, '問題を読み込めませんでした。通信状態を確認して、画面を再読み込みしてください。'));
  }
  render();
})();
