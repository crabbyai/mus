#!/usr/bin/env python3
"""Build portfolio/teacher/ja/email/index.html — 英語ビジネスメールの書き方 (12 templates for Japanese learners).

Static HTML (every template in full, NG phrases, greetings, politeness ladder, FAQ, JSON-LD) is written
here so search engines and AI tools can read it; email.js adds the builder (names, tone, copy, mail app).
Run:  python3 scripts/build_email_ja.py
"""
import html, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "portfolio", "teacher", "ja", "email")
URL = "https://crabbyai.github.io/mus/teacher/ja/email/"
E = html.escape

# Each template: id, emoji, ja name, en name, formal subject, friendly subject, formal body, friendly body,
# note (ja), key phrases. {ME} and {CO} are the writer's name and company; [ ... ] is for the reader to fill in.
T = [
 dict(id="irai", ic="🙏", ja="依頼する", en="Asking for something",
  sf="Request: [topic]", sc="Quick request: [topic]",
  f="I hope this email finds you well.\n\nI am writing to ask if you could [send me the updated price list] by [Friday, June 14].\n\nWe need it to [prepare a proposal for our client], so your help would be greatly appreciated.\n\nPlease let me know if you have any questions.",
  c="Hope you're doing well.\n\nCould you [send me the updated price list] by [Friday]? I need it for [the client proposal].\n\nThanks so much!",
  note="「〜してください」を Please ... と書くと、命令のように聞こえることがあります。Could you ...? や I would appreciate it if you could ... で頼みましょう。期限は ASAP ではなく具体的な日付で、理由をひとこと添えると相手が動きやすくなります。",
  ph=["Could you please ...?", "I would appreciate it if you could ...", "Would it be possible to ...?", "by [Friday, June 14]"]),
 dict(id="orei", ic="💐", ja="お礼", en="Saying thank you",
  sf="Thank you for [the meeting today]", sc="Thanks for [today]",
  f="Thank you for taking the time to [meet with us today].\n\n[Your explanation of the new system] was very helpful, and we now have a clear idea of the next steps.\n\nI will [send the revised schedule] by [Wednesday].\n\nThank you again for your support.",
  c="Thanks for [meeting with us today]. [Your explanation of the new system] really helped.\n\nI'll [send the revised schedule] by [Wednesday].\n\nThanks again!",
  note="何に感謝しているのかを具体的に書きましょう。最後に「次に自分が何をするか」を 1 行入れると、お礼のメールが仕事を前に進めるメールになります。",
  ph=["Thank you for taking the time to ...", "I really appreciate ...", "... was very helpful.", "Thank you again for ..."]),
 dict(id="owabi", ic="🙇", ja="謝罪", en="Apologizing",
  sf="Apology for [the error in the invoice]", sc="Sorry about [the invoice]",
  f="I am sorry for [the error in the invoice we sent on May 10].\n\n[The quantity was entered incorrectly.] I have attached the corrected version to this email.\n\nTo prevent this from happening again, we will [double-check every invoice before sending it].\n\nI apologize for any inconvenience this may have caused.",
  c="Sorry about [the mistake in the invoice]. I've attached the corrected version.\n\nWe'll [double-check invoices before sending them] from now on.\n\nThanks for your patience.",
  note="謝りすぎないのがコツです。「何が起きたか → どう直したか → 今後どうするか」を短く書きます。I'm sorry を何度もくり返すより、対応を具体的に書くほうが信頼されます。",
  ph=["I am sorry for ...", "I have attached the corrected ...", "To prevent this from happening again, ...", "Thank you for your patience."]),
 dict(id="saisoku", ic="⏰", ja="催促・リマインド", en="Following up",
  sf="Following up: [the quote for the new office]", sc="Following up on [the quote]",
  f="I am following up on my email of [June 3] about [the quote for the new office].\n\nCould you let me know when we might receive it? We would like to [finalize the budget] by [June 20].\n\nIf you have already sent it, please disregard this message.",
  c="Just following up on [the quote] I asked about on [June 3]. Any update?\n\nWe're hoping to [finalize the budget] by [June 20].\n\nThanks!",
  note="相手を責めない書き方が基本です。Just following up ... や Just checking in ... は角が立たない定番の書き出し。「もう送っていたら、このメールは無視してください」の 1 文があると、ぐっと柔らかくなります。",
  ph=["I am following up on ...", "Just checking in on ...", "Any update on ...?", "If you have already ..., please disregard this message."]),
 dict(id="nittei", ic="📅", ja="日程調整", en="Scheduling a meeting",
  sf="Meeting request: [project kickoff]", sc="Time to talk about [the kickoff]?",
  f="I would like to arrange a meeting to discuss [the project kickoff].\n\nWould any of the following times work for you? (All times are in [JST].)\n- [Tuesday, June 11, 10:00–11:00]\n- [Wednesday, June 12, 14:00–15:00]\n- [Thursday, June 13, 16:00–17:00]\n\nIf none of these are convenient, please let me know some times that suit you.",
  c="Could we find 30 minutes to talk about [the kickoff]? Here are a few times that work for me ([JST]):\n- [Tue, June 11, 10:00]\n- [Wed, June 12, 14:00]\n- [Thu, June 13, 16:00]\n\nHappy to work around your schedule.",
  note="候補は 3 つ程度にして、タイムゾーン（JST など）を必ず書きましょう。日付は「6/11」より「June 11」と書くと、国による月と日の順番の違いで誤解されません。",
  ph=["Would any of the following times work for you?", "All times are in JST.", "Please let me know what works best for you.", "Happy to work around your schedule."]),
 dict(id="shokai", ic="🤝", ja="初めての連絡・自己紹介", en="Introducing yourself",
  sf="Introduction: {ME} from {CO}", sc="Hello from {CO}",
  f="My name is {ME}, and I am [the sales manager] at {CO}. [Ms. Tanaka] kindly gave me your contact information.\n\nI am writing because [we are looking for a partner to distribute our products in Canada].\n\nWould you be available for a short call next week? I would be happy to share more details.\n\nThank you for your time.",
  c="I'm {ME} from {CO}. [Ms. Tanaka] suggested I reach out.\n\n[We're looking for a partner to distribute our products in Canada], and I'd love to hear your thoughts.\n\nDo you have time for a quick call next week?",
  note="Nice to meet you. はメールの書き出しにはあまり使いません。My name is ... / I'm ... from ... で始め、「誰の紹介か」「なぜ連絡したのか」を最初の 2 文で伝えましょう。",
  ph=["My name is ..., and I am ... at ...", "... gave me your contact information.", "I am writing because ...", "Would you be available for a short call?"]),
 dict(id="kotowari", ic="🙅", ja="断る", en="Saying no politely",
  sf="Re: [your proposal]", sc="Re: [your proposal]",
  f="Thank you for [your proposal] and for thinking of us.\n\nAfter careful consideration, we have decided not to [move forward at this time]. [Our budget for this year has already been allocated.]\n\nWe appreciate your time and hope to have the chance to work together in the future.",
  c="Thanks so much for [the proposal]. Unfortunately, we won't be able to [move forward this time], as [our budget for this year is already set].\n\nI hope we can work together on something in the future.",
  note="「検討します」を We will consider it. と訳すと、英語では「前向きに検討中」と受け取られます。断るときは Unfortunately や we have decided not to ... ではっきり伝え、感謝と理由を添えるのがマナーです。",
  ph=["Thank you for thinking of us.", "After careful consideration, ...", "Unfortunately, we won't be able to ...", "We hope to work together in the future."]),
 dict(id="soufu", ic="📎", ja="資料を送る", en="Sending a file",
  sf="[The revised proposal] attached", sc="[The revised proposal] attached",
  f="Please find attached [the revised proposal] for [the new branch project].\n\nThe main changes are:\n- [The schedule now starts in August.]\n- [The total cost on page 3 has been updated.]\n\nPlease let me know if you have any questions or comments.",
  c="Here's [the revised proposal]. The main changes:\n- [The schedule now starts in August.]\n- [Updated cost on page 3.]\n\nLet me know what you think!",
  note="Please find attached ... は添付を知らせる定番の表現です。変更点を箇条書きにすると、相手はファイルを開く前に要点がわかります。送信前に、添付し忘れがないか確認を。",
  ph=["Please find attached ...", "I have attached ...", "The main changes are:", "Let me know what you think."]),
 dict(id="okure", ic="🐢", ja="返信が遅れたお詫び", en="Replying late",
  sf="Re: [original subject]", sc="Re: [original subject]",
  f="Thank you for your patience, and I apologize for the delayed response.\n\nRegarding [your question about the delivery date], [the items will be shipped on June 18 and should arrive by June 21].\n\nPlease let me know if you need anything else.",
  c="Sorry for the slow reply!\n\nAbout [the delivery date]: [the items ship on June 18 and should arrive by June 21].\n\nLet me know if you need anything else.",
  note="長い言い訳は必要ありません。お詫びは 1 文にして、すぐに本題（相手が知りたい答え）に入りましょう。Thank you for your patience. で始めると前向きな印象になります。",
  ph=["Thank you for your patience.", "I apologize for the delayed response.", "Sorry for the slow reply.", "Regarding ..., ..."]),
 dict(id="fuzai", ic="🏖️", ja="休暇・不在の連絡", en="Out of office", nogreet=True,
  sf="Out of office: [June 10–14]", sc="Out of office: [June 10–14]",
  f="Thank you for your email. I am out of the office from [June 10] to [June 14] with limited access to email.\n\nI will reply when I return on [June 17]. For urgent matters, please contact [Hanako Sato] at [hanako.sato@example.com].\n\nThank you for your understanding.",
  c="Thanks for your message! I'm away from [June 10] to [June 14] and will reply when I'm back on [June 17].\n\nIf it's urgent, please contact [Hanako Sato] at [hanako.sato@example.com].",
  note="「不在の期間」「戻る日」「急ぎのときの連絡先」の 3 点をそろえるのが基本です。自動返信に使うので、宛名なしで書きます。",
  ph=["I am out of the office from ... to ...", "with limited access to email", "For urgent matters, please contact ...", "Thank you for your understanding."]),
 dict(id="shitsumon", ic="❓", ja="質問・確認", en="Asking a question",
  sf="Question about [the contract]", sc="Quick question about [the contract]",
  f="I have a quick question about [the contract you sent on June 5].\n\n[In section 4, does the 30-day payment period start from the invoice date or the delivery date?]\n\nI would appreciate it if you could clarify this when you have a moment.",
  c="Quick question about [the contract]: [does the 30-day payment period start from the invoice date or the delivery date?]\n\nThanks in advance!",
  note="「教えてください」を Please teach me. と書くのは不自然です（teach は「教育する」）。Could you let me know ...? や Could you clarify ...? を使いましょう。質問は 1 通に 1〜3 個、番号をつけると答えやすくなります。",
  ph=["I have a quick question about ...", "Could you clarify ...?", "Could you let me know ...?", "Thanks in advance."]),
 dict(id="henko", ic="🔁", ja="日程変更のお願い", en="Rescheduling",
  sf="Request to reschedule: [our meeting on June 12]", sc="Can we move [Wednesday's meeting]?",
  f="I am afraid I need to reschedule our meeting on [Wednesday, June 12], as [an urgent matter has come up with a client].\n\nWould [Thursday, June 13, at 10:00] or [Friday, June 14, at 15:00] ([JST]) work for you instead?\n\nI apologize for the inconvenience and thank you for your understanding.",
  c="Something's come up, so could we move our meeting on [Wednesday]? Would [Thursday at 10:00] or [Friday at 15:00] ([JST]) work for you?\n\nSorry for the change, and thanks for being flexible!",
  note="I'm afraid ... は「申し訳ないのですが」にあたるクッション言葉です。代わりの候補を必ず出すと、相手が 1 回の返信で決められます。",
  ph=["I'm afraid I need to reschedule ...", "Would ... work for you instead?", "I apologize for the inconvenience.", "Thanks for being flexible."]),
]

