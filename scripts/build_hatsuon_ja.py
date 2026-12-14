#!/usr/bin/env python3
"""Build portfolio/teacher/ja/hatsuon/index.html — 英語の発音練習 (8 sounds Japanese learners find hard).

Static HTML (sound cards, word pairs, tables, FAQ, JSON-LD) is written here so search engines see it;
hatsuon.js adds the listening test, speaking check, weak-sound ranking and audio.
Run:  python3 scripts/build_hatsuon_ja.py
"""
import html, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "portfolio", "teacher", "ja", "hatsuon")
URL = "https://crabbyai.github.io/mus/teacher/ja/hatsuon/"
E = html.escape

# id, title, (A label, ipa, mouth, how), (B label, ipa, mouth, how), why, pairs [(a, a_ja, b, b_ja)]
SOUNDS = [
    ("lr", "L と R", ("L", "/l/", "L", "舌先を上の前歯のつけ根（歯ぐき）にしっかりつけ、声を出しながら舌を離します。語末の L（ball, feel）は、舌先をつけたまま「ゥ」に近い音で終わります。"),
     ("R", "/r/", "R", "舌先はどこにもつけず、少し奥に引きます。唇を軽く丸めて「ゥ」から始めるつもりで言うと出しやすくなります。"),
     "日本語のラ行は、英語の L とも R とも違う音です。そのため、どちらも「ラ」に聞こえてしまいがちです。",
     [("light", "光・軽い", "right", "右・正しい"), ("lice", "シラミ", "rice", "米"), ("glass", "ガラス・コップ", "grass", "草"),
      ("play", "遊ぶ", "pray", "祈る"), ("collect", "集める", "correct", "正しい"), ("lead", "導く", "read", "読む"),
      ("long", "長い", "wrong", "間違った"), ("fly", "飛ぶ", "fry", "揚げる"), ("alive", "生きている", "arrive", "到着する"),
      ("cloud", "雲", "crowd", "人ごみ"), ("lock", "鍵をかける", "rock", "岩"), ("belly", "おなか", "berry", "ベリー"),
      ("flee", "逃げる", "free", "自由な"), ("lane", "車線", "rain", "雨"), ("load", "荷物", "road", "道")]),
    ("bv", "B と V", ("B", "/b/", "B", "上下の唇をしっかり閉じてから、ぱっと開いて声を出します。日本語のバ行とほぼ同じです。"),
     ("V", "/v/", "V", "上の前歯を下唇の内側に軽く当て、声を出しながら息を流します。唇がビリビリ震えれば OK。"),
     "日本語には V の音がないので、very も berry も「ベリー」になりがちです。",
     [("berry", "ベリー", "very", "とても"), ("best", "最高の", "vest", "ベスト（チョッキ）"), ("ban", "禁止する", "van", "バン（車）"),
      ("boat", "ボート", "vote", "投票する"), ("base", "土台・基地", "vase", "花瓶"), ("curb", "縁石", "curve", "カーブ"),
      ("bet", "賭ける", "vet", "獣医"), ("bolt", "ボルト（ねじ）", "volt", "ボルト（電圧）"), ("marble", "大理石", "marvel", "驚く"),
      ("bow", "お辞儀", "vow", "誓い")]),
    ("ths", "TH と S", ("TH", "/θ/", "TH", "舌先を上下の前歯で軽くはさみ（または上の歯の先に当て）、すき間から息だけを出します。声は出しません。"),
     ("S", "/s/", "S", "舌先は歯の内側、歯ぐきの近くに。歯のすき間から「スー」と息を出します。後ろに「ウ」をつけないこと。"),
     "日本語には TH の音がないので、think（考える）が sink（沈む）に聞こえてしまいます。",
     [("think", "考える", "sink", "沈む・流し台"), ("thick", "厚い", "sick", "病気の"), ("thing", "もの", "sing", "歌う"),
      ("mouth", "口", "mouse", "ネズミ"), ("path", "小道", "pass", "通る"), ("thank", "感謝する", "sank", "沈んだ"),
      ("faith", "信頼", "face", "顔"), ("worth", "価値がある", "worse", "もっと悪い"), ("theme", "テーマ", "seem", "〜に見える"),
      ("thought", "考え", "sought", "求めた")]),
    ("thd", "TH と D", ("TH", "/ð/", "TH", "think の TH と同じ舌の位置で、今度は声を出します。舌先が歯に触れて、少し震えるのを感じましょう。"),
     ("D", "/d/", "D", "舌先を上の歯ぐきに当て、はじくように離します。舌は歯の外に出ません。"),
     "the, this, they など、毎日のように使う単語の音です。「ザ」や「ダ」にならないように練習しましょう。",
     [("they", "彼ら", "day", "日"), ("then", "それから", "den", "巣・書斎"), ("there", "そこに", "dare", "あえて〜する"),
      ("though", "〜だけれど", "dough", "パン生地"), ("those", "それらの", "doze", "うたた寝する"), ("worthy", "価値のある", "wordy", "言葉数の多い"),
      ("lather", "泡", "ladder", "はしご"), ("breathe", "呼吸する", "breed", "繁殖させる")]),
    ("fh", "F と H", ("F", "/f/", "F", "上の前歯を下唇に軽く当て、すき間から息を出します。V の声を出さない版です。"),
     ("H", "/h/", "H", "口を開けたまま、のどの奥から息だけを出します。唇を丸めたり、近づけたりしないこと。"),
     "日本語の「フ」は両唇で出す音で、英語の F とも H とも違います。food が hood に聞こえることも。",
     [("food", "食べ物", "hood", "フード"), ("fall", "落ちる", "hall", "ホール"), ("fair", "公平な", "hair", "髪"),
      ("feet", "足", "heat", "熱"), ("fold", "折りたたむ", "hold", "持つ"), ("fire", "火", "hire", "雇う"),
      ("fat", "脂肪", "hat", "帽子"), ("fill", "満たす", "hill", "丘"), ("fear", "恐れ", "hear", "聞く"), ("fit", "合う", "hit", "打つ")]),
    ("ssh", "S と SH", ("S", "/s/", "S", "口を横に引き、舌先を歯ぐきに近づけて「スィー」。日本語の「シ」にならないように。"),
     ("SH", "/ʃ/", "SH", "唇を前に丸めて突き出し、舌を少し奥へ。「シーッ」と静かにさせるときの音です。"),
     "日本語では「シ」の 1 つだけなので、sea（海）と言ったつもりが she（彼女）に聞こえることがあります。",
     [("sea", "海", "she", "彼女"), ("seat", "座席", "sheet", "シーツ"), ("sip", "すする", "ship", "船"),
      ("sell", "売る", "shell", "貝殻"), ("save", "救う・節約する", "shave", "ひげをそる"), ("sort", "種類", "short", "短い"),
      ("sock", "靴下", "shock", "衝撃"), ("same", "同じ", "shame", "恥"), ("self", "自分", "shelf", "棚")]),
    ("ae", "2つの「ア」", ("æ", "/æ/", "AE", "「エ」の口の形のまま、あごを大きく下げて「ア」と言います。少し長めで、口の横に力が入ります。"),
     ("ʌ", "/ʌ/", "UH", "口はあまり開けず、力を抜いて短く「ア」。驚いて「アッ」と言うときに近い音です。"),
     "どちらもカタカナでは「ア」。cat（猫）と cut（切る）、hat（帽子）と hut（小屋）を区別しましょう。",
     [("cat", "猫", "cut", "切る"), ("hat", "帽子", "hut", "小屋"), ("bag", "かばん", "bug", "虫"), ("cap", "キャップ", "cup", "カップ"),
      ("ran", "走った", "run", "走る"), ("match", "試合", "much", "たくさん"), ("bat", "バット", "but", "しかし"),
      ("fan", "ファン・扇風機", "fun", "楽しみ"), ("lack", "不足", "luck", "運"), ("ankle", "足首", "uncle", "おじ"),
      ("track", "線路・競技トラック", "truck", "トラック（車）")]),
    ("ii", "2つの「イ」", ("iː", "/iː/", "II", "口を横にしっかり引き、長めに「イー」と言います。"),
     ("ɪ", "/ɪ/", "I", "口の力を抜き、短く「イ」と「エ」の中間のように言います。日本語の「イ」より口が少し開きます。"),
     "どちらもカタカナでは「イ」。長さだけでなく、口の形も違います。",
     [("sheep", "羊", "ship", "船"), ("leave", "去る", "live", "住む"), ("seat", "座席", "sit", "座る"), ("heat", "熱", "hit", "打つ"),
      ("feel", "感じる", "fill", "満たす"), ("eat", "食べる", "it", "それ"), ("green", "緑", "grin", "にやっと笑う"),
      ("deep", "深い", "dip", "ちょっと浸す"), ("peel", "皮をむく", "pill", "錠剤"), ("wheel", "車輪", "will", "〜するつもり"),
      ("seek", "探す", "sick", "病気の")]),
]

