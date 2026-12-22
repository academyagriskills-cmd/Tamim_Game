/* Data for nature activities. All text bilingual (ar/en),
   every mistake explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "environment", icon: "♻️", category: "nature",
    name: { ar: "حامي البيئة", en: "Environment Guardian" },
    sub: { ar: "فرز النفايات في الحاويات الصحيحة", en: "Sort waste into the right bins" },
    badge: { icon: "♻️", name: { ar: "شارة حامي البيئة", en: "Environment Guardian Badge" } },
    bins: [
      { icon: "♻️", name: { ar: "إعادة التدوير", en: "Recycle" } },
      { icon: "🍂", name: { ar: "سماد عضوي", en: "Compost" } },
      { icon: "🗑️", name: { ar: "النفايات", en: "Trash" } }
    ],
    items: [
      { icon: "🧴", name: { ar: "قارورة بلاستيكية فارغة", en: "Empty plastic bottle" }, bin: 0,
        why: { ar: "القارورة البلاستيكية الفارغة يمكن أن تتحول إلى منتجات جديدة بدل رميها.", en: "An empty plastic bottle can be turned into new products instead of being thrown away." } },
      { icon: "🥫", name: { ar: "علبة معدنية فارغة", en: "Empty metal can" }, bin: 0,
        why: { ar: "المعدن يُعاد تدويره مرات كثيرة، فيوفر المواد والطاقة.", en: "Metal can be recycled many times, saving materials and energy." } },
      { icon: "📦", name: { ar: "صندوق كرتون نظيف وجاف", en: "Clean, dry cardboard box" }, bin: 0,
        why: { ar: "الكرتون النظيف والجاف يُعاد تدويره، وقد تختلف قواعد الفرز من مكان إلى آخر.", en: "Clean, dry cardboard can be recycled, and sorting rules can vary from place to place." } },
      { icon: "🍌", name: { ar: "قشرة موز", en: "Banana peel" }, bin: 1,
        why: { ar: "قشرة الموز تتحلل طبيعياً وتغذي التربة في السماد العضوي.", en: "A banana peel breaks down naturally and feeds the soil in compost." } },
      { icon: "🍂", name: { ar: "أوراق شجر جافة", en: "Dry leaves" }, bin: 1,
        why: { ar: "الأوراق الجافة تتحلل وتصبح جزءاً من سماد غني للنباتات.", en: "Dry leaves break down and become part of rich compost for plants." } },
      { icon: "🍎", name: { ar: "قلب تفاحة", en: "Apple core" }, bin: 1,
        why: { ar: "قلب التفاحة بقايا طعام طبيعية تتحلل في السماد العضوي.", en: "An apple core is natural food waste that breaks down in compost." } },
      { icon: "🧻", name: { ar: "منديل مستعمل", en: "Used tissue" }, bin: 2,
        why: { ar: "المنديل المستعمل متسخ، فلا يصلح لإعادة التدوير ولا للسماد.", en: "A used tissue is dirty, so it does not belong in recycling or compost." } },
      { icon: "🍟", name: { ar: "كيس رقائق بطاطس فارغ", en: "Empty chip packet" }, bin: 2,
        why: { ar: "أكياس الرقائق غالباً مصنوعة من مواد مختلطة يصعب تدويرها، وقد تختلف القواعد حسب المكان.", en: "Chip packets are often made of mixed materials that are hard to recycle, and rules can vary by place." } },
      { icon: "🧸", name: { ar: "لعبة مكسورة لا يمكن إصلاحها", en: "Broken toy that cannot be fixed" }, bin: 2,
        why: { ar: "إذا تعذر إصلاح اللعبة أو التبرع بها، فمكانها حاوية النفايات.", en: "If a toy cannot be fixed or donated, it belongs in the trash." } }
    ]
  },
  {
    id: "birdwatcher", icon: "🐦", category: "nature",
    name: { ar: "مراقب الطيور", en: "Birdwatcher" },
    sub: { ar: "مراقبة الطيور بهدوء واحترام بيوتها", en: "Watch birds quietly and respect their homes" },
    badge: { icon: "🐦", name: { ar: "شارة مراقب الطيور", en: "Birdwatcher Badge" } },
    quiz: [
      { q: { ar: "أين تتوقع أن ترى البط غالباً؟", en: "Where would you most likely see ducks?" },
        options: { ar: ["في بركة أو بحيرة", "في قمة جبل جاف", "داخل كهف مظلم", "فوق سطح منزل"], en: ["In a pond or lake", "On a dry mountain top", "Inside a dark cave", "On a house roof"] }, correct: 0,
        why: { ar: "البط طائر مائي، فيعيش قرب الماء حيث يسبح ويجد غذاءه.", en: "Ducks are water birds, so they live near water where they swim and find food." } },
      { q: { ar: "ما أفضل طريقة لمراقبة الطيور دون إخافتها؟", en: "What is the best way to watch birds without scaring them?" },
        options: { ar: ["الركض نحوها بسرعة", "الصراخ لجذب انتباهها", "الجلوس بهدوء والتحرك ببطء", "رمي الحجارة قربها"], en: ["Run quickly towards them", "Shout to get their attention", "Sit quietly and move slowly", "Throw stones near them"] }, correct: 2,
        why: { ar: "الهدوء والصبر يجعلان الطيور تشعر بالأمان وتبقى قريبة.", en: "Quiet and patience make birds feel safe and stay nearby." } },
      { q: { ar: "لماذا يستعمل مراقب الطيور المنظار؟", en: "Why does a birdwatcher use binoculars?" },
        options: { ar: ["لرؤية الطيور من بعيد دون إزعاجها", "لإخافة الطيور", "لإطعام الطيور", "لالتقاط الطيور"], en: ["To see birds from far away without disturbing them", "To scare birds", "To feed birds", "To catch birds"] }, correct: 0,
        why: { ar: "المنظار يقرّب الصورة، فنرى التفاصيل ونترك الطائر مرتاحاً.", en: "Binoculars bring the view closer, so we see details and leave the bird in peace." } },
      { q: { ar: "وجدت عش طائر فيه بيض. ما التصرف الصحيح؟", en: "You found a bird's nest with eggs. What is the right thing to do?" },
        options: { ar: ["لمس البيض بلطف", "أخذ بيضة للذكرى", "نقل العش إلى مكان آخر", "الابتعاد وترك العش دون إزعاج"], en: ["Touch the eggs gently", "Take one egg as a souvenir", "Move the nest somewhere else", "Keep away and leave the nest undisturbed"] }, correct: 3,
        why: { ar: "البيض والصغار يحتاجان حماية الوالدين، فلا نلمس العش أبداً.", en: "Eggs and chicks need their parents' care, so we never touch the nest." } },
      { q: { ar: "متى تسمع غناء طيور كثيرة معاً في «جوقة الفجر»؟", en: "When do many birds sing together in the dawn chorus?" },
        options: { ar: ["في منتصف الليل", "في الصباح الباكر", "عند غروب الشمس فقط", "في وقت المطر الغزير"], en: ["In the middle of the night", "Early in the morning", "Only at sunset", "During heavy rain"] }, correct: 1,
        why: { ar: "طيور كثيرة تغني عند الفجر لتعلن عن مكانها وتبدأ يومها.", en: "Many birds sing at dawn to announce their place and start their day." } },
      { q: { ar: "تهاجر اللقالق مسافات طويلة بين أماكن التكاثر وأماكن قضاء الشتاء.", en: "Storks migrate long distances between their breeding places and their wintering places." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الهجرة رحلة موسمية تبحث فيها الطيور عن الغذاء والطقس المناسب.", en: "Migration is a seasonal journey in search of food and suitable weather." } }
    ]
  },
  {
    id: "weather", icon: "🌦️", category: "nature",
    name: { ar: "راصد الطقس", en: "Weather Watcher" },
    sub: { ar: "قراءة الغيوم والرياح والبقاء آمناً", en: "Read clouds and wind and stay safe" },
    badge: { icon: "🌦️", name: { ar: "شارة راصد الطقس", en: "Weather Watcher Badge" } },
    quiz: [
      { q: { ar: "غيوم بيضاء منتفخة تشبه القطن في سماء زرقاء تدل غالباً على:", en: "Fluffy white cotton-like clouds in a blue sky usually mean:" },
        options: { ar: ["طقس جميل ومستقر", "عاصفة قوية قادمة", "ثلج كثيف", "ضباب كثيف"], en: ["Fair, settled weather", "A strong storm coming", "Heavy snow", "Thick fog"] }, correct: 0,
        why: { ar: "غيوم الركام الصغيرة البيضاء تظهر غالباً في الطقس الجميل.", en: "Small white cumulus clouds usually appear in fair weather." } },
      { q: { ar: "سحابة داكنة عالية جداً تكبر بسرعة قد تجلب:", en: "A very tall, dark cloud growing quickly may bring:" },
        options: { ar: ["سماء صافية", "نسيماً لطيفاً فقط", "عاصفة رعدية ومطراً غزيراً", "قوس قزح فوراً"], en: ["A clear sky", "Only a gentle breeze", "A thunderstorm and heavy rain", "A rainbow at once"] }, correct: 2,
        why: { ar: "السحب الركامية المزنية الداكنة العالية تصنع العواصف الرعدية.", en: "Tall dark cumulonimbus clouds produce thunderstorms." } },
      { q: { ar: "سمعت الرعد ورأيت البرق أثناء المخيم. ما التصرف الآمن؟", en: "You hear thunder and see lightning at camp. What is the safe action?" },
        options: { ar: ["الوقوف تحت شجرة وحيدة عالية", "الدخول إلى مبنى آمن والابتعاد عن الماء", "السباحة في البحيرة", "الوقوف في مكان مفتوح ورفع عصا معدنية"], en: ["Stand under a lone tall tree", "Go inside a safe building and stay away from water", "Swim in the lake", "Stand in an open place holding a metal pole up"] }, correct: 1,
        why: { ar: "البرق خطير قرب الأشجار المنفردة والماء، فالمبنى الآمن هو أفضل حماية.", en: "Lightning is dangerous near lone trees and water, so a safe building is the best shelter." } },
      { q: { ar: "متى يظهر قوس قزح؟", en: "When does a rainbow appear?" },
        options: { ar: ["عندما تختفي الشمس تماماً", "في ليلة بلا قمر", "داخل الغيوم السوداء فقط", "عندما تلمع الشمس عبر قطرات المطر"], en: ["When the sun disappears completely", "On a moonless night", "Only inside black clouds", "When sunlight shines through raindrops"] }, correct: 3,
        why: { ar: "قطرات المطر تكسر ضوء الشمس إلى ألوان قوس قزح.", en: "Raindrops split sunlight into the colours of the rainbow." } },
      { q: { ar: "إذا هبّت الريح من جهة الشمال، فهي تسمى:", en: "If the wind blows from the north, it is called:" },
        options: { ar: ["ريحاً جنوبية", "ريحاً شمالية", "ريحاً شرقية", "ريحاً غربية"], en: ["A south wind", "A north wind", "An east wind", "A west wind"] }, correct: 1,
        why: { ar: "تُسمى الريح باسم الجهة التي تأتي منها، لا الجهة التي تذهب إليها.", en: "Wind is named after the direction it comes from, not where it goes to." } },
      { q: { ar: "يقيس مقياس الحرارة درجة الحرارة، ويقيس البارومتر ضغط الهواء.", en: "A thermometer measures temperature, and a barometer measures air pressure." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "هاتان الأداتان تساعدان راصد الطقس على متابعة تغير الطقس.", en: "These two tools help a weather watcher follow changing weather." } }
    ]
  },
  {
    id: "fisherman", icon: "🎣", category: "nature",
    name: { ar: "صياد السمك", en: "Fisherman" },
    sub: { ar: "الصيد بأمان واحترام الماء والسمك", en: "Fish safely and respect the water and the fish" },
    badge: { icon: "🎣", name: { ar: "شارة صياد السمك", en: "Fisherman Badge" } },
    quiz: [
      { q: { ar: "كيف تتعامل مع خطاف الصيد الحاد بأمان؟", en: "How do you handle a sharp fishing hook safely?" },
        options: { ar: ["أمسكه من طرفه الحاد", "ألوّح به قرب أصدقائي", "أبقي الطرف الحاد بعيداً عني وعن الآخرين وأطلب مساعدة قائد", "أضعه في جيبي مفتوحاً"], en: ["Hold it by its sharp point", "Wave it near my friends", "Keep the sharp point away from me and others and ask a leader for help", "Put it loose in my pocket"] }, correct: 2,
        why: { ar: "طرف الخطاف حاد جداً، فإبعاده عن الجميع يمنع الجروح.", en: "A hook point is very sharp, so keeping it away from everyone prevents injuries." } },
      { q: { ar: "ما الذي يجب أن ترتديه قرب الماء أو في قارب؟", en: "What should you wear near water or in a boat?" },
        options: { ar: ["سترة نجاة مناسبة لحجمي", "حذاء كعب عالٍ", "قبعة كبيرة فقط", "لا شيء خاص"], en: ["A life jacket that fits me", "High-heeled shoes", "Just a big hat", "Nothing special"] }, correct: 0,
        why: { ar: "سترة النجاة تبقيك طافياً وتحميك إذا سقطت في الماء.", en: "A life jacket keeps you afloat and protects you if you fall in the water." } },
      { q: { ar: "اصطدت سمكة صغيرة جداً. ما التصرف الصحيح؟", en: "You caught a very small fish. What is the right thing to do?" },
        options: { ar: ["أحتفظ بها مهما كان حجمها", "أعيدها إلى الماء بلطف لتواصل النمو", "أرميها على الأرض", "أخفيها عن القائد"], en: ["Keep it whatever its size", "Return it gently to the water so it can keep growing", "Throw it on the ground", "Hide it from the leader"] }, correct: 1,
        why: { ar: "إطلاق السمك الصغير يمنحه فرصة للنمو والتكاثر، واحترام حدود الصيد يحمي السمك.", en: "Releasing small fish lets them grow and breed, and respecting catch limits protects fish." } },
      { q: { ar: "كيف تحافظ على نظافة مكان الصيد؟", en: "How do you keep a fishing place clean?" },
        options: { ar: ["أرمي خيوط الصيد القديمة في الماء", "أترك أكياس الطعام على الشاطئ", "أغسل الأواني في البحيرة", "آخذ كل نفاياتي معي وأترك المكان نظيفاً"], en: ["Throw old fishing line in the water", "Leave food wrappers on the shore", "Wash dishes in the lake", "Take all my litter home and leave the place clean"] }, correct: 3,
        why: { ar: "النفايات والخيوط القديمة تؤذي السمك والطيور وتلوث الماء.", en: "Litter and old line harm fish and birds and pollute the water." } },
      { q: { ar: "لماذا لا يذهب الكشاف للصيد وحده أبداً؟", en: "Why should a scout never go fishing alone?" },
        options: { ar: ["لأن السمك يخاف من الوحدة", "لأن وجود قائد أو رفيق يجعله آمناً إذا حدثت مشكلة", "لأن الصيد ممنوع دائماً", "لأنه يحتاج من يحمل السمك فقط"], en: ["Because fish fear loneliness", "Because a leader or companion keeps him safe if something goes wrong", "Because fishing is always forbidden", "Because he only needs someone to carry the fish"] }, correct: 1,
        why: { ar: "قرب الماء قد تحدث مشكلة بسرعة، فوجود شخص آخر يعني مساعدة فورية.", en: "Near water, trouble can happen fast, so having someone else means help right away." } },
      { q: { ar: "في مواسم إغلاق الصيد نتوقف عن الصيد لنترك السمك يتكاثر بهدوء.", en: "In closed fishing seasons we stop fishing to let fish breed in peace." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "احترام مواسم الإغلاق يحمي السمك ويحافظ عليه للأجيال القادمة.", en: "Respecting closed seasons protects fish and keeps them for future generations." } }
    ]
  }
]);
