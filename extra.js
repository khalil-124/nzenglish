// حوارات (واحد لكل وحدة) + مختبر اللهجة
// السطر الذي فيه wrong هو دورك: تختار الردّ الصحيح. v: الصوت (f امرأة Molly | m رجل Mitchell)
const DIALOGS = [
  { title: "جار جديد", lines: [
    { v: "m", en: "Hey, how's it going?", ar: "مرحباً، كيف الحال؟" },
    { v: "f", en: "Good, thanks. How about you?", ar: "بخير، شكراً. وأنت؟", wrong: ["I'm going to the shop.", "Yes, it is going."] },
    { v: "m", en: "Yeah, not bad. Are you new here?", ar: "لا بأس. هل أنت جديدة هنا؟" },
    { v: "f", en: "Yeah, I just moved in last week.", ar: "نعم، انتقلت الأسبوع الماضي.", wrong: ["No worries, see you later.", "It's new, but it's expensive."] },
    { v: "m", en: "Sweet as. Give us a yell if you need anything.", ar: "ممتاز. نادِني إذا احتجتِ أي شيء." },
    { v: "f", en: "Cheers, that's really kind.", ar: "شكراً، هذا لطف منك.", wrong: ["Sorry, I can't yell.", "Nice to meet you too, goodbye."] }
  ], tip: "Give us a yell = نادِني أو كلّمني. كلمة us هنا تعني «أنا»." },
  { title: "في المقهى", lines: [
    { v: "m", en: "Hi there, what can I get you?", ar: "أهلاً، ماذا أحضر لكِ؟" },
    { v: "f", en: "Can I get a flat white, please?", ar: "ممكن فلات وايت من فضلك؟", wrong: ["I get it, thanks.", "You can get me later."] },
    { v: "m", en: "Sure. Is that to have here or takeaway?", ar: "أكيد. هنا أم سفري؟" },
    { v: "f", en: "Takeaway, thanks.", ar: "سفري، شكراً.", wrong: ["Yes, please.", "I have it at home."] },
    { v: "m", en: "Would you like anything to eat?", ar: "هل تريدين شيئاً للأكل؟" },
    { v: "f", en: "No thanks, just the coffee.", ar: "لا شكراً، القهوة فقط.", wrong: ["I like to eat every day.", "Yes, it is a coffee."] }
  ], tip: "لسؤال here or takeaway لا تجب بـ yes، بل اختر واحدة." },
  { title: "في السوبرماركت", lines: [
    { v: "m", en: "Hi, did you find everything okay?", ar: "مرحباً، هل وجدتِ كل ما تريدين؟" },
    { v: "f", en: "Actually, where can I find the rice?", ar: "في الحقيقة، أين أجد الأرز؟", wrong: ["I'm okay, how are you?", "The rice is very nice."] },
    { v: "m", en: "It's in aisle six, next to the pasta.", ar: "في الممر السادس، بجانب المعكرونة." },
    { v: "f", en: "Great. Are the apples still on special?", ar: "رائع. هل ما زال على التفاح عرض؟", wrong: ["Great. Are the apples a special?", "Great. I am on special."] },
    { v: "m", en: "Yep, until Sunday. Do you need a bag?", ar: "نعم، حتى الأحد. هل تحتاجين كيساً؟" },
    { v: "f", en: "No thanks, I've got my own.", ar: "لا شكراً، معي كيسي.", wrong: ["No thanks, I'm my own.", "Yes, I got a bargain."] }
  ], tip: "I've got my own = عندي واحد خاص بي." },
  { title: "في الحافلة", lines: [
    { v: "f", en: "Excuse me, does this bus go to the hospital?", ar: "لو سمحت، هل تذهب هذه الحافلة إلى المستشفى؟", wrong: ["Excuse me, is this bus a hospital?", "Sorry, where is my bus ticket from?"] },
    { v: "m", en: "Yeah, it does. It's about ten minutes away.", ar: "نعم. تبعد حوالي عشر دقائق." },
    { v: "f", en: "Great. Could you let me know when we get there?", ar: "رائع. هل يمكنك أن تخبرني عندما نصل؟", wrong: ["Great. I know you get there.", "Great. Do you know me?"] },
    { v: "m", en: "No worries, I'll give you a yell.", ar: "ولا يهمّك، سأناديكِ." },
    { v: "f", en: "Thanks heaps. I'll sit near the front.", ar: "شكراً جزيلاً. سأجلس قرب المقدمة.", wrong: ["Please don't yell at me.", "Thanks, I am the driver."] }
  ], tip: "عند النزول، من المعتاد أن تقول للسائق: Thank you, driver!" },
  { title: "خطة نهاية الأسبوع", lines: [
    { v: "m", en: "What are you up to this weekend?", ar: "ماذا ستفعلين نهاية هذا الأسبوع؟" },
    { v: "f", en: "Not much. Any ideas?", ar: "لا شيء مهم. عندك اقتراح؟", wrong: ["I'm up here.", "It was two days."] },
    { v: "m", en: "We're heading to the beach. Are you keen to come?", ar: "نحن ذاهبون للبحر. هل تحبين أن تأتي؟" },
    { v: "f", en: "Yeah, I'm keen. What should I bring?", ar: "نعم، أحب ذلك. ماذا أحضر؟", wrong: ["No, I'm not Keen, I'm Sara.", "Yeah, I came yesterday."] },
    { v: "m", en: "Just your togs, some sunscreen, and a plate.", ar: "ملابس السباحة وواقي الشمس وطبق طعام فقط." },
    { v: "f", en: "Easy. I'll make a salad.", ar: "سهل. سأعمل سلطة.", wrong: ["Easy. I'll bring an empty plate.", "Easy. I'll buy a jacket."] }
  ], tip: "keen = متحمّس/موافق. و a plate هنا تعني طبق طعام للمشاركة." },
  { title: "زيارة ماراي", lines: [
    { v: "m", say: "Key-aw-rah, welcome. Come on in.", en: "Kia ora, welcome. Come on in.", ar: "أهلاً وسهلاً. تفضّلي بالدخول." },
    { v: "f", say: "Key-aw-rah, thanks for having me.", en: "Kia ora, thanks for having me.", ar: "أهلاً، شكراً على الاستضافة.", wrong: ["Kia ora, I don't have you.", "Goodbye, see you next week."] },
    { v: "m", en: "You can leave your shoes at the door.", ar: "يمكنكِ ترك حذائك عند الباب." },
    { v: "f", en: "Of course. Where should I put this food?", ar: "طبعاً. أين أضع هذا الطعام؟", wrong: ["Of course. I'll wear them inside.", "No thanks, I've already left."] },
    { v: "m", en: "In the kitchen, thanks. Lunch is nearly ready.", ar: "في المطبخ، شكراً. الغداء جاهز تقريباً." },
    { v: "f", en: "Lovely. Can I help with anything?", ar: "جميل. هل أساعد بشيء؟", wrong: ["Lovely. I am the kitchen.", "No, lunch was yesterday."] }
  ], tip: "تُخلع الأحذية قبل دخول بيت اللقاء (wharenui) في الماراي." },
  { title: "معاينة غرفة", lines: [
    { v: "f", en: "Hi, I'm here to see the room.", ar: "مرحباً، جئت لرؤية الغرفة.", wrong: ["Hi, I see you are a room.", "Hi, I have a room for sale."] },
    { v: "m", en: "Come in. It's just down the hall.", ar: "تفضّلي. هي في آخر الممر." },
    { v: "f", en: "How much is the rent, and is power included?", ar: "كم الإيجار، وهل الكهرباء مشمولة؟", wrong: ["How many rents, and are you powerful?", "How old is the rent?"] },
    { v: "m", en: "Power is extra, and the bond is two weeks' rent.", ar: "الكهرباء إضافية، والتأمين إيجار أسبوعين." },
    { v: "f", en: "Okay. When is it available?", ar: "حسناً. متى تكون متاحة؟", wrong: ["Okay. Why is it Monday?", "Okay. Who is available?"] },
    { v: "m", en: "From next Monday. Are you interested?", ar: "من الاثنين القادم. هل أنتِ مهتمة؟" },
    { v: "f", en: "Yes, I am. Can I let you know tonight?", ar: "نعم. هل أخبرك الليلة؟", wrong: ["Yes, I'm interesting.", "No, it is a room."] }
  ], tip: "في نيوزيلندا power تعني الكهرباء. و interested (مهتم) غير interesting (مثير للاهتمام)." },
  { title: "حجز موعد عند الطبيب", lines: [
    { v: "m", en: "Good morning, medical centre. How can I help?", ar: "صباح الخير، المركز الطبي. كيف أساعدك؟" },
    { v: "f", en: "Hi, I'd like to make an appointment, please.", ar: "مرحباً، أريد حجز موعد من فضلك.", wrong: ["Hi, I like appointments.", "Hi, you can help me yesterday."] },
    { v: "m", en: "Sure. What's it about?", ar: "أكيد. ما الموضوع؟" },
    { v: "f", en: "I've had a bad headache for three days.", ar: "عندي صداع شديد منذ ثلاثة أيام.", wrong: ["I have three heads.", "It's about ten o'clock."] },
    { v: "m", en: "Okay. Are you enrolled with us?", ar: "حسناً. هل أنتِ مسجّلة عندنا؟" },
    { v: "f", en: "Not yet. How do I enrol?", ar: "ليس بعد. كيف أسجّل؟", wrong: ["Yes, I'm with the headache.", "No, I don't like rolls."] }
  ], tip: "enrol عند عيادة GP يعني التسجيل الدائم فيها." },
  { title: "فتح حساب بنكي", lines: [
    { v: "f", en: "Hi, I'd like to open a bank account.", ar: "مرحباً، أريد فتح حساب بنكي.", wrong: ["Hi, I'd like to open the bank.", "Hi, can you count my bank?"] },
    { v: "m", en: "Sure. Have you got ID and proof of address?", ar: "أكيد. هل معكِ هوية وإثبات عنوان؟" },
    { v: "f", en: "Yes, my passport and a letter with my address.", ar: "نعم، جواز سفري ورسالة عليها عنواني.", wrong: ["Yes, I live in an address.", "No, I've got a headache."] },
    { v: "m", en: "Perfect. Do you have an IRD number?", ar: "ممتاز. هل عندكِ رقم ضريبي؟" },
    { v: "f", en: "Not yet. Can I give it to you later?", ar: "ليس بعد. هل أعطيك إياه لاحقاً؟", wrong: ["Not yet. Can you give me later?", "Yes, my number is on the bus."] },
    { v: "m", en: "Yeah, that's fine.", ar: "نعم، لا مشكلة." }
  ], tip: "الوثائق المطلوبة تختلف من بنك لآخر، فاسأل البنك قبل الذهاب." },
  { title: "استراحة في العمل", lines: [
    { v: "m", en: "Hey, are you coming to smoko?", ar: "هل ستأتين للاستراحة؟" },
    { v: "f", en: "Yeah, give me two minutes.", ar: "نعم، أعطني دقيقتين.", wrong: ["No thanks, I don't smoke.", "Yeah, I came to New Zealand."] },
    { v: "m", en: "So, how was your weekend?", ar: "كيف كانت عطلتك؟" },
    { v: "f", en: "Really good. We went to the beach.", ar: "جميلة جداً. ذهبنا إلى البحر.", wrong: ["It is on Saturday.", "Yes, I was weak."] },
    { v: "m", en: "Nice one. Can you help me shift some boxes this arvo?", ar: "رائع. هل تساعدينني في نقل صناديق بعد الظهر؟" },
    { v: "f", en: "Yeah, sweet as. What time?", ar: "نعم، تمام. أي ساعة؟", wrong: ["Yeah, my shift is a box.", "Yeah, it was sweet food."] }
  ], tip: "smoko تعني استراحة حتى لو لا أحد يدخّن. و shift كفعل = ينقل." },
  { title: "رخصة القيادة", lines: [
    { v: "m", en: "Hi there, how can I help?", ar: "أهلاً، كيف أساعدك؟" },
    { v: "f", en: "Hi, I'd like to get my driver licence, please.", ar: "مرحباً، أريد الحصول على رخصة القيادة من فضلك.", wrong: ["Hi, I'd like a drive of licence.", "Hi, I'm licensing the driver, please."] },
    { v: "m", en: "Do you have a licence from another country?", ar: "هل عندك رخصة من بلد آخر؟" },
    { v: "f", en: "Yes, I do. Can I use it here?", ar: "نعم. هل أستطيع استخدامها هنا؟", wrong: ["Yes, I am. Where is it here?", "No, I do. Can I use it there?"] },
    { v: "m", en: "It depends on the country. Check the website first, then book a time.", ar: "يعتمد على البلد. راجع الموقع أولاً ثم احجز موعداً." },
    { v: "f", en: "Okay, thanks. Where do I book?", ar: "حسناً، شكراً. أين أحجز؟", wrong: ["Okay, thanks. Why do I book?", "Okay, thanks. I booked it yesterday tomorrow."] },
    { v: "m", en: "You can book online, or ring us.", ar: "يمكنك الحجز عبر الإنترنت أو الاتصال بنا." }
  ], tip: "licence (اسم) و license (فعل). وقبل أي موعد راجع الموقع الرسمي لمعرفة المستندات المطلوبة." },
  { title: "تفتيش البيت", lines: [
    { v: "m", en: "Hi, it's Mark, your landlord. I'd like to do an inspection next Tuesday.", ar: "مرحباً، معك مارك، صاحب البيت. أودّ إجراء تفتيش يوم الثلاثاء القادم." },
    { v: "f", en: "Sure. What time suits you?", ar: "أكيد. أي ساعة تناسبك؟", wrong: ["Sure. What time is you?", "Sure. I suit you at Tuesday."] },
    { v: "m", en: "About ten in the morning. Is that okay?", ar: "حوالي العاشرة صباحاً. هل هذا مناسب؟" },
    { v: "f", en: "That's fine. By the way, there's mould in the bathroom.", ar: "لا بأس. بالمناسبة، في عفن في الحمّام.", wrong: ["That's fine. By the way, the mould is a bathroom.", "That's fine. I'm moulding in the bathroom."] },
    { v: "m", en: "Oh, thanks for telling me. I'll send someone to have a look.", ar: "شكراً لأنك أخبرتني. سأرسل أحداً ليلقي نظرة." },
    { v: "f", en: "Great. Could you also check the heat pump? It's not working.", ar: "ممتاز. هل يمكنك أيضاً فحص مكيّف التدفئة؟ لا يعمل.", wrong: ["Great. Could you also pump the heat? It's not walking.", "Great. Could you also check me? The heat is working."] },
    { v: "m", en: "No worries, I'll sort it out.", ar: "ولا يهمّك، سأتدبّر الأمر." }
  ], tip: "أخبر المؤجّر بالمشاكل كتابةً (رسالة أو إيميل)، فهذا يحفظ حقّك. و sort it out = أحلّها." },
  { title: "أول يوم عمل", lines: [
    { v: "m", en: "Welcome aboard! Here's your employment agreement. Take your time to read it.", ar: "أهلاً بك معنا! هذا عقد عملك. خذ وقتك في قراءته." },
    { v: "f", en: "Thanks. Can I take it home and sign it tomorrow?", ar: "شكراً. هل أستطيع أخذه للبيت وتوقيعه غداً؟", wrong: ["Thanks. Can I take the agreement and home tomorrow?", "Thanks. I'll sign it yesterday."] },
    { v: "m", en: "Of course. Have you got your IRD number and bank account details?", ar: "طبعاً. هل معك رقمك الضريبي وبيانات حسابك البنكي؟" },
    { v: "f", en: "Yes, I'll send them to you today.", ar: "نعم، سأرسلها لك اليوم.", wrong: ["Yes, I'll sent them for you.", "Yes, they are today to you."] },
    { v: "m", en: "Perfect. Your shift starts at eight, with smoko at ten.", ar: "ممتاز. وردّيتك تبدأ في الثامنة، والاستراحة في العاشرة." },
    { v: "f", en: "Great. Who do I ask if I have questions?", ar: "رائع. من أسأل إذا كان عندي أسئلة؟", wrong: ["Great. Who I am asking questions?", "Great. What smoko is my question?"] },
    { v: "m", en: "Just ask me or Ben. No worries at all.", ar: "اسألني أو اسأل بن. لا مشكلة أبداً." }
  ], tip: "من الطبيعي أن تطلب وقتاً لقراءة العقد قبل توقيعه." },
  { title: "عند الطبيب", lines: [
    { v: "m", en: "Hi, take a seat. What's brought you in today?", ar: "مرحباً، تفضّل بالجلوس. ما الذي جاء بك اليوم؟" },
    { v: "f", en: "I've had a sore throat and a fever for two days.", ar: "عندي التهاب حلق وحرارة منذ يومين.", wrong: ["I am a sore throat and a fever for two days.", "I've a throat of sore and fevers two days."] },
    { v: "m", en: "Okay. Are you allergic to any medication?", ar: "حسناً. هل عندك حساسية من أي دواء؟" },
    { v: "f", en: "No, not that I know of.", ar: "لا، على حدّ علمي لا.", wrong: ["No, not I know of that.", "Yes, I'm allergic to the doctor."] },
    { v: "m", en: "Let's do a quick check. I'll also write you a prescription.", ar: "لنقم بفحص سريع. وسأكتب لك وصفة طبية أيضاً." },
    { v: "f", en: "Thanks. Should I book a follow-up appointment?", ar: "شكراً. هل أحجز موعد متابعة؟", wrong: ["Thanks. Should I write a follow-up prescription?", "Thanks. Should I follow up the doctor?"] },
    { v: "m", en: "Only if you're not better in a few days.", ar: "فقط إذا لم تتحسّن خلال بضعة أيام." }
  ], tip: "not that I know of = على حدّ علمي لا (أي لا أظن ذلك)." },
  { title: "تسجيل ابن في المدرسة", lines: [
    { v: "m", en: "Good morning, school office. How can I help?", ar: "صباح الخير، مكتب المدرسة. كيف أساعدك؟" },
    { v: "f", en: "Hi, I'd like to enrol my son at your school.", ar: "مرحباً، أودّ تسجيل ابني في مدرستكم.", wrong: ["Hi, I want enrol son for school your.", "Hi, I'd like to roll my son at your school."] },
    { v: "m", en: "Sure. Do you live inside our school zone?", ar: "أكيد. هل تسكنون داخل نطاق مدرستنا؟" },
    { v: "f", en: "Yes, we live on Park Road.", ar: "نعم، نسكن في طريق بارك.", wrong: ["Yes, we are live on Park Road.", "Yes, Park Road lives us."] },
    { v: "m", en: "That's fine. Please bring proof of address and his birth certificate.", ar: "لا بأس. أحضر إثبات عنوان وشهادة ميلاده من فضلك." },
    { v: "f", en: "No problem. When can he start?", ar: "لا مشكلة. متى يستطيع أن يبدأ؟", wrong: ["No problem. When start he can?", "No problem. When is he starting yesterday?"] },
    { v: "m", en: "He can start at the beginning of next term.", ar: "يمكنه أن يبدأ مع بداية الفصل القادم." },
    { v: "f", en: "Lovely. Does he need a uniform?", ar: "جميل. هل يحتاج إلى زيّ مدرسي؟", wrong: ["Lovely. Does he uniform need?", "Lovely. Is the uniform needing him?"] },
    { v: "m", en: "Yes, there's a list on our website.", ar: "نعم، في قائمة على موقعنا." }
  ], tip: "enrol = تسجيل رسمي. وبعض المدارس تقبل الطلاب بحسب نطاق السكن (school zone)." },
  { title: "يوم جمع النفايات", lines: [
    { v: "m", en: "Morning! Just letting you know it's rubbish day tomorrow.", ar: "صباح الخير! فقط أخبرك أن غداً يوم جمع النفايات." },
    { v: "f", en: "Oh, thanks. Which bin goes out this week?", ar: "شكراً. أي حاوية تُخرَج هذا الأسبوع؟", wrong: ["Oh, thanks. Which bin is going to me this week?", "Oh, thanks. What rubbish are you this week?"] },
    { v: "m", en: "The recycling bin this week. The general rubbish goes out next week.", ar: "حاوية إعادة التدوير هذا الأسبوع. والنفايات العادية في الأسبوع القادم." },
    { v: "f", en: "Got it. And where do I leave it?", ar: "فهمت. وأين أتركها؟", wrong: ["Got it. And where do I left it?", "Got it. And when does it leave me?"] },
    { v: "m", en: "At the kerbside, the night before.", ar: "على حافة الرصيف، في الليلة السابقة." },
    { v: "f", en: "Perfect. One more thing. Do you know a good plumber?", ar: "ممتاز. شيء آخر. هل تعرف سبّاكاً جيداً؟", wrong: ["Perfect. One more thing. Do you know a plumber good number?", "Perfect. One more thing. Do you plumb me a good?"] },
    { v: "m", en: "Yeah, I'll text you his number.", ar: "نعم، سأرسل لك رقمه برسالة." }
  ], tip: "النظام يختلف من بلدية لأخرى (أيام الجمع وألوان الحاويات)، فراجع موقع بلديتك." },
  { title: "بعد الهزّة الأرضية", lines: [
    { v: "m", en: "Wow, did you feel that earthquake?", ar: "واو، هل شعرتِ بهذا الزلزال؟" },
    { v: "f", en: "Yes! I did drop, cover and hold, like they say.", ar: "نعم! عملتُ انبطاح واحتماء وتشبّث كما يقولون.", wrong: ["Yes! I drop, cover and held like they says.", "Yes! The earthquake felt me."] },
    { v: "m", en: "Good on you. Are you okay? Is anyone hurt?", ar: "أحسنتِ. هل أنتِ بخير؟ هل أُصيب أحد؟" },
    { v: "f", en: "We're all okay, just a bit shaken.", ar: "نحن جميعاً بخير، فقط مرتجفون قليلاً.", wrong: ["We are all ok, just a bit shake.", "We're all hurt, but we are okay."] },
    { v: "m", en: "Be careful. There might be aftershocks.", ar: "انتبهي. قد تحصل هزّات ارتدادية." },
    { v: "f", en: "Should we evacuate the building?", ar: "هل نُخلي المبنى؟", wrong: ["Should we evacuating the building?", "Should we evaporate the building?"] },
    { v: "m", en: "Only if you smell gas or see damage. Otherwise stay put and check Civil Defence.", ar: "فقط إذا شممتِ غازاً أو رأيتِ ضرراً. وإلا ابقي مكانك وتابعي الدفاع المدني." },
    { v: "f", en: "Okay. I'll grab our emergency kit just in case.", ar: "حسناً. سآخذ حقيبة الطوارئ تحسّباً.", wrong: ["Okay. I'll grab our kit emergence in case.", "Okay. I'll kit our emergency grab."] }
  ], tip: "stay put = ابقَ في مكانك. وفي الإرشاد الرسمي تُتّبع خطوات Drop, Cover, Hold أثناء الهزّة." },
  { title: "ماتاريكي", lines: [
    { v: "m", say: "Are you doing anything for Mattah-ree-kee this year?", en: "Are you doing anything for Matariki this year?", ar: "هل ستفعلين شيئاً بمناسبة ماتاريكي هذه السنة؟" },
    { v: "f", en: "Not yet. What do people usually do?", ar: "ليس بعد. ماذا يفعل الناس عادةً؟", wrong: ["Not yet. What does people usually doing?", "Not yet. Why people do usually?"] },
    { v: "m", say: "Some go to a hangi, or watch the stars at dawn.", en: "Some go to a hāngī, or watch the stars at dawn.", ar: "بعضهم يذهب إلى هانغي أو يراقب النجوم عند الفجر." },
    { v: "f", en: "That sounds lovely. Is it a public holiday?", ar: "يبدو جميلاً. هل هو عطلة رسمية؟", wrong: ["That sounds lovely. Is it public of holiday?", "That sounds lovely. It is a lovely holiday of public."] },
    { v: "m", en: "Yep, it's a day off, but the date changes each year.", ar: "نعم، هو يوم عطلة، لكن تاريخه يتغيّر كل سنة." },
    { v: "f", en: "Good to know. Should I bring something to eat?", ar: "جيد أن أعرف. هل أحضر شيئاً للأكل؟", wrong: ["Good to know. Should I bring a empty plate?", "Good to know. Should I eat something to bring?"] },
    { v: "m", en: "Always. Bring a plate and a friend.", ar: "دائماً. أحضري طبقاً وصديقاً." }
  ], tip: "a day off = يوم عطلة. وتاريخ ماتاريكي تعلنه الحكومة مسبقاً كل سنة." },
  { title: "حفلة تعارف", lines: [
    { v: "m", en: "Hi, I don't think we've met. I'm Tom.", ar: "مرحباً، أظن أننا لم نتعارف. أنا توم." },
    { v: "f", en: "Hi Tom, nice to meet you. I'm Emma.", ar: "أهلاً توم، تشرّفت بمعرفتك. أنا إيما.", wrong: ["Hi Tom, nice to meeting you. I am Emma name.", "Hi Tom, good to see you again. I'm Emma."] },
    { v: "m", en: "Where are you from originally?", ar: "من أين أنتِ في الأصل؟" },
    { v: "f", en: "I'm from Amman. How about you?", ar: "أنا من عمّان. وأنت؟", wrong: ["I'm from Amman. What about you from?", "I'm Amman. How from you?"] },
    { v: "m", en: "Born and bred in Dunedin. How long have you been here?", ar: "وُلدت ونشأت في دنيدن. منذ متى وأنتِ هنا؟" },
    { v: "f", en: "About three months. I'm still getting used to it.", ar: "حوالي ثلاثة أشهر. ما زلت أتعوّد.", wrong: ["About three months ago. I'm still use to it.", "About three months. I'm still used to get it."] },
    { v: "m", en: "Fair enough. Let's catch up for a coffee sometime.", ar: "معك حق. لنلتقِ على قهوة في وقت ما." },
    { v: "f", en: "I'd love that. It's my shout.", ar: "يسعدني ذلك. الحساب عليّ.", wrong: ["I'd love that. It's my shouting.", "I'd love that. It's my cry."] }
  ], tip: "Born and bred = وُلد ونشأ في المكان. و getting used to = أعتاد على." },
  { title: "رسائل سريعة", lines: [
    { v: "m", en: "Hey, are you still coming tonight?", ar: "هاي، هل ما زلتِ آتية الليلة؟" },
    { v: "f", en: "Yeah, sorry, I'm running late. I'm on my way.", ar: "نعم، آسفة، سأتأخر. أنا في الطريق.", wrong: ["Yeah, sorry, I'm running slow. I'm in my road.", "Yeah, sorry, I'm late running. I'm on way my."] },
    { v: "m", en: "No worries. Could you pick up some drinks on the way?", ar: "لا مشكلة. هل تستطيعين شراء مشروبات في الطريق؟" },
    { v: "f", en: "Sure. Let me know what you'd like.", ar: "أكيد. أخبرني ماذا تريد.", wrong: ["Sure. Let know me what you like.", "Sure. Know me what you let."] },
    { v: "m", en: "Just a couple of sodas. Thanks heaps!", ar: "فقط علبتي مشروب غازي. شكراً جزيلاً!" },
    { v: "f", en: "No problem. See you in ten minutes.", ar: "لا مشكلة. أراك بعد عشر دقائق.", wrong: ["No problem. See you in ten minute.", "No problem. See you since ten minutes."] },
    { v: "m", en: "Sweet as. See you soon.", ar: "تمام. أراك قريباً." }
  ], tip: "No worries وThanks heaps وSweet as: عبارات كيوي تعلّمتها وتتكرر هنا." },
  { title: "استراحة صباحية", lines: [
    { v: "m", en: "Rough morning, eh? Fancy a quick cuppa?", ar: "صباح متعب، صح؟ تحب كوب شاي سريع؟" },
    { v: "f", en: "Yes please! I didn't even have time for brekkie.", ar: "نعم من فضلك! لم أجد وقتاً حتى للفطور.", wrong: ["Yes, I'm a cuppa.", "No, brekkie is a car."] },
    { v: "m", en: "I'll stop at the servo on the way back for some bikkies.", ar: "سأتوقف عند محطة الوقود وأنا راجع لأشتري بسكويت." },
    { v: "f", en: "Legend! Don't forget your sunnies, it's bright out.", ar: "ما قصّرت! لا تنسَ نظارتك الشمسية، الجو مشمس.", wrong: ["No thanks, I hate sunnies.", "Yes, servo is closed yesterday."] },
    { v: "m", en: "Good call. Want a bag of chippies for lunch too?", ar: "فكرة جيدة. تريدين كيس رقائق بطاطا للغداء أيضاً؟" },
    { v: "f", en: "Sweet as, and close the window so the mozzies don't get in!", ar: "تمام، وأغلق النافذة كي لا يدخل البعوض!", wrong: ["No, mozzies are biscuits.", "Yes, I drove a mozzie."] }
  ], tip: "الكلمات المنتهية بـ -ie أو -o شائعة جداً لتلطيف الكلام اليومي." },
  { title: "الطقس والصيد على الرصيف", lines: [
    { v: "m", en: "Morning! Any luck off the wharf today?", ar: "صباح الخير! هل هناك أي حظ بالصيد من الرصيف اليوم؟" },
    { v: "f", en: "Pretty quiet so far, though the swell is nice and small.", ar: "هادئ جداً حتى الآن، لكن الأمواج صغيرة وجميلة.", wrong: ["Yes, the wharf is biting.", "No, I wore gumboots to bed."] },
    { v: "m", en: "What time is high tide? Maybe they'll start biting soon.", ar: "متى المدّ العالي؟ ربما يبدأ السمك بتناول الطُّعم قريباً." },
    { v: "f", en: "Around eleven. I got two small fish, but no keepers yet.", ar: "حوالي الحادية عشرة. اصطدت سمكتين صغيرتين، لكن لا شيء بالحجم القانوني بعد.", wrong: ["High tide is a cold southerly.", "The keepers are spitting outside."] },
    { v: "m", en: "Watch out, a cold southerly is rolling in. Better grab your gumboots.", ar: "انتبهي، رياح جنوبية باردة قادمة. خذي حذاء المطر." },
    { v: "f", en: "Good idea, it's already spitting before it starts bucketing down.", ar: "فكرة جيدة، بدأت ترشّ رذاذاً قبل أن تمطر بغزارة.", wrong: ["Yes, it's a mint beach tomorrow.", "No, the swell is bucketing."] }
  ], tip: "في نيوزيلندا، الرياح الجنوبية (southerly) باردة لأنك في نصف الكرة الجنوبي!" },
  { title: "العشاء في مطعم كيوي", lines: [
    { v: "m", en: "Are you guys ready to order your entrées and mains?", ar: "هل أنتم مستعدون لطلب المقبّلات والأطباق الرئيسية؟" },
    { v: "f", en: "Yes, we'll share a roasted courgette and capsicum entrée first.", ar: "نعم، سنتشارك مقبّلات كوسا وفلفل رومي مشوي أولاً.", wrong: ["Yes, entrées are dessert.", "No, we only want lollies for mains."] },
    { v: "m", en: "Great choice. And for mains?", ar: "اختيار رائع. وللأطباق الرئيسية؟" },
    { v: "f", en: "Fish with fresh coriander, please. We'll go halves on the bill.", ar: "سمك مع كزبرة طازجة من فضلك. وسنقسم الفاتورة بالنصف.", wrong: ["I'll take a doggy bag before eating.", "Half of the fish is coriander."] },
    { v: "m", en: "Sure thing. Let me know if you need a doggy bag later.", ar: "بالتأكيد. أخبريني إذا احتجتِ علبة لبقايا الطعام لاحقاً." },
    { v: "f", en: "Cheers! Oh, and what's for tea tomorrow? A sausage sizzle?", ar: "شكراً! وبالمناسبة، ماذا على العشاء غداً؟ شواء نقانق؟", wrong: ["Cheers, I'll drink a sausage.", "Tea means lunch in New Zealand."] }
  ], tip: "في نيوزيلندا: entrée = مقبّلات، و mains = الطبق الرئيسي، و tea = العشاء!" },
  { title: "أعمال البيت ونشر الغسيل", lines: [
    { v: "m", en: "Are you hanging the washing on the washing line?", ar: "هل تنشرين الغسيل على حبل الغسيل؟" },
    { v: "f", en: "Yeah, just pass me a couple of pegs, please.", ar: "نعم، فقط ناولني ملقطين من فضلك.", wrong: ["Yeah, pass me a spanner for the socks.", "No, I'm wearing the pegs."] },
    { v: "m", en: "Here you go. It's warm enough for a singlet today.", ar: "تفضّلي. الجو دافئ بما يكفي لقميص بدون أكمام اليوم." },
    { v: "f", en: "True, though I'll keep my jersey and trackies handy for tonight.", ar: "صحيح، لكني سأُبقي كنزتي وبنطلون الرياضة قريبين لليل.", wrong: ["I'll hose down my jersey.", "The lounge is wearing trackies."] },
    { v: "m", en: "I'll grab a torch and a spanner to fix the gate during our reno.", ar: "سآخذ كشافاً ومفتاح ربط لإصلاح البوابة ضمن أعمال التجديد." },
    { v: "f", en: "Sweet! Then I'll relax in the lounge once I hose down the patio.", ar: "رائع! بعدها سأرتاح في الصالة بعد أن أغسل الفناء بالخرطوم.", wrong: ["No, the torch is in the washing line.", "Yes, I'm sleeping in the spanner."] }
  ], tip: "Jersey = كنزة، Singlet = فانيلة بدون أكمام، Trackies = بنطلون رياضة." },
  { title: "يوم مزدحم في العمل", lines: [
    { v: "m", en: "We've been flat tack all day! Did you get that problem sorted?", ar: "كنا مشغولين جداً طوال اليوم! هل حللتِ تلك المشكلة؟" },
    { v: "f", en: "Almost. Give me five minutes and I'll suss it out.", ar: "تقريباً. أعطني خمس دقائق وسأجد الحل.", wrong: ["No, I pulled a sickie today.", "Yes, I'm zonked on the machine."] },
    { v: "m", en: "Cheers. Sing out if you need a hand with the hard yards.", ar: "شكراً. نادِني إذا احتجتِ مساعدة في الشغل الصعب." },
    { v: "f", en: "Will do! I'm totally knackered after being flat out all week.", ar: "حاضر! أنا منهكة تماماً بعد أن كنت مضغوطة طوال الأسبوع.", wrong: ["I'm knackered means I'm super excited.", "Sing out means sing a song."] },
    { v: "m", en: "Fair enough. At least we'll have a crack at finishing early tomorrow.", ar: "معك حق. على الأقل سنحاول الإنهاء مبكراً غداً." },
    { v: "f", en: "Hard out! Then I'm going home because I'm zonked.", ar: "بالتأكيد! بعدها سأذهب للبيت لأني طافية من التعب.", wrong: ["No, I'll pull a sickie tonight.", "Yes, I am sorted at eight."] }
  ], tip: "Sing out = نادِني إن احتجت مساعدة، و Suss it out = اكتشف الحل." },
  { title: "خبر مفاجئ", lines: [
    { v: "m", en: "What a stunner of a day! Ready for the trip?", ar: "يا له من يوم رائع! جاهزة للرحلة؟" },
    { v: "f", en: "I'm gutted — it just got cancelled!", ar: "أنا محبطة جداً — أُلغيت للتو!", wrong: ["I'm rapt it got cancelled!", "Yes, I'm gutted means I'm happy."] },
    { v: "m", en: "Far out! Oh bugger, that's stink!", ar: "مو معقول! يا للأسف، شيء مخيّب فعلاً!" },
    { v: "f", en: "I reckon we can still have a good weekend though, eh?", ar: "لكني أظن أننا ما زلنا نستطيع قضاء عطلة جميلة، صح؟", wrong: ["Eh means I'm angry.", "I reckon means I forgot."] },
    { v: "m", en: "Hard out! You'll crack up when you see my backup plan.", ar: "بالتأكيد! ستنفجرين ضحكاً عندما ترين خطتي البديلة." },
    { v: "f", en: "Sweet! Now I'm rapt again.", ar: "رائع! الآن عدتُ سعيدة ومبهورة من جديد.", wrong: ["Now I'm stink again.", "Bugger! I hate fun plans."] }
  ], tip: "Gutted = محبط جداً (عكس Stoked و Rapt)." },
  { title: "زميل جديد ومتفائل", lines: [
    { v: "m", en: "How's the new guy at work?", ar: "كيف الموظف الجديد في العمل؟" },
    { v: "f", en: "He's a real good sort, and a total hard case too!", ar: "هو شخص طيّب جداً، ومرح وخفيف الظل أيضاً!", wrong: ["He's a dodgy sandwich.", "He packed a sad on the wall."] },
    { v: "m", en: "Awesome! Did he help chuck the boxes in the back?", ar: "رائع! هل ساعدك في وضع الصناديق في الخلف؟" },
    { v: "f", en: "Yeah, total legend! Even though the car park was chocka.", ar: "نعم، بطل حقيقي! رغم أن الموقف كان مزدحماً عن آخره.", wrong: ["No, chocka means completely empty.", "He gave me a hard case."] },
    { v: "m", en: "That old door hinge looked a bit dodgy though.", ar: "لكن مفصّل الباب القديم بدا غير مضمون قليلاً." },
    { v: "f", en: "Don't pack a sad — give it heaps and she'll be right, or she'll be apples!", ar: "لا تزعل — ابذل جهدك وكل شيء سيمشي تماماً!", wrong: ["Yes, apples are on the door.", "Pack a sad means celebrate."] }
  ], tip: "Good sort = شخص طيّب، Legend = ما قصّرت، She'll be right/apples = الأمور تمام!" },
  { title: "إرجاع وتبديل في المتجر", lines: [
    { v: "m", en: "Kia ora! Have you still got your docket?", ar: "أهلاً! هل ما زال معك الإيصال؟" },
    { v: "f", en: "Yep! Could I swap this jacket for a medium?", ar: "نعم! هل يمكنني تبديل هذه السترة بمقاس وسط؟", wrong: ["No, I put the docket on layby.", "Could I courier the jacket to the floor?"] },
    { v: "m", en: "Because it was on clearance, we can only offer store credit.", ar: "لأنها كانت على التصفية، يمكننا فقط تقديم رصيد داخل المتجر." },
    { v: "f", en: "All good. Oh, do you take PayWave or layby on new items?", ar: "لا مشكلة. وهل تقبلون الدفع باللمس أو التقسيط على القطع الجديدة؟", wrong: ["What a rip-off, I'll buy two more.", "Store credit means cash in coins."] },
    { v: "m", en: "Both! And we send online orders by courier. It's a bargain, not a rip-off.", ar: "الاثنين! ونرسل الطلبات عبر خدمة توصيل الطرود. سعرها ممتاز ليس استغلالاً." },
    { v: "f", en: "Nice! I don't want to spend a packet today — just a gold coin for charity.", ar: "جميل! لا أريد إنفاق مبلغ كبير اليوم — فقط دولار أو دولارين للتبرع.", wrong: ["I want to spend a packet on a gold coin.", "Courier means pay in cash."] }
  ], tip: "Docket = إيصال الشراء، Layby = حجز وتقسيط، Gold coin = عملة 1$ أو 2$." },
  { title: "ترتيب لقاء عبر الهاتف", lines: [
    { v: "m", en: "Hey, are you keen for a barbie this weekend?", ar: "مرحباً، هل أنتِ متحمّسة لحفلة شواء نهاية الأسبوع؟" },
    { v: "f", en: "Yeah! Hold on a sec while I check my calendar.", ar: "نعم! انتظر لحظة بينما أتحقق من جدولي.", wrong: ["No, a barbie is a phone.", "Hold on a bell for a sec."] },
    { v: "m", en: "No sweat. I'll flick you a text with the time.", ar: "ما في مشكلة. سأرسل لك رسالة سريعة بالوقت." },
    { v: "f", en: "All good! Can you flick through the address too?", ar: "تمام! هل يمكنك إرسال العنوان بسرعة أيضاً؟", wrong: ["Give me a bell on the address.", "I'll pop over yesterday."] },
    { v: "m", en: "Will do in a tick. Feel free to pop over early.", ar: "سأفعل بعد لحظة. تفضّلي بالمرور مبكراً." },
    { v: "f", en: "Awesome, give me a bell if anything changes.", ar: "رائع، اتصل بي إذا تغيّر أي شيء.", wrong: ["Bring a bell to the barbie.", "No sweat means it's hot."] }
  ], tip: "Flick you a text = سأراسلك، Give you a bell = سأتصل بك." },
  { title: "الرحلة البرية", lines: [
    { v: "m", en: "Ready for our roadie? I haven't been away in yonks!", ar: "جاهزة لرحلتنا البرية؟ لم أسافر منذ مدة طويلة جداً!" },
    { v: "f", en: "Yep, just finished the school run. Hope the motorway isn't chock-a-block.", ar: "نعم، أنهيت توصيل الأطفال للمدرسة للتو. آمل ألا يكون الطريق السريع مزدحماً.", wrong: ["No, I lost my Snapper card in the sea.", "Half-pie means driving fast."] },
    { v: "m", en: "That car behind is tailgating. Let's pull over for a minute.", ar: "السيارة خلفنا تلتصق بنا. لنركن على جانب الطريق دقيقة." },
    { v: "f", en: "Good call — I don't want a half-pie holiday. Remember my Snapper card?", ar: "قرار موفق — لا أريد عطلة ناقصة. تتذكّر بطاقة سنابر؟", wrong: ["Pull over means drive faster.", "Yes, I parked the Snapper card."] },
    { v: "m", en: "Got it! When we reach the beach, we'll swim between the flags.", ar: "معي! وعندما نصل للشاطئ سنسبح بين الأعلام." },
    { v: "f", en: "Mint! Best roadie in yonks.", ar: "رائع! أفضل رحلة منذ مدة طويلة.", wrong: ["Between the flags is on the motorway.", "Yonks means five seconds."] }
  ], tip: "Roadie = رحلة برية، Chock-a-block = مزدحم جداً، Yonks = منذ مدة طويلة جداً." },
  { title: "العائلة والصيدلية", lines: [
    { v: "m", en: "Did you pack the pram, a spare nappy, and the baby's dummy?", ar: "هل جهّزتِ عربة الأطفال وحفاضة احتياطية ولهاية الطفل؟" },
    { v: "f", en: "Yes! And I grabbed his sunhat for mufti day at school.", ar: "نعم! وأخذت قبعة الشمس ليوم اللبس الحر في المدرسة.", wrong: ["Yes, his dummy is at the chemist.", "No, Sellotape is for morning tea."] },
    { v: "m", en: "Awesome. I need to pop into the chemist to pick up my script.", ar: "رائع. أحتاج المرور بالصيدلية لاستلام وصفتي الطبية." },
    { v: "f", en: "Grab a box of plasters too — and some Sellotape for the gift.", ar: "خذ علبة لاصق جروح أيضاً — وشريطاً لاصقاً شفافاً للهدية.", wrong: ["Plaster means sunscreen.", "Script means a school bag."] },
    { v: "m", en: "No worries. Do we have fruit packed for morning tea?", ar: "لا مشكلة. هل جهّزنا فاكهة لاستراحة الصباح؟" },
    { v: "f", en: "All sorted! Let's head out.", ar: "كل شيء جاهز! لننطلق.", wrong: ["Morning tea means midnight.", "I put the pram in the script."] }
  ], tip: "Dummy = لهاية، Nappy = حفاضة، Pram = عربة طفل، Chemist = صيدلية، Plaster = لاصق جروح." },
  { title: "موروث الماوري وصيف نيوزيلندا", lines: [
    { v: "m", en: "Ka pai! Did you see the pōhutukawa trees blooming by the moana?", ar: "ممتاز! هل رأيتِ أشجار البوهوتوكاوا المزهرة عند البحر؟" },
    { v: "f", en: "Yes, so pretty! We can see the maunga and the roto too.", ar: "نعم، جميلة جداً! ونرى الجبل والبحيرة أيضاً.", wrong: ["No, moana means a tradie.", "Yes, the tamariki are a mountain."] },
    { v: "m", en: "The tamariki loved pulling each Christmas cracker at lunch.", ar: "الأطفال أحبّوا سحب لفافات الكريسماس على الغداء." },
    { v: "f", en: "True! Then we'll have a quick kōrero with the tradie before the footy.", ar: "صحيح! وبعدها سنتحدث سريعاً مع الفني قبل المباراة.", wrong: ["Kōrero means swimming.", "Footy means a Christmas gift."] },
    { v: "m", en: "Ka pai! Sounds like a classic Kiwi summer.", ar: "ممتاز! يبدو صيفاً نيوزيلندياً أصيلاً." },
    { v: "f", en: "Hard out! Love it here by the moana.", ar: "بالتأكيد! أحب الحياة هنا عند البحر.", wrong: ["Maunga means a cracker.", "Tradie means a lake."] }
  ], tip: "Moana = بحر، Maunga = جبل، Roto = بحيرة — تتكرر في أسماء مدن وأماكن نيوزيلندا!" }
];