TWISTERS = [
    ("Red lorry, yellow lorry.", "L と R（lorry はイギリス英語で「トラック」）"),
    ("She sells seashells by the seashore.", "S と SH"),
    ("Three free throws.", "TH・F・R"),
    ("Fred fed Ted bread, and Ted fed Fred bread.", "F・R・D"),
    ("A big black bug bit a big black bear.", "B と L"),
    ("Rubber baby buggy bumpers.", "B と R"),
    ("Vincent vowed vengeance very viciously.", "V"),
]

EXTRA = [("strike", "ストライク", 5, 1), ("street", "ストリート", 5, 1), ("McDonald's", "マクドナルド", 6, 3),
         ("Christmas", "クリスマス", 5, 2), ("desk", "デスク", 3, 1), ("milk", "ミルク", 3, 1)]
STRESS = [("banana", "バナナ", "ba-NA-na"), ("hotel", "ホテル", "ho-TEL"), ("computer", "コンピューター", "com-PU-ter"),
          ("energy", "エネルギー", "EN-er-gy"), ("event", "イベント", "e-VENT"), ("Olympics", "オリンピック", "o-LYM-pics"),
          ("chocolate", "チョコレート", "CHOC-o-late")]

FAQ = [
    ("日本人が L と R を聞き分けにくいのはなぜですか？", "日本語のラ行の音は、英語の L とも R とも違う 1 つの音で、日本語では L と R を区別しなくても意味が変わらないからです。そのため、2 つが同じ音に聞こえやすくなります。ペアの単語を聞き比べる練習を続けると、少しずつ聞き分けられるようになります。"),
    ("大人になってからでも発音は上達しますか？", "はい。ネイティブとまったく同じにする必要はなく、「ちゃんと通じる発音」なら大人からでも身につけられます。口の形と舌の位置を知り、聞く・まねする・録音して確かめる、をくり返すのが近道です。"),
    ("このページの音声は何ですか？", "お使いの端末やブラウザに入っている英語の読み上げ音声（音声合成）を使っています。端末によって声や聞こえ方が少し違います。音声が出ないときは、端末の設定で英語の読み上げ音声を追加してください。"),
    ("発音の練習は 1 日どれくらいすればいいですか？", "1 日 5〜10 分でも、毎日続けるほうが効果的です。聞き分けテストを 1 回（10 問）やって、苦手な音のペアを声に出して読むだけでも十分な練習になります。"),
    ("オンラインレッスンで発音を直してもらえますか？", "はい。レッスンでは、あなたの発音を聞いて、どの音をどう直せばよいかをその場でお伝えします。最初のレッスンは無料です。"),
]

