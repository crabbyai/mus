"""Build /teacher/ja/wasei/: 和製英語・カタカナ語 一覧 (Japanese).

Each entry: (katakana, natural English, English note, Japanese note, topic).
Edit the lists below and run:  python3 scripts/build_wasei_ja.py
"""
import html, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "portfolio", "teacher", "ja", "wasei")
URL = "https://crabbyai.github.io/mus/teacher/ja/wasei/"

OLD = [
    ('マンション', 'an apartment / a condo', '“Mansion” in English means a very large, expensive house.', '英語の mansion は「大豪邸」の意味です。', 'home'),
    ('サラリーマン', 'an office worker', '“Salaryman” is understood, but sounds unusual.', 'salaryman は通じますが不自然です。', 'work'),
    ('コンセント', 'an outlet / a socket', '“Consent” means permission.', 'consent は「同意」の意味です。', 'home'),
    ('ノートパソコン', 'a laptop', '“Notebook” usually means a paper notebook.', 'notebook は普通「紙のノート」です。', 'shop'),
    ('ガソリンスタンド', 'a gas station / a petrol station', '', '米: gas station、英: petrol station。', 'car'),
    ('ペットボトル', 'a plastic bottle', '“PET” is the plastic, not the bottle.', 'PET は素材の名前です。', 'food'),
    ('シャープペンシル', 'a mechanical pencil', '“Sharp pencil” means a pencil with a sharp point.', 'sharp pencil は「先のとがった鉛筆」です。', 'work'),
    ('ホッチキス', 'a stapler', 'Hotchkiss is a brand name.', 'ホッチキスは商標名です。', 'work'),
    ('クーラー', 'an air conditioner', 'A “cooler” is a box that keeps drinks cold.', 'cooler は「保冷ボックス」です。', 'home'),
    ('フライドポテト', 'French fries / chips', '', '米: French fries、英: chips。', 'food'),
    ('アルバイト', 'a part-time job', '“Arbeit” is German for work.', 'Arbeit はドイツ語です。', 'work'),
    ('バイキング', 'a buffet', 'Vikings were Scandinavian sailors.', 'Viking は北欧の海賊のことです。', 'food'),
    ('ベビーカー', 'a stroller / a pram', '', '米: stroller、英: pram / pushchair。', 'home'),
    ('ハンドル（車）', 'a steering wheel', 'A “handle” is for a door or a bag.', 'handle はドアやかばんの取っ手です。', 'car'),
    ('フロントガラス', 'a windshield / a windscreen', '', '米: windshield、英: windscreen。', 'car'),
    ('クラクション', 'a horn', '“Honk the horn.”', '「honk the horn（クラクションを鳴らす）」と言います。', 'car'),
    ('ワンピース', 'a dress', '“One-piece” usually means a swimsuit.', 'one-piece は普通「水着」です。', 'wear'),
    ('トレーナー', 'a sweatshirt', 'A “trainer” is a coach, or a sneaker in the UK.', 'trainer はコーチ、またはイギリスではスニーカー。', 'wear'),
    ('パーカー', 'a hoodie', '', 'フード付きなら hoodie。', 'wear'),
    ('ジェットコースター', 'a roller coaster', '', 'roller coaster が自然です。', 'fun'),
    ('モーニングコール', 'a wake-up call', '', 'ホテルでは wake-up call。', 'home'),
    ('シュークリーム', 'a cream puff', '“Shoe cream” sounds like shoe polish!', 'shoe cream は「靴クリーム」に聞こえます。', 'food'),
    ('ホットケーキ', 'a pancake', '', 'pancake が普通です。', 'food'),
    ('コンビニ', 'a convenience store', '', 'convenience store と言います。', 'shop'),
    ('テンションが高い', 'excited / full of energy', '“Tension” means stress.', 'tension は「緊張・ストレス」の意味です。', 'fun'),
    ('マイペース', 'easygoing / at your own pace', '', 'do things at your own pace と言います。', 'fun'),
    ('スキンシップ', 'physical affection / hugs', '', 'physical affection が自然です。', 'fun'),
    ('ナイーブ', 'sensitive', '“Naive” means too trusting, lacking experience.', 'naive は「世間知らず」の意味です。', 'fun'),
    ('クレーム', 'a complaint', 'A “claim” is a statement or a request for money.', 'claim は「主張・請求」です。', 'work'),
    ('カンニング', 'cheating (on a test)', '“Cunning” means clever in a sneaky way.', 'cunning は「ずる賢い」の意味です。', 'work'),
    ('ドンマイ', "Don't worry about it. / Never mind.", '', "Don't worry about it. が自然です。", 'fun'),
    ('ゲームセンター', 'an arcade', '', 'arcade (game arcade) と言います。', 'fun'),
    ('リフォーム', 'a renovation / remodeling', '“Reform” means changing a system or law.', 'reform は「制度の改革」です。', 'home'),
    ('ペーパードライバー', 'someone who has a license but rarely drives', '', 'I have a license, but I rarely drive.', 'car'),
    ('フリーダイヤル', 'a toll-free number', '', 'toll-free number と言います。', 'work'),
    ('キーホルダー', 'a keychain / a key ring', '', 'keychain が自然です。', 'home'),
    ('ガードマン', 'a security guard', '', 'security guard と言います。', 'work'),
    ('ビニール袋', 'a plastic bag', '', 'plastic bag と言います。', 'shop'),
    ('レンジ（電子）', 'a microwave', 'A “range” is a stove/oven.', 'range は「コンロ・オーブン」です。', 'home'),
    ('ストーブ', 'a heater', 'A “stove” is for cooking in American English.', 'アメリカ英語の stove は「調理用コンロ」です。', 'home'),
    ('スマート', 'slim', '“Smart” means intelligent (or well-dressed).', 'smart は「頭がいい」の意味です。', 'fun'),
    ('ライブ', 'a concert / a live show', '', 'a concert / a gig と言います。', 'fun'),
]