const ACCENT = {
  rules: [
    { t: "حرف i القصير", d: "يميل إلى صوت مبهم في وسط الفم. المبالغة المشهورة: fish and chips ← «فَش أند تشَبس». استمع لهنا وقارن فوراً بأصوات النيوزيلنديين الحقيقيين من الشارع.", words: ["fish", "chips", "six", "milk"] },
    { t: "حرف e القصير", d: "يُرفع قريباً من i. قد تسمع pen كأنها pin، و ten كأنها tin.", words: ["pen", "bed", "ten", "yes"] },
    { t: "حرف a القصير", d: "يُرفع قريباً من e. قد تسمع bad كأنها bed.", words: ["bad", "bag", "man", "cat"] },
    { t: "حرف r في آخر الكلمة", d: "لا يُنطق غالباً: car ← «كا»، water ← «ووتَ».", words: ["car", "water", "park", "here"] },
    { t: "كلمات تتشابه", d: "كثير من الكيوي ينطقون كل زوج بنفس الصوت تقريباً، فاعتمد على سياق الجملة.", words: ["beer", "bear", "ear", "air", "cheer", "chair"] },
    { t: "النبرة الصاعدة (HRT / Uptalk)", d: "يرفع النيوزيلنديون النبرة في نهاية الجملة الخبرية كأنها سؤال لإبقاء الحديث ودّياً ومشارِكاً.", words: ["Saturday", "barbie", "weekend", "sorted"] },
    { t: "تقديم صوت oo للأمام (GOOSE Fronting)", d: "يُنطق صوت oo الطويل (مثل soon وcool وroom) من مقدمة الفم مائلاً قليلاً إلى «يو» الخفيفة.", words: ["soon", "cool", "room", "school"] },
    { t: "تخفيف حرف L في النهاية (L-Vocalization)", d: "عندما يأتي L في نهاية الكلمة أو قبل ساكن يميل صوته إلى واو خفيفة: petrol ← «بيتروو»، all ← «أوو».", words: ["petrol", "signal", "all", "milk"] },
    { t: "تليين حرف T (Flapped & Soft T)", d: "بين حرفين متحركين يليّن T ليقترب من d خفيفة (water / sorted)، وفي النهاية يُوقف بخفة دون نفخة هواء (docket / jacket).", words: ["water", "sorted", "docket", "jacket"] },
    { t: "حرف R الرابط والدخيل", d: "يظهر صوت r خفيف لربط كلمة تنتهي بـ r أو حرف علة بالكلمة التالية التي تبدأ بحرف علة (better off / drawing).", words: ["plaster", "better", "drawing", "after"] },
    { t: "الفرق بين wh الماورية والإنجليزية", d: "في الكلمات الماورية (whānau) يُنطق wh مثل F (فاناو)، أما في الإنجليزية (wharf / what) فيُنطق W.", words: ["whānau", "wharf", "what", "white"] },
    { t: "الإدغام السريع في الكلام اليومي", d: "تندمج الأفعال الشائعة لتسريع الإيقاع: going to ← gonna، want to ← wanna، have to ← hafta، وتُخفف you إلى ya.", words: ["gonna", "wanna", "hafta", "catch"] }
  ],
  pairs: [["bed", "bad"], ["pen", "pan"], ["men", "man"], ["ten", "tan"], ["sit", "seat"], ["ship", "sheep"], ["bit", "bet"],
    ["pack", "back"], ["pie", "buy"], ["park", "bark"], ["cap", "cab"], ["van", "fan"], ["leave", "leaf"]]
};