# ---------- mouth illustrations (front view, stylised) ----------
SHAPES = {  # W, Ho (outer), w, h (inner), teeth up, teeth down, tongue
    "L": (34, 20, 26, 13, 1, 1, "up"), "R": (24, 19, 14, 11, 1, 0, "back"), "B": (30, 15, 0, 0, 0, 0, "closed"),
    "V": (32, 19, 0, 0, 0, 0, "fv"), "F": (32, 19, 0, 0, 0, 0, "fv"), "TH": (32, 19, 24, 11, 1, 1, "out"),
    "S": (34, 16, 26, 5, 1, 1, ""), "D": (32, 18, 24, 10, 1, 1, "up"), "H": (30, 22, 22, 15, 1, 0, "low"),
    "SH": (22, 20, 13, 10, 1, 1, ""), "AE": (38, 24, 31, 18, 1, 0, "low"), "UH": (28, 17, 19, 9, 1, 0, "low"),
    "II": (38, 14, 31, 6, 1, 1, ""), "I": (31, 15, 23, 8, 1, 0, "low"),
}
_n = [0]
def mouth(kind, label=""):
    W, Ho, w, h, tu, td, tg = SHAPES[kind]
    _n[0] += 1
    cid = "mc%d" % _n[0]
    cx, cy = 60, 47
    o = ['<svg viewBox="0 0 120 92" role="img" aria-label="%s"><circle cx="60" cy="46" r="44" fill="#ffe6d8"/>' % E(label)]
    if tg == "closed":
        o.append('<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#e0607e"/>' % (cx, cy, W, Ho))
        o.append('<path d="M%d %d Q%d %d %d %d" stroke="#8e2440" stroke-width="3" fill="none" stroke-linecap="round"/>' % (cx - W + 5, cy, cx, cy + 3, cx + W - 5, cy))
        o.append('<path d="M%d %d l6 -4 M%d %d l-6 -4" stroke="#bc002d" stroke-width="2.5" stroke-linecap="round"/>' % (cx - W - 9, cy + 2, cx + W + 9, cy + 2))
    elif tg == "fv":
        o.append('<path d="M%d %d Q%d %d %d %d Q%d %d %d %d Z" fill="#e0607e"/>' % (cx - W, cy + 2, cx, cy + Ho + 8, cx + W, cy + 2, cx, cy + 6, cx - W, cy + 2))
        o.append('<rect x="%d" y="%d" width="%d" height="12" rx="3" fill="#fff" stroke="#e3d6cf"/>' % (cx - 20, cy - 6, 40))
        o.append('<path d="M%d %d v12 M%d %d v12 M%d %d v12" stroke="#e3d6cf"/>' % (cx - 10, cy - 6, cx, cy - 6, cx + 10, cy - 6))
        o.append('<path d="M%d %d Q%d %d %d %d Q%d %d %d %d Z" fill="#e0607e"/>' % (cx - W, cy - 2, cx, cy - Ho - 6, cx + W, cy - 2, cx, cy - 8, cx - W, cy - 2))
        o.append('<path d="M%d %d q5 -3 10 0 M%d %d q5 3 10 0" stroke="#7cb7e8" stroke-width="2.2" fill="none" stroke-linecap="round"/>' % (cx + W + 2, cy + 2, cx + W + 2, cy + 8))
    else:
        o.append('<defs><clipPath id="%s"><ellipse cx="%d" cy="%d" rx="%d" ry="%d"/></clipPath></defs>' % (cid, cx, cy, w, h))
        o.append('<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#e0607e"/>' % (cx, cy, W, Ho))
        o.append('<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#4a1424"/>' % (cx, cy, w, h))
        g = ['<g clip-path="url(#%s)">' % cid]
        th = max(h * 0.5, 3.5)
        if tg == "low":
            g.append('<ellipse cx="%d" cy="%.1f" rx="%.1f" ry="%.1f" fill="#ff8fa3"/>' % (cx, cy + h * 0.8, w * 0.75, h * 0.55))
        elif tg == "up":
            g.append('<ellipse cx="%d" cy="%.1f" rx="%.1f" ry="%.1f" fill="#ff8fa3"/>' % (cx, cy + h * 0.85, w * 0.8, h * 0.5))
            g.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="%.1f" fill="#ff8fa3" stroke="#e46d88"/>' % (cx - w * 0.3, cy - h, w * 0.6, h * 2, w * 0.3))
        elif tg == "back":
            g.append('<ellipse cx="%d" cy="%.1f" rx="%.1f" ry="%.1f" fill="#c95a74"/>' % (cx, cy + h * 0.75, w * 0.55, h * 0.4))
        if td:
            g.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#fff"/>' % (cx - w * 0.75, cy + h - th * 0.8, w * 1.5, th))
        if tu:
            g.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#fff"/>' % (cx - w * 0.85, cy - h - 1, w * 1.7, th + 1))
            g.append('<path d="M%d %.1f v%.1f M%d %.1f v%.1f" stroke="#e3d6cf"/>' % (cx - 5, cy - h, th, cx + 5, cy - h, th))
        g.append("</g>")
        o.extend(g)
        if tg == "out":
            o.append('<ellipse cx="%d" cy="%.1f" rx="%.1f" ry="5.5" fill="#ff8fa3" stroke="#e46d88"/>' % (cx, cy + 1.5, w * 0.62))
            o.append('<rect x="%.1f" y="%.1f" width="%.1f" height="5" fill="#fff"/>' % (cx - w * 0.7, cy - h + 1, w * 1.4))
        if kind == "H":
            o.append('<path d="M%d %d q6 -4 12 0 M%d %d q6 4 12 0 M%d %d q6 -4 12 0" stroke="#7cb7e8" stroke-width="2.2" fill="none" stroke-linecap="round"/>' % (cx + W + 1, cy - 6, cx + W + 3, cy, cx + W + 1, cy + 6))
        if kind in ("L", "D"):
            o.append('<circle cx="%d" cy="%.1f" r="4" fill="none" stroke="#bc002d" stroke-width="2"/>' % (cx, cy - h + th + 1.5))
    o.append("</svg>")
    return "".join(o)

