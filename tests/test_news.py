"""ニュース更新処理の検査。実行: python3 tests/test_news.py（通信はしない）"""
import json, sys, tempfile
from datetime import datetime
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'tools'))
import update_news as u

NOW = datetime(2026, 12, 28, 12, tzinfo=u.JST)
item = lambda t='見出し', l='https://ovtp.jp/1', d='Fri, 18 Dec 2026 22:55:23 +0000': f'<item><title>{t}</title><link>{l}</link><pubDate>{d}</pubDate></item>'
rss = lambda *i: ('<rss><channel>' + ''.join(i) + '</channel></rss>').encode()

got = u.parse(rss(item(), item('A &amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt; <b>B</b>', 'https://ovtp.jp/2', 'Mon, 21 Dec 2026 00:00:00 +0000'),
    item(l='javascript:alert(1)'), item(l='https://ovtp.jp.example.com/1'), item(l='https://ovtp.jp/"onclick'), item(l='http://ovtp.jp/1'),
    item(d='不明'), item(d='Fri, 18 Dec 2099 00:00:00 +0000'), item(t='')), NOW)
assert [x['url'] for x in got['items']] == ['https://ovtp.jp/2', 'https://ovtp.jp/1'], got
assert got['items'][1]['date'] == '2026-12-19', '日本時間の日付になっていない'
assert '<' not in got['items'][0]['title'], got

# 異常な応答では、前回の正常なデータがそのまま残る
u.time.sleep = lambda s: None
with tempfile.TemporaryDirectory() as d:
    out = Path(d) / 'news.json'; save = u.save
    save(got, out); before = out.read_bytes()
    u.save = lambda data: save(data, out)
    def boom(): raise OSError('timeout')
    bad = [b'', b'<html>error', rss(), rss(item(l='https://example.com/')), b'<!DOCTYPE x [<!ENTITY a "b">]>' + rss(item())]
    for f in [boom] + [lambda b=b: b for b in bad]:
        u.fetch = f
        assert u.main() == 1 and out.read_bytes() == before
    u.fetch = lambda: rss(item('新しい記事'))
    assert u.main() == 0 and json.loads(out.read_text('utf-8'))['items'][0]['title'] == '新しい記事'
    assert [p.name for p in Path(d).iterdir()] == ['news.json']
print('OK news')
