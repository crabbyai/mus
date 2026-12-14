#!/usr/bin/env python3
"""Build portfolio/teacher/ielts/index.html — free IELTS Speaking practice (English page).

All questions are original practice questions written for this page, not real test questions.
Static HTML (format, every question, sample answer, phrases, tips, FAQ, JSON-LD) is written here so
search engines and AI tools can read it; ielts.js runs the timed mock test with an examiner voice.
Run:  python3 scripts/build_ielts.py
"""
import html, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "portfolio", "teacher", "ielts")
URL = "https://crabbyai.github.io/mus/teacher/ielts/"
E = html.escape

P1 = [
 ("work", "Work or studies", ["Do you work, or are you a student?", "What do you like most about your job or your studies?", "Is there anything you would like to change about it?", "Do you think you will do the same kind of work in the future?"]),
 ("hometown", "Your hometown", ["Where is your hometown?", "What do you like about living there?", "Has your hometown changed much since you were a child?", "Would you recommend it to a visitor? Why?"]),
 ("home", "Your home", ["Do you live in a house or an apartment?", "Which room do you spend the most time in?", "What would you change about your home if you could?", "Do you plan to live there for a long time?"]),
 ("free", "Free time", ["What do you usually do in your free time?", "Do you prefer spending free time alone or with other people?", "Is there a hobby you would like to try?", "Did you have the same hobbies when you were younger?"]),
 ("food", "Food", ["What kind of food do you enjoy?", "Do you cook at home often?", "Is there any food you didn't like as a child but like now?", "Do people in your country often eat out?"]),
 ("weather", "Weather", ["What's the weather like where you live?", "Which season do you like best? Why?", "Does the weather affect your mood?", "Do you check the weather forecast often?"]),
 ("phones", "Phones", ["How often do you use your phone?", "What do you use it for most?", "Do you think people spend too much time on their phones?", "Could you live without a smartphone for a week?"]),
 ("reading", "Reading", ["Do you like reading?", "What kind of things do you read?", "Do you prefer paper books or e-books?", "Did you read a lot when you were a child?"]),
]

# id, title, bullet points, "and explain ...", rounding-off question, Part 3 questions
CARDS = [
 ("person", "Describe a person who has influenced you.", ["who this person is", "how you know them", "what they did or said"], "why they influenced you",
  "Do you still keep in touch with this person?",
  ["What qualities make someone a good role model?", "Do young people today have different role models from those in the past?", "Can famous people be good role models? Why or why not?", "Do parents or teachers have more influence on children?"]),
 ("place", "Describe a place you visited that you would like to go back to.", ["where it is", "when you went there", "what you did there"], "why you would like to return",
  "Would you go there alone or with other people?",
  ["Why do people like to travel?", "How has tourism changed your country?", "Is it better to travel alone or in a group?", "Do you think people will travel more or less in the future?"]),
 ("skill", "Describe a skill you learned that you are proud of.", ["what the skill is", "when and how you learned it", "how difficult it was"], "why you are proud of it",
  "Do you use this skill often?",
  ["What skills are most important for young people today?", "Is it better to learn from a teacher or to teach yourself?", "Why do some people give up learning new skills?", "Should schools teach more practical skills?"]),
 ("helped", "Describe a time you helped someone.", ["who you helped", "what the situation was", "how you helped"], "how you felt afterwards",
  "Did that person thank you?",
  ["Why do some people enjoy helping others?", "Should helping in the community be part of school education?", "Do people help their neighbours less than they did in the past?", "What can governments do to encourage volunteering?"]),
 ("tech", "Describe a piece of technology you find useful.", ["what it is", "when you started using it", "how you use it"], "why it is useful to you",
  "Do the people in your family use it too?",
  ["How has technology changed the way people communicate?", "Are there any disadvantages to relying on technology?", "Do older people find it hard to use new technology? Why?", "What technology do you think will be important in the future?"]),
 ("story", "Describe a book, film or series that made an impression on you.", ["what it was", "when you read or watched it", "what it was about"], "why it made an impression on you",
  "Would you recommend it to a friend?",
  ["Why do people enjoy stories?", "Are films based on books usually as good as the original?", "Should children be limited in how much TV they watch?", "How has the way people watch films changed?"]),
 ("goal", "Describe a goal you hope to achieve in the next few years.", ["what the goal is", "why you chose it", "what you are doing to achieve it"], "how you will feel when you achieve it",
  "Have you told other people about this goal?",
  ["Is it important to set goals? Why?", "Do people today have different goals from their parents?", "Why do some people fail to reach their goals?", "Should success be measured by money?"]),
 ("festival", "Describe a celebration or festival you enjoyed.", ["what it was", "when and where it took place", "who you were with"], "why you enjoyed it",
  "Do you celebrate it every year?",
  ["Why are festivals important to a society?", "Have celebrations in your country changed over time?", "Do you think festivals are becoming too commercial?", "Should traditional festivals be protected?"]),
]

