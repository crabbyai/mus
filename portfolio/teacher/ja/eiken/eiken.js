/* 英検 二次試験（面接）練習 — /teacher/ja/eiken/
   Original practice cards for grades 3 to 1 · examiner voice (speech synthesis)
   · prep and answer timers · recording that never leaves the device
   · model answers · self-check · exam-day phrases with role-play.
   All questions are original; none are taken from real Eiken tests. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ga(ev, p) { try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: ev }, p || {})); } catch (e) {} }

  var TURN = "Now, please turn over the card and put it down.";
  var AV = '<span class="ek-ex__av" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="14" r="7.5" fill="#0f1a2e"/><path d="M5 38c1.5-9 7.5-13.5 15-13.5S33.5 29 35 38Z" fill="#0f1a2e"/><path d="M20 24.5l-2.6 4 2.6 8.5 2.6-8.5Z" fill="#bc002d"/></svg></span>';

  /* ---------- practice cards (all original) ---------- */
  var G = {
    "3": { n: "3級", time: "約5分", read: 20, cards: [
      { id: "A", t: "Riding Bikes",
        p: "Many people in Japan like riding bikes. Riding a bike is good for their health, so they often ride bikes on weekends. Some people also ride their bikes to school or work.",
        pics: [{ sc: "park", h: "公園の絵。木に鳥が3羽。自転車に乗っている男性。アイスクリームのことを考えている女の子。", it: [["🌳", 18, 40, 3.2], ["🐦", 10, 22, .7], ["🐦", 19, 17, .7], ["🐦", 26, 27, .7, { f: 1 }], ["🚴", 52, 72, 1.7], ["👧", 82, 72, 1.5], ["🍦", 87, 34, .9, { b: 1 }]] }],
        s: [
          { k: "read" },
          { k: "q", no: "No.1", lab: "パッセージについての質問", en: "Please look at the passage. Why do many people in Japan often ride bikes on weekends?", ans: 20, m: "Because riding a bike is good for their health.", tip: "Why〜? には Because 〜. で答えます。パッセージの so の前の部分がヒント。many people は they に置きかえましょう。" },
          { k: "q", no: "No.2", lab: "イラストについての質問", en: "Please look at the picture. How many birds are there in the tree?", ans: 15, m: "There are three.", tip: "数を聞かれたら Three. だけでなく、There are three. と文で答えます。" },
          { k: "q", no: "No.3", lab: "イラストについての質問", en: "Please look at the girl. What is she going to do?", ans: 15, m: "She is going to eat ice cream.", tip: "吹き出しの中の絵は「これからすること」。be going to 〜 で答えます。the girl は she に。" },
          { k: "q", no: "No.4", lab: "あなた自身についての質問", hide: 1, en: "What do you usually do on weekends?", ans: 20, m: "I usually play tennis with my friends.", tip: "質問の usually をそのまま使って I usually 〜. と答えると、文の形がくずれません。" },
          { k: "q", no: "No.5", lab: "あなた自身についての質問", en: "Do you like cooking?", ans: 25, ya: ["Please tell me more.", "I often make curry with my mother on Sundays."], na: ["What do you like to do in the evening?", "I like to read books in my room."], tip: "Yes / No のあとに続けて質問されます。1〜2文で具体的に答えましょう。" }
        ] },
      { id: "B", t: "Libraries",
        p: "Libraries are useful places. People can borrow books and study there for free. Many students go to libraries before their tests, so libraries are often busy in the evening.",
        pics: [{ sc: "room", h: "図書館の絵。壁に時計。本だなが2つ。本を読んでいる男の子。ノートを持った女性。", it: [["🕓", 50, 16, 1.2], ["📚", 12, 40, 1.8], ["📚", 12, 66, 1.8], ["📚", 88, 40, 1.8], ["👦", 42, 72, 1.5], ["📖", 51, 76, .8], ["👩", 70, 72, 1.5, { f: 1 }], ["📓", 62, 76, .7]] }],
        s: [
          { k: "read" },
          { k: "q", no: "No.1", lab: "パッセージについての質問", en: "Please look at the passage. Why are libraries often busy in the evening?", ans: 20, m: "Because many students go there before their tests.", tip: "so の前の部分を使います。to libraries は there に置きかえるとすっきりします。" },
          { k: "q", no: "No.2", lab: "イラストについての質問", en: "Please look at the picture. Where is the clock?", ans: 15, m: "It's on the wall.", tip: "場所は on / in / under などの前置詞で。the clock は it に置きかえます。" },
          { k: "q", no: "No.3", lab: "イラストについての質問", en: "Please look at the boy. What is he doing?", ans: 15, m: "He is reading a book.", tip: "What is he doing? には現在進行形 He is 〜ing. で答えます。" },
          { k: "q", no: "No.4", lab: "あなた自身についての質問", hide: 1, en: "What kind of books do you like to read?", ans: 20, m: "I like to read mystery books.", tip: "質問の like to read をそのまま使えば、正しい文の形で答えられます。" },
          { k: "q", no: "No.5", lab: "あなた自身についての質問", en: "Have you ever been to another country?", ans: 25, ya: ["Please tell me more.", "I went to Australia with my family last summer."], na: ["What would you like to do this summer?", "I'd like to go camping with my friends."], tip: "Have you ever 〜? に Yes なら、続けて過去形で「いつ・だれと」を言いましょう。" }
        ] }
    ] },
    "p2": { n: "準2級", time: "約6分", read: 20, cards: [
      { id: "A", t: "Reusable Bottles",
        p: "Many people buy drinks in plastic bottles every day. However, plastic bottles can be bad for the environment. Some people now carry reusable bottles, and they fill them with water or tea at home. By doing so, they can reduce plastic waste.",
        pics: [
          { sc: "park", lab: "A", h: "イラストA（公園）：犬の散歩をしている男性、写真を撮っている女の子、ボールを投げている男の子、ジュースを飲んでいる女性、新聞を読んでいるおじいさん。", it: [["🌳", 46, 30, 2], ["🚶", 9, 70, 1.3], ["🐕", 18, 82, .8], ["👧", 31, 70, 1.3], ["📸", 38, 64, .7], ["🧒", 52, 72, 1.3], ["⚾", 58, 46, .55], ["👩", 71, 72, 1.3], ["🧃", 77, 70, .6], ["👴", 90, 72, 1.3, { f: 1 }], ["📰", 83, 74, .7]] },
          { sc: "street", lab: "B", h: "イラストB：女の子がバス停に向かって走っているが、バスはもう出発している。", it: [["🏃", 24, 70, 1.5, { f: 1 }], ["🚏", 50, 62, 1.4], ["💨", 66, 72, .9], ["🚌", 84, 68, 1.8, { f: 1 }]] }
        ],
        s: [
          { k: "read" },
          { k: "q", no: "No.1", lab: "パッセージについての質問", en: "According to the passage, how can some people reduce plastic waste?", ans: 20, m: "By carrying reusable bottles and filling them with water or tea at home.", tip: "How 〜? には By 〜ing. で答えます。パッセージの By doing so の前の文を、動詞を 〜ing にして使いましょう。" },
          { k: "q", no: "No.2", lab: "イラストAの説明", en: "Now, please look at the people in Picture A. They are doing different things. Tell me as much as you can about what they are doing.", ans: 40, m: "A man is walking his dog. A girl is taking a picture. A boy is throwing a ball. A woman is drinking juice. An old man is reading a newspaper.", tip: "5人それぞれを A man / A girl などで始めて、現在進行形（is 〜ing）で1文ずつ。左から順に説明すると落ち着いて話せます。" },
          { k: "q", no: "No.3", lab: "イラストBの説明", en: "Now, look at the girl in Picture B. Please describe the situation.", ans: 20, m: "She is running to the bus stop, but the bus has just left.", tip: "状況説明は「〜しているが、…」「〜できない、なぜなら…」の形が便利。She can't catch the bus because it has already left. でもOK。" },
          { k: "q", no: "No.4", lab: "あなたの意見", hide: 1, en: "Do you think more people will use reusable bottles in the future?", ans: 30, ya: ["Why?", "Many people are interested in protecting the environment. Also, reusable bottles help people save money."], na: ["Why not?", "Plastic bottles are cheap and easy to buy anywhere. Many people will keep buying them because they are convenient."], tip: "まず Yes / No、次に理由を2文で。Also, 〜 で2つ目の理由をつなぐと自然です。" },
          { k: "q", no: "No.5", lab: "あなたの意見", en: "Today, many people enjoy cooking at home. Do you often cook at home?", ans: 30, ya: ["Please tell me more.", "I often make dinner for my family on weekends. My favorite dish to make is pasta."], na: ["Why not?", "I'm very busy with club activities, so I don't have time to cook."], tip: "自分のことを具体的に。うそでも構わないので、話しやすい内容を選びましょう。" }
        ] },
      { id: "B", t: "Tablets at School",
        p: "Today, many students use tablets at school. Tablets let students watch videos and find information quickly. Some teachers send homework to students through the internet. By doing so, they can check students' work easily.",
        pics: [
          { sc: "station", lab: "A", h: "イラストA（駅）：箱を運んでいる男性、電話で話している女性、サンドイッチを食べている女の子、切符を買っている男の子、床をそうじしている男性。", it: [["🚆", 50, 18, 1.4], ["👨", 9, 72, 1.3], ["📦", 17, 70, .7], ["👩", 29, 72, 1.3], ["📱", 35, 64, .55], ["👧", 49, 72, 1.3], ["🥪", 56, 72, .6], ["👦", 69, 72, 1.3], ["🎫", 76, 66, .6], ["👷", 90, 72, 1.3, { f: 1 }], ["🧹", 83, 80, .8]] },
          { sc: "room", lab: "B", h: "イラストB：女の子が高い棚の上の本を取ろうとしているが、手がとどかない。", it: [["🗄️", 66, 66, 2.2], ["📕", 66, 22, .9], ["🙋", 34, 70, 1.6], ["📕", 46, 26, .8, { b: 1 }]] }
        ],
        s: [
          { k: "read" },
          { k: "q", no: "No.1", lab: "パッセージについての質問", en: "According to the passage, how can some teachers check students' work easily?", ans: 20, m: "By sending homework to students through the internet.", tip: "By doing so の前の文をそのまま使い、send を sending に変えます。" },
          { k: "q", no: "No.2", lab: "イラストAの説明", en: "Now, please look at the people in Picture A. They are doing different things. Tell me as much as you can about what they are doing.", ans: 40, m: "A man is carrying a box. A woman is talking on the phone. A girl is eating a sandwich. A boy is buying a ticket. A man is cleaning the floor.", tip: "動作の単語（carry, talk on the phone, buy a ticket, clean the floor など）は準2級の絵でよく使います。" },
          { k: "q", no: "No.3", lab: "イラストBの説明", en: "Now, look at the girl in Picture B. Please describe the situation.", ans: 20, m: "She can't reach the book because it's on a high shelf.", tip: "She can't 〜 because 〜. の形にあてはめると、状況が一文で言えます。" },
          { k: "q", no: "No.4", lab: "あなたの意見", hide: 1, en: "Do you think students should use tablets instead of paper textbooks?", ans: 30, ya: ["Why?", "Tablets are light, so students don't have to carry heavy bags. Also, they can watch videos to understand lessons better."], na: ["Why not?", "Looking at screens for a long time is bad for the eyes. Also, it is easier to write notes in paper textbooks."], tip: "どちらの立場でもOK。言いやすい理由が2つある方を選びましょう。" },
          { k: "q", no: "No.5", lab: "あなたの意見", en: "Many people enjoy watching movies at home. Do you like watching movies?", ans: 30, ya: ["Please tell me more.", "I like watching action movies with my brother on Friday nights."], na: ["Why not?", "I prefer reading books, because I can imagine the story myself."], tip: "Please tell me more. には「いつ・だれと・何を」を入れると具体的になります。" }
        ] }
    ] },
    "2": { n: "2級", time: "約7分", read: 20, cards: [
      { id: "A", t: "Working from Home",
        p: "These days, more companies allow their workers to work from home. Working from home saves time because workers do not need to travel to their offices. However, some workers feel lonely when they cannot talk with their co-workers face to face. Some companies hold online meetings every morning, and in this way they help workers stay in touch with each other.",
        open: "One day, Mr. and Mrs. Mori were talking about their weekend plans.",
        pics: [
          { sc: "room", n: 1, say: "Let's go hiking on Saturday.", h: "1コマ目：森夫妻が週末の予定を話している。妻「土曜日にハイキングに行こう」", it: [["👩", 30, 72, 1.5], ["☕", 47, 80, .6], ["👨", 64, 72, 1.5, { f: 1 }]] },
          { sc: "room", n: 2, cap: "The next morning", h: "2コマ目（翌朝）：夫がスマホで天気を確認すると雨の予報。妻はサンドイッチを作っている。", it: [["👨", 26, 72, 1.5], ["📱", 36, 64, .6], ["🌧️", 42, 44, .8, { b: 1 }], ["👩", 72, 72, 1.5, { f: 1 }], ["🥪", 62, 76, .7]] },
          { sc: "room", n: 3, cap: "That afternoon", h: "3コマ目（その日の午後）：2人はリビングでサンドイッチを食べながら、テレビで山の映像を見ている。", it: [["👨", 20, 74, 1.4], ["👩", 40, 74, 1.4], ["🥪", 30, 84, .6], ["📺", 76, 58, 2], ["⛰️", 76, 55, .8]] }
        ],
        s: [
          { k: "read" },
          { k: "q", no: "No.1", lab: "パッセージについての質問", en: "According to the passage, how do some companies help workers stay in touch with each other?", ans: 20, m: "By holding online meetings every morning.", tip: "in this way（このようにして）の前の部分を By 〜ing. の形で。hold → holding。" },
          { k: "narr", no: "No.2", lab: "3コマのナレーション", prep: 20, ans: 60, m: "One day, Mr. and Mrs. Mori were talking about their weekend plans. Mrs. Mori said to her husband, “Let's go hiking on Saturday.” The next morning, Mr. Mori was checking the weather on his smartphone. He found out that it would rain. Mrs. Mori was making sandwiches. That afternoon, Mr. and Mrs. Mori were eating the sandwiches in their living room. They were watching a program about mountains on TV.", tip: "書き出しの文から始め、各コマ2文ずつ。セリフは She said to him, “…” の形。The next morning などの時の表現を必ず入れ、過去形・過去進行形で語ります。" },
          { k: "q", no: "No.3", lab: "意見を問う質問", hide: 1, en: "Some people say that companies should let all of their workers work from home. What do you think about that?", ans: 35, ya: [null, "I agree. Working from home saves time and money because workers don't have to commute. They can also spend more time with their families."], na: [null, "I disagree. Some jobs, such as nursing or cooking, cannot be done from home. Also, new workers can learn more quickly when they work next to experienced co-workers."], ylab: "賛成（I agree.）", nlab: "反対（I disagree.）", tip: "最初に I agree. / I disagree. と立場をはっきり。そのあと理由を2つ述べます。" },
          { k: "q", no: "No.4", lab: "意見を問う質問", en: "Today, many people pay with smartphones instead of cash. Do you think cash will disappear in the future?", ans: 35, ya: ["Why?", "Cashless payments are fast and convenient, and more and more shops accept them. Paying with a smartphone also makes it easy to keep track of your spending."], na: ["Why not?", "Some elderly people are not used to smartphones. Also, cash is still useful when there is a natural disaster and the power goes out."], tip: "社会的な話題は「便利さ」「お金」「環境」「安全」「高齢者」などの観点から理由を考えると、どんなテーマにも対応できます。" }
        ] },
      { id: "B", t: "Reducing Food Waste",
        p: "Food waste is a serious problem in many countries. Large amounts of food are thrown away by supermarkets and restaurants every day. Some supermarkets now sell food that is close to its expiration date at lower prices. By doing so, they can reduce food waste and help customers save money.",
        open: "One day, Ken was talking with his grandmother in her garden.",
        pics: [
          { sc: "garden", n: 1, say: "Would you like to take some tomatoes home?", h: "1コマ目：ケンが祖母の畑で話している。祖母「トマトを持って帰る？」", it: [["👦", 28, 72, 1.5], ["👵", 58, 72, 1.5, { f: 1 }], ["🍅", 76, 80, .6], ["🍅", 84, 76, .6], ["🍅", 90, 84, .6], ["🌱", 80, 88, .6]] },
          { sc: "street", n: 2, cap: "That evening", h: "2コマ目（その晩）：ケンが近所の女性にトマトを分けている。", it: [["🏠", 80, 56, 2.2], ["👦", 30, 72, 1.5], ["🧺", 41, 76, .7], ["👩", 60, 72, 1.5, { f: 1 }]] },
          { sc: "street", n: 3, cap: "The next weekend", h: "3コマ目（次の週末）：近所の女性がお礼にケーキを持ってケンの家に来た。", it: [["🏠", 18, 56, 2.2], ["👦", 44, 72, 1.5], ["👩", 70, 72, 1.5, { f: 1 }], ["🍰", 60, 70, .7]] }
        ],
        s: [
          { k: "read" },
          { k: "q", no: "No.1", lab: "パッセージについての質問", en: "According to the passage, how can some supermarkets reduce food waste and help customers save money?", ans: 20, m: "By selling food that is close to its expiration date at lower prices.", tip: "By doing so の前の文を使い、sell → selling に。" },
          { k: "narr", no: "No.2", lab: "3コマのナレーション", prep: 20, ans: 60, m: "One day, Ken was talking with his grandmother in her garden. She said to him, “Would you like to take some tomatoes home?” That evening, Ken was giving some of the tomatoes to his neighbor. She looked very happy to get them. The next weekend, the neighbor came to Ken's house. She was giving him a cake to say thank you.", tip: "人物が何をしているか（過去進行形）＋気持ちや結果（過去形）を組み合わせると、2文がスムーズに作れます。" },
          { k: "q", no: "No.3", lab: "意見を問う質問", hide: 1, en: "Some people say that people should buy more food that is grown locally. What do you think about that?", ans: 35, ya: [null, "I agree. Local food is fresh, and buying it supports farmers in the area. Also, it doesn't have to be transported a long way, so it's better for the environment."], na: [null, "I disagree. Local food can be more expensive. People should be able to choose food that fits their budget."], ylab: "賛成（I agree.）", nlab: "反対（I disagree.）", tip: "「新鮮さ」「地域の農家」「輸送と環境」など、具体的な観点を1つずつ文にします。" },
          { k: "q", no: "No.4", lab: "意見を問う質問", en: "These days, many young people do volunteer work. Do you think schools should make volunteer work a part of their classes?", ans: 35, ya: ["Why?", "Through volunteer work, students can learn about problems in their community. It is also a good chance to talk with people of different ages."], na: ["Why not?", "Volunteer work should be something people choose to do. If students are forced to do it, they may not enjoy it or learn much from it."], tip: "No の理由は「本来の目的とずれる」という視点も使えます。" }
        ] }
    ] },
    "p1": { n: "準1級", time: "約8分", cards: [
      { id: "A", t: "",
        open: "One day, a young woman was talking with the owner of an inn in her hometown.",
        pics: [
          { sc: "room", n: 1, say: "Why don't we make a website for foreign tourists?", h: "1コマ目：若い女性が地元の旅館の主人に「外国人観光客向けのウェブサイトを作りませんか」と提案している。", it: [["👩", 26, 72, 1.5], ["💻", 44, 80, .7], ["👴", 64, 72, 1.5, { f: 1 }], ["🏮", 88, 30, .9]] },
          { sc: "mount", n: 2, cap: "A few weeks later", h: "2コマ目（数週間後）：女性が温泉や町の写真を撮っている。", it: [["👩", 24, 72, 1.5], ["📸", 34, 64, .7], ["♨️", 64, 72, 1.4], ["⛩️", 86, 62, 1.3]] },
          { sc: "room", n: 3, cap: "A few months later", h: "3コマ目（数か月後）：旅館は外国人観光客でいっぱいで、主人が喜んでいる。", it: [["🧳", 12, 82, .7], ["🧑", 22, 72, 1.3], ["👱", 38, 72, 1.3], ["🧔", 54, 72, 1.3], ["👴", 82, 72, 1.5, { f: 1 }], ["😊", 70, 44, .7, { b: 1 }]] },
          { sc: "night", n: 4, cap: "One evening", h: "4コマ目（ある晩）：通りにゴミがあふれ、近所の人が困った顔をしている。女性は心配そうに見ている。", it: [["🗑️", 26, 76, 1.2], ["🥤", 36, 86, .5], ["👵", 52, 72, 1.4], ["💢", 60, 50, .5], ["👩", 80, 72, 1.5, { f: 1 }], ["😟", 68, 46, .6, { b: 1 }]] }
        ],
        s: [
          { k: "q", no: "自由会話", lab: "あいさつと自由会話", en: "Hello. Can you tell me a little about yourself?", ans: 25, m: "Sure. I'm a university student in Osaka, and I'm studying economics. In my free time, I enjoy playing the guitar. I'm taking this test because I'd like to study abroad next year.", tip: "2〜3文で十分です。所属・趣味・受験の理由などを簡潔に。" },
          { k: "narr", no: "ナレーション", lab: "4コマのナレーション", prep: 60, ans: 120, m: "One day, a young woman was talking with the owner of an inn in her hometown. She said to him, “Why don't we make a website for foreign tourists?” The owner thought it was a good idea. A few weeks later, the woman was taking pictures of the hot springs and the shrine in the town. She was going to put them on the website. A few months later, the inn was full of foreign tourists. The owner looked very happy because his business was doing well. One evening, however, the street was full of trash that visitors had left behind. A local woman looked angry, and the young woman was worried about the problem.", tip: "準備の1分で各コマのキーワード（動詞）をメモ。4コマ目は「問題が起きた」場面が多いので、however などで流れの変化を示しましょう。" },
          { k: "q", no: "No.1", lab: "イラストに関する質問", hide: 1, en: "Please look at the fourth picture. If you were the young woman, what would you be thinking?", ans: 30, m: "I'd be thinking, “I'm glad our town has become popular, but I should have thought about the people who live here. We need to make some rules for visitors, like asking them to take their trash home.”", tip: "I'd be thinking, “…” の形で、人物になりきって。「反省」＋「これからの提案」を入れると評価されやすい内容になります。" },
          { k: "q", no: "No.2", lab: "社会的な話題", en: "Do you think the number of foreign tourists in Japan will keep increasing?", ans: 35, m: "Yes, I think so. Japan has a lot to offer, such as its food, its safety and its traditional culture. In addition, social media helps people around the world discover new places in Japan. However, I think it's important to spread tourists out to less famous areas.", tip: "Yes / No ＋ 理由2つ ＋（できれば）一言の補足。準1級では「バランスのとれた意見」が強みになります。" },
          { k: "q", no: "No.3", lab: "社会的な話題", en: "Should local governments limit the number of tourists who visit popular places?", ans: 35, m: "I think they should in some cases. When too many people visit a small town, it causes traffic jams and trash problems, and residents' daily lives are affected. A reservation system or an entrance fee could protect both the place and the people who live there.", tip: "in some cases（場合によっては）のような表現で、極端すぎない立場を示せます。" },
          { k: "q", no: "No.4", lab: "社会的な話題", en: "Do you think people today rely too much on the internet for information?", ans: 35, m: "Yes, I do. Many people believe what they see on social media without checking the source, and false information can spread very quickly. I think schools should teach students how to check whether information is reliable.", tip: "問題点 → 具体例 → 解決策 の順にすると、短くても説得力が出ます。" }
        ] },
      { id: "B", t: "",
        open: "One day, a father was looking at his daughter's smartphone bill.",
        pics: [
          { sc: "room", n: 1, say: "You're using your smartphone too much!", h: "1コマ目：父親が娘のスマホの請求書を見て「スマホを使いすぎだ」と言っている。", it: [["👨", 26, 72, 1.5], ["🧾", 37, 66, .7], ["👧", 66, 72, 1.5, { f: 1 }], ["📱", 57, 66, .6]] },
          { sc: "mount", n: 2, cap: "The next weekend", h: "2コマ目（次の週末）：家族はスマホを家に置いてキャンプに来ている。", it: [["👨", 20, 72, 1.4], ["👧", 36, 72, 1.3], ["📵", 28, 44, .7, { b: 1 }], ["⛺", 72, 68, 1.9]] },
          { sc: "night", n: 3, cap: "That night", h: "3コマ目（その夜）：たき火を囲み、星を見ながら楽しく話している。", it: [["🌙", 86, 18, .9], ["⭐", 60, 14, .5], ["✨", 30, 20, .6], ["👨", 28, 72, 1.4], ["🔥", 50, 80, 1], ["👧", 72, 72, 1.4, { f: 1 }]] },
          { sc: "room", n: 4, cap: "A week later", h: "4コマ目（1週間後）：夕食中に今度は父親がスマホを見ていて、娘があきれた顔をしている。", it: [["👨", 28, 72, 1.5], ["📱", 38, 64, .6], ["🍽️", 50, 82, .7], ["👧", 72, 72, 1.5, { f: 1 }], ["😒", 60, 46, .6, { b: 1 }]] }
        ],
        s: [
          { k: "q", no: "自由会話", lab: "あいさつと自由会話", en: "Hello. How did you come here today?", ans: 20, m: "I came here by train. It took about thirty minutes from my house, and the train was a little crowded this morning.", tip: "Yes / No や一言で終わらせず、1〜2文つけ加えるのがコツです。" },
          { k: "narr", no: "ナレーション", lab: "4コマのナレーション", prep: 60, ans: 120, m: "One day, a father was looking at his daughter's smartphone bill. He said to her, “You're using your smartphone too much!” The daughter looked surprised. The next weekend, the family went camping, and they left their smartphones at home. That night, they were sitting around a campfire and looking at the stars. They were enjoying talking with each other. A week later, the family was having dinner at home. This time, the father was looking at his smartphone, and his daughter looked annoyed.", tip: "最後のコマの「オチ（立場の逆転）」をはっきり言えると、ストーリー全体がまとまります。" },
          { k: "q", no: "No.1", lab: "イラストに関する質問", hide: 1, en: "Please look at the fourth picture. If you were the father, what would you be thinking?", ans: 30, m: "I'd be thinking, “My daughter is right. I told her not to use her smartphone too much, but I'm doing the same thing. Our family should make a rule: no phones at dinner.”", tip: "自分の行動をふり返る内容＋具体的な解決策を入れましょう。" },
          { k: "q", no: "No.2", lab: "社会的な話題", en: "Should parents set limits on how much time their children spend on smartphones?", ans: 35, m: "Yes, I think so. Children can easily spend too much time on games and videos, which affects their sleep and their studies. However, rather than simply banning phones, parents should talk with their children and make rules together.", tip: "rather than 〜（〜するよりむしろ）は、意見に深みを出す便利な表現です。" },
          { k: "q", no: "No.3", lab: "社会的な話題", en: "Do you think working hours in Japan should be shorter?", ans: 35, m: "Yes, I do. Long working hours cause stress and health problems, and people have less time for their families. Shorter hours can also help workers stay focused, so companies may not lose productivity.", tip: "個人（健康・家族）と社会（企業・経済）の両方の視点から理由を挙げると説得力が増します。" },
          { k: "q", no: "No.4", lab: "社会的な話題", en: "Is it important for people to spend time in nature?", ans: 35, m: "Yes, it is. Spending time in nature helps people relax and reduces stress. It also teaches children to respect the environment. I think cities should create more parks so that everyone can enjoy nature easily.", tip: "最後に「だから〜すべき」という提案で締めると、まとまりのある答えになります。" }
        ] }
    ] },
    "1": { n: "1級", time: "約10分", cards: [
      { id: "A", topics: ["Should governments do more to protect personal data in the digital age?", "Is economic growth more important than protecting the environment?", "Can artificial intelligence improve the quality of education?", "Should Japan accept more workers from overseas to deal with its shrinking population?", "Are international sporting events worth their cost?"], mt: 2,
        s: [
          { k: "q", no: "自由会話", lab: "あいさつと自由会話", en: "Hello. Please tell me a little about yourself and why you are taking this test.", ans: 30, m: "I work for a trading company in Tokyo, and I often communicate with clients overseas. I'm taking this test because I want to prove that I can discuss complex issues in English, and I'd like to be able to lead meetings with confidence.", tip: "仕事・学業＋受験の目的を具体的に。自然なペースで、自己紹介を楽しむつもりで。" },
          { k: "speech", no: "スピーチ", lab: "トピックを選んでスピーチ", prep: 60, ans: 120, m: "I believe that artificial intelligence can greatly improve the quality of education, as long as it is used wisely. I have two main reasons. First, AI can give every student personalized learning. In a typical classroom, one teacher has to teach thirty or forty students at the same pace. Some students get bored, while others fall behind. AI tutors, on the other hand, can check each student's answers instantly and give them practice that matches their level. Second, AI can reduce teachers' workloads. Teachers in Japan often work very long hours, and much of that time is spent on paperwork and grading. If AI handles routine tasks such as marking simple tests, teachers will have more time to plan creative lessons and to support students who are struggling. Of course, there are risks. Students may rely on AI to do their homework, and there are concerns about privacy. However, these problems can be managed with clear rules and good digital education. In conclusion, I am convinced that AI, when used carefully, can make education more effective and more personal for every student. Thank you.", tip: "立場 → 理由1（具体例）→ 理由2（具体例）→ 反対意見への配慮 → 結論。2分で約220〜260語が目安です。" },
          { k: "q", no: "質疑応答 1", lab: "スピーチについての質問", en: "You said that AI can give each student personal feedback. But don't you think students may become too dependent on it?", ans: 40, m: "That's a fair point. To prevent that, teachers should design tasks that make students think for themselves, for example by asking them to explain their reasoning in class. AI should support students' thinking, not replace it.", tip: "反論されたら、まず That's a fair point. / I understand your concern. と受け止めてから、自分の考えを補足します。" },
          { k: "q", no: "質疑応答 2", lab: "関連する質問", en: "Do you think AI will replace teachers in the future?", ans: 40, m: "I don't think so. Teachers do much more than pass on knowledge. They motivate students, notice when someone is struggling and help children develop social skills. AI cannot fully take over those roles.", tip: "「AIにできること／できないこと」を対比させると、論理的に聞こえます。" }
        ] },
      { id: "B", topics: ["Is remote work good for society in the long term?", "Should university education be free for everyone?", "Do social media companies have too much influence on public opinion?", "Is space exploration a good use of public money?", "Should countries do more to preserve their traditional cultures?"], mt: 0,
        s: [
          { k: "q", no: "自由会話", lab: "あいさつと自由会話", en: "Hello. What do you usually do in your free time?", ans: 30, m: "I usually go running along the river near my home. It helps me clear my head after work. Recently, I've also started reading English novels, which has really helped my vocabulary.", tip: "趣味＋その理由や効果まで話すと、自然な会話になります。" },
          { k: "speech", no: "スピーチ", lab: "トピックを選んでスピーチ", prep: 60, ans: 120, m: "In my opinion, remote work is good for society in the long term, for two main reasons. The first reason is that it can help solve the problem of overcrowded cities. At the moment, many people live in Tokyo and other big cities because that is where the jobs are. If more people can work from home, they will be able to live in rural areas, where housing is cheaper and the environment is better. This could also bring new life to towns that are losing their populations. The second reason is that remote work gives people a better work-life balance. Without long commutes, workers have more time for their families, their hobbies and their health. Parents can take care of their children more easily, and people who look after elderly relatives can keep working instead of quitting their jobs. Some people argue that remote work makes communication harder and weakens teamwork. That is a valid concern. However, with online tools and regular face-to-face meetings, companies can keep strong relationships among their staff. For these reasons, I strongly believe that remote work will benefit society in the long run. Thank you.", tip: "Some people argue that 〜. That is a valid concern. However, 〜. の形で反対意見に触れると、1級らしい深みが出ます。" },
          { k: "q", no: "質疑応答 1", lab: "スピーチについての質問", en: "You mentioned that remote work helps people live in rural areas. But what about workers who need to be on site, such as nurses or factory workers?", ans: 40, m: "That's true, and it's important not to create a gap between workers. Companies and the government could offer on-site workers other kinds of flexibility, such as shorter shifts or extra holidays.", tip: "相手の指摘を認めたうえで、代わりの解決策を出すのが効果的です。" },
          { k: "q", no: "質疑応答 2", lab: "関連する質問", en: "Do you think remote work weakens relationships between co-workers?", ans: 40, m: "It can, especially for new employees who haven't built relationships yet. That's why I believe a hybrid style works best, where people work from home a few days a week and meet in person regularly.", tip: "It can, especially 〜.（そうなる場合もある、特に〜）は、部分的に認めるときに便利な表現です。" }
        ] }
    ] }
  };
  var ORDER = ["3", "p2", "2", "p1", "1"];

  var CHECK = {
    read: ["タイトルから読んだ", "意味のまとまりで区切って読んだ", "知らない単語でも止まらずに読んだ", "はっきり聞こえる声で読んだ"],
    q: ["主語と動詞のある文で答えた", "質問の名詞を代名詞（he / she / they / it）に置きかえた", "5秒以上だまらなかった", "面接官の目を見て話した"],
    yn: ["Yes / No のあとに理由や具体例を言えた", "主語と動詞のある文で答えた", "5秒以上だまらなかった"],
    narr: ["書き出しの文から始めた", "各コマを2文ずつで説明した", "時の表現（The next morning など）を使った", "過去形・過去進行形で語った", "セリフを She said to him, “…” の形で入れた"],
    speech: ["最初に立場をはっきり述べた", "理由を2つ以上挙げた", "具体例を入れた", "反対意見にも触れた", "最後に結論をくり返した", "2分近く話し続けた"],
    free: ["2〜3文で答えた", "自然な笑顔とアイコンタクト", "一言で終わらせなかった"]
  };

  /* ---------- examiner voice ---------- */
  var TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  var vEx = null, vMe = null;
  function pickVoices() {
    if (!TTS) return;
    var vs = (speechSynthesis.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); });
    function find(re) { for (var i = 0; i < vs.length; i++) if (re.test(vs[i].name + " " + vs[i].lang)) return vs[i]; return null; }
    vEx = find(/Google US English|Samantha|Aria|Jenny|en-CA/i) || find(/en-US/i) || vs[0] || null;
    vMe = null;
    for (var i = 0; i < vs.length; i++) if (vs[i] !== vEx && /en-(US|GB|CA|AU)/i.test(vs[i].lang)) { vMe = vs[i]; break; }
    vMe = vMe || vEx;
  }
  if (TTS) { pickVoices(); try { speechSynthesis.addEventListener("voiceschanged", pickVoices); } catch (e) { speechSynthesis.onvoiceschanged = pickVoices; } }
  var sayGen = 0;
  function say(text, who, rate) {
    var gen = ++sayGen;
    return new Promise(function (res) {
      if (!TTS || !text) return res(gen);
      var done = false; function fin() { if (!done) { done = true; res(gen); } }
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text), v = who === "me" ? vMe : vEx;
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-US";
        u.rate = rate || 0.92; if (who === "me" && vMe === vEx) u.pitch = 1.25;
        u.onend = fin; u.onerror = fin;
        speechSynthesis.speak(u);
        setTimeout(fin, 1500 + text.length * 95);
      } catch (e) { fin(); }
    });
  }
  function hush() { sayGen++; if (TTS) try { speechSynthesis.cancel(); } catch (e) {} }

  /* ---------- beep ---------- */
  var actx = null;
  function beep(f) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f || 880; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.35);
      o.start(); o.stop(actx.currentTime + 0.4);
    } catch (e) {}
  }

  /* ---------- timer ring ---------- */
  var C = 2 * Math.PI * 34;
  function ringHTML() { return '<div class="ring" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" class="ring__bg"/><circle cx="40" cy="40" r="34" class="ring__fg" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0"/></svg><b class="ring__t">--</b><small class="ring__l">タイマー</small></div><p class="vh ring__live" aria-live="polite"></p>'; }
  var tm = null;
  function stopTimer() { if (tm) { clearInterval(tm.iv); tm = null; } }
  function runTimer(box, sec, label, kind, done) {
    stopTimer();
    var ring = $(".ring", box); if (!ring) return;
    var fg = $(".ring__fg", ring), t = $(".ring__t", ring), l = $(".ring__l", ring), live = $(".ring__live", box);
    ring.className = "ring is-on ring--" + kind; l.textContent = label;
    if (live) live.textContent = label + " " + sec + "秒";
    var end = Date.now() + sec * 1000, me = { iv: 0 };
    function tick() {
      var left = Math.max(0, end - Date.now()), s = Math.ceil(left / 1000);
      t.textContent = s >= 60 ? Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2) : String(s);
      fg.setAttribute("stroke-dashoffset", (C * (1 - left / (sec * 1000))).toFixed(1));
      ring.classList.toggle("is-low", left < 5000);
      if (left <= 0) { clearInterval(me.iv); if (tm === me) tm = null; ring.classList.remove("is-on"); beep(kind === "prep" ? 660 : 520); if (live) live.textContent = label + "：終了"; if (done) done(); }
    }
    me.iv = setInterval(tick, 200); tm = me; tick();
  }

  /* ---------- recorder (stays on this device) ---------- */
  var REC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var rec = null, recBox = null;
  function mime() {
    var list = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"];
    for (var i = 0; i < list.length; i++) try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    return "";
  }
  function recUI(box, on) {
    $$("[data-act=rec]", box).forEach(function (b) { b.hidden = on; b.classList.remove("is-pulse"); });
    $$("[data-act=stop]", box).forEach(function (b) { b.hidden = !on; });
    box.classList.toggle("is-rec", on);
  }
  function startRec(box, sec) {
    if (!REC) { runTimer(box, sec, "回答", "ans"); return; }
    hush();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      stopRec();
      var chunks = [], m = mime(), r;
      try { r = m ? new MediaRecorder(stream, { mimeType: m }) : new MediaRecorder(stream); } catch (e) { r = new MediaRecorder(stream); }
      rec = r; recBox = box;
      r.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      r.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        recUI(box, false);
        if (!chunks.length) return;
        var url = URL.createObjectURL(new Blob(chunks, { type: r.mimeType || m || "audio/webm" }));
        var pl = $(".ek-play", box);
        if (pl) pl.innerHTML = '<span>🎧 あなたの回答：</span><audio controls preload="metadata" src="' + url + '"></audio>';
        st.recs[st.i] = 1;
      };
      r.start();
      recUI(box, true);
      runTimer(box, sec, "録音中", "ans", function () { stopRec(); });
      ga("eiken_record", { grade: st.g });
    }).catch(function () {
      var pl = $(".ek-play", box);
      if (pl) pl.innerHTML = '<span class="ek-warn">🎙️ マイクが使えませんでした。ブラウザのマイク許可を確認してください。タイマーだけで練習を続けられます。</span>';
      runTimer(box, sec, "回答", "ans");
    });
  }
  function stopRec() {
    if (rec && rec.state !== "inactive") { try { rec.stop(); } catch (e) {} }
    rec = null; stopTimer();
    if (recBox) { var r = $(".ring", recBox); if (r) { r.classList.remove("is-on"); var l = $(".ring__l", r); if (l && l.textContent === "録音中") l.textContent = "ストップ"; } }
  }
  function stopAll() { hush(); stopRec(); stopTimer(); }

  /* ---------- pictures ---------- */
  function picHTML(p) {
    var it = p.it.map(function (x) {
      var o = x[4] || {};
      return '<i class="' + (o.b ? "b " : "") + (o.f ? "f" : "") + '" style="left:' + x[1] + "%;top:" + x[2] + "%;--s:" + (x[3] || 1) + '">' + x[0] + "</i>";
    }).join("");
    return '<figure class="sc sc--' + p.sc + '" role="img" aria-label="' + esc(p.h || "") + '">' +
      (p.lab ? '<span class="sc__lab">' + p.lab + "</span>" : "") + (p.n ? '<span class="sc__n">' + p.n + "</span>" : "") +
      (p.cap ? '<span class="sc__cap" lang="en">' + esc(p.cap) + "</span>" : "") + it +
      (p.say ? '<span class="sc__say" lang="en">' + esc(p.say) + "</span>" : "") + "</figure>";
  }
  function cardHTML(g, c) {
    var gd = G[g], h = '<div class="ek-card__top"><b>' + gd.n + '</b><span lang="en">Card ' + c.id + "</span></div>";
    if (c.p) h += '<h4 lang="en">' + esc(c.t) + '</h4><p class="ek-pass" lang="en">' + esc(c.p) + "</p>";
    if (c.open) h += '<p class="ek-open"><span>書き出しの文</span><b lang="en">' + esc(c.open) + "</b></p>";
    if (c.pics) h += '<div class="ek-pics ek-pics--' + c.pics.length + '">' + c.pics.map(picHTML).join("") + "</div>";
    if (c.topics) h += '<p class="ek-open"><span>トピック（1つ選ぶ）</span></p><ol class="ek-topics" lang="en">' + c.topics.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>";
    if (c.pics) h += '<details class="ek-hint"><summary>🇯🇵 絵のヒント（日本語）</summary><ul>' + c.pics.map(function (p) { return "<li>" + esc(p.h) + "</li>"; }).join("") + "</ul></details>";
    return h;
  }

  /* ---------- practice stage ---------- */
  var root = $("#ek");
  if (!root) return;
  var log = store("eiken_log") || {};
  var st = { g: "3", c: 0, i: 0, recs: {}, checks: {} };
  var saved = store("eiken_pos");
  if (saved && G[saved.g]) { st.g = saved.g; st.c = Math.min(saved.c || 0, G[saved.g].cards.length - 1); }
  var qs = new URLSearchParams(location.search), qg = qs.get("g");
  if (qg && G[qg]) { st.g = qg; st.c = 0; }

  var tabs = $("#ekTabs"), fmts = $$(".ek-fmt"), cardBox = $("#ekCard"), stepBox = $("#ekStep"), dots = $("#ekDots"), cardSel = $("#ekCards");

  function cur() { return G[st.g].cards[st.c]; }
  function hiddenAt(i) { var s = cur().s; for (var k = 0; k <= i; k++) if (s[k].hide) return true; return false; }

  function drawTabs() {
    tabs.innerHTML = ORDER.map(function (g) {
      var gd = G[g], n = 0; gd.cards.forEach(function (c) { if (log[g + c.id]) n++; });
      return '<button type="button" role="tab" data-g="' + g + '" aria-selected="' + (g === st.g) + '"><b>' + gd.n + "</b><small>" + gd.time + (n ? " · ✓" + n + "/" + gd.cards.length : "") + "</small></button>";
    }).join("");
    fmts.forEach(function (f) { f.hidden = f.getAttribute("data-g") !== st.g; });
    cardSel.innerHTML = G[st.g].cards.map(function (c, i) { return '<button type="button" class="pill' + (i === st.c ? " pill--red" : "") + '" data-c="' + i + '" aria-pressed="' + (i === st.c) + '">カード ' + c.id + (log[st.g + c.id] ? " ✓" : "") + "</button>"; }).join("");
  }

  function stepLabel(s) {
    if (s.k === "read") return "黙読・音読";
    if (s.k === "done") return "おわり";
    return s.no;
  }

  function modelHTML(s) {
    var h = '<details class="ek-model"><summary>💡 模範解答を見る</summary>';
    if (s.m) h += '<p lang="en">' + esc(s.m) + '</p><button type="button" class="mini" data-say-me="' + esc(s.m) + '">🔊 模範解答を聞く</button>';
    if (s.ya) {
      [["ya", s.ylab || "Yes の場合"], ["na", s.nlab || "No の場合"]].forEach(function (b) {
        var a = s[b[0]];
        h += '<div class="ek-branch"><p class="ek-branch__k">' + b[1] + "</p>";
        if (a[0]) h += '<p class="ek-branch__ex" lang="en">👔 ' + esc(a[0]) + "</p>";
        var line = (b[0] === "ya" ? (a[0] ? "Yes. " : "") : (a[0] ? "No. " : "")) + a[1];
        h += '<p lang="en">' + esc(line) + '</p><button type="button" class="mini" data-say-me="' + esc(line) + '">🔊 聞く</button></div>';
      });
    }
    return h + "</details>";
  }
  function checksHTML(kind) {
    var list = CHECK[kind] || CHECK.q, sv = st.checks[st.i] || {};
    return '<fieldset class="ek-check"><legend>✅ セルフチェック</legend>' + list.map(function (t, i) {
      return '<label><input type="checkbox" data-ck="' + i + '"' + (sv[i] ? " checked" : "") + "> " + esc(t) + "</label>";
    }).join("") + "</fieldset>";
  }
  function navHTML(i, n) {
    var s = cur().s, nx = i + 1 < n ? "次へ：" + stepLabel(s[i + 1]) + " →" : "結果を見る →";
    return '<div class="ek-nav">' + (i > 0 ? '<button type="button" class="pill" data-act="prev">← 戻る</button>' : "<span></span>") + '<button type="button" class="pill pill--red" data-act="next">' + nx + "</button></div>";
  }

  function render(auto) {
    stopAll();
    var gd = G[st.g], c = cur(), n = c.s.length, i = st.i;
    store("eiken_pos", { g: st.g, c: st.c });
    drawTabs();
    dots.innerHTML = c.s.map(function (s, k) { return '<li class="' + (k < i ? "is-done" : k === i ? "is-cur" : "") + '">' + esc(stepLabel(s)) + "</li>"; }).join("") + '<li class="' + (i >= n ? "is-cur" : "") + '">おわり</li>';
    if (i >= n) return renderDone();
    var s = c.s[i], hidden = hiddenAt(i);
    cardBox.classList.toggle("is-flipped", hidden);
    cardBox.innerHTML = hidden ? '<div class="ek-back"><span>英検</span><p>カードは裏返して置いています</p><small>（ここからはカードを見ずに答えます）</small></div>' : cardHTML(st.g, c);
    var h = "";
    var tl = ringHTML();
    if (s.k === "read") {
      h += '<p class="ek-step__k">STEP · 黙読と音読</p><h3>カードの文を黙読して、音読します</h3>' +
        '<p>カードを受け取ったら、まず<b>' + gd.read + '秒間</b>だまって読みます（黙読）。合図があったら、<b>タイトルから</b>声に出して読みましょう。</p>' +
        '<div class="ek-act">' + tl + '<div class="ek-btns"><button type="button" class="pill pill--red" data-act="silent">⏱️ 黙読スタート（' + gd.read + '秒）</button>' +
        (REC ? '<button type="button" class="pill" data-act="rec" data-sec="60">🎙️ 音読を録音</button><button type="button" class="pill pill--stop" data-act="stop" hidden>⏹ 録音を止める</button>' : "") +
        '<button type="button" class="pill" data-act="model-read">🔊 お手本の音読</button></div></div><div class="ek-play" aria-live="polite"></div>' +
        '<p class="tip">💡 音読では、意味のまとまり（, や and の前など）で軽く区切り、知らない単語があっても止まらずに読み進めるのがコツです。</p>' + checksHTML("read");
    } else if (s.k === "narr") {
      h += '<p class="ek-step__k">' + esc(s.no) + " · " + esc(s.lab) + '</p><h3>絵を見て、ストーリーを話します</h3>' +
        '<div class="ek-ex">' + AV + '<div><p class="ek-ex__l">面接官</p><p>準備時間は<b>' + (s.prep >= 60 ? (s.prep / 60) + "分" : s.prep + "秒") + '</b>。カードの<b>書き出しの文</b>から話し始めます。' + (s.ans >= 120 ? "ナレーションは<b>2分</b>です。" : "") + '</p><p class="ek-ex__q" lang="en" hidden></p></div></div>' +
        '<div class="ek-act">' + tl + '<div class="ek-btns"><button type="button" class="pill pill--red" data-act="prep" data-sec="' + s.prep + '">⏱️ 準備スタート</button>' +
        '<button type="button" class="pill" data-act="rec" data-sec="' + s.ans + '">🎙️ ' + (REC ? "録音して話す" : "話す（タイマー）") + "（" + (s.ans >= 60 ? s.ans / 60 + "分" : s.ans + "秒") + '）</button><button type="button" class="pill pill--stop" data-act="stop" hidden>⏹ ストップ</button></div></div><div class="ek-play" aria-live="polite"></div>' +
        modelHTML(s) + '<p class="tip">💡 ' + esc(s.tip) + "</p>" + checksHTML("narr");
    } else if (s.k === "speech") {
      h += '<p class="ek-step__k">' + esc(s.no) + " · " + esc(s.lab) + '</p><h3>5つのトピックから1つ選んでスピーチ</h3>' +
        '<div class="ek-ex">' + AV + '<div><p class="ek-ex__l">面接官</p><p>トピックを1つ選び、<b>1分</b>で準備して<b>2分間</b>スピーチします。メモは取れますが、辞書は使えません。</p></div></div>' +
        '<fieldset class="ek-pick"><legend>トピックを選ぶ</legend>' + c.topics.map(function (t, k) { return '<label lang="en"><input type="radio" name="ekTopic" value="' + k + '"' + (k === 0 ? " checked" : "") + "> " + esc(t) + "</label>"; }).join("") + "</fieldset>" +
        '<div class="ek-act">' + tl + '<div class="ek-btns"><button type="button" class="pill pill--red" data-act="prep" data-sec="60">⏱️ 準備スタート（1分）</button>' +
        '<button type="button" class="pill" data-act="rec" data-sec="120">🎙️ ' + (REC ? "スピーチを録音" : "スピーチ（タイマー）") + '（2分）</button><button type="button" class="pill pill--stop" data-act="stop" hidden>⏹ ストップ</button></div></div><div class="ek-play" aria-live="polite"></div>' +
        '<details class="ek-model"><summary>💡 モデルスピーチ（トピック ' + (c.mt + 1) + '）</summary><p class="ek-branch__ex" lang="en">' + esc(c.topics[c.mt]) + '</p><p lang="en">' + esc(s.m) + '</p><button type="button" class="mini" data-say-me="' + esc(s.m) + '">🔊 モデルスピーチを聞く</button></details>' +
        '<details class="ek-model"><summary>🧩 スピーチの型（どのトピックにも使える）</summary><ol class="ek-frame" lang="en">' +
        ["I believe that ___, for two main reasons.", "First, ___. For example, ___.", "Second, ___. This means that ___.", "Some people argue that ___. That is a valid concern. However, ___.", "In conclusion, I am convinced that ___. Thank you."].map(function (t) { return '<li><span>' + esc(t) + '</span><button type="button" class="mini" data-say-me="' + esc(t.replace(/___/g, "something")) + '" aria-label="聞く">🔊</button></li>'; }).join("") +
        "</ol></details>" + '<p class="tip">💡 ' + esc(s.tip) + "</p>" + checksHTML("speech");
    } else {
      var kind = s.no === "自由会話" ? "free" : s.ya ? "yn" : "q";
      var spoken = (s.hide ? TURN + " " : "") + s.en;
      h += '<p class="ek-step__k">' + esc(s.no) + " · " + esc(s.lab) + "</p>" +
        (s.hide ? '<p class="ek-turn">🔄 面接官：<span lang="en">' + TURN + "</span>（カードを裏返して置きます）</p>" : "") +
        '<div class="ek-ex">' + AV + '<div><p class="ek-ex__l">面接官の質問</p><p class="ek-ex__q" lang="en" hidden>' + esc(s.en) + '</p><div class="ek-btns">' +
        (TTS ? '<button type="button" class="mini" data-act="ask" data-t="' + esc(spoken) + '">🔊 質問を聞く</button>' : "") +
        '<button type="button" class="mini" data-act="show">📄 質問文を表示</button></div></div></div>' +
        '<div class="ek-act">' + tl + '<div class="ek-btns"><button type="button" class="pill pill--red" data-act="rec" data-sec="' + s.ans + '">🎙️ ' + (REC ? "録音して答える" : "答える（タイマー）") + '</button><button type="button" class="pill pill--stop" data-act="stop" hidden>⏹ ストップ</button>' +
        (REC ? '<button type="button" class="pill" data-act="timer" data-sec="' + s.ans + '">⏱️ タイマーだけ</button>' : "") + '</div></div><div class="ek-play" aria-live="polite"></div>' +
        (s.ya && s.ya[0] && TTS ? '<div class="ek-fu"><span>続きの質問：</span><button type="button" class="mini" data-act="fu" data-t="' + esc(s.ya[0]) + '">🔊 Yes と答えたら</button><button type="button" class="mini" data-act="fu" data-t="' + esc(s.na[0]) + '">🔊 No と答えたら</button></div>' : "") +
        modelHTML(s) + '<p class="tip">💡 ' + esc(s.tip) + "</p>" + checksHTML(kind);
      if (!TTS) setTimeout(function () { var q = $(".ek-ex__q", stepBox); if (q) q.hidden = false; }, 0);
      if (auto && TTS) setTimeout(function () { say(spoken, "ex"); }, 250);
    }
    stepBox.innerHTML = h + navHTML(i, n);
    if (auto) { var top = $("#ekStage"); if (top && top.getBoundingClientRect().top < 40) top.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }

  function renderDone() {
    var c = cur(), n = c.s.length, r = Object.keys(st.recs).length, ck = 0, tot = 0;
    c.s.forEach(function (s, k) { var list = CHECK[s.k === "read" ? "read" : s.k === "narr" ? "narr" : s.k === "speech" ? "speech" : s.no === "自由会話" ? "free" : s.ya ? "yn" : "q"]; tot += list.length; var sv = st.checks[k] || {}; Object.keys(sv).forEach(function (x) { if (sv[x]) ck++; }); });
    log[st.g + c.id] = { d: new Date().toISOString().slice(0, 10), ck: ck, tot: tot }; store("eiken_log", log);
    drawTabs();
    cardBox.classList.remove("is-flipped");
    cardBox.innerHTML = '<div class="ek-back ek-back--ok"><span>🎉</span><p>おつかれさまでした！</p><small>' + G[st.g].n + " カード " + c.id + " 完了</small></div>";
    var pct = tot ? Math.round(ck / tot * 100) : 0, nextC = st.c + 1 < G[st.g].cards.length, gi = ORDER.indexOf(st.g);
    var waText = "こんにちは、アディール先生。英検" + G[st.g].n + "の二次試験（面接）対策をお願いしたいです。練習ページでカード" + c.id + "をやりました。";
    stepBox.innerHTML = '<p class="ek-step__k">RESULT</p><h3>' + G[st.g].n + " · カード " + c.id + ' の練習が終わりました</h3>' +
      '<div class="ek-res"><div><b>' + n + '</b><span>ステップ</span></div><div><b>' + r + '</b><span>録音した回答</span></div><div><b>' + pct + '%</b><span>セルフチェック</span></div></div>' +
      '<p>' + (pct >= 80 ? "すばらしい！ 本番でもこの調子で。次は時間を計って、模範解答を見ずにもう一度通してみましょう。" : pct >= 50 ? "いい調子です。チェックできなかった項目を意識して、もう一度録音してみましょう。" : "最初はだれでも難しいものです。模範解答を声に出してまねすることから始めると、ぐっと話しやすくなります。") + "</p>" +
      '<div class="ek-btns"><button type="button" class="pill" data-act="again">🔁 もう一度</button>' + (nextC ? '<button type="button" class="pill pill--red" data-act="nextcard">▶ カード ' + G[st.g].cards[st.c + 1].id + " へ</button>" : "") +
      (gi < ORDER.length - 1 ? '<button type="button" class="pill" data-act="grade" data-g="' + ORDER[gi + 1] + '">⬆ ' + G[ORDER[gi + 1]].n + " に挑戦</button>" : "") + "</div>" +
      '<div class="ek-cta"><p><b>本番と同じ流れで、先生と模擬面接</b><br>入室から退室まで本番形式で行い、回答・発音・アティチュードを具体的にフィードバックします。</p>' +
      '<div class="ek-btns"><a class="pill pill--red" href="../?plan=Exam%20course&amp;goal=Eiken%20%2F%20%E8%8B%B1%E6%A4%9C#contact">📚 無料体験を予約</a><a class="pill" href="https://wa.me/16134083945?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">💬 WhatsAppで相談</a></div></div>';
    ga("eiken_card_done", { grade: st.g, card: c.id, pct: pct });
  }

  function go(i) { st.i = i; render(true); }
  function reset(g, c) { st.g = g; st.c = c; st.i = 0; st.recs = {}; st.checks = {}; render(false); }

  tabs.addEventListener("click", function (e) { var b = e.target.closest("[data-g]"); if (b) { reset(b.getAttribute("data-g"), 0); ga("eiken_grade", { grade: st.g }); } });
  tabs.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var k = ORDER.indexOf(st.g) + (e.key === "ArrowRight" ? 1 : -1); if (k < 0 || k >= ORDER.length) return;
    reset(ORDER[k], 0); var b = $('[data-g="' + ORDER[k] + '"]', tabs); if (b) b.focus();
  });
  cardSel.addEventListener("click", function (e) { var b = e.target.closest("[data-c]"); if (b) reset(st.g, +b.getAttribute("data-c")); });

  stepBox.addEventListener("change", function (e) {
    var x = e.target.closest("[data-ck]"); if (!x) return;
    (st.checks[st.i] = st.checks[st.i] || {})[x.getAttribute("data-ck")] = x.checked;
  });
  root.addEventListener("click", function (e) {
    var sm = e.target.closest("[data-say-me]"); if (sm) { say(sm.getAttribute("data-say-me"), "me", 0.9); return; }
    var b = e.target.closest("[data-act]"); if (!b || !stepBox.contains(b)) return;
    var a = b.getAttribute("data-act"), gd = G[st.g], c = cur();
    if (a === "next") { go(st.i + 1); }
    else if (a === "prev") { go(Math.max(0, st.i - 1)); }
    else if (a === "again") { reset(st.g, st.c); }
    else if (a === "nextcard") { reset(st.g, st.c + 1); }
    else if (a === "grade") { reset(b.getAttribute("data-g"), 0); var t = $("#ekStage"); if (t) t.scrollIntoView({ behavior: "smooth" }); }
    else if (a === "ask" || a === "fu") { say(b.getAttribute("data-t"), "ex"); }
    else if (a === "show") { var q = $(".ek-ex__q", stepBox); if (q) { q.hidden = !q.hidden; b.textContent = q.hidden ? "📄 質問文を表示" : "🙈 質問文をかくす"; } }
    else if (a === "silent") {
      stopRec();
      say("First, please read the passage silently for " + (gd.read === 20 ? "twenty" : gd.read) + " seconds.", "ex").then(function (gen) {
        if (gen !== sayGen) return;
        runTimer(stepBox, gd.read, "黙読", "prep", function () {
          say("All right. Now, please read it aloud.", "ex");
          var r = $("[data-act=rec]", stepBox); if (r) r.classList.add("is-pulse");
        });
      });
    }
    else if (a === "prep") {
      stopRec();
      var sec = +b.getAttribute("data-sec");
      runTimer(stepBox, sec, "準備", "prep", function () {
        say(c.s[st.i].k === "speech" ? "Please begin your speech." : "Please begin.", "ex");
        var r = $("[data-act=rec]", stepBox); if (r) r.classList.add("is-pulse");
      });
    }
    else if (a === "rec") { startRec(stepBox, +b.getAttribute("data-sec")); }
    else if (a === "timer") { stopRec(); runTimer(stepBox, +b.getAttribute("data-sec"), "回答", "ans"); }
    else if (a === "stop") { stopRec(); }
    else if (a === "model-read") { say(c.t + ". " + c.p, "me", 0.88); }
  });

  if (!TTS) { var nt = $("#ekNoTts"); if (nt) nt.hidden = false; }
  render(false);

  /* ---------- exam-day phrases: listen through or role-play ---------- */
  var DLG = {
    in: [["ex", null, "（ノックして、ドアを開ける）"], ["me", "May I come in?", "入ってもよろしいですか？"], ["ex", "Yes, please come in.", "はい、どうぞ。"], ["me", "Hello.", "こんにちは。"], ["ex", "Hello. Can I have your card, please?", "こんにちは。（面接）カードをいただけますか？"], ["me", "Here you are.", "どうぞ。"], ["ex", "Thank you. Please have a seat.", "ありがとう。おかけください。"], ["me", "Thank you.", "ありがとうございます。"], ["ex", "May I have your name, please?", "お名前をお願いします。"], ["me", "My name is Hana Sato.", "佐藤花です。"], ["ex", "This is the Grade 2 test. OK?", "2級の試験です。よろしいですか？"], ["me", "Yes.", "はい。"], ["ex", "How are you today?", "今日の調子はどうですか？"], ["me", "I'm a little nervous, but I'm fine. Thank you.", "少し緊張していますが、元気です。"]],
    out: [["ex", "This is the end of the test. Could I have the card back, please?", "これで試験は終わりです。カードを返していただけますか？"], ["me", "Here you are.", "どうぞ。"], ["ex", "Thank you. You may go now.", "ありがとう。退室してけっこうです。"], ["me", "Thank you very much. Goodbye.", "ありがとうございました。さようなら。"], ["ex", "Goodbye.", "さようなら。"]]
  };
  $$(".dlg[data-dlg]").forEach(function (box) {
    var key = box.getAttribute("data-dlg"), lines = DLG[key];
    var list = $(".dlg__list", box);
    list.innerHTML = lines.map(function (l, k) {
      return '<li class="dlg__l dlg__l--' + l[0] + '" data-k="' + k + '"><span class="dlg__who">' + (l[0] === "ex" ? "👔 面接官" : "🙋 あなた") + "</span>" +
        (l[1] ? '<span class="dlg__en" lang="en">' + esc(l[1]) + '</span><button type="button" class="mini" data-line="' + k + '" aria-label="聞く">🔊</button>' : "") +
        '<span class="dlg__ja">' + esc(l[2]) + "</span></li>";
    }).join("");
    var run = 0;
    function play(rp) {
      var my = ++run, k = 0;
      box.classList.toggle("is-rp", !!rp);
      $$(".dlg__l", list).forEach(function (li) { li.classList.remove("is-cur", "is-shown"); });
      (function step() {
        if (my !== run || k >= lines.length) { box.classList.remove("is-rp"); $$(".dlg__l", list).forEach(function (li) { li.classList.remove("is-cur"); }); return; }
        var l = lines[k], li = $('[data-k="' + k + '"]', list); k++;
        $$(".dlg__l", list).forEach(function (x) { x.classList.remove("is-cur"); }); li.classList.add("is-cur");
        if (!l[1]) { setTimeout(step, 1200); return; }
        if (rp && l[0] === "me") {
          setTimeout(function () { if (my !== run) return; li.classList.add("is-shown"); say(l[1], "me").then(function () { setTimeout(step, 500); }); }, 3800);
          return;
        }
        say(l[1], l[0]).then(function () { if (my === run) setTimeout(step, 450); });
      })();
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-line")) { run++; box.classList.remove("is-rp"); var l = lines[+b.getAttribute("data-line")]; say(l[1], l[0]); }
      else if (b.getAttribute("data-play") === "all") { stopAll(); play(false); ga("eiken_dialog", { part: key, mode: "listen" }); }
      else if (b.getAttribute("data-play") === "rp") { stopAll(); play(true); ga("eiken_dialog", { part: key, mode: "roleplay" }); }
      else if (b.getAttribute("data-play") === "stop") { run++; hush(); box.classList.remove("is-rp"); }
    });
    if (!TTS) $$("[data-play],[data-line]", box).forEach(function (b) { b.hidden = true; });
  });

  /* phrase chips anywhere on the page */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-say]"); if (!b || root.contains(b)) return;
    say(b.getAttribute("data-say"), "me", 0.9);
  });
  if (!TTS) $$("[data-say]").forEach(function (b) { b.hidden = true; });
})();
