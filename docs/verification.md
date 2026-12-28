# 問題の検証記録

確認日：2026年12月28日／法令基準日：2026年4月1日

## 方法

1. 国税庁、e-Gov法令検索、日本年金機構などの公式資料を取得し、各問の根拠となる文言が資料に実在することを機械的に照合した（全120問、不一致0件）。
2. 照合した文言の前後を読み、論点と合っていることを確認した。
3. 計算問題37問は、正解と誤答の数値を `tests/check_data.py` で再計算した。
4. 全問の問題文・選択肢・解説を通読した。

## 限界

- 問題の作成と検証はどちらもAIが行った。FP資格者や税理士などの専門家による確認は受けていない。
- 照合したのは各問の主要な論点で、解説や選択肢のすべての文に個別の根拠を付けてはいない。
- 「出題論点の参考」と記した日本FP協会の過去問は、一般的な理論や計算の出題形式を確認したもので、法令の根拠ではない。

## 各問の根拠

| 問題 | 論点 | 根拠資料 |
|---|---|---|
| life-01 | 係数の活用 | [日本FP協会 2級学科試験（2026年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202605_qa.pdf) |
| life-02 | 係数の選択 | [日本FP協会 2級学科試験（2026年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202605_qa.pdf) |
| life-03 | FPと関連法規 | [税理士法 第52条](https://laws.e-gov.go.jp/law/326AC1000000237)、[任意後見契約に関する法律 第3条](https://laws.e-gov.go.jp/law/411AC0000000150) |
| life-04 | 傷病手当金 | [協会けんぽ 傷病手当金](https://www.kyoukaikenpo.or.jp/g3/sb3040/r139/) |
| life-05 | 健康保険の任意継続 | [健康保険法 第3条](https://laws.e-gov.go.jp/law/211AC0000000070)、[健康保険法 第37条](https://laws.e-gov.go.jp/law/211AC0000000070)、[健康保険法 第38条](https://laws.e-gov.go.jp/law/211AC0000000070)、[健康保険法 第161条](https://laws.e-gov.go.jp/law/211AC0000000070) |
| life-06 | 後期高齢者医療制度 | [高齢者の医療の確保に関する法律 第50条](https://laws.e-gov.go.jp/law/357AC0000000080)、[高齢者の医療の確保に関する法律 第67条](https://laws.e-gov.go.jp/law/357AC0000000080)、[高齢者の医療の確保に関する法律 第104条](https://laws.e-gov.go.jp/law/357AC0000000080) |
| life-07 | 公的介護保険 | [介護保険法 第9条](https://laws.e-gov.go.jp/law/409AC0000000123)、[介護保険法 第3条](https://laws.e-gov.go.jp/law/409AC0000000123)、[介護保険法 第7条](https://laws.e-gov.go.jp/law/409AC0000000123)、[介護保険法 第49条の2](https://laws.e-gov.go.jp/law/409AC0000000123) |
| life-08 | 雇用保険の基本手当 | [ハローワーク 基本手当について](https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html)、[雇用保険法 第13条](https://laws.e-gov.go.jp/law/349AC0000000116)、[雇用保険法 第21条](https://laws.e-gov.go.jp/law/349AC0000000116)、[雇用保険法 第22条](https://laws.e-gov.go.jp/law/349AC0000000116) |
| life-09 | 高年齢雇用継続基本給付金 | [ハローワーク 雇用継続給付](https://www.hellowork.mhlw.go.jp/insurance/insurance_continue.html) |
| life-10 | 労災保険 | [労働者災害補償保険法 第14条](https://laws.e-gov.go.jp/law/322AC0000000050)、[労働者災害補償保険法 第7条](https://laws.e-gov.go.jp/law/322AC0000000050) |
| life-11 | 国民年金の被保険者 | [国民年金法 第7条](https://laws.e-gov.go.jp/law/334AC0000000141)、[日本年金機構 学生納付特例制度](https://www.nenkin.go.jp/service/kokunen/menjo/20150514.html) |
| life-12 | 老齢基礎年金の計算 | [国民年金法 第27条](https://laws.e-gov.go.jp/law/334AC0000000141)、[日本年金機構 国民年金保険料の免除・納付猶予制度](https://www.nenkin.go.jp/service/kokunen/menjo/20150428.html)、[日本年金機構 国民年金保険料の追納制度](https://www.nenkin.go.jp/service/kokunen/menjo/20150331.html) |
| life-13 | 老齢年金の繰上げ・繰下げ | [日本年金機構 年金の繰下げ受給](https://www.nenkin.go.jp/service/jukyu/roureinenkin/kuriage-kurisage/20140421-02.html)、[日本年金機構 年金の繰上げ受給](https://www.nenkin.go.jp/service/jukyu/roureinenkin/kuriage-kurisage/20140421-01.html) |
| life-14 | 在職老齢年金 | [日本年金機構 在職老齢年金制度が改正されました](https://www.nenkin.go.jp/tokusetsu/zairoukaisei.html) |
| life-15 | 公的年金の遺族給付 | [国民年金法 第37条](https://laws.e-gov.go.jp/law/334AC0000000141)、[厚生年金保険法 第60条](https://laws.e-gov.go.jp/law/329AC0000000115)、[厚生年金保険法 第63条](https://laws.e-gov.go.jp/law/329AC0000000115) |
| life-16 | 公的年金の障害給付 | [国民年金法 第33条](https://laws.e-gov.go.jp/law/334AC0000000141)、[国民年金法 第30条](https://laws.e-gov.go.jp/law/334AC0000000141)、[厚生年金保険法 第47条](https://laws.e-gov.go.jp/law/329AC0000000115) |
| life-17 | 確定拠出年金（個人型） | [国税庁 タックスアンサー No.1135 小規模企業共済等掛金控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1135.htm)、[確定拠出年金法 第33条](https://laws.e-gov.go.jp/law/413AC0000000088)、[確定拠出年金法 第62条](https://laws.e-gov.go.jp/law/413AC0000000088) |
| life-18 | 住宅ローンの返済方法 | [住宅金融支援機構 繰上返済](https://www.jhf.go.jp/hensai/kuriage/index.html)、[住宅金融支援機構 フラット35](https://www.flat35.com/loan/flat35/index.html) |
| life-19 | 教育資金 | [日本政策金融公庫 国の教育ローン よくあるご質問](https://www.jfc.go.jp/n/faq/kyoqa_m.html)、[日本政策金融公庫 国民生活事業のご案内2026（教育ローン）](https://www.jfc.go.jp/n/company/national/pdf/goannai_2026_07.pdf)、[日本政策金融公庫 教育一般貸付（国の教育ローン）](https://www.jfc.go.jp/n/finance/search/ippan.html) |
| life-20 | 可処分所得 | [日本FP協会 便利ツールで家計をチェック](https://www.jafp.or.jp/know/fp/sheet/) |
| risk-01 | 保険契約のクーリング・オフ | [保険業法 第309条](https://laws.e-gov.go.jp/law/407AC0000000105) |
| risk-02 | 保険法における告知義務 | [保険法 第4条](https://laws.e-gov.go.jp/law/420AC0000000056)、[保険法 第28条](https://laws.e-gov.go.jp/law/420AC0000000056)、[保険法 第55条](https://laws.e-gov.go.jp/law/420AC0000000056) |
| risk-03 | 保険契約者保護機構 | [生命保険文化センター 生命保険会社が破綻した場合、契約はどうなるの？](https://www.jili.or.jp/knows_learns/q_a/life_insurance/162.html)、[日本損害保険協会 契約者保護の仕組み](https://soudanguide.sonpo.or.jp/basic/7_1.html) |
| risk-04 | 生命保険料の仕組み | [生命保険文化センター 用語辞典](https://www.jili.or.jp/knows_learns/basic/explanation/index.html)、[日本損害保険協会 損害保険料の仕組み](https://soudanguide.sonpo.or.jp/basic/2_1.html) |
| risk-05 | 生命保険の商品性 | [生命保険文化センター 用語辞典](https://www.jili.or.jp/knows_learns/basic/explanation/index.html)、[生命保険文化センター 収入保障保険](https://www.jili.or.jp/knows_learns/basic/kind_main/40.html) |
| risk-06 | 個人年金保険 | [生命保険文化センター 用語辞典](https://www.jili.or.jp/knows_learns/basic/explanation/index.html)、[生命保険文化センター 個人年金保険](https://www.jili.or.jp/knows_learns/basic/kind_main/30.html) |
| risk-07 | 払済保険と延長保険 | [生命保険文化センター 用語辞典](https://www.jili.or.jp/knows_learns/basic/explanation/index.html)、[生命保険文化センター 払済保険・延長保険への変更等](https://www.jili.or.jp/knows_learns/basic/continuance/97.html)、[生命保険文化センター 保険料の払込猶予期間と失効](https://www.jili.or.jp/knows_learns/basic/continuance/98.html) |
| risk-08 | 契約の失効・復活と契約者貸付 | [生命保険文化センター 復活・復旧](https://www.jili.or.jp/knows_learns/basic/continuance/94.html)、[生命保険文化センター 配当金の引出し・契約者貸付](https://www.jili.or.jp/knows_learns/basic/continuance/93.html) |
| risk-09 | 生命保険料控除 | [国税庁 タックスアンサー No.1140 生命保険料控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1140.htm)、[所得税法 第76条](https://laws.e-gov.go.jp/law/340AC0000000033) |
| risk-10 | 死亡保険金と税金 | [国税庁 タックスアンサー No.1750 死亡保険金を受け取ったとき](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1750.htm) |
| risk-11 | 解約返戻金と一時所得 | [国税庁 タックスアンサー No.1490 一時所得](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1490.htm)、[国税庁 タックスアンサー No.1755 生命保険契約に係る満期保険金等を受け取ったとき](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1755.htm) |
| risk-12 | 法人契約の養老保険 | [国税庁 タックスアンサー No.5360 養老保険の保険料の取扱い（令和元年7月8日前契約分）](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5360.htm) |
| risk-13 | 法人契約の定期保険 | [国税庁 タックスアンサー No.5364 定期保険及び第三分野保険の保険料の取扱い（令和元年7月8日以後契約分）](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5364.htm)、[国税庁 法人税基本通達 第9章第3節 保険料等](https://www.nta.go.jp/law/tsutatsu/kihon/hojin/09/09_03.htm) |
| risk-14 | 自賠責保険 | [自動車損害賠償保障法施行令 第2条](https://laws.e-gov.go.jp/law/330CO0000000286)、[自動車損害賠償保障法施行令 第1条](https://laws.e-gov.go.jp/law/330CO0000000286)、[自動車損害賠償保障法 第16条](https://laws.e-gov.go.jp/law/330AC0000000097) |
| risk-15 | 任意の自動車保険 | [日本損害保険協会 損害保険Q&A 問11 人身傷害保険](https://soudanguide.sonpo.or.jp/car/q011.html)、[日本損害保険協会 損害保険Q&A 問15 車両保険](https://soudanguide.sonpo.or.jp/car/q015.html)、[日本損害保険協会 損害保険Q&A 問7 対人賠償責任保険](https://soudanguide.sonpo.or.jp/car/q007.html)、[日本損害保険協会 損害保険Q&A 問6 任意の自動車保険](https://soudanguide.sonpo.or.jp/car/q006.html) |
| risk-16 | 地震保険 | [財務省 地震保険制度の概要](https://www.mof.go.jp/policy/financial_system/earthquake_insurance/jisin.htm) |
| risk-17 | 火災保険の比例てん補 | [保険法 第19条](https://laws.e-gov.go.jp/law/420AC0000000056) |
| risk-18 | 傷害保険と海外旅行保険 | [日本損害保険協会 損害保険Q&A 問70 傷害保険](https://soudanguide.sonpo.or.jp/body/q070.html)、[日本損害保険協会 損害保険Q&A 問77 海外旅行保険](https://soudanguide.sonpo.or.jp/body/q077.html) |
| risk-19 | 企業のリスクと賠償責任保険 | [日本損害保険協会 損害保険Q&A 問94](https://soudanguide.sonpo.or.jp/body/q094.html) |
| risk-20 | 第三分野の保険 | [日本FP協会 2級学科試験（2026年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202605_qa.pdf)、[生命保険文化センター 用語辞典](https://www.jili.or.jp/knows_learns/basic/explanation/index.html)、[生命保険文化センター がん保険](https://www.jili.or.jp/knows_learns/basic/kind_main/34.html) |
| finance-01 | 経済指標 | [内閣府 景気動向指数の利用の手引](https://www.esri.cao.go.jp/jp/stat/di/di3.html)、[日本銀行 教えて！にちぎん 短観とは何ですか？](https://www.boj.or.jp/about/education/oshiete/statistics/h12.htm)、[総務省統計局 消費者物価指数（CPI）](https://www.stat.go.jp/data/cpi/index.html) |
| finance-02 | 金融政策 | [日本銀行 金融政策の概要](https://www.boj.or.jp/mopo/outline/index.htm)、[日本銀行 教えて！にちぎん 金融政策とは何ですか？](https://www.boj.or.jp/about/education/oshiete/seisaku/b26.htm) |
| finance-03 | 預金保険制度 | [預金保険法 第54条の2](https://laws.e-gov.go.jp/law/346AC0000000034)、[預金保険法施行令 第6条の3](https://laws.e-gov.go.jp/law/346CO0000000111)、[預金保険法 第51条](https://laws.e-gov.go.jp/law/346AC0000000034)、[金融庁 預金保険制度](https://www.fsa.go.jp/policy/payoff/index.html) |
| finance-04 | 投資信託のコストと分配金 | [所得税法 第9条](https://laws.e-gov.go.jp/law/340AC0000000033)、[日本FP協会 2級学科試験（2025年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202505_qa.pdf) |
| finance-05 | 投資信託の運用手法 | [日本FP協会 2級学科試験（2025年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202505_qa.pdf) |
| finance-06 | 債券の最終利回り | [日本FP協会 2級学科試験（2025年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202505_qa.pdf) |
| finance-07 | 債券の性質 | [日本FP協会 2級学科試験（2025年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202505_qa.pdf) |
| finance-08 | 個人向け国債 | [財務省 個人向け国債 商品概要](https://www.mof.go.jp/jgbs/individual/kojinmuke/main/outline/index.html) |
| finance-09 | 株式の投資指標 | [日本FP協会 2級学科試験（2026年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202605_qa.pdf) |
| finance-10 | 株式の売買 | [日本取引所グループ 売買成立の方法](https://www.jpx.co.jp/equities/trading/domestic/04.html) |
| finance-11 | 信用取引 | [日本取引所グループ 信用取引制度の概要](https://www.jpx.co.jp/equities/trading/margin/outline/index.html)、[日本取引所グループ 信用取引の目的・仕組み](https://www.jpx.co.jp/equities/trading/margin/outline/01.html) |
| finance-12 | 株価指数 | [日本取引所グループ TOPIX](https://www.jpx.co.jp/markets/indices/topix/index.html)、[日本FP協会 2級学科試験（2025年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202505_qa.pdf) |
| finance-13 | 外貨預金の利回り | [日本FP協会 2級学科試験（2026年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202605_qa.pdf) |
| finance-14 | ポートフォリオの期待収益率 | [日本FP協会 2級学科試験（2025年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202505_qa.pdf) |
| finance-15 | ポートフォリオ理論 | [GPIF 分散投資の意義③](https://www.gpif.go.jp/gpif/diversification3.html) |
| finance-16 | シャープレシオ | [日本FP協会 2級学科試験（2026年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202605_qa.pdf) |
| finance-17 | NISA | [国税庁 タックスアンサー No.1535 NISA制度](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1535.htm)、[金融庁 NISAを知る](https://www.fsa.go.jp/policy/nisa2/know/index.html) |
| finance-18 | 上場株式等の税金 | [国税庁 タックスアンサー No.1474 上場株式等に係る譲渡損失の損益通算及び繰越控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1474.htm)、[国税庁 タックスアンサー No.1331 上場株式等の配当等に係る申告分離課税制度](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1331.htm)、[国税庁 タックスアンサー No.1250 配当所得があるとき(配当控除)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1250.htm)、[国税庁 タックスアンサー No.1476 特定口座制度](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1476.htm) |
| finance-19 | オプション取引 | [日本取引所グループ 有価証券オプション 商品概要](https://www.jpx.co.jp/derivatives/products/individual/securities-options/index.html) |
| finance-20 | 金融取引の関連法規 | [消費者契約法 第4条](https://laws.e-gov.go.jp/law/412AC0000000061)、[金融サービスの提供及び利用環境の整備等に関する法律 第6条](https://laws.e-gov.go.jp/law/412AC0000000101)、[金融サービスの提供及び利用環境の整備等に関する法律 第7条](https://laws.e-gov.go.jp/law/412AC0000000101)、[金融商品取引法 第40条](https://laws.e-gov.go.jp/law/323AC0000000025) |
| tax-01 | 所得税の仕組み | [国税庁 タックスアンサー No.2260 所得税の税率](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm)、[国税庁 タックスアンサー No.1600 公的年金等の課税関係](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1600.htm) |
| tax-02 | 所得の種類 | [国税庁 タックスアンサー No.1300 所得の区分のあらまし](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1300.htm)、[国税庁 タックスアンサー No.1370 不動産収入を受け取ったとき(不動産所得)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1370.htm)、[国税庁 タックスアンサー No.1600 公的年金等の課税関係](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1600.htm) |
| tax-03 | 不動産所得の計算 | [国税庁 タックスアンサー No.1370 不動産収入を受け取ったとき(不動産所得)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1370.htm) |
| tax-04 | 退職所得の計算 | [国税庁 タックスアンサー No.1420 退職金を受け取ったとき(退職所得)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1420.htm) |
| tax-05 | 総所得金額の計算 | [国税庁 タックスアンサー No.1391 不動産所得が赤字のときの他の所得との通算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1391.htm)、[国税庁 タックスアンサー No.2250 損益通算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2250.htm)、[国税庁 タックスアンサー No.1490 一時所得](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1490.htm) |
| tax-06 | 損益通算 | [国税庁 タックスアンサー No.2250 損益通算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2250.htm) |
| tax-07 | 医療費控除 | [国税庁 タックスアンサー No.1122 医療費控除の対象となる医療費](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1122.htm)、[国税庁 タックスアンサー No.1120 医療費を支払ったとき（医療費控除）](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1120.htm) |
| tax-08 | 扶養控除 | [国税庁 タックスアンサー No.1180 扶養控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1180.htm)、[国税庁 タックスアンサー No.1191 配偶者控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1191.htm)、[所得税法 第2条](https://laws.e-gov.go.jp/law/340AC0000000033) |
| tax-09 | 地震保険料控除・社会保険料控除など | [国税庁 タックスアンサー No.1145 地震保険料控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1145.htm)、[国税庁 タックスアンサー No.1130 社会保険料控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1130.htm)、[国税庁 タックスアンサー No.1135 小規模企業共済等掛金控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1135.htm)、[国税庁 タックスアンサー No.1150 一定の寄附金を支払ったとき(寄附金控除)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1150.htm) |
| tax-10 | 住宅ローン控除 | [国税庁 タックスアンサー No.1212 住宅の新築等をし、令和3年までに居住の用に供した場合(住宅借入金等特別控除)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1212.htm)、[国税庁 タックスアンサー No.1211-1 住宅の新築等をし、令和4年以降に居住の用に供した場合（住宅借入金等特別控除）](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1211-1.htm) |
| tax-11 | 確定申告と準確定申告 | [国税庁 タックスアンサー No.2022 納税者が死亡したときの確定申告(準確定申告)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2022.htm)、[国税庁 タックスアンサー No.1900 給与所得者で確定申告が必要な人](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1900.htm)、[国税庁 タックスアンサー No.2020 確定申告](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2020.htm) |
| tax-12 | 青色申告 | [国税庁 タックスアンサー No.2070 青色申告制度](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2070.htm)、[国税庁 タックスアンサー No.2075 青色事業専従者給与と事業専従者控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2075.htm) |
| tax-13 | 減価償却費の計算 | [国税庁 タックスアンサー No.2100 減価償却のあらまし](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2100.htm)、[国税庁 タックスアンサー No.2106 定額法と定率法による減価償却(平成19年4月1日以後に取得する場合)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2106.htm) |
| tax-14 | 法人税の仕組み | [法人税法 第74条](https://laws.e-gov.go.jp/law/340AC0000000034)、[法人税法 第22条](https://laws.e-gov.go.jp/law/340AC0000000034)、[国税庁 タックスアンサー No.5762 青色申告書を提出した事業年度の欠損金の繰越控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5762.htm)、[法人税法 第13条](https://laws.e-gov.go.jp/law/340AC0000000034) |
| tax-15 | 法人税の損金 | [国税庁 タックスアンサー No.5300 損金の額に算入される租税公課等の範囲と損金算入時期](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5300.htm)、[国税庁 タックスアンサー No.5211 役員に対する給与（平成29年4月1日以後支給決議分）](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5211.htm) |
| tax-16 | 会社と役員間の取引 | [日本FP協会 2級学科試験（2026年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202605_qa.pdf)、[所得税法 第59条](https://laws.e-gov.go.jp/law/340AC0000000033)、[国税庁 タックスアンサー No.5202 役員等に対する経済的利益](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5202.htm) |
| tax-17 | 消費税 | [国税庁 タックスアンサー No.6201 非課税となる取引](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6201.htm)、[国税庁 タックスアンサー No.6501 納税義務の免除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6501.htm)、[国税庁 タックスアンサー No.6601 申告と納税](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6601.htm) |
| tax-18 | 簡易課税制度の計算 | [国税庁 タックスアンサー No.6505 簡易課税制度](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6505.htm) |
| tax-19 | 法人税の申告調整 | [国税庁 タックスアンサー No.5300 損金の額に算入される租税公課等の範囲と損金算入時期](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hojin/5300.htm)、[法人税法 第23条](https://laws.e-gov.go.jp/law/340AC0000000034) |
| tax-20 | 財務分析 | [日本FP協会 2級学科試験（2025年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202505_qa.pdf) |
| estate-01 | 不動産の登記 | [不動産登記法 第119条](https://laws.e-gov.go.jp/law/416AC0000000123)、[不動産登記法 第47条](https://laws.e-gov.go.jp/law/416AC0000000123)、[不動産登記法 第12条](https://laws.e-gov.go.jp/law/416AC0000000123) |
| estate-02 | 登記申請の義務化 | [不動産登記法 第76条の2](https://laws.e-gov.go.jp/law/416AC0000000123)、[不動産登記法 第76条の5](https://laws.e-gov.go.jp/law/416AC0000000123)、[不動産登記法 第164条](https://laws.e-gov.go.jp/law/416AC0000000123) |
| estate-03 | 土地の価格 | [日本FP協会 2級学科試験（2026年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202605_qa.pdf)、[地方税法 第341条](https://laws.e-gov.go.jp/law/325AC0000000226)、[地価公示法 第2条](https://laws.e-gov.go.jp/law/344AC0000000049) |
| estate-04 | 収益還元法 | [国土交通省 不動産鑑定評価基準](https://www.mlit.go.jp/common/001204083.pdf) |
| estate-05 | 宅地建物の媒介契約 | [宅地建物取引業法 第34条の2](https://laws.e-gov.go.jp/law/327AC1000000176)、[宅地建物取引業法施行規則 第15条の10](https://laws.e-gov.go.jp/law/332M50004000012) |
| estate-06 | 不動産の売買契約 | [民法 第557条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第566条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第536条](https://laws.e-gov.go.jp/law/129AC0000000089)、[宅地建物取引業法 第39条](https://laws.e-gov.go.jp/law/327AC1000000176) |
| estate-07 | 借地権 | [借地借家法 第23条](https://laws.e-gov.go.jp/law/403AC0000000090)、[借地借家法 第3条](https://laws.e-gov.go.jp/law/403AC0000000090)、[借地借家法 第22条](https://laws.e-gov.go.jp/law/403AC0000000090) |
| estate-08 | 借家契約 | [借地借家法 第28条](https://laws.e-gov.go.jp/law/403AC0000000090)、[借地借家法 第29条](https://laws.e-gov.go.jp/law/403AC0000000090)、[借地借家法 第38条](https://laws.e-gov.go.jp/law/403AC0000000090)、[借地借家法 第31条](https://laws.e-gov.go.jp/law/403AC0000000090) |
| estate-09 | 区分所有法 | [建物の区分所有等に関する法律 第31条](https://laws.e-gov.go.jp/law/337AC0000000069)、[建物の区分所有等に関する法律 第62条](https://laws.e-gov.go.jp/law/337AC0000000069)、[建物の区分所有等に関する法律 第34条](https://laws.e-gov.go.jp/law/337AC0000000069)、[建物の区分所有等に関する法律 第22条](https://laws.e-gov.go.jp/law/337AC0000000069) |
| estate-10 | 都市計画法 | [都市計画法 第13条](https://laws.e-gov.go.jp/law/343AC0000000100)、[都市計画法 第4条](https://laws.e-gov.go.jp/law/343AC0000000100)、[都市計画法 第7条](https://laws.e-gov.go.jp/law/343AC0000000100)、[都市計画法施行令 第19条](https://laws.e-gov.go.jp/law/344CO0000000158) |
| estate-11 | 建蔽率の計算 | [建築基準法 第53条](https://laws.e-gov.go.jp/law/325AC0000000201)、[建築基準法 第52条](https://laws.e-gov.go.jp/law/325AC0000000201) |
| estate-12 | 容積率の計算 | [建築基準法 第52条](https://laws.e-gov.go.jp/law/325AC0000000201) |
| estate-13 | 2項道路とセットバック | [建築基準法 第42条](https://laws.e-gov.go.jp/law/325AC0000000201) |
| estate-14 | 建築基準法の規制 | [建築基準法 第91条](https://laws.e-gov.go.jp/law/325AC0000000201)、[建築基準法 第43条](https://laws.e-gov.go.jp/law/325AC0000000201)、[建築基準法 第65条](https://laws.e-gov.go.jp/law/325AC0000000201) |
| estate-15 | 農地法 | [農地法 第3条](https://laws.e-gov.go.jp/law/327AC0000000229)、[農地法 第4条](https://laws.e-gov.go.jp/law/327AC0000000229)、[農地法 第3条の3](https://laws.e-gov.go.jp/law/327AC0000000229) |
| estate-16 | 不動産の取得・保有に係る税金 | [地方税法 第73条の7](https://laws.e-gov.go.jp/law/325AC0000000226)、[地方税法 第359条](https://laws.e-gov.go.jp/law/325AC0000000226)、[地方税法 第349条の3の2](https://laws.e-gov.go.jp/law/325AC0000000226)、[地方税法 第702条の4](https://laws.e-gov.go.jp/law/325AC0000000226) |
| estate-17 | 土地建物の譲渡所得 | [国税庁 タックスアンサー No.3258 取得費が分からないとき](https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3258.htm)、[国税庁 タックスアンサー No.3202 譲渡所得の計算のしかた(分離課税)](https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3202.htm) |
| estate-18 | 居住用財産の譲渡の特例 | [国税庁 タックスアンサー No.3302 マイホームを売ったときの特例](https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3302.htm)、[国税庁 タックスアンサー No.3305 マイホームを売ったときの軽減税率の特例](https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3305.htm) |
| estate-19 | 居住用財産の譲渡の税額 | [国税庁 タックスアンサー No.3305 マイホームを売ったときの軽減税率の特例](https://www.nta.go.jp/taxes/shiraberu/taxanswer/joto/3305.htm) |
| estate-20 | 土地の有効活用 | [日本FP協会 2級学科試験（2025年5月公表）※出題論点の参考](https://www.jafp.or.jp/exam/mohan/files/g2_202505_qa.pdf) |
| inherit-01 | 贈与契約 | [民法 第550条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第552条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第554条](https://laws.e-gov.go.jp/law/129AC0000000089) |
| inherit-02 | 贈与税の課税財産 | [国税庁 タックスアンサー No.4405 贈与税がかからない場合](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4405.htm)、[国税庁 タックスアンサー No.4423 個人から著しく低い価額で財産を譲り受けたとき](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4423.htm) |
| inherit-03 | 贈与税の計算（暦年課税） | [国税庁 タックスアンサー No.4408 贈与税の計算と税率（暦年課税）](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4408.htm) |
| inherit-04 | 贈与税の配偶者控除 | [国税庁 タックスアンサー No.4452 夫婦の間で居住用の不動産を贈与したときの配偶者控除](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4452.htm) |
| inherit-05 | 相続時精算課税制度 | [国税庁 タックスアンサー No.4103 相続時精算課税の選択](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4103.htm) |
| inherit-06 | 法定相続分 | [民法 第900条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第939条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第887条](https://laws.e-gov.go.jp/law/129AC0000000089) |
| inherit-07 | 相続税の基礎控除 | [国税庁 タックスアンサー No.4152 相続税の計算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4152.htm)、[国税庁 タックスアンサー No.4170 相続人の中に養子がいるとき](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4170.htm) |
| inherit-08 | 相続の承認と放棄 | [民法 第923条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第915条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第921条](https://laws.e-gov.go.jp/law/129AC0000000089) |
| inherit-09 | 遺言 | [法務局における遺言書の保管等に関する法律 第11条](https://laws.e-gov.go.jp/law/430AC0000000073)、[民法 第968条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第969条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第1022条](https://laws.e-gov.go.jp/law/129AC0000000089) |
| inherit-10 | 遺留分の計算 | [民法 第1042条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第1046条](https://laws.e-gov.go.jp/law/129AC0000000089) |
| inherit-11 | 配偶者居住権 | [民法 第1032条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第1030条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第1031条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第1028条](https://laws.e-gov.go.jp/law/129AC0000000089) |
| inherit-12 | 遺産分割 | [民法 第907条](https://laws.e-gov.go.jp/law/129AC0000000089)、[民法 第908条](https://laws.e-gov.go.jp/law/129AC0000000089)、[国税庁 タックスアンサー No.4173 代償分割が行われた場合の相続税の課税価格の計算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4173.htm) |
| inherit-13 | 死亡保険金の非課税限度額 | [国税庁 タックスアンサー No.4114 相続税の課税対象になる死亡保険金](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4114.htm) |
| inherit-14 | 債務控除と葬式費用 | [国税庁 タックスアンサー No.4129 相続財産から控除できる葬式費用](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4129.htm)、[国税庁 タックスアンサー No.4126 相続財産から控除できる債務](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4126.htm) |
| inherit-15 | 相続税の総額 | [国税庁 タックスアンサー No.4155 相続税の税率](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm)、[国税庁 タックスアンサー No.4152 相続税の計算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4152.htm) |
| inherit-16 | 2割加算と配偶者の税額軽減 | [国税庁 タックスアンサー No.4157 相続税額の2割加算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4157.htm)、[国税庁 タックスアンサー No.4158 配偶者の税額の軽減](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4158.htm) |
| inherit-17 | 相続税の申告と納付 | [国税庁 タックスアンサー No.4205 相続税の申告と納税](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4205.htm)、[国税庁 タックスアンサー No.4211 相続税の延納](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4211.htm)、[国税庁 タックスアンサー No.4214 相続税の物納](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4214.htm) |
| inherit-18 | 貸家建付地の評価 | [国税庁 タックスアンサー No.4614 貸家建付地の評価](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hyoka/4614.htm) |
| inherit-19 | 小規模宅地等の特例 | [国税庁 タックスアンサー No.4124 相続した事業の用や居住の用の宅地等の価額の特例（小規模宅地等の特例）](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4124.htm) |
| inherit-20 | 取引相場のない株式の評価 | [国税庁 タックスアンサー No.4638 取引相場のない株式の評価](https://www.nta.go.jp/taxes/shiraberu/taxanswer/hyoka/4638.htm) |
