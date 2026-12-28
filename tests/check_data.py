"""問題データの検査。実行: python3 tests/check_data.py

1. 全問の形式（必須項目、選択肢4つ、正解番号、出典など）
2. 計算問題の全選択肢を、問題文の条件から独立に再計算した値と照合
   （正解だけでなく、誤答の理由文どおりに計算した値になっているかも確認）
"""
import json, re, sys
from fractions import Fraction as F
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / 'data'
CATS = ['life', 'risk', 'finance', 'tax', 'estate', 'inherit']
errors = []
Q = {}

for cat in CATS:
    items = json.loads((DATA / f'{cat}.json').read_text(encoding='utf-8'))
    if len(items) < 10:
        errors.append(f'{cat}: 模擬試験に必要な10問に足りない')
    for q in items:
        i = q.get('id', '?')
        def need(ok, msg):
            if not ok: errors.append(f'{i}: {msg}')
        need(i not in Q, 'IDが重複'); Q[i] = q
        need(re.fullmatch(cat + r'-\d{2,}', i), 'IDの形式')
        need(q['kind'] in ('correct', 'incorrect', 'value'), 'kind')
        need(q['kind'] != 'incorrect' or '最も不適切なもの' in q['question'], 'kindと問題文の不一致')
        need(q['kind'] == 'incorrect' or '最も適切なもの' in q['question'], 'kindと問題文の不一致')
        need(len(q['choices']) == 4 == len(set(q['choices'])), '選択肢は重複なしの4つ')
        need(len(q['choiceReasons']) == 4 and all(q['choiceReasons']), '各選択肢の理由')
        need(q['answer'] in (1, 2, 3, 4), '正解番号')
        need(q['topic'] and len(q['explanation']) >= 40, '論点・解説')
        need(q['sources'] and all(s['title'] and s['url'].startswith('https://') for s in q['sources']), '根拠資料')
        need(all(re.fullmatch(r'\d{4}-\d\d-\d\d', q[k]) for k in ('basisDate', 'verifiedOn')), '日付')
        body = json.dumps({k: v for k, v in q.items() if k != 'sources'}, ensure_ascii=False)
        need(not re.search(r'\{\d|\.\*|\*\*|TODO|undefined', body), '編集用の文字が残っている')

def r(x, places=0):  # 四捨五入
    x = F(x); d = Decimal(x.numerator) / Decimal(x.denominator)
    return F(d.quantize(Decimal(1).scaleb(-places), ROUND_HALF_UP))
def num(text):  # 「1億2,000万円」「213万1,500円」「2.04％」「1/8」→ 数値（金額は円）
    t = text.replace(',', '').replace('約', '')
    m = re.match(r'(\d+)/(\d+)$', t)
    if m: return F(int(m[1]), int(m[2]))
    m = re.match(r'(?:(\d+)億)?(?:(\d+)万)?(\d+(?:\.\d+)?)?(円|％|㎡|倍)', t)
    return F(m[1] or 0) * 10**8 + F(m[2] or 0) * 10**4 + F(m[3] or 0)