NG = [
 ("Please reply soon.", "Could you please reply by [Friday]?", "「早めに」より、具体的な期限のほうが伝わります。"),
 ("I want you to check this file.", "Could you please take a look at this file?", "I want you to ... は命令に近く聞こえます。"),
 ("Please teach me the schedule.", "Could you let me know the schedule?", "teach は「教育する・教え込む」の意味です。"),
 ("Thank you for your hard work.", "（書かない）/ Hope you're having a good week.", "「お疲れ様です」にあたるあいさつは英語にありません。"),
 ("Sorry for my poor English.", "（書かない）/ Please let me know if anything is unclear.", "自分を下げる必要はありません。"),
 ("We will consider it.", "Unfortunately, we won't be able to ...", "遠回しな断りは「検討中」と受け取られます。"),
 ("Please send it ASAP.", "Could you send it by [June 14], if possible?", "ASAP は急かしている・きつい印象になることがあります。"),
 ("Nice to meet you.", "My name is ..., and I'm ... at ...", "メールでの初めての連絡は自己紹介から始めます。"),
 ("Dear Mr. Taro,", "Dear Mr. Yamada, / Hi Taro,", "Mr. / Ms. は名字につけます。名前で呼ぶなら敬称なし。"),
 ("I'm writing this mail to ask ...", "I'm writing to ask ...", "this mail は不要。mail より email が自然です。"),
 ("Please confirm.", "Could you please confirm [the delivery date]?", "何を確認してほしいのかを書きましょう。"),
 ("Yoroshiku onegaishimasu.", "Thank you in advance. / I look forward to working with you.", "ぴったりの訳はないので、場面で選びます（下の質問を参照）。"),
]

