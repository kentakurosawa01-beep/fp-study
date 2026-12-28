'use strict';
/* 推し活モード。app.js の h / show / row / homeLink / go / store / questions を使う。
   学習履歴（fp-study-v1）には書き込まない。このファイルが動かなくても学習機能は動く。
   設定・写真・今日の回答数は、すべてこの端末の中だけに保存する。 */
const Oshi = (() => {
  const SET_KEY = 'fp-study-oshi-v1', DAY_KEY = 'fp-study-oshi-day-v1';
  const MAX_PHOTOS = 30;

  /* ---------- ご褒美 ---------- */
  // day: 今日の回答数、total: 累計の回答数（正誤を問わない）
  const REWARDS = [
    { key: 'photo', by: 'day', n: 5, name: '推しの写真' },
    { key: 'video', by: 'day', n: 10, name: '今日のおすすめ動画' },
    { key: 'extra', by: 'day', n: 20, name: '動画コレクション' },
    { key: 'm50', by: 'total', n: 50, name: '特別な応援メッセージ' },
    { key: 'm100', by: 'total', n: 100, name: '特別な達成画面' },
    { key: 'pass', name: '模擬試験合格のお祝い' },
    { key: 'all', name: '全問学習完了の達成画面' },
  ];

  /* ---------- 応援メッセージ（定型文。{n} は名前、{r} は残り問題数） ---------- */
  const MSG = {
    start: ['{n}今日も少しずつ頑張ろう。', '{n}1問だけでも、ちゃんと前進だよ。', '{n}来てくれてよかった。今日もここから。', '{n}自分のペースで大丈夫。一緒に進もう。'],
    near: ['あと{r}問で今日の推し活タイム！', '{n}あと{r}問で、次のご褒美が開くよ。', 'もうひと息。あと{r}問でご褒美だよ。'],
    going: ['{n}いい調子。続けていること自体がすごいよ。', '今日もお疲れさま。ちゃんと前に進んでるよ。', '{n}今日の1問が、本番の1点になるよ。'],
    rest: ['今日の勉強はここまで。ゆっくり推し活を楽しもう。', '{n}今日はもう十分頑張ったよ。ゆっくり休んでね。', '今までの積み重ねを信じて。応援してるよ。'],
    wrong: ['間違えた分だけ、本番に強くなるよ。', '{n}今見つかってよかった。次はきっと解けるよ。', '苦手が分かるのも、大事な一歩だよ。'],
    perfect: ['全問正解！{n}積み重ねが形になってるね。', '{n}すばらしい！この調子でいこう。'],
    exam: ['{n}60問に向き合ったこと自体が、大きな力になってるよ。', '最後までよく頑張ったね。次に伸びるところが見つかったよ。'],
    pass: ['合格ライン到達おめでとう！{n}本当によく頑張ったね。'],
    m50: ['{n}累計{t}問達成！コツコツ続けてきた証拠だね。'],
    m100: ['{n}累計{t}問達成！ここまでよく頑張ったね。'],
    all: ['{n}全{t}問をやりきったね。ここまでの積み重ねは、もう{n2}の力だよ。'],
  };
  const NOTE = 'アプリが用意した応援メッセージです。ご本人の発言ではありません。';

  /* ---------- 保存 ---------- */
  const read = (key, base) => {
    try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === 'object' ? { ...base, ...v } : base; }
    catch (e) { return base; }
  };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let set = read(SET_KEY, { on: false, name: '', artist: '', footer: '', rewards: {} });
  const saveSet = () => write(SET_KEY, set);
  const rule = key => {
    const base = REWARDS.find(r => r.key === key), own = (set.rewards || {})[key] || {};
    return { ...base, n: Number.isInteger(own.n) && own.n > 0 ? own.n : base.n, on: own.on !== false };
  };

  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  // n: 今日の回答数、pending: まだ見せていないご褒美
  function day() {
    const d = read(DAY_KEY, { date: today(), n: 0, pending: [] });
    if (d.date !== today()) { d.date = today(); d.n = 0; d.pending = d.pending.filter(k => rule(k).by !== 'day'); }
    return d;
  }
  const total = () => Object.values(store.answers).reduce((a, b) => a + b.n, 0);
  const learned = () => questions.filter(q => store.answers[q.id]).length;
  const count = by => by === 'day' ? day().n : total();
  // 無効にしたご褒美は、条件なしで最初から開いている
  const opened = key => { const r = rule(key); return !r.on || count(r.by) >= r.n; };

  function gain(d, key) { if (rule(key).on && !d.pending.includes(key)) d.pending.push(key); }
  function answered() {   // 1問答えるたびに app.js から呼ばれる（記録の直後）
    if (!set.on) return;
    const d = day(), t = total();
    d.n += 1;
    for (const { key } of REWARDS) {
      const r = rule(key);
      if (r.by === 'day' && d.n === r.n) gain(d, key);
      if (r.by === 'total' && t === r.n) gain(d, key);
    }
    if (learned() === questions.length && !d.allDone) { d.allDone = true; gain(d, 'all'); }
    write(DAY_KEY, d);
  }
  function passed() { if (set.on) { const d = day(); gain(d, 'pass'); write(DAY_KEY, d); } }

  /* ---------- 写真（IndexedDB） ---------- */
  let photos = [];   // { id, url }
  const db = () => new Promise((ok, ng) => {
    const r = indexedDB.open('fp-study-oshi', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
    r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error);
  });
  async function tx(mode, fn) {
    const d = await db();
    try {
      return await new Promise((ok, ng) => {
        const t = d.transaction('photos', mode), r = fn(t.objectStore('photos'));
        t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ng(t.error);
      });
    } finally { d.close(); }
  }
  const toPhoto = p => ({ id: p.id, url: URL.createObjectURL(new Blob([p.data], { type: 'image/jpeg' })) });
  // 端末の容量を圧迫しないよう縮小する。撮影場所などの付加情報もここで落ちる
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86));
      return await blob.arrayBuffer();
    } finally { URL.revokeObjectURL(url); }
  }
  async function addPhotos(files) {
    let failed = 0, over = 0;
    for (const f of files) {
      if (photos.length >= MAX_PHOTOS) { over += 1; continue; }
      try {
        const data = await shrink(f), id = await tx('readwrite', s => s.add({ data }));
        photos.push(toPhoto({ id, data }));
      } catch (e) { failed += 1; }
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    return [failed && `${failed}枚は読み込めませんでした。`, over && `登録できるのは${MAX_PHOTOS}枚までです。`].filter(Boolean).join('');
  }
  async function removePhoto(p) {
    await tx('readwrite', s => s.delete(p.id));
    URL.revokeObjectURL(p.url); photos = photos.filter(x => x !== p);
    if (hero === p) hero = null;
  }

  /* ---------- 公式情報 ---------- */
  let artist = null, news = null, ready = null;
  const norm = s => s.normalize('NFKC').replace(/\s/g, '').toLowerCase();
  const json = async url => { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(url); return r.json(); };
  async function findArtist() {
    artist = news = null;
    if (!set.artist) return;
    try {
      const list = await json('data/oshi.json');
      artist = list.find(a => a.names.some(n => norm(n) === norm(set.artist))) || null;
      if (artist) news = await json(artist.newsFile);
    } catch (e) { /* 取得できなくても検索リンクは出せる */ }
  }
  function init() {
    if (set.on && !ready) {
      const loadPhotos = tx('readonly', s => s.getAll()).then(l => { photos = l.map(toPhoto); }).catch(() => {});
      ready = Promise.all([loadPhotos, findArtist()]);
    }
    return ready || Promise.resolve();
  }
  // 読込が終わってから中身を入れる場所を作る
  function later(cls, fill) {
    const box = h('div', { class: cls });
    init().then(() => box.append(...[fill()].flat(3).filter(Boolean)));
    return box;
  }

  /* ---------- 表示部品 ---------- */
  const any = list => list[Math.floor(Math.random() * list.length)];
  const say = (kind, v = {}) => any(MSG[kind])
    .replace(/\{(n2|n|r|t)\}/g, (_, k) => k === 'n' ? (set.name ? `${set.name}、` : '') : k === 'n2' ? set.name || 'あなた' : v[k]);
  const cheer = text => h('div', { class: 'cheer' }, h('p', {}, text), h('small', {}, NOTE));
  const out = (url, ...kids) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, ...kids);
  const day2 = s => s.replace(/-/g, '.');
  let hero = null;   // 起動ごとに選ぶ1枚
  const photo = p => p && h('img', { class: 'photo', src: p.url, alt: '登録した写真' });
  const otherPhoto = () => any(photos.length > 1 ? photos.filter(p => p !== hero) : photos.length ? photos : [null]);

  function player(src, short, link, title) {
    return h('div', { class: 'player' + (short ? ' short' : '') },
      h('iframe', { src, title, loading: 'lazy', allow: 'encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }),
      h('p', {}, out(link, 'YouTubeで開く')));
  }
  const embed = v => player(`https://www.youtube-nocookie.com/embed/${v.id}?playsinline=1&rel=0`, v.kind === 'ショート', `https://www.youtube.com/watch?v=${v.id}`, v.title);
  const videoRow = v => {
    const li = h('li', {}), btn = h('button', { class: 'row', type: 'button', 'aria-expanded': 'false', onclick: () => {
      const open = li.querySelector('.player');
      if (open) open.remove(); else li.append(embed(v));
      btn.setAttribute('aria-expanded', String(!open));
    } }, h('span', { class: 'name' }, v.title, h('small', {}, `${v.kind}｜${v.channel}`)), h('span', { class: 'val' }, '再生'));
    li.append(btn);
    return li;
  };
  function dailyVideo() {   // 日付で決まるので、その日は同じ動画になる
    if (!artist) return null;
    const d = new Date(), k = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return artist.videos[k % artist.videos.length];
  }
  const videoSearch = () => `https://www.youtube.com/results?search_query=${encodeURIComponent(set.artist + ' 公式')}`;
  const newsSearch = () => `https://news.google.com/search?q=${encodeURIComponent(set.artist)}&hl=ja&gl=JP&ceid=JP:ja`;

  // ご褒美1つ分の表示
  function card(key) {
    const r = rule(key), box = (title, ...kids) => h('section', { class: 'reward', 'data-reward': key }, h('h2', {}, title), ...kids);
    if (key === 'photo') return box(`今日${r.n}問！推しの写真`, later('', () => photos.length ? photo(otherPhoto())
      : h('p', {}, '写真がまだありません。設定から、お気に入りの写真を登録できます。')));
    if (key === 'video') return box(`今日${r.n}問！今日のおすすめ動画`, later('', () => { const v = dailyVideo(); return v ? [h('p', {}, v.title, h('small', { class: 'by' }, v.channel)), embed(v)] : h('p', {}, out(videoSearch(), 'YouTubeで公式動画を探す')); }));
    if (key === 'extra') return box(`今日${r.n}問！動画コレクション`, h('p', {}, '推し活ページで、動画コレクションが見られるようになりました。'),
      h('button', { class: 'btn', type: 'button', onclick: () => go('oshi') }, '推し活ページへ'));
    if (key === 'm50') return box(`累計${r.n}問達成`, cheer(say('m50', { t: r.n })));
    if (key === 'pass') return box('模擬試験 合格ライン到達', cheer(say('pass')), later('', () => photo(otherPhoto())));
    return box(key === 'all' ? '全問学習完了' : `累計${r.n}問達成`, h('p', {}, '特別な達成画面が開きました。'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => { party = key; go('party'); } }, '達成画面を見る'));
  }
  // たまっているご褒美を取り出して表示する。一度見せたら次からは出さない
  function takeCards() {
    const d = day(), keys = REWARDS.map(r => r.key).reverse().filter(k => d.pending.includes(k) && rule(k).on); // 大きな達成を先に
    if (!d.pending.length) return [];
    d.pending = []; write(DAY_KEY, d);
    return keys.map(card);
  }
  function nextDaily() {
    const n = day().n;
    return REWARDS.map(r => rule(r.key)).filter(r => r.by === 'day' && r.on && r.n > n).sort((a, b) => a.n - b.n)[0];
  }

  /* ---------- 既存画面に差し込む部分（OFFのときは何も返さない） ---------- */
  function homeTop() {
    if (!set.on) return null;
    const n = day().n, next = nextDaily();
    const text = !n ? say('start') : next && next.n - n <= 5 ? say('near', { r: next.n - n }) : next ? say('going') : say('rest');
    return h('div', { id: 'oshi-top' },
      later('', () => { hero = hero || any(photos.length ? photos : [null]); return photo(hero); }),
      cheer(text),
      h('p', { class: 'today num', id: 'today' }, `今日 ${n}問`, next && `　あと${next.n - n}問で「${next.name}」`),
      takeCards());
  }
  const homeRows = () => [
    set.on && row('推し活', '最新情報・動画・達成の記録', '', () => go('oshi')),
    row('設定', '推し活モード', set.on ? 'ON' : 'OFF', () => go('settings')),
  ].filter(Boolean);
  const homeBottom = () => set.on && set.footer ? h('p', { class: 'made', id: 'made' }, set.footer) : null;
  // 解説の下に1行だけ。学習の流れは止めない
  const hint = () => set.on && day().pending.length ? h('p', { class: 'hint', id: 'hint' }, 'ご褒美が開きました。演習の終わりに見られます。') : null;
  const doneTop = allRight => set.on ? h('div', {}, cheer(say(allRight ? 'perfect' : 'wrong')), takeCards()) : null;
  function examTop(r) {
    if (!set.on) return null;
    const cards = takeCards();   // 合格のお祝いカードがあるときは、そちらのメッセージだけにする
    const celebrated = cards.some(c => c.dataset.reward === 'pass');
    return h('div', {}, !celebrated && cheer(say(r.pass ? 'going' : 'exam')), cards);
  }

  /* ---------- 推し活ページ ---------- */
  function lockNote(key) {
    const r = rule(key);
    return h('p', { class: 'lock' }, `今日あと${r.n - day().n}問で開きます（正解・不正解は問いません）。`);
  }
  function page() {
    if (!set.on) return go('home');
    const past = ['m50', 'm100'].filter(k => rule(k).on && total() >= rule(k).n);
    if (rule('all').on && learned() === questions.length) past.push('all');
    show(homeLink(), h('h1', {}, '推し活'), h('p', { class: 'sub' }, set.artist || '好きなアーティストが未設定です'),
      !set.artist && h('button', { class: 'btn', type: 'button', onclick: () => go('settings') }, '設定する'),
      set.artist && later('', () => [
        h('h2', {}, '最新ニュース'),
        news && h('ul', { class: 'rows', id: 'news' }, news.items.slice(0, 6).map(x => h('li', {}, out(x.url, h('span', { class: 'name' }, x.title, h('small', {}, `${day2(x.date)}｜${x.source}`)))))),
        news && h('p', { class: 'sub' }, `${day2(news.updated)} 時点の公式発表です。`),
        artist && !news && h('p', {}, 'ニュースを取得できませんでした。下のリンクから確認できます。'),
        h('p', {}, out(newsSearch(), `「${set.artist}」の最新ニュースを検索（Googleニュース）`)),
        h('h2', {}, '今日のおすすめ動画'),
        opened('video') ? (dailyVideo() ? [h('p', {}, dailyVideo().title, h('small', { class: 'by' }, dailyVideo().channel)), embed(dailyVideo())] : h('p', {}, out(videoSearch(), 'YouTubeで公式動画を探す'))) : lockNote('video'),
        h('h2', {}, '動画コレクション'),
        !opened('extra') ? lockNote('extra') : !artist ? h('p', {}, out(videoSearch(), 'YouTubeで公式動画を探す')) : [
          h('ul', { class: 'rows', id: 'videos' }, artist.videos.map(videoRow)),
          h('h3', {}, '公式チャンネルの新着'),
          player(`https://www.youtube-nocookie.com/embed/videoseries?list=${artist.uploads}&playsinline=1`, false, `https://www.youtube.com/playlist?list=${artist.uploads}`, '公式チャンネルの新着動画')],
        artist && [h('h2', {}, '公式情報'),
          h('ul', { class: 'rows', id: 'links' }, artist.links.map(x => h('li', {}, out(x.url, h('span', { class: 'name' }, x.title, h('small', {}, `${x.group}｜${x.source}`))))))],
      ]),
      past.length && [h('h2', {}, '達成の記録'), h('ul', { class: 'rows' }, past.map(k => row(k === 'all' ? '全問学習完了' : `累計${rule(k).n}問達成`, null, '見る', () => { party = k; go('party'); })))],
      h('p', { class: 'note' }, 'このアプリは個人の学習用で、出演者・所属事務所・各公式サイトとは関係ありません。動画は権利者の公式チャンネルをYouTubeの埋め込み機能で表示しています。'));
  }

  /* ---------- 達成画面 ---------- */
  let party = null;
  function partyPage() {
    if (!set.on || !party) return go('home');
    const all = party === 'all', n = all ? questions.length : rule(party).n;
    show(h('div', { class: 'party' },
      h('p', { class: 'sub' }, all ? '全問学習完了' : '累計回答数'),
      h('p', { class: 'big num' }, String(n), h('small', {}, '問')),
      later('', () => photo(otherPhoto())),
      cheer(say(party === 'm50' ? 'm50' : all ? 'all' : 'm100', { t: n })),
      h('button', { class: 'btn primary', type: 'button', onclick: () => go('home') }, 'ホームへ戻る')));
  }

  /* ---------- 設定 ---------- */
  function field(label, el, help) {
    return h('label', { class: 'field' }, h('span', {}, label), el, help && h('small', {}, help));
  }
  function input(props, onsave) {
    const el = h(props.rows ? 'textarea' : 'input', props, props.rows ? props.value : null);
    el.addEventListener('change', () => { onsave(el); status(saveSet() ? '保存しました' : '保存できませんでした'); });
    return el;
  }
  const status = t => { const s = document.getElementById('status'); if (s) s.textContent = t; };
  function check(label, on, onsave) {
    const el = h('input', { type: 'checkbox', role: 'switch', checked: on });
    el.addEventListener('change', () => { onsave(el.checked); status(saveSet() ? '保存しました' : '保存できませんでした'); });
    return h('label', { class: 'switch' }, h('span', {}, label), el);
  }
  function settings() {
    show(homeLink(), h('h1', {}, '設定'),
      check('推し活モード', set.on, v => { set.on = v; theme(); init(); settings(); }),
      h('p', { class: 'sub' }, '設定と写真は、この端末の中だけに保存されます。変更するとすぐに保存されます。'),
      h('p', { class: 'sub', id: 'status', role: 'status' }),
      set.on && [
        field('あなたの名前', input({ type: 'text', id: 'f-name', maxlength: 20, value: set.name, autocomplete: 'off' }, e => { set.name = e.value.trim(); })),
        field('好きな芸能人・アーティスト', input({ type: 'text', id: 'f-artist', maxlength: 40, value: set.artist, autocomplete: 'off' }, e => { set.artist = e.value.trim(); ready = Promise.all([ready, findArtist()]); }), '公式情報を用意している名前は自動で表示されます。それ以外は検索リンクになります。'),
        field('ホーム下部のメッセージ（任意）', input({ rows: 3, id: 'f-footer', maxlength: 200, value: set.footer }, e => { set.footer = e.value.trim(); })),
        h('h2', {}, '写真'), photoBox(),
        h('h2', {}, 'ご褒美'),
        h('p', { class: 'sub' }, '正解・不正解に関係なく、答えた数で開きます。OFFにした動画は、条件なしで最初から見られます。'),
        h('ul', { class: 'rows', id: 'rules' }, REWARDS.map(b => rewardRow(b.key))),
      ]);
  }
  function rewardRow(key) {
    const r = rule(key), own = () => { set.rewards = { ...set.rewards }; return (set.rewards[key] = { ...set.rewards[key] }); };
    return h('li', { class: 'rule', 'data-rule': key }, check(r.name, r.on, v => { own().on = v; }),
      r.by && h('label', { class: 'sub' }, r.by === 'day' ? '今日 ' : '累計 ', input({ type: 'number', inputmode: 'numeric', min: 1, max: 9999, value: r.n }, e => {
        const n = Math.round(Number(e.value));
        if (n >= 1 && n <= 9999) own().n = n;
        e.value = rule(key).n;
      }), ' 問'));
  }
  function photoBox() {
    return later('photos', () => {
      const pick = h('input', { type: 'file', accept: 'image/*', multiple: true, id: 'f-photo' });
      pick.addEventListener('change', async () => {
        status('写真を登録しています…'); pick.disabled = true;
        const msg = await addPhotos([...pick.files]);
        if (location.hash !== '#settings') return;
        settings(); status(msg || '写真を登録しました'); document.querySelector('.photos').scrollIntoView();
      });
      return [
        h('p', { class: 'sub' }, `${photos.length} / ${MAX_PHOTOS}枚。写真は縮小して端末内に保存し、外部には送信しません。`),
        h('div', { class: 'thumbs' }, photos.map(p => h('div', {}, h('img', { src: p.url, alt: '登録した写真' }),
          h('button', { class: 'link', type: 'button', onclick: async () => { if (confirm('この写真を削除しますか？')) { await removePhoto(p); settings(); document.querySelector('.photos').scrollIntoView(); } } }, '削除')))),
        photos.length < MAX_PHOTOS && h('label', { class: 'btn pick' }, '写真を追加', pick)];
    });
  }

  const theme = () => document.body.classList.toggle('oshi', set.on);
  theme();
  return { answered, passed, homeTop, homeRows, homeBottom, hint, doneTop, examTop, page, partyPage, settings };
})();
