"""公式サイトが配信するRSSから、見出し・公開日・リンクだけを data/oshi-news.json に保存する。

実行: python3 tools/update_news.py
本文と画像は保存しない。取得や検査に失敗したときは、前回のファイルをそのまま残して終了コード1を返す。
"""
import html, json, os, re, sys, time, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FEED, SOURCE = 'https://ovtp.jp/feed', 'Over The Top公式サイト'
OUT = Path(__file__).resolve().parent.parent / 'data' / 'oshi-news.json'
JST = timezone(timedelta(hours=9))
MAX_BYTES = 2_000_000
ARTICLE = re.compile(r'https://ovtp\.jp/[A-Za-z0-9/_%-]*')   # 公式サイト内の記事だけを通す

def fetch():
    req = urllib.request.Request(FEED, headers={'User-Agent': 'Mozilla/5.0 (compatible; RSS reader)'})
    with urllib.request.urlopen(req, timeout=20) as r:
        if not r.geturl().startswith('https://ovtp.jp/'):
            raise ValueError('公式サイト以外へ転送された')
        body = r.read(MAX_BYTES + 1)
    if len(body) > MAX_BYTES:
        raise ValueError('データが大きすぎる')
    return body

def clean(text):  # タグと制御文字を除き、ただの文字列にする
    text = html.unescape(re.sub(r'<[^>]*>', '', text))
    text = re.sub(r'<[^>]*>', '', text)
    return ' '.join(''.join(c if c.isprintable() else ' ' for c in text).split())[:200]

def parse(body, now=None):
    now = now or datetime.now(JST)
    if b'<!DOCTYPE' in body or b'<!ENTITY' in body:
        raise ValueError('RSSに不要な宣言が含まれている')
    items = []
    for it in ET.fromstring(body).iter('item'):
        title, url = clean(it.findtext('title') or ''), (it.findtext('link') or '').strip()
        try:
            when = parsedate_to_datetime(it.findtext('pubDate')).astimezone(JST)
        except (TypeError, ValueError):
            continue
        if title and ARTICLE.fullmatch(url) and when <= now + timedelta(days=1):
            items.append({'title': title, 'date': when.date().isoformat(), 'source': SOURCE, 'url': url})
    if not items:
        raise ValueError('有効な記事が見つからない')
    items.sort(key=lambda x: x['date'], reverse=True)
    return {'updated': now.date().isoformat(), 'items': items[:10]}

def save(data, out=OUT):  # 書き終えてから置き換えるので、途中で失敗しても前回分が残る
    tmp = out.with_suffix('.tmp')
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    os.replace(tmp, out)

def main():
    for attempt in range(3):
        try:
            data = parse(fetch())
            save(data)
            print(f"{len(data['items'])}件を保存（最新 {data['items'][0]['date']}）")
            return 0
        except Exception as e:
            print(f'{attempt + 1}回目の取得に失敗: {type(e).__name__}: {e}')
            if attempt < 2:
                time.sleep(5)
    print('前回の内容を残します。')
    return 1

if __name__ == '__main__':
    sys.exit(main())