def side(s, lab, ipa, kind, how):
    return ('<div class="mth">%s<p class="mth__t"><b lang="en">%s</b> <span class="ipa">%s</span></p><p>%s</p></div>' % (mouth(kind, "%s の口の形" % lab), E(lab), E(ipa), E(how)))

def card(sd):
    sid, title, A, B, why, pairs = sd
    lis = "\n".join('<li data-a="%s" data-b="%s"><button type="button" data-say="%s" lang="en">%s<small lang="ja">%s</small></button><span class="vs" aria-hidden="true">vs</span><button type="button" data-say="%s" lang="en">%s<small lang="ja">%s</small></button></li>' % (
        E(a), E(b), E(a), E(a), E(aj), E(b), E(b), E(bj)) for a, aj, b, bj in pairs)
    return ('<article class="snd" id="s-%s" data-s="%s" data-name="%s">\n<div class="snd__head"><h3>%s <span class="ipa">%s · %s</span></h3>'
            '<button type="button" class="pill pill--red" data-go="%s">🎧 この音をテスト</button></div>\n<p class="snd__why">%s</p>\n'
            '<div class="snd__m">%s%s</div>\n<ul class="pairs">\n%s\n</ul>\n</article>') % (
        sid, sid, E(title), E(title), E(A[1]), E(B[1]), sid, E(why), side(sid, *A), side(sid, *B), lis)