SAMPLE = """I'd like to talk about learning to cook, which is something I'm genuinely proud of.

Until about three years ago, I couldn't cook at all. I lived with my parents, and my mother did almost all the cooking, so I never really had to. But when I moved to another city for work, I suddenly had to feed myself, and I got tired of convenience-store meals pretty quickly.

So I started with very simple things, like rice, soup and stir-fries, mostly by following videos online. Honestly, it was harder than I expected. My first attempts were either burnt or tasteless, and I remember once setting off the smoke alarm in my apartment, which was quite embarrassing.

What helped was cooking the same dish again and again until I got it right, and asking my mother for advice over video calls. Little by little, I became more confident, and now I can make about twenty dishes without a recipe.

The reason I'm proud of it is that nobody made me do it. I chose to learn, I kept going even when it went badly, and now it's something I really enjoy. It's also made me healthier and saved me quite a lot of money. And when friends come over, I can actually cook for them, which feels great."""

SAMPLE_NOTES = [
 ("Clear opening", "The first sentence names the topic straight away, so the listener knows where the talk is going."),
 ("Covers every point", "What, when and how, how difficult, and why: the talk follows the card in order, which keeps it organised."),
 ("A real detail", "The smoke alarm story is specific and a little funny. Personal details make a talk easier to follow and remember."),
 ("Linking language", "So, but, what helped was, little by little, the reason is that: the ideas are joined, not listed."),
 ("Natural range", "Phrases like got tired of, set off, kept going and over video calls show vocabulary without sounding memorised."),
]

PHRASES = [
 ("Buying a moment to think", ["That's an interesting question. Let me think…", "I've never really thought about that, but…", "Off the top of my head, I'd say…"]),
 ("Giving and supporting an opinion", ["I'd say that…, mainly because…", "From my point of view, …", "Personally, I think… For example, …"]),
 ("Comparing past and present", ["Compared to ten years ago, …", "These days people tend to…, whereas in the past…", "It used to be…, but now…"]),
 ("Talking about the future", ["I imagine that…", "There's a good chance that…", "It's hard to say, but probably…"]),
 ("Seeing both sides", ["On the one hand…, but on the other hand…", "It depends on…", "That's true to some extent, but…"]),
 ("Asking for help", ["Sorry, could you repeat the question?", "Do you mean…?", "Sorry, I didn't quite catch that."]),
]

TIPS = [
 ("Don't memorise answers", "Memorised answers tend to sound flat and don't show your real range. Practise ideas and phrases instead, then answer the actual question you're asked."),
 ("Part 1: answer, reason, example", "One-word answers are too short, and one-minute answers are too long. Aim for two or three sentences: a direct answer, a reason, and a short example."),
 ("Part 2: use the whole two minutes", "In the minute you have to prepare, write keywords, not sentences. If you finish early, add a story, a comparison or how you feel about it now."),
 ("Part 3: think bigger", "Part 3 is about ideas and society, not only your own life. Give reasons, compare past and present, and say what might happen in the future."),
 ("Correct yourself naturally", "Everyone makes mistakes when they speak. A quick \"sorry, I mean…\" is natural and much better than stopping completely."),
 ("Clear, not perfect, pronunciation", "Pronunciation is about how easy you are to understand, not about having a particular accent. Work on word stress, stressing the key words in a sentence, and speaking in natural chunks."),
]