NEW = [
    ("エアコン", "an air conditioner / AC", "", "air conditioner、話し言葉では AC（エーシー）。", "home"),
    ("リモコン", "a remote (control)", "", "the remote だけで通じます。", "home"),
    ("ドライヤー", "a hair dryer", "A “dryer” is usually a clothes dryer.", "dryer だけだと「衣類乾燥機」です。", "home"),
    ("ミシン", "a sewing machine", "", "machine がなまった言葉です。", "home"),
    ("ヘルスメーター", "a bathroom scale", "", "体重計は a (bathroom) scale。", "home"),
    ("ガムテープ", "packing tape / duct tape", "", "荷造り用は packing tape。", "home"),
    ("セロテープ", "Scotch tape / Sellotape", "Both are brand names.", "どちらも商標名。米: Scotch tape、英: Sellotape。", "home"),
    ("マジック（ペン）", "a marker", "", "Magic Marker は商標名。a marker が普通です。", "home"),
    ("ダンボール", "a cardboard box", "", "a cardboard box と言います。", "home"),
    ("ポスト", "a mailbox / a postbox", "", "米: mailbox、英: postbox。post は「郵便・投稿」。", "home"),
    ("フローリング", "wooden floors / hardwood floors", "", "flooring は「床材」全般を指します。", "home"),
    ("ベランダ", "a balcony", "", "マンションの上の階なら balcony。", "home"),
    ("マイホーム", "my own house / a home of my own", "", "buy my own house のように言います。", "home"),
    ("ベッドタウン", "a commuter town / a bedroom community", "", "a commuter town が自然です。", "home"),
    ("ライフライン", "utilities (water, power and gas)", "A “lifeline” is something that saves you.", "lifeline は「命綱・頼みの綱」です。", "home"),
    ("ピーマン", "a green pepper / a bell pepper", "From the French “piment”.", "フランス語の piment から来た言葉です。", "food"),
    ("ハンバーグ", "a hamburger steak", "A “hamburger” is usually in a bun.", "hamburger は普通パンにはさんだもの。", "food"),
    ("アメリカンドッグ", "a corn dog", "", "a corn dog と言います。", "food"),
    ("ソフトクリーム", "soft-serve (ice cream)", "", "soft cream では通じません。", "food"),
    ("ジュース（炭酸など）", "a soft drink / soda", "“Juice” means fruit juice.", "英語の juice は果汁の飲み物です。", "food"),
    ("サイダー", "lemon-lime soda", "“Cider” is an apple drink.", "英語の cider は「りんごの飲み物」（イギリスではお酒）。", "food"),
    ("モーニング（喫茶店）", "a breakfast special", "", "a breakfast set / special と言います。", "food"),
    ("ワイシャツ", "a dress shirt", "", "white shirt がなまった言葉です。", "wear"),
    ("ジーパン", "jeans", "", "jeans（いつも複数形）。", "wear"),
    ("チャック", "a zipper / a zip", "", "米: zipper、英: zip。", "wear"),
    ("マフラー", "a scarf", "In American English, a “muffler” is on a car.", "アメリカ英語の muffler は車の「消音器」です。", "wear"),
    ("ジャンパー", "a jacket", "In British English, a “jumper” is a sweater.", "イギリス英語の jumper は「セーター」です。", "wear"),
    ("ノースリーブ", "sleeveless", "", "a sleeveless top のように言います。", "wear"),
    ("フリーサイズ", "one size fits all", "", "one size fits all と表示されます。", "wear"),
    ("オーダーメイド", "custom-made / made-to-order", "", "a custom-made suit のように言います。", "wear"),
    ("ペアルック", "matching outfits", "", "wear matching outfits と言います。", "wear"),
    ("ノーメイク", "no makeup / without makeup", "", "I'm not wearing any makeup. のように言います。", "wear"),
    ("バックミラー", "a rearview mirror", "", "a rearview mirror と言います。", "car"),
    ("オープンカー", "a convertible", "", "屋根が開く車は a convertible。", "car"),
    ("パンク", "a flat tire / a flat tyre", "“Punk” is a music style.", "punk は音楽のジャンル。I have a flat tire.", "car"),
    ("エンスト", "stall (The engine stalled.)", "", "The engine stalled. と言います。", "car"),
    ("バイク", "a motorcycle / a motorbike", "", "bike は「自転車」の意味で使うことが多いです。", "car"),
    ("ガソリン", "gas / petrol", "", "米: gas、英: petrol。", "car"),
    ("アンケート", "a survey / a questionnaire", "From the French “enquête”.", "フランス語の enquête から来た言葉です。", "work"),
    ("ノルマ", "a quota / a target", "From the Russian “norma”.", "ロシア語の norma から来た言葉です。", "work"),
    ("ベースアップ", "a pay raise / a pay rise", "", "米: raise、英: rise。", "work"),
    ("コストダウン", "cost reduction / cutting costs", "", "cut costs と言います。", "work"),
    ("アフターサービス", "after-sales service / customer support", "", "after-sales service と言います。", "work"),
    ("マンツーマン", "one-on-one / private", "", "one-on-one lessons と言います。", "work"),
    ("ゼミ", "a seminar", "From the German “Seminar”.", "ドイツ語の Seminar から来た言葉です。", "work"),
    ("アポ", "an appointment", "", "I have an appointment at 3. のように言います。", "work"),
    ("スキルアップ", "improve your skills", "", "improve my English skills のように言います。", "work"),
    ("ブラインドタッチ", "touch typing", "", "touch typing と言います。", "work"),
    ("レジ", "the checkout / the cash register", "", "スーパーのレジは the checkout。", "shop"),
    ("ポイントカード", "a loyalty card / a rewards card", "", "a loyalty card と言います。", "shop"),
    ("フリーマーケット", "a flea market", "“Flea”, not “free”.", "free ではなく flea（ノミ）です。", "shop"),
    ("バーゲン", "a sale", "A “bargain” is a good deal.", "bargain は「お買い得品」です。", "shop"),
    ("ホームページ", "a website", "A “homepage” is only the top page.", "homepage はサイトのトップページだけ。", "shop"),
    ("パソコン", "a computer / a PC", "", "a computer か a PC。", "shop"),
    ("タッチパネル", "a touchscreen", "", "a touchscreen が自然です。", "shop"),
    ("バージョンアップ", "an update / an upgrade", "", "update the app のように言います。", "shop"),
    ("テレビゲーム", "a video game", "", "video games と言います。", "shop"),
    ("ファイト！", "You can do it! / Go for it!", "“Fight” means a fight.", "fight は「けんか・戦い」です。", "fun"),
    ("ガッツポーズ", "a fist pump", "", "a fist pump と言います。", "fun"),
    ("ハイタッチ", "a high five", "", "Give me a high five! と言います。", "fun"),
    ("キャッチボール", "playing catch", "", "Let's play catch. と言います。", "fun"),
    ("ナイター", "a night game", "", "野球の夜の試合は a night game。", "fun"),
    ("タレント", "a TV personality / a celebrity", "“Talent” means a natural skill.", "talent は「才能」です。", "fun"),
    ("サイン（有名人の）", "an autograph", "A “sign” is a board or a signal.", "書類なら signature。sign は「看板・標識」。", "fun"),
    ("マスコミ", "the media / the press", "", "the media と言います。", "fun"),
    ("オーバー（大げさ）", "over the top / exaggerated", "", "That's a bit over the top. のように言います。", "fun"),
    ("ドクターストップ", "doctor's orders", "", "on doctor's orders のように言います。", "fun"),
]

