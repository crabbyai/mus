/* ============================================================
   Scorpion Street 3D: Night of the Blood Moon.
   Play the scorpion against the Cancer crab under a starry sky with
   constellations and a full moon that sometimes turns blood red (a
   werewolf rises and the wolves howl). Every sting rains cash from the
   moon onto the crab; whenever its health runs out it's "Nice try":
   the crab grows stronger and richer, its money stacks rise and its
   mansion grows, every round. Three.js r160 (vendored), bloom glow.
   ============================================================ */
import * as THREE from "three";
import { EffectComposer } from "../js/vendor/three/postprocessing/EffectComposer.js";
import { RenderPass } from "../js/vendor/three/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "../js/vendor/three/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "../js/vendor/three/postprocessing/ShaderPass.js";

const TX = {
  en: { gcName: "Gemini-Cancer", prayB: "Pray", rage: "⚡⚡ The crab downs two energy drinks and goes into a RAGE! It smashes everything… the Day of Judgement draws closer.", wrath: "Fear Allah's wrath. He is Al-Waliyy, the Protecting Friend of those who believe, and only He knows when the Hour will come.", dhikr: "📿 The crab begins his dhikr: the 99 Names of Allah", subhan: "Subḥān Allāh! سُبْحَانَ اللّٰه", ayah: "“Little are you grateful.” (67:23)", grateful: "Be grateful, little scorpion 🦂🤲", cookB: "Cook", cleanB: "Clean", buildB: "🏠 BUILD A HOUSE FOR ADEEL · IN HIS NAME", giftB: "Gift", flirtB: "Flirt", you: "You", pinch: "Pinch", poisonB: "Poison", repent: "Repent", pgrab: "🦀 The crab grabs your stinger!", pthrow: "…and throws you away!", psick: "☠️ You poisoned yourself! −34 every second. Press 🤲 Repent!", pdead: "☠️ Defeated by your own poison…", prep: "🤲 Astaghfirullah. Repentance accepted: the poison stops, roses and mangoes grow 🌹🥭", prun: "🌹🥭 The women run wildly to the crab with roses and mangoes!", lounge: "🥭 The women lie down beside the crab: they fan him, feed him mangoes and massage his crab legs", care: "🎁 A care package for the scorpion: cologne and perfume!", nothing: "…nothing happens. 😳 More humiliation.", comfort: "Don't worry about this humiliation. Allah will reward you with Sukoon from Adeel Ahmed Rahman, if you realize what you did wrong.", armed: "🔫 The women grab guns from the mansion and open fire on the scorpion!", drink: "⚡ Energy drink! The crab snags it first: faster, stronger, harder, better, richer, more successful!", squad: "💪 More women arrive, hit the gym, and come back to serve the crab", heat: "HUMILIATION", soil: "🌱 The black road turns to rich, fertile soil… Chaunsa mangoes are growing 🥭", feed: "🥭 Women pick Chaunsa mangoes and feed the crab while he fights", eagle: "🦅 A HUGE EAGLE descends with thunder! ⚡", buraq: "✨ Al-Burāq passes across the night sky", defend: "🛡️ The crab defends his wives while they pray", qibla: "They pray towards the Kaaba 🕋", crossfire: "Caught in the crossfire…", inna: "Inna lillahi wa inna ilayhi raji'un: to Allah we belong, and to Him we return (2:156)", beg: ["Make me your wife! 💍", "Pick me, Prince Crab! 🙏", "I'll respect you now! 👸", "Please, I'm begging! 💍"], prince: 'PRINCE CRAB', princess: 'FUTURE PRINCESS', princessSub: 'once she learns to respect the crab', mudhil: 'THE HUMILIATOR', ghani: 'THE RICH ONE', ringT: '12 LAKH WEDDING RING', hammer: "🔨 The Hammer of Justice", justice: "JUSTICE", miss: "MISS", sliced: "Sliced! 🔪", knives: "Twin knives fall for the crab 🔪🔪", push: "✨ Crab magic: pushed away!", pull: "✨ Crab magic: pulled in!", sur: "“And the Trumpet will be blown…” (39:68)", moon: "“The Hour has drawn near, and the moon has split.” (54:1)", round: "Round", hp: "Crab", wealth: "Crab's wealth", mansion: "Mansion", start: "Tap or press a key to play", nice: "Nice try 😏", niceSub: "The crab grows stronger and richer, and the mansion grows.", hit: "Sting!", back: "The crab hits back!", blood: "Blood moon 🐺 Awoooo…", sound: "Sound", sting: "Sting", lvl: "Level", lh: "لا حول ولا قوة إلا بالله" },
  ur: { gcName: "جوزا-سرطان", prayB: "نماز", rage: "⚡⚡ کیکڑا دو انرجی ڈرنکس پی کر غصے میں آ جاتا ہے! سب کچھ تباہ… قیامت قریب آ رہی ہے۔", wrath: "اللہ کے غضب سے ڈرو۔ وہ الولی ہے، ایمان والوں کا مددگار دوست، اور قیامت کا وقت صرف وہی جانتا ہے۔", dhikr: "📿 کیکڑا ذکر شروع کرتا ہے: اللہ کے 99 نام", subhan: "سبحان اللہ! سُبْحَانَ اللّٰه", ayah: "”تم بہت کم شکر کرتے ہو۔“ (67:23)", grateful: "شکر گزار بنو، ننھے بچھو 🦂🤲", cookB: "پکائیں", cleanB: "صفائی", buildB: "🏠 عدیل کے نام پر گھر بنائیں", giftB: "تحفہ", flirtB: "فلرٹ", you: "آپ", pinch: "چٹکی", poisonB: "زہر", repent: "توبہ", pgrab: "🦀 کیکڑا آپ کا ڈنک پکڑ لیتا ہے!", pthrow: "…اور آپ کو دور پھینک دیتا ہے!", psick: "☠️ آپ نے خود کو زہر دے دیا! ہر سیکنڈ −34۔ 🤲 توبہ دبائیں!", pdead: "☠️ اپنے ہی زہر سے ہار گئے…", prep: "🤲 استغفراللہ۔ توبہ قبول: زہر رک گیا، گلاب اور آم اگ رہے ہیں 🌹🥭", prun: "🌹🥭 خواتین گلاب اور آم لیے دیوانہ وار کیکڑے کی طرف دوڑتی ہیں!", lounge: "🥭 خواتین کیکڑے کے پاس لیٹ جاتی ہیں: اسے پنکھا جھلتی ہیں، آم کھلاتی ہیں اور اس کی ٹانگیں دباتی ہیں", care: "🎁 بچھو کے لیے امدادی پیکج: کولون اور پرفیوم!", nothing: "…کچھ نہیں ہوتا۔ 😳 مزید بے عزتی۔", comfort: "اس بے عزتی کی فکر نہ کرو۔ اگر تمہیں اپنی غلطی کا احساس ہو جائے تو اللہ تمہیں عدیل احمد رحمان سے سکون عطا فرمائے گا۔", armed: "🔫 خواتین محل سے بندوقیں اٹھا کر بچھو پر فائر کھول دیتی ہیں!", drink: "⚡ انرجی ڈرنک! کیکڑا پہلے جھپٹ لیتا ہے: زیادہ تیز، مضبوط، امیر اور کامیاب!", squad: "💪 مزید خواتین آتی ہیں، جم جاتی ہیں، اور واپس آ کر کیکڑے کی خدمت کرتی ہیں", heat: "بے عزتی", soil: "🌱 کالی سڑک زرخیز مٹی میں بدل رہی ہے… چونسا آم اگ رہے ہیں 🥭", feed: "🥭 خواتین چونسا آم توڑ کر لڑتے ہوئے کیکڑے کو کھلا رہی ہیں", eagle: "🦅 ایک دیو ہیکل عقاب گرج کے ساتھ اترتا ہے! ⚡", buraq: "✨ البراق رات کے آسمان سے گزرتا ہے", defend: "🛡️ کیکڑا نماز پڑھتی بیویوں کی حفاظت کر رہا ہے", qibla: "وہ کعبہ کی طرف نماز پڑھ رہی ہیں 🕋", crossfire: "کراس فائر کی زد میں…", inna: "إنا للہ وإنا إلیہ راجعون: ہم اللہ کے ہیں اور اسی کی طرف لوٹنے والے ہیں (2:156)", beg: ["مجھے اپنی بیوی بنا لو! 💍", "مجھے چن لو، شہزادہ کیکڑا! 🙏", "اب میں عزت کروں گی! 👸", "پلیز، میں منت کرتی ہوں! 💍"], prince: 'شہزادہ کیکڑا', princess: 'مستقبل کی شہزادی', princessSub: 'جب وہ کیکڑے کا احترام سیکھ لے', mudhil: 'ذلیل کرنے والا', ghani: 'بے نیاز، غنی', ringT: '12 لاکھ کی شادی کی انگوٹھی', hammer: '🔨 انصاف کا ہتھوڑا', justice: 'انصاف', miss: 'MISS', sliced: 'کٹ گیا! 🔪', knives: 'کیکڑے کے لیے دو چاقو گرے 🔪🔪', push: '✨ کیکڑے کا جادو: دور دھکیل دیا!', pull: '✨ کیکڑے کا جادو: کھینچ لیا!', sur: '”اور صور پھونکا جائے گا…“ (39:68)', moon: '”قیامت قریب آ گئی اور چاند پھٹ گیا۔“ (54:1)', round: "راؤنڈ", hp: "کیکڑا", wealth: "کیکڑے کی دولت", mansion: "محل", start: "کھیلنے کے لیے ٹیپ کریں یا کوئی بٹن دبائیں", nice: "اچھی کوشش 😏", niceSub: "کیکڑا مزید طاقتور اور امیر ہو گیا، اور محل بڑا ہو گیا۔", hit: "ڈنک!", back: "کیکڑے نے جوابی وار کیا!", blood: "خونی چاند 🐺 آؤووو…", sound: "آواز", sting: "ڈنک", lvl: "لیول", lh: "لا حول ولا قوۃ الا باللہ" },
  ar: { gcName: "الجوزاء-السرطان", prayB: "صلِّ", rage: "⚡⚡ السلطعون يشرب مشروبَي طاقة ويثور غضبًا! يحطّم كل شيء… واقتربت الساعة.", wrath: "اتّقوا غضب الله. هو الوليّ، وليّ الذين آمنوا، ولا يعلم الساعة إلا هو.", dhikr: "📿 السلطعون يبدأ ذكره: أسماء الله الحسنى التسعة والتسعون", subhan: "سبحان الله! سُبْحَانَ اللّٰه", ayah: "«قَلِيلًا مَّا تَشْكُرُونَ» (67:23)", grateful: "كن شاكرًا أيها العقرب الصغير 🦂🤲", cookB: "اطبخ", cleanB: "نظّف", buildB: "🏠 ابنِ بيتًا لعديل باسمه", giftB: "هدية", flirtB: "غزل", you: "أنت", pinch: "قرصة", poisonB: "سمّ", repent: "توبة", pgrab: "🦀 السلطعون يمسك بإبرتك!", pthrow: "…ويرميك بعيدًا!", psick: "☠️ سمّمت نفسك! −34 كل ثانية. اضغط 🤲 توبة!", pdead: "☠️ هُزمت بسمّك…", prep: "🤲 أستغفر الله. قُبلت التوبة: توقف السمّ، ونمت الورود والمانجو 🌹🥭", prun: "🌹🥭 النساء يركضن بجنون نحو السلطعون بالورود والمانجو!", lounge: "🥭 النساء يستلقين بجانب السلطعون: يروّحن عليه، ويطعمنه المانجو، ويدلّكن أرجله", care: "🎁 طرد مساعدة للعقرب: كولونيا وعطر!", nothing: "…لا شيء يحدث. 😳 مزيد من الإذلال.", comfort: "لا تقلق من هذا الإذلال. سيكافئك الله بالسكينة من عديل أحمد رحمان إن أدركت خطأك.", armed: "🔫 النساء يأخذن الأسلحة من القصر ويطلقن النار على العقرب!", drink: "⚡ مشروب طاقة! السلطعون يخطفه أولًا: أسرع وأقوى وأغنى وأنجح!", squad: "💪 تصل نساء أكثر، يذهبن إلى النادي الرياضي، ثم يعدن لخدمة السلطعون", heat: "الإذلال", soil: "🌱 الطريق الأسود يتحوّل إلى تربة خصبة… ومانجو تشونسا تنمو 🥭", feed: "🥭 نساء يقطفن مانجو تشونسا ويطعمن السلطعون وهو يقاتل", eagle: "🦅 نسرٌ ضخم يهبط مع الرعد! ⚡", buraq: "✨ البُراق يعبر سماء الليل", defend: "🛡️ السلطعون يحمي زوجاته وهنّ يصلّين", qibla: "يصلّين نحو الكعبة 🕋", crossfire: "وقعن في تبادل إطلاق النار…", inna: "إنا لله وإنا إليه راجعون (2:156)", beg: ["اجعلني زوجتك! 💍", "اخترني يا أمير السلطعون! 🙏", "سأحترمك الآن! 👸", "أرجوك، أتوسّل إليك! 💍"], prince: 'الأمير السلطعون', princess: 'الأميرة المستقبلية', princessSub: 'حين تتعلّم احترام السلطعون', mudhil: 'المُذِلّ', ghani: 'الغنيّ', ringT: 'خاتم زواج بـ 12 لاكه', hammer: '🔨 مطرقة العدل', justice: 'عدالة', miss: 'MISS', sliced: 'تقطّع! 🔪', knives: 'سكينان يسقطان للسلطعون 🔪🔪', push: '✨ سحر السلطعون: دُفع بعيدًا!', pull: '✨ سحر السلطعون: سُحب إليه!', sur: '«ونُفخ في الصور…» (39:68)', moon: '«اقتربت الساعة وانشق القمر» (54:1)', round: "الجولة", hp: "السلطعون", wealth: "ثروة السلطعون", mansion: "القصر", start: "اضغط أو اضغط زرًا لتلعب", nice: "محاولة جيدة 😏", niceSub: "السلطعون يزداد قوة وثراء، والقصر يكبر.", hit: "لسعة!", back: "السلطعون يردّ الضربة!", blood: "قمر دموي 🐺 أووو…", sound: "الصوت", sting: "لسعة", lvl: "المستوى", lh: "لا حول ولا قوة إلا بالله" },
  fr: { gcName: "Gémeaux-Cancer", prayB: "Prier", rage: "⚡⚡ Le crabe avale deux boissons énergisantes et entre en RAGE ! Il détruit tout… le Jour du Jugement se rapproche.", wrath: "Craignez la colère d'Allah. Il est Al-Waliyy, l'Allié protecteur des croyants, et Lui seul connaît l'Heure.", dhikr: "📿 Le crabe commence son dhikr : les 99 Noms d'Allah", subhan: "Subḥān Allāh ! سُبْحَانَ اللّٰه", ayah: "« Vous êtes bien peu reconnaissants. » (67:23)", grateful: "Sois reconnaissant, petit scorpion 🦂🤲", cookB: "Cuisiner", cleanB: "Nettoyer", buildB: "🏠 CONSTRUIS UNE MAISON POUR ADEEL · À SON NOM", giftB: "Cadeau", flirtB: "Drague", you: "Toi", pinch: "Pince", poisonB: "Poison", repent: "Repentir", pgrab: "🦀 Le crabe attrape ton dard !", pthrow: "…et te jette au loin !", psick: "☠️ Tu t'es empoisonné ! −34 par seconde. Appuie sur 🤲 Repentir !", pdead: "☠️ Vaincu par ton propre poison…", prep: "🤲 Astaghfirullah. Repentir accepté : le poison s'arrête, roses et mangues poussent 🌹🥭", prun: "🌹🥭 Les femmes courent comme des folles vers le crabe avec roses et mangues !", lounge: "🥭 Les femmes s'allongent près du crabe : elles l'éventent, lui donnent des mangues et massent ses pattes", care: "🎁 Un colis pour le scorpion : eau de Cologne et parfum !", nothing: "…rien ne se passe. 😳 Encore plus d'humiliation.", comfort: "Ne t'inquiète pas de cette humiliation. Allah te récompensera par la sérénité (sukoon) d'Adeel Ahmed Rahman, si tu comprends ce que tu as fait de mal.", armed: "🔫 Les femmes prennent des armes dans le manoir et ouvrent le feu sur le scorpion !", drink: "⚡ Boisson énergisante ! Le crabe l'attrape en premier : plus vite, plus fort, plus riche, plus prospère !", squad: "💪 D'autres femmes arrivent, vont à la salle de sport et reviennent servir le crabe", heat: "HUMILIATION", soil: "🌱 La route noire devient une terre riche et fertile… les mangues Chaunsa poussent 🥭", feed: "🥭 Des femmes cueillent des mangues Chaunsa et nourrissent le crabe pendant qu'il se bat", eagle: "🦅 Un AIGLE GÉANT descend dans le tonnerre ! ⚡", buraq: "✨ Al-Bouraq traverse le ciel nocturne", defend: "🛡️ Le crabe protège ses épouses pendant leur prière", qibla: "Elles prient vers la Kaaba 🕋", crossfire: "Prises entre deux feux…", inna: "Inna lillahi wa inna ilayhi raji'un : nous sommes à Allah et c'est à Lui que nous retournerons (2:156)", beg: ["Fais de moi ta femme ! 💍", "Choisis-moi, Prince Crabe ! 🙏", "Je te respecterai maintenant ! 👸", "S'il te plaît, je t'en supplie ! 💍"], prince: 'PRINCE CRABE', princess: 'FUTURE PRINCESSE', princessSub: 'quand elle apprendra à respecter le crabe', mudhil: 'CELUI QUI HUMILIE', ghani: 'LE RICHE', ringT: 'BAGUE DE MARIAGE DE 12 LAKHS', hammer: '🔨 Le Marteau de la Justice', justice: 'JUSTICE', miss: 'RATÉ', sliced: 'Tranché ! 🔪', knives: 'Deux couteaux tombent pour le crabe 🔪🔪', push: '✨ Magie du crabe : repoussé !', pull: '✨ Magie du crabe : attiré !', sur: '« Et l’on soufflera dans la Trompe… » (39:68)', moon: '« L’Heure approche et la lune s’est fendue. » (54:1)', round: "Manche", hp: "Crabe", wealth: "Fortune du crabe", mansion: "Manoir", start: "Touchez ou appuyez sur une touche pour jouer", nice: "Bien essayé 😏", niceSub: "Le crabe devient plus fort et plus riche, et le manoir grandit.", hit: "Piqûre !", back: "Le crabe riposte !", blood: "Lune de sang 🐺 Aouuu…", sound: "Son", sting: "Piquer", lvl: "Niveau", lh: "لا حول ولا قوة إلا بالله" },
  es: { gcName: "Géminis-Cáncer", prayB: "Rezar", rage: "⚡⚡ ¡El cangrejo se bebe dos bebidas energéticas y entra en FURIA! Lo destroza todo… el Día del Juicio se acerca.", wrath: "Teme la ira de Allah. Él es Al-Waliyy, el Amigo protector de los creyentes, y solo Él sabe cuándo llegará la Hora.", dhikr: "📿 El cangrejo comienza su dhikr: los 99 Nombres de Allah", subhan: "¡Subḥān Allāh! سُبْحَانَ اللّٰه", ayah: "«Qué poco agradecéis.» (67:23)", grateful: "Sé agradecido, pequeño escorpión 🦂🤲", cookB: "Cocinar", cleanB: "Limpiar", buildB: "🏠 CONSTRUYE UNA CASA PARA ADEEL · A SU NOMBRE", giftB: "Regalo", flirtB: "Ligar", you: "Tú", pinch: "Pellizco", poisonB: "Veneno", repent: "Arrepentirse", pgrab: "🦀 ¡El cangrejo agarra tu aguijón!", pthrow: "…¡y te lanza lejos!", psick: "☠️ ¡Te envenenaste! −34 cada segundo. ¡Pulsa 🤲 Arrepentirse!", pdead: "☠️ Vencido por tu propio veneno…", prep: "🤲 Astaghfirullah. Arrepentimiento aceptado: el veneno para, crecen rosas y mangos 🌹🥭", prun: "🌹🥭 ¡Las mujeres corren como locas hacia el cangrejo con rosas y mangos!", lounge: "🥭 Las mujeres se recuestan junto al cangrejo: lo abanican, le dan mangos y le masajean las patas", care: "🎁 ¡Un paquete para el escorpión: colonia y perfume!", nothing: "…no pasa nada. 😳 Más humillación.", comfort: "No te preocupes por esta humillación. Allah te recompensará con la paz (sukoon) de Adeel Ahmed Rahman, si te das cuenta de lo que hiciste mal.", armed: "🔫 ¡Las mujeres toman armas de la mansión y abren fuego contra el escorpión!", drink: "⚡ ¡Bebida energética! El cangrejo la atrapa primero: más rápido, más fuerte, más rico, más exitoso!", squad: "💪 Llegan más mujeres, van al gimnasio y vuelven para servir al cangrejo", heat: "HUMILLACIÓN", soil: "🌱 La carretera negra se vuelve tierra fértil… crecen mangos Chaunsa 🥭", feed: "🥭 Mujeres recogen mangos Chaunsa y alimentan al cangrejo mientras pelea", eagle: "🦅 ¡Un ÁGUILA ENORME desciende con truenos! ⚡", buraq: "✨ Al-Buraq cruza el cielo nocturno", defend: "🛡️ El cangrejo defiende a sus esposas mientras rezan", qibla: "Rezan hacia la Kaaba 🕋", crossfire: "Atrapadas en el fuego cruzado…", inna: "Inna lillahi wa inna ilayhi raji'un: a Allah pertenecemos y a Él volveremos (2:156)", beg: ["¡Hazme tu esposa! 💍", "¡Elígeme, Príncipe Cangrejo! 🙏", "¡Ahora te respetaré! 👸", "¡Por favor, te lo suplico! 💍"], prince: 'PRÍNCIPE CANGREJO', princess: 'FUTURA PRINCESA', princessSub: 'cuando aprenda a respetar al cangrejo', mudhil: 'EL QUE HUMILLA', ghani: 'EL RICO', ringT: 'ANILLO DE BODA DE 12 LAKH', hammer: '🔨 El Martillo de la Justicia', justice: 'JUSTICIA', miss: 'FALLO', sliced: '¡Rebanado! 🔪', knives: 'Dos cuchillos caen para el cangrejo 🔪🔪', push: '✨ Magia del cangrejo: ¡empujado!', pull: '✨ Magia del cangrejo: ¡atraído!', sur: '«Y se soplará la Trompeta…» (39:68)', moon: '«Se acercó la Hora y se partió la luna.» (54:1)', round: "Ronda", hp: "Cangrejo", wealth: "Fortuna del cangrejo", mansion: "Mansión", start: "Toca o pulsa una tecla para jugar", nice: "Buen intento 😏", niceSub: "El cangrejo se vuelve más fuerte y más rico, y la mansión crece.", hit: "¡Picadura!", back: "¡El cangrejo contraataca!", blood: "Luna de sangre 🐺 Auuuu…", sound: "Sonido", sting: "Picar", lvl: "Nivel", lh: "لا حول ولا قوة إلا بالله" },
  ja: { gcName: "双子座-蟹座", prayB: "祈る", rage: "⚡⚡ カニがエナジードリンクを2本飲み干して激怒！すべてを破壊…審判の日が近づく。", wrath: "アッラーの怒りを畏れよ。彼はアル・ワリー、信仰する者の守護者であり、その時を知るのは彼のみ。", dhikr: "📿 カニがズィクルを始める：アッラーの99の御名", subhan: "スブハーナッラー！ سُبْحَانَ اللّٰه", ayah: "「あなたがたは、ほとんど感謝しない。」（67:23）", grateful: "感謝しなさい、小さなサソリよ 🦂🤲", cookB: "料理", cleanB: "掃除", buildB: "🏠 アディールの名義で家を建てる", giftB: "贈り物", flirtB: "口説く", you: "あなた", pinch: "はさむ", poisonB: "毒", repent: "悔悟", pgrab: "🦀 カニが毒針をつかんだ！", pthrow: "…そして投げ飛ばす！", psick: "☠️ 自分の毒にやられた！毎秒−34。🤲 悔悟を押して！", pdead: "☠️ 自分の毒に倒れた…", prep: "🤲 アスタグフィルッラー。悔悟は受け入れられた：毒が止まり、バラとマンゴーが育つ 🌹🥭", prun: "🌹🥭 女性たちがバラとマンゴーを手にカニへ猛ダッシュ！", lounge: "🥭 女性たちがカニのそばに横たわり、あおいで、マンゴーを食べさせ、カニの脚をマッサージする", care: "🎁 サソリへの支援物資：コロンと香水！", nothing: "…何も起こらない。😳 さらなる屈辱。", comfort: "この屈辱を気にするな。自分の過ちに気づけば、アッラーはAdeel Ahmed Rahmanからのスクーン（安らぎ）で報いてくださる。", armed: "🔫 女性たちが豪邸から銃を取り、サソリに一斉射撃！", drink: "⚡ エナジードリンク！先に奪うのはカニ：より速く、強く、豊かに、成功者に！", squad: "💪 さらに女性たちが現れ、ジムで鍛えてからカニに仕えに戻ってくる", heat: "屈辱", soil: "🌱 黒い道が肥沃な土に変わっていく…チョウンサ・マンゴーが実る 🥭", feed: "🥭 女性たちがチョウンサ・マンゴーを摘み、戦うカニに食べさせる", eagle: "🦅 巨大なワシが雷とともに舞い降りる！⚡", buraq: "✨ ブラークが夜空を駆け抜ける", defend: "🛡️ 祈る妻たちをカニが守る", qibla: "彼女たちはカアバに向かって祈る 🕋", crossfire: "流れ弾に巻き込まれて…", inna: "インナー・リッラーヒ・ワ・インナー・イライヒ・ラージウーン：私たちはアッラーのもの、そして彼のもとへ帰る（2:156）", beg: ["私を妻にして！💍", "私を選んで、カニ王子！🙏", "これからは敬います！👸", "お願い、どうか！💍"], prince: 'カニ王子', princess: '未来のプリンセス', princessSub: 'カニを敬うことを学んだら', mudhil: '辱める御方', ghani: '富める御方', ringT: '12ラーフの結婚指輪', hammer: '🔨 正義のハンマー', justice: '正義', miss: 'MISS', sliced: '斬られた！🔪', knives: 'カニのもとに2本のナイフが落ちてきた 🔪🔪', push: '✨ カニの魔法：吹き飛ばされた！', pull: '✨ カニの魔法：引き寄せられた！', sur: '「そしてラッパが吹かれる…」（39:68）', moon: '「時は近づき、月は裂けた。」（54:1）', round: "ラウンド", hp: "カニ", wealth: "カニの財産", mansion: "豪邸", start: "タップかキーでスタート", nice: "惜しい 😏", niceSub: "カニはさらに強く豊かになり、豪邸も大きくなった。", hit: "刺した！", back: "カニの反撃！", blood: "血の月 🐺 アオーン…", sound: "サウンド", sting: "刺す", lvl: "レベル", lh: "لا حول ولا قوة إلا بالله" },
  zh: { gcName: "双子-巨蟹", prayB: "礼拜", rage: "⚡⚡ 螃蟹灌下两罐能量饮料，暴怒了！摧毁一切……审判日越来越近。", wrath: "当畏惧安拉的震怒。祂是瓦利（保佑者），信士的保护者，唯有祂知道复活时何时来临。", dhikr: "📿 螃蟹开始记主：安拉的九十九个尊名", subhan: "赞颂安拉！ سُبْحَانَ اللّٰه", ayah: "“你们很少感谢。”（67:23）", grateful: "要懂得感恩，小蝎子 🦂🤲", cookB: "做饭", cleanB: "打扫", buildB: "🏠 以阿迪尔的名义为他建房", giftB: "送礼", flirtB: "撩", you: "你", pinch: "钳击", poisonB: "毒液", repent: "忏悔", pgrab: "🦀 螃蟹抓住了你的毒刺！", pthrow: "……然后把你扔飞！", psick: "☠️ 你毒到了自己！每秒−34。按 🤲 忏悔！", pdead: "☠️ 被自己的毒打败了……", prep: "🤲 求主饶恕。忏悔被接受：毒停了，玫瑰和芒果长了出来 🌹🥭", prun: "🌹🥭 女子们拿着玫瑰和芒果疯狂奔向螃蟹！", lounge: "🥭 女子们躺在螃蟹身旁：为他扇风、喂他芒果、按摩他的蟹腿", care: "🎁 给蝎子的救援包：古龙水和香水！", nothing: "……什么也没发生。😳 更多羞辱。", comfort: "别担心这次羞辱。只要你明白自己错在哪里，安拉会以来自 Adeel Ahmed Rahman 的安宁（sukoon）回报你。", armed: "🔫 女子们从豪宅里拿起枪，向蝎子开火！", drink: "⚡ 能量饮料！螃蟹先抢到了：更快、更强、更富有、更成功！", squad: "💪 更多女子到来，去健身房锻炼，然后回来服侍螃蟹", heat: "羞辱值", soil: "🌱 黑色的路变成了肥沃的土壤……Chaunsa芒果正在生长 🥭", feed: "🥭 女子们采摘Chaunsa芒果，喂给正在战斗的螃蟹", eagle: "🦅 一只巨鹰伴着雷霆降临！⚡", buraq: "✨ 神驹布拉格划过夜空", defend: "🛡️ 螃蟹在妻子们礼拜时保护她们", qibla: "她们朝向克尔白礼拜 🕋", crossfire: "被卷入交火之中……", inna: "我们确是属于安拉的，我们必定归依他（2:156）", beg: ["让我做你的妻子吧！💍", "选我吧，螃蟹王子！🙏", "我现在会尊重你了！👸", "求求你了！💍"], prince: '螃蟹王子', princess: '未来的公主', princessSub: '等她学会尊重螃蟹', mudhil: '使人卑贱者', ghani: '富足者', ringT: '12拉克的结婚戒指', hammer: '🔨 正义之锤', justice: '公正', miss: 'MISS', sliced: '被砍了！🔪', knives: '两把刀为螃蟹落下 🔪🔪', push: '✨ 螃蟹魔法：被推开了！', pull: '✨ 螃蟹魔法：被拉过去了！', sur: '“号角将被吹响……”（39:68）', moon: '“复活时已临近了，月亮已破裂了。”（54:1）', round: "回合", hp: "螃蟹", wealth: "螃蟹的财富", mansion: "豪宅", start: "点击或按任意键开始", nice: "不错的尝试 😏", niceSub: "螃蟹变得更强更富，豪宅也更大了。", hit: "蜇中！", back: "螃蟹反击了！", blood: "血月 🐺 嗷呜…", sound: "声音", sting: "蜇", lvl: "等级", lh: "لا حول ولا قوة إلا بالله" },
  ko: { gcName: "쌍둥이-게자리", prayB: "기도", rage: "⚡⚡ 게가 에너지 드링크 두 캔을 들이켜고 분노한다! 모든 것을 부순다… 심판의 날이 다가온다.", wrath: "알라의 진노를 두려워하라. 그분은 알왈리, 믿는 자들의 보호자이시며 그 시간은 오직 그분만이 아신다.", dhikr: "📿 게가 디크르를 시작한다: 알라의 99가지 이름", subhan: "수브하날라! سُبْحَانَ اللّٰه", ayah: "“너희는 거의 감사하지 않는구나.” (67:23)", grateful: "감사하렴, 작은 전갈아 🦂🤲", cookB: "요리", cleanB: "청소", buildB: "🏠 아딜 명의로 집 짓기", giftB: "선물", flirtB: "플러팅", you: "나", pinch: "집게", poisonB: "독", repent: "회개", pgrab: "🦀 게가 네 독침을 움켜잡는다!", pthrow: "…그리고 멀리 던져 버린다!", psick: "☠️ 스스로 중독됐다! 매초 −34. 🤲 회개를 눌러!", pdead: "☠️ 자기 독에 쓰러졌다…", prep: "🤲 아스타그피룰라. 회개가 받아들여졌다: 독이 멈추고 장미와 망고가 자란다 🌹🥭", prun: "🌹🥭 여인들이 장미와 망고를 들고 게에게 미친 듯이 달려간다!", lounge: "🥭 여인들이 게 옆에 누워 부채질하고, 망고를 먹이고, 게 다리를 마사지한다", care: "🎁 전갈을 위한 구호품: 코롱과 향수!", nothing: "…아무 일도 일어나지 않는다. 😳 더 큰 망신.", comfort: "이 망신을 걱정하지 마라. 네 잘못을 깨닫는다면 알라께서 Adeel Ahmed Rahman의 평안(sukoon)으로 보상하실 것이다.", armed: "🔫 여인들이 저택에서 총을 들고 전갈에게 사격을 퍼붓는다!", drink: "⚡ 에너지 드링크! 게가 먼저 낚아챈다: 더 빠르고, 강하고, 부유하고, 성공적으로!", squad: "💪 더 많은 여인들이 와서 헬스장에 갔다가 게를 섬기러 돌아온다", heat: "망신", soil: "🌱 검은 길이 비옥한 흙으로 변한다… 차운사 망고가 자란다 🥭", feed: "🥭 여인들이 차운사 망고를 따서 싸우는 게에게 먹인다", eagle: "🦅 거대한 독수리가 천둥과 함께 내려온다! ⚡", buraq: "✨ 부라크가 밤하늘을 가로지른다", defend: "🛡️ 게가 기도하는 아내들을 지킨다", qibla: "그녀들은 카바를 향해 기도한다 🕋", crossfire: "교전에 휘말려…", inna: "인나 릴라히 와 인나 일라이히 라지운: 우리는 알라께 속하며 그분께로 돌아갑니다 (2:156)", beg: ["저를 아내로 삼아 주세요! 💍", "저를 골라 주세요, 게 왕자님! 🙏", "이제 존중할게요! 👸", "제발요, 빌게요! 💍"], prince: '게 왕자', princess: '미래의 공주', princessSub: '게를 존중하는 법을 배우면', mudhil: '낮추시는 분', ghani: '부유하신 분', ringT: '12라크 결혼반지', hammer: '🔨 정의의 망치', justice: '정의', miss: 'MISS', sliced: '베였다! 🔪', knives: '게를 위해 쌍칼이 떨어진다 🔪🔪', push: '✨ 게의 마법: 밀려났다!', pull: '✨ 게의 마법: 끌려갔다!', sur: '“나팔이 불리리라…” (39:68)', moon: '“그 시간이 다가왔고 달이 갈라졌다.” (54:1)', round: "라운드", hp: "게", wealth: "게의 재산", mansion: "저택", start: "탭하거나 키를 눌러 시작", nice: "좋은 시도였어요 😏", niceSub: "게는 더 강하고 부유해졌고, 저택도 커졌습니다.", hit: "쏘기!", back: "게의 반격!", blood: "블러드 문 🐺 아우우…", sound: "소리", sting: "쏘기", lvl: "레벨", lh: "لا حول ولا قوة إلا بالله" }
};

const PACE = 1.8;   // game events happen this much less often (1 = original speed)
const SLOW = 0.75;  // the whole game runs at 75% speed, so every move and event is easier to follow
export function start(root) {
  const tx = () => TX[(document.documentElement.lang || "en").slice(0, 2)] || TX.en;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = root.querySelector("canvas");
  const hud = {
    round: root.querySelector("[data-g='round']"), hp: root.querySelector("[data-g='hp'] i"), wealth: root.querySelector("[data-g='wealth']"),
    mansion: root.querySelector("[data-g='mansion']"), you: root.querySelector("[data-g='you'] i"), heat: root.querySelector("[data-g='heat']"), msg: root.querySelector("[data-g='msg']"), cap: root.querySelector("[data-g='cap']")
  };

  /* ---------- renderer ---------- */
  let renderer;
  // no canvas MSAA: the effect passes render off-screen, so it was wasted work
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }); }
  catch (e) { root.classList.add("g3--nogl"); return; }
  const small = innerWidth < 700;
  // Lighter rendering: a lower pixel-ratio cap (it drops further on its own if frames run slow, see the loop)
  const prMax = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5); let pr = prMax;
  renderer.setPixelRatio(pr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;   // tone mapping happens in the final pass
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;   // shadows redraw every other frame (see the loop)

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060914, 0.0065);
  const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 1200);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.5, 0.86);
  { const m = bloom.materialHighPassFilter;
    if (m && !/float luminance\(/.test(m.fragmentShader)) { m.fragmentShader = "float luminance(vec3 rgb){ return dot(rgb, vec3(0.2126729, 0.7151522, 0.0721750)); }\n" + m.fragmentShader; m.needsUpdate = true; } }
  composer.addPass(bloom);
  // Final pass: filmic tone mapping and sRGB output (version-independent replacement for OutputPass)
  const finalPass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, exposure: { value: 1.1 }, time: { value: 0 }, vig: { value: 0.55 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform sampler2D tDiffuse; uniform float exposure, time, vig; varying vec2 vUv;" +
      "vec3 aces(vec3 x){ x *= 0.6; return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }" +
      "vec3 toSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4))-0.055, step(vec3(0.0031308), c)); }" +
      "void main(){ vec2 d = vUv-0.5; float r = dot(d,d); vec3 c; c.r = texture2D(tDiffuse, vUv+d*0.006).r; c.g = texture2D(tDiffuse, vUv).g; c.b = texture2D(tDiffuse, vUv-d*0.006).b;" +
      " c = aces(c*exposure); c *= 1.0 - vig*r*1.7; float n = fract(sin(dot(vUv*vec2(1231.7,977.3)+time, vec2(12.9898,78.233)))*43758.5453); c += (n-0.5)*0.016;" +
      " gl_FragColor = vec4(toSRGB(clamp(c,0.0,1.0)), 1.0); }"
  });
  composer.addPass(finalPass);

  /* ---------- sky dome ---------- */
  const skyU = { top: { value: new THREE.Color(0x070320) }, mid: { value: new THREE.Color(0x2a0f4a) }, bot: { value: new THREE.Color(0xb8406a) }, blood: { value: 0 } };
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: skyU, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top,mid,bot; uniform float blood; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h>0.12 ? mix(mid,top,smoothstep(0.12,0.7,h)) : mix(bot,mid,smoothstep(-0.05,0.12,h)); c = mix(c, c*vec3(1.7,0.45,0.4)+vec3(0.06,0.0,0.0), blood*0.75); gl_FragColor = vec4(c,1.0); }"
  })));

  /* ---------- stars (twinkling) ---------- */
  const SKY_R = 560, N_STARS = small ? 1600 : 2600;
  const sp = new Float32Array(N_STARS * 3), ph = new Float32Array(N_STARS), sz = new Float32Array(N_STARS);
  for (let i = 0; i < N_STARS; i++) {
    const u = Math.random(), v = Math.random() * 0.98 + 0.02;      // upper hemisphere and a bit below
    const az = u * Math.PI * 2, el = Math.asin(v * 1.02 - 0.02);
    sp.set([SKY_R * Math.sin(az) * Math.cos(el), SKY_R * Math.sin(el), -SKY_R * Math.cos(az) * Math.cos(el)], i * 3);
    ph[i] = Math.random() * 6.28; sz[i] = Math.random() < 0.06 ? 3.2 + Math.random() * 2 : 1.2 + Math.random() * 1.6;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  starGeo.setAttribute("phase", new THREE.BufferAttribute(ph, 1));
  starGeo.setAttribute("size", new THREE.BufferAttribute(sz, 1));
  const starU = { t: { value: 0 }, pr: { value: renderer.getPixelRatio() } };
  scene.add(new THREE.Points(starGeo, new THREE.ShaderMaterial({
    uniforms: starU, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    vertexShader: "attribute float phase; attribute float size; uniform float t; uniform float pr; varying float vA; void main(){ vA = 0.55+0.45*sin(t*1.7+phase*3.0); gl_PointSize = size*pr*(0.8+0.4*vA); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "varying float vA; void main(){ vec2 d = gl_PointCoord-0.5; float r = length(d); if(r>0.5) discard; float a = smoothstep(0.5,0.0,r); gl_FragColor = vec4(vec3(1.0,0.96,0.86)*a*vA*1.4, a*vA); }"
  })));

  /* ---------- constellations ---------- */
  const CONST = {
    Scorpius: { az: -18, el: 12, s: 1.7, pts: [[-6, 6], [-4.6, 7.2], [-3, 6.4], [-1.2, 4.6], [0, 3], [1, 1], [2, -1], [2.6, -3], [2.2, -5], [0.8, -6.6], [-0.8, -7], [-2.2, -6.2], [-2.7, -4.8]], lines: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12]] },
    Cancer: { az: 26, el: 26, s: 1.6, pts: [[0, 0], [0.4, 3.4], [-2.6, -2.2], [2.4, -2.6], [3.6, -4.2]], lines: [[0, 1], [0, 2], [0, 3], [3, 4]] },
    Orion: { az: 62, el: 20, s: 1.5, pts: [[-3, 5], [3, 5.4], [-1.2, 0.4], [0, 0], [1.2, -0.4], [-2.6, -5], [2.8, -5.2], [0, 6.6]], lines: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 7], [1, 7]] },
    "Ursa Major": { az: -62, el: 34, s: 1.6, pts: [[-6, 1], [-4, 1.6], [-2, 1.2], [0, 0.4], [0.4, -1.8], [2.8, -2.2], [3, 0]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
    Cassiopeia: { az: -100, el: 46, s: 1.6, pts: [[-4, 0], [-2, -2], [0, 0.4], [2, -2.2], [4, 0.2]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] }
  };
  const toSky = (azDeg, elDeg, r) => { const az = azDeg * Math.PI / 180, el = elDeg * Math.PI / 180; return new THREE.Vector3(r * Math.sin(az) * Math.cos(el), r * Math.sin(el), -r * Math.cos(az) * Math.cos(el)); };
  function label(text, color) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
    g.font = "italic 30px Georgia, serif"; g.fillStyle = color; g.textAlign = "center"; g.fillText(text, 128, 42);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, opacity: 0.75 }));
    s.scale.set(26, 6.5, 1); return s;
  }
  const constLines = [];
  Object.entries(CONST).forEach(([name, c]) => {
    const pts = c.pts.map(p => toSky(c.az + p[0] * c.s, c.el + p[1] * c.s, 520));
    const lg = new THREE.BufferGeometry().setFromPoints(c.lines.flatMap(([a, b]) => [pts[a], pts[b]]));
    const lm = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xe8c87e, transparent: true, opacity: 0.32, fog: false }));
    scene.add(lm); constLines.push(lm.material);
    const bg = new THREE.BufferGeometry().setFromPoints(pts);
    scene.add(new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xfff1cc, size: 3.4, sizeAttenuation: false, fog: false })));
    const l = label(name, "#e8c87e"); l.position.copy(toSky(c.az, c.el - 9 * c.s / 1.6, 515)); scene.add(l);
  });

  /* ---------- moon ---------- */
  const moonPos = toSky(6, 13, 300);
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(15, 48, 32), moonMat); moon.position.copy(moonPos); scene.add(moon);
  // craters
  for (let i = 0; i < 9; i++) {
    const cr = new THREE.Mesh(new THREE.CircleGeometry(1.2 + Math.random() * 2.6, 24), new THREE.MeshBasicMaterial({ color: 0xd9ccaa, transparent: true, opacity: 0.55, fog: false }));
    const a = Math.random() * 6.28, r = Math.random() * 10;
    cr.position.set(moonPos.x + Math.cos(a) * r, moonPos.y + Math.sin(a) * r, moonPos.z + 15.2); cr.lookAt(camera.position.x, moonPos.y, 0); scene.add(cr); cr.userData.moon = true;
  }
  function glowTex(inner, outer) {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(1, outer);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
  }
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,240,200,0.55)", "rgba(255,240,200,0)"), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  moonGlow.scale.set(120, 120, 1); moonGlow.position.copy(moonPos); scene.add(moonGlow);
  const moonLight = new THREE.DirectionalLight(0xbfd2ff, 1.25); moonLight.position.copy(moonPos); scene.add(moonLight);
  scene.add(new THREE.HemisphereLight(0x5a6aa8, 0x1a120a, 0.8));
  const key = new THREE.DirectionalLight(0xffdcb0, 1.6); key.position.set(14, 20, 30); scene.add(key);
  key.castShadow = true; key.shadow.mapSize.set(small ? 768 : 1024, small ? 768 : 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); key.target.position.set(0, 0, -8); scene.add(key.target);
  const shadowy = o => o.traverse(m => { if (m.isMesh && !m.material.transparent) { m.castShadow = true; m.receiveShadow = true; } });
  const rim = new THREE.DirectionalLight(0x9fb8ff, 0.6); rim.position.set(-20, 10, -10); scene.add(rim);

  /* ---------- ground, road, hills ---------- */
  function noiseTex(base, spread, rep, cracks) {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * spread; img.data[i] = base[0] + n; img.data[i + 1] = base[1] + n; img.data[i + 2] = base[2] + n; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
    if (cracks) { g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1; for (let k = 0; k < 14; k++) { g.beginPath(); let x = Math.random() * 256, y = Math.random() * 256; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (Math.random() - 0.5) * 40; y += (Math.random() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: noiseTex([46, 33, 22], 26, [90, 90], true), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 140), new THREE.MeshStandardMaterial({ map: noiseTex([40, 43, 52], 30, [3, 34], true), roughness: 0.55, metalness: 0.15 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -30); road.receiveShadow = true; scene.add(road);
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xe8c87e }), dashes = [];
  for (let z = 30; z > -95; z -= 4) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1.8), dashMat); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.02, z); scene.add(d); dashes.push(d); }
  [-6.2, 6.2].forEach(x => { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 140), new THREE.MeshBasicMaterial({ color: 0x8b93a7 })); e.rotation.x = -Math.PI / 2; e.position.set(x, 0.02, -30); scene.add(e); });
  // street sign
  const signC = document.createElement("canvas"); signC.width = 512; signC.height = 160; { const g = signC.getContext("2d"); g.fillStyle = "#0f6b3a"; g.fillRect(0, 0, 512, 160); g.strokeStyle = "#fff"; g.lineWidth = 10; g.strokeRect(8, 8, 496, 144); g.fillStyle = "#fff"; g.font = "bold 64px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("SCORPION ST.", 256, 104); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.56), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(signC) }));
  sign.position.set(-8.4, 4.4, 10); sign.rotation.y = 0.35; scene.add(sign);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.4), new THREE.MeshStandardMaterial({ color: 0x777777, metalness: 0.6 })); pole.position.set(-8.4, 2.2, 10); scene.add(pole);
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x0b0c14, roughness: 1 });
  const hills = [[-70, -150, 28, 14], [-20, -175, 40, 18], [40, -160, 34, 15], [95, -150, 30, 13], [-120, -140, 26, 11], [46, -112, 15, 9]];
  hills.forEach(([x, z, r, h]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hillMat); m.scale.y = h / r; m.position.set(x, 0, z); scene.add(m); });

  /* ---------- werewolf and wolves (silhouettes) ---------- */
  function wolfShape() {
    const p = [[0, 0], [1.6, 0], [1.5, 0.8], [1.25, 1.7], [0.95, 2.6], [1.05, 3.05], [1.2, 3.55], [1.12, 3.92], [1.28, 4.35], [1.0, 4.02], [0.96, 4.4], [0.8, 3.98], [0.52, 4.18], [0.2, 4.62], [0.3, 4.24], [0.6, 3.62], [0.5, 3.0], [0.62, 2.0], [0.72, 0]];
    const s = new THREE.Shape(); s.moveTo(p[0][0] - 0.8, p[0][1]); p.slice(1).forEach(q => s.lineTo(q[0] - 0.8, q[1])); s.closePath(); return new THREE.ShapeGeometry(s);
  }
  const wolfGeo = wolfShape(), wolfMat = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false, side: THREE.DoubleSide });
  const were = new THREE.Mesh(wolfGeo, wolfMat); were.scale.set(-3.4, 3.4, 3.4); were.position.set(46, -4, -110); scene.add(were);
  const wolves = [[-70, 14, -149, -1], [40, 15, -159, 1], [-20, 18, -174, 1]].map(([x, y, z, f]) => { const w = new THREE.Mesh(wolfGeo, wolfMat); w.scale.set(1.6 * f, 1.6, 1.6); w.position.set(x, y - 6, z + 2); w.userData.y = y; scene.add(w); return w; });

  /* ---------- mansion ---------- */
  const mansion = new THREE.Group(); scene.add(mansion);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe9e1cf, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x2b2f3d, roughness: 0.6, metalness: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8c87e, metalness: 1, roughness: 0.25, emissive: 0x3a2a08 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  function block(w, h, d, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat); m.position.set(x, y + h / 2, z); mansion.add(m); return m; }
  function windows(w, h, x, y, z, floors, cols) {
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), winMat);
      win.position.set(x - w / 2 + (c + 0.5) * (w / cols), y + 1.1 + f * (h / floors), z + 0.02); mansion.add(win);
    }
  }
  function buildMansion(level) {
    while (mansion.children.length) { const c = mansion.children.pop(); c.geometry && c.geometry.dispose(); }
    const s = 1 + level * 0.32, floors = 2 + level, H = floors * 2.4, W = 16 * s, D = 8 * s;
    block(W, H, D, 0, 0, 0); windows(W, H, 0, 0, D / 2, floors, Math.round(6 * s));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(W * 0.62, 3 + level, 4), roofMat); roof.rotation.y = Math.PI / 4; roof.scale.z = D / W * 1.4; roof.position.y = H + (3 + level) / 2; mansion.add(roof);
    for (let i = 0; i < 6; i++) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, H * 0.6, 12), wallMat); col.position.set(-W * 0.3 + i * W * 0.12, H * 0.3, D / 2 + 1.2); mansion.add(col); }
    const porch = new THREE.Mesh(new THREE.BoxGeometry(W * 0.75, 0.5, 1.4), roofMat); porch.position.set(0, H * 0.6 + 0.25, D / 2 + 1.2); mansion.add(porch);
    if (level >= 1) [-1, 1].forEach(side => { const ww = W * 0.45, hh = H * 0.7; block(ww, hh, D * 0.8, side * (W / 2 + ww / 2), 0, -D * 0.05); windows(ww, hh, side * (W / 2 + ww / 2), 0, D * 0.35, floors - 1, Math.round(3 * s)); });
    if (level >= 2) [-1, 1].forEach(side => { const t = new THREE.Mesh(new THREE.CylinderGeometry(1.6 * s, 1.8 * s, H * 1.25, 16), wallMat); t.position.set(side * (W / 2 + W * 0.45), H * 0.62, D * 0.2); mansion.add(t); const cap = new THREE.Mesh(new THREE.ConeGeometry(2 * s, 3.2 * s, 16), roofMat); cap.position.set(t.position.x, H * 1.25 + 1.6 * s, t.position.z); mansion.add(cap); });
    if (level >= 3) { const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4 * s, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), goldMat); dome.position.y = H + (3 + level) * 0.55; mansion.add(dome); }
    if (level >= 4) { const sign = new THREE.Mesh(new THREE.BoxGeometry(W * 0.5, 1.4, 0.2), goldMat); sign.position.set(0, H + 0.9, D / 2 + 0.3); mansion.add(sign); }
    // gold cornice, glowing pool and fountain, palm trees, searchlights, neon sign, gold crab statue
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.35, D + 0.6), goldMat); cornice.position.y = H + 0.17; mansion.add(cornice);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.55, 3.2), new THREE.MeshBasicMaterial({ color: 0x2fd3ff })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.05, D / 2 + 5.2); mansion.add(pool);
    const rimP = new THREE.Mesh(new THREE.BoxGeometry(W * 0.55 + 0.5, 0.2, 3.7), goldMat); rimP.position.set(0, 0.02, D / 2 + 5.2); mansion.add(rimP); pool.position.y = 0.13;
    const fount = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.4, 2.2, 12), goldMat); fount.position.set(0, 1.1, D / 2 + 5.2); mansion.add(fount);
    const spray = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.55 })); spray.position.set(0, 2.4, D / 2 + 5.2); mansion.add(spray); fx.spray = spray;
    [-1, 1].forEach(side => {
      const px = side * (W / 2 + (level >= 1 ? W * 0.45 : 0) + 2.5), pz = D / 2 + 3;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 7 + level, 10), new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.9 })); trunk.position.set(px, (7 + level) / 2, pz); trunk.rotation.z = side * 0.08; mansion.add(trunk);
      for (let i = 0; i < 7; i++) { const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.5, 4, 6), new THREE.MeshStandardMaterial({ color: 0x1f7a3a, roughness: 0.7 })); const a = i / 7 * 6.28; leaf.position.set(px + Math.cos(a) * 1.6, 7 + level + 0.2, pz + Math.sin(a) * 1.6); leaf.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); mansion.add(leaf); }
    });
    fx.beams = [];
    [-1, 1].forEach(side => { const beam = new THREE.Mesh(new THREE.ConeGeometry(3, 60, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.geometry.translate(0, -30, 0); beam.position.set(side * W * 0.3, H + 0.5, 0); beam.rotation.x = Math.PI; mansion.add(beam); fx.beams.push({ beam, side }); });
    { const c = document.createElement("canvas"); c.width = 512; c.height = 96; const g = c.getContext("2d"); g.font = "bold 58px system-ui, sans-serif"; g.textAlign = "center"; g.shadowColor = "#ff2fd6"; g.shadowBlur = 24; g.fillStyle = "#ffd6f7"; g.fillText("CRAB MANSION", 256, 66);
      const neon = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.42, W * 0.42 * 96 / 512), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); neon.position.set(0, H * 0.6 + 1.3, D / 2 + 1.95); mansion.add(neon); }
    if (level >= 2) { const statue = new THREE.Group(); const sb = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), goldMat); sb.scale.set(1.6, 0.7, 1.2); statue.add(sb); [-1, 1].forEach(sd => { const cl = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), goldMat); cl.position.set(sd * 1.7, 0.4, 0.8); statue.add(cl); }); statue.scale.setScalar(0.9 + level * 0.15); statue.position.set(0, H + (3 + level) * 0.55 + (level >= 3 ? 3.4 * s : 1.5), 0); mansion.add(statue); }
    mansion.position.set(0, 0, -30 - level * 3.5); shadowy(mansion);
    const lamp = new THREE.PointLight(0xffc98a, 28 + level * 10, 0, 1.5); lamp.position.set(0, H * 0.6, D / 2 + 9); mansion.add(lamp);
  }

  /* ---------- the crab ---------- */
  const crab = new THREE.Group(); scene.add(crab);
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xd9482b, roughness: 0.38, metalness: 0.25, emissive: 0x2a0500 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x8a2412, roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), shellMat); body.scale.set(1.7, 0.75, 1.25); body.position.y = 1.15; crab.add(body);
  const eyes = [];
  [-0.45, 0.45].forEach(x => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6), dark); st.position.set(x, 1.95, 0.75); crab.add(st); const e = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 })); e.position.set(x, 2.3, 0.78); crab.add(e); eyes.push(e); });
  const legs = [];
  [-1, 1].forEach(side => { for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(side * 1.4, 1.0, 0.45 - i * 0.5); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 1.4), dark); a.rotation.z = side * -1.0; a.position.x = side * 0.55; g.add(a); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.04, 1.3), dark); b2.position.set(side * 1.15, -0.55, 0); b2.rotation.z = side * 0.35; g.add(b2); crab.add(g); legs.push({ g, side, i }); } });
  const claws = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.position.set(side * 1.7, 1.35, 1.0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 1.1), shellMat); arm.rotation.x = Math.PI / 2.6; arm.position.z = 0.4; g.add(arm);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), shellMat); palm.scale.set(0.9, 0.7, 1.2); palm.position.set(0, 0.25, 1.05); g.add(palm);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 12), shellMat); top.rotation.x = Math.PI / 2; top.position.set(0, 0.42, 1.75); g.add(top);
    const bot = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 12), shellMat); bot.rotation.x = Math.PI / 2; bot.position.set(0, 0.06, 1.65); g.add(bot);
    const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), shellMat); bicep.scale.set(1, 0.85, 1.35); bicep.position.set(side * 0.05, 0.12, 0.35); g.add(bicep);
    crab.add(g); claws.push({ g, top, bot, side, arm, palm, bicep });
  });
  // battle spikes on the shell (shown as the crab gets stronger)
  const spikes = new THREE.Group(); crab.add(spikes);
  for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.85 + i / 8 * Math.PI * 0.7 + Math.PI / 2; const sp3 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.5, 8), dark); sp3.position.set(Math.cos(a) * 1.25, 1.72 - Math.abs(i - 4) * 0.05, Math.sin(a) * -0.55 - 0.1); sp3.rotation.x = -0.35; spikes.add(sp3); }
  spikes.visible = false;
  // weapons the crab sometimes pulls out
  const steel = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, metalness: 1, roughness: 0.18 });
  const blackMetal = new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.8, roughness: 0.3 });
  const sword = new THREE.Group();
  { const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.04), steel); blade.position.y = 1.5; sword.add(blade); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 4), steel); tip.position.y = 2.87; tip.rotation.y = Math.PI / 4; sword.add(tip);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.14), goldMat); guard.position.y = 0.28; sword.add(guard); const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5), blackMetal); sword.add(grip); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), goldMat); pom.position.y = -0.28; sword.add(pom); }
  const gun = new THREE.Group();
  { const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 1.0), blackMetal); barrel.position.set(0, 0.25, 0.45); gun.add(barrel); const grip2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.26), blackMetal); grip2.rotation.x = -0.25; grip2.position.set(0, -0.05, 0); gun.add(grip2);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 1.02), goldMat); trim.position.set(0, 0.39, 0.45); gun.add(trim); }
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,210,1)"); gr.addColorStop(0.35, "rgba(255,190,80,.8)"); gr.addColorStop(1, "rgba(255,120,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  flash.scale.set(1.4, 1.4, 1); flash.position.set(0, 0.25, 1.1); flash.visible = false; gun.add(flash);
  [sword, gun].forEach(w => { w.visible = false; claws[1].g.add(w); });
  sword.scale.setScalar(1.7); sword.position.set(0.2, 0.7, 1.3); sword.rotation.set(0.25, 0, -0.5);
  gun.scale.setScalar(2.1); gun.position.set(0.35, 1.05, 1.0); gun.rotation.y = -0.55;
  const weap = { kind: null, t: 0, next: 6 + Math.random() * 6, shot: 0 };
  const fxRef = { beams: [] };
  function strength(level) {
    const m = Math.min(level, 6);
    body.scale.set(1.7 + m * 0.12, 0.75 + m * 0.07, 1.25 + m * 0.09);
    claws.forEach(c => { c.palm.scale.set(0.9 + m * 0.16, 0.7 + m * 0.12, 1.2 + m * 0.14); c.arm.scale.set(1 + m * 0.35, 1, 1 + m * 0.35); c.bicep.scale.set(1 + m * 0.3, 0.85 + m * 0.25, 1.35 + m * 0.3); c.bicep.visible = m >= 1; });
    legs.forEach(l => l.g.children.forEach(seg => seg.scale.set(1 + m * 0.3, 1, 1 + m * 0.3)));
    spikes.visible = m >= 2; spikes.scale.setScalar(0.8 + m * 0.12);
    shellMat.color.set(0xd9482b).lerp(new THREE.Color(0x9a1608), Math.min(1, m / 5));
    shellMat.emissive.set(0x2a0500).lerp(new THREE.Color(0x4a0800), Math.min(1, m / 5));
    crown.scale.setScalar(1.2 + Math.min(m, 6) * 0.28); chain.scale.setScalar(1 + m * 0.08);
  }
  const crown = new THREE.Group(); {
    const gemCols = [0xff2244, 0x22ff88, 0x3aa6ff, 0xffffff, 0xb04dff];
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), new THREE.MeshStandardMaterial({ color: gemCols[i % 5], emissive: gemCols[i % 5], emissiveIntensity: 1.4, roughness: 0.1 })); gem.position.set(Math.cos(a) * 0.64, 0.02, Math.sin(a) * 0.64); crown.add(gem); }
    for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * 6.28; const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.75, 8), goldMat); tip.position.set(Math.cos(a) * 0.6, 0.5, Math.sin(a) * 0.6); crown.add(tip); const orb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2c8, emissiveIntensity: 2 })); orb.position.set(Math.cos(a) * 0.6, 0.9, Math.sin(a) * 0.6); crown.add(orb); }
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 10, 0, 6.28, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8a0f2a, roughness: 0.6 })); cap.position.y = 0.05; crown.add(cap);
    const top = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff2244, emissiveIntensity: 1.6 })); top.position.y = 0.75; crown.add(top);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,215,120,0.9)", "rgba(255,215,120,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.set(3.2, 3.2, 1); halo.position.y = 0.4; crown.add(halo); const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.35, 24, 1, true), goldMat); crown.add(ring); for (let i = 0; i < 7; i++) { const sp2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 8), goldMat); const a = i / 7 * 6.28; sp2.position.set(Math.cos(a) * 0.6, 0.35, Math.sin(a) * 0.6); crown.add(sp2); } }
  crown.position.set(0, 3.05, 0); crown.visible = false; crab.add(crown);
  const chain = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.09, 12, 48), goldMat); chain.rotation.x = Math.PI / 2.2; chain.position.set(0, 1.25, 0.55); chain.visible = false; crab.add(chain);
  const crabShadow = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 })); crabShadow.rotation.x = -Math.PI / 2; crabShadow.position.y = 0.03; scene.add(crabShadow);

  /* ---------- the scorpion (player) ---------- */
  const scorp = new THREE.Group(); scene.add(scorp);
  const amber = new THREE.MeshStandardMaterial({ color: 0x8a3fd0, roughness: 0.3, metalness: 0.35, emissive: 0x24063a });
  const amberDark = new THREE.MeshStandardMaterial({ color: 0x4a1f78, roughness: 0.45 });
  const shellP = new THREE.MeshPhysicalMaterial({ color: 0x8a3fd0, roughness: 0.28, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15, emissive: 0x1c0430 });
  const joint = new THREE.MeshStandardMaterial({ color: 0x2a0c48, roughness: 0.5 }), eyeBlack = new THREE.MeshPhysicalMaterial({ color: 0x050208, roughness: 0.05, clearcoat: 1 });
  const cap = (r, len, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), m);
  // body: carapace (head) and seven overlapping back plates, each with a dark seam
  const carapace = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16), shellP); carapace.scale.set(1.05, 0.5, 1); carapace.position.set(0, 0.42, -0.62); scorp.add(carapace);
  const sBody = new THREE.Group(); scorp.add(sBody);
  for (let i = 0; i < 7; i++) { const w = 0.44 - Math.abs(i - 2.5) * 0.03; const pl = new THREE.Mesh(new THREE.SphereGeometry(w, 20, 12), shellP); pl.scale.set(1, 0.42, 0.42); pl.position.set(0, 0.44 + Math.sin(i / 6 * Math.PI) * 0.04, -0.28 + i * 0.22); sBody.add(pl);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(w * 0.92, 0.018, 6, 28, Math.PI), joint); seam.rotation.set(0, Math.PI / 2, Math.PI / 2); seam.scale.set(1, 0.45, 1); seam.position.set(0, 0.44, -0.2 + i * 0.22); sBody.add(seam); }
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 12), joint); belly.scale.set(1, 0.3, 2.1); belly.position.set(0, 0.3, 0.35); scorp.add(belly);
  // eyes: two big glossy median eyes on top, three small lateral eyes each side, and chelicerae at the front
  [-1, 1].forEach(sd => { const me = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), eyeBlack); me.position.set(sd * 0.08, 0.62, -0.62); scorp.add(me);
    for (let k = 0; k < 3; k++) { const le = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), eyeBlack); le.position.set(sd * (0.3 + k * 0.03), 0.52, -0.86 + k * 0.06); scorp.add(le); }
    const ch = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), joint); ch.rotation.x = -Math.PI / 2; ch.position.set(sd * 0.08, 0.38, -1.02); scorp.add(ch); });
  const head = carapace;
  // tail: five keeled segments arching over the back, a bulb (telson) and a curved stinger with glowing venom
  const TAILBASE = [0.15, -0.35, -0.45, -0.55, -0.6];
  const tail = []; let prev = scorp;
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(0, i === 0 ? 0.4 : 0.48, i === 0 ? 1.3 : 0.0);
    const sg = cap(0.2 - i * 0.015, 0.22, shellP); sg.position.y = 0.22; g.add(sg);
    [-1, 1].forEach(sd => { const keel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.05), joint); keel.position.set(sd * (0.15 - i * 0.012), 0.22, -0.12); g.add(keel); });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2 - i * 0.015, 0.025, 6, 20), joint); ring.rotation.x = Math.PI / 2; ring.position.y = 0.46; g.add(ring);
    prev.add(g); tail.push(g); prev = g; }
  const telson = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), shellP); telson.scale.set(0.9, 0.85, 1.25); telson.position.set(0, 0.6, -0.05); tail[4].add(telson);
  const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.5, 12), new THREE.MeshPhysicalMaterial({ color: 0x14060c, emissive: 0x3a0a20, metalness: 0.4, roughness: 0.15, clearcoat: 1 })); stinger.position.set(0, 0.62, -0.38); stinger.rotation.x = -Math.PI / 1.45; tail[4].add(stinger);
  const venom = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(190,90,255,0.95)", "rgba(190,90,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); venom.scale.setScalar(0.45); venom.position.set(0, 0.5, -0.62); tail[4].add(venom);
  // pedipalps: shoulder, upper arm, elbow, forearm, a big claw with a fixed and a moving finger
  const pincers = [];
  [-1, 1].forEach(side => { const sh = new THREE.Group(); sh.position.set(side * 0.3, 0.42, -0.78); sh.rotation.y = -side * 0.7; scorp.add(sh);
    const up = cap(0.07, 0.36, shellP); up.rotation.x = Math.PI / 2; up.position.z = -0.24; sh.add(up);
    const el = new THREE.Group(); el.position.z = -0.48; el.rotation.y = side * 1.15; sh.add(el);
    el.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), joint)));
    const fo = cap(0.065, 0.3, shellP); fo.rotation.x = Math.PI / 2; fo.position.z = -0.2; el.add(fo);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), shellP); hand.scale.set(0.85, 0.6, 1.35); hand.position.z = -0.6; el.add(hand);
    const fixed = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 8), shellP); fixed.rotation.x = -Math.PI / 2; fixed.position.set(side * 0.06, 0, -0.98); el.add(fixed);
    const mv = new THREE.Group(); mv.position.set(-side * 0.08, 0, -0.82); el.add(mv);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.32, 8), shellP); fin.rotation.x = -Math.PI / 2; fin.position.z = -0.16; mv.add(fin);
    pincers.push({ g: sh, el, mv, side }); });
  // eight jointed legs: hip, thigh, knee, shin, foot
  const sLegs = [];
  [-1, 1].forEach(side => { for (let i = 0; i < 4; i++) { const hip = new THREE.Group(); hip.position.set(side * 0.36, 0.36, -0.4 + i * 0.28); hip.rotation.y = side * (-0.35 + i * 0.25); scorp.add(hip);
    const lift = new THREE.Group(); lift.rotation.z = side * 0.6; hip.add(lift);
    const th = cap(0.04, 0.36, shellP); th.rotation.z = Math.PI / 2; th.position.x = side * 0.22; lift.add(th);
    const kn = new THREE.Group(); kn.position.x = side * 0.44; kn.rotation.z = -side * 1.55; lift.add(kn);
    kn.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), joint));
    const sh2 = cap(0.032, 0.46, shellP); sh2.rotation.z = Math.PI / 2; sh2.position.x = side * 0.27; kn.add(sh2);
    const ft = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 6), joint); ft.rotation.z = side * Math.PI / 2; ft.position.x = side * 0.56; kn.add(ft);
    sLegs.push({ hip, lift, kn, side, i, baseY: hip.rotation.y }); } });
  scorp.scale.setScalar(1.25);
  const scorpShadow = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4 })); scorpShadow.rotation.x = -Math.PI / 2; scorpShadow.position.y = 0.03; scene.add(scorpShadow);

  /* ---------- money: stacks and falling bills ---------- */
  const billC = document.createElement("canvas"); billC.width = 128; billC.height = 64; { const g = billC.getContext("2d"); g.fillStyle = "#2f8a4a"; g.fillRect(0, 0, 128, 64); g.strokeStyle = "#d8f0c8"; g.lineWidth = 4; g.strokeRect(5, 5, 118, 54); g.fillStyle = "#d8f0c8"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.fillText("$", 64, 47); g.beginPath(); g.arc(22, 32, 9, 0, 6.28); g.arc(106, 32, 9, 0, 6.28); g.fill(); }
  const billTex = new THREE.CanvasTexture(billC); billTex.colorSpace = THREE.SRGBColorSpace;
  const billMat = new THREE.MeshBasicMaterial({ map: billTex, side: THREE.DoubleSide });
  const MAXB = small ? 220 : 360;
  const bills = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.9, 0.45), billMat, MAXB); bills.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(bills);
  const B = Array.from({ length: MAXB }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), rest: 0 }));
  const tmpCol = new THREE.Color();
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpV3 = new THREE.Vector3();
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(1, 1, 1), hide = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < MAXB; i++) bills.setMatrixAt(i, hide);
  let bIdx = 0;
  function rain(n) {
    for (let k = 0; k < n; k++) {
      const b = B[bIdx]; bIdx = (bIdx + 1) % MAXB;
      const from = moonPos.clone().lerp(crab.position, 0.9 + Math.random() * 0.06); from.y = 16 + Math.random() * 10; from.x += (Math.random() - 0.5) * 8;
      const target = new THREE.Vector3(crab.position.x + (Math.random() - 0.5) * 12, 0, crab.position.z + (Math.random() - 0.5) * 9);
      b.on = true; b.rest = 0; b.p.copy(from); b.v.copy(target).sub(from).multiplyScalar(0.22 + Math.random() * 0.1); b.v.y = -4 - Math.random() * 3;
      b.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); b.w.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }
  }
  const stackMat = new THREE.MeshStandardMaterial({ color: 0x3c9a57, roughness: 0.7, emissive: 0x06200d });
  const MAXS = 220;
  const stacks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.22, 0.45), stackMat, MAXS); scene.add(stacks);
  const bands = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.23, 0.46), goldMat, MAXS); scene.add(bands);
  function buildStacks(level) {
    const n = Math.min(MAXS, 14 + level * 18); let i = 0;
    for (; i < n; i++) {
      const pile = Math.floor(i / 6), side = pile % 2 ? 1 : -1, slot = Math.floor(pile / 2);
      const x = side * (4.5 + (slot % 3) * 1.25), z = -14 - Math.floor(slot / 3) * 1.1, y = 0.11 + (i % 6) * 0.23 + Math.floor(slot / 9) * 0;
      tmpM.compose(new THREE.Vector3(x, y + Math.floor(i / (6 * 18)) * 1.4, z), tmpQ.setFromEuler(new THREE.Euler(0, (i * 0.37) % 0.4 - 0.2, 0)), tmpS);
      stacks.setMatrixAt(i, tmpM); bands.setMatrixAt(i, tmpM);
    }
    for (; i < MAXS; i++) { stacks.setMatrixAt(i, hide); bands.setMatrixAt(i, hide); }
    stacks.instanceMatrix.needsUpdate = true; bands.instanceMatrix.needsUpdate = true;
  }

  /* ---------- coins and diamonds ---------- */
  const fx = fxRef;
  function pool(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); for (let i = 0; i < n; i++) m.setMatrixAt(i, hide); return { m, n, a: Array.from({ length: n }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), rest: 0 })), i: 0 }; }
  const coins = pool(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 18), goldMat, small ? 160 : 260);
  const diamonds = pool(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: 0xcff6ff, metalness: 0.2, roughness: 0.05, emissive: 0x3aa6c8, emissiveIntensity: 0.9, flatShading: true }), small ? 180 : 320);
  function drop(P, n, wide, fast) {
    for (let k = 0; k < n; k++) {
      const o = P.a[P.i]; P.i = (P.i + 1) % P.n;
      o.on = true; o.rest = 0;
      if (wide) o.p.set((Math.random() - 0.5) * 46, 22 + Math.random() * 18, 12 - Math.random() * 60);
      else o.p.set(crab.position.x + (Math.random() - 0.5) * 12, 18 + Math.random() * 12, crab.position.z + (Math.random() - 0.5) * 10);
      o.v.set((Math.random() - 0.5) * 2, fast ? -22 - Math.random() * 10 : -6 - Math.random() * 4, (Math.random() - 0.5) * 2);
      o.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); o.w.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12);
    }
  }
  function stepPool(P, dt, restFor) {
    for (let i = 0; i < P.n; i++) {
      const o = P.a[i]; if (!o.on) continue;
      if (suck > 0) { const tg = suckTarget[i & 1]; o.p.lerp(tg, Math.min(1, dt * (2.5 + (1 - suck) * 6))); o.r.y += dt * 10; if (o.p.distanceToSquared(tg) < 2.5) { o.on = false; P.m.setMatrixAt(i, hide); continue; } tmpM.compose(o.p, tmpQ.setFromEuler(o.r), tmpS); P.m.setMatrixAt(i, tmpM); continue; }
      if (o.p.y > 0.05) { o.v.y -= 9 * dt; o.p.addScaledVector(o.v, dt); o.r.x += o.w.x * dt; o.r.y += o.w.y * dt; o.r.z += o.w.z * dt; if (o.p.y <= 0.05) { o.p.y = 0.05; o.r.set(restFor ? -Math.PI / 2 : o.r.x, o.r.y, 0); if (!restFor) { o.on = false; P.m.setMatrixAt(i, hide); continue; } } }
      else { o.rest += dt; if (o.rest > restFor) { o.on = false; P.m.setMatrixAt(i, hide); continue; } }
      tmpM.compose(o.p, tmpQ.setFromEuler(o.r), tmpS); P.m.setMatrixAt(i, tmpM);
    }
    P.m.instanceMatrix.needsUpdate = true;
  }

  /* ---------- twin knives (karambit style) ---------- */
  function makeKnife() {
    const k = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 6, 24, Math.PI * 0.85), steel); blade.scale.set(1, 1, 0.35); blade.rotation.z = Math.PI * 0.55; blade.position.set(0.15, 0.55, 0); k.add(blade);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 10), new THREE.MeshStandardMaterial({ color: 0x3b2a5a, metalness: 0.4, roughness: 0.4 })); k.add(handle);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 20), goldMat); ring.position.y = -0.38; k.add(ring);
    k.scale.setScalar(1.6); return k;
  }
  const knives = [makeKnife(), makeKnife()];
  knives.forEach(k => { k.visible = false; scene.add(k); });
  const slash = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.6, 40, 1, 0, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(slash);
  const dual = { phase: "idle", t: 0, next: (16 + Math.random() * 10) * PACE, hitCool: 0 };   // idle, falling, wield

  /* ---------- crab magic ---------- */
  const runeTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.strokeStyle = "rgba(200,120,255,1)"; g.lineWidth = 6; g.shadowColor = "#b04dff"; g.shadowBlur = 18; g.beginPath(); g.arc(128, 128, 110, 0, 6.28); g.stroke(); g.beginPath(); g.arc(128, 128, 80, 0, 6.28); g.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; g.beginPath(); g.moveTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.lineTo(128 + Math.cos(a + 2.09) * 110, 128 + Math.sin(a + 2.09) * 110); g.stroke(); } return new THREE.CanvasTexture(c); })();
  const rune = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: runeTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); rune.rotation.x = -Math.PI / 2; rune.position.y = 0.06; scene.add(rune);
  const magicLight = new THREE.PointLight(0xb04dff, 0, 30, 1.6); scene.add(magicLight);
  const magic = { t: 0, next: (12 + Math.random() * 8) * PACE, mode: null };

  /* ---------- Qiyamah: the Trumpet (Sur) and the moon splitting ---------- */
  const sur = new THREE.Group();
  { const horn = new THREE.Mesh(new THREE.ConeGeometry(3.2, 26, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xf2d28a, metalness: 1, roughness: 0.2, emissive: 0xc8962a, emissiveIntensity: 0.8, side: THREE.DoubleSide, fog: false })); horn.rotation.z = -Math.PI / 2; sur.add(horn);
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.35, 12, 40), goldMat); mouth.position.x = -13; mouth.rotation.y = Math.PI / 2; sur.add(mouth);
    const bands = [-4, 3, 8].map(x => { const b2 = new THREE.Mesh(new THREE.TorusGeometry(3.2 * (13 - x) / 26 + 0.2, 0.18, 8, 32), goldMat); b2.position.x = x; b2.rotation.y = Math.PI / 2; sur.add(b2); return b2; }); }
  const surGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,245,210,0.9)", "rgba(255,245,210,0)"), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  surGlow.scale.set(18, 18, 1); surGlow.position.x = -15; sur.add(surGlow);
  // feathered wing texture, shared by the angel and Al-Buraq
  const wingTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    const feather = (x, y, len, wid, ang, a) => { g.save(); g.translate(x, y); g.rotate(ang); const gr = g.createLinearGradient(0, 0, -len, 0); gr.addColorStop(0, "rgba(255,248,230," + a + ")"); gr.addColorStop(0.7, "rgba(255,236,190," + a + ")"); gr.addColorStop(1, "rgba(232,200,126," + a * 0.8 + ")"); g.fillStyle = gr; g.beginPath(); g.ellipse(-len / 2, 0, len / 2, wid, 0, 0, 6.2832); g.fill(); g.strokeStyle = "rgba(200,160,90," + a * 0.5 + ")"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(-len * 0.95, 0); g.stroke(); g.restore(); };
    for (let k = 0; k < 11; k++) feather(236, 214, 150 + k * 7, 13, 0.15 + k * 0.12, 0.95);
    for (let k = 0; k < 9; k++) feather(236, 214, 90 + k * 5, 11, 0.2 + k * 0.15, 1);
    for (let k = 0; k < 7; k++) feather(236, 214, 52, 10, 0.25 + k * 0.2, 1);
    return new THREE.CanvasTexture(c); })();
  const wingMat = new THREE.MeshBasicMaterial({ map: wingTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false });
  // the angel blowing the Trumpet: a radiant figure of light with great wings (no facial features)
  const angel = new THREE.Group(); {
    const light = new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff0d0, emissiveIntensity: 0.55, roughness: 0.6, fog: false });
    const robe = new THREE.Mesh(new THREE.ConeGeometry(3.6, 13, 24), light); robe.position.y = -6.5; angel.add(robe);
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 3.6, 20), light); chest.position.y = -0.8; angel.add(chest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 18), light); head.position.set(-0.6, 2.2, 0); angel.add(head);
    [[-3.5, 0.4, 0.9], [-4.6, -0.2, -0.9]].forEach(a => { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 5.2, 10), light); arm.position.set(a[0], a[1], a[2]); arm.rotation.z = Math.PI / 2 - 0.25; angel.add(arm); });
    [-1, 1].forEach(sd => { const w = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), wingMat); w.position.set(sd * 8.5, 5, -1.2); w.scale.x = -sd; w.userData.sd = sd; angel.add(w); });
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,250,235,0.85)", "rgba(255,250,235,0)"), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); aura.scale.set(30, 30, 1); aura.material.opacity = 0.35; aura.position.y = 2; angel.add(aura);
  }
  angel.position.set(15.8, -1.9, 0); sur.add(angel);
  const surPos = toSky(-26, 13.2, 150);
  const craters = scene.children.filter(o => o.userData.moon); sur.position.copy(surPos); sur.lookAt(0, 0, 0); sur.rotateZ(-0.12); sur.visible = false; scene.add(sur);
  const waves = [0, 1, 2].map(() => { const w = new THREE.Mesh(new THREE.RingGeometry(1, 1.04, 96), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); w.position.copy(surPos); w.lookAt(0, 0, 0); scene.add(w); return w; });
  const halfMat = moonMat;
  const moonL = new THREE.Mesh(new THREE.SphereGeometry(15, 32, 24, Math.PI * 1.5, Math.PI), halfMat), moonR = new THREE.Mesh(new THREE.SphereGeometry(15, 32, 24, Math.PI * 0.5, Math.PI), halfMat);
  [moonL, moonR].forEach(h => { h.position.copy(moonPos); h.visible = false; scene.add(h); });
  const buraq = new THREE.Group(); {
    const coat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbfd6ff, emissiveIntensity: 0.55, roughness: 0.4, fog: false });
    const gold = new THREE.MeshBasicMaterial({ color: 0xffd77a, fog: false });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.5, 4.2, 8, 16), coat); body.rotation.z = Math.PI / 2; buraq.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 3.2, 12), coat); neck.position.set(3.2, 1.7, 0); neck.rotation.z = -0.7; buraq.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.1), coat); head.position.set(4.6, 3.0, 0); head.rotation.z = -0.35; buraq.add(head);
    [-0.35, 0.35].forEach(z => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 6), coat); ear.position.set(4.0, 3.8, z); buraq.add(ear); });
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 0.5), gold); mane.position.set(2.6, 2.4, 0); mane.rotation.z = -0.7; buraq.add(mane);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.6, 3.6, 10), gold); tail.position.set(-4.4, 0.2, 0); tail.rotation.z = -2.2; buraq.add(tail);
    buraq.userData.legs = [[2, 0.6], [2, -0.6], [-2.2, 0.6], [-2.2, -0.6]].map(([x, z]) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 3.2, 8), coat); leg.geometry.translate(0, -1.6, 0); leg.position.set(x, -0.8, z); buraq.add(leg); return leg; });
    buraq.userData.wings = [-1, 1].map(sd => { const w = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), wingMat); w.position.set(-0.5, 4.2, sd * 0.4); w.rotation.y = Math.PI; w.scale.x = sd; buraq.add(w); return w; });
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(210,230,255,0.8)", "rgba(210,230,255,0)"), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); aura.scale.set(9, 9, 1); aura.material.opacity = 0.5; buraq.add(aura);
    buraq.userData.trail = Array.from({ length: 7 }, (_, k) => { const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,240,200,0.7)", "rgba(255,240,200,0)"), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0.8 - k * 0.1 })); t.scale.setScalar(6 - k * 0.6); scene.add(t); t.visible = false; return t; });
  }
  buraq.scale.setScalar(2.4); buraq.visible = false; scene.add(buraq);
  const flight = { on: false, t: 0, next: (30 + Math.random() * 25) * PACE, dir: 1 };
  const split = { on: false, t: 0, next: (38 + Math.random() * 20) * PACE };
  const qiy = { t: 0, next: (55 + Math.random() * 20) * PACE, on: false };
  function trumpet() {
    if (!soundOn || !ac) return;
    const t0 = ac.currentTime + 0.1, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 900;
    o.frequency.setValueAtTime(98, t0); o.frequency.linearRampToValueAtTime(110, t0 + 2); o2.frequency.setValueAtTime(147, t0); o2.frequency.linearRampToValueAtTime(165, t0 + 2);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.8); g.gain.setValueAtTime(0.14, t0 + 5); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 6.5);
    o.start(t0); o2.start(t0); o.stop(t0 + 6.6); o2.stop(t0 + 6.6);
  }

  /* ---------- GOLD DIGGER, written in the sky ---------- */
  { const c = document.createElement("canvas"); c.width = 1024; c.height = 160; const g = c.getContext("2d"); g.font = "bold 120px Georgia, serif"; g.textAlign = "center"; g.shadowColor = "#ffcf5a"; g.shadowBlur = 30; g.fillStyle = "#ffe7a3"; g.fillText("GOLD DIGGER", 512, 125);
    const gd = new THREE.Mesh(new THREE.PlaneGeometry(150, 23.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, opacity: 0.85 }));
    gd.position.copy(toSky(22, 15, 470)); gd.lookAt(0, 0, 0); scene.add(gd); fx.gold = gd; }
  /* ---------- DIAMOND DIGGER, lit up in the sky while the crab is on a rampage ---------- */
  { const c = document.createElement("canvas"); c.width = 1024; c.height = 160; const g = c.getContext("2d"); g.font = "bold 104px Georgia, serif"; g.textAlign = "center"; g.shadowColor = "#7fe8ff"; g.shadowBlur = 34; g.fillStyle = "#e9fbff"; g.fillText("💎 DIAMOND DIGGER 💎", 512, 118);
    const dd = new THREE.Mesh(new THREE.PlaneGeometry(150, 23.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, opacity: 0 }));
    if (small) dd.scale.setScalar(0.9); dd.userData.base = dd.scale.x; dd.position.copy(toSky(-3.5, 15.5, 470)); dd.lookAt(0, 0, 0); scene.add(dd); fx.dd = dd; }

  /* ---------- palms lining the road, and the ROYAL ORCHARD gate behind the crab ---------- */
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.9 }), leafMat = new THREE.MeshStandardMaterial({ color: 0x1f7a3a, roughness: 0.7 });
  const shrinkables = [sign];
  function palmTree(x, z, h) {
    const g = new THREE.Group(); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, h, 8), trunkMat); trunk.position.y = h / 2; g.add(trunk);
    for (let i = 0; i < 7; i++) { const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.45, 3.6, 5), leafMat); const a = i / 7 * 6.28; leaf.position.set(Math.cos(a) * 1.4, h + 0.1, Math.sin(a) * 1.4); leaf.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); g.add(leaf); }
    g.position.set(x, 0, z); g.rotation.z = (Math.random() - 0.5) * 0.12; scene.add(g); shrinkables.push(g); shadowy(g);
  }
  for (let z = 14; z > -30; z -= small ? 9 : 6.5) [-1, 1].forEach(sd => palmTree(sd * (9.5 + Math.random() * 1.5), z + Math.random() * 2, 6 + Math.random() * 3));
  {
    const gate = new THREE.Group(), GH = 13;
    [-1, 1].forEach(sd => { const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, GH, 16), goldMat); pil.position.set(sd * 9, GH / 2, 0); gate.add(pil); const fin = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), goldMat); fin.position.set(sd * 9, GH + 0.6, 0); gate.add(fin); });
    const c = document.createElement("canvas"); c.width = 1024; c.height = 150; const g = c.getContext("2d");
    g.fillStyle = "#0b3b24"; g.fillRect(0, 0, 1024, 150); g.strokeStyle = "#e8c87e"; g.lineWidth = 10; g.strokeRect(8, 8, 1008, 134);
    g.font = "bold 92px Georgia, serif"; g.textAlign = "center"; g.fillStyle = "#ffe7a3"; g.shadowColor = "#ffcf5a"; g.shadowBlur = 18; g.fillText("ROYAL ORCHARD", 512, 108);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(17, 2.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); board.position.set(0, GH - 0.6, 0.2); gate.add(board);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(19, 0.5, 0.6), goldMat); beam.position.y = GH + 0.9; gate.add(beam);
    gate.position.set(0, 0, -23); scene.add(gate); shrinkables.push(gate);
  }

  /* ---------- the crab's four wives: party dress, then hijab, then niqab ---------- */
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc99272, roughness: 0.6 });
  const PARTY = [0xe8c87e, 0xff4fa3, 0x2fd39a, 0x9b5cff], HIJAB = [0x0c0c10, 0x101015, 0x0e0e13, 0x121217];
  function makeWife(i, stage) {
    const w = new THREE.Group();
    const col = stage === 0 ? PARTY[i] : stage === 1 ? HIJAB[i] : 0x111118;
    const cloth = new THREE.MeshStandardMaterial({ color: col, roughness: stage === 0 ? 0.25 : 0.62, metalness: stage === 0 ? 0.6 : 0.08, emissive: stage === 0 ? col : 0x000000, emissiveIntensity: stage === 0 ? 0.15 : 0 });
    const gown = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.9, 24), cloth); gown.position.y = 0.95; w.add(gown);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.8, 16), cloth); torso.position.y = 2.1; w.add(torso);
    [-1, 1].forEach(sd => { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.9, 8), stage === 0 ? skinMat : cloth); arm.position.set(sd * 0.4, 2.0, 0); arm.rotation.z = sd * 0.25; w.add(arm); });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), skinMat); head.position.y = 2.78; w.add(head);
    if (stage === 0) {
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.33, 20, 16, 0, 6.28, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0x1a0e08, roughness: 0.5 })); hair.position.y = 2.8; hair.rotation.x = -0.35; w.add(hair);
      const back = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.8, 12), hair.material); back.position.set(0, 2.45, -0.15); w.add(back);
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 24), goldMat); neck.position.y = 2.5; neck.rotation.x = Math.PI / 2; w.add(neck);
    } else {
      const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 16, stage === 1 ? 0.75 : 0, stage === 1 ? 4.78 : 6.28), cloth); wrap.position.y = 2.8; wrap.rotation.y = Math.PI; w.add(wrap);
      const drape = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.9, 20, 1, true), cloth); drape.position.y = 2.35; w.add(drape);
      if (stage === 2) { const veil = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 12, -0.9, 1.8, Math.PI * 0.42, Math.PI * 0.5), cloth); veil.position.y = 2.8; w.add(veil); const slit = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.05), skinMat); slit.position.set(0, 2.86, 0.34); w.add(slit); [-1, 1].forEach(sd => { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 })); eye.position.set(sd * 0.08, 2.86, 0.37); w.add(eye); }); }
    }
    const upper = new THREE.Group(); upper.position.y = 1.75;
    w.children.slice().forEach(c => { if (c !== gown) { w.remove(c); c.position.y -= 1.75; upper.add(c); } });
    w.add(upper); w.userData.upper = upper; w.userData.gown = gown; shadowy(w);
    return w;
  }
  const wives = new THREE.Group(); scene.add(wives);
  let alive = [0, 1, 2, 3];
  function buildWives(round) {
    while (wives.children.length) wives.remove(wives.children[0]);
    const stage = Math.min(2, round);
    [-2, -1, 1, 2].forEach((slot, i) => { if (alive.indexOf(i) < 0) return; const w = makeWife(i, stage); w.userData.slot = slot; w.userData.i = i; wives.add(w); });
  }
  buildWives(0);

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f7a3a }), budMat = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.45, emissive: 0x2a0008 });
  /* ---------- magician bunny rabbits hopping on the road: top hat, wand, a rose in the mouth ---------- */
  const bunnies = [];
  { const fur = new THREE.MeshStandardMaterial({ color: 0xf4f1ec, roughness: 0.9 }), furShade = new THREE.MeshStandardMaterial({ color: 0xe2dcd2, roughness: 0.95 }),
      pink = new THREE.MeshStandardMaterial({ color: 0xffa6c4, roughness: 0.7 }), eyeM = new THREE.MeshStandardMaterial({ color: 0x120608, roughness: 0.15 }),
      hatM = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.35, metalness: 0.2 }), bandM = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.5 }),
      wandM = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.3 }), tipM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6 }),
      starM = new THREE.MeshStandardMaterial({ color: 0xffd77a, emissive: 0xffc030, emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.2 }),
      whisk = new THREE.LineBasicMaterial({ color: 0x9a9a9a });
    const starShape = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.07 : 0.17, a = k / 10 * Math.PI * 2 + Math.PI / 2; k ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.04, bevelEnabled: false });
    for (let i = 0; i < 3; i++) {
      const b2 = new THREE.Group(), add = (m, x, y, z) => { m.position.set(x, y, z); b2.add(m); return m; };
      const body = add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 16), fur), 0, 0.62, -0.1); body.scale.set(0.9, 0.95, 1.25); body.rotation.x = -0.35;
      add(new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), fur), 0, 0.95, 0.32).scale.set(0.85, 0.9, 0.8);                // chest
      [-1, 1].forEach(sd => {
        const haunch = add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), furShade), sd * 0.36, 0.42, -0.35); haunch.scale.set(0.6, 1, 1.25);
        const foot = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 4, 10), fur), sd * 0.36, 0.09, -0.05); foot.rotation.x = Math.PI / 2;   // long hind feet
        add(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.3, 4, 8), fur), sd * 0.17, 0.42, 0.42);                             // front paws
      });
      add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })), 0, 0.72, -0.82);   // cotton tail
      const head = new THREE.Group(); head.position.set(0, 1.38, 0.42); b2.add(head);
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.33, 20, 16), fur); skull.scale.set(0.9, 0.88, 1.05); head.add(skull);
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), fur); snout.scale.set(1, 0.8, 0.9); snout.position.set(0, -0.08, 0.24); head.add(snout);
      [-1, 1].forEach(sd => { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), fur); ch.position.set(sd * 0.09, -0.12, 0.33); head.add(ch); });
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), pink); nose.scale.set(1.2, 0.8, 0.8); nose.position.set(0, -0.03, 0.42); head.add(nose);
      [-1, 1].forEach(sd => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), eyeM); eye.position.set(sd * 0.2, 0.07, 0.2); head.add(eye);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), tipM); glint.position.set(sd * 0.21, 0.1, 0.26); head.add(glint);
        const ear = new THREE.Group(); ear.position.set(sd * 0.13, 0.26, -0.05); ear.rotation.set(-0.2, 0, sd * 0.22); head.add(ear);
        const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.58, 4, 10), fur); outer.scale.z = 0.45; outer.position.y = 0.36; ear.add(outer);
        const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.48, 4, 8), pink); inner.scale.z = 0.3; inner.position.set(0, 0.36, 0.03); ear.add(inner);
        for (let k = -1; k <= 1; k++) { const g2 = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(sd * 0.1, -0.08 + k * 0.03, 0.36), new THREE.Vector3(sd * 0.42, -0.04 + k * 0.08, 0.3)]); head.add(new THREE.Line(g2, whisk)); }
      });
      // a red rose held in the mouth
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 6), stemMat); stem.rotation.z = Math.PI / 2; stem.position.set(0.12, -0.17, 0.4); head.add(stem);
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), new THREE.MeshStandardMaterial({ color: 0xe0102e, emissive: 0x6a0010, emissiveIntensity: 0.8, roughness: 0.4 })); bloom.scale.set(1, 1.15, 1); bloom.position.set(0.48, -0.15, 0.42); head.add(bloom);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), stemMat); leaf.scale.set(1.6, 0.4, 0.9); leaf.position.set(0.25, -0.13, 0.42); head.add(leaf);
      // magician's top hat
      const hat = new THREE.Group(); hat.position.set(0.02, 0.27, 0.02); hat.rotation.z = -0.18; head.add(hat);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 24), hatM); hat.add(brim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.4, 24), hatM); crown.position.y = 0.21; hat.add(crown);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.07, 24), bandM); band.position.y = 0.06; hat.add(band);
      // magic wand in the right paw, sparkling star at the tip
      const wand = new THREE.Group(); wand.position.set(0.3, 0.55, 0.55); wand.rotation.set(0.3, 0, -0.75); wand.scale.setScalar(1.6); b2.add(wand);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.7, 8), wandM); rod.position.y = 0.35; wand.add(rod);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 8), tipM); cap.position.y = 0.66; wand.add(cap);
      const star = new THREE.Mesh(starGeo, starM); star.position.set(0, 0.82, -0.02); wand.add(star);
      const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,230,140,0.95)", "rgba(255,230,140,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); spark.scale.setScalar(1.3); spark.position.y = 0.82; wand.add(spark);
      shadowy(b2); b2.scale.setScalar(0.85);
      b2.userData = { sp: 3.5 + Math.random() * 2.5, z: 6 - Math.random() * 24, ph: Math.random() * 6, dir: i % 2 ? 1 : -1, wand, star, spark, head };
      b2.position.set(-14 + i * 12, 0, b2.userData.z); scene.add(b2); bunnies.push(b2);
    }
  }

  /* ---------- floating damage numbers and the AL-ʿADL banner ---------- */
  const PRAYER = "👁️✨May every evil eye on Adeel Ahmed Rahman go blind🧿🪬";
  const adlEl = document.createElement("div"); adlEl.className = "g3__adl"; root.appendChild(adlEl);
  let adlT = 0;
  function adl() { adlEl.innerHTML = "⚖️ AL-ʿADL <span lang='ar'>العدل</span> · " + tx().justice; adlEl.classList.add("on"); adlT = 1.6; }
  const dv = new THREE.Vector3();
  function dmg(text, at, kind) {
    dv.copy(at).project(camera); if (dv.z > 1) return;
    const el = document.createElement("div"); el.className = "g3__dmg g3__dmg--" + kind; el.textContent = text;
    el.style.left = ((dv.x * 0.5 + 0.5) * 100 + (Math.random() - 0.5) * 6) + "%"; el.style.top = ((-dv.y * 0.5 + 0.5) * 100) + "%";
    root.appendChild(el); setTimeout(() => el.remove(), 1300);
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const CRAB_HIT = ["2222", "222", "222222", "88888888", "622"], WEAPON_HIT = ["6226228", "1111", "333", "3333", "333333"];
  let rampage = 0;
  function crabHits(list) { rampage = 4.5; if (Math.random() < 0.65) loveStruck(); dmg(typeof list === "string" ? list : pick(list), pos.clone().add(new THREE.Vector3(0, 2, 0)), "crab"); adl(); }

  /* ---------- the Hammer of Justice: AL-ʿADL or AL-ḤAKAM written on its head ---------- */
  function nameTex(en, ar) { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#2a1608"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#e8c87e"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 236); g.textAlign = "center"; g.fillStyle = "#ffe7a3"; g.shadowColor = "#ffcf5a"; g.shadowBlur = 16; g.font = "bold 70px Georgia, serif"; g.fillText(en, 256, 110); g.font = "bold 72px serif"; g.fillText(ar, 256, 205); return new THREE.CanvasTexture(c); }
  const hamTex = { adl: nameTex("AL-ʿADL", "العدل"), hakam: nameTex("AL-ḤAKAM", "الحكم") };
  const hamFace = new THREE.MeshStandardMaterial({ map: hamTex.adl, roughness: 0.5, metalness: 0.2, emissive: 0xffffff, emissiveMap: hamTex.adl, emissiveIntensity: 0.35 });
  const hammer = new THREE.Group(); {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.5, 12), new THREE.MeshStandardMaterial({ color: 0x5a3416, roughness: 0.6 })); handle.position.y = 2.75; hammer.add(handle);
    const wood = new THREE.MeshStandardMaterial({ color: 0x4a2a10, roughness: 0.45, metalness: 0.1 });
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 3.2), [goldMat, goldMat, wood, wood, wood, wood]); head.position.y = 5.8; head.rotation.y = Math.PI / 2; hammer.add(head);
    [-1, 1].forEach(sd => { const face = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.45), hamFace); face.position.set(0, 5.8, sd * 0.81); if (sd < 0) face.rotation.y = Math.PI; hammer.add(face); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.3, 24), goldMat); cap.rotation.z = Math.PI / 2; cap.position.set(sd * 1.7, 5.8, 0); hammer.add(cap); });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,215,120,0.8)", "rgba(255,215,120,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(6, 6, 1); glow.position.y = 5.8; hammer.add(glow);
  }
  hammer.position.set(0, 1.4, 0.4); hammer.visible = false; crab.add(hammer);
  const quake = new THREE.Mesh(new THREE.RingGeometry(1, 1.5, 64), new THREE.MeshBasicMaterial({ color: 0xffd77a, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  quake.rotation.x = -Math.PI / 2; quake.position.y = 0.08; scene.add(quake);
  const ham = { phase: "idle", t: 0, next: (28 + Math.random() * 12) * PACE, fly: 0, vy: 0, qt: 0 };

  /* ---------- fireflies ---------- */
  const FF = small ? 60 : 130, ffPos = new Float32Array(FF * 3), ffSeed = [];
  for (let i = 0; i < FF; i++) { ffSeed.push([(Math.random() - 0.5) * 40, 0.6 + Math.random() * 4, 14 - Math.random() * 50, Math.random() * 6]); }
  const ffGeo = new THREE.BufferGeometry(); ffGeo.setAttribute("position", new THREE.BufferAttribute(ffPos, 3));
  const fireflies = new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: 0xffe08a, size: 0.22, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(fireflies);

  /* ---------- royal name tags: Prince Crab, and the future princess ---------- */
  function tagSprite(main, sub, col, w) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const g = c.getContext("2d"); g.textAlign = "center";
    g.fillStyle = "rgba(5,8,18,.55)"; g.beginPath(); g.roundRect ? g.roundRect(40, 40, 944, sub ? 176 : 120, 60) : g.rect(40, 40, 944, 176); g.fill();
    g.shadowColor = col; g.shadowBlur = 20; g.fillStyle = col; g.font = "bold 82px Georgia, serif"; g.fillText(main, 512, 128);
    if (sub) { g.shadowBlur = 0; g.fillStyle = "#f6efe0"; g.font = "italic 46px Georgia, serif"; g.fillText(sub, 512, 196); }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); sp.scale.set(w, w / 4, 1); return sp;
  }
  let tagLang = "", princeTag = null, princessTag = null;
  function royalTags() {
    const l = document.documentElement.lang + (st.gc ? ":gc" : ""); if (l === tagLang) return; tagLang = l; const t = tx();
    if (princeTag) crab.remove(princeTag); if (princessTag) scorp.remove(princessTag);
    princeTag = tagSprite(st.gc ? "♊ GEMINI-CANCER ♋ 👑" : "🤴 " + t.prince + " 👑", st.gc ? "born on the cusp of magic" : "", "#ffd77a", 9); princeTag.position.set(0, 4.6, 0); crab.add(princeTag);
    princessTag = tagSprite("👸 " + t.princess, t.princessSub, "#ff9ecf", 2.6); princessTag.position.set(0, 2.5, 0); scorp.add(princessTag);
  }

  /* ---------- the 12 lakh wedding ring, AL-MUDHILL, AL-GHANI and the great suck ---------- */
  const ring = new THREE.Group(); {
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.22, 20, 64), new THREE.MeshStandardMaterial({ color: 0xffd36a, metalness: 1, roughness: 0.12, emissive: 0x5a3a00 })); ring.add(band);
    const setting = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 0.4, 6), goldMat); setting.position.y = 1.38; ring.add(setting);
    const rock = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), new THREE.MeshStandardMaterial({ color: 0xe9fbff, emissive: 0x6fd6ff, emissiveIntensity: 1.3, roughness: 0, flatShading: true })); rock.scale.set(1, 1.25, 1); rock.position.y = 2.0; ring.add(rock);
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(200,245,255,1)", "rgba(200,245,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); flare.scale.set(3.2, 3.2, 1); flare.position.y = 2; ring.add(flare);
  }
  ring.visible = false; scene.add(ring);
  let ringTag = null;
  const nameEl = document.createElement("div"); nameEl.className = "g3__name"; root.appendChild(nameEl);
  function nameBanner(en, ar, meaning) { nameEl.innerHTML = "<b>" + en + "</b><span lang='ar'>" + ar + "</span><em>" + meaning + "</em>"; nameEl.classList.remove("on"); void nameEl.offsetWidth; nameEl.classList.add("on"); }
  const seq = { phase: "idle", t: 0, cool: 20 }, act = { v: 0 };
  let omen = 0, shrinkK = 1, mansionK = 1, suck = 0;
  const suckTarget = [new THREE.Vector3(), new THREE.Vector3()];
  function startRing() {
    seq.phase = "fall"; seq.t = 2.4; ring.visible = true; ring.scale.setScalar(1.3);
    if (ringTag) ring.remove(ringTag); ringTag = tagSprite("💍 " + tx().ringT, "₨ 1200000", "#bff4ff", 6); ringTag.position.y = 4; ring.add(ringTag);
    ring.position.set(crab.position.x, 42, crab.position.z + 2 * st.crabScale);
  }

  /* ---------- wolves that close in on the scorpion as the moon darkens ---------- */
  const wolfPack = [];
  { const fur = new THREE.MeshStandardMaterial({ color: 0x5a5a66, roughness: 0.8, emissive: 0x15151c }), eyeM = new THREE.MeshBasicMaterial({ color: 0xff2a1a });
    for (let i = 0; i < 8; i++) {
      const w = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.3, 6, 12), fur); body.rotation.z = Math.PI / 2; body.rotation.y = Math.PI / 2; body.position.y = 1.0; w.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), fur); head.position.set(0, 1.35, 1.05); w.add(head);
      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 10), fur); snout.rotation.x = Math.PI / 2; snout.position.set(0, 1.25, 1.5); w.add(snout);
      [-1, 1].forEach(sd => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 6), fur); ear.position.set(sd * 0.18, 1.72, 0.98); w.add(ear); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), eyeM); eye.position.set(sd * 0.14, 1.45, 1.38); w.add(eye); });
      const legs = [];
      [[-0.25, 0.6], [0.25, 0.6], [-0.25, -0.55], [0.25, -0.55]].forEach(([x, z]) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.8, 6), fur); leg.position.set(x, 0.4, z); w.add(leg); legs.push(leg); });
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.9, 8), fur); tail.rotation.x = -2.2; tail.position.set(0, 1.15, -1.1); w.add(tail);
      const eg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,40,20,0.9)", "rgba(255,40,20,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); eg.scale.set(0.55, 0.3, 1); eg.position.set(0, 1.45, 1.4); w.add(eg);
      w.visible = false; w.userData = { a: (i % 2 ? 1 : -1) * (0.5 + Math.floor(i / 2) * 0.45), legs, r: 30 };
      w.position.set(0, 0, 40); scene.add(w); wolfPack.push(w);
    }
  }

  /* ---------- 13 and 15, flickering in horror style ---------- */
  const horror = { t: 3 + Math.random() * 4 };
  function flash1315() {
    const el = document.createElement("div"); el.className = "h1315"; el.textContent = Math.random() < 0.5 ? "13" : "15";
    el.style.left = (8 + Math.random() * 84) + "%"; el.style.top = (18 + Math.random() * 64) + "%"; el.style.setProperty("--r", ((Math.random() - 0.5) * 30).toFixed(1) + "deg"); el.style.fontSize = (2.2 + Math.random() * 3.2).toFixed(1) + "rem";
    root.appendChild(el); setTimeout(() => el.remove(), 1500);
  }

  /* ---------- the Kaaba in the background, and the wives' prayer ---------- */
  const kaaba = new THREE.Group(); {
    const kMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.55, metalness: 0.1, fog: false, transparent: true, opacity: 0 });
    const kGold = new THREE.MeshStandardMaterial({ color: 0xe8c87e, metalness: 1, roughness: 0.25, emissive: 0x6a4a10, fog: false, transparent: true, opacity: 0 });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(12, 13, 11), kMat); cube.position.y = 6.5; kaaba.add(cube);
    const band = new THREE.Mesh(new THREE.BoxGeometry(12.15, 1.1, 11.15), kGold); band.position.y = 9.6; kaaba.add(band);
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 0.2), kGold); door.position.set(2.5, 4.4, 5.6); kaaba.add(door);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,240,200,0.75)", "rgba(255,240,200,0)"), transparent: true, depthWrite: false, fog: false, opacity: 0, blending: THREE.AdditiveBlending })); glow.scale.set(60, 60, 1); glow.position.y = 7; kaaba.add(glow);
    kaaba.userData.mats = [kMat, kGold, glow.material];
  }
  kaaba.position.copy(toSky(-25, 8, 230)); kaaba.position.y -= 12; kaaba.scale.setScalar(2.2); kaaba.lookAt(0, kaaba.position.y, 0); kaaba.rotateY(-0.6); kaaba.visible = false; scene.add(kaaba);
  const shop = { t: (55 + Math.random() * 20) * PACE, level: 0 };
  const pray = { on: false, t: 0, next: (22 + Math.random() * 12) * PACE, k: 0 };
  // prayer timeline (seconds): stand, bow (ruku), stand, prostrate (sujud), sit, prostrate, sit and salam
  function pose(t) { return t < 3 ? [0, 0] : t < 5.5 ? [1.35, 0] : t < 6.5 ? [0, 0] : t < 9 ? [1.95, 1] : t < 10 ? [0.15, 0.7] : t < 12.5 ? [1.95, 1] : [0.15, 0.7]; }

  /* ---------- crossfire, and the two scorpions begging to be the crab's wife ---------- */
  const fire = { done: false, t: 0, dying: [] };
  const tracerMat = new THREE.LineBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0 });
  const tracers = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(16 * 6), 3)), tracerMat); scene.add(tracers);
  const beggars = [];
  function bubble(text) {
    const c = document.createElement("canvas"); c.width = 720; c.height = 300; const g = c.getContext("2d");
    g.font = "bold 44px Georgia, serif"; const words = text.split(" "), lines = []; let ln = "";
    words.forEach(wd => { const t2 = ln ? ln + " " + wd : wd; if (g.measureText(t2).width > 640 && ln) { lines.push(ln); ln = wd; } else ln = t2; }); lines.push(ln);
    const L = lines.slice(0, 4), h = 40 + L.length * 54;
    g.fillStyle = "#fff"; g.beginPath(); g.roundRect ? g.roundRect(10, 10, 700, h, 50) : g.rect(10, 10, 700, h); g.fill(); g.beginPath(); g.moveTo(330, h + 8); g.lineTo(360, Math.min(296, h + 56)); g.lineTo(390, h + 8); g.fill();
    g.fillStyle = "#c2185b"; g.textAlign = "center"; L.forEach((l2, k) => g.fillText(l2, 360, 66 + k * 54));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); sp.scale.set(10.5, 4.4, 1); sp.material.color.setScalar(0.78); return sp;
  }
  const jaan = { t: (9 + Math.random() * 6) * PACE, phase: 0, who: null, ask: null, rep: null };
  function jaanBubble(text) { const sp = bubble(text); sp.scale.multiplyScalar(0.85); return sp; }
  function spawnBeggars() {
    [-1, 1].forEach((sd, k) => {
      const b2 = scorp.clone(true); b2.children.slice().forEach(c => { if (c.isSprite) b2.remove(c); });
      b2.traverse(m => { if (m.isMesh && !m.userData.carpet) { m.material = m.material.clone(); if (m.material.color) m.material.color.lerp(new THREE.Color(0xff7ab8), 0.45); } });
      b2.scale.setScalar(0.9); shadowy(b2); scene.add(b2);
      const bub = bubble(window.coachBeg ? window.coachBeg(k) : tx().beg[k]); bub.position.set(0, 5.6, 0); b2.add(bub);
      b2.userData = { sd, bub, line: k, t: 2 + k * 1.5 }; beggars.push(b2);
    });
  }
  function crossfire() {
    fire.done = true; fire.t = 1.2;
    const victims = wives.children.filter(w => w.userData.i === 0 || w.userData.i === 3);
    fire.dying = victims.map(w => ({ w, t: 0 }));
    say(tx().crossfire, "", 1600); st.shake = 0.7;
  }

  /* ---------- low mist drifting over the road ---------- */
  const mistTex = glowTex("rgba(190,200,255,0.22)", "rgba(190,200,255,0)");
  const mist = Array.from({ length: small ? 6 : 10 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0.5 })); m.scale.set(22, 6, 1); m.position.set((Math.random() - 0.5) * 40, 1.2, 10 - Math.random() * 45); m.userData.v = 0.4 + Math.random() * 0.6; scene.add(m); return m; });

  /* ---------- flag carpets: Canada under Prince Crab, Pakistan under every scorpion ---------- */
  function flagTex(kind) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d");
    if (kind === "ca") {
      g.fillStyle = "#d52b1e"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#ffffff"; g.fillRect(128, 0, 256, 256);
      const L = [50,5,56,18,63,15,60,38,72,26,75,33,88,30,84,44,92,48,70,66,73,74,52,71,53,92,47,92,48,71,27,74,30,66,8,48,16,44,12,30,25,33,28,26,40,38,37,15,44,18];
      g.fillStyle = "#d52b1e"; g.beginPath(); for (let i = 0; i < L.length; i += 2) { const x = 154 + L[i] * 2.04, y = 20 + L[i + 1] * 2.2; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill();
    } else {
      g.fillStyle = "#01411c"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 256);
      g.beginPath(); g.arc(328, 133, 72, 0, 6.2832); g.fill(); g.fillStyle = "#01411c"; g.beginPath(); g.arc(352, 115, 64, 0, 6.2832); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 26, a = (-60 + i * 36) * Math.PI / 180; const x = 380 + r * Math.cos(a), y = 92 + r * Math.sin(a); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill();
    }
    g.strokeStyle = "#e8c87e"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 246);
    const img = g.getImageData(0, 0, 512, 256), d = img.data;   // woven fabric grain
    for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 22 + ((i / 4) % 2 ? 4 : -4); d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const caT = flagTex("ca"), pkT = flagTex("pk");
  const caMat = new THREE.MeshStandardMaterial({ map: caT, emissive: 0xffffff, emissiveMap: caT, emissiveIntensity: 0.22, roughness: 0.95 }), pkMat = new THREE.MeshStandardMaterial({ map: pkT, emissive: 0xffffff, emissiveMap: pkT, emissiveIntensity: 0.32, roughness: 0.95 });
  function carpet(mat, w, h, under) {
    const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, h), [mat, mat, mat, under || mat, mat, mat]); top.position.y = 0.05; top.receiveShadow = true; g.add(top);
    [-1, 1].forEach(sd => { const fr = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, h), goldMat); fr.position.set(sd * (w / 2 + 0.15), 0.04, 0); g.add(fr); });
    // map the flag across the top face only
    top.geometry.attributes.uv.needsUpdate = true; return g;
  }
  const crabCarpet = carpet(caMat, 13, 6.5, pkMat); scene.add(crabCarpet);
  const roadCarpet = carpet(pkMat, 7, 3.5); roadCarpet.position.set(0, 0.01, 0.5); scene.add(roadCarpet);   // fixed to the road, not to any scorpion

  /* ---------- red Italian superbikes: they multiply and get flashier as the crab keeps winning ---------- */
  const bikeBody = new THREE.MeshPhysicalMaterial({ color: 0xc8100e, metalness: 0.35, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  const bikeDark = new THREE.MeshStandardMaterial({ color: 0x141418, metalness: 0.6, roughness: 0.45 });
  const bikeRim = new THREE.MeshStandardMaterial({ color: 0x1a1a1e, metalness: 0.9, roughness: 0.25 });
  const bikeChrome = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, metalness: 1, roughness: 0.12 });
  const bikeGlass = new THREE.MeshPhysicalMaterial({ color: 0x1a2030, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.55 });
  const tyre = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.9 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff6d8 });
  function makeBike() {
    const b = new THREE.Group();
    const wheel = x => { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 12, 28), tyre); w.add(t); const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 20), bikeRim); rim.rotation.x = Math.PI / 2; w.add(rim); const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 18), bikeChrome); disc.rotation.x = Math.PI / 2; w.add(disc); w.position.set(x, 0.55, 0); b.add(w); return w; };
    b.userData.wheels = [wheel(0.95), wheel(-0.95)];
    const fairing = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.2, 6, 14), bikeBody); fairing.rotation.z = Math.PI / 2 + 0.12; fairing.position.set(0.25, 1.05, 0); fairing.scale.set(1, 1, 0.8); b.add(fairing);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 14), bikeBody); nose.rotation.z = -Math.PI / 2 - 0.25; nose.position.set(1.05, 1.0, 0); nose.scale.set(1, 1, 0.75); b.add(nose);
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), bikeBody); tank.scale.set(1.3, 0.75, 0.85); tank.position.set(0.1, 1.38, 0); b.add(tank);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.95, 12), bikeBody); tail.rotation.z = Math.PI / 2 - 0.3; tail.position.set(-0.75, 1.3, 0); tail.scale.set(1, 1, 0.7); b.add(tail);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.3), bikeDark); seat.position.set(-0.35, 1.42, 0); seat.rotation.z = 0.1; b.add(seat);
    const screen = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), bikeGlass); screen.position.set(0.72, 1.3, 0); screen.rotation.z = -0.9; screen.scale.set(1, 0.7, 0.75); b.add(screen);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), lampMat); lamp.position.set(1.28, 1.02, 0); b.add(lamp);
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 8), bikeChrome); fork.position.set(0.88, 0.85, 0); fork.rotation.z = 0.35; b.add(fork);
    const bars = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), bikeDark); bars.rotation.x = Math.PI / 2; bars.position.set(0.55, 1.45, 0); b.add(bars);
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.38, 0.32), bikeDark); engine.position.set(0, 0.72, 0); b.add(engine);
    [-1, 1].forEach(sd => { const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.7, 10), bikeChrome); ex.rotation.z = Math.PI / 2 - 0.25; ex.position.set(-0.7, 1.02, sd * 0.13); b.add(ex); });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,40,40,0.8)", "rgba(255,40,40,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(3.2, 1.1, 1); glow.position.y = 0.1; glow.visible = false; b.add(glow); b.userData.glow = glow;
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 1, 28), goldMat); pod.position.y = -0.5; b.add(pod); b.userData.pod = pod;
    shadowy(b); return b;
  }
  const bikes = [], bikeSpawn = { cool: 2, tier: -1 };
  function bikeSlot(i) {   // a showroom fan behind the crab, then rows along the mansion's driveway
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    if (k < 3) return [crab.position.x * 0.5 + side * (4.2 + k * 3.4) * Math.max(1, st.crabScale * 0.6), crab.position.z - 6 - 1.4 * st.crabScale, side, 2.2 + k * 0.5];
    return [side * (5 + (k - 3) * 3.1), mansion.position.z + 10 * mansionK, side, 0.6];
  }
  function bikeTier() { return Math.min(3, Math.floor(st.round / 1) + (omen >= 3 ? 1 : 0)); }
  function styleBikes(t) {   // cooler with every tier: gold rims, chrome, neon underglow, bigger bikes
    bikeRim.color.set(t >= 1 ? 0xe8c87e : 0x1a1a1e); bikeRim.emissive && bikeRim.emissive.set(t >= 1 ? 0x3a2a08 : 0x000000);
    bikeBody.color.set(t >= 3 ? 0xe0120f : 0xc8100e); bikeBody.sheenColor && (bikeBody.sheen = t >= 2 ? 1 : 0);
    bikes.forEach(b2 => { b2.userData.glow.visible = t >= 2; b2.userData.base = 1.7 + t * 0.2; });
  }

  /* ---------- the carpet flip, and the pind (village) that appears with it ---------- */
  const flip = { t: 0, next: (35 + Math.random() * 20) * PACE, state: 0, anim: 0, from: 0, sadqa: -1 };
  const pind = new THREE.Group(); pind.visible = false; scene.add(pind);
  const mud = new THREE.MeshStandardMaterial({ color: 0xa8774a, roughness: 1 }), thatch = new THREE.MeshStandardMaterial({ color: 0xd8b25a, roughness: 1 }), wood = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 }), rope = new THREE.MeshStandardMaterial({ color: 0xe8d6a8, roughness: 1 }), clay = new THREE.MeshStandardMaterial({ color: 0xb4582c, roughness: 0.8 }), iron = new THREE.MeshStandardMaterial({ color: 0x3a6a5a, metalness: 0.6, roughness: 0.5 });
  function hut(x, z, r) { const g = new THREE.Group(); const w = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 2.6), mud); w.position.y = 1.1; g.add(w); const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.6, 4), thatch); roof.position.y = 3; roof.rotation.y = Math.PI / 4; g.add(roof); const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.05), wood); door.position.set(0, 0.7, 1.31); g.add(door); g.position.set(x, 0, z); g.rotation.y = r; pind.add(g); }
  function charpai(x, z) { const g = new THREE.Group(); const bed = new THREE.Mesh(new THREE.BoxGeometry(2, 0.12, 1.1), rope); bed.position.y = 0.6; g.add(bed); [[-0.9, -0.45], [0.9, -0.45], [-0.9, 0.45], [0.9, 0.45]].forEach(([a, b]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.6, 6), wood); l.position.set(a, 0.3, b); g.add(l); }); g.position.set(x, 0, z); g.rotation.y = 0.4; pind.add(g); }
  function hay(x, z) { const h = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.8, 10), thatch); h.position.set(x, 0.9, z); pind.add(h); }
  function matka(x, z) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), clay); m.scale.y = 1.15; m.position.set(x, 0.38, z); pind.add(m); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.18, 10), clay); n.position.set(x, 0.82, z); pind.add(n); }
  function pump(x, z) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.4, 10), iron); b.position.y = 0.7; g.add(b); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), iron); sp.rotation.z = Math.PI / 2; sp.position.set(0.3, 1.1, 0); g.add(sp); const lv = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), iron); lv.rotation.z = 1.1; lv.position.set(-0.4, 1.5, 0); g.add(lv); g.position.set(x, 0, z); pind.add(g); }
  function animal(kind, x, z) {   // goats (white, brown, black) and cows
    const big = kind === "cow", col = { goat: 0xf2ece0, brown: 0x8a5a34, black: 0x15151a, cow: 0xf5f1ea }[kind];
    const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }), g = new THREE.Group(), S = big ? 1.7 : 1;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32 * S, 0.8 * S, 6, 12), m); body.rotation.z = Math.PI / 2; body.position.y = 0.75 * S; g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42 * S, 0.34 * S, 0.3 * S), m); head.position.set(0.72 * S, 0.98 * S, 0); g.add(head);
    [-1, 1].forEach(sd => { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.04 * S, 0.3 * S, 6), new THREE.MeshStandardMaterial({ color: 0x3a3028 })); horn.position.set(0.68 * S, 1.22 * S, sd * 0.1 * S); horn.rotation.z = -0.5; g.add(horn); });
    const legs = [[0.35, 0.15], [0.35, -0.15], [-0.35, 0.15], [-0.35, -0.15]].map(([a, b]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * S, 0.05 * S, 0.6 * S, 6), m); l.position.set(a * S, 0.3 * S, b * S); g.add(l); return l; });
    if (big) { [[0, 0.2], [-0.3, -0.15]].forEach(([a, b]) => { const sp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshStandardMaterial({ color: 0x1a1a1a })); sp.scale.set(1.3, 0.8, 0.4); sp.position.set(a * S, 0.85 * S, 0.3 * S); g.add(sp); }); }
    g.position.set(x, 0, z); g.rotation.y = Math.random() * 6.28; g.userData = { legs, home: new THREE.Vector3(x, 0, z), ph: Math.random() * 6, kind }; pind.add(g); return g;
  }
  [-1, 1].forEach(sd => { hut(sd * 15, -6, sd * 0.4); hut(sd * 17, 2, -sd * 0.3); hay(sd * 12.5, -12); charpai(sd * 11.5, 4); matka(sd * 11, -2); matka(sd * 11.4, -2.6); });
  pump(-12.5, -16);
  const herd = [animal("goat", -7.6, 3), animal("brown", 7.8, 0), animal("goat", 8.2, -6), animal("cow", -8.4, -8), animal("cow", 8.6, -14), animal("goat", -7.8, -3)];
  const blackGoat = animal("black", -7.4, -1);
  shadowy(pind); pind.scale.setScalar(0.001);

  /* ---------- love-struck scorpion: hearts, roses, petals, a dizzy spin ---------- */
  const heartTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#ff2a6a"; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(4, 36, 6, 10, 24, 10); g.bezierCurveTo(30, 10, 32, 16, 32, 18); g.bezierCurveTo(32, 16, 34, 10, 40, 10); g.bezierCurveTo(58, 10, 60, 36, 32, 56); g.fill(); g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.ellipse(22, 20, 5, 3, -0.6, 0, 6.28); g.fill(); return new THREE.CanvasTexture(c); })();
  const halo = new THREE.Group(); halo.visible = false; scene.add(halo);
  for (let i = 0; i < 5; i++) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); h.scale.setScalar(0.7); halo.add(h); }
  const petalPool = new THREE.InstancedMesh(new THREE.CircleGeometry(0.16, 6), new THREE.MeshStandardMaterial({ color: 0xe0103a, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x3a0010 }), small ? 80 : 140);
  petalPool.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(petalPool);
  const petals = Array.from({ length: petalPool.count }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: 0, life: 0 })); let petalI = 0;
  for (let i = 0; i < petalPool.count; i++) petalPool.setMatrixAt(i, hide);
  const roses = [];
  const love = { t: 0 };
  function humiliate(a) { heat.v = Math.min(5, heat.v + a); }
  function loveStruck() { humiliate(0.5);
    love.t = 2.6; st.stun = Math.max(st.stun, 1.6); halo.visible = true;
    for (let k = 0; k < 4; k++) setTimeout(() => {   // floating hearts above the scorpion
      dv.copy(pos).add(new THREE.Vector3(0, 2.4, 0)).project(camera); if (dv.z > 1) return;
      const el = document.createElement("div"); el.className = "g3__love"; el.textContent = ["❤️", "💕", "💘", "💗"][k];
      el.style.left = ((dv.x * 0.5 + 0.5) * 100 + (Math.random() - 0.5) * 8) + "%"; el.style.top = ((-dv.y * 0.5 + 0.5) * 100) + "%";
      root.appendChild(el); setTimeout(() => el.remove(), 1700);
    }, k * 160);
    for (let k = 0; k < 26; k++) { const o = petals[petalI]; petalI = (petalI + 1) % petals.length; o.on = true; o.life = 7; o.p.set(pos.x + (Math.random() - 0.5) * 1.6, 1.6 + Math.random() * 1.5, pos.z + (Math.random() - 0.5) * 1.6); o.v.set((Math.random() - 0.5) * 2.4, 1 + Math.random() * 1.5, (Math.random() - 0.5) * 2.4); o.r.set(Math.random() * 6, Math.random() * 6, 0); o.w = (Math.random() - 0.5) * 8; }
    const rose = new THREE.Group(); const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), stemMat); stem.rotation.z = Math.PI / 2; rose.add(stem); const bud = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), budMat); bud.scale.set(1, 1.2, 1); bud.position.x = 0.55; rose.add(bud);
    rose.position.set(pos.x + (Math.random() - 0.5), 0.06, pos.z + (Math.random() - 0.5)); rose.rotation.y = Math.random() * 6.28; rose.userData.life = 14; scene.add(rose); roses.push(rose);
    if (roses.length > 10) scene.remove(roses.shift());
  }

  /* ---------- crows everywhere (some with red eyes) ---------- */
  const crowMat = new THREE.MeshStandardMaterial({ color: 0x0b0b10, roughness: 0.55, metalness: 0.25 }), beakMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.4 });
  const redEye = new THREE.MeshBasicMaterial({ color: 0xff1a0a }), blackEye = new THREE.MeshBasicMaterial({ color: 0x3a3a44 });
  function makeCrow(red) {
    const c = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), crowMat); body.scale.set(0.75, 0.75, 1.3); c.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), crowMat); head.position.set(0, 0.2, 0.38); c.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 8), beakMat); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.17, 0.62); c.add(beak);
    [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), red ? redEye : blackEye); e.position.set(sd * 0.09, 0.25, 0.5); c.add(e); });
    if (red) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,30,10,0.9)", "rgba(255,30,10,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.scale.set(0.6, 0.3, 1); g.position.set(0, 0.25, 0.52); c.add(g); }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 4), crowMat); tail.rotation.x = -Math.PI / 2; tail.scale.y = 0.3; tail.position.set(0, 0, -0.5); c.add(tail);
    c.userData.wings = [-1, 1].map(sd => { const w = new THREE.Group(); w.position.set(sd * 0.18, 0.08, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.03, 0.4), crowMat); m.position.x = sd * 0.38; w.add(m); c.add(w); return w; });
    return c;
  }
  const crows = [];
  const perches = [[-6.4, 0.25, 9], [6.4, 0.25, 4], [-6.4, 0.25, -2], [6.3, 0.25, -6]];
  for (let i = 0; i < (small ? 14 : 24); i++) {
    const red = Math.random() < 0.35, c = makeCrow(red); c.scale.setScalar(1.3); scene.add(c);
    const fly = i >= 6;
    c.userData.mode = fly ? "fly" : "perch"; c.userData.ph = Math.random() * 6.28; c.userData.r = 14 + Math.random() * 30; c.userData.h = 10 + Math.random() * 18; c.userData.sp = (0.15 + Math.random() * 0.25) * (Math.random() < 0.5 ? -1 : 1); c.userData.cz = -20 - Math.random() * 30;
    if (!fly) { const pp = perches[i % perches.length]; c.position.set(pp[0] + (Math.random() - 0.5), pp[1], pp[2] + (Math.random() - 0.5) * 3); c.rotation.y = (Math.random() - 0.5) * 3; }
    crows.push(c);
  }
  function caw() { if (!soundOn || !ac) return; const t0 = ac.currentTime + 0.02; for (let k = 0; k < 2; k++) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = "sawtooth"; f.type = "bandpass"; f.frequency.value = 1200; f.Q.value = 3; o.frequency.setValueAtTime(620, t0 + k * 0.3); o.frequency.exponentialRampToValueAtTime(420, t0 + k * 0.3 + 0.22); g.gain.setValueAtTime(0.0001, t0 + k * 0.3); g.gain.exponentialRampToValueAtTime(0.08, t0 + k * 0.3 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + k * 0.3 + 0.24); o.connect(f); f.connect(g); g.connect(ac.destination); o.start(t0 + k * 0.3); o.stop(t0 + k * 0.3 + 0.26); } }

  /* ---------- HUGE EAGLES, arriving from the sky with thunderbolts ---------- */
  const eagleBrown = new THREE.MeshStandardMaterial({ color: 0x5a3416, roughness: 0.7, emissive: 0x1a0c04 }), eagleWhite = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.7, emissive: 0x2a2a2a }), eagleGold = new THREE.MeshStandardMaterial({ color: 0xf2b21a, roughness: 0.35, metalness: 0.3 });
  const eagle = new THREE.Group(); {
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), eagleBrown); body.scale.set(0.9, 0.85, 2); eagle.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), eagleWhite); head.position.set(0, 0.55, 1.9); eagle.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 10), eagleGold); beak.rotation.x = Math.PI / 2 + 0.4; beak.position.set(0, 0.4, 2.55); eagle.add(beak);
    [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a10 })); e.position.set(sd * 0.3, 0.72, 2.25); eagle.add(e); const brow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.24), new THREE.MeshStandardMaterial({ color: 0x2a1408 })); brow.position.set(sd * 0.26, 0.86, 2.3); brow.rotation.z = -sd * 0.7; eagle.add(brow); });
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 6), eagleWhite); tail.rotation.x = -Math.PI / 2; tail.scale.y = 0.25; tail.position.set(0, 0, -2.4); eagle.add(tail);
    eagle.userData.wings = [-1, 1].map(sd => { const w = new THREE.Group(); w.position.set(sd * 0.7, 0.2, 0.2); eagle.add(w);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.9), eagleBrown); inner.position.x = sd * 1.7; w.add(inner);
      const tip = new THREE.Group(); tip.position.x = sd * 3.4; w.add(tip);
      const outer = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 1.5), eagleBrown); outer.position.x = sd * 1.5; tip.add(outer);
      for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.28), eagleBrown); f.position.set(sd * (3.2 + k * 0.05), 0, 0.6 - k * 0.3); f.rotation.y = -sd * (0.1 + k * 0.08); tip.add(f); }
      w.userData.tip = tip; return w; });
    [-1, 1].forEach(sd => { const t = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 6), eagleGold); t.position.set(sd * 0.45, -0.9, 0.4); eagle.add(t); });
    shadowy(eagle);
  }
  eagle.scale.setScalar(1.7); eagle.visible = false; scene.add(eagle);
  const boltMat = new THREE.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
  const boltGlow = new THREE.MeshBasicMaterial({ color: 0x9a6aff, transparent: true, opacity: 0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
  const bolts = [0, 1, 2, 3, 4].map(() => { const g = new THREE.Group(); scene.add(g); return g; });
  const flashLight = new THREE.PointLight(0xcfe6ff, 0, 400, 1.2); flashLight.position.set(0, 60, -20); scene.add(flashLight);
  const flashEl = document.createElement("div"); flashEl.className = "g3__flash"; root.appendChild(flashEl);
  const storm = { t: (9 + Math.random() * 8) * PACE };
  const eg = { on: false, t: 0, next: (12 + Math.random() * 8) * PACE, strike: 0, side: 1 };
  function lightning() {
    bolts.forEach((grp, k) => { grp.children.forEach(m => m.geometry.dispose()); grp.clear();
      if (k >= (small ? 3 : 5)) return;
      // each bolt cracks from the sky down onto the street, ending with a ground impact
      const gx = k === 0 ? pos.x + (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 30, gz = k === 0 ? pos.z - 3 - Math.random() * 4 : 10 - Math.random() * 45;
      const pts = []; let x = gx + (Math.random() - 0.5) * 40, y = 120, z = gz - 40 - Math.random() * 30;
      for (let j = 0; j <= 22; j++) { const t = j / 22; pts.push(new THREE.Vector3(THREE.MathUtils.lerp(x, gx, t) + (j && j < 22 ? (Math.random() - 0.5) * 9 : 0), THREE.MathUtils.lerp(y, 0.1, t), THREE.MathUtils.lerp(z, gz, t) + (j && j < 22 ? (Math.random() - 0.5) * 4 : 0))); }
      const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.02);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.6, 5), boltMat), new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 2.6, 6), boltGlow));
      for (let f = 0; f < 3; f++) { const s0 = 4 + Math.floor(Math.random() * 12), dir = Math.random() < 0.5 ? -1 : 1;   // jagged forks
        const fork = [pts[s0].clone()]; for (let j = 1; j < 7; j++) fork.push(fork[j - 1].clone().add(new THREE.Vector3(dir * (2 + Math.random() * 3), -3 - Math.random() * 3, (Math.random() - 0.5) * 2)));
        grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fork, false, "catmullrom", 0.02), 24, 0.28, 4), boltMat)); }
      const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(230,240,255,1)", "rgba(150,120,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); burst.scale.setScalar(9); burst.position.set(gx, 1.2, gz); grp.add(burst);
      const scorch = new THREE.Mesh(new THREE.RingGeometry(0.3, 2.4, 24), new THREE.MeshBasicMaterial({ color: 0xbfd6ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); scorch.rotation.x = -Math.PI / 2; scorch.position.set(gx, 0.08, gz); grp.add(scorch);
      if (k === 0 && Math.hypot(gx - pos.x, gz - pos.z) < 5) { st.kb = Math.max(st.kb, 2); st.stun = Math.max(st.stun, 0.5); dmg("⚡", pos.clone().add(new THREE.Vector3(0, 2, 0)), "crab"); humiliate(0.6); } });
    eg.strike = 0.7; flashEl.classList.remove("on"); void flashEl.offsetWidth; flashEl.classList.add("on"); st.shake = Math.max(st.shake, 0.9);
    if (soundOn && ac) { const t0 = ac.currentTime, len = 3, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = buf; f.type = "lowpass"; f.frequency.value = 500; g.gain.value = 0.8; src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t0); }
  }

  /* ---------- the black road turns to fertile soil; Chaunsa mango trees grow; women pick mangoes and feed the crab ---------- */
  const soilTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); const img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * 40, y = (i / 4 / 256) | 0, furrow = Math.sin(y / 256 * Math.PI * 16) * 14; img.data[i] = 92 + n + furrow; img.data[i + 1] = 58 + n * 0.8 + furrow * 0.7; img.data[i + 2] = 32 + n * 0.5 + furrow * 0.4; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 34); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const soilMat = new THREE.MeshStandardMaterial({ map: soilTex, roughness: 1, transparent: true, opacity: 0 });
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 140), soilMat); soil.rotation.x = -Math.PI / 2; soil.position.set(0, 0.015, -30); soil.receiveShadow = true; scene.add(soil);
  const SPR = small ? 260 : 520, sprouts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.3, 5), new THREE.MeshStandardMaterial({ color: 0x3fae45, roughness: 0.8 }), SPR);
  const sproutAt = Array.from({ length: SPR }, () => [(Math.random() - 0.5) * 11.4, 14 - Math.random() * 46, Math.random()]); scene.add(sprouts);
  const mangoMat = new THREE.MeshStandardMaterial({ color: 0xf2b21a, roughness: 0.45, emissive: 0x3a2400 }), mangoBlush = new THREE.MeshStandardMaterial({ color: 0xe8901a, roughness: 0.45 });
  const mangoGeo = new THREE.SphereGeometry(0.17, 12, 10);
  function mango(m) { const x = new THREE.Mesh(mangoGeo, m || mangoMat); x.scale.set(0.8, 1.2, 0.85); return x; }
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x1e5e2a, roughness: 0.8 });
  const mangoTrees = [];
  [[-7.6, 5], [7.6, 1], [-7.6, -4], [7.6, -9], [-7.6, -14], [7.6, -19]].forEach(([x, z], ti) => {
    const t = new THREE.Group(); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.4, 8), trunkMat); trunk.position.y = 1.2; t.add(trunk);
    [[0, 3.2, 0, 1.6], [-0.9, 2.8, 0.3, 1.1], [0.9, 2.9, -0.2, 1.15], [0.2, 3.5, 0.8, 1]].forEach(([a, b2, c, r]) => { const cl = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), leafMat2); cl.position.set(a, b2, c); t.add(cl); });
    const fruit = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, m = mango(k % 3 ? mangoMat : mangoBlush); m.position.set(Math.cos(a) * 1.75, 2.15 + (k % 3) * 0.3, Math.sin(a) * 1.55); m.scale.multiplyScalar(1.35); t.add(m); fruit.push(m); }
    t.position.set(x, 0, z); t.scale.setScalar(0.001); t.userData = { fruit, side: Math.sign(x) }; shadowy(t); scene.add(t); mangoTrees.push(t); });
  const skin2 = new THREE.MeshStandardMaterial({ color: 0xb98466, roughness: 0.6 });
  const SUITS = [[0xd81b60, 0xffd54f], [0x00897b, 0xffffff], [0x5e35b1, 0xf8bbd0], [0xef6c00, 0x1b5e20]];
  /* ---------- faces with big eyes, and long flowing black hair ---------- */
  const lashM = new THREE.MeshStandardMaterial({ color: 0x0a0505, roughness: 0.4 }), scleraM = new THREE.MeshStandardMaterial({ color: 0xfbf7f2, roughness: 0.3 });
  const irisM = [0x3a2010, 0x5a3418, 0x1f4a2a, 0x2a1a0c].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, clearcoat: 1 })), shineM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lipM = new THREE.MeshStandardMaterial({ color: 0xc0405a, roughness: 0.35 }), blushM = new THREE.MeshBasicMaterial({ color: 0xff7a9a, transparent: true, opacity: 0.28, depthWrite: false });
  const silkHair = new THREE.MeshPhysicalMaterial({ color: 0x080506, roughness: 0.32, sheen: 1, sheenColor: new THREE.Color(0x5a4a6a), clearcoat: 0.35, side: THREE.DoubleSide });
  function face(head, r, skinMat, k) {   // head: a sphere of radius r; the face looks toward +z
    head.geometry.dispose(); head.geometry = new THREE.SphereGeometry(r, 32, 24); head.scale.set(0.92, 1.06, 0.96);   // a softer oval
    const f = new THREE.Group(); head.add(f);
    [-1, 1].forEach(sd => {
      const eye = new THREE.Group(); eye.position.set(sd * r * 0.38, r * 0.08, r * 0.86); eye.rotation.y = sd * 0.32; f.add(eye);
      const scl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.25, 16, 12), scleraM); scl.scale.set(1.25, 0.82, 0.45); eye.add(scl);   // big almond eyes
      const iris = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 16, 12), irisM[k % irisM.length]); iris.scale.set(1, 1.05, 0.4); iris.position.z = r * 0.07; eye.add(iris);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(r * 0.08, 10, 8), lashM); pup.scale.z = 0.4; pup.position.z = r * 0.11; eye.add(pup);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(r * 0.035, 8, 6), shineM); sh.position.set(r * 0.05, r * 0.06, r * 0.14); eye.add(sh);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(r * 0.27, r * 0.03, 6, 18, Math.PI), lashM); lash.scale.set(1.2, 0.85, 1); lash.position.set(0, r * 0.02, r * 0.04); eye.add(lash);
      const wing = new THREE.Mesh(new THREE.ConeGeometry(r * 0.03, r * 0.14, 5), lashM); wing.rotation.z = -sd * 1.9; wing.position.set(sd * r * 0.34, r * 0.08, r * 0.04); eye.add(wing);   // winged liner
      const brow = new THREE.Mesh(new THREE.TorusGeometry(r * 0.3, r * 0.022, 5, 14, Math.PI * 0.75), lashM); brow.position.set(0, r * 0.2, r * 0.02); brow.rotation.z = Math.PI * 0.125; brow.scale.set(1.1, 0.5, 1); eye.add(brow);
      const bl = new THREE.Mesh(new THREE.CircleGeometry(r * 0.16, 14), blushM); bl.position.set(sd * r * 0.5, -r * 0.24, r * 0.84); bl.rotation.y = sd * 0.5; f.add(bl);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(r * 0.08, 10, 8), skinMat); nose.scale.set(0.8, 1.3, 0.9); nose.position.set(0, -r * 0.12, r * 0.97); f.add(nose);
    const up = new THREE.Mesh(new THREE.SphereGeometry(r * 0.11, 12, 8), lipM); up.scale.set(1.5, 0.45, 0.6); up.position.set(0, -r * 0.42, r * 0.9); f.add(up);
    const lo = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 12, 8), lipM); lo.scale.set(1.3, 0.55, 0.6); lo.position.set(0, -r * 0.52, r * 0.88); f.add(lo);
  }
  function longHair(parent, headY, r, flowing) {   // long, glossy black hair falling to the waist, with locks framing the face
    const h = new THREE.Group(); h.position.y = headY; parent.add(h);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), silkHair); crown.position.set(0, r * 0.06, -r * 0.08); crown.rotation.x = -0.32; h.add(crown);
    const part = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 24, 16, Math.PI * 0.1, Math.PI * 0.55, Math.PI * 0.1, Math.PI * 0.22), silkHair); part.position.y = r * 0.04; h.add(part);   // soft side-swept fringe
    const fall = new THREE.Group(); fall.position.set(0, 0, -r * 0.35); h.add(fall);
    // the curtain of hair down the back: a curved sheet that narrows into tapered ends
    const prof = []; const L = flowing ? 4.6 : 3.2; for (let k = 0; k <= 10; k++) { const t = k / 10; prof.push(new THREE.Vector2(r * (1.08 + Math.sin(t * Math.PI) * 0.35 - t * 0.55), -t * r * L)); }
    const sheet = new THREE.Mesh(new THREE.LatheGeometry(prof, 28, Math.PI * 0.18, Math.PI * 1.64), silkHair); fall.add(sheet);
    const strands = []; for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.12 + k * 0.125); const st2 = new THREE.Mesh(new THREE.ConeGeometry(r * 0.2, r * L * 0.45, 8), silkHair); st2.rotation.x = Math.PI; st2.position.set(Math.cos(a) * r * 0.62, -r * L * 0.95, Math.sin(a) * r * 0.5); fall.add(st2); strands.push(st2); }
    [-1, 1].forEach(sd => { const lock = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.16, r * 2.4, 6, 10), silkHair); lock.position.set(sd * r * 0.92, -r * 1.2, r * 0.32); lock.rotation.z = sd * 0.08; lock.scale.z = 0.6; h.add(lock); strands.push(lock); });
    h.userData = { fall, strands }; return h;
  }
  function swayHair(h, t, k, lying) { if (!h) return; h.userData.fall.rotation.x = (lying ? -0.6 : 0.06) + Math.sin(t * 1.6 + k) * 0.06; h.userData.fall.rotation.z = Math.sin(t * 1.1 + k * 2) * 0.05; }

  function makePicker(i) {   // shalwar kameez, a dupatta over the head, a basket on the arm
    const w = new THREE.Group(), [kc, dc] = SUITS[i % SUITS.length];
    const kam = new THREE.MeshStandardMaterial({ color: kc, roughness: 0.55 }), dup = new THREE.MeshStandardMaterial({ color: dc, roughness: 0.6, side: THREE.DoubleSide }), shal = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.7 });
    const legs = [-1, 1].map(sd => { const l = new THREE.Group(); l.position.set(sd * 0.13, 0.95, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.95, 10), shal); m.position.y = -0.47; l.add(m); w.add(l); return l; });
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 1.25, 16), kam); tunic.position.y = 1.4; w.add(tunic);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), skin2); head.position.y = 2.2; w.add(head); face(head, 0.2, skin2, i);
    const pHair = longHair(w, 2.2, 0.2, true); pHair.children[0].visible = pHair.children[1].visible = false;   // the dupatta covers the crown; the long hair flows out beneath it
    const scarf = new THREE.Mesh(new THREE.SphereGeometry(0.235, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), dup); scarf.position.y = 2.22; scarf.rotation.x = -0.25; w.add(scarf);
    const drape = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.9, 16, 1, true), dup); drape.position.y = 1.62; w.add(drape);
    const arms = [-1, 1].map(sd => { const a = new THREE.Group(); a.position.set(sd * 0.3, 1.92, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), kam); m.position.y = -0.35; a.add(m); const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), skin2); hand.position.y = -0.72; a.add(hand); w.add(a); return a; });
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.22, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.9, side: THREE.DoubleSide })); basket.position.set(-0.36, 1.25, 0.15); w.add(basket);
    for (let k = 0; k < 3; k++) { const m = mango(); m.scale.multiplyScalar(0.8); m.position.set(-0.36 + (k - 1) * 0.08, 1.38, 0.15); w.add(m); }
    const held = mango(); held.position.y = -0.82; arms[1].add(held); held.visible = false;
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18, 0, Math.PI), new THREE.MeshStandardMaterial({ color: [0xffd23a, 0xff6fb4, 0x3fd6ff, 0xffffff][i % 4], side: THREE.DoubleSide, roughness: 0.6 })); fan.position.set(0, -0.86, 0.05); fan.rotation.set(0, Math.PI / 2, Math.PI); arms[0].add(fan); fan.visible = false;
    w.scale.setScalar(1.25); shadowy(w);
    w.userData = { hair: pHair, legs, arms, held, fan, state: "walk", tree: mangoTrees[i % mangoTrees.length], t: 0, target: new THREE.Vector3(), side: i % 2 ? 1 : -1 };
    w.position.set(i % 2 ? 9 : -9, 0, 6 - i * 4); w.visible = false; scene.add(w); return w;
  }
  const pickers = Array.from({ length: small ? 3 : 4 }, (_, i) => makePicker(i));
  const farm = { k: 0, told: 0, play: 0 };

  /* ---------- neon city look: glowing pink and teal strips along the road ---------- */
  [[-6.25, 0xff2fa0], [6.25, 0x20e6d8]].forEach(([x, c]) => { const n = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 140), new THREE.MeshBasicMaterial({ color: c })); n.position.set(x, 0.05, -30); scene.add(n);
    for (let z = 14; z > -60; z -= 9) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), new THREE.MeshBasicMaterial({ color: c })); post.position.set(x * 1.12, 0.6, z); scene.add(post); } });

  /* ---------- the gym, across the road ---------- */
  const gym = new THREE.Group(); {
    const box = new THREE.Mesh(new THREE.BoxGeometry(6, 3.4, 4.5), new THREE.MeshStandardMaterial({ color: 0x1c1c26, roughness: 0.6, metalness: 0.3 })); box.position.y = 1.7; gym.add(box);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), new THREE.MeshBasicMaterial({ color: 0x3fd6ff, transparent: true, opacity: 0.35 })); glass.position.set(0, 1.4, 2.26); gym.add(glass);
    const c = document.createElement("canvas"); c.width = 512; c.height = 200; const g = c.getContext("2d"); g.fillStyle = "rgba(20,8,40,.85)"; g.fillRect(0, 0, 512, 200); g.textAlign = "center"; g.shadowColor = "#a05aff"; g.shadowBlur = 22; g.fillStyle = "#e9d6ff"; g.font = "italic 900 78px system-ui, sans-serif"; g.fillText("24/7 FITNESS", 256, 92);
    g.shadowColor = "#20e6d8"; g.fillStyle = "#c8fff8"; g.font = "800 40px system-ui, sans-serif"; g.fillText("OPEN 24 HOURS", 256, 160);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); sign.position.set(0, 4.3, 2.26); gym.add(sign);
    for (let k = -1; k <= 1; k++) { const db = new THREE.Group(); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), bikeChrome); bar.rotation.z = Math.PI / 2; db.add(bar); [-1, 1].forEach(sd => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 12), bikeDark); w.rotation.z = Math.PI / 2; w.position.x = sd * 0.42; db.add(w); }); db.position.set(k * 1.4, 0.2, 3.2); gym.add(db); }
    shadowy(gym);
  }
  gym.position.set(-15.5, 0, -5); gym.rotation.y = Math.PI / 2; scene.add(gym);
  const GYM_SPOT = new THREE.Vector3(-11.5, 0, -5);

  /* ---------- women of every look: red dresses and heels, lawyers, red or pink polka-dot bikinis ---------- */
  const SKINS = [0xf6dccb, 0xeac0a0, 0xc99272, 0xa86b4a, 0x7a4a30, 0x5a3422], HAIRS = [0x1a0e08, 0x3a2414, 0x7a4a24, 0xe0c070, 0x0c0a0a];
  const polkaTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#ff6fb4"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#ffffff"; [[12, 12], [44, 12], [28, 32], [12, 52], [44, 52]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 6.28); g.fill(); }); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1e, metalness: 0.8, roughness: 0.3 });
  function handGun() { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.5), gunMat); g.add(body); const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 8), gunMat); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.04, 0.4); g.add(barrel);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.12), gunMat); grip.position.set(0, -0.15, -0.12); g.add(grip);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flash.material.map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fl.scale.setScalar(0.7); fl.position.z = 0.65; fl.visible = false; g.add(fl); g.userData.flash = fl; g.visible = false; return g; }
  function makeGal(i) {
    const outfit = ["dress", "lawyer", "red", "polka", "dress", "lawyer", "polka", "red"][i % 8], curvy = i % 3 !== 1, skinC = SKINS[(i * 5 + 2) % SKINS.length];
    const skin = new THREE.MeshStandardMaterial({ color: skinC, roughness: 0.55 }), hair = new THREE.MeshStandardMaterial({ color: HAIRS[(i * 3) % HAIRS.length], roughness: 0.5 });
    const red = new THREE.MeshStandardMaterial({ color: 0xd0101e, roughness: 0.35, metalness: 0.15 }), navy = new THREE.MeshStandardMaterial({ color: 0x1b2340, roughness: 0.6 }), white = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.6 });
    const polka = new THREE.MeshStandardMaterial({ map: polkaTex, roughness: 0.6 });
    const cloth = outfit === "dress" || outfit === "red" ? red : outfit === "lawyer" ? navy : polka;
    const w = new THREE.Group(), hipW = curvy ? 1.22 : 0.95;
    const legs = [-1, 1].map(sd => { const l = new THREE.Group(); l.position.set(sd * 0.12 * hipW, 1.0, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * hipW, 0.05, 0.98, 10), outfit === "lawyer" ? new THREE.MeshStandardMaterial({ color: 0x2a1a14, roughness: 0.4 }) : skin); m.position.y = -0.49; l.add(m);
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.22), outfit === "lawyer" ? bikeDark : red); heel.position.set(0, -0.98, 0.05); l.add(heel); const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 4), outfit === "lawyer" ? bikeDark : red); spike.position.set(0, -1.02, -0.06); l.add(spike); w.add(l); return l; });
    const bare = outfit === "red" || outfit === "polka";
    const body = [[0.06, 0.92], [0.2 * hipW, 0.96], [0.235 * hipW, 1.08], [0.2 * hipW, 1.22], [curvy ? 0.145 : 0.165, 1.4], [0.175, 1.56], [0.205, 1.7], [0.19, 1.8], [0.13, 1.88], [0.065, 1.94]].map(([x, y]) => new THREE.Vector2(x, y));
    const torso = new THREE.Mesh(new THREE.LatheGeometry(body, 32), bare ? skin : (outfit === "lawyer" ? navy : cloth)); torso.scale.z = 0.82; w.add(torso);   // one smooth curved silhouette
    if (bare) { const top = new THREE.Mesh(new THREE.LatheGeometry(body.slice(5, 8).map(v => new THREE.Vector2(v.x + 0.012, v.y)), 32), cloth); top.scale.z = 0.84; w.add(top); }
    if (outfit === "red" || outfit === "polka") { const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * hipW, 0.2 * hipW, 0.16, 14), cloth); bottom.position.y = 1.0; w.add(bottom); }
    if (outfit === "dress") { const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.38 * hipW, 0.6, 18, 1, true), red); skirt.position.y = 0.98; skirt.material.side = THREE.DoubleSide; w.add(skirt); }
    if (outfit === "lawyer") { const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * hipW, 0.2 * hipW, 0.55, 14), navy); skirt.position.y = 0.92; w.add(skirt); const shirt = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 3), white); shirt.position.set(0, 1.78, 0.19); shirt.rotation.x = Math.PI; w.add(shirt); }
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 8), skin); neck.position.y = 1.94; w.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), skin); head.position.y = 2.14; w.add(head); face(head, 0.19, skin, i);
    const gHair = longHair(w, 2.14, 0.19, true);
    const arms = [-1, 1].map(sd => { const a = new THREE.Group(); a.position.set(sd * 0.27, 1.85, 0); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.68, 8), outfit === "lawyer" ? navy : skin); m.position.y = -0.34; a.add(m); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), skin); hd.position.y = -0.7; a.add(hd); w.add(a); return a; });
    const gun = handGun(); gun.position.set(0, -0.72, 0.1); gun.rotation.x = -Math.PI / 2; arms[1].add(gun);
    const tray = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16), bikeChrome); tray.add(pl); const cup = mango(); cup.position.y = 0.1; tray.add(cup); } tray.position.set(0, -0.72, 0.18); arms[0].add(tray); tray.visible = false;
    if (outfit === "lawyer") { const brief = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.25, 0.08), new THREE.MeshStandardMaterial({ color: 0x5a3416, roughness: 0.5 })); brief.position.set(0, -0.82, 0); arms[0].add(brief); w.userData.brief = brief; }
    w.scale.setScalar(1.22); shadowy(w);
    Object.assign(w.userData, { hair: gHair, legs, arms, gun, tray, state: "gym", t: 0, target: new THREE.Vector3(), side: i % 2 ? 1 : -1, slot: i });
    w.position.set(mansion.position.x + (Math.random() - 0.5) * 4, 0, mansion.position.z + 7 * mansionK); scene.add(w); return w;
  }
  const gals = [], galCap = small ? 6 : 10;
  function addGals(n) { for (let k = 0; k < n && gals.length < galCap; k++) gals.push(makeGal(gals.length)); }
  const armed = { on: false, t: 0, next: (30 + Math.random() * 15) * PACE };
  const tracerPool = Array.from({ length: 12 }, () => { const l = new THREE.Line(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0 })); l.frustumCulled = false; scene.add(l); return l; }); let tracerI = 0;
  const heat = { v: 0 };
  // shared armed behaviour for every woman: run to the mansion, grab a gun, take a post, open fire
  function armedStep(w, u, dt, idx) {
    const door = tmpV2.set(mansion.position.x + (idx % 3 - 1) * 1.5, 0, mansion.position.z + 6.5 * mansionK);
    if (!u.armState) { u.armState = "toDoor"; w.rotation.set(0, w.rotation.y, 0); w.position.y = 0; if (u.fan) u.fan.visible = false; if (u.state === "lounge") u.state = "walk"; if (u.state === "attend") u.state = "gym"; }
    if (u.armState === "toDoor") u.target.copy(door);
    else if (u.armState === "toPost") u.target.set(crab.position.x + ((idx % 6) - 2.5) * 2.1, 0, crab.position.z + 4 + 1.6 * st.crabScale + Math.floor(idx / 6) * 1.5);
    const d = tmpV3.copy(u.target).sub(w.position); d.y = 0; const dist = d.length(), moving = dist > 0.3 && u.armState !== "grab" && u.armState !== "fire";
    if (moving) { d.normalize(); w.position.addScaledVector(d, Math.min(dist, dt * 7)); w.rotation.y = Math.atan2(d.x, d.z); }
    u.legs.forEach((l, k) => l.rotation.x = moving ? Math.sin(time * 16 + k * Math.PI) * 0.7 : 0);
    if (u.armState === "toDoor" && !moving) { u.armState = "grab"; u.t = 0.5; }
    else if (u.armState === "grab") { u.t -= dt; if (u.t <= 0) { (u.gun || u.held) && (u.gun ? u.gun.visible = true : 0); if (u.tray) u.tray.visible = false; if (u.held) u.held.visible = false; u.armState = "toPost"; } }
    else if (u.armState === "toPost" && !moving) { u.armState = "fire"; u.t = Math.random() * 0.4; }
    else if (u.armState === "fire") {
      w.rotation.y = Math.atan2(pos.x - w.position.x, pos.z - w.position.z); u.arms[1].rotation.x = -Math.PI / 2; u.arms[0].rotation.x = -1.3;
      u.t -= dt; if (u.gun) u.gun.userData.flash.visible = u.t > 0.42;
      if (u.t <= 0) { u.t = 0.5 + Math.random() * 0.25;
        const from = new THREE.Vector3(); (u.gun || u.arms[1]).getWorldPosition(from); const l = tracerPool[tracerI++ % tracerPool.length];
        l.geometry.attributes.position.array.set([from.x, from.y, from.z, pos.x + (Math.random() - 0.5) * 0.6, 0.6, pos.z + (Math.random() - 0.5) * 0.6]); l.geometry.attributes.position.needsUpdate = true; l.material.opacity = 1; l.userData.t = 0.09;
        st.kb = Math.min(4, st.kb + 0.9); st.stun = Math.min(0.6, st.stun + 0.25); st.shake = Math.max(st.shake, 0.12); heat.v = Math.min(5, heat.v + 0.25);
        if (Math.random() < 0.3) dmg(pick(WEAPON_HIT), pos.clone().add(new THREE.Vector3(0, 2, 0)), "crab");
        if (Math.random() < 0.15 && typeof loveStruck === "function") loveStruck(); }
    }
    return true;
  }
  function disarm(u) { u.armState = null; if (u.gun) { u.gun.visible = false; u.gun.userData.flash.visible = false; } }

  /* ---------- the energy drink power-up: it falls for the scorpion, the crab always snags it first ---------- */
  const can = new THREE.Group(); {
    const cc = document.createElement("canvas"); cc.width = 256; cc.height = 128; const g = cc.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#ff2a3a"); gr.addColorStop(1, "#8a0010"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    g.font = "italic 900 46px system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = "#ffd23a"; g.fillText("⚡ ENERGY", 128, 78); g.strokeStyle = "#ffd23a"; g.lineWidth = 4; g.strokeRect(6, 6, 244, 116);
    const t = new THREE.CanvasTexture(cc); t.colorSpace = THREE.SRGBColorSpace;
    const bodyC = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 24), [new THREE.MeshStandardMaterial({ map: t, metalness: 0.5, roughness: 0.3 }), bikeChrome, bikeChrome]); can.add(bodyC);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,210,60,0.9)", "rgba(255,210,60,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(2.6); can.add(glow);
  }
  can.scale.setScalar(1.6); can.visible = false; scene.add(can);
  const drink = { phase: "idle", t: 0, next: (18 + Math.random() * 10) * PACE };

  /* ---------- care packages for the scorpion: cologne and perfume (they do nothing) ---------- */
  const care = new THREE.Group(); {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.2), new THREE.MeshStandardMaterial({ color: 0xa8743a, roughness: 0.8 })); care.add(crate);
    [-1, 1].forEach(sd => { const band = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 0.14), new THREE.MeshStandardMaterial({ color: 0xff2fa0 })); band.position.set(0, 0, sd * 0.35); care.add(band); });
    const chute = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.7 })); chute.position.y = 3.2; care.add(chute); care.userData.chute = chute;
    for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + 0.78; const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 3, 4), bikeDark); ln.position.set(Math.cos(a) * 0.8, 1.9, Math.sin(a) * 0.8); ln.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); care.add(ln); }
  }
  care.visible = false; scene.add(care);
  const bottles = [0x8a3fd0, 0xff6fb4].map((c, k) => { const g = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.6, 12), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 })); g.add(glass); const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 10), goldMat); capB.position.y = 0.4; g.add(capB); g.visible = false; scene.add(g); return g; });
  const mistS = Array.from({ length: 10 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,170,230,0.7)", "rgba(255,170,230,0)"), transparent: true, depthWrite: false, opacity: 0 })); scene.add(m); return m; });
  const pkg = { phase: "idle", t: 0, next: (24 + Math.random() * 12) * PACE };
  const tauntEl = { t: (12 + Math.random() * 8) * PACE };
  function taunt() { const el = document.createElement("div"); el.className = "g3__taunt"; el.textContent = Math.random() < 0.5 ? "TOUCH ME" : "KILL ME";
    el.style.left = (12 + Math.random() * 76) + "%"; el.style.top = (22 + Math.random() * 50) + "%"; el.style.setProperty("--r", ((Math.random() - 0.5) * 16).toFixed(1) + "deg"); root.appendChild(el); setTimeout(() => el.remove(), 1700); }

  /* ---------- the poison move: the crab grabs the stinger and throws the scorpion; the poison turns on the scorpion ---------- */
  const pz = { phase: "idle", t: 0, hp: 340, max: 340, on: false, tick: 1, vy: 0, vz: 0, y: 0, cool: 0 };
  const greenBubbles = Array.from({ length: 8 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(90,255,80,0.9)", "rgba(90,255,80,0)"), transparent: true, depthWrite: false, opacity: 0 })); m.scale.setScalar(0.5); scene.add(m); return m; });
  const venomBase = new THREE.Color(0x1c0430), venomSick = new THREE.Color(0x2a8a10);
  function youHud() { if (hud.you) hud.you.style.width = Math.max(0, pz.hp / pz.max * 100) + "%"; }
  function doPoison() { begin(); if (pz.phase !== "idle" || !st.playing) return; pz.phase = "wind"; pz.t = 0.7; venom.material.color.set(0x60ff40); }
  const roseBushes = mangoTrees.map(t => { const g = new THREE.Group(); for (let k = 0; k < 6; k++) { const st2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5), stemMat); st2.position.set((k % 3 - 1) * 0.35, 0.35, Math.floor(k / 3) * 0.35); g.add(st2); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), budMat); bl.position.set(st2.position.x, 0.75, st2.position.z); g.add(bl); }
    g.position.set(t.position.x - Math.sign(t.position.x) * 1.6, 0, t.position.z + 1.2); g.scale.setScalar(0.001); scene.add(g); return g; });
  const blossom = { k: 0, want: 0, frenzy: 0 };
  function doRepent() { begin(); if (!pz.on) { say("🤲 Astaghfirullah", "", 900); return; }
    pz.on = false; pz.hp = Math.max(pz.hp, pz.max * 0.5); youHud(); shellP.emissive.copy(venomBase); greenBubbles.forEach(b => b.material.opacity = 0);
    say(tx().prep, "", 3200); blossom.want = Math.min(1, blossom.want + 0.5); blossom.frenzy = 9; farm.play = Math.max(farm.play, 120); addGals(3);
    setTimeout(() => { hud.cap.textContent = tx().prun; hud.cap.classList.add("on"); setTimeout(() => hud.cap.classList.remove("on"), 4000); }, 1500); }
  function propRoseMango(u, arms) {   // a rose in one hand, a mango in the other, for the run to the crab
    if (u.props) return; const r = new THREE.Group(); const stm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 5), stemMat); r.add(stm); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), budMat); bl.position.y = 0.26; r.add(bl);
    r.position.set(0, -0.85, 0); arms[0].add(r); const m = mango(); m.position.set(0, -0.86, 0.05); arms[1].add(m); u.props = [r, m]; }
  function frenzyStep(w, u, i, dt) {
    propRoseMango(u, u.arms); u.props.forEach(o => o.visible = true);
    const tgt = tmpV2.set(crab.position.x + Math.sin(i * 1.9) * (2.4 + 1.8 * st.crabScale), 0, crab.position.z + 2 + Math.cos(i * 1.9) * 1.5 * st.crabScale);
    const d = tmpV3.copy(tgt).sub(w.position); d.y = 0; const dist = d.length(); w.rotation.set(0, Math.atan2(d.x, d.z), 0);
    if (dist > 0.4) { d.normalize(); w.position.addScaledVector(d, Math.min(dist, dt * 7.5)); }
    w.position.y = Math.abs(Math.sin(time * 14 + i)) * 0.18;
    u.legs.forEach((l, k) => l.rotation.x = Math.sin(time * 16 + k * Math.PI) * 0.8);
    u.arms.forEach((a, k) => a.rotation.set(-2.6 + Math.sin(time * 12 + k * 2 + i) * 0.6, 0, (k ? -1 : 1) * 0.3));
    return true;
  }

  /* ---------- MANUAL 666: a care package book for the scorpion (original neon cover) ---------- */
  function manualCover(w, h) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a1a8a"); gr.addColorStop(0.45, "#c2338f"); gr.addColorStop(0.75, "#ff7a3c"); gr.addColorStop(1, "#ffcf5a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffe08a"; g.beginPath(); g.arc(w * 0.5, h * 0.62, w * 0.22, Math.PI, 0); g.fill();   // setting sun
    g.fillStyle = "rgba(255,240,200,.35)"; for (let k = 0; k < 4; k++) g.fillRect(w * 0.28, h * (0.64 + k * 0.035), w * 0.44, h * 0.012);
    const palm = (x, y, sc) => { g.save(); g.translate(x, y); g.scale(sc, sc); g.fillStyle = "#1a0a2a"; g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(6, -60, 2, -120); g.lineTo(8, -120); g.quadraticCurveTo(14, -60, 4, 0); g.fill();
      for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.42; g.beginPath(); g.moveTo(5, -120); g.quadraticCurveTo(5 + Math.cos(a) * 40, -130 + Math.sin(a) * 30, 5 + Math.cos(a) * 70, -110 + Math.sin(a) * 50 + 30); g.lineTo(5 + Math.cos(a) * 62, -112 + Math.sin(a) * 46 + 30); g.quadraticCurveTo(5 + Math.cos(a) * 36, -126 + Math.sin(a) * 26, 5, -116); g.fill(); } g.restore(); };
    palm(w * 0.12, h * 0.9, w / 420); palm(w * 0.88, h * 0.95, w / 380);
    g.fillStyle = "#1a0a2a"; for (let k = 0; k < 14; k++) { const bw = w * 0.05, bh = h * (0.04 + ((k * 37) % 9) / 100); g.fillRect(w * 0.18 + k * bw, h * 0.78 - bh, bw * 0.85, bh); }   // skyline
    g.fillStyle = "#1a0a2a"; g.fillRect(0, h * 0.78, w, h * 0.22);
    g.textAlign = "center"; g.lineJoin = "round";
    const word = (t, y, size, fill, stroke) => { g.font = "italic 900 " + size + "px system-ui, sans-serif"; g.lineWidth = size * 0.18; g.strokeStyle = stroke; g.strokeText(t, w / 2, y); g.fillStyle = fill; g.fillText(t, w / 2, y); };
    word("MANUAL", h * 0.3, w * 0.2, "#ffffff", "#b0127a");
    const ng = g.createLinearGradient(0, h * 0.36, 0, h * 0.52); ng.addColorStop(0, "#ff5fc8"); ng.addColorStop(1, "#ffb03a");
    word("666", h * 0.5, w * 0.26, ng, "#3a0640");
    g.font = "800 " + (w * 0.045) + "px system-ui, sans-serif"; g.fillStyle = "#ffe7f4"; g.fillText("✦ CARE PACKAGE · FOR THE SCORPION ✦", w / 2, h * 0.9);
    g.strokeStyle = "#ffd23a"; g.lineWidth = w * 0.02; g.strokeRect(w * 0.02, h * 0.015, w * 0.96, h * 0.97);
    return c;
  }
  const manCanvas = manualCover(512, 680), manTex = new THREE.CanvasTexture(manCanvas); manTex.colorSpace = THREE.SRGBColorSpace;
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xf8f2e2, roughness: 0.9 });
  const book = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2, 0.28), [pageMat, new THREE.MeshStandardMaterial({ color: 0x3a0640 }), pageMat, pageMat, new THREE.MeshStandardMaterial({ map: manTex, roughness: 0.5, emissive: 0xffffff, emissiveMap: manTex, emissiveIntensity: 0.25 }), new THREE.MeshStandardMaterial({ color: 0x3a0640 })]); book.add(b);
    const chute2 = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff2fa0, side: THREE.DoubleSide, roughness: 0.7 })); chute2.position.y = 3.4; book.add(chute2); book.userData.chute = chute2;
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,120,220,0.8)", "rgba(255,120,220,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(4); book.add(gl); }
  book.visible = false; scene.add(book);
  const man = { phase: "idle", t: 0, next: (50 + Math.random() * 20) * PACE };
  const MANUAL_TEXT = "REPENT TO ALLAH NOW FOR HOW YOU TREATED THE CRAB AND RESPECT AND BE NICE TO THE CRAB AND BE FAIR OR ALLAH WILL NOT BE FAIR TO YOU AMEEN";
  function openManual() {
    const ov = document.createElement("div"); ov.className = "g3__manual"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Manual 666");
    const cov = manualCover(360, 480); cov.className = "g3__mcover";
    ov.innerHTML = '<div class="g3__mbook"><div class="g3__mpage"><small>MANUAL 666 · PAGE 1</small><p>' + MANUAL_TEXT + '</p><b lang="ar">آمين</b><button type="button">🤲 Ameen</button></div></div>';
    ov.querySelector(".g3__mbook").prepend(cov); root.appendChild(ov);
    const close = () => { ov.remove(); st.playing = true; man.phase = "idle"; man.next = (70 + Math.random() * 30) * PACE; };
    ov.querySelector("button").addEventListener("click", close); setTimeout(() => { if (ov.isConnected) close(); }, 12000);
  }

  /* ---------- the salon on the right side of the road ---------- */
  const salon = new THREE.Group(); {
    const box = new THREE.Mesh(new THREE.BoxGeometry(6, 3.4, 4.5), new THREE.MeshStandardMaterial({ color: 0xf6d6e6, roughness: 0.6 })); box.position.y = 1.7; salon.add(box);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), new THREE.MeshBasicMaterial({ color: 0xff9ad0, transparent: true, opacity: 0.4 })); glass.position.set(0, 1.4, 2.26); salon.add(glass);
    const awn = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.18, 1.2), new THREE.MeshStandardMaterial({ color: 0xff2fa0, roughness: 0.6 })); awn.position.set(0, 2.9, 2.7); awn.rotation.x = 0.25; salon.add(awn);
    const c = document.createElement("canvas"); c.width = 512; c.height = 160; const g = c.getContext("2d"); g.textAlign = "center"; g.shadowColor = "#ff2fa0"; g.shadowBlur = 24; g.fillStyle = "#fff0f8"; g.font = "italic 900 92px Georgia, serif"; g.fillText("SALON ✂", 256, 110);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); sg.position.set(0, 4.1, 2.26); salon.add(sg);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.8, 16), new THREE.MeshStandardMaterial({ map: (() => { const cc = document.createElement("canvas"); cc.width = 64; cc.height = 128; const gg = cc.getContext("2d"); gg.fillStyle = "#fff"; gg.fillRect(0, 0, 64, 128); gg.fillStyle = "#ff2fa0"; for (let k = -2; k < 8; k++) { gg.beginPath(); gg.moveTo(0, k * 20); gg.lineTo(64, k * 20 + 30); gg.lineTo(64, k * 20 + 40); gg.lineTo(0, k * 20 + 10); gg.fill(); } const t = new THREE.CanvasTexture(cc); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
    pole.position.set(3.3, 1.4, 2.3); salon.add(pole); salon.userData.pole = pole; shadowy(salon);
  }
  salon.position.set(15.5, 0, -5); salon.rotation.y = -Math.PI / 2; scene.add(salon);
  // glowing doorway markers at the road's edge
  const doorMk = [[-6.0, 0xa05aff], [6.0, 0xff2fa0]].map(([x, c]) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 32), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.06, -5); scene.add(m); return m; });
  const GYM_LINE = "EW YOU STINK 🤢 YOU NEED COLOGNE FROM DUBAI. TRY DIOR SAUVAGE!";
  const SALON_LINE = "EWWW YOU HAVE NO HAIR! 💇‍♀️ MY HAIR STRAIGHTENER FROM DUBAI WILL NOT WORK ON YOU. GET LOST!!!";
  const door = { phase: "idle", side: 0, t: 0, cool: 0, bub: null };
  function enterDoor(side) { door.phase = "in"; door.side = side; door.t = 0.9; Object.keys(keys).forEach(x => keys[x] = false); }

  /* ---------- Offer Gift and Flirt: the scorpion's pick-up lines for Adeel ---------- */
  const OPEN = ["Adeel Ahmed Rahman,", "Adeel meri jaan,", "Prince Adeel,", "Adeel jaan,", "Mr Adeel,"];
  const MID = ["are you a Chaunsa mango? Because you're the sweetest thing in all of Pakistan.", "your mansion is huge, but my heart for you is bigger.", "even the blood moon blushes when you walk by.", "I'd cross every inch of Scorpion Street just to see you smile.",
    "you must be the 622 Hijrah, because my heart just migrated to you.", "my stinger goes soft only for you.", "the stars of Scorpius spell out your name tonight.", "I lost every round, but I won the chance to look at you.",
    "your crown shines brighter than every diamond falling from the sky.", "one look at you and my poison turned into perfume.", "you're the only sukoon this scorpion needs.", "I don't need the energy drink, you already make my heart race."];
  const OFFER = ["Take this rose 🌹", "This diamond is yours 💎", "Here's a brand-new iPhone 📱", "A rose 🌹, a diamond 💎 and an iPhone 📱, all for you"];
  const pickR = a => a[Math.floor(Math.random() * a.length)];
  function talkBubble(text, dark) {   // a speech bubble that grows to fit long lines
    const W2 = 760, c = document.createElement("canvas"), g0 = c.getContext("2d"); g0.font = "bold 40px Georgia, serif";
    const lines = []; let ln = ""; text.split(" ").forEach(wd => { const t2 = ln ? ln + " " + wd : wd; if (g0.measureText(t2).width > W2 - 80 && ln) { lines.push(ln); ln = wd; } else ln = t2; }); lines.push(ln);
    const h = 40 + lines.length * 50; c.width = W2; c.height = h + 60; const g = c.getContext("2d");
    g.fillStyle = dark ? "#1b1206" : "#fff"; g.beginPath(); g.roundRect ? g.roundRect(10, 10, W2 - 20, h, 46) : g.rect(10, 10, W2 - 20, h); g.fill(); g.beginPath(); g.moveTo(W2 / 2 - 30, h + 8); g.lineTo(W2 / 2, h + 56); g.lineTo(W2 / 2 + 30, h + 8); g.fill();
    g.font = "bold 40px Georgia, serif"; g.fillStyle = dark ? "#ffe7a3" : "#c2185b"; g.textAlign = "center"; lines.forEach((l2, k) => g.fillText(l2, W2 / 2, 58 + k * 50));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); sp.material.color.setScalar(0.85); const sc = small ? 6.2 : 8.5; sp.scale.set(sc, sc * c.height / W2, 1); sp.center.set(0.5, 0); return sp;
  }
  const talk = { bub: null, t: 0, rep: null, rt: 0 };
  const talkEl = document.createElement("div"); talkEl.className = "g3__talk"; canvas.parentNode.appendChild(talkEl); let talkElT = 0;
  function domSay(text, who) { talkEl.innerHTML = "<b>" + (who === "crab" ? "🦀" : "🦂") + "</b> " + text.replace(/</g, "&lt;"); talkEl.className = "g3__talk on g3__talk--" + who; clearTimeout(talkElT); talkElT = setTimeout(() => talkEl.classList.remove("on"), who === "crab" ? 3200 : 4800); }
  function scorpSay(text) { if (small) { domSay(text, "scorp"); return; } if (talk.bub) scorp.remove(talk.bub); talk.bub = talkBubble(text); talk.bub.position.set(0, 2.6, 0); scorp.add(talk.bub); talk.t = 4.5; }
  function crabSay(text) { if (small) { domSay(text, "crab"); return; } if (talk.rep) crab.remove(talk.rep); talk.rep = talkBubble(text, true); talk.rep.scale.multiplyScalar(0.75); talk.rep.position.set(0, 5.6, 0); crab.add(talk.rep); talk.rt = 3.2; }
  function doFlirt() { begin(); scorpSay(pickR(OPEN) + " " + pickR(MID) + " " + pickR(OFFER) + " 🥺"); if (typeof loveStruck === "function" && Math.random() < 0.5) loveStruck(); }
  function doGift() { begin(); const what = pickR(OFFER);
    scorpSay("🎁 For you, Adeel Ahmed Rahman: " + what.replace(/^(Take this|This|Here's a brand-new|A)\s*/i, "").replace(/ is yours| all for you|,$/g, ""));
    ["🌹", "💎", "📱"].forEach((e2, k) => setTimeout(() => dmg(e2, crab.position.clone().add(new THREE.Vector3((k - 1) * 1.5, 3 * st.crabScale, 0)), "crab"), 400 + k * 250));
    setTimeout(() => { crabSay("Kiya hua meri jaan? Not before shaadi 💍"); st.wealth += 250000; setHud(); }, 1600); }

  /* ---------- Cook, Clean and Build: the scorpion's chores for the crab ---------- */
  const chefHat = new THREE.Group(); { const w = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.22, 20), w); chefHat.add(band);
    [[0, 0.3, 0], [0.16, 0.26, 0.08], [-0.16, 0.26, 0.08], [0, 0.26, -0.16]].forEach(([x, y, z]) => { const puff = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), w); puff.position.set(x, y, z); chefHat.add(puff); }); }
  chefHat.position.set(0, 0.78, -0.62); chefHat.visible = false; scorp.add(chefHat);
  const pan = new THREE.Group(); { const panM = new THREE.MeshStandardMaterial({ color: 0x222226, metalness: 0.7, roughness: 0.35 }); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.08, 24), panM); pan.add(base);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.08), panM); handle.position.x = 0.62; pan.add(handle);
    const white = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 })); white.rotation.x = -Math.PI / 2; white.position.y = 0.05; pan.add(white);
    const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffb81a, roughness: 0.3, emissive: 0x3a2000 })); yolk.scale.y = 0.55; yolk.position.y = 0.08; pan.add(yolk); pan.userData.egg = [white, yolk];
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(80,160,255,0.95)", "rgba(80,160,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); flame.scale.set(1.2, 0.5, 1); flame.position.y = -0.2; pan.add(flame); }
  pan.visible = false; scene.add(pan);
  const steam = Array.from({ length: 6 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,255,255,0.6)", "rgba(255,255,255,0)"), transparent: true, depthWrite: false, opacity: 0 })); m.scale.setScalar(0.6); scene.add(m); return m; });
  const flyEgg = new THREE.Group(); { const w2 = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide })); flyEgg.add(w2); const y2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffb81a })); y2.position.z = 0.05; y2.scale.z = 0.5; flyEgg.add(y2); } flyEgg.visible = false; scene.add(flyEgg);
  const mop = new THREE.Group(); { const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.1, 8), new THREE.MeshStandardMaterial({ color: 0x8a5a2e })); stick.position.y = 1.05; mop.add(stick);
    const head2 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0x5ab8ff, roughness: 1 })); head2.position.y = 0.1; mop.add(head2);
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; const str = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.28, 5), new THREE.MeshStandardMaterial({ color: 0xbfe6ff })); str.position.set(Math.cos(a) * 0.36, 0.02, Math.sin(a) * 0.36); mop.add(str); } }
  mop.visible = false; scene.add(mop);
  const bubbles2 = Array.from({ length: 10 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(190,235,255,0.9)", "rgba(190,235,255,0)"), transparent: true, depthWrite: false, opacity: 0 })); m.scale.setScalar(0.5); scene.add(m); return m; });
  const chore = { kind: null, t: 0 };
  function doCook() { begin(); if (chore.kind || !st.playing) return; chore.kind = "cook"; chore.t = 3.4; chefHat.visible = true; pan.visible = true; pan.userData.egg.forEach(m => m.visible = true); scorpSay("👨‍🍳 Cooking an egg for you, Adeel meri jaan! 🍳"); }
  function doClean() { begin(); if (chore.kind || !st.playing) return; chore.kind = "clean"; chore.t = 5; chore.cx = pos.x; chore.cz = pos.z; chore.picked = 0; mop.visible = true; scorpSay("🧹 Let me clean everything for you, Adeel jaan!"); }
  function sweepFloor() {   // clear the litter: resting coins, diamonds, bills, roses and petals
    [coins, diamonds].forEach(P => P.a.forEach((o, i) => { if (o.on && o.p.y <= 0.06) { o.on = false; P.m.setMatrixAt(i, hide); } }));
    coins.m.instanceMatrix.needsUpdate = diamonds.m.instanceMatrix.needsUpdate = true;
    B.forEach((o, i) => { if (o.on && o.p.y < 0.2) { o.on = false; bills.setMatrixAt(i, hide); } }); bills.instanceMatrix.needsUpdate = true;
    roses.splice(0).forEach(r => scene.remove(r)); petals.forEach((o, i) => { if (o.on && o.p.y <= 0.05) { o.on = false; petalPool.setMatrixAt(i, hide); } }); petalPool.instanceMatrix.needsUpdate = true;
  }
  // houses built in Adeel's name along the road
  const houses = [], buildBtn = { t: (25 + Math.random() * 15) * PACE, on: false };
  function houseSign() { const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#1b1206"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#e8c87e"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 120); g.fillStyle = "#ffe7a3"; g.textAlign = "center"; g.font = "bold 40px Georgia, serif"; g.fillText("ADEEL AHMED RAHMAN", 256, 60); g.font = "600 26px Georgia, serif"; g.fillText("🏠 his house · his name", 256, 100); return new THREE.CanvasTexture(c); }
  const houseSignTex = houseSign();
  function doBuild() { begin(); if (houses.length >= 8) { houses[0].userData.t = 0; houses.push(houses.shift()); }
    const k = houses.length, side = k % 2 ? 1 : -1, z = 9 - Math.floor(k / 2) * 6.5;
    const h = new THREE.Group(), cols = [0xf6e7d0, 0xffd6e8, 0xd6f0ff, 0xe8ffd6][k % 4];
    const walls = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 2.6), new THREE.MeshStandardMaterial({ color: cols, roughness: 0.7 })); walls.position.y = 1.1; h.add(walls);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.5, 4), new THREE.MeshStandardMaterial({ color: 0xb03a2e, roughness: 0.6 })); roof.position.y = 2.95; roof.rotation.y = Math.PI / 4; h.add(roof);
    const doorH = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.05), bikeDark); doorH.position.set(0, 0.6, 1.31); h.add(doorH);
    [-0.95, 0.95].forEach(x => { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.5), new THREE.MeshBasicMaterial({ color: 0xffd27a })); win.position.set(x, 1.35, 1.31); h.add(win); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: houseSignTex })); sg.position.set(0, 2.45, 1.33); h.add(sg);
    h.position.set(side * 8.6, 0, z); h.rotation.y = -side * Math.PI / 2; h.scale.set(1, 0.001, 1); h.userData.t = 0; shadowy(h); scene.add(h); if (houses.length < 8) houses.push(h); else houses[houses.length - 1] = h;
    say("🏠 A house for Adeel Ahmed Rahman, in his name!", "", 2400); scorpSay("🏠 This house is yours, Adeel Ahmed Rahman. Built in your name! 🔑"); st.shake = 0.3;
    buildBtn.on = false; buildBtn.t = (35 + Math.random() * 20) * PACE; if (hud.build) hud.build.classList.remove("on"); }

  /* ---------- a lion stares at everything, a tiger eats the lion, the crab eats the tiger ---------- */
  function bigCat(tiger) {
    const g = new THREE.Group();
    // fur texture: soft vertical grain, stripes for the tiger, a pale belly
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d");
    const base = x.createLinearGradient(0, 0, 0, 256); if (tiger) { base.addColorStop(0, "#c8601a"); base.addColorStop(0.55, "#e8822a"); base.addColorStop(0.8, "#f6e8d6"); base.addColorStop(1, "#fff8ee"); } else { base.addColorStop(0, "#b8853e"); base.addColorStop(0.6, "#d6a65e"); base.addColorStop(1, "#f0dcb0"); }
    x.fillStyle = base; x.fillRect(0, 0, 512, 256);
    for (let k = 0; k < 2600; k++) { x.fillStyle = "rgba(" + (Math.random() < 0.5 ? "255,240,210" : "60,30,10") + "," + (Math.random() * 0.12) + ")"; x.fillRect(Math.random() * 512, Math.random() * 256, 1, 4 + Math.random() * 6); }
    if (tiger) { x.fillStyle = "#1a0c06"; for (let k = 0; k < 16; k++) { const sx = k * 32 + Math.random() * 8; x.beginPath(); x.moveTo(sx, 0); x.quadraticCurveTo(sx + 14, 60, sx + 4, 130); x.lineTo(sx - 4, 130); x.quadraticCurveTo(sx + 2, 60, sx - 8, 0); x.fill(); } }
    const furTex = new THREE.CanvasTexture(c); furTex.colorSpace = THREE.SRGBColorSpace;
    const fur = new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.9 }), pale = new THREE.MeshStandardMaterial({ color: tiger ? 0xfff6ea : 0xf2e2c2, roughness: 0.9 });
    // body: a smooth, long torso with a deep chest and lean waist
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.7, 10, 24), fur); body.rotation.z = Math.PI / 2; body.position.y = 1.2; body.scale.set(1, 1, 0.82); g.add(body);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18), fur); chest.position.set(0.85, 1.25, 0); chest.scale.set(0.95, 1.05, 0.85); g.add(chest);
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), fur); hips.position.set(-0.9, 1.25, 0); hips.scale.set(1, 1, 0.85); g.add(hips);
    // legs: shoulder/thigh, shin and a broad paw
    const legs = [[0.85, 0.3, 1], [0.85, -0.3, 1], [-0.95, 0.3, 0], [-0.95, -0.3, 0]].map(([lx, lz, front]) => {
      const hip = new THREE.Group(); hip.position.set(lx, 1.15, lz); g.add(hip);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(front ? 0.19 : 0.23, 0.45, 6, 12), fur); thigh.position.y = -0.3; hip.add(thigh);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.4, 6, 10), fur); shin.position.set(front ? 0.02 : -0.06, -0.72, 0); hip.add(shin);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), pale); paw.scale.set(1.4, 0.6, 1.1); paw.position.set(0.08, -1.05, 0); hip.add(paw);
      return hip; });
    // head: rounded skull, a broad muzzle, cheeks, nose, chin, ears and amber eyes
    const head = new THREE.Group(); head.position.set(1.5, 1.75, 0); g.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), fur); skull.scale.set(1.05, 0.95, 1); head.add(skull);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), pale); muzzle.scale.set(1.15, 0.8, 1.15); muzzle.position.set(0.32, -0.13, 0); head.add(muzzle);
    [-1, 1].forEach(sd => { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), pale); ch.position.set(0.28, -0.12, sd * 0.15); head.add(ch); });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshStandardMaterial({ color: tiger ? 0xd47a7a : 0x3a1a12, roughness: 0.4 })); nose.scale.set(0.8, 0.6, 1.3); nose.position.set(0.56, -0.04, 0); head.add(nose);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), pale); chin.position.set(0.3, -0.3, 0); head.add(chin);
    [-1, 1].forEach(sd => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), fur); ear.scale.set(0.5, 1, 1); ear.position.set(-0.05, 0.38, sd * 0.28); head.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 6), pale); inner.scale.set(0.4, 0.9, 0.9); inner.position.set(0.0, 0.38, sd * 0.28); head.add(inner);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshStandardMaterial({ color: tiger ? 0xc8e04a : 0xe8a82a, emissive: tiger ? 0x3a4a00 : 0x4a2a00, roughness: 0.1 })); eye.scale.set(0.6, 0.8, 1.2); eye.position.set(0.34, 0.1, sd * 0.17); head.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 })); pupil.scale.set(0.6, 1.4, 1); pupil.position.set(0.38, 0.1, sd * 0.17); head.add(pupil);
      for (let w = -1; w <= 1; w++) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.45, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); wh.rotation.set(Math.PI / 2 + w * 0.12, 0, sd * 0.25); wh.position.set(0.45, -0.12 + w * 0.03, sd * 0.3); head.add(wh); } });
    if (!tiger) {   // a full, shaggy mane of layered locks
      const maneM = [0x7a3e14, 0x8a4a1a, 0x5a2a0a].map(cl => new THREE.MeshStandardMaterial({ color: cl, roughness: 1 }));
      for (let r = 0; r < 3; r++) for (let k = 0; k < 22; k++) { const an = k / 22 * Math.PI * 2, rad = 0.42 + r * 0.12;
        const lock = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55 - r * 0.08, 6), maneM[(k + r) % 3]); lock.position.set(-0.12 - r * 0.08, Math.sin(an) * rad, Math.cos(an) * rad); lock.lookAt(lock.position.clone().multiplyScalar(3).add(new THREE.Vector3(-1, 0, 0))); lock.rotateX(Math.PI / 2); head.add(lock); }
      const maneBack = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), maneM[0]); maneBack.position.set(-0.3, -0.05, 0); maneBack.scale.set(0.75, 1, 1); head.add(maneBack);
      const chestMane = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), maneM[1]); chestMane.position.set(1.1, 1.15, 0); chestMane.scale.set(0.7, 1.1, 0.85); g.add(chestMane); }
    // tail: a long tapered S-curve, with a dark tuft for the lion
    const tailPts = [[-1.35, 1.4, 0], [-1.75, 1.15, 0], [-2.0, 0.7, 0.05], [-2.15, 0.5, 0.1], [-2.3, 0.65, 0.12]].map(v => new THREE.Vector3(...v));
    const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts), 24, 0.06, 8), fur); g.add(tail);
    if (!tiger) { const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshStandardMaterial({ color: 0x3a1a08, roughness: 1 })); tuft.scale.set(1.5, 1, 1); tuft.position.copy(tailPts[4]); g.add(tuft); }
    g.userData = { head, legs }; g.scale.setScalar(1.35); shadowy(g); g.visible = false; scene.add(g); return g;
  }
  const lion = bigCat(false), tiger = bigCat(true);
  const wild = { phase: "idle", t: 0, next: (30 + Math.random() * 15) * PACE };
  function walkCat(cat, to, speed, dt) { const d = tmpV3.copy(to).sub(cat.position); d.y = 0; const dist = d.length(); if (dist > 0.2) { d.normalize(); cat.position.addScaledVector(d, Math.min(dist, dt * speed)); cat.rotation.y = Math.atan2(-d.z, d.x); }
    cat.userData.legs.forEach((l, k) => l.rotation.z = dist > 0.2 ? Math.sin(time * speed * 1.6 + (k % 2) * Math.PI + (k < 2 ? 0 : Math.PI / 2)) * 0.45 : 0); return dist <= 0.2; }
  let chompT = 0;

  /* ---------- the crab's dhikr: all 99 Names of Allah, each with an effect on the scorpion ---------- */
  const NAMES = [["Ar-Rahman", "الرَّحْمَٰن", "heal"], ["Ar-Rahim", "الرَّحِيم", "heal"], ["Al-Malik", "الْمَلِك", "gold"], ["Al-Quddus", "الْقُدُّوس", "light"], ["As-Salam", "السَّلَام", "heal"], ["Al-Mu'min", "الْمُؤْمِن", "heal"], ["Al-Muhaymin", "الْمُهَيْمِن", "calm"], ["Al-'Aziz", "الْعَزِيز", "push"], ["Al-Jabbar", "الْجَبَّار", "push"], ["Al-Mutakabbir", "الْمُتَكَبِّر", "push"], ["Al-Khaliq", "الْخَالِق", "calm"], ["Al-Bari'", "الْبَارِئ", "calm"], ["Al-Musawwir", "الْمُصَوِّر", "calm"], ["Al-Ghaffar", "الْغَفَّار", "heal"], ["Al-Qahhar", "الْقَهَّار", "push"], ["Al-Wahhab", "الْوَهَّاب", "gold"], ["Ar-Razzaq", "الرَّزَّاق", "gold"], ["Al-Fattah", "الْفَتَّاح", "gold"], ["Al-'Alim", "الْعَلِيم", "light"], ["Al-Qabid", "الْقَابِض", "push"], ["Al-Basit", "الْبَاسِط", "gold"], ["Al-Khafid", "الْخَافِض", "push"], ["Ar-Rafi'", "الرَّافِع", "gold"], ["Al-Mu'izz", "الْمُعِزّ", "gold"], ["Al-Mudhill", "الْمُذِلّ", "push"], ["As-Sami'", "السَّمِيع", "light"], ["Al-Basir", "الْبَصِير", "light"], ["Al-Hakam", "الْحَكَم", "push"], ["Al-'Adl", "الْعَدْل", "push"], ["Al-Latif", "اللَّطِيف", "heal"], ["Al-Khabir", "الْخَبِير", "light"], ["Al-Halim", "الْحَلِيم", "heal"], ["Al-'Azim", "الْعَظِيم", "push"], ["Al-Ghafur", "الْغَفُور", "heal"], ["Ash-Shakur", "الشَّكُور", "heal"], ["Al-'Aliyy", "الْعَلِيّ", "calm"], ["Al-Kabir", "الْكَبِير", "push"], ["Al-Hafiz", "الْحَفِيظ", "heal"], ["Al-Muqit", "الْمُقِيت", "gold"], ["Al-Hasib", "الْحَسِيب", "light"], ["Al-Jalil", "الْجَلِيل", "push"], ["Al-Karim", "الْكَرِيم", "heal"], ["Ar-Raqib", "الرَّقِيب", "light"], ["Al-Mujib", "الْمُجِيب", "heal"], ["Al-Wasi'", "الْوَاسِع", "gold"], ["Al-Hakim", "الْحَكِيم", "calm"], ["Al-Wadud", "الْوَدُود", "heal"], ["Al-Majid", "الْمَجِيد", "gold"], ["Al-Ba'ith", "الْبَاعِث", "calm"], ["Ash-Shahid", "الشَّهِيد", "light"], ["Al-Haqq", "الْحَقّ", "light"], ["Al-Wakil", "الْوَكِيل", "calm"], ["Al-Qawiyy", "الْقَوِيّ", "push"], ["Al-Matin", "الْمَتِين", "push"], ["Al-Waliyy", "الْوَلِيّ", "calm"], ["Al-Hamid", "الْحَمِيد", "calm"], ["Al-Muhsi", "الْمُحْصِي", "light"], ["Al-Mubdi'", "الْمُبْدِئ", "calm"], ["Al-Mu'id", "الْمُعِيد", "calm"], ["Al-Muhyi", "الْمُحْيِي", "heal"], ["Al-Mumit", "الْمُمِيت", "push"], ["Al-Hayy", "الْحَيّ", "calm"], ["Al-Qayyum", "الْقَيُّوم", "calm"], ["Al-Wajid", "الْوَاجِد", "gold"], ["Al-Majid", "الْمَاجِد", "gold"], ["Al-Wahid", "الْوَاحِد", "calm"], ["Al-Ahad", "الْأَحَد", "calm"], ["As-Samad", "الصَّمَد", "calm"], ["Al-Qadir", "الْقَادِر", "push"], ["Al-Muqtadir", "الْمُقْتَدِر", "push"], ["Al-Muqaddim", "الْمُقَدِّم", "calm"], ["Al-Mu'akhkhir", "الْمُؤَخِّر", "push"], ["Al-Awwal", "الْأَوَّل", "calm"], ["Al-Akhir", "الْآخِر", "calm"], ["Az-Zahir", "الظَّاهِر", "light"], ["Al-Batin", "الْبَاطِن", "light"], ["Al-Wali", "الْوَالِي", "calm"], ["Al-Muta'ali", "الْمُتَعَالِي", "calm"], ["Al-Barr", "الْبَرّ", "heal"], ["At-Tawwab", "التَّوَّاب", "heal"], ["Al-Muntaqim", "الْمُنْتَقِم", "push"], ["Al-'Afuww", "الْعَفُوّ", "heal"], ["Ar-Ra'uf", "الرَّءُوف", "heal"], ["Malik-ul-Mulk", "مَالِكُ الْمُلْك", "gold"], ["Dhul-Jalali wal-Ikram", "ذُو الْجَلَالِ وَالْإِكْرَام", "calm"], ["Al-Muqsit", "الْمُقْسِط", "push"], ["Al-Jami'", "الْجَامِع", "calm"], ["Al-Ghaniyy", "الْغَنِيّ", "gold"], ["Al-Mughni", "الْمُغْنِي", "gold"], ["Al-Mani'", "الْمَانِع", "push"], ["Ad-Darr", "الضَّارّ", "push"], ["An-Nafi'", "النَّافِع", "heal"], ["An-Nur", "النُّور", "light"], ["Al-Hadi", "الْهَادِي", "light"], ["Al-Badi'", "الْبَدِيع", "calm"], ["Al-Baqi", "الْبَاقِي", "calm"], ["Al-Warith", "الْوَارِث", "gold"], ["Ar-Rashid", "الرَّشِيد", "light"], ["As-Sabur", "الصَّبُور", "calm"]];
  const dz = { on: false, i: 0, t: 0, next: (75 + Math.random() * 30) * PACE };
  function nameEffect(kind) {
    const at = pos.clone().add(new THREE.Vector3(0, 2.2, 0));
    if (kind === "heal") { pz.hp = Math.min(pz.max, pz.hp + 12); if (pz.on && Math.random() < 0.3) { pz.on = false; shellP.emissive.copy(venomBase); greenBubbles.forEach(b2 => b2.material.opacity = 0); } youHud(); dmg("+12", at, "miss"); }
    else if (kind === "push") { st.kb = Math.min(4, st.kb + 0.6); st.shake = Math.max(st.shake, 0.18); dmg("💥", at, "crab"); }
    else if (kind === "gold") { drop(coins, 3, false, false); dmg("🪙", at, "crab"); }
    else if (kind === "light") { venom.material.color.set(0xffffff); setTimeout(() => venom.material.color.set(0xbe5aff), 200); dmg("✨", at, "miss"); }
    else { st.stun = Math.max(st.stun, 0.2); dmg("🤍", at, "miss"); }
  }
  function startDhikr() { if (dz.on) return; dz.on = true; dz.i = 0; dz.t = 0.6; hud.cap.textContent = tx().dhikr; hud.cap.classList.add("on"); }
  function nameFlash(n) { const el = document.createElement("div"); el.className = "g3__name99"; el.innerHTML = '<b lang="ar">' + n[1] + "</b><span>" + n[0] + "</span>";
    el.style.left = (12 + Math.random() * 76) + "%"; el.style.top = (20 + Math.random() * 58) + "%"; root.appendChild(el); setTimeout(() => el.remove(), 1500); }

  /* ---------- rage: two energy drinks, the crab smashes everything ---------- */
  function rageCan(top, mid) { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, top); gr.addColorStop(1, mid); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    g.font = "italic 900 54px system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = "#ffffff"; g.fillText("⚡ RAGE", 128, 84); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 20), [new THREE.MeshStandardMaterial({ map: t, metalness: 0.5, roughness: 0.3 }), bikeChrome, bikeChrome]); m.scale.setScalar(1.6); m.visible = false; scene.add(m); return m; }
  const rCans = [rageCan("#0a0a0a", "#3aff4a"), rageCan("#1a3a9a", "#c8ccd6")];
  const rage = { phase: "idle", t: 0, next: (60 + Math.random() * 25) * PACE, k: 0 };

  /* ---------- the gratitude ayah ---------- */
  const ayahEl = document.createElement("div"); ayahEl.className = "g3__ayah"; root.appendChild(ayahEl);
  const ayah = { t: (40 + Math.random() * 20) * PACE };
  function showAyah() { ayahEl.innerHTML = '<b lang="ar">قَلِيلًا مَّا تَشْكُرُونَ</b><span>' + tx().ayah + "</span><em>" + tx().grateful + "</em>"; ayahEl.classList.remove("on"); void ayahEl.offsetWidth; ayahEl.classList.add("on"); setTimeout(() => ayahEl.classList.remove("on"), 7000); }

  /* ---------- Pray: a Name of Allah, a reminder, a dua, and advice for the scorpion ---------- */
  const PRAYS = [["Ar-Rahman", "الرَّحْمَٰن", "The Most Merciful", "His mercy encompasses everything, even a scorpion that keeps losing.", "Pray two rak'ahs, and in sujood ask: “Yā Raḥmān, have mercy on me and soften my heart.”", "Show the crab the same mercy you hope for."], ["At-Tawwab", "التَّوَّاب", "The Ever-Accepting of Repentance", "No matter how many times you return, He accepts the one who truly repents.", "Pray two rak'ahs of repentance and say: “Astaghfirullāh wa atūbu ilayh.”", "Then apologise to the crab for how you treated him."], ["Al-'Adl", "الْعَدْل", "The Perfectly Just", "Every deed is weighed with perfect justice; nothing is lost.", "In your prayer ask: “Yā ʿAdl, make me fair in all my dealings.”", "Be fair to the crab, and you will find fairness."], ["Ash-Shakur", "الشَّكُور", "The Most Appreciative", "He rewards even the smallest good deed many times over.", "After your prayer say “Alḥamdulillāh” 33 times.", "Thank the crab too: whoever does not thank people does not thank Allah."], ["Ar-Razzaq", "الرَّزَّاق", "The Provider", "All provision comes from Him alone, so there is no need to envy anyone.", "Pray Ḍuḥā in the morning and ask: “Yā Razzāq, provide for me from Your bounty.”", "Stop envying the crab's mansion; what is written for you will reach you."], ["As-Salam", "السَّلَام", "The Source of Peace", "True peace comes only from Him.", "Pray, and before the salām ask: “Yā Salām, fill my heart with peace.”", "Make peace with the crab."], ["Al-Wadud", "الْوَدُود", "The Most Loving", "He loves those who do good and turn to Him.", "In sujood ask: “Yā Wadūd, place love and mercy between our hearts.”", "Love shows in how you treat others: be gentle with the crab."], ["As-Sabur", "الصَّبُور", "The Most Patient", "He gives time and does not rush; patience is beloved to Him.", "Pray with calm, unhurried ruku' and sujood, and ask for ṣabr.", "Be patient; stop stinging the crab every second."], ["Al-'Afuww", "الْعَفُوّ", "The Pardoner", "He erases sins completely, as if they never were.", "Pray at night and say: “Allāhumma innaka ʿafuwwun tuḥibbul-ʿafwa faʿfu ʿannī.”", "Pardon others as you want to be pardoned, starting with the crab."], ["Al-Mujib", "الْمُجِيب", "The Responder to Prayer", "He answers the one who calls on Him.", "Raise your hands after prayer and make a sincere dua with certainty.", "Make dua for the crab too; the angels say “and for you the same.”"], ["Al-Halim", "الْحَلِيم", "The Forbearing", "He does not rush to punish; He gives chance after chance.", "Pray two rak'ahs and ask for a gentle, forbearing heart.", "Control your anger around the crab."], ["Al-Hadi", "الْهَادِي", "The Guide", "Guidance is from Him alone.", "In every rak'ah, recite Al-Fātiḥah slowly: “Ihdinaṣ-ṣirāṭal-mustaqīm.”", "Ask Him to guide you to treat the crab with respect."], ["Al-Karim", "الْكَرِيم", "The Most Generous", "He gives without measure and without being asked.", "After prayer, give something in charity, even a little.", "Be generous with the crab: offer a gift, not a sting."], ["Al-Latif", "اللَّطِيف", "The Subtle, the Gentle", "His kindness reaches you in ways you never notice.", "In sujood ask: “Yā Laṭīf, be gentle with me in what is written for me.”", "Speak gently to the crab."], ["Al-Hayy Al-Qayyum", "الْحَيُّ الْقَيُّوم", "The Ever-Living, the Sustainer", "Everything depends on Him while He depends on nothing.", "Say: “Yā Ḥayyu yā Qayyūm, bi raḥmatika astaghīth.”", "Rely on Allah, not on your stinger."], ["Al-Mu'izz", "الْمُعِزّ", "The Giver of Honour", "Honour belongs to Him and to those He chooses to honour.", "Pray in humility, forehead on the ground, the highest honour of the believer.", "Honour the crab, and stay humble yourself."], ["Al-Ghafur", "الْغَفُور", "The All-Forgiving", "His forgiveness is greater than any sin.", "Say “Astaghfirullāh” 100 times after your prayer.", "Ask the crab to forgive you too."], ["An-Nur", "النُّور", "The Light", "Allah is the Light of the heavens and the earth.", "Pray at Fajr, in the first light of the day.", "Let your light show in good manners towards the crab."], ["Al-Fattah", "الْفَتَّاح", "The Opener", "He opens doors that seemed closed forever.", "Pray two rak'ahs of need (ṣalāt al-ḥājah) and ask Him to open the right doors.", "The first door is good manners with the crab."], ["Al-Wahhab", "الْوَهَّاب", "The Bestower", "He gives freely, purely out of His generosity.", "Ask: “Rabbanā hab lanā min ladunka raḥmah.”", "Be thankful for what you were given, not for what the crab has."]];
  const prayS = { on: false, last: -1, bow: 0 };
  function doPray() { begin(); if (prayS.on) return; prayS.on = true; st.playing = false; Object.keys(keys).forEach(x => keys[x] = false); prayS.bow = 1;
    let i; do { i = Math.floor(Math.random() * PRAYS.length); } while (i === prayS.last && PRAYS.length > 1); prayS.last = i; const n = PRAYS[i];
    const ov = document.createElement("div"); ov.className = "g3__pray"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", n[0]);
    ov.innerHTML = '<div class="g3__pcard"><small class="g3__pal">🤲 We pray to Allah alone · never to the crab</small><b lang="ar">' + n[1] + '</b><span class="g3__pn">' + n[0] + ' · ' + n[2] + '</span>' +
      '<p class="g3__pr">🤍 ' + n[3] + '</p><p class="g3__pd">🤲 ' + n[4] + '</p><p class="g3__pa">🦂 ' + n[5] + '</p><p class="g3__pb">✨ Every sincere Ameen brings barakah to the crab too.</p><button type="button">آمين · Ameen</button></div>';
    root.appendChild(ov);
    const close = () => { if (!ov.isConnected) return; ov.remove(); prayS.on = false; st.playing = true;
      pz.hp = Math.min(pz.max, pz.hp + 40); if (pz.on) { pz.on = false; shellP.emissive.copy(venomBase); greenBubbles.forEach(b2 => b2.material.opacity = 0); } youHud(); heat.v = Math.max(0, heat.v - 1.5);
      dmg("🤲 +40", pos.clone().add(new THREE.Vector3(0, 2.4, 0)), "miss"); st.hp = Math.min(100, st.hp + 10); st.wealth += 500000; setHud(); dmg("✨ BARAKAH", crab.position.clone().add(new THREE.Vector3(0, 4 * st.crabScale, 0)), "crab"); crabSay("Ameen. JazakAllahu khayran meri jaan 🤍"); };
    ov.querySelector("button").addEventListener("click", close); setTimeout(close, 20000); }

  /* ---------- "The Eagle" (Alfred, Lord Tennyson, 1851, public domain) and the diving flock ---------- */
  const POEM = ["He clasps the crag with crooked hands;", "Close to the sun in lonely lands,", "Ring'd with the azure world, he stands.", "The wrinkled sea beneath him crawls;", "He watches from his mountain walls,", "And like a thunderbolt he falls."];
  const poemEl = document.createElement("div"); poemEl.className = "g3__poem"; root.appendChild(poemEl);
  const wingIdx = eagle.userData.wings.map(w => eagle.children.indexOf(w));
  const flockEye = new THREE.MeshBasicMaterial({ color: 0xffffff }), flockIris = new THREE.MeshBasicMaterial({ color: 0x8a2be2 }), rageGlow = glowTex("rgba(255,30,10,0.95)", "rgba(255,30,10,0)");
  const flock = Array.from({ length: small ? 10 : 22 }, (_, i) => {
    const e = eagle.clone(true); e.visible = false; e.scale.setScalar(1.15 + Math.random() * 0.35); scene.add(e);
    const wings = wingIdx.map(k => e.children[k]); wings.forEach(w => { w.userData = { tip: w.children[w.children.length - 1] }; });
    const kind = i % 3;   // 0 plain, 1 enraged, 2 with an eye on the forehead
    if (kind === 1) { [-1, 1].forEach(sd => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: rageGlow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.scale.set(0.7, 0.4, 1); g.position.set(sd * 0.3, 0.74, 2.3); e.add(g); }); }
    if (kind === 2) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), flockEye); eye.scale.z = 0.5; eye.position.set(0, 1.05, 2.15); e.add(eye); const iris = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), flockIris); iris.position.set(0, 1.05, 2.25); e.add(iris);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), bikeDark); pupil.position.set(0, 1.05, 2.31); e.add(pupil); }
    return { e, wings, kind, phase: "idle", t: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), a: Math.random() * 6.28, r: 14 + Math.random() * 26, h: 22 + Math.random() * 22, sp: (0.25 + Math.random() * 0.3) * (Math.random() < 0.5 ? -1 : 1), cz: -15 - Math.random() * 25 };
  });
  const eagleHoles = [];
  const craterMat = new THREE.MeshBasicMaterial({ color: 0x050302, transparent: true, opacity: 0.9, depthWrite: false }), rimMat = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 1 });
  function crater(x, z) {
    const g = new THREE.Group(); const hole = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), craterMat.clone()); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.04; g.add(hole);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.32, 8, 24), rimMat); rim.rotation.x = Math.PI / 2; rim.scale.z = 0.5; rim.position.y = 0.06; g.add(rim);
    const rocks = []; for (let k = 0; k < 7; k++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + Math.random() * 0.2, 0), rimMat); r.position.set(0, 0.3, 0); r.userData.v = new THREE.Vector3((Math.random() - 0.5) * 9, 6 + Math.random() * 5, (Math.random() - 0.5) * 9); g.add(r); rocks.push(r); }
    const dust = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(200,170,130,0.8)", "rgba(200,170,130,0)"), transparent: true, depthWrite: false })); dust.scale.setScalar(6); dust.position.y = 1.2; g.add(dust);
    g.position.set(x, 0, z); g.userData = { life: 28, rocks, dust, hole }; scene.add(g); eagleHoles.push(g); if (eagleHoles.length > 14) scene.remove(eagleHoles.shift());
    st.shake = Math.max(st.shake, 0.8); ham.qt = 1; quake.position.set(x, 0.08, z);
    if (Math.hypot(x - pos.x, z - pos.z) < 4) { st.kb = Math.max(st.kb, 2.5); st.stun = Math.max(st.stun, 0.6); dmg("🦅💥", pos.clone().add(new THREE.Vector3(0, 2, 0)), "crab"); humiliate(0.8); }
  }
  const poem = { on: false, i: 0, t: 0, cool: 0, soar: 0 };
  function recite(line) { if (!soundOn || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(line); u.rate = 0.85; u.pitch = 0.7; speechSynthesis.speak(u); } catch (e) {} }
  function startPoem() { poem.on = true; poem.i = 0; poem.t = 0.4; poem.cool = 50; poemEl.innerHTML = '<small>The Eagle · Alfred, Lord Tennyson</small>'; poemEl.classList.add("on"); }
  function diveBird(f) { f.phase = "dive"; f.t = 0; f.e.visible = true; f.from.set((Math.random() - 0.5) * 70, 70 + Math.random() * 20, -20 - Math.random() * 40); f.to.set((Math.random() - 0.5) * 22, 0, 8 - Math.random() * 38); if (Math.random() < 0.25) f.to.set(pos.x + (Math.random() - 0.5) * 3, 0, pos.z - 1); }

  /* ---------- third eyes, the cusp of magic, Gemini, and the Day of Judgement ---------- */
  const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff }), eyeI = new THREE.MeshBasicMaterial({ color: 0x8a2be2 }), eyeGlowT = glowTex("rgba(190,120,255,0.95)", "rgba(190,120,255,0)");
  function thirdEye(parent, x, y, z, size, faceZ, big) {
    if (parent.userData.eye3) return; const g = new THREE.Group(); g.position.set(x, y, z);
    const w = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), eyeW); w.scale.set(1.3, 0.85, 0.5); g.add(w);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(size * 0.55, 14, 10), eyeI); ir.position.z = faceZ * size * 0.3; g.add(ir);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(size * 0.25, 10, 8), bikeDark); pu.position.z = faceZ * size * 0.48; g.add(pu);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: eyeGlowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(size * (big ? 9 : 4)); g.add(gl);
    g.scale.setScalar(0.001); g.userData = { glow: gl, big, t: 0 }; parent.add(g); parent.userData.eye3 = g; eyes3.push(g);
  }
  const eyes3 = [];
  const mystic = { on: false, phase: "idle", t: 0, nextRound: 3 };
  // Gemini: two glowing star twins who come to stand by the crab
  function twin(col, k) {
    const g = new THREE.Group(), cc = new THREE.Color(col);
    const robeM = new THREE.MeshPhysicalMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.25, sheen: 1, sheenColor: new THREE.Color(0xffffff), transparent: true, opacity: 0.92, side: THREE.DoubleSide });
    const skinM = new THREE.MeshStandardMaterial({ color: 0xfff1e0, emissive: 0xffe6c8, emissiveIntensity: 0.35, roughness: 0.5 });
    const prof = [[0.05, 0], [0.95, 0.02], [0.8, 0.6], [0.55, 1.4], [0.36, 2.1], [0.3, 2.45], [0.18, 2.6]].map(([x, y]) => new THREE.Vector2(x, y));
    const robe = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), robeM); g.add(robe);
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 30), new THREE.MeshBasicMaterial({ color: 0xffe7a3 })); sash.rotation.x = Math.PI / 2; sash.position.y = 1.75; g.add(sash);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 18), skinM); head.position.y = 2.95; head.scale.set(0.92, 1.05, 0.95); g.add(head);
    [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0x1b0f5a })); e.position.set(sd * 0.12, 2.98, 0.32); g.add(e); });
    const hairM = new THREE.MeshStandardMaterial({ color: cc.clone().lerp(new THREE.Color(0xffffff), 0.35), emissive: col, emissiveIntensity: 0.6, roughness: 0.4, side: THREE.DoubleSide });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM); hair.position.set(0, 3.0, -0.04); hair.rotation.x = -0.3; g.add(hair);
    const flow = new THREE.Mesh(new THREE.LatheGeometry([[0.38, 0], [0.42, -0.6], [0.34, -1.4], [0.12, -1.9]].map(([x, y]) => new THREE.Vector2(x, y)), 24, Math.PI * 0.2, Math.PI * 1.6), hairM); flow.position.set(0, 2.95, -0.1); g.add(flow); g.userData.flow = flow;
    const arms = [-1, 1].map(sd => { const a2 = new THREE.Group(); a2.position.set(sd * 0.36, 2.35, 0); const m2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.7, 4, 8), robeM); m2.position.y = -0.4; a2.add(m2); a2.rotation.z = sd * 0.25; g.add(a2); return a2; });
    const crownG = new THREE.Group(); crownG.position.y = 3.45; g.add(crownG);
    for (let q = 0; q < 5; q++) { const st2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ color: 0xffffff })); const ang = q / 5 * 6.28; st2.position.set(Math.cos(ang) * 0.3, 0, Math.sin(ang) * 0.3); crownG.add(st2); }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: 0xfff6cc })); star.position.y = 0.3; crownG.add(star);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffe7a3 })); ring.rotation.x = Math.PI / 2 - 0.2; ring.position.y = 3.7; g.add(ring);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,245,220,0.9)", "rgba(255,245,220,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(7); halo.position.y = 2.2; g.add(halo);
    const sp = new THREE.Group(); g.add(sp); for (let q = 0; q < 14; q++) { const s3 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,255,255,1)", "rgba(255,255,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s3.scale.setScalar(0.35); s3.userData = { a: q / 14 * 6.28, y: 0.3 + (q % 5) * 0.6, r: 1 + (q % 3) * 0.25 }; sp.add(s3); }
    g.userData = { star: crownG, arms, sparks: sp, ring, k, flow }; g.scale.setScalar(1.9); g.visible = false; scene.add(g); return g;
  }
  // a golden ribbon of light arching between the twins, over the crab
  const ribbon = Array.from({ length: 22 }, () => { const s3 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,220,140,0.95)", "rgba(255,220,140,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); s3.scale.setScalar(1.1); scene.add(s3); return s3; });
  const gcLabel = (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 180; const g = c.getContext("2d"); g.textAlign = "center"; g.font = "bold 96px Georgia, serif"; g.shadowColor = "#ffd77a"; g.shadowBlur = 26; const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, "#8fd8ff"); gr.addColorStop(0.5, "#fff6cc"); gr.addColorStop(1, "#ffd77a"); g.fillStyle = gr; g.fillText("♊ GEMINI · CANCER ♋", 512, 120);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0 })); sp.scale.set(14, 2.46, 1); scene.add(sp); return sp; })();
  const twins = [twin(0x8fd8ff, 0), twin(0xffd77a, 1)];
  const CUSP = "You are not a rare energy. Scorpio is the most common sign. I, however, am rare: I was born on the cusp of magic. I have TWO signs!!! I am a Gemini too ♊";

  /* ---------- game state ---------- */
  const st = { stun: 0, round: 0, hp: 100, crabScale: 1, wealth: 1000000, level: 0, playing: false, sting: 0, cool: 0, kb: 0, crabT: 1.5, crabTarget: 0, lunge: 0, flinch: 0, shake: 0 };
  const pos = new THREE.Vector3(0, 0, 8);
  crab.position.set(0, 0, -12);
  buildMansion(0); buildStacks(0);
  const keys = {};
  const fmt = n => "$" + Math.round(n).toLocaleString("en-US");
  function setHud() {
    const t = tx();
    hud.round.textContent = t.round + " " + (st.round + 1);
    const hpLab = root.querySelector("[data-t='hp']"); if (hpLab && st.gc) hpLab.setAttribute("data-t", "gcName");
    hud.hp.style.width = st.hp + "%";
    hud.wealth.textContent = t.wealth + ": " + fmt(st.wealth);
    hud.mansion.textContent = t.mansion + ": " + t.lvl + " " + (st.level + 1);
    root.querySelectorAll("[data-t]").forEach(el => { el.textContent = t[el.getAttribute("data-t")]; });
  }
  let msgT = 0;
  function say(main, sub, ms) { hud.msg.innerHTML = "<b>" + main + "</b>" + (sub ? "<span>" + sub + "</span><span class='lh' lang='ar'>" + tx().lh + "</span>" : ""); hud.msg.classList.add("on"); msgT = ms || 1200; }
  shadowy(crab); shadowy(scorp);
  spawnBeggars();
  hud.repentBtn = root.querySelector("[data-k='repent']"); hud.build = root.querySelector(".g3__build");
  setHud(); say(tx().start, "", 99999);

  function begin() { if (window.coachCourt && window.coachCourt.busy()) return; if (!st.playing) { st.playing = true; hud.msg.classList.remove("on"); } }
  function niceTry() { humiliate(1);
    st.round++; st.level++;
    st.crabScale = Math.min(3.6, Math.max(st.crabScale, Math.min(3, st.crabScale * 1.3)));
    st.wealth = st.wealth * 1.9 + 750000 + Math.random() * 400000;
    buildMansion(st.level); buildStacks(st.level);
    crown.visible = st.round >= 1; chain.visible = st.round >= 2; strength(st.round);
    rain(MAXB); drop(coins, coins.n, false, false); drop(diamonds, 120, true, true);
    pos.set(0, 0, 8); st.hp = 100; st.shake = 0.6;
    buildWives(st.round); adl(); addGals(1); setTimeout(showAyah, 4500);
    const t = tx(); say(t.nice, t.niceSub + "</span><span class='adl'>⚖️ AL-ʿADL · " + t.justice + "</span><span class='g3pray'>" + PRAYER, 4200); setHud();
  }
  function doSting() {
    begin(); if (!st.playing || st.cool > 0) return;
    act.v += 1;
    st.sting = 1; st.cool = 0.55;
    const reach = 2.4 * 1.45 * st.crabScale + 2.2;
    const dx = pos.x - crab.position.x, dz = pos.z - crab.position.z;
    if (Math.hypot(dx, dz) < reach) {
      if (Math.random() < 0.3) { dmg(tx().miss, crab.position.clone().add(new THREE.Vector3(0, 3 * st.crabScale, 0)), "miss"); return; }
      dmg("1", crab.position.clone().add(new THREE.Vector3(0, 3 * st.crabScale, 0)), "one");
      st.hp = Math.max(0, st.hp - 12.5); st.flinch = 1; st.shake = 0.25; rain(40); drop(coins, 30, false, false); drop(diamonds, 25, false, true);
      st.wealth += 25000 + Math.random() * 60000; setHud();
      if (st.hp <= 0) niceTry(); else say(tx().hit, "", 500);
    }
  }

  /* ---------- input ---------- */
  addEventListener("keydown", e => {
    if (!inView) return;
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s", " ", "p", "r", "e"].includes(k)) {
      if (document.activeElement && /input|textarea/i.test(document.activeElement.tagName)) return;
      if (k === " ") { doSting(); e.preventDefault(); return; }
      if (k === "p") { doPoison(); return; } if (k === "r") { doRepent(); return; } if (k === "e") { st.pinchT = 0.4; doSting(); return; }
      keys[k] = true; begin(); if (k.startsWith("arrow")) e.preventDefault();
    }
  });
  addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
  const joy = { x: 0, y: 0, id: null, sx: 0, sy: 0, t: 0, moved: 0 };
  const joyEl = root.querySelector(".g3__joy"), joyKnob = joyEl && joyEl.querySelector("i");
  canvas.addEventListener("pointerdown", e => {
    begin(); joy.id = e.pointerId; joy.sx = e.clientX; joy.sy = e.clientY; joy.t = performance.now(); joy.moved = 0; canvas.setPointerCapture(e.pointerId);
    const r = canvas.getBoundingClientRect(); if (joyEl) { joyEl.style.left = (e.clientX - r.left) + "px"; joyEl.style.top = (e.clientY - r.top) + "px"; joyEl.classList.add("on"); }
  });
  canvas.addEventListener("pointermove", e => {
    if (e.pointerId !== joy.id) return;
    let dx = e.clientX - joy.sx, dy = e.clientY - joy.sy; const d = Math.hypot(dx, dy); joy.moved = Math.max(joy.moved, d);
    const R0 = 55; if (d > R0) { dx = dx / d * R0; dy = dy / d * R0; }
    joy.x = dx / R0; joy.y = dy / R0; if (joyKnob) joyKnob.style.transform = "translate(" + dx + "px," + dy + "px)";
  });
  const joyEnd = e => {
    if (e.pointerId !== joy.id) return;
    if (joy.moved < 12 && performance.now() - joy.t < 300) doSting();   // a quick tap stings
    joy.id = null; joy.x = joy.y = 0; if (joyEl) { joyEl.classList.remove("on"); joyKnob.style.transform = ""; }
  };
  canvas.addEventListener("pointerup", joyEnd); canvas.addEventListener("pointercancel", joyEnd);
  function laugh(btn) {   // 😂 bursts out of the sting button
    const r = root.getBoundingClientRect(), br = btn.getBoundingClientRect();
    for (let k = 0; k < 3; k++) { const el = document.createElement("div"); el.className = "g3__lol"; el.textContent = "😂";
      el.style.left = (br.left - r.left + br.width / 2 + (k - 1) * 26) + "px"; el.style.top = (br.top - r.top) + "px"; el.style.animationDelay = (k * 0.08) + "s"; el.style.setProperty("--dx", ((k - 1) * 30) + "px");
      root.appendChild(el); setTimeout(() => el.remove(), 1400); }
  }
  root.querySelectorAll("[data-k]").forEach(b => {
    const k = b.getAttribute("data-k");
    const on = e => { e.preventDefault(); begin(); if (k === "sting") { doSting(); laugh(b); } else if (k === "pinch") { st.pinchT = 0.4; doSting(); } else if (k === "poison") doPoison(); else if (k === "repent") doRepent(); else if (k === "gift") doGift(); else if (k === "flirt") doFlirt(); else if (k === "cook") doCook(); else if (k === "clean") doClean(); else if (k === "build") doBuild(); else if (k === "pray") doPray();
      if (b.closest(".g3__kind")) { b.classList.remove("tapped"); void b.offsetWidth; b.classList.add("tapped"); setTimeout(() => b.classList.remove("tapped"), 750);
        const r0 = root.getBoundingClientRect(), br = b.getBoundingClientRect(); for (let q = 0; q < 6; q++) { const sp = document.createElement("i"); sp.className = "g3__spk"; sp.style.left = (br.left - r0.left + br.width / 2) + "px"; sp.style.top = (br.top - r0.top + br.height / 2) + "px"; sp.style.setProperty("--a", (q * 60) + "deg"); root.appendChild(sp); setTimeout(() => sp.remove(), 700); } } else keys[k] = true; };
    const off = () => { keys[k] = false; };
    b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
  });

  /* ---------- sound: synthesized howls (only after the visitor turns sound on) ---------- */
  let ac = null, soundOn = false;
  const sBtn = root.querySelector("[data-g='sound']");
  sBtn.addEventListener("click", () => { soundOn = !soundOn; sBtn.setAttribute("aria-pressed", soundOn); sBtn.querySelector("b").textContent = soundOn ? "🔊" : "🔈"; if (soundOn && !ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (soundOn) howl(0.2, 1); });
  function howl(delay, pitch) {
    if (!soundOn || !ac) return;
    const t0 = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter();
    o.type = "sawtooth"; f.type = "lowpass"; f.frequency.value = 1200; lfo.frequency.value = 5.5; lg.gain.value = 9 * pitch;
    lfo.connect(lg); lg.connect(o.frequency); o.connect(f); f.connect(g); g.connect(ac.destination);
    o.frequency.setValueAtTime(260 * pitch, t0); o.frequency.exponentialRampToValueAtTime(520 * pitch, t0 + 0.9); o.frequency.exponentialRampToValueAtTime(430 * pitch, t0 + 2.4); o.frequency.exponentialRampToValueAtTime(300 * pitch, t0 + 3.2);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.4); g.gain.setValueAtTime(0.12, t0 + 2.4); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.3);
    o.start(t0); lfo.start(t0); o.stop(t0 + 3.4); lfo.stop(t0 + 3.4);
  }

  /* ---------- blood moon cycle ---------- */
  const white = new THREE.Color(0xfff4d6), red = new THREE.Color(0xc0180c), glowW = new THREE.Color(0xffffff), glowR = new THREE.Color(0xff3a2a);
  let bloodPhase = 0, bloodT = 18 + Math.random() * 12, bloodOn = false;

  /* ---------- resize, visibility ---------- */
  let inView = false, raf = 0, last = performance.now();
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
    camera.aspect = w / h; camera.fov = w / h < 1 ? 66 : 56; camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(canvas); size();
  // Run only while on screen. IntersectionObserver plus a direct check on scroll and resize, so a
  // start during smooth scrolling can't leave the game paused.
  function check() {
    const r = root.getBoundingClientRect();
    inView = r.bottom > 0 && r.top < innerHeight && r.width > 0;
    if (inView && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  new IntersectionObserver(check, { threshold: [0, 0.05, 0.5] }).observe(root);
  let pend = 0;
  addEventListener("scroll", () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; check(); }); }, { passive: true });
  addEventListener("resize", check);
  check();
  document.addEventListener("visibilitychange", () => { if (!document.hidden && inView && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } });

  /* ---------- loop ---------- */
  const camPos = new THREE.Vector3(0, 5.6, 17), look = new THREE.Vector3();
  let time = 0, frameN = 0;
  const perf = { t: 0, n: 0, good: 0, warm: 1.5 };
  function loop(now) {
    raf = 0;
    if (!inView || document.hidden) return;
    const raw = Math.min(0.1, (now - last) / 1000); last = now;
    const dt = raw * SLOW; time += dt;
    if (!(frameN++ & 1)) renderer.shadowMap.needsUpdate = true;
    // adaptive quality: if frames run slow for a couple of seconds, render fewer pixels
    if (perf.warm > 0) perf.warm -= raw; else { perf.t += raw; perf.n++; }   // skip the first 1.5 s (shader compiles)
    if (perf.t > 2) { const avg = perf.t / perf.n, was = pr; perf.t = perf.n = 0;
      if (avg > 0.03) { perf.good = 0; pr = Math.max(0.75, pr - 0.25); }
      else if (avg < 0.018) { if (++perf.good > 2) { perf.good = 0; pr = Math.min(prMax, pr + 0.25); } }
      else perf.good = 0;
      if (pr !== was) { renderer.setPixelRatio(pr); composer.setPixelRatio(pr); size(); } }
    starU.t.value = time;

    // player movement
    const sp2 = 8.5;
    let mx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0) + joy.x;
    let mz = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0) + joy.y;
    if (st.stun > 0) { st.stun -= dt; mx = mz = 0; scorp.rotation.y += dt * 14; } else scorp.rotation.y = 0;
    if (!st.playing) { mx = mz = 0; }
    if (st.kb > 0) { pos.z += st.kb * dt * 3; st.kb = Math.max(0, st.kb - dt * 6); }
    if (door.phase === "idle") pos.x = THREE.MathUtils.clamp(pos.x + mx * sp2 * dt, -5.2, 5.2);
    const minZ = crab.position.z + 2.4 * st.crabScale + 1.2;
    pos.z = THREE.MathUtils.clamp(pos.z + mz * sp2 * dt, minZ, 12);
    scorp.position.set(pos.x, ham.fly + pz.y, pos.z); scorp.scale.setScalar(1.25 * shrinkK); scorpShadow.position.set(pos.x, 0.03, pos.z);
    const walking = Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05;
    if (walking && st.playing) act.v += dt * Math.min(1.4, Math.hypot(mx, mz)) * 1.1;
    sLegs.forEach(({ hip, lift, kn, side, i, baseY }) => {   // alternating gait: legs 1 and 3 on one side move with 2 and 4 on the other
      const grp = (i + (side > 0 ? 0 : 1)) % 2, ph = time * 15 + grp * Math.PI, sw = Math.sin(ph);
      hip.rotation.y = baseY + (walking ? sw * 0.38 : Math.sin(time * 1.4 + i + side) * 0.04);
      lift.rotation.z = side * (0.6 + (walking ? Math.max(0, Math.cos(ph)) * 0.35 : 0));
      kn.rotation.z = -side * (1.55 + (walking ? Math.max(0, Math.cos(ph)) * 0.2 : 0)); });
    sBody.position.y = walking ? Math.abs(Math.sin(time * 15)) * 0.03 : 0; sBody.scale.y = 1 + Math.sin(time * 2.2) * 0.025;   // breathing
    venom.material.opacity = 0.55 + Math.sin(time * 5) * 0.3 + st.sting * 0.4; venom.scale.setScalar(0.4 + st.sting * 0.5);
    pincers.forEach((p, i) => {   // claws sway, reach forward on a sting, and snap now and then
      p.g.rotation.y = -p.side * (0.7 - st.sting * 0.4) + Math.sin(time * 2.6 + i) * 0.1; p.g.rotation.x = Math.sin(time * 1.8 + i * 2) * 0.06 - st.sting * 0.25;
      const snap = Math.max(0, Math.sin(time * 3.3 + i * 2.1)) ** 8; p.mv.rotation.y = p.side * (0.15 + snap * 0.55 + st.sting * 0.6);
      if (st.pinchT > 0) { p.g.rotation.y = -p.side * 0.1; p.g.rotation.x = -0.4; p.mv.rotation.y = p.side * (Math.sin(time * 30) > 0 ? 0.8 : 0); } });
    if (st.pinchT > 0) st.pinchT -= dt;
    // tail: idle sway or strike
    if (st.sting > 0) st.sting = Math.max(0, st.sting - dt * 3.2);
    if (st.cool > 0) st.cool -= dt;
    const strike = Math.sin(st.sting * Math.PI);
    tail.forEach((g, i) => { g.rotation.x = TAILBASE[i] - Math.sin(time * 2 + i) * 0.04 - strike * (i === 0 ? 0.5 : 0.28); });

    // crab AI
    const level = st.round, crabSpeed = 2.2 + level * 0.6;
    st.crabT -= dt;
    if (st.crabT <= 0) { st.crabT = 1 + Math.random() * 2; st.crabTarget = (Math.random() - 0.5) * 7; if (st.playing && Math.abs(pos.z - crab.position.z) < 9 + st.crabScale * 2 && Math.random() < 0.45 + level * 0.08) st.lunge = 1; }
    crab.position.x += THREE.MathUtils.clamp(st.crabTarget - crab.position.x, -1, 1) * crabSpeed * dt;
    let lz = 0;
    if (st.lunge > 0) { st.lunge = Math.max(0, st.lunge - dt * 2.2); lz = Math.sin((1 - st.lunge) * Math.PI) * (2 + st.crabScale);
      if (st.lunge < 0.55 && st.lunge > 0.45 && Math.hypot(pos.x - crab.position.x, pos.z - (crab.position.z + lz)) < 3 * st.crabScale + 1.6) { st.kb = 2.4 + level * 0.3; st.shake = 0.35; say(tx().back, "", 900); crabHits(CRAB_HIT); } }
    crab.scale.setScalar(st.crabScale * 1.45 * (1 + Math.sin(time * 2) * 0.015));   // the crab is drawn 45% bigger
    crab.position.set(crab.position.x, 0, -12);
    crabShadow.position.set(crab.position.x, 0.03, -12); crabShadow.scale.setScalar(st.crabScale);
    legs.forEach(({ g, side, i }) => { g.rotation.x = Math.sin(time * 9 + i * 1.7 + side) * 0.25; });
    if (st.flinch > 0) st.flinch = Math.max(0, st.flinch - dt * 4);
    claws.forEach(({ g, top, side }, i) => { const snap = Math.max(0, Math.sin(time * 4 + i * 2)) ** 6; top.rotation.z = snap * 0.6 * side; g.rotation.y = side * (0.2 + Math.sin(time * 1.5 + i) * 0.1) - st.flinch * side * 0.4; g.rotation.x = -st.lunge * 0.6; });
    body.rotation.z = st.flinch * Math.sin(time * 40) * 0.08;
    eyes.forEach((e, i) => { e.position.y = 2.3 + Math.sin(time * 3 + i) * 0.04; });
    crown.rotation.y += dt * 0.6; crown.position.y = 3.5 + Math.min(st.round, 6) * 0.3 + Math.sin(time * 2.2) * 0.1;
    // weapons: now and then the crab pulls out a sword or a gun for a few seconds
    weap.next -= dt;
    if (!weap.kind && weap.next <= 0 && st.playing) { weap.kind = Math.random() < 0.5 ? "sword" : "gun"; weap.t = 3.2; weap.shot = 0.9; (weap.kind === "sword" ? sword : gun).visible = true; say(weap.kind === "sword" ? "🗡️" : "🔫", "", 900); }
    if (weap.kind) {
      weap.t -= dt;
      if (weap.kind === "sword") { weap.shot -= dt; if (weap.shot <= 0) { weap.shot = 0.8; if (Math.hypot(pos.x - crab.position.x, pos.z - crab.position.z) < 4 * st.crabScale + 3) { crabHits(WEAPON_HIT); st.kb = Math.max(st.kb, 1.8); st.shake = Math.max(st.shake, 0.25); } } sword.rotation.z = -0.5 + Math.sin(time * 6) * 0.9; sword.rotation.x = 0.25 + Math.sin(time * 3) * 0.3; }
      else { weap.shot -= dt; flash.visible = weap.shot < 0.08 && weap.shot > -0.02; if (weap.shot <= -0.02) { weap.shot = 0.7; if (Math.abs(pos.x - crab.position.x) < 3 + st.crabScale) { crabHits(WEAPON_HIT); st.kb = Math.max(st.kb, 1.4); st.shake = Math.max(st.shake, 0.18); } } gun.rotation.x = flash.visible ? -0.35 : 0; gun.rotation.y = -0.55; }
      if (weap.t <= 0) { sword.visible = gun.visible = flash.visible = false; weap.kind = null; weap.next = (7 + Math.random() * 8) * PACE - Math.min(st.round, 4); }
    }
    crab.lookAt(pos.x, 0, pos.z); crab.rotation.x = 0; crab.rotation.z = 0;   // the lunge moves the body and claws, not the crab's spot
    body.position.z = lz * 0.5; claws.forEach(c => { c.g.position.z = 1.0 + lz * 0.8; });

    // bills
    for (let i = 0; i < MAXB; i++) {
      const b = B[i]; if (!b.on) continue;
      if (b.p.y > 0.03) {
        b.v.y -= 2.2 * dt; b.v.multiplyScalar(1 - 0.9 * dt); b.v.x += Math.sin(time * 3 + i) * 1.2 * dt;
        b.p.addScaledVector(b.v, dt); b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; b.r.z += b.w.z * dt;
        if (b.p.y <= 0.03) { b.p.y = 0.03; b.r.set(-Math.PI / 2, 0, Math.random() * 6); }
      } else { b.rest += dt; if (b.rest > 40) { b.on = false; bills.setMatrixAt(i, hide); continue; } }
      tmpM.compose(b.p, tmpQ.setFromEuler(b.r), tmpS); bills.setMatrixAt(i, tmpM);
    }
    bills.instanceMatrix.needsUpdate = true;

    // blood moon, werewolf, wolves
    if (!reduce) bloodT -= dt;
    if (bloodT <= 0 && !bloodOn) { bloodOn = true; bloodT = 11; hud.cap.textContent = tx().blood; hud.cap.classList.add("on"); howl(1.2, 1); howl(2.6, 1.25); howl(3.4, 0.85); }
    if (bloodOn && bloodT <= 0) { bloodOn = false; bloodT = 26 + Math.random() * 20; hud.cap.classList.remove("on"); }
    bloodPhase = THREE.MathUtils.clamp(bloodPhase + (bloodOn ? dt : -dt) * 0.6, 0, 1);
    const bp = THREE.MathUtils.smoothstep(bloodPhase, 0, 1);
    const bo = Math.max(bp, Math.min(0.75, omen * 0.13)); moonMat.color.copy(white).lerp(red, bo); moonGlow.material.color.copy(glowW).lerp(glowR, bo); skyU.blood.value = Math.max(bp, omen * 0.07);
    moonLight.color.setRGB(0.75 + bp * 0.5, 0.82 - bp * 0.5, 1 - bp * 0.7);
    were.position.y = THREE.MathUtils.lerp(-6, 8.6, bp) + (bp > 0.9 ? Math.sin(time * 1.5) * 0.15 : 0);
    were.rotation.z = bp > 0.9 ? Math.sin(time * 0.8) * 0.04 : 0;
    wolves.forEach((w, i) => { w.position.y = THREE.MathUtils.lerp(w.userData.y - 6, w.userData.y, THREE.MathUtils.clamp(bp * 1.4 - i * 0.15, 0, 1)); });
    constLines.forEach(m => { m.opacity = 0.26 + Math.sin(time * 0.8) * 0.06 + bp * 0.1; });

    // the wives' prayer towards the Kaaba, while the crab defends them
    if (!pray.on && st.playing) { pray.next -= dt; if (pray.next <= 0 && wives.children.length) { pray.on = true; pray.t = 0; kaaba.visible = true; say(tx().defend, tx().qibla, 2400); } }
    if (pray.on) { pray.t += dt; if (pray.t > 14.5) { pray.on = false; pray.next = (40 + Math.random() * 20) * PACE; } }
    pray.k += ((pray.on ? 1 : 0) - pray.k) * Math.min(1, dt * 1.5);
    kaaba.userData.mats.forEach((m, j) => { m.opacity = pray.k * (j === 2 ? 0.55 : 1); }); kaaba.visible = pray.k > 0.01;
    const P0 = pose(pray.on ? pray.t : 0);
    wives.children.forEach((w, i) => {
      const sl = w.userData.slot; w.position.x = crab.position.x + sl * (1.9 + st.crabScale * 1.5); w.position.z = crab.position.z - 2.2 - Math.abs(sl) * 0.6;
      const dying = fire.dying.find(d => d.w === w);
      if (dying) return;
      const up = w.userData.upper, gown = w.userData.gown;
      if (pray.k > 0.05) {
        const face = Math.atan2(kaaba.position.x - w.position.x, kaaba.position.z - w.position.z);
        w.rotation.y += (face - w.rotation.y) * Math.min(1, dt * 3);
        up.rotation.x += (P0[0] - up.rotation.x) * Math.min(1, dt * 4);
        const low = P0[1]; w.position.y += (-low * 0.85 - w.position.y) * Math.min(1, dt * 4); gown.scale.y += ((1 - low * 0.55) - gown.scale.y) * Math.min(1, dt * 4); gown.position.y = 0.95 * gown.scale.y + low * 0.4;
        up.position.y = 1.75 * gown.scale.y + low * 0.55;
      } else {
        w.rotation.y = Math.sin(time * 1.2 + i) * 0.25; up.rotation.x *= 0.9; gown.scale.y += (1 - gown.scale.y) * 0.2; gown.position.y = 0.95 * gown.scale.y; up.position.y = 1.75 * gown.scale.y;
        w.position.y = Math.abs(Math.sin(time * 2.4 + i)) * 0.12;
      }
    });
    if (pray.on && st.playing) {   // the crab steps up: he tracks the scorpion and lunges far more often
      st.crabTarget = pos.x;
      if (st.lunge <= 0 && Math.abs(pos.z - crab.position.z) < 12 + st.crabScale * 2 && Math.random() < dt * 1.3) st.lunge = 1;
    }
    // crossfire: the first gunfight after round 1 catches two of the wives
    if (!fire.done && weap.kind === "gun" && st.round >= 1 && wives.children.length === 4 && weap.t < 2.4) crossfire();
    if (fire.t > 0) {
      fire.t -= dt; const a = tracers.geometry.attributes.position.array;
      for (let k = 0; k < 16; k++) { const sx = crab.position.x + (Math.random() - 0.5) * 3, sz = crab.position.z + 2; const tx3 = crab.position.x + (Math.random() - 0.5) * 22, tz3 = crab.position.z - 4 + Math.random() * 3; a.set([sx, 2 + Math.random() * 2, sz, tx3, 1 + Math.random() * 2, tz3], k * 6); }
      tracers.geometry.attributes.position.needsUpdate = true; tracerMat.opacity = Math.random() < 0.5 ? 0.9 : 0.2;
      if (fire.t <= 0) tracerMat.opacity = 0;
    }
    if (fire.dying.length) {
      let finished = true;
      fire.dying.forEach(d => {
        d.t += dt; const w = d.w;
        if (d.t < 0.8) { w.rotation.x = -Math.min(1, d.t / 0.8) * Math.PI / 2; w.position.y = 0; finished = false; }
        else if (d.t < 4.5) {   // a soft light carries them up
          if (!d.soul) { d.soul = true; w.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.emissive && m.material.emissive.set(0x8899ff); } }); const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(220,230,255,0.9)", "rgba(220,230,255,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.set(5, 5, 1); halo.position.y = 1.5; w.add(halo);
            if (d === fire.dying[0]) { hud.cap.textContent = tx().inna; hud.cap.classList.add("on"); if (!beggars.length) spawnBeggars(); } }
          const k = (d.t - 0.8) / 3.7; w.rotation.x = -Math.PI / 2 * (1 - k); w.position.y = k * 9; w.traverse(m => { if (m.isMesh) m.material.opacity = 1 - k; else if (m.isSprite) m.material.opacity = 1 - k; }); finished = false;
        }
      });
      if (finished) { fire.dying.forEach(d => wives.remove(d.w)); alive = alive.filter(i => i !== 0 && i !== 3); fire.dying = []; setTimeout(() => hud.cap.classList.remove("on"), 2500); }
    }
    beggars.forEach((b2, k) => {   // kneeling by the crab, always begging
      const u = b2.userData; b2.position.set(crab.position.x + u.sd * (2.8 * st.crabScale + 2.2), 0, crab.position.z + 2.4 * st.crabScale + 1);
      b2.lookAt(crab.position.x, 0, crab.position.z); b2.rotateY(Math.PI); b2.rotation.x = Math.sin(time * 4 + k) * 0.15;
      u.t -= dt; if (u.t <= 0) { u.t = 3.5 + Math.random() * 2; const n = window.coachBegCount ? window.coachBegCount() : 4; u.line = (u.line + 1 + Math.floor(Math.random() * 2)) % n; b2.remove(u.bub); u.bub = bubble(window.coachBeg ? window.coachBeg(u.line) : tx().beg[u.line % 4]); u.bub.position.set(0, 5.6, 0); b2.add(u.bub); }
    });
    // "Can I be your sukoon…?"  "Kiya hua meri jaan?"
    if (window.coachJaan) { jaan.t -= dt;
      if (jaan.phase === 0 && jaan.t <= 0) { const pool = wives.children.concat(beggars, [scorp]); jaan.who = pool[Math.floor(Math.random() * pool.length)]; jaan.ask = jaanBubble(window.coachJaan.ask); jaan.ask.position.set(0, jaan.who === scorp ? 4.2 : 5.4, 0); if (jaan.who.userData.upper) jaan.ask.position.y = 4.2; jaan.who.add(jaan.ask); jaan.phase = 1; jaan.t = 2.2; }
      else if (jaan.phase === 1 && jaan.t <= 0) { jaan.rep = bubble(window.coachJaan.reply); jaan.rep.material.color.setRGB(1, 0.92, 0.7); jaan.rep.position.set(0, 7.4, 0); crab.add(jaan.rep); jaan.phase = 2; jaan.t = 3; }
      else if (jaan.phase === 2 && jaan.t <= 0) { if (jaan.ask && jaan.ask.parent) jaan.ask.parent.remove(jaan.ask); if (jaan.rep) crab.remove(jaan.rep); jaan.phase = 0; jaan.t = (12 + Math.random() * 10) * PACE; } }
    mist.forEach(m => { m.position.x += m.userData.v * dt; if (m.position.x > 24) m.position.x = -24; m.material.opacity = 0.35 + Math.sin(time * 0.5 + m.position.z) * 0.12; });
    bunnies.forEach(b2 => {   // bunnies with bow ties hopping across the road
      const u = b2.userData; b2.position.x += u.dir * u.sp * dt;
      if (Math.abs(b2.position.x) > 18) { b2.position.x = -u.dir * 18; u.z = 6 - Math.random() * 24; }
      b2.position.y = Math.abs(Math.sin(time * 5.5 + u.ph)) * 1.3; b2.position.z = u.z; b2.rotation.y = u.dir * Math.PI / 2;
      b2.rotation.z = 0; b2.rotation.x = -Math.cos(time * 5.5 + u.ph) * 0.12;
      u.wand.rotation.z = -0.75 + Math.sin(time * 3 + u.ph) * 0.45; u.star.rotation.y += dt * 4; u.spark.material.opacity = 0.6 + Math.sin(time * 9 + u.ph) * 0.35; u.head.rotation.y = Math.sin(time * 1.3 + u.ph) * 0.2;
    });
    if (adlT > 0) { adlT -= dt; if (adlT <= 0) adlEl.classList.remove("on"); }

    crabCarpet.position.x = 0; crabCarpet.position.z = -12 + 0.6 * st.crabScale; crabCarpet.scale.set(st.crabScale, 1, st.crabScale);   // fixed to the ground; it only grows
    // the crab flips his own carpet: underneath, surprise, a Pakistani flag, and the pind appears
    if (!reduce && st.playing) flip.next -= dt;
    if (flip.next <= 0 && !flip.anim) { flip.anim = 1.4; flip.from = flip.state; flip.state = 1 - flip.state; flip.next = flip.state ? 30 + Math.random() * 10 : 45 + Math.random() * 20;
      if (flip.state) { const P = window.coachPind ? window.coachPind() : null; if (P) say(P.flip, "", 2600); pind.visible = true; flip.sadqa = 4; blackGoat.visible = true; blackGoat.position.copy(blackGoat.userData.home); blackGoat.scale.setScalar(1); } }
    if (flip.anim > 0) { flip.anim = Math.max(0, flip.anim - dt); const k = 1 - flip.anim / 1.4, e = k * k * (3 - 2 * k);
      crabCarpet.rotation.x = (flip.from + e) * Math.PI * (flip.state ? 1 : 1) - (flip.state ? 0 : Math.PI) * 0; crabCarpet.rotation.x = (flip.state ? e : 1 - e) * Math.PI;
      crabCarpet.position.y = Math.sin(k * Math.PI) * 3 * st.crabScale; crab.position.y = Math.sin(k * Math.PI) * 2.2 * st.crabScale; st.shake = Math.max(st.shake, 0.15);
      if (!flip.anim) { crab.position.y = 0; crabCarpet.position.y = flip.state ? 0.12 : 0; } }
    { const want = flip.state ? 1 : 0.001, sc = pind.scale.x + (want - pind.scale.x) * Math.min(1, dt * 2.5); pind.scale.setScalar(sc); pind.visible = sc > 0.01;
      herd.forEach(a => { const u = a.userData; a.position.x = u.home.x + Math.sin(time * 0.3 + u.ph) * 0.8; a.position.z = u.home.z + Math.cos(time * 0.25 + u.ph) * 0.8; a.rotation.y = Math.atan2(Math.cos(time * 0.3 + u.ph), -Math.sin(time * 0.25 + u.ph)); u.legs.forEach((l, j) => l.rotation.z = Math.sin(time * 6 + j * 1.7 + u.ph) * 0.3); }); }
    if (flip.sadqa > 0 && pind.scale.x > 0.9) { flip.sadqa -= dt;   // the black goat walks to the crab and is given away as sadqa, vanishing in light
      const tgt = new THREE.Vector3(crab.position.x - 4 * st.crabScale, 0, crab.position.z + 2);
      const lp = blackGoat.parent.worldToLocal(tgt.clone()); blackGoat.position.lerp(lp, Math.min(1, dt * 0.9)); blackGoat.lookAt(blackGoat.parent.localToWorld(lp.clone()));
      blackGoat.userData.legs.forEach((l, j) => l.rotation.z = Math.sin(time * 9 + j * 1.7) * 0.4);
      if (flip.sadqa <= 0) { const P = window.coachPind ? window.coachPind() : null; if (P) { hud.cap.textContent = P.sadqa; hud.cap.classList.add("on"); setTimeout(() => hud.cap.classList.remove("on"), 3500); } flip.sadqa = -1; flip.vanish = 1; } }
    if (flip.vanish > 0) { flip.vanish = Math.max(0, flip.vanish - dt * 0.8); blackGoat.scale.setScalar(Math.max(0.001, flip.vanish)); blackGoat.position.y += dt * 2; if (!flip.vanish) blackGoat.visible = false; }
    // superbikes: one more pops in whenever the crab is winning harder
    { const want = Math.min(14, 2 + st.round * 2 + omen * 2 + (st.wealth > 5e6 ? 2 : 0)); bikeSpawn.cool -= dt;
      if (bikes.length < want && bikeSpawn.cool <= 0) { const b2 = makeBike(); b2.userData.t = 0; bikes.push(b2); scene.add(b2); bikeSpawn.cool = 0.9; bikeSpawn.tier = -1; if (bikes.length > 2 && st.playing) dmg("+🏍️", b2.position.clone().set(bikeSlot(bikes.length - 1)[0], 2, bikeSlot(bikes.length - 1)[1]), "crab"); }
      const tier = bikeTier(); if (tier !== bikeSpawn.tier) { bikeSpawn.tier = tier; styleBikes(tier); }
      bikes.forEach((b2, i) => { const [x, z, sd, h] = bikeSlot(i); const u = b2.userData; u.t = Math.min(1, u.t + dt * 1.6);
        b2.position.set(x, h + (1 - u.t) * 8, z); u.pod.scale.y = h / (u.base || 1.7) * 1.0; u.pod.position.y = -h / (u.base || 1.7) / 2; b2.rotation.y = -sd * 0.35 + Math.sin(time * 0.4 + i) * 0.5 + (1 - u.t) * 6; b2.scale.setScalar((u.base || 1.7) * (0.3 + 0.7 * u.t));
        if (u.glow.visible) u.glow.material.opacity = 0.55 + Math.sin(time * 4 + i) * 0.25; }); }
    // love-struck: hearts circle the dizzy scorpion, petals flutter down, dropped roses fade
    if (love.t > 0) { love.t -= dt; halo.position.set(pos.x, 2.1 * shrinkK + ham.fly, pos.z); halo.children.forEach((h, i) => { const a = time * 4 + i * 1.2566; h.position.set(Math.cos(a) * 0.9, Math.sin(time * 6 + i) * 0.12, Math.sin(a) * 0.9); h.material.opacity = Math.min(1, love.t * 2); }); if (love.t <= 0) halo.visible = false; }
    for (let i = 0; i < petals.length; i++) { const o = petals[i]; if (!o.on) continue; o.life -= dt;
      if (o.p.y > 0.04) { o.v.y = Math.max(-1.2, o.v.y - 3 * dt); o.p.addScaledVector(o.v, dt); o.v.x *= 0.98; o.v.z *= 0.98; o.r.x += o.w * dt; o.r.y += o.w * 0.7 * dt; } else { o.p.y = 0.04; o.r.x = -Math.PI / 2; }
      if (o.life <= 0) { o.on = false; petalPool.setMatrixAt(i, hide); continue; }
      tmpM.compose(o.p, tmpQ.setFromEuler(o.r), tmpS.set(1, 1, 1).multiplyScalar(Math.min(1, o.life))); petalPool.setMatrixAt(i, tmpM); }
    tmpS.set(1, 1, 1); petalPool.instanceMatrix.needsUpdate = true;
    for (let i = roses.length - 1; i >= 0; i--) { const r = roses[i]; r.userData.life -= dt; if (r.userData.life <= 0) { scene.remove(r); roses.splice(i, 1); } else if (r.userData.life < 1) r.scale.setScalar(r.userData.life); }
    // crows: circling the sky, perched along the road
    crows.forEach((c, i) => { const u = c.userData;
      if (u.mode === "fly") { const a = time * u.sp + u.ph; c.position.set(Math.cos(a) * u.r, u.h + Math.sin(time * 0.7 + u.ph) * 2, u.cz + Math.sin(a) * u.r * 0.6); c.rotation.y = Math.atan2(-Math.sin(a) * u.sp, Math.cos(a) * u.sp * 0.6) ; c.rotation.z = -Math.sign(u.sp) * 0.3;
        u.wings.forEach((w, k) => w.rotation.z = (k ? -1 : 1) * Math.sin(time * 9 + u.ph) * 0.7); }
      else { u.wings.forEach((w, k) => w.rotation.z = (k ? -1 : 1) * 0.15); c.rotation.x = Math.max(0, Math.sin(time * 1.5 + u.ph)) * 0.35; } });
    if (Math.random() < dt * 0.12) caw();
    // the eagle arrives from the sky, thunderbolts crack around it
    if (!eg.on && !reduce) { eg.next -= dt; if (eg.next <= 0) { eg.on = true; eg.t = 0; eg.side = Math.random() < 0.5 ? 1 : -1; eagle.visible = true; lightning(); say(tx().eagle, "", 2200); if (poem.cool <= 0 && !poem.on) startPoem(); } }
    // the poem, line by line; with each line more eagles dive into the earth
    poem.cool -= dt;
    if (poem.on) { poem.t -= dt;
      if (poem.t <= 0 && poem.i < POEM.length) { const line = POEM[poem.i++]; poemEl.innerHTML = '<small>The Eagle · Alfred, Lord Tennyson</small>' + POEM.slice(0, poem.i).map((l2, k) => '<span' + (k === poem.i - 1 ? ' class="new"' : '') + '>' + l2 + '</span>').join(""); recite(line); poem.t = 2.2;
        const idle = flock.filter(f => f.phase === "idle"); for (let k = 0; k < Math.ceil(flock.length / POEM.length) && idle.length; k++) diveBird(idle.splice(Math.floor(Math.random() * idle.length), 1)[0]);
        if (poem.i === POEM.length) { lightning(); setTimeout(lightning, 300); setTimeout(lightning, 700); } }
      if (poem.i >= POEM.length && poem.t <= -3) { poem.on = false; poemEl.classList.remove("on"); poem.soar = 22; } }
    if (poem.soar > 0) { poem.soar -= dt; if (Math.random() < dt * 0.3) lightning(); }
    flock.forEach(f => { const e = f.e;
      if (f.phase === "dive") { f.t += dt * 0.75; const k = Math.min(1, f.t), kk = k * k;
        const prev = e.position.clone(); e.position.lerpVectors(f.from, f.to, kk); e.lookAt(e.position.clone().add(e.position.clone().sub(prev).normalize())); f.wings.forEach((w, j) => w.rotation.z = (j ? -1 : 1) * -0.9);   // wings folded back
        if (k >= 1) { crater(f.to.x, f.to.z); f.phase = "rise"; f.t = 0; } }
      else if (f.phase === "rise") { f.t += dt; e.position.y += dt * (10 + f.t * 8); e.rotation.set(-1.1, e.rotation.y, 0); f.wings.forEach((w, j) => w.rotation.z = (j ? -1 : 1) * Math.sin(time * 9) * 0.8);
        if (e.position.y >= f.h) { f.phase = "soar"; f.life = 18 + Math.random() * 8; } }
      else if (f.phase === "soar") { f.life -= dt; f.a += f.sp * dt; const tx3 = Math.cos(f.a) * f.r, tz3 = f.cz + Math.sin(f.a) * f.r * 0.6;
        e.position.x += (tx3 - e.position.x) * Math.min(1, dt * 1.5); e.position.z += (tz3 - e.position.z) * Math.min(1, dt * 1.5); e.position.y += (f.h + Math.sin(time + f.a) * 3 - e.position.y) * Math.min(1, dt);
        e.rotation.set(0, Math.atan2(-Math.sin(f.a) * f.sp, Math.cos(f.a) * f.sp * 0.6), -Math.sign(f.sp) * 0.35); f.wings.forEach((w, j) => { const fl = Math.sin(time * 5 + f.a) * 0.55; w.rotation.z = (j ? -1 : 1) * fl; });
        if (f.life <= 0) { e.position.y += dt * 30; if (e.position.y > 120) { f.phase = "idle"; e.visible = false; } } } });
    eagleHoles.forEach((c, i) => { const u = c.userData; u.life -= dt; u.rocks.forEach(r => { if (r.position.y > 0.1 || r.userData.v.y > 0) { r.userData.v.y -= 22 * dt; r.position.addScaledVector(r.userData.v, dt); if (r.position.y < 0.1) { r.position.y = 0.1; r.userData.v.set(0, 0, 0); } } });
      u.dust.material.opacity = Math.max(0, u.dust.material.opacity - dt * 0.4); if (u.life < 4) u.hole.material.opacity = 0.9 * u.life / 4; if (u.life <= 0) { scene.remove(c); eagleHoles.splice(i, 1); } });
    if (eg.on) { eg.t += dt; const T = 9, k = eg.t / T;
      const x = eg.side * (34 - k * 68), y = 30 - Math.sin(Math.min(1, k * 1.8) * Math.PI / 2) * 18 + Math.max(0, k - 0.7) * 60, z = -18 + Math.sin(k * Math.PI) * 4;
      const prev = eagle.position.clone(); eagle.position.set(x, y, z); if (eg.t > 0.05) eagle.lookAt(eagle.position.clone().add(eagle.position.clone().sub(prev))); eagle.rotation.z += -eg.side * 0.25;
      eagle.userData.wings.forEach((w, j) => { const f = Math.sin(time * 4.5) * 0.55; w.rotation.z = (j ? -1 : 1) * f; w.userData.tip.rotation.z = (j ? -1 : 1) * f * 0.6; });
      if (Math.random() < dt * 2) lightning();
      if (eg.t > 2.4 && eg.t < 2.5 && Math.random() < 0.6 && soundOn && ac) caw();
      if (k > 0.4 && k < 0.62) { st.shake = Math.max(st.shake, 0.75); if (!eg.quaked) { eg.quaked = true; ham.qt = 1; quake.position.set(x, 0.08, -12); } }
      if (eg.t >= T) { eg.on = false; eg.quaked = false; eagle.visible = false; eg.next = (14 + Math.random() * 10) * PACE; } }
    if (!reduce) { storm.t -= dt; if (storm.t <= 0) { storm.t = (10 + Math.random() * 10) * PACE; lightning(); setTimeout(lightning, 260); } }   // storms between eagles
    if (eg.strike > 0) { eg.strike -= dt; const o = eg.strike > 0 ? (Math.random() < 0.6 ? 1 : 0.15) : 0; boltMat.opacity = o; boltGlow.opacity = o * 0.7; flashLight.intensity = o * 3200; flashLight.color.setHSL(0.68 + Math.random() * 0.06, 0.6, 0.85); skyU.blood.value = Math.max(skyU.blood.value, 0); }
    // fertile soil, mango trees and the women who pick and feed
    if (st.playing) farm.play += dt;
    { const target = Math.min(1, st.round * 0.35 + farm.play / 80); farm.k += (target - farm.k) * Math.min(1, dt * 0.6);
      soilMat.opacity = Math.min(1, farm.k * 1.3); dashMat.transparent = true; dashMat.opacity = 1 - Math.min(1, farm.k * 1.3);
      for (let i = 0; i < SPR; i++) { const [x, z, d] = sproutAt[i], g = THREE.MathUtils.clamp((farm.k - 0.3 - d * 0.5) * 3, 0, 1); tmpM.compose(tmpV.set(x, 0.12 * g, z), tmpQ.set(0, 0, 0, 1), tmpS.set(g, g, g)); sprouts.setMatrixAt(i, tmpM); }
      tmpS.set(1, 1, 1); sprouts.instanceMatrix.needsUpdate = true;
      mangoTrees.forEach((t, i) => { const g = THREE.MathUtils.clamp((farm.k - 0.35 - i * 0.04) * 3, 0.001, 1) * (1 + blossom.k * 0.35); t.scale.setScalar(g); t.userData.fruit.forEach((f, k) => f.visible = farm.k > 0.55 + (k % 3) * 0.04); });
      if (farm.told === 0 && farm.k > 0.3) { farm.told = 1; hud.cap.textContent = tx().soil; hud.cap.classList.add("on"); setTimeout(() => hud.cap.classList.remove("on"), 4500); }
      if (farm.told === 1 && farm.k > 0.6) { farm.told = 2; hud.cap.textContent = tx().feed; hud.cap.classList.add("on"); setTimeout(() => hud.cap.classList.remove("on"), 4500); } }
    pickers.forEach((w, i) => { const u = w.userData; const on = farm.k > 0.6 + i * 0.05; if (!on) { w.visible = false; return; } w.visible = true;
      if (blossom.frenzy > 0 && !armed.on) { if (u.state === "lounge") { u.state = "walk"; u.held.visible = false; u.fan.visible = false; } frenzyStep(w, u, i, dt); return; } else if (u.props) u.props.forEach(o => o.visible = false);
      if (armed.on) { if (!u.gun) { u.gun = handGun(); u.gun.position.set(0, -0.72, 0.1); u.gun.rotation.x = -Math.PI / 2; u.arms[1].add(u.gun); } armedStep(w, u, dt, i); return; }
      const tree = u.tree.position, ang = [-1.05, 1.05, -0.45, 0.45][i % 4], rr = 2.6 + 2.0 * st.crabScale * 1.45;
      const spot = tmpV2.set(crab.position.x + Math.sin(ang) * rr, 0, crab.position.z + Math.cos(ang) * rr * 0.75);
      if (u.state === "walk") u.target.set(tree.x - Math.sign(tree.x) * 1.4, 0, tree.z + 0.6);
      else if (u.state === "carry") u.target.copy(spot);
      const d = tmpV3.copy(u.target).sub(w.position); d.y = 0; const dist = d.length(), moving = dist > 0.25 && (u.state === "walk" || u.state === "carry");
      if (moving) { d.normalize(); w.position.addScaledVector(d, Math.min(dist, dt * 2.8)); w.rotation.set(0, Math.atan2(d.x, d.z), 0); w.position.y = 0; }
      u.legs.forEach((l, k) => l.rotation.x = moving ? Math.sin(time * 9 + k * Math.PI) * 0.5 : (u.state === "lounge" ? (k ? 0.5 : 0.1) : 0));
      if (u.state !== "lounge") { u.arms[0].rotation.set(moving ? -Math.sin(time * 9) * 0.3 : 0, 0, 0); u.fan.visible = false; }
      if (u.state === "walk" && !moving) { u.state = "pick"; u.t = 1.4; w.rotation.y = Math.atan2(tree.x - w.position.x, tree.z - w.position.z); }
      if (u.state === "pick") { u.t -= dt; u.arms[1].rotation.x = -2.6 + Math.sin(time * 8) * 0.15; if (u.t <= 0) { u.held.visible = true; u.state = "carry"; } }
      else if (u.state === "carry") { u.arms[1].rotation.x = moving ? -0.9 : -2.0; if (!moving) { u.state = "lounge"; u.t = 14; u.feedT = 2.5; if (!farm.lounged) { farm.lounged = 1; hud.cap.textContent = tx().lounge; hud.cap.classList.add("on"); setTimeout(() => hud.cap.classList.remove("on"), 5000); } } }
      else if (u.state === "lounge") {
        // lying on her side next to the crab, facing him
        const face = Math.atan2(crab.position.x - w.position.x, crab.position.z - w.position.z), sd = (i % 2 ? 1 : -1);
        w.rotation.set(0, face, sd * 1.5, "YXZ"); w.position.y = 0.36;
        const role = (Math.floor((14 - u.t) / 4.6) + i) % 3;   // each one rotates: fan, feed, massage
        u.fan.visible = role === 0; u.held.visible = role === 1;
        if (role === 0) { u.arms[0].rotation.set(-1.4, 0, Math.sin(time * 9) * 0.6); u.arms[1].rotation.set(-0.3, 0, 0); }
        else if (role === 1) { u.arms[0].rotation.set(-0.2, 0, 0); u.arms[1].rotation.set(-1.6 + Math.sin(time * 2) * 0.2, 0, 0);
          u.feedT -= dt; if (u.feedT <= 0) { u.feedT = 3; st.hp = Math.min(100, st.hp + 3); setHud(); dmg("+🥭", crab.position.clone().add(new THREE.Vector3(0, 3 * st.crabScale, 0)), "crab"); } }
        else { const rub = Math.sin(time * 12) * 0.25; u.arms[0].rotation.set(-1.35 + rub, 0, 0.15); u.arms[1].rotation.set(-1.35 - rub, 0, -0.15);
          if (Math.random() < dt * 0.4) dmg("💆", crab.position.clone().add(new THREE.Vector3(Math.sin(ang) * 2.2 * st.crabScale, 1.6, Math.cos(ang) * 1.6 * st.crabScale)), "miss"); }
        u.t -= dt; if (u.t <= 0) { w.rotation.set(0, face, 0); w.position.y = 0; u.held.visible = false; u.fan.visible = false; u.arms.forEach(a2 => a2.rotation.set(0, 0, 0)); u.tree = mangoTrees[(mangoTrees.indexOf(u.tree) + 2) % mangoTrees.length]; u.state = "walk"; } }
      if (u.state === "walk" && !moving) u.arms[1].rotation.x = 0;
      swayHair(u.hair, time, i, u.state === "lounge"); });
    // the poison move
    if (pz.phase === "wind") { pz.t -= dt; st.stun = Math.max(st.stun, 0.05);   // the scorpion rushes in, tail high and glowing green
      pos.x += (crab.position.x - pos.x) * Math.min(1, dt * 4); pos.z += (crab.position.z + 3.2 * st.crabScale * 1.2 + 1.2 - pos.z) * Math.min(1, dt * 4);
      st.sting = Math.min(1, st.sting + dt * 2); venom.scale.setScalar(1 + Math.sin(time * 20) * 0.2);
      if (pz.t <= 0) { pz.phase = "grab"; pz.t = 1.1; say(tx().pgrab, "", 1200); st.shake = 0.3; } }
    else if (pz.phase === "grab") { pz.t -= dt;   // the crab's claw snaps shut on the stinger and lifts the scorpion
      const cw = new THREE.Vector3(); claws[1].g.getWorldPosition(cw); claws[1].g.rotation.x = -0.9;
      pos.x += (cw.x - pos.x) * Math.min(1, dt * 6); pos.z += (cw.z + 1 - pos.z) * Math.min(1, dt * 6); pz.y += (Math.max(1.5, cw.y) - pz.y) * Math.min(1, dt * 5);
      scorp.rotation.x = -0.6 + Math.sin(time * 18) * 0.15;
      if (pz.t <= 0) { pz.phase = "fly"; pz.vy = 13; pz.vz = 14; say(tx().pthrow, "", 1000); humiliate(1.2); st.shake = 0.5; } }
    else if (pz.phase === "fly") { pz.vy -= 24 * dt; pz.y += pz.vy * dt; pos.z = Math.min(12, pos.z + pz.vz * dt); scorp.rotation.x += dt * 12; scorp.rotation.z += dt * 6;
      if (pz.y <= 0) { pz.y = 0; scorp.rotation.set(0, 0, 0); pz.phase = "idle"; pz.on = true; pz.tick = 1; st.stun = 0.8; st.shake = 0.4; venom.material.color.set(0xbe5aff); say(tx().psick, "", 2600); root.classList.add("g3--sick"); } }
    if (pz.on) {   // self-poisoned: −34 every second until death or repentance
      pz.tick -= dt; shellP.emissive.copy(venomSick).multiplyScalar(0.6 + Math.sin(time * 6) * 0.4);
      greenBubbles.forEach((b, k) => { const a = time * 2 + k; b.position.set(pos.x + Math.cos(a) * 0.7, 1 + ((time * 0.8 + k * 0.3) % 2), pos.z + Math.sin(a) * 0.5); b.material.opacity = 0.8; });
      if (pz.tick <= 0) { pz.tick = 1; pz.hp -= 34; youHud(); dmg("−34", pos.clone().add(new THREE.Vector3(0, 2.2, 0)), "poison");
        if (pz.hp <= 0) { pz.on = false; shellP.emissive.copy(venomBase); greenBubbles.forEach(b => b.material.opacity = 0); say(tx().pdead, "", 2400); pz.hp = pz.max; youHud(); setTimeout(() => niceTry(), 900); } }
    } else root.classList.remove("g3--sick");
    if (hud.repentBtn) hud.repentBtn.classList.toggle("hot", pz.on);
    // roses grow beside the mango trees; the trees grow bigger too
    blossom.k += (blossom.want - blossom.k) * Math.min(1, dt * 0.8);
    roseBushes.forEach((g, i) => g.scale.setScalar(Math.max(0.001, THREE.MathUtils.clamp(blossom.k * 2 - i * 0.12, 0, 1) * 1.8)));
    if (blossom.frenzy > 0) blossom.frenzy -= dt;
    // MANUAL 666 care package
    if (man.phase === "idle" && st.playing && pkg.phase === "idle") { man.next -= dt; if (man.next <= 0) { man.phase = "fall"; book.visible = true; book.userData.chute.visible = true; book.rotation.set(0, 0, 0); book.position.set(pos.x + (Math.random() < 0.5 ? -2.2 : 2.2), 22, pos.z - 1.5); say("📘 MANUAL 666 · " + tx().care.replace(/:.*$/, ""), "", 2000); } }
    if (man.phase === "fall") { book.position.y -= dt * 6.5; book.rotation.y += dt; book.position.x += Math.sin(time * 1.4) * dt;
      if (book.position.y <= 1.1) { book.position.y = 1.1; book.userData.chute.visible = false; man.phase = "pick"; man.t = 1.2; } }
    if (man.phase === "pick") { man.t -= dt; book.position.lerp(tmpV2.set(pos.x, 2.4, pos.z - 0.4), Math.min(1, dt * 4)); book.rotation.set(-0.3, Math.PI, 0);
      if (man.t <= 0) { man.phase = "read"; book.visible = false; st.playing = false; Object.keys(keys).forEach(x => keys[x] = false); openManual(); } }
    // the gym and the salon: walk to the glowing door at the road's edge, go in, get thrown out
    doorMk.forEach((m, k) => { m.material.opacity = 0.45 + Math.sin(time * 4 + k) * 0.35; m.scale.setScalar(1 + Math.sin(time * 3 + k) * 0.08); });
    salon.userData.pole.material.map.offset.y = (time * 0.4) % 1;
    door.cool -= dt;
    if (door.phase === "idle" && st.playing && door.cool <= 0 && Math.abs(pos.z + 5) < 2.6) { if (pos.x <= -5.15) enterDoor(-1); else if (pos.x >= 5.15) enterDoor(1); }
    if (door.phase === "in") { door.t -= dt; pos.x += door.side * dt * 9; pos.z += (-5 - pos.z) * Math.min(1, dt * 4); scorp.scale.multiplyScalar(Math.max(0.05, door.t / 0.9));
      if (door.t <= 0) { door.phase = "inside"; door.t = 1.2; scorp.visible = false; } }
    else if (door.phase === "inside") { door.t -= dt; st.shake = Math.max(st.shake, 0.15);
      if (door.t <= 0) { door.phase = "out"; door.t = 1.1; scorp.visible = true; pos.y0 = 0; door.vy = 9;
        door.bub = bubble(door.side < 0 ? GYM_LINE : SALON_LINE); door.bub.scale.multiplyScalar(1.15); door.bub.position.set(0, 6, 0); (door.side < 0 ? gym : salon).add(door.bub); door.bub.rotation.set(0, 0, 0);
        say((door.side < 0 ? GYM_LINE : SALON_LINE).replace(/\s*\p{Extended_Pictographic}[\u200d\ufe0f\u2640\u2642\p{Extended_Pictographic}]*/gu, ""), "", 3800); dmg("🤢", pos.clone().add(new THREE.Vector3(0, 2, 0)), "miss"); humiliate(1.5); } }
    else if (door.phase === "out") { door.t -= dt; door.vy -= 22 * dt; pz.y = Math.max(0, pz.y + door.vy * dt); pos.x -= door.side * dt * 8; scorp.rotation.z += door.side * dt * 10;
      if (door.t <= 0 || (pz.y <= 0 && door.t < 0.6)) { door.phase = "idle"; pz.y = 0; scorp.rotation.z = 0; pos.x = THREE.MathUtils.clamp(pos.x, -5.2, 5.2); st.stun = 1; door.cool = 6;
        setTimeout(() => { if (door.bub && door.bub.parent) door.bub.parent.remove(door.bub); }, 3500); } }
    if (talk.t > 0) { talk.t -= dt; if (talk.t <= 0 && talk.bub) { scorp.remove(talk.bub); talk.bub = null; } }
    if (talk.rt > 0) { talk.rt -= dt; if (talk.rt <= 0 && talk.rep) { crab.remove(talk.rep); talk.rep = null; } }
    // chores
    if (chore.kind === "cook") { chore.t -= dt; st.stun = Math.max(st.stun, 0.05);
      pan.position.set(pos.x, 0.5 + Math.abs(Math.sin(time * 6)) * 0.12, pos.z - 1.7 * shrinkK); pan.rotation.z = Math.sin(time * 6) * 0.15;
      steam.forEach((m, k) => { m.position.set(pan.position.x + Math.sin(time * 2 + k) * 0.2, 0.7 + ((time * 0.8 + k * 0.25) % 1.4), pan.position.z); m.material.opacity = 0.5; });
      if (chore.t <= 0) { chore.kind = "egg"; chore.t = 0.9; pan.userData.egg.forEach(m => m.visible = false); flyEgg.visible = true; flyEgg.position.copy(pan.position); steam.forEach(m => m.material.opacity = 0); scorpSay("🍳 Here you go, Adeel jaan. Made with love! 🥺"); } }
    else if (chore.kind === "egg") { chore.t -= dt; const mouth = tmpV2.copy(crab.position).add(tmpV3.set(0, 2.1 * st.crabScale * 1.45, 1.4 * st.crabScale));
      flyEgg.position.lerp(mouth, Math.min(1, dt * 4)); flyEgg.position.y += Math.sin((0.9 - chore.t) / 0.9 * Math.PI) * 0.15; flyEgg.rotation.x += dt * 12;
      if (chore.t <= 0) { chore.kind = null; flyEgg.visible = false; pan.visible = false; chefHat.visible = false; st.hp = Math.min(100, st.hp + 6); setHud(); dmg("+🍳 CHOMP", crab.position.clone().add(new THREE.Vector3(0, 3.4 * st.crabScale, 0)), "crab"); crabSay("Mmm. Kiya hua meri jaan? Still not before shaadi 💍"); } }
    else if (chore.kind === "clean") { chore.t -= dt;   // mop in a figure-of-eight, scrubbing the floor clean
      const a = (5 - chore.t) * 2.4; pos.x = THREE.MathUtils.clamp(chore.cx + Math.sin(a) * 2.2, -5.2, 5.2); pos.z = Math.min(12, chore.cz + Math.sin(a * 2) * 1.2);
      mop.position.set(pos.x + Math.cos(a * 3) * 0.5, 0, pos.z - 1.1); mop.rotation.z = Math.sin(a * 3) * 0.4;
      bubbles2.forEach((m, k) => { m.position.set(mop.position.x + Math.cos(k * 0.6 + time) * 0.6, 0.15 + (k % 3) * 0.12, mop.position.z + Math.sin(k * 0.6 + time) * 0.6); m.material.opacity = 0.75; });
      if (chore.t < 3.6 && !chore.swept) { chore.swept = true; sweepFloor(); dmg("✨ CLEAN ✨", pos.clone().add(new THREE.Vector3(0, 2, 0)), "miss"); }
      if (chore.t < 2.6 && chore.picked < 3) { const tr = mangoTrees.find(t2 => t2.scale.x > 0.3 && t2.userData.fruit.some(f => f.visible));   // pick a growing mango and feed the crab
        if (tr && Math.random() < dt * 3) { const f = tr.userData.fruit.find(f2 => f2.visible); f.visible = false; setTimeout(() => f.visible = true, 9000); chore.picked++; st.hp = Math.min(100, st.hp + 3); setHud(); dmg("+🥭", crab.position.clone().add(new THREE.Vector3(0, 3 * st.crabScale, 0)), "crab"); } }
      if (chore.t <= 0) { chore.kind = null; chore.swept = false; mop.visible = false; bubbles2.forEach(m => m.material.opacity = 0); if (chore.picked) crabSay("🥭 Kiya hua meri jaan? Good. Keep feeding me."); } }
    // the BUILD A HOUSE button comes and goes
    buildBtn.t -= dt; if (!buildBtn.on && buildBtn.t <= 0 && st.playing) { buildBtn.on = true; buildBtn.t = 12; if (hud.build) hud.build.classList.add("on"); } else if (buildBtn.on && buildBtn.t <= 0) { buildBtn.on = false; buildBtn.t = (25 + Math.random() * 15) * PACE; if (hud.build) hud.build.classList.remove("on"); }
    houses.forEach(h => { if (h.userData.t < 1) { h.userData.t = Math.min(1, h.userData.t + dt * 0.5); const e = 1 - Math.pow(1 - h.userData.t, 3); h.scale.set(1, Math.max(0.001, e), 1); } });
    // the lion, the tiger and the crab who eats everything
    if (wild.phase === "idle" && !reduce) { wild.next -= dt; if (wild.next <= 0) { wild.phase = "lionIn"; lion.visible = true; lion.scale.setScalar(1.3); lion.position.set(-24, 0, -3); } }
    if (wild.phase === "lionIn") { if (walkCat(lion, tmpV2.set(-8.2, 0, -3), 4, dt)) { wild.phase = "stare"; wild.t = 4.5; hud.cap.textContent = "🦁 A lion walks in and stares at everything…"; hud.cap.classList.add("on"); } }
    else if (wild.phase === "stare") { wild.t -= dt; lion.rotation.y = 0.2; lion.userData.head.rotation.y = Math.sin(time * 0.8) * 0.9; lion.userData.head.rotation.z = 0.2;
      if (wild.t <= 0) { wild.phase = "tigerIn"; tiger.visible = true; tiger.scale.setScalar(1.3); tiger.position.set(-26, 0, -6); } }
    else if (wild.phase === "tigerIn") { lion.userData.head.rotation.y *= 0.9; if (walkCat(tiger, tmpV2.set(lion.position.x - 2.6, 0, lion.position.z - 0.4), 11, dt)) { wild.phase = "pounce"; wild.t = 0.8; } }
    else if (wild.phase === "pounce") { wild.t -= dt; const k = 1 - wild.t / 0.8; tiger.position.x += dt * 3.2; tiger.position.y = Math.sin(k * Math.PI) * 2; lion.scale.setScalar(Math.max(0.001, 1.3 * (1 - k)));
      if (wild.t <= 0) { tiger.position.y = 0; lion.visible = false; wild.phase = "tigerToCrab"; dmg("🐯 CHOMP", tiger.position.clone().add(new THREE.Vector3(0, 3, 0)), "crab"); hud.cap.textContent = "🐯 A tiger pounces and eats the lion!"; st.shake = 0.5; } }
    else if (wild.phase === "tigerToCrab") { if (walkCat(tiger, tmpV2.set(crab.position.x - 3.6 * st.crabScale, 0, crab.position.z + 2), 6, dt)) { wild.phase = "crabEats"; wild.t = 1.2; st.lunge = 1; } }
    else if (wild.phase === "crabEats") { wild.t -= dt; tiger.position.lerp(tmpV2.copy(crab.position).setY(1.5 * st.crabScale), Math.min(1, dt * 4)); tiger.scale.setScalar(Math.max(0.001, 1.3 * wild.t / 1.2)); tiger.rotation.z += dt * 8;
      if (wild.t <= 0) { tiger.visible = false; tiger.rotation.z = 0; wild.phase = "idle"; wild.next = (50 + Math.random() * 25) * PACE; dmg("🦀 CHOMP!", crab.position.clone().add(new THREE.Vector3(0, 4 * st.crabScale, 0)), "crab"); hud.cap.textContent = "🦀 …and the crab eats the tiger. The crab eats everything!"; st.crabScale = Math.min(4, st.crabScale * 1.03); setTimeout(() => hud.cap.classList.remove("on"), 3500); } }
    // the crab eats everything that lands near him
    { const Rr = 3.2 * st.crabScale * 1.45; let ate = 0;
      [coins, diamonds].forEach(P => { P.a.forEach((o, i) => { if (!o.on || o.p.y > 0.06) return; const dx = o.p.x - crab.position.x, dz = o.p.z - crab.position.z; if (dx * dx + dz * dz < Rr * Rr) { o.p.lerp(tmpV2.copy(crab.position).setY(1.6 * st.crabScale), Math.min(1, dt * 5)); if (o.p.distanceTo(tmpV2) < 0.8) { o.on = false; P.m.setMatrixAt(i, hide); ate++; } else { tmpM.compose(o.p, tmpQ.setFromEuler(o.r), tmpS); P.m.setMatrixAt(i, tmpM); } } }); P.m.instanceMatrix.needsUpdate = true; });
      chompT -= dt; if (ate && chompT <= 0) { chompT = 2.5; dmg("CHOMP", crab.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 3, 3.6 * st.crabScale, 0)), "miss"); } }
    // dhikr of the 99 Names
    if (!dz.on && st.playing) { dz.next -= dt; if (dz.next <= 0) startDhikr(); }
    if (dz.on) { dz.t -= dt;
      while (dz.t <= 0 && dz.i < NAMES.length) { dz.t += 0.11; const n = NAMES[dz.i++]; nameFlash(n); nameEffect(n[2]); }
      if (dz.i >= NAMES.length && dz.t <= -0.6) { dz.on = false; dz.next = (90 + Math.random() * 40) * PACE;   // and then: boom
        flashEl.classList.remove("on"); void flashEl.offsetWidth; flashEl.classList.add("on"); st.shake = 1.2; st.kb = 4; st.stun = 1.4; ham.qt = 1; quake.position.set(crab.position.x, 0.08, crab.position.z + 3);
        say("📿 99 · " + tx().subhan, "", 2600); setTimeout(() => hud.cap.classList.remove("on"), 2000); } }
    // rage
    if (rage.phase === "idle" && st.playing && !dz.on) { rage.next -= dt; if (rage.next <= 0) { rage.phase = "drink"; rage.t = 2.4; rCans.forEach(c2 => c2.visible = true); } }
    if (rage.phase === "drink") { rage.t -= dt; const k = rage.t > 1.2 ? 0 : 1;
      rCans.forEach((c2, j) => { const side = j ? 1 : -1, sip = (j === k); c2.position.copy(crab.position).add(tmpV3.set(sip ? 0 : side * 2.2 * st.crabScale, (sip ? 2.3 : 1.6) * st.crabScale * 1.45, 1.3 * st.crabScale)); c2.rotation.x = sip ? -1.8 + Math.sin(time * 14) * 0.1 : 0; if (j < k) c2.visible = false; });
      if (rage.t <= 0) { rCans.forEach(c2 => c2.visible = false); rage.phase = "rage"; rage.t = 8; say(tx().rage, "", 3200); bloodT = 0; qiy.next = Math.min(qiy.next, 7); } }
    if (rage.phase === "rage") { rage.t -= dt; rage.k = Math.min(1, rage.k + dt * 2);
      shellMat.emissive.setRGB(0.5 + Math.sin(time * 14) * 0.3, 0.02, 0); st.shake = Math.max(st.shake, 0.4); crab.position.x += Math.sin(time * 30) * 0.05;
      if (Math.random() < dt * 2.5) { st.lunge = 1; dmg(pick(["💥", "SMASH", "☄️", "🔥"]), crab.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 10, 3, (Math.random() - 0.5) * 6)), "crab"); }
      shrinkables.forEach((o, i) => { o.rotation.z = THREE.MathUtils.lerp(o.rotation.z, (i % 2 ? 1 : -1) * 1.25 * rage.k, Math.min(1, dt * 3)); });   // palms, gate and sign knocked down
      bikes.forEach((b2, i) => { b2.position.y += Math.abs(Math.sin(time * 9 + i)) * 0.6; b2.rotation.z = Math.sin(time * 7 + i) * 0.6; });
      houses.forEach((h2, i) => { h2.rotation.x = Math.sin(time * 12 + i) * 0.06; });
      if (rage.t <= 0) { rage.phase = "after"; rage.t = 2; hud.cap.textContent = "⚖️ " + tx().wrath; hud.cap.classList.add("on"); setTimeout(() => hud.cap.classList.remove("on"), 6500); } }
    if (rage.phase === "after") { rage.t -= dt; rage.k = Math.max(0, rage.k - dt * 0.6);
      shrinkables.forEach(o => { o.rotation.z *= 0.95; }); houses.forEach(h2 => h2.rotation.x *= 0.9); shellMat.emissive.lerp(tmpCol.set(0x2a0500), dt * 2);
      if (rage.t <= 0 && rage.k <= 0) { rage.phase = "idle"; rage.next = (70 + Math.random() * 30) * PACE; shrinkables.forEach(o => o.rotation.z = 0); } }
    // the gratitude ayah
    ayah.t -= dt; if (ayah.t <= 0 && st.playing) { ayah.t = (70 + Math.random() * 30) * PACE; showAyah(); }
    if (prayS.bow > 0) { if (!prayS.on) prayS.bow = Math.max(0, prayS.bow - dt); scorp.rotation.x = -0.5 * Math.min(1, prayS.bow * 2); if (prayS.bow === 0) scorp.rotation.x = 0; }   // the scorpion bows in prayer
    // when the game is going well, everyone grows a third eye; the crab's is the biggest
    if (!mystic.on && st.round >= 2) { mystic.on = true; hud.cap.textContent = "👁️ Everyone begins growing a third eye…"; hud.cap.classList.add("on"); setTimeout(() => hud.cap.classList.remove("on"), 3500); }
    if (mystic.on) {
      thirdEye(crab, 0, 2.55, 0.85, 0.32, 1, true); thirdEye(scorp, 0, 0.72, -0.72, 0.09, -1);
      beggars.forEach(b2 => thirdEye(b2, 0, 0.72, -0.72, 0.09, -1));
      wives.children.forEach(w => w.userData.upper && thirdEye(w.userData.upper, 0, 1.17, 0.28, 0.06, 1));
      gals.forEach(w => thirdEye(w, 0, 2.24, 0.17, 0.05, 1)); pickers.forEach(w => w.visible && thirdEye(w, 0, 2.3, 0.18, 0.05, 1));
      eyes3.forEach((g, i) => { const u = g.userData; u.t = Math.min(1, u.t + dt * 0.4); const pulse = u.big ? 1 + Math.sin(time * 3) * 0.12 : 1; g.scale.setScalar(Math.max(0.001, u.t) * pulse); u.glow.material.opacity = (u.big ? 0.75 : 0.45) + Math.sin(time * 4 + i) * 0.2; });
    }
    // the cusp of magic → Gemini → the Day of Judgement
    if (mystic.phase === "idle" && mystic.on && st.round >= mystic.nextRound && st.playing) { mystic.phase = "cusp"; mystic.t = 7; mystic.nextRound = st.round + 3; say("👁️ The crab's third eye is the biggest, strongest and most powerful", "", 2600); crabSay(CUSP); }
    else if (mystic.phase === "cusp") { mystic.t -= dt; if (mystic.t <= 0) { mystic.phase = "gemini"; mystic.t = 7; st.gc = true; tagLang = ""; setHud(); twins.forEach((t2, k) => { t2.visible = true; t2.position.set(crab.position.x + (k ? 1 : -1) * 5 * st.crabScale, 34, crab.position.z + 3); }); say("♊ Gemini comes to the crab's aid! He is now GEMINI-CANCER ♋", "", 3000); } }
    else if (mystic.phase === "gemini") { mystic.t -= dt;
      if (mystic.t <= 2.5 && !mystic.trumpet) { mystic.trumpet = true; qiy.next = 0; }
      if (mystic.t <= 0 && window.coachQiyamah) { mystic.phase = "scene"; mystic.trumpet = false; st.playing = false; Object.keys(keys).forEach(x => keys[x] = false);
        window.coachQiyamah.play(() => { st.playing = true; mystic.phase = "idle"; }); } }
    // Gemini stays beside Gemini-Cancer: floating on either side, a ribbon of light arching over him
    if (st.gc) { const gx = crab.position.x, gz = crab.position.z + 2.6 * st.crabScale, side = 3.4 + 2.2 * st.crabScale;
      twins.forEach((t2, k) => { const sd = k ? 1 : -1, tgtY = 1.4 + Math.sin(time * 1.6 + k * 2) * 0.35;
        t2.position.x += (gx + sd * side - t2.position.x) * Math.min(1, dt * 2); t2.position.z += (gz - t2.position.z) * Math.min(1, dt * 2); t2.position.y += (tgtY - t2.position.y) * Math.min(1, dt * 2.5);
        t2.rotation.y = -sd * 0.45 + Math.sin(time + k) * 0.1; const u = t2.userData; u.star.rotation.y += dt * 2; u.ring.rotation.z += dt * 0.8;
        u.arms[0].rotation.z = -0.25 - (k ? 0 : 1) * (0.9 + Math.sin(time * 2) * 0.2); u.arms[1].rotation.z = 0.25 + (k ? 1 : 0) * (0.9 + Math.sin(time * 2) * 0.2);   // reaching towards the crab
        u.sparks.children.forEach(s3 => { const d = s3.userData, an = d.a + time * 1.4; s3.position.set(Math.cos(an) * d.r, d.y + Math.sin(time * 3 + d.a) * 0.15, Math.sin(an) * d.r); s3.material.opacity = 0.5 + Math.sin(time * 6 + d.a * 3) * 0.5; });
        t2.userData.flow.rotation.x = Math.sin(time * 1.3 + k) * 0.08; });
      const a0 = twins[0].position, a1 = twins[1].position, top = 6.2 * st.crabScale + 3;
      ribbon.forEach((r2, i) => { const t3 = i / (ribbon.length - 1); r2.position.set(THREE.MathUtils.lerp(a0.x, a1.x, t3), THREE.MathUtils.lerp(a0.y + 5.5, a1.y + 5.5, t3) + Math.sin(t3 * Math.PI) * top * 0.5, THREE.MathUtils.lerp(a0.z, a1.z, t3)); r2.material.opacity = 0.55 + Math.sin(time * 4 - i * 0.6) * 0.35; });
      gcLabel.position.set(gx, 8.6 * st.crabScale + 4.5, crab.position.z + 1); gcLabel.material.opacity = Math.min(1, gcLabel.material.opacity + dt); }
    // TOUCH ME / KILL ME flashes
    if (!reduce) { tauntEl.t -= dt; if (tauntEl.t <= 0) { tauntEl.t = (14 + Math.random() * 10) * PACE; taunt(); } }
    // the cologne and perfume care package
    if (pkg.phase === "idle" && st.playing) { pkg.next -= dt; if (pkg.next <= 0) { pkg.phase = "fall"; care.visible = true; care.userData.chute.visible = true; care.position.set(pos.x + (Math.random() < 0.5 ? -2.5 : 2.5), 24, pos.z - 1); say(tx().care, "", 2200); } }
    if (pkg.phase === "fall") { care.position.y -= dt * 4.5; care.rotation.y += dt * 0.6; care.position.x += Math.sin(time * 1.3) * dt;
      if (care.position.y <= 0.45) { care.position.y = 0.45; care.userData.chute.visible = false; pkg.phase = "open"; pkg.t = 0.8; } }
    if (pkg.phase === "open") { pkg.t -= dt; if (pkg.t <= 0) { pkg.phase = "use"; pkg.t = 2.4; bottles.forEach((bt, k) => { bt.visible = true; }); } }
    if (pkg.phase === "use") { pkg.t -= dt;   // the scorpion sprays itself
      bottles.forEach((bt, k) => { bt.position.set(pos.x + (k ? 0.8 : -0.8), 2 + Math.sin(time * 6 + k) * 0.1, pos.z - 0.6); bt.rotation.z = (k ? -1 : 1) * 0.6; });
      mistS.forEach((m, k) => { const a = time * 3 + k; m.position.set(pos.x + Math.cos(a) * (0.6 + (k % 3) * 0.3), 1 + (k % 4) * 0.4, pos.z + Math.sin(a) * 0.6); m.scale.setScalar(1 + (k % 3) * 0.4); m.material.opacity = 0.6 * Math.min(1, pkg.t); });
      if (pkg.t <= 0) { pkg.phase = "after"; pkg.t = 7; care.visible = false; bottles.forEach(bt => bt.visible = false); mistS.forEach(m => m.material.opacity = 0);
        say(tx().nothing, "", 2200); humiliate(1.5); dmg("😳", pos.clone().add(new THREE.Vector3(0, 2.4, 0)), "miss"); st.stun = Math.max(st.stun, 1);
        pkg.bub = bubble("🦀 " + tx().comfort); pkg.bub.scale.multiplyScalar(0.9); pkg.bub.position.set(0, 6.2, 0); crab.add(pkg.bub); } }
    if (pkg.phase === "after") { pkg.t -= dt; if (pkg.t <= 0) { if (pkg.bub) crab.remove(pkg.bub); pkg.phase = "idle"; pkg.next = (45 + Math.random() * 20) * PACE; } }
    // the energy drink
    if (drink.phase === "idle" && st.playing) { drink.next -= dt; if (drink.next <= 0) { drink.phase = "fall"; can.visible = true; can.position.set(pos.x + (Math.random() - 0.5) * 3, 26, (pos.z + crab.position.z) / 2); } }
    if (drink.phase === "fall") { can.position.y -= dt * 9; can.rotation.z += dt * 4; can.rotation.y += dt * 3;
      if (can.position.y < 6) { drink.phase = "snag"; drink.t = 0; st.lunge = 1; } }
    if (drink.phase === "snag") { drink.t += dt; const mouth = tmpV2.copy(crab.position).add(tmpV3.set(0, 2.2 * st.crabScale * 1.45, 1.2 * st.crabScale)); can.position.lerp(mouth, Math.min(1, dt * 5)); can.rotation.set(0, 0, 0);
      if (drink.t > 0.6) { drink.phase = "drink"; drink.t = 1.4; } }
    if (drink.phase === "drink") { drink.t -= dt; can.rotation.x = -1.8 + Math.sin(time * 12) * 0.1; can.position.copy(crab.position).add(tmpV3.set(0, 2.3 * st.crabScale * 1.45, 1.1 * st.crabScale));
      if (drink.t <= 0) { drink.phase = "idle"; can.visible = false; drink.next = (30 + Math.random() * 15) * PACE;
        st.crabScale = Math.min(4, st.crabScale * 1.08); st.wealth *= 1.25; st.hp = 100; st.shake = 0.6; strength(Math.min(8, st.round + 1)); setHud(); rampage = Math.max(rampage, 4);
        say(tx().drink, "", 2600); addGals(2); if (gals.length) { hud.cap.textContent = tx().squad; hud.cap.classList.add("on"); setTimeout(() => hud.cap.classList.remove("on"), 4200); }
        dmg("⚡⚡⚡", crab.position.clone().add(new THREE.Vector3(0, 4 * st.crabScale, 0)), "crab"); } }
    // the armed event: every woman grabs a gun and opens fire on the scorpion
    if (!armed.on && st.playing && (pickers.some(w => w.visible) || gals.length)) { armed.next -= dt; if (armed.next <= 0) { armed.on = true; armed.t = 13; say(tx().armed, "", 2400); } }
    if (armed.on) { armed.t -= dt; if (armed.t <= 0) { armed.on = false; armed.next = (40 + Math.random() * 20) * PACE; pickers.forEach(w => disarm(w.userData)); gals.forEach(w => disarm(w.userData)); } }
    tracerPool.forEach(l => { if (l.userData.t > 0) { l.userData.t -= dt; if (l.userData.t <= 0) l.material.opacity = 0; } });
    heat.v = Math.max(0, heat.v - dt * 0.05); if (hud.heat) { const n = Math.round(heat.v); hud.heat.textContent = "😳 " + tx().heat + " " + "●".repeat(n) + "○".repeat(5 - n); hud.heat.classList.toggle("max", n >= 5); }
    // the women: gym, then back to serve the crab (unless they are armed)
    gals.forEach((w, i) => { const u = w.userData;
      if (armed.on) { armedStep(w, u, dt, i + 4); return; }
      if (blossom.frenzy > 0) { frenzyStep(w, u, i + 4, dt); return; } else if (u.props) u.props.forEach(o => o.visible = false);
      u.arms[1].rotation.x *= 0.9;
      if (u.state === "gym") u.target.copy(GYM_SPOT).add(tmpV3.set((i % 3 - 1) * 1.3, 0, Math.floor(i / 3) * 1.3 - 1.3));
      else if (u.state === "serve") u.target.set(crab.position.x + ((i % 5) - 2) * 2.2, 0, crab.position.z + 2.8 + 1.8 * st.crabScale + Math.floor(i / 5));
      const d = tmpV3.copy(u.target).sub(w.position); d.y = 0; const dist = d.length(), moving = dist > 0.3 && (u.state === "gym" || u.state === "serve");
      if (moving) { d.normalize(); w.position.addScaledVector(d, Math.min(dist, dt * 3)); w.rotation.y = Math.atan2(d.x, d.z); }
      u.legs.forEach((l, k) => l.rotation.x = moving ? Math.sin(time * 9 + k * Math.PI) * 0.5 : 0); w.position.y = 0;
      if (u.state === "gym" && !moving) { u.state = "workout"; u.t = 4 + Math.random() * 2; }
      else if (u.state === "workout") { u.t -= dt; const sq = Math.max(0, Math.sin(time * 4 + i)); w.position.y = -sq * 0.25; u.legs.forEach(l => l.rotation.x = -sq * 0.6); u.arms.forEach(a => a.rotation.x = -1.5 - Math.sin(time * 4 + i) * 0.8); w.rotation.y = Math.PI / 2 * -1;
        if (u.t <= 0) { u.state = "serve"; u.arms.forEach(a => a.rotation.x = 0); u.tray.visible = true; if (u.brief) u.brief.visible = false; } }
      else if (u.state === "serve" && !moving) { u.state = "attend"; u.t = 7; }
      else if (u.state === "attend") { u.t -= dt; const fc = Math.atan2(crab.position.x - w.position.x, crab.position.z - w.position.z);
        w.rotation.set(0, fc, (i % 2 ? 1 : -1) * 1.38, "YXZ"); w.position.y = 0.36; u.arms[0].rotation.x = -1.3; u.legs[0].rotation.x = 0.15; u.legs[1].rotation.x = 0.55;   // reclining beside him
        if (u.t <= 0) { u.state = "gym"; w.rotation.set(0, fc, 0); w.position.y = 0; u.tray.visible = false; u.arms[0].rotation.x = 0; if (u.brief) u.brief.visible = true; } }
      swayHair(u.hair, time, i, u.state === "attend"); });
    // royal tags, fireflies and the horror numbers
    royalTags();
    for (let i = 0; i < FF; i++) { const sd = ffSeed[i]; ffPos[i * 3] = sd[0] + Math.sin(time * 0.5 + sd[3]) * 1.5; ffPos[i * 3 + 1] = sd[1] + Math.sin(time * 1.3 + sd[3] * 2) * 0.5; ffPos[i * 3 + 2] = sd[2] + Math.cos(time * 0.4 + sd[3]) * 1.5; }
    ffGeo.attributes.position.needsUpdate = true; fireflies.material.opacity = 0.55 + Math.sin(time * 3) * 0.25;
    finalPass.uniforms.time.value = time % 100; finalPass.uniforms.vig.value = 0.55 + omen * 0.09;
    if (!reduce) { horror.t -= dt; if (horror.t <= 0) { horror.t = (8 + Math.random() * 6) * PACE - Math.min(omen, 3) * 0.6; flash1315(); setTimeout(() => { if (window.coachWhisper && inView) window.coachWhisper(root); }, 1100); } }

    // the ring sequence: drop -> AL-MUDHILL -> AL-GHANI and the flood -> everything sucked into the crab and the mansion
    act.v = Math.max(0, act.v - dt * 0.3); seq.cool -= dt;
    if (seq.phase === "idle" && st.playing && act.v > 7 && seq.cool <= 0 && ham.phase === "idle") { act.v = 0; startRing(); }
    if (seq.phase !== "idle") {
      seq.t -= dt; const top = crab.position.clone().add(new THREE.Vector3(0, 6.4 * st.crabScale, 0));
      if (seq.phase === "fall") { ring.position.lerp(top, Math.min(1, dt * 2.2)); ring.position.y = Math.max(top.y, ring.position.y - dt * 22); ring.rotation.y += dt * 5; ring.rotation.x = 0.35;
        if (seq.t <= 0) { seq.phase = "mudhil"; seq.t = 2.6; st.shake = 0.9; nameBanner("AL-MUDHILL", "المُذِلّ", tx().mudhil); st.kb = 3; st.stun = 1.2; } }
      else if (seq.phase === "mudhil") { ring.position.copy(top); ring.position.y += Math.sin(time * 3) * 0.3; ring.rotation.y += dt * 2.5;
        if (seq.t <= 0) { seq.phase = "ghani"; seq.t = 3; nameBanner("AL-GHANI", "الغَنِيّ", tx().ghani); drop(coins, coins.n, true, false); drop(diamonds, diamonds.n, true, true); rain(MAXB); } }
      else if (seq.phase === "ghani") { ring.position.copy(top); ring.rotation.y += dt * 2.5; drop(diamonds, small ? 2 : 4, true, true); drop(coins, 2, true, false);
        if (seq.t <= 0) { seq.phase = "suck"; seq.t = 2.4; suck = 1; } }
      else if (seq.phase === "suck") { suck = Math.max(0.001, seq.t / 2.4);
        suckTarget[0].copy(crab.position).setY(1.5 * st.crabScale); suckTarget[1].copy(mansion.position).setY(6 * mansionK);
        ring.position.lerp(crab.position, dt * 2); ring.scale.multiplyScalar(1 - dt * 1.2); st.shake = Math.max(st.shake, 0.15);
        if (seq.t <= 0) { seq.phase = "idle"; suck = 0; ring.visible = false; seq.cool = 32 + Math.random() * 12;
          st.crabScale = Math.min(3.6, st.crabScale * 1.07); mansionK = Math.min(1.7, mansionK * 1.08); mansion.scale.setScalar(mansionK);
          shrinkK = Math.max(0.68, shrinkK * 0.95); shrinkables.forEach(o => o.scale.setScalar(shrinkK));
          omen = Math.min(6, omen + 1); howl(0.3, 0.9); howl(1.1, 1.15);
          st.wealth += 1200000 + Math.random() * 800000; setHud(); } }
    }
    // the moon grows more ominous, and the wolves close in
    { const ok = Math.min(1, omen / 6); moon.scale.setScalar(1 + ok * 0.45); moonGlow.scale.set(120 + ok * 90, 120 + ok * 90, 1); }
    wolfPack.forEach((w, i) => {
      const u = w.userData, on = i < omen * 2;
      if (!on) { w.visible = false; return; }
      if (!w.visible) { w.visible = true; u.r = 30; }
      const want = Math.max(3.4, 15 - omen * 1.9) + (i % 3) * 0.8; u.r += (want - u.r) * Math.min(1, dt * 0.35);
      const tx2 = pos.x + Math.sin(u.a) * u.r, tz2 = pos.z + Math.cos(u.a) * u.r;
      const moving = Math.hypot(tx2 - w.position.x, tz2 - w.position.z) > 0.3;
      w.position.x += (tx2 - w.position.x) * Math.min(1, dt * 1.2); w.position.z += (tz2 - w.position.z) * Math.min(1, dt * 1.2);
      w.scale.setScalar(1.25); w.lookAt(pos.x, 0, pos.z);
      u.legs.forEach((lg, k) => { lg.rotation.x = moving ? Math.sin(time * 10 + k * Math.PI) * 0.5 : 0; });
    });

    // the shopping-spree joke
    if (st.playing && seq.phase === "idle" && ham.phase === "idle" && !pray.on && !fire.dying.length) { shop.t -= dt;
      if (shop.t <= 0 && window.coachMall && !(window.coachCourt && window.coachCourt.busy())) { shop.t = (70 + Math.random() * 25) * PACE; st.playing = false; Object.keys(keys).forEach(x => keys[x] = false);
        humiliate(2); window.coachMall.play(shop.level++, () => { st.playing = true; st.kb = 2; say(tx().hit, "", 400); }); } }

    // the Hammer of Justice
    if (ham.phase === "idle" && st.playing && !weap.kind && dual.phase === "idle" && !magic.mode) { ham.next -= dt; if (ham.next <= 0) {
      const adlName = Math.random() < 0.5; hamFace.map = hamFace.emissiveMap = adlName ? hamTex.adl : hamTex.hakam; hamFace.needsUpdate = true;
      ham.phase = "raise"; ham.t = 1.3; hammer.visible = true; say(tx().hammer, "", 1300); } }
    if (ham.phase === "raise") { ham.t -= dt; hammer.rotation.x = -0.2 - (1 - ham.t / 1.3) * 1.1; hammer.scale.setScalar(Math.min(1, 1.3 - ham.t + 0.3)); rampage = Math.max(rampage, 1);
      if (ham.t <= 0) { ham.phase = "slam"; ham.t = 0.18; } }
    if (ham.phase === "slam") { ham.t -= dt; hammer.rotation.x = -1.3 + (1 - ham.t / 0.18) * 2.9;
      if (ham.t <= 0) { ham.phase = "after"; ham.t = 1.2; hammer.rotation.x = 1.6; st.shake = 1.4; ham.qt = 1;
        quake.position.x = crab.position.x; quake.position.z = crab.position.z + 4 * st.crabScale;
        ham.vy = 16; ham.fly = 0.001; st.kb = 5; st.stun = 2.2; crabHits(["88888888", "622", "222222"]); drop(diamonds, 60, true, true); } }
    if (ham.phase === "after") { ham.t -= dt; if (ham.t <= 0) { ham.phase = "idle"; hammer.visible = false; hammer.rotation.x = 0; ham.next = (50 + Math.random() * 20) * PACE; } }
    if (ham.qt > 0) { ham.qt = Math.max(0, ham.qt - dt * 0.9); quake.scale.setScalar(2 + (1 - ham.qt) * 26); quake.material.opacity = ham.qt * 0.9; }
    if (ham.fly > 0) {   // the scorpion goes flying… and survives, so the case goes to court
      ham.vy -= 22 * dt; ham.fly += ham.vy * dt; scorp.position.y = ham.fly; scorp.rotation.x += dt * 9;
      if (ham.fly <= 0) { ham.fly = 0; scorp.position.y = 0; scorp.rotation.x = 0;
        if (window.coachCourt && !window.coachCourt.busy()) { st.playing = false; const k = Object.keys(keys); k.forEach(x => keys[x] = false);
          window.coachCourt.play(() => { st.playing = true; niceTry(); }); } } }

    // rampage: diamonds pour down and DIAMOND DIGGER lights up the sky
    if (dual.phase === "wield" || weap.kind) rampage = Math.max(rampage, 1);
    if (rampage > 0) { rampage -= dt; drop(diamonds, small ? 3 : 6, Math.random() < 0.5, true); }
    if (fx.dd) { const tgt = rampage > 0 ? 0.95 : 0; fx.dd.material.opacity += (tgt - fx.dd.material.opacity) * Math.min(1, dt * 4); fx.dd.visible = fx.dd.material.opacity > 0.01; fx.dd.scale.setScalar(fx.dd.userData.base * (1 + Math.sin(time * 6) * 0.03 * (rampage > 0 ? 1 : 0))); }

    // constant money weather: bills, coins and diamonds
    if (Math.random() < dt * 4) rain(1);
    if (Math.random() < dt * 6) drop(coins, 1, true, false);
    drop(diamonds, Math.random() < (small ? 0.35 : 0.6) ? 1 : 0, true, true);
    stepPool(coins, dt, 25); stepPool(diamonds, dt, 0);
    if (fx.spray) fx.spray.scale.setScalar(1 + Math.sin(time * 6) * 0.15);
    fx.beams.forEach(({ beam, side }) => { beam.rotation.z = Math.sin(time * 0.6 + side) * 0.5; beam.rotation.x = Math.PI + Math.sin(time * 0.4 + side * 2) * 0.25; });
    if (fx.gold) fx.gold.material.opacity = 0.7 + Math.sin(time * 1.3) * 0.15;

    // twin knives: fall from the sky, then the crab dual-wields and slashes
    const dist = Math.hypot(pos.x - crab.position.x, pos.z - crab.position.z);
    if (dual.phase === "idle" && st.playing) { dual.next -= dt; if (dual.next <= 0) { dual.phase = "falling"; dual.t = 0; knives.forEach((k, i) => { k.visible = true; k.position.set(crab.position.x + (i ? 2.5 : -2.5) * st.crabScale, 22, crab.position.z + 1); }); say(tx().knives, "", 1400); } }
    if (dual.phase === "falling") { dual.t += dt; knives.forEach((k, i) => { k.position.y -= dt * 18; k.rotation.z += dt * 14; }); if (knives[0].position.y < 2.2 * st.crabScale) { dual.phase = "wield"; dual.t = 6.5; knives.forEach((k, i) => { scene.remove(k); claws[i].g.add(k); k.position.set(0, 0.6, 1.5); k.rotation.set(0, 0, 0); }); } }
    if (dual.phase === "wield") {
      dual.t -= dt; dual.hitCool -= dt;
      claws.forEach((c, i) => { c.g.rotation.y = c.side * (0.4 + Math.sin(time * 18 + i * 1.6) * 1.1); c.g.rotation.x = Math.sin(time * 14 + i) * 0.6; });
      slash.position.set(crab.position.x, 1.6 * st.crabScale, crab.position.z + 1.5 * st.crabScale); slash.rotation.set(-Math.PI / 2 + Math.sin(time * 9) * 0.6, 0, time * 22); slash.scale.setScalar(st.crabScale); slash.material.opacity = 0.35 + Math.abs(Math.sin(time * 18)) * 0.4;
      if (dist < 3.4 * st.crabScale + 2.6 && dual.hitCool <= 0) { dual.hitCool = 0.9; st.kb = 3.4; st.stun = 0.8; st.shake = 0.5; say(tx().sliced, "", 800); crabHits("3434343434"); }
      if (st.lunge <= 0 && Math.random() < dt * 0.8) st.lunge = 1;
      if (dual.t <= 0) { dual.phase = "idle"; dual.next = (18 + Math.random() * 12) * PACE - Math.min(st.round, 5); knives.forEach(k => { k.parent && k.parent.remove(k); scene.add(k); k.visible = false; }); slash.material.opacity = 0; }
    }

    // crab magic: a purple rune, then the scorpion is blasted away or dragged in for an attack
    magic.next -= dt;
    if (!magic.mode && magic.next <= 0 && st.playing) { magic.mode = Math.random() < 0.5 ? "push" : "pull"; magic.t = 2.2; say(magic.mode === "push" ? tx().push : tx().pull, "", 1300); }
    if (magic.mode) {
      magic.t -= dt; const k = Math.min(1, (2.2 - magic.t) * 2) * Math.min(1, magic.t * 3);
      rune.position.set(crab.position.x, 0.06, crab.position.z); rune.scale.setScalar(st.crabScale * (0.9 + (2.2 - magic.t) * 0.25)); rune.rotation.z += dt * 2.5; rune.material.opacity = k * 0.9;
      magicLight.position.set(crab.position.x, 3, crab.position.z + 2); magicLight.intensity = k * 40;
      scorp.position.y = Math.sin(time * 10) * 0.15 * k;
      if (magic.mode === "push") pos.z += dt * 9 * k;
      else { pos.z += (crab.position.z + 2.6 * st.crabScale + 1.6 - pos.z) * Math.min(1, dt * 3 * k); pos.x += (crab.position.x - pos.x) * Math.min(1, dt * 2 * k); }
      if (magic.t <= 0) { const m = magic.mode; magic.mode = null; magic.next = (14 + Math.random() * 10) * PACE - Math.min(st.round, 5); rune.material.opacity = 0; magicLight.intensity = 0;
        if (m === "pull") { if (dual.phase === "wield") { st.kb = 4; st.stun = 1; st.shake = 0.6; say(tx().sliced, "", 900); crabHits("3434343434"); } else { weap.next = 0; st.lunge = 1; } } }
    }

    // Al-Buraq gallops across the sky now and then
    if (!flight.on && !reduce) { flight.next -= dt; if (flight.next <= 0) { flight.on = true; flight.t = 0; flight.dir = Math.random() < 0.5 ? 1 : -1; buraq.visible = true; buraq.userData.trail.forEach(t => t.visible = true); if (!qiy.on && !split.on) { hud.cap.textContent = tx().buraq; hud.cap.classList.add("on"); } } }
    if (flight.on) {
      flight.t += dt; const k = flight.t / 11, x = flight.dir * (-170 + k * 340);
      buraq.position.set(x, 43 + Math.sin(k * Math.PI) * 4 + Math.sin(time * 3) * 1.2, -175); buraq.rotation.y = flight.dir > 0 ? 0 : Math.PI;
      buraq.userData.legs.forEach((lg, j) => { lg.rotation.z = Math.sin(time * 9 + j * 1.6) * 0.7; });
      buraq.userData.wings.forEach((w, j) => { w.rotation.x = Math.sin(time * 5) * 0.6 * (j ? 1 : -1); });
      buraq.userData.trail.forEach((t, j) => { t.position.set(x - flight.dir * (5 + j * 6), buraq.position.y - 1 - j * 0.4, -175); });
      if (k >= 1) { flight.on = false; flight.next = (55 + Math.random() * 35) * PACE; buraq.visible = false; buraq.userData.trail.forEach(t => t.visible = false); if (!qiy.on && !split.on && hud.cap.textContent === tx().buraq) hud.cap.classList.remove("on"); }
    }
    // the moon splits in half on its own, sometimes (54:1)
    if (!split.on && !qiy.on && !reduce) { split.next -= dt; if (split.next <= 0) { split.on = true; split.t = 0; hud.cap.textContent = tx().moon; hud.cap.classList.add("on"); } }
    if (split.on && !qiy.on) {
      split.t += dt; const sep = 10 * Math.sin(Math.PI * Math.min(1, split.t / 9));
      moon.visible = false; craters.forEach(c => c.visible = false); moonL.visible = moonR.visible = true;
      moonL.position.copy(moonPos).add(new THREE.Vector3(-sep, 0, 0)); moonR.position.copy(moonPos).add(new THREE.Vector3(sep, 0, 0));
      if (split.t >= 9) { split.on = false; split.next = (45 + Math.random() * 30) * PACE; moon.visible = true; craters.forEach(c => c.visible = true); moonL.visible = moonR.visible = false; hud.cap.classList.remove("on"); }
    }

    // Qiyamah: the angel blows the Trumpet, shockwaves roll, the moon splits
    if (!reduce) qiy.next -= dt;
    if (!qiy.on && qiy.next <= 0) { qiy.on = true; qiy.t = 11; sur.visible = true; hud.cap.textContent = tx().sur; hud.cap.classList.add("on"); trumpet(); }
    if (qiy.on) {
      qiy.t -= dt; const life = 11 - qiy.t;
      sur.scale.setScalar(Math.min(1, life * 0.8)); surGlow.material.opacity = 0.35 + Math.sin(time * 5) * 0.2;
      angel.children.forEach(c => { if (c.userData.sd) c.rotation.y = c.userData.sd * (0.25 + Math.sin(time * 2.2) * 0.3); });
      waves.forEach((w, i) => { const ph = ((life * 0.45 + i / 3) % 1); w.scale.setScalar(6 + ph * 70); w.material.opacity = (1 - ph) * 0.7; });
      st.shake = Math.max(st.shake, 0.12);
      if (life > 3) { if (!moonL.visible) { hud.cap.textContent = tx().moon; } moon.visible = false; craters.forEach(c => c.visible = false); moonL.visible = moonR.visible = true; const sep = Math.min(10, (life - 3) * 6); moonL.position.copy(moonPos).add(new THREE.Vector3(-sep, 0, 0)); moonR.position.copy(moonPos).add(new THREE.Vector3(sep, 0, 0)); }
      if (qiy.t <= 0) { qiy.on = false; qiy.next = (60 + Math.random() * 30) * PACE; sur.visible = false; waves.forEach(w => w.material.opacity = 0); moon.visible = true; craters.forEach(c => c.visible = true); moonL.visible = moonR.visible = false; hud.cap.classList.remove("on"); }
    }

    // camera: follow behind the scorpion, framing the crab, moon and mansion
    st.shake = Math.max(0, st.shake - dt);
    const sh = reduce ? 0 : st.shake;
    camPos.lerp(new THREE.Vector3(pos.x * 0.55, 4.6 + st.crabScale * 1.1, pos.z + 8.5 + st.crabScale * 1.6), 1 - Math.pow(0.002, dt));
    camera.position.set(camPos.x + (Math.random() - 0.5) * sh, camPos.y + (Math.random() - 0.5) * sh, camPos.z);
    look.set((pos.x + crab.position.x) * 0.4, 1.2 + st.crabScale * 1.1, THREE.MathUtils.lerp(pos.z, crab.position.z, 0.62));
    camera.lookAt(look);

    if (msgT > 0 && msgT < 99999) { msgT -= dt * 1000; if (msgT <= 0) hud.msg.classList.remove("on"); }
    composer.render(dt);
    raf = requestAnimationFrame(loop);
  }
  // Re-label the HUD if the visitor switches language
  new MutationObserver(setHud).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // test hook
  window.__g3 = { pr: () => pr, st, pos, keys, niceTry, doSting, rain, blood: () => { bloodT = 0; }, inView: () => inView, weapon: k => { weap.next = 0; st.playing = true; }, knives: () => { dual.next = 0; st.playing = true; }, magic: () => { magic.next = 0; st.playing = true; }, qiyamah: () => { qiy.next = 0; }, manual: () => { man.next = 0; st.playing = true; }, drink: () => { drink.next = 0; st.playing = true; }, arm: () => { armed.next = 0; st.playing = true; }, gals: n => addGals(n), eagle: () => { eg.next = 0; }, flip: () => { flip.next = 0; st.playing = true; }, buraq: () => { flight.next = 0; }, split: () => { split.next = 0; }, pray: () => { pray.next = 0; st.playing = true; }, shop: () => { shop.t = 0; st.playing = true; }, crossfire: () => { st.playing = true; if (!fire.done) crossfire(); }, ring: () => { st.playing = true; seq.cool = 0; act.v = 99; }, omen: () => omen, hammer: () => { ham.next = 0; st.playing = true; } };
}