man = lambda x: F(x) * 10**4
floor_man = lambda x: man(F(x) // 1)

# 相続税・贈与税の速算表（万円）
def bracket(x, table):
    for upper, rate, ded in table:
        if x <= upper: return F(x) * F(rate, 100) - ded
SOZOKU = [(1000, 10, 0), (3000, 15, 50), (5000, 20, 200), (10000, 30, 700)]
ZOYO = [(200, 10, 0), (400, 15, 10), (600, 20, 30)]
taishoku = lambda y: (2500 - (800 + 70 * (y - 20)))
fx = lambda buy, sell: r((F(10400) * sell / (10000 * buy) - 1) * 100, 2)
bond = lambda gain, base: r((F('1.5') + gain) / base * 100, 2)
nenkin = lambda m: r(F(847300) * m / 480)
genka = lambda rate, m: F(22000000) * F(rate) * m / 12

# 問題ID: (正解の値, 誤答の値の集合)
CALC = {
    'life-01': (floor_man(120 * F('16.3514')), {floor_man(2400 * F('0.6730')), man(2400), floor_man(120 * F('24.2974'))}),
    'life-04': (r(F(10000) * 2 / 3) * 9, {r(F(10000) * 2 / 3) * 10, r(F(10000) * 2 / 3) * 12, F(90000)}),
    'life-09': (F(24000), {F(240000) * 5 / 100, F(240000) * 15 / 100, F(400000) / 10}),
    'life-12': (nenkin(420 + 30), {nenkin(420), nenkin(420 + 20), nenkin(480)}),
    'life-14': (man(12 - F(12 + 59 - 65, 2)), {man(3), man(12 - 6), man(12)}),
    'life-20': (man(800 - 85 - 120), {man(800 - 85 - 120 - 36), man(800 - 85 - 120 - 12), man(800 - 85)}),
    'risk-09': (F(40000 + 60000 // 4 + 20000 + 30000 // 2 + 10000), {F(40000 + 30000 + 25000), F(120000), F(190000)}),
    'risk-11': (man(F(1130 - 1000 - 50, 2)), {man(F(130, 2)), man(80), man(130)}),
    'risk-17': (man(1000 * F(1800) / (3000 * F('0.8'))), {man(F(1000 * 1800, 3000)), man(1000), man(1800)}),
    'finance-06': (bond(F(2, 4), 98), {r(F('1.5') / 98 * 100, 2), bond(F(2, 4), 100), bond(2, 98)}),
    'finance-13': (fx(150, 152), {F(4), fx(150, 154), fx(148, 152)}),
    'finance-14': (F('0.2') + F('1.5') + F('2.4'), {F('2.4'), F('3.9'), F(1 + 3 + 8, 3)}),
    'tax-03': (man(630 - 230), {man(630 - 330), man(600 - 230), man(670 - 230)}),
    'tax-04': (man(F(taishoku(33), 2)), {man(F(taishoku(32), 2)), man(taishoku(33)), man(F(2500, 2))}),
    'tax-05': (man(500 - 50 + 30), {man(480 - 40), man(500 - 80 + 30), man(500 - 50 + 60)}),
    'tax-13': (genka('0.046', 3), {genka('0.091', 3), genka('0.046', 9), genka('0.046', 12)}),
    'tax-18': (man(400 - 320), {man(400 - 280), man(320), man(400)}),
    'tax-19': (man(1000 + 250 + 30 - 20), {man(1000 - 250 - 30 + 20), man(1000 + 250 - 20), man(1000 + 250 + 30 + 20)}),
    'estate-04': (man(660 / F('0.055')), {man(r(240 / F('0.055'))), man(660 / F('0.05')), man(r(900 / F('0.055')))}),
    'estate-11': (F(300) * 80 / 100, {F(180), F(210), F(300)}),
    'estate-12': (F(200) * 240 / 100, {F(200) * 120 / 100, F(600), F(200) * 360 / 100}),
    'estate-13': (15 * F('9.5'), {15 * F('8.5'), F(15 * 9), F(150)}),
    'estate-17': (man(5000 - 250 - 150), {man(5000 - 350 - 150), man(5000 - 250), man(5000 - 150)}),
    'estate-19': (man(1500) * F('0.1421'), {man(1500) * F('0.20315'), man(1500) * F('0.3963'), man(4500) * F('0.1421')}),
    'inherit-03': (man(bracket(390, ZOYO)), {man(390 * F('0.15')), man(500 * F('0.15') - 10), man(bracket(500, ZOYO))}),
    'inherit-05': (man(390 * F('0.2')), {man(500 * F('0.2')), man(500), man(2890 * F('0.2'))}),
    'inherit-06': (F(1, 8), {F(1, 4), F(1, 6), F(1, 12)}),
    'inherit-07': (man(3000 + 600 * 3), {man(3000 + 600 * 2), man(3000 + 600 * 4), man(5000 + 1000 * 3)}),
    'inherit-10': (man(F(12000, 8)), {man(F(12000, 12)), man(F(12000, 4)), man(F(12000, 2))}),
    'inherit-13': (man(2000 - 1500 * F(2, 3)), {man(2000 - 1500), man(2000 - 750), man(2000 - 500)}),
    'inherit-15': (man(bracket(5000, SOZOKU) + 2 * bracket(2500, SOZOKU)),
                   {man(bracket(5000, SOZOKU) + bracket(2500, SOZOKU)), man(bracket(10000, SOZOKU)),
                    man(bracket(7400, SOZOKU) + 2 * bracket(3700, SOZOKU))}),
    'inherit-18': (man(4000 * (1 - F('0.18'))), {man(4000 * F('0.4')), man(4000 * F('0.6')), man(4000 * F('0.7'))}),
    'inherit-19': (man(8000 - 8000 * F(330, 400) * F('0.8')), {man(8000 * F('0.2')), man(8000 - 3300), man(5280)}),
}
for i, (right, wrong) in CALC.items():
    q = Q.get(i)
    if not q: errors.append(f'{i}: 問題がない'); continue
    vals = [num(c) for c in q['choices']]
    if vals[q['answer'] - 1] != right:
        errors.append(f"{i}: 正解 {q['choices'][q['answer'] - 1]} が再計算 {float(right)} と不一致")
    if set(vals) - {right} != set(wrong):
        errors.append(f"{i}: 誤答の値が不一致 {[float(v) for v in vals]} / {sorted(float(w) for w in wrong)}")

# 値の一致では表せない計算問題（記述式）は、文中の数値を確認する
def has(i, *texts):
    body = json.dumps(Q[i], ensure_ascii=False)
    for t in texts:
        if t not in body: errors.append(f'{i}: 「{t}」がない')
assert F(8 - 1, 5) == F('1.40') and F('11.5') / 10 == F('1.15')
has('finance-16', '1.40、ファンドA', '1.15')
assert (F(2400, 160), F(2400, 2000), F(16000, 2000), F(6000, 160), F(6000, 2400)) == (15, F('1.2'), 8, F('37.5'), F('2.5'))
has('finance-09', '15倍', '1.2倍', '8％', '37.5％', '2.5％')
assert (F(600, 4), F(450, 4), F(60000, 1500), F(90000, 600)) == (150, F('112.5'), 40, 150)
has('tax-20', '150％', '112.5％', '40％', '約66.7％')
has('risk-12', '保険料積立金100万円を資産計上し、福利厚生費100万円を損金算入する。')
DESCRIPTIVE = {'finance-16', 'finance-09', 'tax-20', 'risk-12'}
for i, q in Q.items():
    if q.get('calculation') and i not in CALC and i not in DESCRIPTIVE:
        errors.append(f'{i}: 計算問題なのに再計算の検査がない')

print(f'{len(Q)}問を検査（うち計算問題の再計算 {len(CALC) + len(DESCRIPTIVE)}問）')
print('\n'.join(errors) if errors else 'エラーなし')
sys.exit(bool(errors))