WORDS = OLD + NEW
DANGER = ["マンション", "コンセント", "クレーム", "テンションが高い", "ナイーブ", "カンニング", "スマート", "シュークリーム"]
TOPICS = [("all", "すべて"), ("home", "🏠 家・生活"), ("food", "🍔 食べ物"), ("wear", "👕 服"), ("car", "🚗 車・交通"),
          ("work", "💼 仕事・学校"), ("shop", "🛒 買い物・IT"), ("fun", "💬 人・気持ち・遊び")]
FAQ = [
    ("和製英語とは何ですか？", "英語の単語をもとに日本で作られた言葉や、日本で意味が変わったカタカナ語のことです。英語のように聞こえても、英語圏ではそのまま通じなかったり、別の意味に取られたりします。このページでは、ドイツ語やフランス語などから来たカタカナ語で、英語のつもりで使うと通じないものも一緒に紹介しています。"),
    ("和製英語を使うと、どうなりますか？", "文脈でなんとなく伝わることもありますが、マンション（英語では大豪邸）、コンセント（同意）、クレーム（主張）のように、まったく違う意味に取られることもあります。旅行や仕事の前に、よく使う言葉だけでも自然な英語に置きかえておくと安心です。"),
    ("どうやって覚えるのがいいですか？", "まず家・服・車など身の回りの言葉から始め、英語の音声を聞いて声に出すのが近道です。「覚えた」にチェックを入れると、次のクイズでは覚えていない語が優先して出題されます。"),
    ("このリストの英語はアメリカ英語ですか、イギリス英語ですか？", "どちらでも通じる言い方を先に書き、違いがある場合は「米: 〜、英: 〜」と書き分けています。"),
]

