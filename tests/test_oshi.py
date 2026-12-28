"""推し活モードの動作テスト（開発用）。準備は test_app.py と同じ。

実行: venv/bin/python tests/test_oshi.py [android|iphone] [スクリーンショットの保存先]
"""
import functools, http.server, json, re, struct, sys, threading, zlib
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ONLY = sys.argv[1] if len(sys.argv) > 1 else None
SHOTS = Path(sys.argv[2]) if len(sys.argv) > 2 else None
CATS = ['life', 'risk', 'finance', 'tax', 'estate', 'inherit']
QS = {q['id']: q for c in CATS for q in json.loads((ROOT / f'data/{c}.json').read_text('utf-8'))}
BY_TEXT = {q['question'].replace('\n', ''): q for q in QS.values()}
KEY, SET, DAY = 'fp-study-v1', 'fp-study-oshi-v1', 'fp-study-oshi-day-v1'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT.parent)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/{ROOT.name}/'

def png(w, h, rgb):  # テスト用の単色画像
    raw = b''.join(b'\0' + bytes(rgb) * w for _ in range(h))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b'')

def run(browser, name, opts):
    ctx = browser.new_context(locale='ja-JP', **opts)
    ctx.route(re.compile('youtube'), lambda r: r.fulfill(body='<p>video</p>', content_type='text/html'))
    ctx.set_default_timeout(6000); page = ctx.new_page()
    problems, external, sent = [], [], []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.on('console', lambda m: problems.append(m.text) if 'oshi' in m.text and 'blocked' not in m.text else None)
    page.on('request', lambda r: (None if r.url.startswith((URL, 'blob:', 'about:')) else external.append(r.url), sent.append(r.url) if r.method != 'GET' else None))
    page.on('dialog', lambda d: d.accept())
    get = lambda k: json.loads(page.evaluate('k => localStorage.getItem(k)', k) or 'null')
    put = lambda k, v: page.evaluate('v => localStorage.setItem(v[0], v[1])', [k, json.dumps(v)])
    text = lambda s: page.locator(s).first.text_content()
    row = lambda t: page.get_by_role('button', name=t)
    def home(): page.goto('about:blank'); page.goto(URL); page.wait_for_selector('#done')
    def shot(n):
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'横スクロール {n}'
        if SHOTS: page.screenshot(path=str(SHOTS / f'oshi-{name}-{n}.png'), full_page=True)
    def answer(ok):
        q = BY_TEXT[page.locator('.stem').text_content().replace('\n', '')]
        page.locator('.choice').nth(q['answer'] - 1 if ok else q['answer'] % 4).click()
    def drill(n, ok):  # n問だけ答えて終了する
        row('ランダム演習').click()
        for i in range(n):
            answer(ok)
            if i < n - 1: page.click('#next')
    history = lambda ids: {'answers': {i: {'n': 1, 'c': 1, 'last': True} for i in ids}, 'exams': [], 'exam': None}

    # 既存の履歴がある状態でOFF：推し活の要素も外部通信もない
    home(); old = history(list(QS)[:43]); put(KEY, old); home()
    assert text('#done') == '43 / 120問' and page.locator('#oshi-top, #made, .cheer').count() == 0
    assert row('設定').count() == 1 and row('最新情報・動画').count() == 0
    drill(1, True); page.click('#next'); home()
    assert get(DAY) is None and get(SET) is None, 'OFFなのに保存している'
    put(KEY, old)

    # ONにして設定（履歴は変わらない）
    home(); row('設定').click(); page.get_by_label('推し活モード').check()
    page.fill('#f-name', 'テスト'); page.fill('#f-artist', '寺西 拓人'); page.fill('#f-footer', '1行目\n2行目'); page.locator('#f-footer').blur()
    assert text('#status') == '保存しました' and get(KEY) == old
    page.set_input_files('#f-photo', [{'name': f'{i}.png', 'mimeType': 'image/png', 'buffer': png(*s)} for i, s in enumerate([(900, 1600, (150, 120, 170)), (2400, 1200, (120, 150, 170))])])
    page.wait_for_function("document.querySelectorAll('.thumbs img').length === 2")
    page.wait_for_function("[...document.querySelectorAll('.thumbs img')].every(i => i.naturalWidth)")
    assert max(page.evaluate("[...document.querySelectorAll('.thumbs img')].flatMap(i => [i.naturalWidth, i.naturalHeight])")) == 1600
    shot('1-settings')
    # 画像でないファイルは登録されない
    page.set_input_files('#f-photo', [{'name': 'x.png', 'mimeType': 'image/png', 'buffer': b'broken'}])
    page.wait_for_function("document.getElementById('status').textContent.includes('読み込めません')")

    # 再起動後も設定と写真が残る
    home(); page.wait_for_selector('#oshi-top .photo')
    assert 'ご本人の発言ではありません' in text('#oshi-top') and text('#made') == '1行目\n2行目'
    assert '今日 0問' in text('#today') and 'あと5問' in text('#today') and text('#done') == '43 / 120問'
    shot('2-home')
    seen = set()
    for _ in range(14):
        home(); page.wait_for_function("document.querySelector('#oshi-top .photo')?.naturalWidth")
        seen.add(page.evaluate("document.querySelector('#oshi-top .photo').naturalWidth"))
    assert len(seen) == 2, '写真がランダムに変わらない'

    # 推し活ページ：動画はまだ開いていない。ニュースとリンクは見られる
    row('最新情報・動画').click(); page.wait_for_selector('#news')
    news = json.loads((ROOT / 'data/oshi-news.json').read_text('utf-8'))['items']
    first = page.locator('#news a').first
    assert first.get_attribute('href') == news[0]['url'] and news[0]['title'] in first.text_content() and news[0]['date'].replace('-', '.') in first.text_content() and news[0]['source'] in first.text_content()
    assert page.locator('.lock').count() == 2 and page.locator('iframe').count() == 0
    links = page.locator('main a').evaluate_all('l => l.map(a => [a.href, a.target, a.rel])')
    assert len(links) > 15 and all(h.startswith('https://') and t == '_blank' and 'noopener' in r for h, t, r in links)
    assert not external, external

    # 全問不正解でも5問で写真が開く。学習中は1行の案内だけ
    home(); drill(4, False); assert page.locator('#hint').count() == 0
    page.click('#next'); answer(False)
    assert page.locator('#hint').count() == 1 and page.locator('.photo, .cheer, iframe').count() == 0
    shot('3-study')
    home(); page.wait_for_selector('[data-reward=photo] img'); assert '今日 5問' in text('#today')
    home(); assert page.locator('.reward').count() == 0, '同じご褒美が何度も出る'
    # 累計50問（43＋7）と今日10問は、演習の終了画面に出る
    drill(10, False); page.click('#next'); page.wait_for_selector('[data-reward=video] iframe')
    assert page.locator('[data-reward]').evaluate_all('l => l.map(e => e.dataset.reward)') == ['m50', 'video']
    assert 'youtube-nocookie.com/embed/' in page.locator('iframe').get_attribute('src')
    shot('4-done')
    home(); drill(5, True); home(); assert page.locator('[data-reward=extra]').count() == 1
    row('推し活ページへ').click(); page.wait_for_selector('#videos'); assert page.locator('.lock').count() == 0
    page.locator('#videos button').nth(1).click(); assert page.locator('#videos iframe').count() == 1
    page.locator('#videos button').nth(1).click(); assert page.locator('#videos iframe').count() == 0
    shot('5-oshi')

    # 日付が変わると今日の数は0に戻り、累計は残る
    d = get(DAY); d['date'] = '2020-1-1'; put(DAY, d); home(); assert '今日 0問' in text('#today')

    # 累計100問・全120問：専用の達成画面
    ids = list(QS); s = history(ids[:-1]); s['answers'] = {i: {'n': 1, 'c': 0, 'last': False} for i in ids[:99]}; put(KEY, s); home()
    drill(1, False); home(); row('達成画面を見る').click(); page.wait_for_selector('.party .photo')
    assert text('.party .big') == '100問' and '累計100問達成' in text('.cheer'); shot('6-party')
    put(KEY, history(ids[:-1])); home(); row('相続・事業承継').click(); answer(False); home()
    assert page.locator('[data-reward=all]').count() == 1
    row('達成画面を見る').click(); assert text('.party .big') == '120問'

    # 模試：合格のお祝いと、不合格でも前向きな言葉。履歴の結果を見返すときは出ない
    for right, passed in ((36, True), (35, False)):
        home(); row('学科模擬試験').click(); page.click('#begin')
        s = get(KEY); s['exam']['picks'] = [QS[i]['answer'] if n < right else QS[i]['answer'] % 4 + 1 for n, i in enumerate(s['exam']['ids'])]
        page.goto('about:blank'); page.goto(URL + 'style.css'); put(KEY, s); page.goto(URL + '#exam'); page.wait_for_selector('#list')
        page.click('#list'); page.click('#finish'); page.wait_for_selector('#pass')
        assert (page.locator('[data-reward=pass]').count() == 1) == passed and text('#score') == f'{right} / 60問 正解'
        assert page.locator('.cheer').count() >= 1
        if passed: assert page.locator('.reward').first.get_attribute('data-reward') == 'pass'; shot('7-pass')
        page.locator('#review button').first.click(); page.go_back(); page.wait_for_selector('#pass'); assert page.locator('.cheer').count() == 0

    # ご褒美の条件の変更と無効化
    d = get(DAY); d.update(n=0, pending=[]); put(DAY, d); home(); row('設定').click()
    n = page.locator('[data-rule=photo] input[type=number]'); n.fill('2'); n.blur()
    n = page.locator('[data-rule=video] input[type=number]'); n.fill('0'); n.blur(); assert n.input_value() == '10', '不正な値が通る'
    page.locator('[data-rule=extra] input[type=checkbox]').uncheck()
    home(); assert 'あと2問' in text('#today')
    row('最新情報・動画').click(); page.wait_for_selector('#videos'); assert page.locator('.lock').count() == 1
    home(); drill(2, False); assert page.locator('#hint').count() == 1

    # 取得に失敗しても学習できる
    page.route('**/oshi*.json', lambda r: r.abort()); home(); row('最新情報・動画').click()
    page.get_by_text('の最新ニュースを検索').wait_for()
    home(); drill(1, True); assert '正解です' in text('#verdict')
    page.route('**/oshi.js', lambda r: r.abort()); home(); drill(1, True); assert '正解です' in text('#verdict')
    page.unroute('**/oshi.js'); page.unroute('**/oshi*.json')

    # 用意のないアーティストは検索リンクになる。入力は文字として扱う
    home(); row('設定').click(); page.fill('#f-artist', '<b>架空の人</b>'); page.fill('#f-name', '$&<i>'); page.locator('#f-name').blur()
    home(); row('最新情報・動画').click(); page.get_by_text('の最新ニュースを検索').wait_for()
    assert page.locator('#news, #links, main b').count() == 0

    # 写真の削除、OFFに戻す（履歴と設定は残る）
    home(); row('設定').click(); page.wait_for_selector('.thumbs img'); page.get_by_role('button', name='削除').first.click()
    page.wait_for_function("document.querySelectorAll('.thumbs img').length === 1")
    before = get(KEY); page.get_by_label('推し活モード').uncheck(); home()
    assert page.locator('#oshi-top, #made').count() == 0 and get(KEY) == before and get(SET)['name'] == '$&<i>'
    assert page.evaluate("document.body.className") == ''
    # 別の利用者（別ブラウザ）には影響しない
    other = browser.new_context(**opts); p2 = other.new_page(); p2.goto(URL); p2.wait_for_selector('#done')
    assert p2.locator('#oshi-top').count() == 0 and p2.locator('#done').text_content() == '0 / 120問'
    assert not sent, sent
    assert not problems, problems
    assert all('youtube-nocookie.com/embed/' in u for u in external), external
    other.close(); ctx.close(); print('OK', name)

with sync_playwright() as p:
    for name, engine, device in (('android', 'chromium', 'Pixel 7'), ('iphone', 'webkit', 'iPhone 13')):
        if ONLY and ONLY != name: continue
        browser = p.chromium.launch(channel='chrome') if engine == 'chromium' else p.webkit.launch()
        run(browser, name, {k: v for k, v in p.devices[device].items() if k != 'default_browser_type'})
        browser.close()