LADDER = [
 ("Send me the file.", "命令。上司から部下へ、でも強い"),
 ("Please send me the file.", "please があっても指示に聞こえる"),
 ("Can you send me the file?", "同僚・社内ならOK"),
 ("Could you send me the file?", "ビジネスメールの基本"),
 ("Would you mind sending me the file?", "より丁寧。お願いしにくいとき"),
 ("I was wondering if you could send me the file.", "とても丁寧。社外・目上の人へ"),
]

GREET = [
 ("Dear Mr. Smith, / Dear Ms. Smith,", "初めての相手・社外・目上の人（丁寧）"),
 ("Dear Alex Smith,", "相手の性別がわからないとき（フルネームで）"),
 ("Dear Hiring Manager, / To whom it may concern,", "担当者の名前がわからないとき"),
 ("Hi Alex,", "何度かやりとりした相手・社内"),
 ("Hi all, / Hi team,", "複数の相手に送るとき"),
]
CLOSE = [
 ("Sincerely,", "カバーレター・正式な手紙など、とても改まった場面"),
 ("Best regards, / Kind regards,", "ビジネスメールの定番"),
 ("Best,", "少しカジュアル。慣れた相手に"),
 ("Thanks, / Thank you,", "お願いごとのあと・社内"),
 ("Cheers,", "親しい相手（イギリスやオーストラリアで多い）"),
]