CHECK = [
 ("Fluency and coherence", ["I kept talking without long silences", "I linked my ideas (because, so, however, for example)", "My Part 2 talk lasted close to two minutes"],
  "Practise Part 2 with the timer until you can reach two minutes. Use the prompts on the card as a plan, and add one story or example to each point."),
 ("Lexical resource", ["I used some less common words or phrases", "I explained it another way when I didn't know a word", "I didn't repeat the same words again and again"],
  "Pick one topic a day and write down ten useful words and phrases for it, then use them in a one-minute answer."),
 ("Grammatical range and accuracy", ["I used both simple and longer sentences", "I used past, present and future forms correctly", "Most of my sentences had no mistakes"],
  "Record one answer, write down exactly what you said, and correct it. You'll see your own repeated mistakes very quickly."),
 ("Pronunciation", ["I was easy to understand", "I stressed the important words", "I spoke in natural groups of words, not word by word"],
  "Listen back to your recording. Choose two sentences, copy the rhythm of a native speaker saying something similar, and record them again."),
]

FAQ = [
 ("How long is the IELTS Speaking test?",
  "Between 11 and 14 minutes. Part 1 (questions about you and familiar topics) takes 4 to 5 minutes, Part 2 (the long turn) takes 3 to 4 minutes including one minute to prepare and up to two minutes of talking, and Part 3 (a discussion) takes 4 to 5 minutes."),
 ("Is the Speaking test the same for IELTS Academic and General Training?",
  "Yes. Both versions of IELTS use the same Speaking test. The differences between Academic and General Training are in the Reading and Writing tests."),
 ("How is IELTS Speaking marked?",
  "On four criteria that count equally: fluency and coherence, lexical resource (vocabulary), grammatical range and accuracy, and pronunciation. You get a band score from 0 to 9. The self-check on this page uses the same four areas, but it is only a practice guide, not a band score."),
 ("Can I ask the examiner to repeat a question?",
  "Yes. If you didn't hear or understand a question, it's fine to ask, for example \"Sorry, could you repeat the question?\" It's much better than guessing and answering a different question."),
 ("Are these real IELTS questions?",
  "No. Every question on this page is an original practice question written in the style of the test. They cover the kinds of everyday topics that come up, so they are good practice, but you won't find these exact questions in your exam."),
 ("How should I use this page to practise?",
  "Turn on recording and do a full mock test, then listen back and go through the self-check. Repeat the parts that felt weakest. If you want feedback from a teacher, book a free trial lesson and we can go through a recording together."),
]


