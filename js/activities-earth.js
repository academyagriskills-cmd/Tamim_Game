/* Extra earth activities: gardener, tree expert, geologist, historian.
   All text bilingual (ar/en), every explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "gardener", icon: "🌻", category: "nature",
    name: { ar: "البستاني", en: "Gardener" },
    sub: { ar: "ازرع زهرة واعتنِ بها حتى تتفتح", en: "Plant a flower and care for it until it blooms" },
    badge: { icon: "🌻", name: { ar: "شارة البستاني", en: "Gardener Badge" } },
    steps: [
      { text: { ar: "اختر مكاناً مشمساً وتربة نظيفة للزراعة", en: "Choose a sunny place with clean soil for planting" },
        why: { ar: "معظم الأزهار تحتاج شمساً وتربة جيدة لتنمو قوية.", en: "Most flowers need sun and good soil to grow strong." } },
      { text: { ar: "احفر حفرة صغيرة وضع البذور أو الشتلة بلطف", en: "Dig a small hole and place the seeds or seedling gently" },
        why: { ar: "اللطف يحمي الجذور الصغيرة من الكسر.", en: "Gentleness protects the small roots from breaking." } },
      { text: { ar: "غطِّ البذور بطبقة رقيقة من التربة واضغط بخفة", en: "Cover the seeds with a thin layer of soil and press lightly" },
        why: { ar: "الطبقة الرقيقة تحمي البذرة وتسمح للبرعم بالخروج إلى النور.", en: "A thin layer protects the seed and lets the sprout reach the light." } },
      { text: { ar: "اسقِ التربة بهدوء حتى ترطب دون أن تغرق", en: "Water the soil gently until it is moist, not flooded" },
        why: { ar: "الماء الكثير يخنق الجذور، والقليل يعطش النبتة.", en: "Too much water drowns roots, and too little leaves the plant thirsty." } },
      { text: { ar: "تابع النبتة كل يوم: اسقها صباحاً أو مساءً وأزل الأعشاب الضارة", en: "Check the plant daily: water in the morning or evening and remove weeds" },
        why: { ar: "السقي في الصباح أو المساء يقلل تبخر الماء في حرارة النهار.", en: "Watering in the morning or evening reduces evaporation in the day's heat." } },
      { text: { ar: "استمتع بالأزهار المتفتحة واتركها للنحل والفراشات", en: "Enjoy the open flowers and leave them for bees and butterflies" },
        why: { ar: "الأزهار غذاء للنحل والفراشات، وتركها يجعل الحديقة حية وجميلة.", en: "Flowers are food for bees and butterflies, and leaving them keeps the garden alive and beautiful." } }
    ],
    quiz: [
      { q: { ar: "ما أفضل وقت لسقي الحديقة في الصيف؟", en: "What is the best time to water the garden in summer?" },
        options: { ar: ["في منتصف النهار الحار", "في الصباح الباكر أو المساء", "لا نسقي أبداً", "عند هطول المطر فقط"], en: ["In the hot middle of the day", "In the early morning or evening", "Never water at all", "Only when it rains"] }, correct: 1,
        why: { ar: "في الصباح والمساء يصل الماء إلى الجذور قبل أن تبخره الشمس.", en: "In the morning and evening, water reaches the roots before the sun evaporates it." } },
      { q: { ar: "ما هو «السماد العضوي» (الكمبوست)؟", en: "What is compost?" },
        options: { ar: ["بلاستيك مطحون", "بقايا نباتات وطعام متحللة تغذي التربة", "رمل البحر", "ماء مالح"], en: ["Ground plastic", "Rotted plant and food scraps that feed the soil", "Sea sand", "Salty water"] }, correct: 1,
        why: { ar: "الكمبوست يعيد للتربة غذاءها ويقلل نفايات المطبخ والحديقة.", en: "Compost returns food to the soil and reduces kitchen and garden waste." } },
      { q: { ar: "رأيت زهرة برية نادرة في الجبل. ماذا تفعل؟", en: "You saw a rare wild flower in the mountains. What do you do?" },
        options: { ar: ["أقطفها لأحتفظ بها", "أقتلعها بجذورها", "أستمتع بالنظر إليها وأتركها في مكانها", "أدوس عليها"], en: ["Pick it to keep it", "Pull it up by its roots", "Enjoy looking at it and leave it in its place", "Step on it"] }, correct: 2,
        why: { ar: "الزهرة المقطوفة تذبل سريعاً، أما في مكانها فتصنع بذوراً لأزهار جديدة.", en: "A picked flower wilts quickly, but left in place it makes seeds for new flowers." } },
      { q: { ar: "النباتات تحتاج إلى ضوء الشمس والماء والهواء لتنمو.", en: "Plants need sunlight, water and air to grow." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "بضوء الشمس تصنع النبتة غذاءها، وبالماء والهواء تعيش وتنمو.", en: "With sunlight the plant makes its food, and with water and air it lives and grows." } }
    ]
  },
  {
    id: "treeexpert", icon: "🌳", category: "nature",
    name: { ar: "عالم الأشجار", en: "Tree Expert" },
    sub: { ar: "تعرف على أشجار الجزائر وفوائدها", en: "Know the trees of Algeria and their benefits" },
    badge: { icon: "🌳", name: { ar: "شارة عالم الأشجار", en: "Tree Expert Badge" } },
    quiz: [
      { q: { ar: "أي شجرة تعطينا الزيتون وزيته؟", en: "Which tree gives us olives and their oil?" },
        options: { ar: ["النخلة", "شجرة الزيتون", "الصنوبر", "الأرز"], en: ["Date palm", "Olive tree", "Pine", "Cedar"] }, correct: 1,
        why: { ar: "شجرة الزيتون مباركة ومعمرة، تعيش مئات السنين وتعطي الزيتون والزيت.", en: "The olive tree is blessed and long-lived, living hundreds of years and giving olives and oil." } },
      { q: { ar: "أين ينمو أرز الأطلس الشهير في الجزائر؟", en: "Where does the famous Atlas cedar grow in Algeria?" },
        options: { ar: ["في الصحراء الرملية", "في الجبال الباردة مثل جبال الأطلس", "على شاطئ البحر", "في الواحات"], en: ["In the sandy desert", "In cold mountains such as the Atlas range", "On the seashore", "In the oases"] }, correct: 1,
        why: { ar: "الأرز يحب البرد والارتفاع، لذلك ينمو في جبال الأطلس العالية.", en: "Cedar loves cold and altitude, so it grows in the high Atlas mountains." } },
      { q: { ar: "أي شجرة تشتهر بها واحات الجنوب وتعطينا التمر؟", en: "Which tree is famous in southern oases and gives us dates?" },
        options: { ar: ["البلوط", "النخلة", "الصفصاف", "الليمون"], en: ["Oak", "Date palm", "Willow", "Lemon tree"] }, correct: 1,
        why: { ar: "النخلة صديقة الصحراء: تتحمل الحرارة وتعطي التمر والظل.", en: "The date palm is the desert's friend: it bears the heat and gives dates and shade." } },
      { q: { ar: "كيف تساعدنا الأشجار على التنفس؟", en: "How do trees help us breathe?" },
        options: { ar: ["تمتص الأكسجين كله", "تصنع الأكسجين وتمتص غاز ثاني أكسيد الكربون", "تصنع الدخان", "لا علاقة لها بالهواء"], en: ["They absorb all the oxygen", "They make oxygen and absorb carbon dioxide", "They make smoke", "They have nothing to do with air"] }, correct: 1,
        why: { ar: "أوراق الشجرة تنقي الهواء، فكل شجرة رئة صغيرة للمدينة والغابة.", en: "Tree leaves clean the air, so every tree is a small lung for the town and forest." } },
      { q: { ar: "لماذا لا نحفر أسماءنا على جذع الشجرة؟", en: "Why do we not carve our names on a tree trunk?" },
        options: { ar: ["لأن الحفر يجرح لحاء الشجرة ويمرضها", "لأن الشجرة ستغضب", "لأن الاسم يختفي بسرعة", "لا مانع من الحفر"], en: ["Because carving wounds the bark and makes the tree sick", "Because the tree will get angry", "Because the name disappears quickly", "Carving is fine"] }, correct: 0,
        why: { ar: "اللحاء جلد الشجرة الحامي، والجرح يفتح الباب للأمراض والحشرات.", en: "Bark is the tree's protective skin, and a wound opens the door to disease and insects." } },
      { q: { ar: "ظل الأشجار يبرد المكان حولها في أيام الصيف الحارة.", en: "Tree shade cools the place around it on hot summer days." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الأوراق تحجب الشمس وتبخر الماء، فيصبح الهواء تحت الشجرة أبرد.", en: "Leaves block the sun and release water vapour, so the air under a tree is cooler." } }
    ]
  },
  {
    id: "geologist", icon: "🪨", category: "nature",
    name: { ar: "الجيولوجي", en: "Geologist" },
    sub: { ar: "الصخور والمعادن وحكايات الأرض", en: "Rocks, minerals and stories of the Earth" },
    badge: { icon: "🪨", name: { ar: "شارة الجيولوجي", en: "Geologist Badge" } },
    quiz: [
      { q: { ar: "كيف تتكون الصخور النارية؟", en: "How do igneous rocks form?" },
        options: { ar: ["من رمل الشاطئ", "من حمم بركانية أو صهارة بردت وتصلبت", "من أوراق الأشجار", "من ماء المطر"], en: ["From beach sand", "From lava or magma that cooled and hardened", "From tree leaves", "From rainwater"] }, correct: 1,
        why: { ar: "حين تبرد الصهارة الساخنة تتصلب وتصبح صخراً نارياً مثل البازلت والغرانيت.", en: "When hot magma cools it hardens into igneous rock such as basalt and granite." } },
      { q: { ar: "كيف تتكون الصخور الرسوبية؟", en: "How do sedimentary rocks form?" },
        options: { ar: ["من طبقات رمل وطين تراكمت وضغطت عبر زمن طويل", "من نار البركان مباشرة", "من تجمد الماء", "من ضرب الصخور بالمطرقة"], en: ["From layers of sand and mud that piled up and were pressed over a long time", "Directly from volcano fire", "From water freezing", "From hitting rocks with a hammer"] }, correct: 0,
        why: { ar: "طبقة فوق طبقة عبر ملايين السنين تصنع صخراً رسوبياً مثل الحجر الرملي.", en: "Layer upon layer over millions of years makes sedimentary rock such as sandstone." } },
      { q: { ar: "ما هي الأحفورة (المستحاثة)؟", en: "What is a fossil?" },
        options: { ar: ["حجر ملون", "بقايا أو آثار كائن عاش قديماً حفظت في الصخر", "نوع من المعادن اللامعة", "بيضة طائر"], en: ["A coloured stone", "Remains or traces of a creature that lived long ago, preserved in rock", "A kind of shiny mineral", "A bird's egg"] }, correct: 1,
        why: { ar: "الأحافير تحكي لنا عن حيوانات ونباتات عاشت قبل ملايين السنين.", en: "Fossils tell us about animals and plants that lived millions of years ago." } },
      { q: { ar: "وجدت أحفورة جميلة في محمية طبيعية. ماذا تفعل؟", en: "You found a beautiful fossil in a nature reserve. What do you do?" },
        options: { ar: ["آخذها إلى البيت سراً", "أكسرها لأرى داخلها", "أتركها مكانها وأخبر القائد أو الحارس", "أبيعها"], en: ["Take it home secretly", "Break it to see inside", "Leave it in place and tell the leader or guard", "Sell it"] }, correct: 2,
        why: { ar: "أحافير المحميات كنز للعلم والجميع، وتركها مكانها يحفظ حكايتها.", en: "Reserve fossils are a treasure for science and everyone; leaving them in place preserves their story." } },
      { q: { ar: "أي معدن يلمع ويستعمل في الحلي ويعد من المعادن الثمينة؟", en: "Which shiny mineral is used in jewellery and counted among precious metals?" },
        options: { ar: ["الحديد", "الذهب", "الفحم", "الملح"], en: ["Iron", "Gold", "Coal", "Salt"] }, correct: 1,
        why: { ar: "الذهب لا يصدأ ويبقى لامعاً، لذلك صنع منه الناس الحلي منذ القدم.", en: "Gold does not rust and stays shiny, so people have made jewellery from it since ancient times." } },
      { q: { ar: "تتغير الصخور ببطء شديد بفعل الماء والرياح عبر زمن طويل.", en: "Rocks change very slowly through water and wind over a long time." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "هذا يسمى التعرية: الماء والريح ينحتان الصخر حبة حبة.", en: "This is called erosion: water and wind carve rock grain by grain." } }
    ]
  },
  {
    id: "historian", icon: "📜", category: "hobbies",
    name: { ar: "المؤرخ", en: "Historian" },
    sub: { ar: "محطات من تاريخ الجزائر والكشافة", en: "Milestones from the history of Algeria and scouting" },
    badge: { icon: "📜", name: { ar: "شارة المؤرخ", en: "Historian Badge" } },
    quiz: [
      { q: { ar: "متى اندلعت ثورة التحرير الجزائرية؟", en: "When did the Algerian liberation revolution begin?" },
        options: { ar: ["5 جويلية 1962", "1 نوفمبر 1954", "19 مارس 1962", "1 جانفي 1900"], en: ["5 July 1962", "1 November 1954", "19 March 1962", "1 January 1900"] }, correct: 1,
        why: { ar: "في ليلة 1 نوفمبر 1954 انطلقت ثورة التحرير ضد الاستعمار الفرنسي.", en: "On the night of 1 November 1954 the liberation revolution against French colonial rule began." } },
      { q: { ar: "متى استقلت الجزائر؟", en: "When did Algeria become independent?" },
        options: { ar: ["1 نوفمبر 1954", "5 جويلية 1962", "8 ماي 1945", "27 ماي 1941"], en: ["1 November 1954", "5 July 1962", "8 May 1945", "27 May 1941"] }, correct: 1,
        why: { ar: "في 5 جويلية 1962 أُعلن استقلال الجزائر بعد ثورة دامت قرابة ثماني سنوات.", en: "On 5 July 1962 Algeria's independence was proclaimed after a revolution of nearly eight years." } },
      { q: { ar: "من أسس أول فرقة كشفية جزائرية «الفلاح» سنة 1935؟", en: "Who founded the first Algerian scout troop, 'Al-Falah', in 1935?" },
        options: { ar: ["الأمير عبد القادر", "محمد بوراس", "ابن باديس", "مصالي الحاج"], en: ["Emir Abdelkader", "Mohamed Bouras", "Ibn Badis", "Messali Hadj"] }, correct: 1,
        why: { ar: "الشهيد محمد بوراس أسس فرقة الفلاح بالعاصمة سنة 1935، فكانت بداية الكشافة الإسلامية الجزائرية.", en: "The martyr Mohamed Bouras founded the Al-Falah troop in the capital in 1935, the start of the Algerian Muslim Scouts." } },
      { q: { ar: "من هو الأمير عبد القادر؟", en: "Who was Emir Abdelkader?" },
        options: { ar: ["قائد مقاومة جزائرية ضد الاستعمار الفرنسي في القرن التاسع عشر", "رسام مشهور", "مؤسس الكشافة العالمية", "ملك من ملوك الأندلس"], en: ["A leader of Algerian resistance against French colonial rule in the 19th century", "A famous painter", "Founder of world scouting", "A king of Andalusia"] }, correct: 0,
        why: { ar: "الأمير عبد القادر قاد المقاومة الجزائرية سنوات طويلة وأسس دولة حديثة في زمانه.", en: "Emir Abdelkader led Algerian resistance for many years and founded a modern state in his time." } },
      { q: { ar: "لماذا يدرس الكشاف تاريخ بلاده؟", en: "Why does a scout study his country's history?" },
        options: { ar: ["ليحفظ التواريخ فقط", "ليعرف تضحيات الأبطال ويحب وطنه ويخدمه", "ليتفاخر على الآخرين", "لا فائدة من التاريخ"], en: ["Only to memorise dates", "To know the heroes' sacrifices, love his country and serve it", "To boast over others", "History is useless"] }, correct: 1,
        why: { ar: "معرفة التاريخ تزرع حب الوطن وتعلمنا من أخطاء الماضي ونجاحاته.", en: "Knowing history plants love of country and teaches us from past mistakes and successes." } },
      { q: { ar: "يحتفل الجزائريون بعيد الاستقلال في 5 جويلية من كل سنة.", en: "Algerians celebrate Independence Day on 5 July every year." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "5 جويلية 1962 هو يوم إعلان استقلال الجزائر واسترجاع السيادة الوطنية.", en: "5 July 1962 is the day Algeria's independence and national sovereignty were proclaimed." } }
    ]
  }
]);
