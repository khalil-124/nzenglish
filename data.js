// محتوى الدروس: كل وحدة = 10 كلمات/عبارات = درسان (5 + 5)
// الحقول: en الإنجليزية | ar المعنى | ex جملة مثال (يجب أن تحتوي en) | exAr ترجمتها | tip ملاحظة ثقافية/نطق
const DATA = {
  units: [
    {
      ar: "التحيات والأساسيات", en: "Greetings & Basics", icon: "👋", color: "#58cc02",
      items: [
        { en: "Hello", ar: "مرحباً", ex: "Hello, my name is Sam.", exAr: "مرحباً، اسمي سام." },
        { en: "Kia ora", say: "Key-aw-rah", sayEx: "Key-aw-rah! Welcome to Auckland.", ar: "أهلاً (تحية ماورية)", ex: "Kia ora! Welcome to Auckland.", exAr: "أهلاً! مرحباً بك في أوكلاند.", tip: "تُستخدم يومياً في نيوزيلندا للتحية وللشكر، حتى بين غير الماوريين. تُنطق تقريباً «كي-أورا» (أو «كيورا» بالحديث السريع)." },
        { en: "How's it going?", ar: "كيف الحال؟", ex: "Hey, how's it going?", exAr: "مرحباً، كيف الحال؟", tip: "الردّ المعتاد: Good, thanks. You?" },
        { en: "Good as gold", ar: "بخير تماماً / ممتاز", ex: "How are you? Good as gold!", exAr: "كيف حالك؟ ممتاز!" },
        { en: "Cheers", ar: "شكراً (بشكل ودّي)", ex: "Cheers for the lift.", exAr: "شكراً على التوصيلة.", tip: "الكيوي يقولون Cheers بمعنى شكراً أكثر من معنى نخب." },
        { en: "No worries", ar: "لا تقلق / عفواً", ex: "Thanks! No worries.", exAr: "شكراً! عفواً.", tip: "من أكثر العبارات النيوزيلندية استخداماً: ردّ على الشكر أو الاعتذار." },
        { en: "Sweet as", ar: "تمام / رائع", ex: "Meet at six? Sweet as.", exAr: "نلتقي الساعة السادسة؟ تمام." },
        { en: "Nice to meet you", ar: "تشرفت بمعرفتك", ex: "Nice to meet you, I'm Sara.", exAr: "تشرفت بمعرفتك، أنا سارة." },
        { en: "Excuse me", ar: "لو سمحت / عن إذنك", ex: "Excuse me, where is the toilet?", exAr: "لو سمحت، وين الحمّام؟", tip: "كلمة toilet عادية تماماً في نيوزيلندا ولا تُعتبر فظّة." },
        { en: "See you later", ar: "أراك لاحقاً", ex: "I've got to go. See you later!", exAr: "لازم أروح. أراك لاحقاً!", tip: "ويُقال أيضاً: See ya." }
      ]
    },
    {
      ar: "المقاهي والأكل", en: "Cafés & Food", icon: "☕", color: "#1cb0f6",
      items: [
        { en: "Flat white", ar: "فلات وايت (إسبريسو مع حليب مخفوق ناعم)", ex: "I'll have a flat white, please.", exAr: "سآخذ فلات وايت من فضلك.", tip: "القهوة الأشهر في نيوزيلندا وأستراليا." },
        { en: "Long black", ar: "قهوة سوداء مركّزة (إسبريسو فوق ماء ساخن)", ex: "A long black with no sugar.", exAr: "لونغ بلاك بدون سكر." },
        { en: "Takeaway", ar: "طلب سفري", ex: "Is that for here or takeaway?", exAr: "هل هو هنا أم سفري؟", tip: "كلمة takeaways تعني أيضاً محلات الوجبات السريعة." },
        { en: "Bring a plate", ar: "أحضر طبقاً من الطعام للمشاركة", ex: "The party is on Saturday. Bring a plate.", exAr: "الحفلة يوم السبت. أحضر طبقاً من الأكل.", tip: "لا تعني طبقاً فارغاً! بل أن تحضر طعاماً يشاركه الجميع." },
        { en: "Hot chips", ar: "بطاطا مقلية", ex: "Can I get a bag of hot chips?", exAr: "ممكن كيس بطاطا مقلية؟", tip: "كلمة chips وحدها قد تعني رقائق البطاطا الباردة (crisps)." },
        { en: "Pie", ar: "فطيرة لحم", ex: "I'll grab a mince and cheese pie.", exAr: "سآخذ فطيرة لحم مفروم وجبن.", tip: "الفطائر شعبية جداً كوجبة سريعة." },
        { en: "Kumara", ar: "بطاطا حلوة (كومارا)", ex: "We had roast kumara for dinner.", exAr: "تعشّينا كومارا مشوية.", tip: "كلمة ماورية، تُنطق «كومَرا»." },
        { en: "Feijoa", say: "Feejoa", sayEx: "Feejoas are in season in autumn.", ar: "فيجوا (فاكهة خضراء)", ex: "Feijoas are in season in autumn.", exAr: "الفيجوا موسمها في الخريف.", tip: "تُنطق «في-جو-ا». الكيوي يوزعونها على الجيران في الخريف!" },
        { en: "Pavlova", ar: "باف لوفا (حلوى مرينغ بالكريمة والفواكه)", ex: "Mum makes pavlova at Christmas.", exAr: "أمي تعمل باف لوفا في الكريسماس.", tip: "نيوزيلندا وأستراليا تتنازعان على من اخترعها." },
        { en: "Tomato sauce", ar: "كاتشب", ex: "Can I have some tomato sauce?", exAr: "ممكن شوية كاتشب؟" }
      ]
    },
    {
      ar: "السوبرماركت والتسوّق", en: "Shopping", icon: "🛒", color: "#ff9600",
      items: [
        { en: "Dairy", ar: "دكان صغير / بقالة الحيّ", ex: "I'm popping to the dairy for milk.", exAr: "رايح للدكان أجيب حليب.", tip: "في نيوزيلندا dairy تعني دكان الزاوية وليس منتجات الألبان فقط." },
        { en: "Trolley", ar: "عربة التسوّق", ex: "Grab a trolley at the door.", exAr: "خذ عربة من عند الباب." },
        { en: "Checkout", ar: "صندوق الدفع", ex: "Please go to checkout three.", exAr: "تفضّل إلى صندوق الدفع رقم ثلاثة." },
        { en: "Receipt", ar: "الإيصال", ex: "Do you want your receipt?", exAr: "هل تريد الإيصال؟" },
        { en: "Eftpos", ar: "الدفع ببطاقة الخصم", ex: "Eftpos or credit?", exAr: "بطاقة خصم أم ائتمان؟", tip: "تُنطق «إفتبوس». تسمعها عند كل صندوق دفع تقريباً." },
        { en: "On special", ar: "عليه عرض / تخفيض", ex: "Apples are on special this week.", exAr: "التفاح عليه عرض هذا الأسبوع." },
        { en: "Aisle", ar: "الممرّ بين الرفوف", ex: "Milk is in aisle four.", exAr: "الحليب في الممر رقم أربعة.", tip: "تُنطق «آيل» والـ s صامتة." },
        { en: "Bargain", ar: "صفقة رابحة", ex: "That jacket was a bargain.", exAr: "تلك الجاكيت كانت صفقة رابحة." },
        { en: "Do you need a bag?", ar: "هل تحتاج إلى كيس؟", ex: "Do you need a bag? No, I've got my own.", exAr: "هل تحتاج كيساً؟ لا، معي كيسي.", tip: "أكياس التسوق البلاستيكية ذات الاستخدام الواحد ممنوعة، لذلك يحضر الناس أكياسهم." },
        { en: "Can I pay by card?", ar: "هل أستطيع الدفع بالبطاقة؟", ex: "Can I pay by card, please?", exAr: "هل أستطيع الدفع بالبطاقة من فضلك؟" }
      ]
    },
    {
      ar: "التنقّل والمواصلات", en: "Getting Around", icon: "🚌", color: "#ce82ff",
      items: [
        { en: "Bus stop", ar: "موقف الحافلة", ex: "Wait at the bus stop on Queen Street.", exAr: "انتظر في موقف الحافلة في شارع كوين." },
        { en: "Footpath", ar: "رصيف المشاة", ex: "Please walk on the footpath.", exAr: "من فضلك امشِ على الرصيف.", tip: "بالأمريكي sidewalk، وبالنيوزيلندي footpath." },
        { en: "Carpark", ar: "موقف السيارات", ex: "The carpark is full.", exAr: "موقف السيارات ممتلئ." },
        { en: "Give way", ar: "أفسح الطريق", ex: "Give way at the roundabout.", exAr: "أفسح الطريق عند الدوّار.", tip: "الإشارة الموجودة على الطرق في نيوزيلندا. بالأمريكي: yield." },
        { en: "Roundabout", ar: "دوّار مروري", ex: "Take the second exit at the roundabout.", exAr: "اطلع من المخرج الثاني عند الدوّار." },
        { en: "Ute", ar: "سيارة بيك أب", ex: "He drives a ute for work.", exAr: "يسوق بيك أب للشغل.", tip: "تُنطق «يوت»، اختصار utility vehicle." },
        { en: "Petrol", ar: "بنزين", ex: "I need to fill up with petrol.", exAr: "لازم أعبّي بنزين.", tip: "بالأمريكي gas." },
        { en: "Return ticket", ar: "تذكرة ذهاب وإياب", ex: "One return ticket to Wellington, please.", exAr: "تذكرة ذهاب وإياب إلى ويلينغتون من فضلك." },
        { en: "Where does this bus go?", ar: "إلى أين تذهب هذه الحافلة؟", ex: "Excuse me, where does this bus go?", exAr: "لو سمحت، إلى أين تذهب هذه الحافلة؟" },
        { en: "Can you drop me here?", ar: "هل يمكنك إنزالي هنا؟", ex: "Can you drop me here, please?", exAr: "هل يمكنك إنزالي هنا من فضلك؟" }
      ]
    },
    {
      ar: "حياة الكيوي والطقس", en: "Kiwi Life & Weather", icon: "🥝", color: "#7ac70c",
      items: [
        { en: "Jandals", ar: "شباشب إصبع (صنادل البحر)", ex: "Don't forget your jandals for the beach.", exAr: "لا تنسَ الشبشب للبحر.", tip: "في بريطانيا flip-flops، وفي نيوزيلندا jandals." },
        { en: "Togs", ar: "ملابس السباحة", ex: "Grab your togs, we're going swimming.", exAr: "خذ ملابس السباحة، رايحين نسبح." },
        { en: "Bach", say: "Batch", sayEx: "We stay at the batch every summer.", ar: "بيت عطلة صغير", ex: "We stay at the bach every summer.", exAr: "نقضي كل صيف في بيت العطلة.", tip: "تُنطق «باتش». في الجزيرة الجنوبية يقولون crib." },
        { en: "Tramping", ar: "رحلات المشي الطويلة في الطبيعة", ex: "We went tramping in the mountains.", exAr: "ذهبنا في رحلة مشي في الجبال.", tip: "ما يسمّيه غيرهم hiking أو bushwalking." },
        { en: "Chilly bin", ar: "صندوق تبريد للمشروبات", ex: "Put the drinks in the chilly bin.", exAr: "ضع المشروبات في صندوق التبريد." },
        { en: "The bush", ar: "الغابة / البرّية", ex: "We walked through the bush.", exAr: "مشينا عبر الغابة." },
        { en: "Chucking it down", ar: "تمطر بغزارة", ex: "It's chucking it down outside!", exAr: "الدنيا تمطر بغزارة برّا!" },
        { en: "Sunscreen", ar: "واقي الشمس", ex: "Wear sunscreen. The UV is strong here.", exAr: "ضع واقي الشمس. الأشعة قوية هنا.", tip: "الأشعة فوق البنفسجية في نيوزيلندا قوية جداً حتى في الأيام الغائمة." },
        { en: "Rugby", ar: "الرغبي", ex: "Everyone watches the rugby on Saturday.", exAr: "الكل يتابع الرغبي يوم السبت." },
        { en: "Long weekend", ar: "عطلة طويلة (ثلاثة أيام أو أكثر)", ex: "We're going away for the long weekend.", exAr: "رايحين سفر في العطلة الطويلة." }
      ]
    },
    {
      ar: "كلمات ماورية يومية", en: "Everyday Māori", icon: "🌿", color: "#2b70c9",
      items: [
        { en: "Aotearoa", say: "Ao-teh-ah-raw-ah", sayEx: "Welcome to Ao-teh-ah-raw-ah New Zealand.", ar: "نيوزيلندا بالماورية", ex: "Welcome to Aotearoa New Zealand.", exAr: "مرحباً بك في نيوزيلندا.", tip: "تعني «أرض الغيمة البيضاء الطويلة». تُنطق تقريباً «آوتياروا»." },
        { en: "Whānau", say: "Far-now", sayEx: "My far-now lives in Hamilton.", ar: "العائلة (الممتدّة)", ex: "My whānau lives in Hamilton.", exAr: "عائلتي تسكن في هاميلتون.", tip: "حرفا wh يُنطقان كحرف F تقريباً: «فا-ناو»." },
        { en: "Kai", ar: "طعام", ex: "Let's get some kai.", exAr: "هيا نأكل." },
        { en: "Mahi", ar: "عمل / شغل", ex: "I've got lots of mahi today.", exAr: "عندي شغل كثير اليوم.", tip: "تُنطق «ماهي»." },
        { en: "Marae", say: "Muh rye", sayEx: "We stayed overnight at the muh rye.", ar: "ساحة اللقاء الماورية (مكان مجتمعي)", ex: "We stayed overnight at the marae.", exAr: "قضينا الليلة في المارايي." },
        { en: "Haka", say: "Harka", sayEx: "The team performed the harka before the game.", ar: "الهاكا (رقصة/أداء ماوري)", ex: "The team performed the haka before the game.", exAr: "قدّم الفريق الهاكا قبل المباراة." },
        { en: "Pākehā", say: "Parkeh-hah", sayEx: "Many Parkeh-hah are learning teh reh-oh.", ar: "نيوزيلندي من أصل أوروبي", ex: "Many Pākehā are learning te reo.", exAr: "كثير من الباكيها يتعلمون اللغة الماورية.", tip: "تُنطق «باكيها». te reo = اللغة الماورية." },
        { en: "Aroha", ar: "محبّة / تعاطف", ex: "Show some aroha to others.", exAr: "أظهر بعض المحبّة للآخرين." },
        { en: "Tēnā koe", say: "Teh-nah kohweh", sayEx: "Teh-nah kohweh, Mr Smith.", ar: "تحية رسمية (لشخص واحد)", ex: "Tēnā koe, Mr Smith.", exAr: "تحياتي، سيد سميث.", tip: "تُنطق «تينا كو-إي». لشخصين: Tēnā kōrua، ولجماعة: Tēnā koutou." },
        { en: "Ka kite anō", say: "Kah kee-teh ah-nor", sayEx: "Kah kee-teh ah-nor, see you next week.", ar: "إلى اللقاء", ex: "Ka kite anō, see you next week.", exAr: "إلى اللقاء، نلتقي الأسبوع القادم." }
      ]
    },
    {
      ar: "السكن والعمل", en: "Flatting & Work", icon: "🏠", color: "#ea2b2b",
      items: [
        { en: "Flatmate", ar: "شريك السكن", ex: "I have three flatmates.", exAr: "عندي ثلاثة شركاء سكن.", tip: "flat في نيوزيلندا يعني بيتاً أو شقة مشتركة بين عدة أشخاص." },
        { en: "Rent", ar: "الإيجار", ex: "The rent is due every Friday.", exAr: "الإيجار مستحق كل جمعة.", tip: "الإيجار في نيوزيلندا يُدفع عادةً أسبوعياً." },
        { en: "Bond", ar: "وديعة التأمين", ex: "The bond is four weeks' rent.", exAr: "الوديعة تعادل إيجار أربعة أسابيع.", tip: "تُسجَّل رسمياً وتُسترد عند نهاية العقد بشرط سلامة المكان." },
        { en: "Landlord", ar: "المؤجّر / صاحب العقار", ex: "My landlord is very friendly.", exAr: "صاحب البيت ودود جداً." },
        { en: "IRD number", ar: "الرقم الضريبي", ex: "You need an IRD number to work.", exAr: "تحتاج الرقم الضريبي لتعمل.", tip: "IRD هي دائرة الضرائب (Inland Revenue)." },
        { en: "KiwiSaver", ar: "نظام الادخار للتقاعد", ex: "My employer pays into KiwiSaver.", exAr: "صاحب العمل يدفع في نظام الادخار." },
        { en: "Shift", ar: "وردية عمل", ex: "I've got a night shift tonight.", exAr: "عندي وردية ليلية الليلة." },
        { en: "Annual leave", ar: "إجازة سنوية", ex: "I'm taking annual leave in January.", exAr: "سآخذ إجازة سنوية في يناير." },
        { en: "Job interview", ar: "مقابلة عمل", ex: "I have a job interview tomorrow.", exAr: "عندي مقابلة عمل غداً." },
        { en: "I'm looking for a room", ar: "أبحث عن غرفة", ex: "Hi, I'm looking for a room in a shared flat.", exAr: "مرحباً، أبحث عن غرفة في بيت مشترك." }
      ]
    },
    {
      ar: "الصحة والخدمات", en: "Health & Services", icon: "🩺", color: "#00a6a6",
      items: [
        { en: "GP", ar: "الطبيب العام", ex: "I have an appointment with my GP.", exAr: "عندي موعد مع طبيبي العام.", tip: "تُقال «جي بي». تحجز موعداً عند الـ GP قبل الذهاب للمتخصص." },
        { en: "Appointment", ar: "موعد", ex: "Can I make an appointment?", exAr: "هل أستطيع حجز موعد؟" },
        { en: "Prescription", ar: "وصفة طبية", ex: "I need to pick up my prescription.", exAr: "لازم أستلم وصفتي الطبية." },
        { en: "ACC", ar: "هيئة تعويضات الحوادث", ex: "ACC helps pay for injury treatment.", exAr: "الهيئة تساعد في دفع علاج الإصابات.", tip: "تغطي الإصابات الناتجة عن الحوادث حتى للزوار والمقيمين." },
        { en: "Ambulance", ar: "سيارة إسعاف", ex: "Call an ambulance!", exAr: "اتصل بسيارة إسعاف!" },
        { en: "Crook", ar: "مريض / تعبان (عامية)", ex: "I'm feeling crook today.", exAr: "أحس بتعب اليوم.", tip: "عامية كيوي وأسترالية، لا علاقة لها بالمجرم." },
        { en: "Headache", ar: "صداع", ex: "I have a bad headache.", exAr: "عندي صداع شديد." },
        { en: "Allergic to", ar: "عندي حساسية من", ex: "I'm allergic to peanuts.", exAr: "عندي حساسية من الفول السوداني." },
        { en: "I need to see a doctor", ar: "أحتاج إلى رؤية طبيب", ex: "I need to see a doctor today.", exAr: "أحتاج إلى رؤية طبيب اليوم." },
        { en: "Dial 111", say: "Dial one one one", sayEx: "In an emergency, dial one one one.", ar: "اتصل بـ 111 (الطوارئ)", ex: "In an emergency, dial 111.", exAr: "في حالة الطوارئ اتصل بـ 111.", tip: "رقم الطوارئ في نيوزيلندا 111 وتُنطق «وان وان وان»." }
      ]
    },
    {
      ar: "المال والجوال والإنترنت", en: "Money & Phone", icon: "💳", color: "#f7b500",
      items: [
        { en: "Bank account", ar: "حساب مصرفي", ex: "I'd like to open a bank account.", exAr: "أودّ فتح حساب مصرفي." },
        { en: "Balance", ar: "الرصيد", ex: "What's my balance?", exAr: "كم رصيدي؟" },
        { en: "Direct debit", ar: "خصم مباشر", ex: "I pay my rent by direct debit.", exAr: "أدفع إيجاري بالخصم المباشر." },
        { en: "Top up", ar: "شحن الرصيد", ex: "I need to top up my phone.", exAr: "لازم أشحن رصيد جوالي." },
        { en: "Mobile plan", ar: "باقة الجوال", ex: "What mobile plan are you on?", exAr: "على أي باقة جوال أنت؟" },
        { en: "Data", ar: "بيانات الإنترنت", ex: "I've run out of data.", exAr: "خلصت بيانات الإنترنت." },
        { en: "Power bill", ar: "فاتورة الكهرباء", ex: "The power bill is high in winter.", exAr: "فاتورة الكهرباء مرتفعة في الشتاء." },
        { en: "Broadband", ar: "إنترنت المنزل", ex: "We need broadband in the flat.", exAr: "نحتاج إنترنت في البيت." },
        { en: "Account number", ar: "رقم الحساب", ex: "Can I have your account number?", exAr: "ممكن رقم حسابك؟" },
        { en: "Can I open an account?", ar: "هل أستطيع فتح حساب؟", ex: "Hi, can I open an account?", exAr: "مرحباً، هل أستطيع فتح حساب؟" }
      ]
    },
    {
      ar: "عاميّة الكيوي", en: "Kiwi Slang", icon: "😎", color: "#ff4b8b",
      items: [
        { en: "Chur", ar: "شكراً / تمام (عامية)", ex: "Chur bro, see you tomorrow.", exAr: "تمام يا صاحبي، نلتقي غداً.", tip: "عامية جداً، تُقال بين الأصدقاء فقط." },
        { en: "Yeah nah", say: "Yeah, nah.", sayEx: "Want a lift? Yeah, nah, I'm good.", ar: "لا (بأدب)", ex: "Want a lift? Yeah nah, I'm good.", exAr: "تريد توصيلة؟ لا شكراً، أنا تمام.", tip: "Yeah nah = لا. أما Nah yeah = نعم! انتبه للترتيب." },
        { en: "Heaps", ar: "كثيراً جداً", ex: "Thanks heaps!", exAr: "شكراً جزيلاً!" },
        { en: "Choice", ar: "رائع", ex: "That's choice!", exAr: "هذا رائع!" },
        { en: "Stoked", ar: "سعيد جداً", ex: "I'm stoked about the trip.", exAr: "أنا سعيد جداً بالرحلة." },
        { en: "Munted", say: "Muntid", sayEx: "My phone is muntid.", ar: "خربان / مدمَّر", ex: "My phone is munted.", exAr: "جوالي خربان." },
        { en: "Arvo", ar: "بعد الظهر", ex: "See you this arvo.", exAr: "نلتقي بعد ظهر اليوم.", tip: "تُنطق «آرفو»، اختصار afternoon." },
        { en: "Smoko", ar: "استراحة قصيرة في العمل", ex: "It's time for smoko.", exAr: "حان وقت الاستراحة.", tip: "حتى لو لا أحد يدخّن، الكلمة تعني استراحة الشاي والقهوة." },
        { en: "Tiki tour", ar: "جولة طويلة ملتوية (بدل الطريق المباشر)", ex: "We took a tiki tour to get there.", exAr: "لفّينا لفّة طويلة حتى وصلنا." },
        { en: "Wop-wops", ar: "مكان نائي في آخر الدنيا", ex: "They live out in the wop-wops.", exAr: "يسكنون في مكان نائي جداً." }
      ]
    },
    {
      ar: "السواقة والسيارة", en: "Driving", icon: "🚗", color: "#e8590c",
      items: [
        { en: "Driver licence", ar: "رخصة القيادة", ex: "I need to get my driver licence.", exAr: "لازم أحصل على رخصة القيادة.", tip: "بالإملاء النيوزيلندي: licence اسم، و license فعل." },
        { en: "Learner licence", ar: "رخصة المتدرّب (المرحلة الأولى)", ex: "You start with a learner licence.", exAr: "تبدأ برخصة المتدرّب.", tip: "نظام الرخص متدرّج: learner ثم restricted ثم full." },
        { en: "WOF", say: "W O F", ar: "الفحص الدوري لصلاحية السيارة", ex: "My car failed its WOF.", exAr: "سيارتي رسبت في الفحص الدوري.", sayEx: "My car failed its W O F.", tip: "اختصار Warrant of Fitness، وتُقال حرفاً حرفاً: دبليو أو إف." },
        { en: "Rego", ar: "تسجيل السيارة (الترخيص السنوي)", ex: "The rego is due next month.", exAr: "تجديد ترخيص السيارة مستحق الشهر القادم.", tip: "اختصار registration. تُنطق «ريجو»." },
        { en: "Indicate", ar: "أشِّر (استخدم إشارة الانعطاف)", ex: "Don't forget to indicate before you turn.", exAr: "لا تنسَ الإشارة قبل أن تنعطف.", tip: "بالأمريكي turn signal. ومصباح الإشارة نفسه يُسمّى indicator." },
        { en: "Speed camera", ar: "كاميرا مراقبة السرعة", ex: "There's a speed camera on this road.", exAr: "في كاميرا مراقبة سرعة على هذا الطريق." },
        { en: "Roadworks", ar: "أعمال الطرق", ex: "Expect delays because of roadworks.", exAr: "توقّع تأخيراً بسبب أعمال الطرق." },
        { en: "Boot", ar: "صندوق السيارة الخلفي", ex: "Put the bags in the boot, please.", exAr: "ضع الحقائب في الصندوق الخلفي من فضلك.", tip: "بالأمريكي trunk." },
        { en: "Bonnet", ar: "غطاء المحرّك", ex: "Open the bonnet, please.", exAr: "افتح غطاء المحرّك من فضلك.", tip: "بالأمريكي hood." },
        { en: "Seatbelt", ar: "حزام الأمان", ex: "Always wear your seatbelt.", exAr: "ضع حزام الأمان دائماً." }
      ]
    },
    {
      ar: "استئجار البيت", en: "Renting a Home", icon: "🔑", color: "#5f3dc4",
      items: [
        { en: "Tenancy agreement", ar: "عقد الإيجار", ex: "Please read the tenancy agreement carefully.", exAr: "اقرأ عقد الإيجار بعناية." },
        { en: "Open home", ar: "معاينة مفتوحة للبيت", ex: "There's an open home on Saturday at two.", exAr: "في معاينة مفتوحة يوم السبت الساعة الثانية.", tip: "تُستخدم لمعاينة البيوت المعروضة للإيجار أو للبيع." },
        { en: "Inspection", ar: "تفتيش دوري للبيت", ex: "The landlord will do an inspection next week.", exAr: "سيقوم المؤجّر بتفتيش البيت الأسبوع القادم.", tip: "يحتاج المؤجّر عادةً إلى إشعار مسبق قبل التفتيش." },
        { en: "Heat pump", ar: "مكيّف تدفئة وتبريد", ex: "The living room has a heat pump.", exAr: "غرفة الجلوس فيها مكيّف تدفئة.", tip: "من أشهر وسائل التدفئة في البيوت النيوزيلندية." },
        { en: "Insulation", ar: "العزل الحراري", ex: "Good insulation keeps the house warm.", exAr: "العزل الجيد يُبقي البيت دافئاً.", tip: "البيوت القديمة قد تكون باردة جداً في الشتاء، فاسأل عن العزل قبل الاستئجار." },
        { en: "Mould", ar: "عفن", ex: "There's mould in the bathroom.", exAr: "في عفن في الحمّام.", tip: "الرطوبة مشكلة شائعة. أخبر المؤجّر كتابةً (رسالة أو إيميل)." },
        { en: "Furnished", ar: "مفروش", ex: "Is the room furnished?", exAr: "هل الغرفة مفروشة؟" },
        { en: "Rent increase", ar: "زيادة الإيجار", ex: "We got a rent increase notice.", exAr: "وصلنا إشعار بزيادة الإيجار." },
        { en: "Give notice", ar: "قدّم إشعاراً (قبل ترك البيت)", ex: "I need to give notice before I move out.", exAr: "لازم أقدّم إشعاراً قبل ما أنتقل.", tip: "مدة الإشعار تختلف بحسب نوع العقد، فراجع عقدك." },
        { en: "Lawns", ar: "العشب (الحديقة)", ex: "Who is responsible for mowing the lawns?", exAr: "من المسؤول عن قصّ العشب؟", tip: "يحدّد العقد عادةً من يقصّ العشب." }
      ]
    },
    {
      ar: "عقد العمل والراتب", en: "Pay & Contracts", icon: "📄", color: "#0b7285",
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
      ar: "العيادة والفحوصات", en: "At the Clinic", icon: "🏥", color: "#a61e4d",
      items: [
        { en: "Healthline", ar: "خط الاستشارة الصحية الهاتفي", ex: "Call Healthline if you're not sure.", exAr: "اتصل بخط الاستشارة الصحية إن لم تكن متأكداً.", tip: "تتحدث فيه إلى ممرضة لتعرف هل تحتاج إلى طبيب أم لا." },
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
      ar: "المدرسة والأطفال", en: "School & Kids", icon: "🎒", color: "#2b8a3e",
      items: [
        { en: "Kindy", say: "kin-dee", ar: "روضة أطفال", ex: "My son goes to kindy three days a week.", exAr: "ابني يذهب إلى الروضة ثلاثة أيام في الأسبوع.", sayEx: "My son goes to kin-dee three days a week.", tip: "اختصار kindergarten." },
        { en: "Primary school", ar: "مدرسة ابتدائية", ex: "She starts primary school next year.", exAr: "تبدأ المدرسة الابتدائية السنة القادمة." },
        { en: "Intermediate", ar: "المرحلة المتوسطة (الصفان 7 و8)", ex: "He is in his second year at intermediate.", exAr: "هو في سنته الثانية في المتوسطة.", tip: "مرحلة تُميّز نظام نيوزيلندا، وفي بعض المناطق تكون ضمن مدرسة أخرى." },
        { en: "High school", ar: "مدرسة ثانوية", ex: "My daughter goes to the local high school.", exAr: "ابنتي تذهب إلى الثانوية المحلية." },
        { en: "School zone", ar: "نطاق قبول المدرسة", ex: "We live inside the school zone.", exAr: "نسكن داخل نطاق المدرسة.", tip: "بعض المدارس تقبل الطلاب بحسب مكان السكن." },
        { en: "Enrol", ar: "سجّل (في مدرسة أو عيادة)", ex: "I'd like to enrol my son at your school.", exAr: "أودّ تسجيل ابني في مدرستكم.", tip: "enrol بحرف l واحد، والاسم enrolment." },
        { en: "Term", ar: "فصل دراسي", ex: "The next term starts after the holidays.", exAr: "الفصل القادم يبدأ بعد العطلة.", tip: "السنة الدراسية مقسّمة إلى أربعة فصول (terms)." },
        { en: "School holidays", ar: "العطلة المدرسية", ex: "What are you doing in the school holidays?", exAr: "ماذا ستفعلون في العطلة المدرسية؟" },
        { en: "Parent-teacher interview", ar: "لقاء أولياء الأمور والمعلمين", ex: "We have a parent-teacher interview on Thursday.", exAr: "عندنا لقاء أولياء الأمور والمعلمين يوم الخميس." },
        { en: "Lunchbox", ar: "علبة الغداء", ex: "Don't forget your lunchbox.", exAr: "لا تنسَ علبة الغداء.", tip: "الأطفال عادةً يحملون غداءهم من البيت." }
      ]
    },
    {
      ar: "البلدية وخدمات البيت", en: "Council & Home Services", icon: "🗑️", color: "#1864ab",
      items: [
        { en: "Council", ar: "البلدية (مجلس المدينة)", ex: "Contact the council about the rubbish.", exAr: "تواصل مع البلدية بخصوص النفايات." },
        { en: "Rates", ar: "رسوم البلدية على العقار", ex: "Home owners pay rates to the council.", exAr: "أصحاب البيوت يدفعون رسوم العقار للبلدية.", tip: "يدفعها المالك للبلدية، وقد يُنصّ في عقد الإيجار على من يتحمّلها." },
        { en: "Rubbish day", ar: "يوم جمع النفايات", ex: "Tomorrow is rubbish day.", exAr: "غداً يوم جمع النفايات." },
        { en: "Recycling bin", ar: "حاوية إعادة التدوير", ex: "Put the cans in the recycling bin.", exAr: "ضع العلب في حاوية إعادة التدوير.", tip: "ألوان الحاويات وأيام الجمع تختلف من بلدية لأخرى." },
        { en: "Kerbside", ar: "على حافة الرصيف (الجمع من أمام البيت)", ex: "Leave your bin at the kerbside the night before.", exAr: "اترك حاويتك على حافة الرصيف في الليلة السابقة.", tip: "kerb بالإنجليزية البريطانية، وبالأمريكي curb." },
        { en: "Letterbox", ar: "صندوق البريد", ex: "Please check the letterbox.", exAr: "من فضلك تفقّد صندوق البريد." },
        { en: "Power cut", ar: "انقطاع الكهرباء", ex: "We had a power cut last night.", exAr: "انقطعت الكهرباء عندنا ليلة أمس." },
        { en: "Plumber", ar: "سبّاك", ex: "We need a plumber for the leak.", exAr: "نحتاج سبّاكاً لإصلاح التسرّب.", tip: "الـ b صامتة: تُنطق «بلامر»." },
        { en: "Noise complaint", ar: "شكوى ضجيج", ex: "The neighbours made a noise complaint.", exAr: "قدّم الجيران شكوى ضجيج." },
        { en: "Neighbours", ar: "الجيران", ex: "Our neighbours are really friendly.", exAr: "جيراننا ودودون جداً.", tip: "بالإملاء النيوزيلندي والبريطاني neighbours بحرف u." }
      ]
    },
    {
      ar: "الطوارئ والكوارث", en: "Emergencies", icon: "🚨", color: "#e67700",
      items: [
        { en: "Earthquake", ar: "زلزال", ex: "We felt an earthquake this morning.", exAr: "شعرنا بزلزال هذا الصباح." },
        { en: "Aftershock", ar: "هزّة ارتدادية", ex: "There was a big aftershock an hour later.", exAr: "حصلت هزّة ارتدادية كبيرة بعد ساعة." },
        { en: "Tsunami", ar: "تسونامي", ex: "Move to higher ground if there's a tsunami warning.", exAr: "انتقل إلى مكان مرتفع إذا صدر تحذير تسونامي.", tip: "تُنطق «سونامي»: حرف t في البداية صامت." },
        { en: "Civil Defence", ar: "الدفاع المدني", ex: "Civil Defence sent an alert to our phones.", exAr: "أرسل الدفاع المدني تنبيهاً إلى هواتفنا.", tip: "قد تصلك تنبيهات الطوارئ على هاتفك بدون اشتراك." },
        { en: "Evacuate", ar: "إخلاء", ex: "We had to evacuate the building.", exAr: "اضطررنا لإخلاء المبنى." },
        { en: "Emergency kit", ar: "حقيبة الطوارئ", ex: "Every house should have an emergency kit.", exAr: "يجب أن يكون في كل بيت حقيبة طوارئ." },
        { en: "Drop, cover and hold", ar: "انبطح، احتمِ، وتشبّث (إرشاد الزلزال)", ex: "In an earthquake, drop, cover and hold.", exAr: "عند الزلزال: انبطح واحتمِ وتشبّث.", tip: "الإرشاد الرسمي في نيوزيلندا أثناء الهزّات." },
        { en: "Weather warning", ar: "تحذير جوّي", ex: "There's a weather warning for tomorrow.", exAr: "في تحذير جوّي ليوم غد." },
        { en: "Flooding", ar: "فيضانات", ex: "There is flooding on the main road.", exAr: "في فيضانات على الطريق الرئيسي." },
        { en: "The road is closed", ar: "الطريق مغلق", ex: "Sorry, the road is closed ahead.", exAr: "عذراً، الطريق مغلق في الأمام.", tip: "كلمة slip تعني انهياراً أرضياً، وهي سبب شائع لإغلاق الطرق في نيوزيلندا." }
      ]
    },
    {
      ar: "المناسبات والتقويم", en: "Holidays & Events", icon: "🎆", color: "#862e9c",
      items: [
        { en: "Waitangi Day", say: "Why tangy Day", sayEx: "Why tangy Day is on the sixth of February.", ar: "يوم وايتانغي (6 فبراير)", ex: "Waitangi Day is on the sixth of February.", exAr: "يوم وايتانغي في السادس من فبراير.", tip: "اليوم الوطني، ويُحيي توقيع معاهدة وايتانغي عام 1840." },
        { en: "Anzac Day", ar: "يوم أنزاك (25 أبريل)", ex: "We went to the dawn service on Anzac Day.", exAr: "ذهبنا إلى مراسم الفجر في يوم أنزاك.", tip: "يوم لتذكّر الجنود. تُنطق «أنزاك»." },
        { en: "Matariki", say: "Mattah-ree-kee", sayEx: "Mattah-ree-kee is in winter.", ar: "رأس السنة الماورية (عنقود الثريا)", ex: "Matariki is in winter.", exAr: "ماتاريكي في الشتاء.", tip: "عطلة رسمية، ويتغيّر تاريخها كل سنة." },
        { en: "Boxing Day", ar: "26 ديسمبر (اليوم التالي للكريسماس)", ex: "Many shops have sales on Boxing Day.", exAr: "كثير من المتاجر تقدّم تخفيضات في اليوم التالي للكريسماس." },
        { en: "Daylight saving", ar: "التوقيت الصيفي", ex: "Daylight saving ends in autumn.", exAr: "ينتهي التوقيت الصيفي في الخريف." },
        { en: "Guy Fawkes", ar: "ليلة الألعاب النارية (5 نوفمبر)", ex: "We watched fireworks on Guy Fawkes.", exAr: "شاهدنا الألعاب النارية في ليلة غاي فوكس.", tip: "تقليد بريطاني الأصل ما زال حاضراً في نيوزيلندا." },
        { en: "Hāngī", say: "Hangi", sayEx: "We had a hangi at the muh rye.", ar: "طعام ماوري يُطهى في حفرة بالأحجار الساخنة", ex: "We had a hāngī at the marae.", exAr: "تناولنا هانغي في الماراي." },
        { en: "Farmers' market", ar: "سوق المزارعين", ex: "I buy my vegetables at the farmers' market.", exAr: "أشتري خضرواتي من سوق المزارعين." },
        { en: "Op shop", ar: "متجر خيري للملابس المستعملة", ex: "I found this jacket at an op shop.", exAr: "وجدت هذه الجاكيت في متجر خيري.", tip: "اختصار opportunity shop." },
        { en: "Garage sale", ar: "بيع الأغراض المستعملة أمام البيت", ex: "We're having a garage sale on Saturday.", exAr: "سنعمل بيعاً للأغراض المستعملة يوم السبت." }
      ]
    },
    {
      ar: "الكلام الاجتماعي", en: "Small Talk", icon: "🗣️", color: "#087f5b",
      items: [
        { en: "Where are you from?", ar: "من أين أنت؟", ex: "Where are you from? I'm from Amman.", exAr: "من أين أنت؟ أنا من عمّان." },
        { en: "How long have you been here?", ar: "منذ متى وأنت هنا؟", ex: "So, how long have you been here?", exAr: "إذن، منذ متى وأنت هنا؟" },
        { en: "Catch up", ar: "نلتقي ونتحدث (لقاء ودّي)", ex: "Let's catch up for a coffee soon.", exAr: "نلتقي قريباً على فنجان قهوة." },
        { en: "Come over", ar: "تعال لزيارتي", ex: "Do you want to come over for dinner?", exAr: "هل تريد أن تأتي لزيارتنا على العشاء؟" },
        { en: "My shout", ar: "عليّ الحساب (أنا أدفع)", ex: "Put your wallet away, it's my shout.", exAr: "أعد محفظتك، الحساب عليّ.", tip: "shout تعني أن تدفع أنت عن الجميع. شائعة بين الأصدقاء." },
        { en: "BYO", say: "B. Y. O.", ar: "أحضر مشروبك بنفسك", ex: "It's a BYO, so bring your own drinks.", exAr: "الدعوة BYO، فأحضر مشروباتك.", sayEx: "It's a B. Y. O., so bring your own drinks.", tip: "اختصار Bring Your Own. تُكتب على الدعوات وبعض المطاعم." },
        { en: "RSVP", say: "R. S. V. P.", ar: "تأكيد الحضور", ex: "Please RSVP by Friday.", exAr: "من فضلك أكّد حضورك قبل الجمعة.", sayEx: "Please R. S. V. P. by Friday." },
        { en: "Good on you", ar: "أحسنت", ex: "You passed your test? Good on you!", exAr: "نجحت في الاختبار؟ أحسنت!" },
        { en: "Fair enough", ar: "معك حق / مقبول", ex: "You're tired? Fair enough.", exAr: "أنت متعب؟ معك حق." },
        { en: "Have a good one", ar: "أتمنى لك يوماً جميلاً", ex: "See you later. Have a good one!", exAr: "أراك لاحقاً. أتمنى لك يوماً جميلاً!" }
      ]
    },
    {
      ar: "الرسائل والإيميلات", en: "Emails & Texts", icon: "✉️", color: "#c2255c",
      items: [
        { en: "I'm writing to ask about", ar: "أكتب لأستفسر عن", ex: "Hi, I'm writing to ask about the room you advertised.", exAr: "مرحباً، أكتب لأستفسر عن الغرفة التي أعلنتم عنها." },
        { en: "Please find attached", ar: "تجد مرفقاً", ex: "Please find attached my CV.", exAr: "تجد مرفقاً سيرتي الذاتية." },
        { en: "Kind regards", ar: "مع خالص التحية", ex: "Kind regards, Emma.", exAr: "مع خالص التحية، إيما." },
        { en: "Ngā mihi", say: "Ngah mee-hee", sayEx: "Thanks for your help. Ngah mee-hee, Emma.", ar: "أطيب التمنيات (ماورية)", ex: "Thanks for your help. Ngā mihi, Emma.", exAr: "شكراً على مساعدتك. أطيب التمنيات، إيما.", tip: "ختام شائع للرسائل في نيوزيلندا، حتى بين غير الماوريين." },
        { en: "Just following up", ar: "أتابع معك فقط", ex: "Hi, just following up on my email.", exAr: "مرحباً، أتابع معك بخصوص إيميلي." },
        { en: "Thanks in advance", ar: "شكراً مقدّماً", ex: "Thanks in advance for your help.", exAr: "شكراً مقدّماً على مساعدتك." },
        { en: "Running late", ar: "سأتأخر", ex: "Sorry, I'm running late.", exAr: "آسف، سأتأخر." },
        { en: "On my way", ar: "في طريقي إليك", ex: "Hang on, I'm on my way.", exAr: "انتظر، أنا في الطريق." },
        { en: "Let me know", ar: "أخبرني", ex: "Let me know if you need anything.", exAr: "أخبرني إذا احتجت أي شيء." },
        { en: "Could you please", ar: "هل يمكنك من فضلك", ex: "Could you please send me the details?", exAr: "هل يمكنك من فضلك أن ترسل لي التفاصيل؟" }
      ]
    }
  ]
};