FAQ = [
 ("「よろしくお願いします」は英語のメールでどう書けばいいですか？",
  "ぴったり同じ意味の表現はないので、場面で選びます。お願いごとのあとは Thank you in advance. や Thanks for your help.、これから一緒に仕事を始める相手には I look forward to working with you.、返信がほしいときは I look forward to hearing from you. が自然です。"),
 ("Dear と Hi はどう使い分けますか？",
  "初めて連絡する社外の相手や目上の人には Dear Mr. / Ms. ＋名字を使います。何度かやりとりをして、相手がファーストネームで署名してきたら Hi ＋名前に切り替えて大丈夫です。迷ったら、相手のメールの書き方に合わせましょう。"),
 ("相手の性別がわからないときの敬称は？",
  "Mr. や Ms. をつけずに Dear Alex Taylor, のようにフルネームで書くのが安全です。女性には、結婚しているかどうかに関係なく Ms. を使います。"),
 ("「お疲れ様です」は英語のメールにも書くべきですか？",
  "英語のメールには「お疲れ様です」にあたる決まったあいさつはありません。書かずにすぐ本題に入るか、Hope you're doing well. や Hope you had a great weekend. などを一言添える程度で十分です。"),
 ("Best regards と Sincerely の違いは？",
  "Sincerely はカバーレターや正式な手紙など、とても改まった場面向けです。普段のビジネスメールは Best regards, や Kind regards, が定番で、慣れた相手には Best, や Thanks, もよく使われます。"),
]


def full(t, tone):
    """The whole email as it reads with no names filled in."""
    f = tone == "f"
    body = (t["f"] if f else t["c"]).replace("{ME}", "[Your name]").replace("{CO}", "[Company]")
    greet = "" if t.get("nogreet") else ("Dear [Mr./Ms. Last name],\n\n" if f else "Hi [First name],\n\n")
    sign = "\n\n" + ("Best regards,\n[Your name]\n[Company]" if f else "Best,\n[Your name]")
    return greet + body + sign


def subj(t, tone):
    return (t["sf"] if tone == "f" else t["sc"]).replace("{ME}", "[Your name]").replace("{CO}", "[Company]")


def card(i, t):
    ph = "".join('<li lang="en">%s</li>' % E(p) for p in t["ph"])
    return ('<article class="em" id="t-%s">\n<div class="em__head"><h3><span aria-hidden="true">%s</span> %d. %s <span class="em__en" lang="en">%s</span></h3>'
            '<button type="button" class="pill pill--red" data-go="%s">✏️ このテンプレートを使う</button></div>\n'
            '<div class="em__mail"><p class="em__subj"><span>件名</span> <b lang="en">%s</b></p><pre lang="en">%s</pre></div>\n'
            '<details class="em__alt"><summary>フレンドリー版（同僚・慣れた相手向け）を見る</summary><div class="em__mail"><p class="em__subj"><span>件名</span> <b lang="en">%s</b></p><pre lang="en">%s</pre></div></details>\n'
            '<div class="em__tip"><p>💡 %s</p><ul class="em__ph">%s</ul></div>\n</article>') % (
        t["id"], t["ic"], i + 1, E(t["ja"]), E(t["en"]), t["id"], E(subj(t, "f")), E(full(t, "f")), E(subj(t, "c")), E(full(t, "c")), E(t["note"]), ph)


