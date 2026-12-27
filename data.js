// محتوى الدروس: كل وحدة = 10 كلمات/عبارات = درسان (5 + 5)
// الحقول: en الإنجليزية | ar المعنى | ex جملة مثال (يجب أن تحتوي en) | exAr ترجمتها | tip ملاحظة ثقافية/نطق
const DATA = {
  units: [
    {
      ar: "التحيات والأساسيات", en: "Greetings & Basics", icon: "👋", color: "#58cc02", track: "newcomer",
      items: [
        { en: "Hello", pron: "هيلو", ar: "مرحباً", ex: "Hello, my name is Sam.", exAr: "مرحباً، اسمي سام." },
        { en: "Kia ora", pron: "كي-أورا", tag: "maori", say: "Key-aw-rah", sayEx: "Key-aw-rah! Welcome to Auckland.", ar: "أهلاً (تحية ماورية)", ex: "Kia ora! Welcome to Auckland.", exAr: "أهلاً! مرحباً بك في أوكلاند.", tip: "تُستخدم يومياً في نيوزيلندا للتحية وللشكر، حتى بين غير الماوريين. تُنطق تقريباً «كي-أورا» (أو «كيورا» بالحديث السريع)." },
        { en: "How's it going?", pron: "هاوز إت غوينغ؟", ar: "كيف الحال؟", ex: "Hey, how's it going?", exAr: "مرحباً، كيف الحال؟", tip: "الردّ المعتاد: Good, thanks. You?" },
        { en: "Good as gold", pron: "غود آز غولد", tag: "culture", ar: "بخير تماماً / ممتاز", ex: "How are you? Good as gold!", exAr: "كيف حالك؟ ممتاز!" },
        { en: "Cheers", pron: "تشيرز", tag: "culture", ar: "شكراً (بشكل ودّي)", ex: "Cheers for the lift.", exAr: "شكراً على التوصيلة.", tip: "الكيوي يقولون Cheers بمعنى شكراً أكثر من معنى نخب." },
        { en: "No worries", pron: "نو وَريز", tag: "culture", ar: "لا تقلق / عفواً", ex: "Thanks! No worries.", exAr: "شكراً! عفواً.", tip: "من أكثر العبارات النيوزيلندية استخداماً: ردّ على الشكر أو الاعتذار." },
        { en: "Sweet as", pron: "سويت آز", tag: "slang", ar: "تمام / رائع", ex: "Meet at six? Sweet as.", exAr: "نلتقي الساعة السادسة؟ تمام." },
        { en: "Nice to meet you", ar: "تشرفت بمعرفتك", ex: "Nice to meet you, I'm Sara.", exAr: "تشرفت بمعرفتك، أنا سارة." },
        { en: "Excuse me", ar: "لو سمحت / عن إذنك", ex: "Excuse me, where is the toilet?", exAr: "لو سمحت، وين الحمّام؟", tip: "كلمة toilet عادية تماماً في نيوزيلندا ولا تُعتبر فظّة." },
        { en: "See you later", pron: "سي يا ليتر", ar: "أراك لاحقاً", ex: "I've got to go. See you later!", exAr: "لازم أروح. أراك لاحقاً!", tip: "ويُقال أيضاً: See ya." }
      ]
    },
    {
      ar: "المقاهي والأكل", en: "Cafés & Food", icon: "☕", color: "#1cb0f6", track: "newcomer",
      items: [
        { en: "Flat white", pron: "فلات وايت", tag: "culture", ar: "فلات وايت (إسبريسو مع حليب مخفوق ناعم)", ex: "I'll have a flat white, please.", exAr: "سآخذ فلات وايت من فضلك.", tip: "القهوة الأشهر في نيوزيلندا وأستراليا." },
        { en: "Long black", pron: "لونغ بلاك", tag: "culture", ar: "قهوة سوداء مركّزة (إسبريسو فوق ماء ساخن)", ex: "A long black with no sugar.", exAr: "لونغ بلاك بدون سكر." },
        { en: "Takeaway", pron: "تيك أواي", tag: "usnz", ar: "طلب سفري", ex: "Is that for here or takeaway?", exAr: "هل هو هنا أم سفري؟", tip: "كلمة takeaways تعني أيضاً محلات الوجبات السريعة." },
        { en: "Bring a plate", pron: "برينغ أ بليت", tag: "culture", ar: "أحضر طبقاً من الطعام للمشاركة", ex: "The party is on Saturday. Bring a plate.", exAr: "الحفلة يوم السبت. أحضر طبقاً من الأكل.", tip: "لا تعني طبقاً فارغاً! بل أن تحضر طعاماً يشاركه الجميع." },
        { en: "Hot chips", pron: "هوت تشَبس", tag: "usnz", ar: "بطاطا مقلية", ex: "Can I get a bag of hot chips?", exAr: "ممكن كيس بطاطا مقلية؟", tip: "كلمة chips وحدها قد تعني رقائق البطاطا الباردة (crisps)." },
        { en: "Pie", pron: "باي", tag: "culture", ar: "فطيرة لحم", ex: "I'll grab a mince and cheese pie.", exAr: "سآخذ فطيرة لحم مفروم وجبن.", tip: "الفطائر شعبية جداً كوجبة سريعة." },
        { en: "Kumara", pron: "كومَرا", tag: "maori", ar: "بطاطا حلوة (كومارا)", ex: "We had roast kumara for dinner.", exAr: "تعشّينا كومارا مشوية.", tip: "كلمة ماورية، تُنطق «كومَرا»." },
        { en: "Feijoa", pron: "في-جو-ا", tag: "culture", say: "Feejoa", sayEx: "Feejoas are in season in autumn.", ar: "فيجوا (فاكهة خضراء)", ex: "Feijoas are in season in autumn.", exAr: "الفيجوا موسمها في الخريف.", tip: "تُنطق «في-جو-ا». الكيوي يوزعونها على الجيران في الخريف!" },
        { en: "Pavlova", pron: "بافلوفا / باف", tag: "culture", ar: "باف لوفا (حلوى مرينغ بالكريمة والفواكه)", ex: "Mum makes pavlova at Christmas.", exAr: "أمي تعمل باف لوفا في الكريسماس.", tip: "نيوزيلندا وأستراليا تتنازعان على من اخترعها." },
        { en: "Tomato sauce", pron: "توماتو صوص", tag: "usnz", ar: "كاتشب", ex: "Can I have some tomato sauce?", exAr: "ممكن شوية كاتشب؟" }
      ]
    },
    {
      ar: "السوبرماركت والتسوّق", en: "Shopping", icon: "🛒", color: "#ff9600", track: "newcomer",
      items: [
        { en: "Dairy", pron: "ديري", tag: "usnz", ar: "دكان صغير / بقالة الحيّ", ex: "I'm popping to the dairy for milk.", exAr: "رايح للدكان أجيب حليب.", tip: "في نيوزيلندا dairy تعني دكان الزاوية وليس منتجات الألبان فقط." },
        { en: "Trolley", pron: "ترولي", tag: "usnz", ar: "عربة التسوّق", ex: "Grab a trolley at the door.", exAr: "خذ عربة من عند الباب." },
        { en: "Checkout", ar: "صندوق الدفع", ex: "Please go to checkout three.", exAr: "تفضّل إلى صندوق الدفع رقم ثلاثة." },
        { en: "Receipt", pron: "ريسيـت", ar: "الإيصال", ex: "Do you want your receipt?", exAr: "هل تريد الإيصال؟" },
        { en: "Eftpos", pron: "إفتبوس", tag: "culture", ar: "الدفع ببطاقة الخصم", ex: "Eftpos or credit?", exAr: "بطاقة خصم أم ائتمان؟", tip: "تُنطق «إفتبوس». تسمعها عند كل صندوق دفع تقريباً." },
        { en: "On special", ar: "عليه عرض / تخفيض", ex: "Apples are on special this week.", exAr: "التفاح عليه عرض هذا الأسبوع." },
        { en: "Aisle", pron: "آيل", ar: "الممرّ بين الرفوف", ex: "Milk is in aisle four.", exAr: "الحليب في الممر رقم أربعة.", tip: "تُنطق «آيل» والـ s صامتة." },
        { en: "Bargain", ar: "صفقة رابحة", ex: "That jacket was a bargain.", exAr: "تلك الجاكيت كانت صفقة رابحة." },
        { en: "Do you need a bag?", ar: "هل تحتاج إلى كيس؟", ex: "Do you need a bag? No, I've got my own.", exAr: "هل تحتاج كيساً؟ لا، معي كيسي.", tip: "أكياس التسوق البلاستيكية ذات الاستخدام الواحد ممنوعة، لذلك يحضر الناس أكياسهم." },
        { en: "Can I pay by card?", ar: "هل أستطيع الدفع بالبطاقة؟", ex: "Can I pay by card, please?", exAr: "هل أستطيع الدفع بالبطاقة من فضلك؟" }
      ]
    },
    {
      ar: "التنقّل والمواصلات", en: "Getting Around", icon: "🚌", color: "#ce82ff", track: "newcomer",
      items: [
        { en: "Bus stop", ar: "موقف الحافلة", ex: "Wait at the bus stop on Queen Street.", exAr: "انتظر في موقف الحافلة في شارع كوين." },
        { en: "Footpath", pron: "فوتباث", tag: "usnz", ar: "رصيف المشاة", ex: "Please walk on the footpath.", exAr: "من فضلك امشِ على الرصيف.", tip: "بالأمريكي sidewalk، وبالنيوزيلندي footpath." },
        { en: "Carpark", pron: "كار بارك", tag: "usnz", ar: "موقف السيارات", ex: "The carpark is full.", exAr: "موقف السيارات ممتلئ." },
        { en: "Give way", pron: "غيف واي", tag: "usnz", ar: "أفسح الطريق", ex: "Give way at the roundabout.", exAr: "أفسح الطريق عند الدوّار.", tip: "الإشارة الموجودة على الطرق في نيوزيلندا. بالأمريكي: yield." },
        { en: "Roundabout", pron: "راوند أباوت", ar: "دوّار مروري", ex: "Take the second exit at the roundabout.", exAr: "اطلع من المخرج الثاني عند الدوّار." },
        { en: "Ute", pron: "يوت", tag: "short", ar: "سيارة بيك أب", ex: "He drives a ute for work.", exAr: "يسوق بيك أب للشغل.", tip: "تُنطق «يوت»، اختصار utility vehicle." },
        { en: "Petrol", pron: "بيترول", tag: "usnz", ar: "بنزين", ex: "I need to fill up with petrol.", exAr: "لازم أعبّي بنزين.", tip: "بالأمريكي gas." },
        { en: "Return ticket", ar: "تذكرة ذهاب وإياب", ex: "One return ticket to Wellington, please.", exAr: "تذكرة ذهاب وإياب إلى ويلينغتون من فضلك." },
        { en: "Where does this bus go?", ar: "إلى أين تذهب هذه الحافلة؟", ex: "Excuse me, where does this bus go?", exAr: "لو سمحت، إلى أين تذهب هذه الحافلة؟" },
        { en: "Can you drop me here?", ar: "هل يمكنك إنزالي هنا؟", ex: "Can you drop me here, please?", exAr: "هل يمكنك إنزالي هنا من فضلك؟" }
      ]
    },
    {
      ar: "حياة الكيوي والطقس", en: "Kiwi Life & Weather", icon: "🥝", color: "#7ac70c", track: "kiwi",
      items: [
        { en: "Jandals", pron: "جاندالز", tag: "usnz", ar: "شباشب إصبع (صنادل البحر)", ex: "Don't forget your jandals for the beach.", exAr: "لا تنسَ الشبشب للبحر.", tip: "في بريطانيا flip-flops، وفي نيوزيلندا jandals." },
        { en: "Togs", pron: "توغز", tag: "usnz", ar: "ملابس السباحة", ex: "Grab your togs, we're going swimming.", exAr: "خذ ملابس السباحة، رايحين نسبح." },
        { en: "Bach", pron: "باتش", tag: "culture", say: "Batch", sayEx: "We stay at the batch every summer.", ar: "بيت عطلة صغير", ex: "We stay at the bach every summer.", exAr: "نقضي كل صيف في بيت العطلة.", tip: "تُنطق «باتش». في الجزيرة الجنوبية يقولون crib." },
        { en: "Tramping", pron: "ترامبينغ", tag: "usnz", ar: "رحلات المشي الطويلة في الطبيعة", ex: "We went tramping in the mountains.", exAr: "ذهبنا في رحلة مشي في الجبال.", tip: "ما يسمّيه غيرهم hiking أو bushwalking." },
        { en: "Chilly bin", pron: "تشيلي بِن", tag: "usnz", ar: "صندوق تبريد للمشروبات", ex: "Put the drinks in the chilly bin.", exAr: "ضع المشروبات في صندوق التبريد." },
        { en: "The bush", pron: "ذا بوش", tag: "usnz", ar: "الغابة / البرّية", ex: "We walked through the bush.", exAr: "مشينا عبر الغابة." },
        { en: "Chucking it down", pron: "تشاكينغ إت داون", tag: "slang", ar: "تمطر بغزارة", ex: "It's chucking it down outside!", exAr: "الدنيا تمطر بغزارة برّا!" },
        { en: "Sunscreen", ar: "واقي الشمس", ex: "Wear sunscreen. The UV is strong here.", exAr: "ضع واقي الشمس. الأشعة قوية هنا.", tip: "الأشعة فوق البنفسجية في نيوزيلندا قوية جداً حتى في الأيام الغائمة." },
        { en: "Rugby", tag: "culture", ar: "الرغبي", ex: "Everyone watches the rugby on Saturday.", exAr: "الكل يتابع الرغبي يوم السبت." },
        { en: "Long weekend", ar: "عطلة طويلة (ثلاثة أيام أو أكثر)", ex: "We're going away for the long weekend.", exAr: "رايحين سفر في العطلة الطويلة." }
      ]
    },
    {
      ar: "كلمات ماورية يومية", en: "Everyday Māori", icon: "🌿", color: "#2b70c9", track: "kiwi",
      items: [
        { en: "Aotearoa", pron: "آو-تي-أ-روا", tag: "maori", say: "Ao-teh-ah-raw-ah", sayEx: "Welcome to Ao-teh-ah-raw-ah New Zealand.", ar: "نيوزيلندا بالماورية", ex: "Welcome to Aotearoa New Zealand.", exAr: "مرحباً بك في نيوزيلندا.", tip: "تعني «أرض الغيمة البيضاء الطويلة». تُنطق تقريباً «آوتياروا»." },
        { en: "Whānau", pron: "فا-ناو", tag: "maori", say: "Far-now", sayEx: "My far-now lives in Hamilton.", ar: "العائلة (الممتدّة)", ex: "My whānau lives in Hamilton.", exAr: "عائلتي تسكن في هاميلتون.", tip: "حرفا wh يُنطقان كحرف F تقريباً: «فا-ناو»." },
        { en: "Kai", pron: "كاي", tag: "maori", ar: "طعام", ex: "Let's get some kai.", exAr: "هيا نأكل." },
        { en: "Mahi", pron: "ماهي", tag: "maori", ar: "عمل / شغل", ex: "I've got lots of mahi today.", exAr: "عندي شغل كثير اليوم.", tip: "تُنطق «ماهي»." },
        { en: "Marae", pron: "ما-راي", tag: "maori", say: "Muh rye", sayEx: "We stayed overnight at the muh rye.", ar: "ساحة اللقاء الماورية (مكان مجتمعي)", ex: "We stayed overnight at the marae.", exAr: "قضينا الليلة في المارايي." },
        { en: "Haka", pron: "هاكا", tag: "maori", say: "Harka", sayEx: "The team performed the harka before the game.", ar: "الهاكا (رقصة/أداء ماوري)", ex: "The team performed the haka before the game.", exAr: "قدّم الفريق الهاكا قبل المباراة." },
        { en: "Pākehā", pron: "باكي-ها", tag: "maori", say: "Parkeh-hah", sayEx: "Many Parkeh-hah are learning teh reh-oh.", ar: "نيوزيلندي من أصل أوروبي", ex: "Many Pākehā are learning te reo.", exAr: "كثير من الباكيها يتعلمون اللغة الماورية.", tip: "تُنطق «باكيها». te reo = اللغة الماورية." },
        { en: "Aroha", pron: "أروها", tag: "maori", ar: "محبّة / تعاطف", ex: "Show some aroha to others.", exAr: "أظهر بعض المحبّة للآخرين." },
        { en: "Tēnā koe", pron: "تي-نا كو-إي", tag: "maori", say: "Teh-nah kohweh", sayEx: "Teh-nah kohweh, Mr Smith.", ar: "تحية رسمية (لشخص واحد)", ex: "Tēnā koe, Mr Smith.", exAr: "تحياتي، سيد سميث.", tip: "تُنطق «تينا كو-إي». لشخصين: Tēnā kōrua، ولجماعة: Tēnā koutou." },
        { en: "Ka kite anō", pron: "كا كي-تي أنو", tag: "maori", say: "Kah kee-teh ah-nor", sayEx: "Kah kee-teh ah-nor, see you next week.", ar: "إلى اللقاء", ex: "Ka kite anō, see you next week.", exAr: "إلى اللقاء، نلتقي الأسبوع القادم." }
      ]
    },
    {
      ar: "السكن والعمل", en: "Flatting & Work", icon: "🏠", color: "#ea2b2b", track: "newcomer",
      items: [
        { en: "Flatmate", pron: "فلات ميت", tag: "usnz", ar: "شريك السكن", ex: "I have three flatmates.", exAr: "عندي ثلاثة شركاء سكن.", tip: "flat في نيوزيلندا يعني بيتاً أو شقة مشتركة بين عدة أشخاص." },
        { en: "Rent", ar: "الإيجار", ex: "The rent is due every Friday.", exAr: "الإيجار مستحق كل جمعة.", tip: "الإيجار في نيوزيلندا يُدفع عادةً أسبوعياً." },
        { en: "Bond", pron: "بوند", tag: "usnz", ar: "وديعة التأمين", ex: "The bond is four weeks' rent.", exAr: "الوديعة تعادل إيجار أربعة أسابيع.", tip: "تُسجَّل رسمياً وتُسترد عند نهاية العقد بشرط سلامة المكان." },
        { en: "Landlord", ar: "المؤجّر / صاحب العقار", ex: "My landlord is very friendly.", exAr: "صاحب البيت ودود جداً." },
        { en: "IRD number", pron: "آي آر دي نمبر", tag: "culture", ar: "الرقم الضريبي", ex: "You need an IRD number to work.", exAr: "تحتاج الرقم الضريبي لتعمل.", tip: "IRD هي دائرة الضرائب (Inland Revenue)." },
        { en: "KiwiSaver", pron: "كيوي سيفر", tag: "culture", ar: "نظام الادخار للتقاعد", ex: "My employer pays into KiwiSaver.", exAr: "صاحب العمل يدفع في نظام الادخار." },
        { en: "Shift", ar: "وردية عمل", ex: "I've got a night shift tonight.", exAr: "عندي وردية ليلية الليلة." },
        { en: "Annual leave", ar: "إجازة سنوية", ex: "I'm taking annual leave in January.", exAr: "سآخذ إجازة سنوية في يناير." },
        { en: "Job interview", ar: "مقابلة عمل", ex: "I have a job interview tomorrow.", exAr: "عندي مقابلة عمل غداً." },
        { en: "I'm looking for a room", ar: "أبحث عن غرفة", ex: "Hi, I'm looking for a room in a shared flat.", exAr: "مرحباً، أبحث عن غرفة في بيت مشترك." }
      ]
    },
    {
      ar: "الصحة والخدمات", en: "Health & Services", icon: "🩺", color: "#00a6a6", track: "newcomer",
      items: [
        { en: "GP", pron: "جي بي", tag: "culture", ar: "الطبيب العام", ex: "I have an appointment with my GP.", exAr: "عندي موعد مع طبيبي العام.", tip: "تُقال «جي بي». تحجز موعداً عند الـ GP قبل الذهاب للمتخصص." },
        { en: "Appointment", ar: "موعد", ex: "Can I make an appointment?", exAr: "هل أستطيع حجز موعد؟" },
        { en: "Prescription", ar: "وصفة طبية", ex: "I need to pick up my prescription.", exAr: "لازم أستلم وصفتي الطبية." },
        { en: "ACC", pron: "إيه سي سي", tag: "culture", ar: "هيئة تعويضات الحوادث", ex: "ACC helps pay for injury treatment.", exAr: "الهيئة تساعد في دفع علاج الإصابات.", tip: "تغطي الإصابات الناتجة عن الحوادث حتى للزوار والمقيمين." },
        { en: "Ambulance", ar: "سيارة إسعاف", ex: "Call an ambulance!", exAr: "اتصل بسيارة إسعاف!" },
        { en: "Crook", pron: "كروك", tag: "slang", ar: "مريض / تعبان (عامية)", ex: "I'm feeling crook today.", exAr: "أحس بتعب اليوم.", tip: "عامية كيوي وأسترالية، لا علاقة لها بالمجرم." },
        { en: "Headache", ar: "صداع", ex: "I have a bad headache.", exAr: "عندي صداع شديد." },
        { en: "Allergic to", ar: "عندي حساسية من", ex: "I'm allergic to peanuts.", exAr: "عندي حساسية من الفول السوداني." },
        { en: "I need to see a doctor", ar: "أحتاج إلى رؤية طبيب", ex: "I need to see a doctor today.", exAr: "أحتاج إلى رؤية طبيب اليوم." },
        { en: "Dial 111", say: "Dial one one one", sayEx: "In an emergency, dial one one one.", ar: "اتصل بـ 111 (الطوارئ)", ex: "In an emergency, dial 111.", exAr: "في حالة الطوارئ اتصل بـ 111.", tip: "رقم الطوارئ في نيوزيلندا 111 وتُنطق «وان وان وان»." }
      ]
    },
    {
      ar: "المال والجوال والإنترنت", en: "Money & Phone", icon: "💳", color: "#f7b500", track: "newcomer",
      items: [
        { en: "Bank account", ar: "حساب مصرفي", ex: "I'd like to open a bank account.", exAr: "أودّ فتح حساب مصرفي." },
        { en: "Balance", ar: "الرصيد", ex: "What's my balance?", exAr: "كم رصيدي؟" },
        { en: "Direct debit", pron: "دايرِكت ديبت", ar: "خصم مباشر", ex: "I pay my rent by direct debit.", exAr: "أدفع إيجاري بالخصم المباشر." },
        { en: "Top up", pron: "توب أب", tag: "usnz", ar: "شحن الرصيد", ex: "I need to top up my phone.", exAr: "لازم أشحن رصيد جوالي." },
        { en: "Mobile plan", ar: "باقة الجوال", ex: "What mobile plan are you on?", exAr: "على أي باقة جوال أنت؟" },
        { en: "Data", ar: "بيانات الإنترنت", ex: "I've run out of data.", exAr: "خلصت بيانات الإنترنت." },
        { en: "Power bill", pron: "باور بِل", tag: "usnz", ar: "فاتورة الكهرباء", ex: "The power bill is high in winter.", exAr: "فاتورة الكهرباء مرتفعة في الشتاء." },
        { en: "Broadband", ar: "إنترنت المنزل", ex: "We need broadband in the flat.", exAr: "نحتاج إنترنت في البيت." },
        { en: "Account number", ar: "رقم الحساب", ex: "Can I have your account number?", exAr: "ممكن رقم حسابك؟" },
        { en: "Can I open an account?", ar: "هل أستطيع فتح حساب؟", ex: "Hi, can I open an account?", exAr: "مرحباً، هل أستطيع فتح حساب؟" }
      ]
    },
    {
      ar: "عاميّة الكيوي", en: "Kiwi Slang", icon: "😎", color: "#ff4b8b", track: "kiwi",
      items: [
        { en: "Chur", pron: "تْشِر", tag: "slang", ar: "شكراً / تمام (عامية)", ex: "Chur bro, see you tomorrow.", exAr: "تمام يا صاحبي، نلتقي غداً.", tip: "عامية جداً، تُقال بين الأصدقاء فقط." },
        { en: "Yeah nah", pron: "يي، نا", tag: "slang", say: "Yeah, nah.", sayEx: "Want a lift? Yeah, nah, I'm good.", ar: "لا (بأدب)", ex: "Want a lift? Yeah nah, I'm good.", exAr: "تريد توصيلة؟ لا شكراً، أنا تمام.", tip: "Yeah nah = لا. أما Nah yeah = نعم! انتبه للترتيب." },
        { en: "Heaps", pron: "هيبس", tag: "slang", ar: "كثيراً جداً", ex: "Thanks heaps!", exAr: "شكراً جزيلاً!" },
        { en: "Choice", pron: "تشويس", tag: "slang", ar: "رائع", ex: "That's choice!", exAr: "هذا رائع!" },
        { en: "Stoked", pron: "ستوكد", tag: "slang", ar: "سعيد جداً", ex: "I'm stoked about the trip.", exAr: "أنا سعيد جداً بالرحلة." },
        { en: "Munted", pron: "مانتِد", tag: "slang", say: "Muntid", sayEx: "My phone is muntid.", ar: "خربان / مدمَّر", ex: "My phone is munted.", exAr: "جوالي خربان." },
        { en: "Arvo", pron: "آرفو", tag: "short", ar: "بعد الظهر", ex: "See you this arvo.", exAr: "نلتقي بعد ظهر اليوم.", tip: "تُنطق «آرفو»، اختصار afternoon." },
        { en: "Smoko", pron: "سموكو", tag: "culture", ar: "استراحة قصيرة في العمل", ex: "It's time for smoko.", exAr: "حان وقت الاستراحة.", tip: "حتى لو لا أحد يدخّن، الكلمة تعني استراحة الشاي والقهوة." },
        { en: "Tiki tour", pron: "تيكي تور", tag: "slang", ar: "جولة طويلة ملتوية (بدل الطريق المباشر)", ex: "We took a tiki tour to get there.", exAr: "لفّينا لفّة طويلة حتى وصلنا." },
        { en: "Wop-wops", pron: "ووب ووبس", tag: "slang", ar: "مكان نائي في آخر الدنيا", ex: "They live out in the wop-wops.", exAr: "يسكنون في مكان نائي جداً." }
      ]
    },
    {
      ar: "السواقة والسيارة", en: "Driving", icon: "🚗", color: "#e8590c", track: "life",
      items: [
        { en: "Driver licence", ar: "رخصة القيادة", ex: "I need to get my driver licence.", exAr: "لازم أحصل على رخصة القيادة.", tip: "بالإملاء النيوزيلندي: licence اسم، و license فعل." },
        { en: "Learner licence", ar: "رخصة المتدرّب (المرحلة الأولى)", ex: "You start with a learner licence.", exAr: "تبدأ برخصة المتدرّب.", tip: "نظام الرخص متدرّج: learner ثم restricted ثم full." },
        { en: "WOF", pron: "ووف / دبليو أو إف", tag: "culture", say: "W O F", ar: "الفحص الدوري لصلاحية السيارة", ex: "My car failed its WOF.", exAr: "سيارتي رسبت في الفحص الدوري.", sayEx: "My car failed its W O F.", tip: "اختصار Warrant of Fitness، وتُقال حرفاً حرفاً أو «ووف»." },
        { en: "Rego", pron: "ريجو", tag: "short", ar: "تسجيل السيارة (الترخيص السنوي)", ex: "The rego is due next month.", exAr: "تجديد ترخيص السيارة مستحق الشهر القادم.", tip: "اختصار registration. تُنطق «ريجو»." },
        { en: "Indicate", tag: "usnz", ar: "أشِّر (استخدم إشارة الانعطاف)", ex: "Don't forget to indicate before you turn.", exAr: "لا تنسَ الإشارة قبل أن تنعطف.", tip: "بالأمريكي turn signal. ومصباح الإشارة نفسه يُسمّى indicator." },
        { en: "Speed camera", ar: "كاميرا مراقبة السرعة", ex: "There's a speed camera on this road.", exAr: "في كاميرا مراقبة سرعة على هذا الطريق." },
        { en: "Roadworks", ar: "أعمال الطرق", ex: "Expect delays because of roadworks.", exAr: "توقّع تأخيراً بسبب أعمال الطرق." },
        { en: "Boot", pron: "بوت", tag: "usnz", ar: "صندوق السيارة الخلفي", ex: "Put the bags in the boot, please.", exAr: "ضع الحقائب في الصندوق الخلفي من فضلك.", tip: "بالأمريكي trunk." },
        { en: "Bonnet", pron: "بونيت", tag: "usnz", ar: "غطاء المحرّك", ex: "Open the bonnet, please.", exAr: "افتح غطاء المحرّك من فضلك.", tip: "بالأمريكي hood." },
        { en: "Seatbelt", ar: "حزام الأمان", ex: "Always wear your seatbelt.", exAr: "ضع حزام الأمان دائماً." }
      ]
    },
    {
      ar: "استئجار البيت", en: "Renting a Home", icon: "🔑", color: "#5f3dc4", track: "life",
      items: [
        { en: "Tenancy agreement", ar: "عقد الإيجار", ex: "Please read the tenancy agreement carefully.", exAr: "اقرأ عقد الإيجار بعناية." },
        { en: "Open home", tag: "culture", ar: "معاينة مفتوحة للبيت", ex: "There's an open home on Saturday at two.", exAr: "في معاينة مفتوحة يوم السبت الساعة الثانية.", tip: "تُستخدم لمعاينة البيوت المعروضة للإيجار أو للبيع." },
        { en: "Inspection", ar: "تفتيش دوري للبيت", ex: "The landlord will do an inspection next week.", exAr: "سيقوم المؤجّر بتفتيش البيت الأسبوع القادم.", tip: "يحتاج المؤجّر عادةً إلى إشعار مسبق قبل التفتيش." },
        { en: "Heat pump", pron: "هيت بامب", tag: "culture", ar: "مكيّف تدفئة وتبريد", ex: "The living room has a heat pump.", exAr: "غرفة الجلوس فيها مكيّف تدفئة.", tip: "من أشهر وسائل التدفئة في البيوت النيوزيلندية." },
        { en: "Insulation", ar: "العزل الحراري", ex: "Good insulation keeps the house warm.", exAr: "العزل الجيد يُبقي البيت دافئاً.", tip: "البيوت القديمة قد تكون باردة جداً في الشتاء، فاسأل عن العزل قبل الاستئجار." },
        { en: "Mould", ar: "عفن", ex: "There's mould in the bathroom.", exAr: "في عفن في الحمّام.", tip: "الرطوبة مشكلة شائعة. أخبر المؤجّر كتابةً (رسالة أو إيميل)." },
        { en: "Furnished", ar: "مفروش", ex: "Is the room furnished?", exAr: "هل الغرفة مفروشة؟" },
        { en: "Rent increase", ar: "زيادة الإيجار", ex: "We got a rent increase notice.", exAr: "وصلنا إشعار بزيادة الإيجار." },
        { en: "Give notice", ar: "قدّم إشعاراً (قبل ترك البيت)", ex: "I need to give notice before I move out.", exAr: "لازم أقدّم إشعاراً قبل ما أنتقل.", tip: "مدة الإشعار تختلف بحسب نوع العقد، فراجع عقدك." },
        { en: "Lawns", ar: "العشب (الحديقة)", ex: "Who is responsible for mowing the lawns?", exAr: "من المسؤول عن قصّ العشب؟", tip: "يحدّد العقد عادةً من يقصّ العشب." }
      ]
    },
    {
      ar: "عقد العمل والراتب", en: "Pay & Contracts", icon: "📄", color: "#0b7285", track: "life",
      items: [
        { en: "Employment agreement", ar: "عقد العمل", ex: "Please sign your employment agreement.", exAr: "وقّع على عقد العمل من فضلك.", tip: "من المعتاد أن يكون عقد العمل مكتوباً، فلا تتردد في طلب نسخة." },
        { en: "Payslip", ar: "كشف الراتب", ex: "Your payslip shows how much tax you paid.", exAr: "كشف الراتب يبيّن كم ضريبة دفعت." },
        { en: "Tax code", ar: "رمز الضريبة (يحدد نسبة الاقتطاع)", ex: "Make sure your tax code is correct.", exAr: "تأكد أن رمز الضريبة صحيح." },
        { en: "Probation period", ar: "فترة التجربة", ex: "I'm still in my probation period.", exAr: "ما زلت في فترة التجربة." },
        { en: "Sick leave", ar: "إجازة مرضية", ex: "I'll take sick leave tomorrow.", exAr: "سآخذ إجازة مرضية غداً." },
        { en: "Public holiday", ar: "عطلة رسمية", ex: "Is Monday a public holiday?", exAr: "هل يوم الاثنين عطلة رسمية؟" },
        { en: "Overtime", ar: "ساعات إضافية", ex: "Do you get paid for overtime?", exAr: "هل تُدفع لك أجور الساعات الإضافية؟" },
        { en: "Part-time", ar: "دوام جزئي", ex: "I work part-time at a café.", exAr: "أعمل بدوام جزئي في مقهى." },
        { en: "Timesheet", ar: "سجلّ ساعات العمل", ex: "Please send your timesheet by Friday.", exAr: "أرسل سجلّ ساعاتك قبل الجمعة." },
        { en: "Reference", ar: "توصية / مرجع وظيفي", ex: "Can I list you as a reference?", exAr: "هل أستطيع ذكرك كمرجع وظيفي؟", tip: "قد يتصل صاحب العمل الجديد بالمرجع ليسأله عنك." }
      ]
    },
    {
      ar: "العيادة والفحوصات", en: "At the Clinic", icon: "🏥", color: "#a61e4d", track: "life",
      items: [
        { en: "Healthline", tag: "culture", ar: "خط الاستشارة الصحية الهاتفي", ex: "Call Healthline if you're not sure.", exAr: "اتصل بخط الاستشارة الصحية إن لم تكن متأكداً.", tip: "تتحدث فيه إلى ممرضة لتعرف هل تحتاج إلى طبيب أم لا." },
        { en: "Urgent care", ar: "عيادة طوارئ غير حرجة", ex: "Go to urgent care if it can't wait.", exAr: "اذهب إلى عيادة الطوارئ إن لم يحتمل الانتظار.", tip: "للحالات التي لا تحتاج مستشفى لكنها لا تنتظر موعد الطبيب." },
        { en: "After-hours clinic", ar: "عيادة خارج أوقات الدوام", ex: "Is there an after-hours clinic nearby?", exAr: "هل في عيادة خارج أوقات الدوام قريبة؟" },
        { en: "Referral", ar: "تحويل إلى أخصائي", ex: "My GP gave me a referral.", exAr: "طبيبي العام أعطاني تحويلاً." },
        { en: "Specialist", ar: "طبيب أخصائي", ex: "I'm seeing a specialist next week.", exAr: "سأرى طبيباً أخصائياً الأسبوع القادم." },
        { en: "Blood test", ar: "تحليل دم", ex: "I need to have a blood test.", exAr: "لازم أعمل تحليل دم." },
        { en: "X-ray", ar: "صورة أشعة سينية", ex: "They did an X-ray of my arm.", exAr: "صوّروا ذراعي بالأشعة." },
        { en: "Vaccination", ar: "تطعيم", ex: "Have you had your vaccination?", exAr: "هل أخذت التطعيم؟" },
        { en: "Follow-up appointment", ar: "موعد متابعة", ex: "I have a follow-up appointment on Tuesday.", exAr: "عندي موعد متابعة يوم الثلاثاء." },
        { en: "Where does it hurt?", ar: "أين الألم؟", ex: "Where does it hurt? Right here.", exAr: "أين الألم؟ هنا بالضبط." }
      ]
    },
    {
      ar: "المدرسة والأطفال", en: "School & Kids", icon: "🎒", color: "#2b8a3e", track: "life",
      items: [
        { en: "Kindy", pron: "كيندي", tag: "short", say: "kin-dee", ar: "روضة أطفال", ex: "My son goes to kindy three days a week.", exAr: "ابني يذهب إلى الروضة ثلاثة أيام في الأسبوع.", sayEx: "My son goes to kin-dee three days a week.", tip: "اختصار kindergarten." },
        { en: "Primary school", ar: "مدرسة ابتدائية", ex: "She starts primary school next year.", exAr: "تبدأ المدرسة الابتدائية السنة القادمة." },
        { en: "Intermediate", tag: "culture", ar: "المرحلة المتوسطة (الصفان 7 و8)", ex: "He is in his second year at intermediate.", exAr: "هو في سنته الثانية في المتوسطة.", tip: "مرحلة تُميّز نظام نيوزيلندا، وفي بعض المناطق تكون ضمن مدرسة أخرى." },
        { en: "High school", ar: "مدرسة ثانوية", ex: "My daughter goes to the local high school.", exAr: "ابنتي تذهب إلى الثانوية المحلية." },
        { en: "School zone", tag: "culture", ar: "نطاق قبول المدرسة", ex: "We live inside the school zone.", exAr: "نسكن داخل نطاق المدرسة.", tip: "بعض المدارس تقبل الطلاب بحسب مكان السكن." },
        { en: "Enrol", ar: "سجّل (في مدرسة أو عيادة)", ex: "I'd like to enrol my son at your school.", exAr: "أودّ تسجيل ابني في مدرستكم.", tip: "enrol بحرف l واحد، والاسم enrolment." },
        { en: "Term", ar: "فصل دراسي", ex: "The next term starts after the holidays.", exAr: "الفصل القادم يبدأ بعد العطلة.", tip: "السنة الدراسية مقسّمة إلى أربعة فصول (terms)." },
        { en: "School holidays", ar: "العطلة المدرسية", ex: "What are you doing in the school holidays?", exAr: "ماذا ستفعلون في العطلة المدرسية؟" },
        { en: "Parent-teacher interview", ar: "لقاء أولياء الأمور والمعلمين", ex: "We have a parent-teacher interview on Thursday.", exAr: "عندنا لقاء أولياء الأمور والمعلمين يوم الخميس." },
        { en: "Lunchbox", ar: "علبة الغداء", ex: "Don't forget your lunchbox.", exAr: "لا تنسَ علبة الغداء.", tip: "الأطفال عادةً يحملون غداءهم من البيت." }
      ]
    },
    {
      ar: "البلدية وخدمات البيت", en: "Council & Home Services", icon: "🗑️", color: "#1864ab", track: "life",
      items: [
        { en: "Council", ar: "البلدية (مجلس المدينة)", ex: "Contact the council about the rubbish.", exAr: "تواصل مع البلدية بخصوص النفايات." },
        { en: "Rates", tag: "culture", ar: "رسوم البلدية على العقار", ex: "Home owners pay rates to the council.", exAr: "أصحاب البيوت يدفعون رسوم العقار للبلدية.", tip: "يدفعها المالك للبلدية، وقد يُنصّ في عقد الإيجار على من يتحمّلها." },
        { en: "Rubbish day", ar: "يوم جمع النفايات", ex: "Tomorrow is rubbish day.", exAr: "غداً يوم جمع النفايات." },
        { en: "Recycling bin", ar: "حاوية إعادة التدوير", ex: "Put the cans in the recycling bin.", exAr: "ضع العلب في حاوية إعادة التدوير.", tip: "ألوان الحاويات وأيام الجمع تختلف من بلدية لأخرى." },
        { en: "Kerbside", tag: "usnz", ar: "على حافة الرصيف (الجمع من أمام البيت)", ex: "Leave your bin at the kerbside the night before.", exAr: "اترك حاويتك على حافة الرصيف في الليلة السابقة.", tip: "kerb بالإنجليزية البريطانية، وبالأمريكي curb." },
        { en: "Letterbox", pron: "ليتربوكس", tag: "usnz", ar: "صندوق البريد", ex: "Please check the letterbox.", exAr: "من فضلك تفقّد صندوق البريد." },
        { en: "Power cut", ar: "انقطاع الكهرباء", ex: "We had a power cut last night.", exAr: "انقطعت الكهرباء عندنا ليلة أمس." },
        { en: "Plumber", pron: "بلامر", ar: "سبّاك", ex: "We need a plumber for the leak.", exAr: "نحتاج سبّاكاً لإصلاح التسرّب.", tip: "الـ b صامتة: تُنطق «بلامر»." },
        { en: "Noise complaint", ar: "شكوى ضجيج", ex: "The neighbours made a noise complaint.", exAr: "قدّم الجيران شكوى ضجيج." },
        { en: "Neighbours", ar: "الجيران", ex: "Our neighbours are really friendly.", exAr: "جيراننا ودودون جداً.", tip: "بالإملاء النيوزيلندي والبريطاني neighbours بحرف u." }
      ]
    },
    {
      ar: "الطوارئ والكوارث", en: "Emergencies", icon: "🚨", color: "#e67700", track: "life",
      items: [
        { en: "Earthquake", ar: "زلزال", ex: "We felt an earthquake this morning.", exAr: "شعرنا بزلزال هذا الصباح." },
        { en: "Aftershock", ar: "هزّة ارتدادية", ex: "There was a big aftershock an hour later.", exAr: "حصلت هزّة ارتدادية كبيرة بعد ساعة." },
        { en: "Tsunami", pron: "سونامي", ar: "تسونامي", ex: "Move to higher ground if there's a tsunami warning.", exAr: "انتقل إلى مكان مرتفع إذا صدر تحذير تسونامي.", tip: "تُنطق «سونامي»: حرف t في البداية صامت." },
        { en: "Civil Defence", tag: "culture", ar: "الدفاع المدني", ex: "Civil Defence sent an alert to our phones.", exAr: "أرسل الدفاع المدني تنبيهاً إلى هواتفنا.", tip: "قد تصلك تنبيهات الطوارئ على هاتفك بدون اشتراك." },
        { en: "Evacuate", ar: "إخلاء", ex: "We had to evacuate the building.", exAr: "اضطررنا لإخلاء المبنى." },
        { en: "Emergency kit", ar: "حقيبة الطوارئ", ex: "Every house should have an emergency kit.", exAr: "يجب أن يكون في كل بيت حقيبة طوارئ." },
        { en: "Drop, cover and hold", tag: "culture", ar: "انبطح، احتمِ، وتشبّث (إرشاد الزلزال)", ex: "In an earthquake, drop, cover and hold.", exAr: "عند الزلزال: انبطح واحتمِ وتشبّث.", tip: "الإرشاد الرسمي في نيوزيلندا أثناء الهزّات." },
        { en: "Weather warning", ar: "تحذير جوّي", ex: "There's a weather warning for tomorrow.", exAr: "في تحذير جوّي ليوم غد." },
        { en: "Flooding", ar: "فيضانات", ex: "There is flooding on the main road.", exAr: "في فيضانات على الطريق الرئيسي." },
        { en: "The road is closed", ar: "الطريق مغلق", ex: "Sorry, the road is closed ahead.", exAr: "عذراً، الطريق مغلق في الأمام.", tip: "كلمة slip تعني انهياراً أرضياً، وهي سبب شائع لإغلاق الطرق في نيوزيلندا." }
      ]
    },
    {
      ar: "المناسبات والتقويم", en: "Holidays & Events", icon: "🎆", color: "#862e9c", track: "kiwi",
      items: [
        { en: "Waitangi Day", pron: "وايتانغي داي", tag: "maori", say: "Why tangy Day", sayEx: "Why tangy Day is on the sixth of February.", ar: "يوم وايتانغي (6 فبراير)", ex: "Waitangi Day is on the sixth of February.", exAr: "يوم وايتانغي في السادس من فبراير.", tip: "اليوم الوطني، ويُحيي توقيع معاهدة وايتانغي عام 1840." },
        { en: "Anzac Day", pron: "أنزاك داي", tag: "culture", ar: "يوم أنزاك (25 أبريل)", ex: "We went to the dawn service on Anzac Day.", exAr: "ذهبنا إلى مراسم الفجر في يوم أنزاك.", tip: "يوم لتذكّر الجنود. تُنطق «أنزاك»." },
        { en: "Matariki", pron: "ماتا-ريكي", tag: "maori", say: "Mattah-ree-kee", sayEx: "Mattah-ree-kee is in winter.", ar: "رأس السنة الماورية (عنقود الثريا)", ex: "Matariki is in winter.", exAr: "ماتاريكي في الشتاء.", tip: "عطلة رسمية، ويتغيّر تاريخها كل سنة." },
        { en: "Boxing Day", pron: "بوكسينغ داي", tag: "culture", ar: "26 ديسمبر (اليوم التالي للكريسماس)", ex: "Many shops have sales on Boxing Day.", exAr: "كثير من المتاجر تقدّم تخفيضات في اليوم التالي للكريسماس." },
        { en: "Daylight saving", ar: "التوقيت الصيفي", ex: "Daylight saving ends in autumn.", exAr: "ينتهي التوقيت الصيفي في الخريف." },
        { en: "Guy Fawkes", tag: "culture", ar: "ليلة الألعاب النارية (5 نوفمبر)", ex: "We watched fireworks on Guy Fawkes.", exAr: "شاهدنا الألعاب النارية في ليلة غاي فوكس.", tip: "تقليد بريطاني الأصل ما زال حاضراً في نيوزيلندا." },
        { en: "Hāngī", pron: "هانغي", tag: "maori", say: "Hangi", sayEx: "We had a hangi at the muh rye.", ar: "طعام ماوري يُطهى في حفرة بالأحجار الساخنة", ex: "We had a hāngī at the marae.", exAr: "تناولنا هانغي في الماراي." },
        { en: "Farmers' market", ar: "سوق المزارعين", ex: "I buy my vegetables at the farmers' market.", exAr: "أشتري خضرواتي من سوق المزارعين." },
        { en: "Op shop", pron: "أوب شوب", tag: "short", ar: "متجر خيري للملابس المستعملة", ex: "I found this jacket at an op shop.", exAr: "وجدت هذه الجاكيت في متجر خيري.", tip: "اختصار opportunity shop." },
        { en: "Garage sale", ar: "بيع الأغراض المستعملة أمام البيت", ex: "We're having a garage sale on Saturday.", exAr: "سنعمل بيعاً للأغراض المستعملة يوم السبت." }
      ]
    },
    {
      ar: "الكلام الاجتماعي", en: "Small Talk", icon: "🗣️", color: "#087f5b", track: "kiwi",
      items: [
        { en: "Where are you from?", ar: "من أين أنت؟", ex: "Where are you from? I'm from Amman.", exAr: "من أين أنت؟ أنا من عمّان." },
        { en: "How long have you been here?", ar: "منذ متى وأنت هنا؟", ex: "So, how long have you been here?", exAr: "إذن، منذ متى وأنت هنا؟" },
        { en: "Catch up", pron: "كاتش أب", tag: "culture", ar: "نلتقي ونتحدث (لقاء ودّي)", ex: "Let's catch up for a coffee soon.", exAr: "نلتقي قريباً على فنجان قهوة." },
        { en: "Come over", ar: "تعال لزيارتي", ex: "Do you want to come over for dinner?", exAr: "هل تريد أن تأتي لزيارتنا على العشاء؟" },
        { en: "My shout", pron: "ماي شاوت", tag: "slang", ar: "عليّ الحساب (أنا أدفع)", ex: "Put your wallet away, it's my shout.", exAr: "أعد محفظتك، الحساب عليّ.", tip: "shout تعني أن تدفع أنت عن الجميع. شائعة بين الأصدقاء." },
        { en: "BYO", pron: "بي واي أو", tag: "culture", say: "B. Y. O.", ar: "أحضر مشروبك بنفسك", ex: "It's a BYO, so bring your own drinks.", exAr: "الدعوة BYO، فأحضر مشروباتك.", sayEx: "It's a B. Y. O., so bring your own drinks.", tip: "اختصار Bring Your Own. تُكتب على الدعوات وبعض المطاعم." },
        { en: "RSVP", pron: "آر إس في بي", say: "R. S. V. P.", ar: "تأكيد الحضور", ex: "Please RSVP by Friday.", exAr: "من فضلك أكّد حضورك قبل الجمعة.", sayEx: "Please R. S. V. P. by Friday." },
        { en: "Good on you", pron: "غود أون يا", tag: "culture", ar: "أحسنت", ex: "You passed your test? Good on you!", exAr: "نجحت في الاختبار؟ أحسنت!" },
        { en: "Fair enough", pron: "فير إيناف", ar: "معك حق / مقبول", ex: "You're tired? Fair enough.", exAr: "أنت متعب؟ معك حق." },
        { en: "Have a good one", pron: "هاف أ غود وان", tag: "culture", ar: "أتمنى لك يوماً جميلاً", ex: "See you later. Have a good one!", exAr: "أراك لاحقاً. أتمنى لك يوماً جميلاً!" }
      ]
    },
    {
      ar: "الرسائل والإيميلات", en: "Emails & Texts", icon: "✉️", color: "#c2255c", track: "life",
      items: [
        { en: "I'm writing to ask about", ar: "أكتب لأستفسر عن", ex: "Hi, I'm writing to ask about the room you advertised.", exAr: "مرحباً، أكتب لأستفسر عن الغرفة التي أعلنتم عنها." },
        { en: "Please find attached", ar: "تجد مرفقاً", ex: "Please find attached my CV.", exAr: "تجد مرفقاً سيرتي الذاتية." },
        { en: "Kind regards", ar: "مع خالص التحية", ex: "Kind regards, Emma.", exAr: "مع خالص التحية، إيما." },
        { en: "Ngā mihi", pron: "نا ميهي", tag: "maori", say: "Ngah mee-hee", sayEx: "Thanks for your help. Ngah mee-hee, Emma.", ar: "أطيب التمنيات (ماورية)", ex: "Thanks for your help. Ngā mihi, Emma.", exAr: "شكراً على مساعدتك. أطيب التمنيات، إيما.", tip: "ختام شائع للرسائل في نيوزيلندا، حتى بين غير الماوريين." },
        { en: "Just following up", ar: "أتابع معك فقط", ex: "Hi, just following up on my email.", exAr: "مرحباً، أتابع معك بخصوص إيميلي." },
        { en: "Thanks in advance", ar: "شكراً مقدّماً", ex: "Thanks in advance for your help.", exAr: "شكراً مقدّماً على مساعدتك." },
        { en: "Running late", ar: "سأتأخر", ex: "Sorry, I'm running late.", exAr: "آسف، سأتأخر." },
        { en: "On my way", ar: "في طريقي إليك", ex: "Hang on, I'm on my way.", exAr: "انتظر، أنا في الطريق." },
        { en: "Let me know", ar: "أخبرني", ex: "Let me know if you need anything.", exAr: "أخبرني إذا احتجت أي شيء." },
        { en: "Could you please", ar: "هل يمكنك من فضلك", ex: "Could you please send me the details?", exAr: "هل يمكنك من فضلك أن ترسل لي التفاصيل؟" }
      ]
    },
    {
      ar: "اختصارات الكيوي اليومية", en: "Kiwi Shortenings", icon: "⚡", color: "#f59f00", track: "kiwi",
      items: [
        { en: "Brekkie", pron: "بريكي", tag: "short", ar: "وجبة الفطور", ex: "What's for brekkie this morning?", exAr: "ماذا سنتناول على الفطور هذا الصباح؟", tip: "اختصار breakfast، يضيف الكيوي -ie لجعل الكلام ودّياً وسريعاً." },
        { en: "Cuppa", pron: "كابا", tag: "short", ar: "كوب شاي أو قهوة", ex: "Fancy a quick cuppa?", exAr: "هل تحب كوب شاي سريع؟", tip: "اختصار cup of tea/coffee." },
        { en: "Sunnies", pron: "سانيز", tag: "short", ar: "نظارات شمسية", ex: "Don't forget your sunnies today.", exAr: "لا تنسَ نظارتك الشمسية اليوم.", tip: "اختصار sunglasses." },
        { en: "Servo", pron: "سيرفو", tag: "short", ar: "محطة الوقود (والبقالة الصغيرة فيها)", ex: "I'll stop at the servo for milk.", exAr: "سأتوقف عند محطة الوقود لأشتري حليباً.", tip: "اختصار service station." },
        { en: "Ambo", pron: "آمبو", tag: "short", ar: "سيارة الإسعاف / المسعف", ex: "Someone called an ambo after the fall.", exAr: "اتصل أحدهم بالإسعاف بعد السقوط.", tip: "اختصار ambulance." },
        { en: "Chrissy", pron: "كريسي", tag: "short", ar: "الكريسماس (عطلة نهاية السنة)", ex: "Have a great Chrissy break!", exAr: "أتمنى لك عطلة كريسماس رائعة!", tip: "اختصار Christmas، شائعة في ديسمبر." },
        { en: "Mushies", pron: "ماشيز", tag: "short", ar: "الفطر (المشروم)", ex: "Throw some mushies into the pan.", exAr: "ضع بعض الفطر في المقلاة.", tip: "اختصار mushrooms." },
        { en: "Mozzie", pron: "موزي", tag: "short", ar: "بعوضة", ex: "Close the window or a mozzie will come in.", exAr: "أغلق النافذة وإلا دخلت بعوضة.", tip: "اختصار mosquito، والجمع mozzies." },
        { en: "Bikkies", pron: "بيكيز", tag: "short", ar: "بسكويت", ex: "Want some bikkies with your tea?", exAr: "تريد بعض البسكويت مع الشاي؟", tip: "اختصار biscuits (بالأمريكي cookies)." },
        { en: "Chippies", pron: "تشيبّيز", tag: "short", ar: "رقائق البطاطا المقرمشة", ex: "Grab a bag of chippies for the trip.", exAr: "خذ كيس رقائق بطاطا للرحلة.", tip: "بالأمريكي potato chips، وبالبريطاني crisps." }
      ]
    },
    {
      ar: "الطقس والبحر والشاطئ", en: "Weather & Coast", icon: "🌊", color: "#0ca678", track: "kiwi",
      items: [
        { en: "Mint", pron: "مينت", tag: "slang", ar: "رائع جداً / مثالي", ex: "Mint day today, isn't it?", exAr: "جو رائع جداً اليوم، أليس كذلك؟", tip: "تُستخدم للطقس أو أي شيء جميل." },
        { en: "Spitting", pron: "سبيتينغ", tag: "culture", ar: "ترشّ رذاذاً خفيفاً (المطر)", ex: "It's just spitting outside right now.", exAr: "إنها ترشّ رذاذاً خفيفاً فقط في الخارج.", tip: "مطر خفيف جداً بقطرات متفرقة." },
        { en: "Bucketing down", pron: "باكيتينغ داون", tag: "slang", ar: "تمطر بغزارة شديدة", ex: "Grab a jacket, it's bucketing down!", exAr: "خذ سترة، إنها تمطر بغزارة!" },
        { en: "Southerly", pron: "ساذرلي", tag: "culture", ar: "رياح جنوبية باردة", ex: "A cold southerly is rolling in.", exAr: "رياح جنوبية باردة قادمة.", tip: "في نيوزيلندا (نصف الكرة الجنوبي) الرياح القادمة من الجنوب هي الأبرد!" },
        { en: "Gumboots", pron: "غامبوتس", tag: "usnz", ar: "أحذية مطر مطاطية", ex: "Put your gumboots on for the garden.", exAr: "البس حذاء المطر للحديقة.", tip: "بالأمريكي rain boots." },
        { en: "High tide", pron: "هاي تايد", tag: "culture", ar: "المدّ العالي", ex: "High tide is around eleven today.", exAr: "المدّ العالي حوالي الساعة الحادية عشرة اليوم.", tip: "وعكسه low tide (الجزر المنخفض)." },
        { en: "Swell", pron: "سويل", tag: "culture", ar: "ارتفاع وحركة أمواج البحر", ex: "The swell is pretty small today.", exAr: "الأمواج هادئة وصغيرة اليوم." },
        { en: "Biting", pron: "بايتينغ", tag: "culture", ar: "يأكل الطُّعم (الصيد)", ex: "The fish aren't biting yet.", exAr: "السمك لم يبدأ بتناول الطُّعم بعد.", tip: "يُسأل الصيادون عادةً: Are they biting?" },
        { en: "Keepers", pron: "كيبرز", tag: "culture", ar: "أسماك بالحجم القانوني المسموح أخذه", ex: "Two of those fish are keepers.", exAr: "سمكتان منها بالحجم القانوني.", tip: "السمك الأصغر من الحجم القانوني يجب إرجاعه للبحر." },
        { en: "Wharf", pron: "وورف", tag: "culture", ar: "رصيف بحري خشبي", ex: "We walked along the wharf at sunset.", exAr: "مشينا على الرصيف البحري وقت الغروب.", tip: "حرفا wh هنا يُنطقان W (كلمة إنجليزية وليست ماورية)." }
      ]
    },
    {
      ar: "المطبخ والمطاعم النيوزيلندية", en: "Kiwi Kitchen & Dining", icon: "🍽️", color: "#e64980", track: "kiwi",
      items: [
        { en: "Capsicum", pron: "كابسيكام", tag: "usnz", ar: "فلفل رومي / حلو", ex: "Chop a red capsicum for the salad.", exAr: "قطّع فلفة حمراء للسلطة.", tip: "بالأمريكي bell pepper." },
        { en: "Courgette", pron: "كورجيت", tag: "usnz", ar: "كوسا", ex: "Roasted courgette tastes great.", exAr: "الكوسا المشوية طعمها رائع.", tip: "بالأمريكي zucchini." },
        { en: "Coriander", pron: "كورياندر", tag: "usnz", ar: "كزبرة طازجة", ex: "Top the soup with fresh coriander.", exAr: "زيّن الشوربة بالكزبرة الطازجة.", tip: "بالأمريكي cilantro." },
        { en: "Lollies", pron: "لوليز", tag: "usnz", ar: "حلويات وسكاكر", ex: "Grab a bag of lollies for the road.", exAr: "خذ كيس حلويات للطريق.", tip: "بالأمريكي candy." },
        { en: "Tea", pron: "تي", tag: "culture", ar: "وجبة العشاء (ليس الشاي فقط!)", ex: "What's for tea tonight?", exAr: "ماذا سنأكل على العشاء الليلة؟", tip: "في كثير من بيوت نيوزيلندا tea تعني العشاء، أما الشاي فيقال له غالباً cuppa." },
        { en: "Mains", pron: "مينز", tag: "usnz", ar: "الأطباق الرئيسية في المطعم", ex: "Are you ready to order your mains?", exAr: "هل أنتم مستعدون لطلب الأطباق الرئيسية؟", tip: "في أمريكا قد يسمّون الطبق الرئيسي entrée!" },
        { en: "Entrée", pron: "أونتريه", tag: "usnz", ar: "المقبّلات (قبل الطبق الرئيسي)", ex: "Let's share an entrée first.", exAr: "لنتشارك طبق مقبّلات أولاً.", tip: "عكس الإنجليزية الأمريكية تماماً!" },
        { en: "Go halves", pron: "غو هافز", tag: "culture", ar: "تقسيم الفاتورة بالنصف", ex: "Shall we go halves on the bill?", exAr: "هل نقسم الفاتورة بالنصف؟" },
        { en: "Doggy bag", pron: "دوغي باغ", tag: "culture", ar: "علبة لأخذ بقايا الطعام للبيت", ex: "Could I grab a doggy bag, please?", exAr: "هل يمكنني أخذ علبة لبقايا الطعام من فضلك؟" },
        { en: "Sausage sizzle", pron: "سوسج سيزل", tag: "culture", ar: "شواء نقانق خيري شهير", ex: "Let's grab a sausage sizzle outside.", exAr: "لنأخذ شطيرة نقانق مشوية في الخارج.", tip: "عادة نيوزيلندية شهيرة لجمع التبرعات خارج المتاجر والمدارس." }
      ]
    },
    {
      ar: "البيت والملابس والتصليحات", en: "Home, Clothes & DIY", icon: "🧰", color: "#7950f2", track: "life",
      items: [
        { en: "Lounge", pron: "لاونج", tag: "usnz", ar: "غرفة المعيشة / الصالة", ex: "Come sit in the lounge and relax.", exAr: "تعال اجلس في الصالة واسترح.", tip: "بالأمريكي living room." },
        { en: "Torch", pron: "تورتش", tag: "usnz", ar: "كشاف يدوي", ex: "Grab a torch to check outside.", exAr: "خذ كشافاً لتتفقد الخارج.", tip: "بالأمريكي flashlight." },
        { en: "Spanner", pron: "سبانر", tag: "usnz", ar: "مفتاح ربط / صواميل", ex: "Pass me that spanner, please.", exAr: "ناولني مفتاح الربط من فضلك.", tip: "بالأمريكي wrench." },
        { en: "Hose down", pron: "هوز داون", ar: "غسل المكان بخرطوم الماء", ex: "I'll hose down the patio today.", exAr: "سأغسل الفناء بخرطوم الماء اليوم." },
        { en: "Reno", pron: "رينو", tag: "short", ar: "أعمال تجديد وترميم", ex: "We're doing a bit of reno this summer.", exAr: "نقوم ببعض أعمال التجديد هذا الصيف.", tip: "اختصار renovation." },
        { en: "Jersey", pron: "جيرزي", tag: "usnz", ar: "كنزة صوفية / بلوفر", ex: "Grab a warm jersey tonight.", exAr: "خذ كنزة دافئة الليلة.", tip: "بالأمريكي sweater." },
        { en: "Singlet", pron: "سينغليت", tag: "usnz", ar: "قميص بدون أكمام / فانيلة", ex: "It's hot enough for a singlet today.", exAr: "الجو حار بما يكفي لقميص بدون أكمام اليوم.", tip: "بالأمريكي tank top." },
        { en: "Trackies", pron: "تراكيز", tag: "short", ar: "بنطلون رياضة مريح", ex: "I'm wearing my trackies at home.", exAr: "أرتدي بنطلون الرياضة في البيت.", tip: "اختصار trackpants (بالأمريكي sweatpants)." },
        { en: "Pegs", pron: "بيغز", tag: "usnz", ar: "ملاقط الغسيل", ex: "Pass me a couple of pegs.", exAr: "ناولني ملقطين للغسيل.", tip: "بالأمريكي clothespins." },
        { en: "Washing line", pron: "ووشينغ لاين", tag: "usnz", ar: "حبل الغسيل الخارجي", ex: "Hang the towels on the washing line.", exAr: "انشر المناشف على حبل الغسيل.", tip: "بالأمريكي clothesline." }
      ]
    },
    {
      ar: "لغة العمل والتعاون", en: "Workplace Kiwi", icon: "🤝", color: "#1c7ed6", track: "life",
      items: [
        { en: "Flat tack", pron: "فلات تاك", tag: "slang", ar: "مشغول جداً وبأقصى سرعة", ex: "We've been flat tack all morning.", exAr: "كنا مشغولين جداً طوال الصباح." },
        { en: "Suss it out", pron: "ساس إت آوت", tag: "slang", ar: "يفهم الوضع / يجد الحل", ex: "Give me a sec, I'll suss it out.", exAr: "أعطني لحظة وسأجد الحل." },
        { en: "Sorted", pron: "سورتِد", tag: "slang", ar: "تمّت / الأمور جاهزة ومرتبة", ex: "All sorted, we're ready to go.", exAr: "كل شيء جاهز ومرتّب، لننطلق." },
        { en: "Sing out", pron: "سينغ آوت", tag: "slang", ar: "نادِني / أخبرني إن احتجت مساعدة", ex: "Sing out if you need a hand.", exAr: "نادِني إذا احتجت مساعدة.", tip: "لا تعني الغناء!" },
        { en: "Hard yards", pron: "هارد ياردز", tag: "slang", ar: "الجهد الصعب والشغل الشاق", ex: "We put in the hard yards this week.", exAr: "بذلنا الجهد الصعب هذا الأسبوع." },
        { en: "Knackered", pron: "ناكرد", tag: "slang", ar: "منهك ومتعب تماماً", ex: "Long shift today, I'm knackered!", exAr: "وردية طويلة اليوم، أنا منهك تماماً!" },
        { en: "Zonked", pron: "زونكد", tag: "slang", ar: "طافي من التعب / منهك", ex: "I'm totally zonked tonight.", exAr: "أنا منهك تماماً الليلة." },
        { en: "Flat out", pron: "فلات آوت", tag: "slang", ar: "مضغوط ومشغول طوال اليوم", ex: "I've been flat out since eight.", exAr: "أنا مشغول ومضغوط منذ الساعة الثامنة." },
        { en: "Pull a sickie", pron: "بول أ سيكي", tag: "slang", ar: "أخذ إجازة مرضية مصطنعة", ex: "He tried to pull a sickie on Monday.", exAr: "حاول أخذ إجازة مرضية يوم الاثنين." },
        { en: "Have a crack", pron: "هاف أ كراك", tag: "slang", ar: "يجرّب حظه / يحاول شيئاً جديداً", ex: "I've never tried it, but I'll have a crack.", exAr: "لم أجرّبها من قبل، لكني سأحاول." }
      ]
    },
    {
      ar: "ردود الفعل والانطباعات", en: "Kiwi Reactions", icon: "💬", color: "#f03e3e", track: "kiwi",
      items: [
        { en: "Hard out", pron: "هارد آوت", tag: "slang", ar: "بالتأكيد / بجدّية شديدة", ex: "Hard out, I totally agree with you!", exAr: "بالتأكيد، أتفق معك تماماً!" },
        { en: "Gutted", pron: "غاتِد", tag: "slang", ar: "محبط جداً / زعلان (عكس stoked)", ex: "I'm gutted the trip got cancelled.", exAr: "أنا محبط جداً لأن الرحلة أُلغيت." },
        { en: "Reckon", pron: "ريكِن", tag: "slang", ar: "أظن / أعتقد", ex: "I reckon we should leave soon.", exAr: "أظن أنه يجب أن نغادر قريباً.", tip: "تُستخدم كثيراً بدل think." },
        { en: "Eh?", pron: "إيه؟", tag: "slang", ar: "صح؟ / أليس كذلك؟", ex: "Busy day today, eh?", exAr: "يوم مزدحم اليوم، صح؟", tip: "تُضاف في آخر الجملة بروح ودّية لإشراك المستمع." },
        { en: "Stunner", pron: "ستانر", tag: "slang", ar: "شيء مذهل ورائع جداً", ex: "What a stunner of a day!", exAr: "يا له من يوم رائع ومذهل!" },
        { en: "Bugger!", pron: "باغر!", tag: "slang", ar: "أوف، للأسف! (تعبير عفوي خفيف)", ex: "Oh bugger, I forgot my keys.", exAr: "أوف، نسيت مفاتيحي.", tip: "شائعة جداً عند الأخطاء البسيطة في نيوزيلندا." },
        { en: "Far out!", pron: "فار آوت!", tag: "slang", ar: "يا ساتر! / مو معقول!", ex: "Far out, that traffic was crazy!", exAr: "مو معقول، الزحمة كانت جنونية!" },
        { en: "Rapt", pron: "رابت", tag: "slang", ar: "سعيد ومبهور جداً", ex: "She was rapt with her new job.", exAr: "كانت سعيدة جداً بوظيفتها الجديدة." },
        { en: "Stink", pron: "ستينك", tag: "slang", ar: "سيئ / مخيّب للظن", ex: "The game got rained out? That's stink!", exAr: "المباراة أُلغيت بسبب المطر؟ شيء مؤسف!" },
        { en: "Crack up", pron: "كراك أب", tag: "slang", ar: "ينفجر من الضحك", ex: "I always crack up at his jokes.", exAr: "أضحك بشدة دائماً على نكاته." }
      ]
    },
    {
      ar: "عامية الكيوي والمجاملات", en: "Kiwi Banter & Slang", icon: "🤙", color: "#ae3ec9", track: "kiwi",
      items: [
        { en: "Good sort", pron: "غود سورت", tag: "slang", ar: "شخص طيّب وخلوق وجدع", ex: "He's a real good sort at work.", exAr: "هو شخص طيّب جداً في العمل." },
        { en: "Hard case", pron: "هارد كيس", tag: "slang", ar: "شخص مرح وخفيف الظل", ex: "My flatmate is a real hard case.", exAr: "شريكي بالسكن خفيف الظل جداً." },
        { en: "Legend", pron: "ليجند", tag: "slang", ar: "بطل / ما قصّرت / كفو", ex: "Thanks for the coffee, you're a legend!", exAr: "شكراً على القهوة، ما قصّرت!" },
        { en: "Chocka", pron: "تشوكا", tag: "slang", ar: "ممتلئ أو مزدحم عن آخره", ex: "The café is chocka this morning.", exAr: "المقهى مزدحم عن آخره هذا الصباح.", tip: "تُقال للأماكن المزدحمة أو عندما تشبع تماماً من الأكل!" },
        { en: "Dodgy", pron: "دودجي", tag: "slang", ar: "غير مضمون / مشبوه / متعطّل", ex: "That old lock looks a bit dodgy.", exAr: "القفل القديم يبدو غير مضمون." },
        { en: "Pack a sad", pron: "باك أ ساد", tag: "slang", ar: "يزعل أو ينزعج بسرعة لسبب بسيط", ex: "Don't pack a sad about the rain.", exAr: "لا تنزعج بسبب المطر." },
        { en: "She'll be right", pron: "شيل بي رايت", tag: "culture", ar: "لا تقلق، الأمور ستكون بخير", ex: "Missed the bus? She'll be right.", exAr: "فاتتك الحافلة؟ لا تقلق، الأمور تمام.", tip: "أشهر مثل نيوزيلندي عن التفاؤل والهدوء." },
        { en: "She'll be apples", pron: "شيل بي آبلز", tag: "slang", ar: "كله رح يمشي تمام", ex: "Don't stress, she'll be apples.", exAr: "لا تتوتر، كل شيء سيكون تماماً.", tip: "نسخة طريفة من She'll be right." },
        { en: "Chuck", pron: "تشاك", tag: "slang", ar: "ضع / ارمِ بشكل سريع وودّي", ex: "Just chuck your keys on the table.", exAr: "ضع مفاتيحك على الطاولة فقط." },
        { en: "Give it heaps", pron: "غيف إت هيبس", tag: "slang", ar: "ابذل أقصى جهدك / شجّع بحماس", ex: "Go on, give it heaps today!", exAr: "هيّا، ابذل أقصى جهدك اليوم!" }
      ]
    },
    {
      ar: "التسوق والتخفيضات والدفع", en: "Deals, Returns & Pay", icon: "🏷️", color: "#d9480f", track: "newcomer",
      items: [
        { en: "PayWave", pron: "باي ويف", tag: "culture", ar: "الدفع باللمس (عن بُعد)", ex: "Do you take PayWave here?", exAr: "هل تقبلون الدفع باللمس هنا؟" },
        { en: "Courier", pron: "كوريير", tag: "usnz", ar: "خدمة توصيل الطرود", ex: "The courier left the parcel outside.", exAr: "ترك مندوب التوصيل الطرد بالخارج." },
        { en: "Layby", pron: "لاي باي", tag: "culture", ar: "حجز السلعة ودفع ثمنها بالتقسيط", ex: "Can I put this jacket on layby?", exAr: "هل يمكنني حجز هذه السترة بنظام التقسيط؟" },
        { en: "Swap", pron: "سواب", ar: "تبديل مقاس أو لون قطعة", ex: "Could I swap this for a large?", exAr: "هل يمكنني تبديل هذه بمقاس كبير؟" },
        { en: "Store credit", pron: "ستور كريديت", ar: "رصيد داخل المتجر بدل إرجاع النقود", ex: "They offered me store credit instead.", exAr: "أعطوني رصيداً داخل المتجر بدلاً من النقود." },
        { en: "Clearance", pron: "كليرنس", ar: "تصفية موسمية / خصم كبير", ex: "I found it on the clearance rack.", exAr: "وجدتها على رفّ التصفية." },
        { en: "Docket", pron: "دوكيت", tag: "usnz", ar: "إيصال الشراء الورقي", ex: "Keep your docket in case you return it.", exAr: "احتفظ بالإيصال تحسّباً لإرجاعها.", tip: "تُستخدم بجانب receipt." },
        { en: "Gold coin", pron: "غولد كوين", tag: "culture", ar: "عملة دولار أو دولارين (للتبرع)", ex: "It's a gold coin donation at the door.", exAr: "الدخول بتبرع دولار أو دولارين." },
        { en: "Spend a packet", pron: "سبيند أ باكيت", tag: "slang", ar: "ينفق مبلغاً كبيراً من المال", ex: "We had to spend a packet on repairs.", exAr: "اضطررنا لإنفاق مبلغ كبير على الإصلاحات." },
        { en: "Rip-off", pron: "ريب أوف", tag: "slang", ar: "سعر مبالغ فيه / استغلال", ex: "Twelve dollars for a sandwich? What a rip-off!", exAr: "اثنا عشر دولاراً لشطيرة؟ يا له من استغلال!" }
      ]
    },
    {
      ar: "المكالمات واللقاءات والوداع", en: "Calls & Catch-ups", icon: "📱", color: "#2f9e44", track: "newcomer",
      items: [
        { en: "Flick you a text", pron: "فليك يا أ تيكست", tag: "slang", ar: "سأرسل لك رسالة سريعة", ex: "I'll flick you a text when I arrive.", exAr: "سأرسل لك رسالة سريعة عندما أصل." },
        { en: "Give you a bell", pron: "غيف يا أ بيل", tag: "slang", ar: "سأتصل بك هاتفياً", ex: "I'll give you a bell after lunch.", exAr: "سأتصل بك بعد الغداء." },
        { en: "Flick through", pron: "فليك ثرو", tag: "slang", ar: "يرسل ملفاً أو تفاصيل بسرعة", ex: "Can you flick through the address?", exAr: "هل يمكنك إرسال العنوان بسرعة؟" },
        { en: "Hold on a sec", pron: "هولد أون أ سيك", ar: "انتظر لحظة", ex: "Hold on a sec, I'll check.", exAr: "انتظر لحظة، سأتحقّق." },
        { en: "All good", pron: "أول غود", tag: "culture", ar: "كل شيء تمام / لا مشكلة", ex: "Sorry I'm late. All good, mate!", exAr: "آسف على التأخير. كل شيء تمام!" },
        { en: "Pop over", pron: "بوب أوفر", tag: "culture", ar: "يمرّ في زيارة قصيرة", ex: "Feel free to pop over this afternoon.", exAr: "تفضّل بالمرور إلينا بعد الظهر." },
        { en: "Barbie", pron: "باربي", tag: "short", ar: "حفلة شواء", ex: "We're having a barbie on Saturday.", exAr: "لدينا حفلة شواء يوم السبت.", tip: "اختصار barbecue." },
        { en: "Keen", pron: "كين", tag: "culture", ar: "متحمّس / موافق على الفكرة", ex: "Are you keen for coffee tomorrow?", exAr: "هل أنت متحمّس للقهوة غداً؟" },
        { en: "No sweat", pron: "نو سويت", tag: "slang", ar: "ما في مشكلة / سهلة", ex: "No sweat, we have plenty of time.", exAr: "ما في مشكلة، لدينا وقت كثير." },
        { en: "In a tick", pron: "إن أ تيك", tag: "slang", ar: "بعد لحظة / دقائق قليلة", ex: "I'll be right there in a tick.", exAr: "سأكون هناك بعد لحظة." }
      ]
    },
    {
      ar: "الطريق والرحلات البرية", en: "Kiwi Roadie & Transport", icon: "🛣️", color: "#3b5bdb", track: "life",
      items: [
        { en: "Motorway", pron: "موتورواي", tag: "usnz", ar: "الطريق السريع", ex: "Traffic on the motorway is slow today.", exAr: "حركة السير على الطريق السريع بطيئة اليوم.", tip: "بالأمريكي highway / freeway." },
        { en: "Snapper card", pron: "سنابر كارد", tag: "culture", ar: "بطاقة مواصلات ويلينغتون", ex: "Remember to tag off with your Snapper card.", exAr: "تذكّر تمرير بطاقة سنابر عند النزول." },
        { en: "Roadie", pron: "رودي", tag: "short", ar: "رحلة برية بالسيارة", ex: "We're heading south on a roadie.", exAr: "نحن متجهون جنوباً في رحلة برية.", tip: "اختصار road trip." },
        { en: "Pull over", pron: "بول أوفر", ar: "اركن السيارة على جانب الطريق", ex: "Let's pull over at the lookout.", exAr: "لنركن على جانب الطريق عند المطلّ." },
        { en: "Chock-a-block", pron: "تشوك-أ-بلوك", tag: "slang", ar: "مزدحم جداً", ex: "The car park is chock-a-block today.", exAr: "موقف السيارات مزدحم جداً اليوم.", tip: "الصيغة الكاملة لكلمة chocka." },
        { en: "Tailgating", pron: "تيل غيتينغ", ar: "القيادة قريباً جداً خلف سيارة أخرى", ex: "That car behind us is tailgating.", exAr: "تلك السيارة خلفنا تلتصق بنا." },
        { en: "School run", pron: "سكول رن", tag: "culture", ar: "مشوار توصيل واستلام الأطفال من المدرسة", ex: "I'm doing the school run at three.", exAr: "عندي مشوار استلام الأطفال الساعة الثالثة." },
        { en: "Between the flags", pron: "بيتوين ذا فلاغز", tag: "culture", ar: "منطقة السباحة الآمنة بين الأعلام", ex: "Always swim between the flags.", exAr: "اسبح دائماً بين الأعلام المخصصة على الشاطئ." },
        { en: "Half-pie", pron: "هاف باي", tag: "slang", ar: "عمل ناقص أو غير متقن", ex: "Don't do a half-pie job on it.", exAr: "لا تقم بعمل ناقص عليه." },
        { en: "Yonks", pron: "يونكس", tag: "slang", ar: "مدة طويلة جداً", ex: "I haven't seen you in yonks!", exAr: "لم أرك منذ مدة طويلة جداً!" }
      ]
    },
    {
      ar: "الأطفال والعيادة (NZ vs US)", en: "Family & NZ vs US", icon: "👶", color: "#099268", track: "life",
      items: [
        { en: "Dummy", pron: "دامي", tag: "usnz", ar: "لهاية / رضّاعة الأطفال", ex: "Where is the baby's dummy?", exAr: "أين لهاية الطفل؟", tip: "بالأمريكي pacifier." },
        { en: "Nappy", pron: "نابي", tag: "usnz", ar: "حفاضة أطفال", ex: "Do we have a spare nappy?", exAr: "هل لدينا حفاضة احتياطية؟", tip: "بالأمريكي diaper، والجمع nappies." },
        { en: "Sellotape", pron: "سيلوتيب", tag: "usnz", ar: "شريط لاصق شفاف", ex: "Pass me the Sellotape to wrap this.", exAr: "ناولني الشريط اللاصق لأغلّف هذا.", tip: "بالأمريكي Scotch tape." },
        { en: "Chemist", pron: "كيميست", tag: "usnz", ar: "الصيدلية", ex: "I'm heading to the chemist after work.", exAr: "سأذهب إلى الصيدلية بعد العمل.", tip: "تُستخدم كثيراً إلى جانب pharmacy." },
        { en: "Script", pron: "سكريبت", tag: "short", ar: "وصفة طبية", ex: "I need to pick up my script.", exAr: "أحتاج استلام وصفتي الطبية.", tip: "اختصار prescription." },
        { en: "Plaster", pron: "بلاستر", tag: "usnz", ar: "لاصق جروح", ex: "Put a plaster on that little cut.", exAr: "ضع لاصق جروح على ذلك الجرح الصغير.", tip: "بالأمريكي Band-Aid." },
        { en: "Mufti day", pron: "مَفتي داي", tag: "culture", ar: "يوم اللبس الحر في المدرسة (بدون زي)", ex: "Friday is mufti day at school.", exAr: "الجمعة هو يوم اللبس الحر في المدرسة." },
        { en: "Sunhat", pron: "سانهات", tag: "culture", ar: "قبعة شمس إلزامية في المدارس", ex: "Pack your sunhat for school.", exAr: "ضع قبعة الشمس للمدرسة.", tip: "قاعدة المدارس الصيفية: No hat, no play!" },
        { en: "Morning tea", pron: "مورنينغ تي", tag: "culture", ar: "استراحة الفطور الصباحية الخفيفة", ex: "Bring some fruit for morning tea.", exAr: "أحضر بعض الفاكهة لاستراحة الصباح." },
        { en: "Pram", pron: "برام", tag: "usnz", ar: "عربة الأطفال", ex: "It's easy to walk here with the pram.", exAr: "المشي هنا سهل مع عربة الأطفال.", tip: "بالأمريكي stroller." }
      ]
    },
    {
      ar: "الماوري والطبيعة والكريسماس", en: "Te Reo & Kiwi Summer", icon: "🌺", color: "#c92a2a", track: "kiwi",
      items: [
        { en: "Kōrero", pron: "كوريرو", tag: "maori", say: "Kaw-reh-raw", sayEx: "Let's have a quick kaw-reh-raw tomorrow.", ar: "حديث / دردشة / نقاش", ex: "Let's have a quick kōrero tomorrow.", exAr: "لنتحدث سريعاً غداً." },
        { en: "Ka pai", pron: "كا باي", tag: "maori", say: "Kah pie", sayEx: "Kah pie on finishing early!", ar: "أحسنت / ممتاز", ex: "Ka pai on finishing early!", exAr: "أحسنت على الإنهاء مبكراً!" },
        { en: "Tamariki", pron: "تاماريكي", tag: "maori", say: "Tah-mah-ree-kee", sayEx: "Great park for the tah-mah-ree-kee.", ar: "الأطفال", ex: "Great park for the tamariki.", exAr: "حديقة رائعة للأطفال." },
        { en: "Moana", pron: "مو-آنا", tag: "maori", say: "Maw-ah-nah", sayEx: "We live close to the maw-ah-nah.", ar: "البحر أو المحيط", ex: "We live close to the moana.", exAr: "نسكن قريباً من البحر." },
        { en: "Maunga", pron: "ماونغا", tag: "maori", say: "Mah-oong-ah", sayEx: "You can see the mah-oong-ah from here.", ar: "الجبل", ex: "You can see the maunga from here.", exAr: "يمكنك رؤية الجبل من هنا." },
        { en: "Roto", pron: "روتو", tag: "maori", say: "Raw-taw", sayEx: "Rotorua gets its name from raw-taw.", ar: "بحيرة (تتكرر بأسماء المدن)", ex: "Rotorua gets its name from roto.", exAr: "مدينة روتوروا مأخوذ اسمها من كلمة بحيرة." },
        { en: "Pōhutukawa", pron: "بوهوتوكاوا", tag: "maori", say: "Paw-hoo-too-kah-wah", sayEx: "The paw-hoo-too-kah-wah trees are blooming red.", ar: "شجرة كريسماس نيوزيلندا الحمراء", ex: "The pōhutukawa trees are blooming red.", exAr: "أشجار البوهوتوكاوا مزهرة بالأحمر." },
        { en: "Christmas cracker", pron: "كريسماس كراكر", tag: "culture", ar: "لفافة كريسماس ورقية تصدر فرقعة", ex: "Everyone pulled a Christmas cracker at lunch.", exAr: "الجميع سحب لفافة كريسماس على الغداء." },
        { en: "Footy", pron: "فوتي", tag: "short", ar: "مباراة الرغبي أو كرة القدم", ex: "Are you watching the footy tonight?", exAr: "هل ستشاهد المباراة الليلة؟" },
        { en: "Tradie", pron: "تريدي", tag: "short", ar: "فني أو حرفي (سباك/كهربائي/نجار)", ex: "We hired a tradie to fix the door.", exAr: "استأجرنا حرفياً لإصلاح الباب." }
      ]
    }
  ]
};
