"""公式サイトが配信するRSSから、見出し・公開日・リンクだけを data/oshi-news.json に保存する。

実行: python3 tools/update_news.py
本文と画像は保存しない。取得に失敗したときは、前回のファイルをそのまま残して終了コード1を返す。
"""
import html, json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

FEED, SITE, SOURCE = 'https://ovtp.jp/feed', 'https://ovtp.jp/', 'Over The Top公式サイト'
OUT = Path(__file__).resolve().parent.parent / 'data' / 'oshi-news.json'
JST = timezone(timedelta(hours=9))

def main():
    req = urllib.request.Request(FEED, headers={'User-Agent': 'Mozilla/5.0 (compatible; RSS reader)'})
    root = ET.fromstring(urllib.request.urlopen(req, timeout=20).read())
    items = []
    for it in root.iter('item'):
        title = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', it.findtext('title') or ''))).strip()
        url = (it.findtext('link') or '').strip()
        if title and url.startswith(SITE):
            day = parsedate_to_datetime(it.findtext('pubDate')).astimezone(JST).date().isoformat()
            items.append({'title': title, 'date': day, 'source': SOURCE, 'url': url})
    if not items:
        raise ValueError('記事が見つからない')
    items.sort(key=lambda x: x['date'], reverse=True)
    data = {'updated': datetime.now(JST).date().isoformat(), 'items': items[:10]}
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(data["items"])}件を保存')

try:
    main()
except Exception as e:
    print('取得できなかったため、前回の内容を残します:', e)
    sys.exit(1)