def page():
    n = sum(len(s[5]) for s in SOUNDS)
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": URL + "#page", "url": URL, "name": "英語の発音練習：日本人が苦手な8つの音", "inLanguage": "ja", "dateModified": "2026-12-14",
         "isPartOf": {"@type": "WebSite", "name": "Adeel Rahman", "url": "https://crabbyai.github.io/mus/"},
         "primaryImageOfPage": "https://crabbyai.github.io/mus/assets/share/teacher-hatsuon.jpg",
         "author": {"@type": "Person", "@id": "https://crabbyai.github.io/mus/teacher/#adeel", "name": "Adeel Rahman", "alternateName": "アディール・ラーマン", "url": "https://crabbyai.github.io/mus/teacher/ja/"}},
        {"@type": "LearningResource", "@id": URL + "#tool", "name": "英語の発音 聞き分けテスト（L/R・B/V・TH・F/H・S/SH・æ/ʌ・iː/ɪ）", "url": URL + "#check",
         "inLanguage": ["ja", "en"], "learningResourceType": ["Interactive exercise", "Quiz"], "isAccessibleForFree": True,
         "educationalLevel": "Beginner to intermediate", "audience": {"@type": "EducationalAudience", "educationalRole": "student", "audienceType": "Japanese learners of English"},
         "teaches": ["English pronunciation: %s" % s[1].replace("2つの「ア」", "/æ/ and /ʌ/").replace("2つの「イ」", "/iː/ and /ɪ/").replace(" と ", " and ") for s in SOUNDS],
         "provider": {"@id": "https://crabbyai.github.io/mus/teacher/#adeel"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Adeel Rahman", "item": "https://crabbyai.github.io/mus/"},
            {"@type": "ListItem", "position": 2, "name": "英語レッスン", "item": "https://crabbyai.github.io/mus/teacher/ja/"},
            {"@type": "ListItem", "position": 3, "name": "英語の発音練習", "item": URL}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}]}
    chips = '<button type="button" class="chip" data-set="mix" aria-pressed="true">🎲 ミックス</button>' + "".join(
        '<button type="button" class="chip" data-set="%s" aria-pressed="false">%s</button>' % (s[0], E(s[1])) for s in SOUNDS)
    toc = "".join('<a href="#s-%s">%s</a>' % (s[0], E(s[1])) for s in SOUNDS)
    cards = "\n".join(card(s) for s in SOUNDS)
    tw = "\n".join('<li><p lang="en">%s</p><small>%s</small><span class="acts"><button type="button" class="mini" data-say="%s" aria-label="ふつうの速さで聞く">🔊</button><button type="button" class="mini" data-say="%s" data-rate="0.55" aria-label="ゆっくり聞く">🐢</button></span></li>' % (
        E(t), E(j), E(t), E(t)) for t, j in TWISTERS)
    ex = "\n".join('<tr><td lang="en"><button type="button" class="lnk" data-say="%s">%s 🔊</button></td><td>%s</td><td><b>%d</b> 拍</td><td><b>%d</b> 音節</td></tr>' % (E(w), E(w), E(k), m, s) for w, k, m, s in EXTRA)
    st = "\n".join('<tr><td lang="en"><button type="button" class="lnk" data-say="%s">%s 🔊</button></td><td>%s</td><td lang="en" class="strs">%s</td></tr>' % (
        E(w), E(w), E(k), "".join('<b>%s</b>' % E(p) if p.isupper() else E(p) for p in __import__("re").split(r"([A-Z]{2,})", x))) for w, k, x in STRESS)
    faq = "\n".join("<details><summary>%s</summary><p>%s</p></details>" % (E(q), E(a)) for q, a in FAQ)
    hero = '<div class="hcard">%s<p><b lang="en">light</b><span>光・軽い</span></p></div><div class="hcard">%s<p><b lang="en">right</b><span>右・正しい</span></p></div>' % (mouth("L", "L の口の形"), mouth("R", "R の口の形"))
    return (TEMPLATE.replace("{N}", str(n)).replace("{GRAPH}", json.dumps(graph, ensure_ascii=False)).replace("{CHIPS}", chips)
            .replace("{TOC}", toc).replace("{CARDS}", cards).replace("{TW}", tw).replace("{EXTRA}", ex).replace("{STRESS}", st)
            .replace("{FAQ}", faq).replace("{HERO}", hero))

TEMPLATE = open(os.path.join(HERE, "hatsuon_ja.tpl.html"), encoding="utf-8").read()

if __name__ == "__main__":
    os.makedirs(ROOT, exist_ok=True)
    out = page()
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)
    print("wrote teacher/ja/hatsuon/index.html: %d sounds, %d pairs, %d KB" % (len(SOUNDS), sum(len(s[5]) for s in SOUNDS), len(out.encode()) // 1024))
