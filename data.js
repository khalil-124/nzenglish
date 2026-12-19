// محتوى الدروس: كل وحدة = 10 كلمات/عبارات = درسان (5 + 5)
// الحقول: en الإنجليزية | ar المعنى | ex جملة مثال (يجب أن تحتوي en) | exAr ترجمتها | tip ملاحظة ثقافية/نطق
const DATA = {
  units: [
    {
      ar: "التحيات والأساسيات", en: "Greetings & Basics", icon: "👋", color: "#58cc02",
      items: [
        { en: "Hello", ar: "مرحباً", ex: "Hello, my name is Sam.", exAr: "مرحباً، اسمي سام." },
        { en: "Kia ora", ar: "أهلاً (تحية ماورية)", ex: "Kia ora! Welcome to Auckland.", exAr: "أهلاً! مرحباً بك في أوكلاند.", tip: "تُستخدم يومياً في نيوزيلندا للتحية وللشكر، حتى بين غير الماوريين. تُنطق تقريباً «كيا أورا»." },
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
        { en: "Whānau", say: "Farnoe", sayEx: "My farnoe lives in Hamilton.", ar: "العائلة (الممتدّة)", ex: "My whānau lives in Hamilton.", exAr: "عائلتي تسكن في هاميلتون.", tip: "حرفا wh يُنطقان كحرف F تقريباً: «فانو»." },
        { en: "Kai", ar: "طعام", ex: "Let's get some kai.", exAr: "هيا نأكل." },
        { en: "Mahi", ar: "عمل / شغل", ex: "I've got lots of mahi today.", exAr: "عندي شغل كثير اليوم.", tip: "تُنطق «ماهي»." },
        { en: "Marae", say: "Muh rye", sayEx: "We stayed overnight at the muh rye.", ar: "ساحة اللقاء الماورية (مكان مجتمعي)", ex: "We stayed overnight at the marae.", exAr: "قضينا الليلة في المارايي." },
        { en: "Haka", say: "Harka", sayEx: "The team performed the harka before the game.", ar: "الهاكا (رقصة/أداء ماوري)", ex: "The team performed the haka before the game.", exAr: "قدّم الفريق الهاكا قبل المباراة." },
        { en: "Pākehā", say: "Parkeh-hah", sayEx: "Many Parkeh-hah are learning te reo.", ar: "نيوزيلندي من أصل أوروبي", ex: "Many Pākehā are learning te reo.", exAr: "كثير من الباكيها يتعلمون اللغة الماورية.", tip: "تُنطق «باكيها». te reo = اللغة الماورية." },
        { en: "Aroha", ar: "محبّة / تعاطف", ex: "Show some aroha to others.", exAr: "أظهر بعض المحبّة للآخرين." },
        { en: "Tēnā koe", say: "Tenna kweh", sayEx: "Tenna kweh, Mr Smith.", ar: "تحية رسمية (لشخص واحد)", ex: "Tēnā koe, Mr Smith.", exAr: "تحياتي، سيد سميث.", tip: "تُنطق «تينا كوي». لشخصين: Tēnā kōrua، ولجماعة: Tēnā koutou." },
        { en: "Ka kite anō", say: "Kah kitteh ah-nor", sayEx: "Kah kitteh ah-nor, see you next week.", ar: "إلى اللقاء", ex: "Ka kite anō, see you next week.", exAr: "إلى اللقاء، نلتقي الأسبوع القادم." }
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
    }
  ]
};