def page():
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": URL + "#page", "url": URL, "name": "Free IELTS Speaking practice test", "inLanguage": "en", "dateModified": "2026-12-14",
         "isPartOf": {"@type": "WebSite", "name": "Adeel Rahman", "url": "https://crabbyai.github.io/mus/"},
         "primaryImageOfPage": "https://crabbyai.github.io/mus/assets/share/teacher-ielts.jpg",
         "author": {"@type": "Person", "@id": "https://crabbyai.github.io/mus/teacher/#adeel", "name": "Adeel Rahman", "url": "https://crabbyai.github.io/mus/teacher/"}},
        {"@type": "LearningResource", "@id": URL + "#practice", "name": "IELTS Speaking mock test with examiner voice and timers", "url": URL + "#practice",
         "inLanguage": "en", "learningResourceType": ["Practice test", "Interactive exercise"], "isAccessibleForFree": True,
         "educationalLevel": "Intermediate to advanced", "audience": {"@type": "EducationalAudience", "educationalRole": "student", "audienceType": "IELTS test takers"},
         "teaches": ["IELTS Speaking Part 1", "IELTS Speaking Part 2 (long turn)", "IELTS Speaking Part 3 (discussion)"],
         "timeRequired": "PT14M", "provider": {"@id": "https://crabbyai.github.io/mus/teacher/#adeel"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Adeel Rahman", "item": "https://crabbyai.github.io/mus/"},
            {"@type": "ListItem", "position": 2, "name": "English lessons", "item": "https://crabbyai.github.io/mus/teacher/"},
            {"@type": "ListItem", "position": 3, "name": "IELTS Speaking practice", "item": URL}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}]}

    p1 = "\n".join('<article class="p1"><h3>%s</h3><ol>%s</ol></article>' % (E(t), "".join("<li>%s</li>" % E(q) for q in qs)) for _, t, qs in P1)
    cards = "\n".join(
        '<article class="cue" id="c-%s"><div class="cue__card"><p class="cue__k">Part 2 · Cue card</p><h3>%s</h3><p>You should say:</p><ul>%s</ul><p>and explain %s.</p></div>'
        '<div class="cue__side"><p class="cue__ro"><b>Follow-up:</b> %s</p><details><summary>Part 3 discussion questions</summary><ol>%s</ol></details>'
        '<button type="button" class="pill pill--red" data-card="%s">🎙️ Practise this card</button></div></article>' % (
            cid, E(t), "".join("<li>%s</li>" % E(b) for b in bs), E(ex), E(ro), "".join("<li>%s</li>" % E(q) for q in p3), cid)
        for cid, t, bs, ex, ro, p3 in CARDS)
    sample = "\n".join("<p>%s</p>" % E(par) for par in SAMPLE.split("\n\n"))
    notes = "\n".join("<li><b>%s.</b> %s</li>" % (E(a), E(b)) for a, b in SAMPLE_NOTES)
    phr = "\n".join('<div class="ph"><h3>%s</h3><ul>%s</ul></div>' % (E(t), "".join("<li>%s</li>" % E(x) for x in xs)) for t, xs in PHRASES)
    tips = "\n".join('<li><b>%s</b><span>%s</span></li>' % (E(a), E(b)) for a, b in TIPS)
    chk = "\n".join('<fieldset class="ck" data-i="%d"><legend>%s <span class="ck__n">0/3</span></legend>%s</fieldset>' % (
        i, E(t), "".join('<label><input type="checkbox" /> %s</label>' % E(x) for x in xs)) for i, (t, xs, _) in enumerate(CHECK))
    faq = "\n".join("<details><summary>%s</summary><p>%s</p></details>" % (E(q), E(a)) for q, a in FAQ)
    data = {"p1": [{"id": i, "t": t, "q": qs} for i, t, qs in P1],
            "cards": [{"id": c, "t": t, "b": bs, "ex": ex, "ro": ro, "p3": p3} for c, t, bs, ex, ro, p3 in CARDS],
            "tips": [x[2] for x in CHECK], "names": [x[0] for x in CHECK]}
    js = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    nq = sum(len(x[2]) for x in P1) + sum(len(c[5]) + 1 for c in CARDS)
    return (TEMPLATE.replace("{GRAPH}", json.dumps(graph, ensure_ascii=False)).replace("{P1}", p1).replace("{CARDS}", cards)
            .replace("{SAMPLE}", sample).replace("{NOTES}", notes).replace("{PHRASES}", phr).replace("{TIPS}", tips)
            .replace("{CHECK}", chk).replace("{FAQ}", faq).replace("{DATA}", js).replace("{NQ}", str(nq))
            .replace("{NC}", str(len(CARDS))).replace("{NT}", str(len(P1))))


TEMPLATE = open(os.path.join(HERE, "ielts.tpl.html"), encoding="utf-8").read()

if __name__ == "__main__":
    os.makedirs(ROOT, exist_ok=True)
    out = page()
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)
    print("wrote teacher/ielts/index.html: %d topics, %d cue cards, %d KB" % (len(P1), len(CARDS), len(out.encode()) // 1024))
