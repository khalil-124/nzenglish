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
    { v: "m", en: "Kia ora, welcome. Come on in.", ar: "أهلاً وسهلاً. تفضّلي بالدخول." },
    { v: "f", en: "Kia ora, thanks for having me.", ar: "أهلاً، شكراً على الاستضافة.", wrong: ["Kia ora, I don't have you.", "Goodbye, see you next week."] },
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
  ], tip: "smoko تعني استراحة حتى لو لا أحد يدخّن. و shift كفعل = ينقل." }
];

const ACCENT = {
  rules: [
    { t: "حرف i القصير", d: "يميل إلى صوت مبهم في وسط الفم. المبالغة المشهورة: fish and chips ← «فَش أند تشَبس». الصوتان هنا لا يُظهران هذه الميزة بوضوح، لكنك ستسمعها من الناس.", words: ["fish", "chips", "six", "milk"] },
    { t: "حرف e القصير", d: "يُرفع قريباً من i. قد تسمع pen كأنها pin، و ten كأنها tin.", words: ["pen", "bed", "ten", "yes"] },
    { t: "حرف a القصير", d: "يُرفع قريباً من e. قد تسمع bad كأنها bed.", words: ["bad", "bag", "man", "cat"] },
    { t: "حرف r في آخر الكلمة", d: "لا يُنطق غالباً: car ← «كا»، water ← «ووتَ».", words: ["car", "water", "park", "here"] },
    { t: "كلمات تتشابه", d: "كثير من الكيوي ينطقون كل زوج بنفس الصوت تقريباً، فاعتمد على سياق الجملة.", words: ["beer", "bear", "ear", "air", "cheer", "chair"] }
  ],
  pairs: [["bed", "bad"], ["pen", "pan"], ["men", "man"], ["ten", "tan"], ["sit", "seat"], ["ship", "sheep"], ["bit", "bet"],
    ["pack", "back"], ["pie", "buy"], ["park", "bark"], ["cap", "cab"], ["van", "fan"], ["leave", "leaf"]]
};