E = html.escape
def first(e):
    return re.split(r" / |\(|,", e)[0].strip()

def item(n, w):
    k, e, nen, nja, c = w
    return ('<li id="w%d" data-c="%s"><b lang="ja">%s</b><span class="e" lang="en">%s</span>%s'
            '<span class="acts"><button type="button" class="mini" data-say="%s" aria-label="%s の英語を聞く">🔊</button>'
            '<label class="got"><input type="checkbox"> 覚えた</label></span></li>') % (
        n, c, E(k), E(e), ('<small>%s</small>' % E(nja)) if nja else "", E(first(e)), E(k))

def page():
    n = len(WORDS)
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": URL + "#page", "url": URL, "name": "和製英語・カタカナ語 一覧%d選" % n, "inLanguage": "ja", "dateModified": "2026-12-14",
         "isPartOf": {"@type": "WebSite", "name": "Adeel Rahman", "url": "https://crabbyai.github.io/mus/"},
         "author": {"@type": "Person", "@id": "https://crabbyai.github.io/mus/teacher/#adeel", "name": "Adeel Rahman", "alternateName": "アディール・ラーマン", "url": "https://crabbyai.github.io/mus/teacher/ja/"}},
        {"@type": "DefinedTermSet", "@id": URL + "#terms", "name": "和製英語・カタカナ語と自然な英語", "inLanguage": ["ja", "en"], "url": URL,
         "hasDefinedTerm": [{"@type": "DefinedTerm", "name": w[0], "description": "英語では %s。%s" % (w[1], w[3]) if w[3] else "英語では %s。" % w[1],
                             "url": URL + "#w%d" % (i + 1)} for i, w in enumerate(WORDS)]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Adeel Rahman", "item": "https://crabbyai.github.io/mus/"},
            {"@type": "ListItem", "position": 2, "name": "英語レッスン", "item": "https://crabbyai.github.io/mus/teacher/ja/"},
            {"@type": "ListItem", "position": 3, "name": "和製英語 一覧", "item": URL}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}]}
    chips = "".join('<button type="button" class="chip" data-cat="%s" aria-pressed="%s">%s</button>' % (k, "true" if k == "all" else "false", E(v)) for k, v in TOPICS)
    lis = "\n".join(item(i + 1, w) for i, w in enumerate(WORDS))
    faq = "\n".join("<details><summary>%s</summary><p>%s</p></details>" % (E(q), E(a)) for q, a in FAQ)
    idx = {w[0]: i + 1 for i, w in enumerate(WORDS)}
    danger = "".join('<a class="dg" href="#w%d"><b lang="ja">%s</b><span class="dg__x">%s</span><span class="dg__o" lang="en">✓ %s</span></a>' % (
        idx[k], E(k), E(WORDS[idx[k] - 1][3]), E(first(WORDS[idx[k] - 1][1]))) for k in DANGER)
    return TEMPLATE.replace("{DANGER}", danger).replace("{N}", str(n)).replace("{GRAPH}", json.dumps(graph, ensure_ascii=False)).replace("{CHIPS}", chips).replace("{LIST}", lis).replace("{FAQ}", faq)

TEMPLATE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "wasei_ja.tpl.html"), encoding="utf-8").read()

if __name__ == "__main__":
    os.makedirs(ROOT, exist_ok=True)
    out = page()
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)
    print("wrote teacher/ja/wasei/index.html:", len(WORDS), "words,", len(out) // 1024, "KB")