def page():
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": URL + "#page", "url": URL, "name": "英語ビジネスメールの書き方とテンプレート12選", "inLanguage": "ja", "dateModified": "2026-12-14",
         "isPartOf": {"@type": "WebSite", "name": "Adeel Rahman", "url": "https://crabbyai.github.io/mus/"},
         "primaryImageOfPage": "https://crabbyai.github.io/mus/assets/share/teacher-email.jpg",
         "author": {"@type": "Person", "@id": "https://crabbyai.github.io/mus/teacher/#adeel", "name": "Adeel Rahman", "alternateName": "アディール・ラーマン", "url": "https://crabbyai.github.io/mus/teacher/ja/"}},
        {"@type": "LearningResource", "@id": URL + "#tool", "name": "英語ビジネスメール テンプレート作成ツール", "url": URL + "#make",
         "inLanguage": ["ja", "en"], "learningResourceType": ["Template", "Interactive resource"], "isAccessibleForFree": True,
         "educationalLevel": "Beginner to intermediate", "audience": {"@type": "EducationalAudience", "educationalRole": "student", "audienceType": "Japanese professionals writing business emails in English"},
         "teaches": ["Business email in English: %s" % t["en"] for t in T],
         "provider": {"@id": "https://crabbyai.github.io/mus/teacher/#adeel"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Adeel Rahman", "item": "https://crabbyai.github.io/mus/"},
            {"@type": "ListItem", "position": 2, "name": "英語レッスン", "item": "https://crabbyai.github.io/mus/teacher/ja/"},
            {"@type": "ListItem", "position": 3, "name": "英語ビジネスメールの書き方", "item": URL}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}]}
    chips = "".join('<button type="button" class="chip" data-s="%s" aria-pressed="%s">%s %s</button>' % (
        t["id"], "true" if i == 0 else "false", t["ic"], E(t["ja"])) for i, t in enumerate(T))
    toc = "".join('<a href="#t-%s">%s %s</a>' % (t["id"], t["ic"], E(t["ja"])) for t in T)
    cards = "\n".join(card(i, t) for i, t in enumerate(T))
    ng = "\n".join('<tr><td lang="en" class="ng">%s</td><td lang="en" class="ok">%s</td><td>%s</td></tr>' % (E(a), E(b), E(c)) for a, b, c in NG)
    n = len(LADDER)
    ladder = "\n".join('<li style="--w:%d%%"><span class="lad__bar" aria-hidden="true"></span><b lang="en">%s</b><small>%s</small></li>' % (
        int(30 + 70 * i / (n - 1)), E(a), E(b)) for i, (a, b) in enumerate(LADDER))
    gr = "\n".join('<tr><td lang="en">%s</td><td>%s</td></tr>' % (E(a), E(b)) for a, b in GREET)
    cl = "\n".join('<tr><td lang="en">%s</td><td>%s</td></tr>' % (E(a), E(b)) for a, b in CLOSE)
    faq = "\n".join("<details><summary>%s</summary><p>%s</p></details>" % (E(q), E(a)) for q, a in FAQ)
    data = json.dumps([{k: t[k] for k in ("id", "ja", "sf", "sc", "f", "c", "note", "ph")} | {"ng": bool(t.get("nogreet"))} for t in T], ensure_ascii=False)
    data = data.replace("</", "<\\/")
    return (TEMPLATE.replace("{N}", str(len(T))).replace("{GRAPH}", json.dumps(graph, ensure_ascii=False)).replace("{CHIPS}", chips)
            .replace("{TOC}", toc).replace("{CARDS}", cards).replace("{NG}", ng).replace("{LADDER}", ladder)
            .replace("{GREET}", gr).replace("{CLOSE}", cl).replace("{FAQ}", faq).replace("{DATA}", data))


TEMPLATE = open(os.path.join(HERE, "email_ja.tpl.html"), encoding="utf-8").read()

if __name__ == "__main__":
    os.makedirs(ROOT, exist_ok=True)
    out = page()
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)
    print("wrote teacher/ja/email/index.html: %d templates, %d KB" % (len(T), len(out.encode()) // 1024))
