/* Data for 4 skill activities (swimmer, astronomer, photographer, semaphore).
   All text bilingual (ar/en), every mistake explanation is a one-line
   «لماذا؟» / "Why?" card. Semaphore arm positions are clock positions as
   seen by the VIEWER facing the signaller. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "swimmer", icon: "🏊", category: "safety",
    name: { ar: "السباح", en: "Swimmer" },
    sub: { ar: "تعلم قواعد السلامة في الماء: لا تسبح وحدك أبداً، واسبح دائماً تحت مراقبة قائد أو منقذ.", en: "Learn water safety: never swim alone, and always swim where a leader or lifeguard is watching." },
    badge: { icon: "🏊", name: { ar: "شارة السباح", en: "Swimmer Badge" } },
    quiz: [
      { q: { ar: "ما أهم قاعدة قبل دخول الماء للسباحة؟", en: "What is the most important rule before getting into the water to swim?" },
        options: { ar: ["أسبح وحدي حتى لا يزعجني أحد", "أسبح فقط مع رفيق وتحت مراقبة قائد أو منقذ", "أسبح ليلاً حين يكون الماء هادئاً", "أقفز أولاً ثم أنظر حولي"], en: ["Swim alone so nobody bothers me", "Swim only with a buddy, watched by a leader or lifeguard", "Swim at night when the water is calm", "Jump in first, then look around"] }, correct: 1,
        why: { ar: "الرفيق والمراقب يلاحظان الخطر مبكراً ويستطيعان طلب المساعدة عند الحاجة.", en: "A buddy and a watcher spot danger early and can get help when it is needed." } },
      { q: { ar: "أين نختار أن نسبح في نشاط كشفي؟", en: "Where should we choose to swim on a scout activity?" },
        options: { ar: ["في مكان مخصص للسباحة يراقبه منقذ أو قائد", "في نهر سريع لا نعرفه", "قرب القوارب والمحركات", "في مكان عميق بعيد عن الناس"], en: ["In a swimming area watched by a lifeguard or leader", "In a fast river we do not know", "Near boats and engines", "In a deep place far from people"] }, correct: 0,
        why: { ar: "المكان المخصص المراقب معروف وآمن، أما الماء المجهول فقد يخفي تيارات ومخاطر.", en: "A watched swimming area is known and safe, while unknown water may hide currents and hazards." } },
      { q: { ar: "عند ركوب قارب، ماذا نفعل بسترة النجاة؟", en: "When riding in a boat, what do we do with the life jacket?" },
        options: { ar: ["نتركها على الشاطئ", "نحملها في يدنا فقط", "نرتدي سترة مناسبة لمقاسنا ونربطها جيداً", "نجلس عليها كوسادة"], en: ["Leave it on the shore", "Just carry it in our hand", "Wear a jacket that fits us and fasten it properly", "Sit on it like a cushion"] }, correct: 2,
        why: { ar: "سترة النجاة المربوطة جيداً تبقينا طافين إذا سقطنا في الماء فجأة.", en: "A properly fastened life jacket keeps us afloat if we suddenly fall into the water." } },
      { q: { ar: "رأيت ماءً يجري بسرعة ومكاناً لا تعرف عمقه. ما التصرف الآمن؟", en: "You see fast-moving water and a place whose depth you do not know. What is the safe action?" },
        options: { ar: ["أقفز فيه لأكتشف عمقه", "أسبح ضد التيار لأتحداه", "أغوص برأسي أولاً", "أبتعد عن التيار ولا أقفز، وأخبر القائد"], en: ["Jump in to discover its depth", "Swim against the current to challenge it", "Dive in head first", "Stay away from the current, do not jump, and tell the leader"] }, correct: 3,
        why: { ar: "التيار القوي قد يجرفك، والماء المجهول قد يخفي صخوراً أو قاعاً ضحلاً يؤذيك.", en: "A strong current can sweep you away, and unknown water may hide rocks or a shallow bottom that can hurt you." } },
      { q: { ar: "إذا تعبت أثناء السباحة، ما أفضل ما تفعله؟", en: "If you get tired while swimming, what is the best thing to do?" },
        options: { ar: ["أستلقي على ظهري وأطفو وأرفع يدي وأطلب المساعدة بهدوء", "ألوّح بذراعيّ بعنف وأصرخ دون توقف", "أغوص إلى القاع لأرتاح", "أحاول السباحة أسرع حتى أصل"], en: ["Float on my back, raise a hand and calmly call for help", "Wave my arms wildly and shout without stopping", "Dive to the bottom to rest", "Try to swim faster until I arrive"] }, correct: 0,
        why: { ar: "الطفو على الظهر يوفر طاقتك ويبقي وجهك فوق الماء حتى تصل المساعدة.", en: "Floating on your back saves energy and keeps your face above water until help arrives." } },
      { q: { ar: "دفع صديق إلى الماء على سبيل المزاح مزحة آمنة ومضحكة.", en: "Pushing a friend into the water as a joke is a safe and funny prank." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "الدفع المفاجئ قد يخيف صديقك أو يؤذيه، فلا ندفع أحداً إلى الماء أبداً.", en: "A surprise push can frighten or hurt your friend, so we never push anyone into water." } }
    ]
  },
  {
    id: "astronomer", icon: "🔭", category: "hobbies",
    name: { ar: "الفلكي", en: "Astronomer" },
    sub: { ar: "راقب النجوم والقمر في سماء المخيم، وتعلم كيف تجد الشمال وتقرأ خريطة السماء.", en: "Watch the stars and the Moon in the camp sky, and learn how to find north and read the sky." },
    badge: { icon: "🔭", name: { ar: "شارة الفلكي", en: "Astronomer Badge" } },
    quiz: [
      { q: { ar: "أي نجم يساعد الكشاف على معرفة جهة الشمال ليلاً؟", en: "Which star helps a scout find north at night?" },
        options: { ar: ["ألمع نجم في السماء دائماً", "القمر", "النجم القطبي", "نجم الصباح"], en: ["Always the brightest star in the sky", "The Moon", "Polaris, the North Star", "The morning star"] }, correct: 2,
        why: { ar: "النجم القطبي يبقى تقريباً في مكانه ويشير إلى جهة الشمال.", en: "Polaris stays almost in the same place and points toward the north." } },
      { q: { ar: "كيف نجد النجم القطبي باستعمال كوكبة الدب الأكبر؟", en: "How do we find Polaris using the constellation Ursa Major?" },
        options: { ar: ["نتبع خطاً يمر بالنجمين الأماميين في وعاء الدب الأكبر", "نبحث عن نجم أحمر كبير", "ننظر إلى أبعد نجم عن القمر", "نتبع ذيل الدب الأكبر إلى الأسفل"], en: ["Follow a line through the two front stars of the Ursa Major bowl", "Look for a big red star", "Look at the star farthest from the Moon", "Follow the tail of Ursa Major downward"] }, correct: 0,
        why: { ar: "النجمان الأماميان في الوعاء يشيران كسهم نحو النجم القطبي.", en: "The two front stars of the bowl point like an arrow toward Polaris." } },
      { q: { ar: "لماذا يتغير شكل القمر الذي نراه من ليلة إلى أخرى؟", en: "Why does the shape of the Moon we see change from night to night?" },
        options: { ar: ["لأن القمر يغير شكله فعلاً", "لأننا نرى أجزاء مختلفة من جانبه المضيء بضوء الشمس المنعكس", "لأن الغيوم تغطي نصفه دائماً", "لأن القمر يصنع ضوءه بنفسه ثم يطفئه"], en: ["Because the Moon really changes its shape", "Because we see different parts of its side lit by reflected sunlight", "Because clouds always cover half of it", "Because the Moon makes its own light, then switches it off"] }, correct: 1,
        why: { ar: "القمر يعكس ضوء الشمس، وتغير موقعه يجعلنا نرى أجزاء مختلفة من جانبه المضيء.", en: "The Moon reflects sunlight, and as its position changes we see different parts of its lit side." } },
      { q: { ar: "لماذا تبدو النجوم وكأنها تومض، بينما يبدو ضوء الكواكب ثابتاً غالباً؟", en: "Why do stars seem to twinkle, while planets usually shine steadily?" },
        options: { ar: ["لأن النجوم تنطفئ وتشتعل", "لأن الكواكب أقرب إلى أعيننا من الهواء", "لأن النجوم تتحرك بسرعة كبيرة", "لأن الهواء المتحرك فوقنا يهز ضوء النجوم البعيدة"], en: ["Because stars switch off and on", "Because planets are closer to our eyes than the air", "Because stars move very fast", "Because moving air above us shakes the light of distant stars"] }, correct: 3,
        why: { ar: "النجوم بعيدة جداً فنراها نقاطاً يهزها الهواء، أما الكواكب فأقرب وضوؤها أثبت.", en: "Stars are so far away that we see them as points shaken by the air, while nearer planets shine more steadily." } },
      { q: { ar: "ما الشريط الضبابي المضيء الذي نراه في سماء صافية بعيدة عن أضواء المدينة؟", en: "What is the misty band of light we see in a clear sky far from city lights?" },
        options: { ar: ["دخان من نار مخيم بعيدة", "طريق من الغيوم البيضاء", "مجرة درب التبانة، مجرتنا المكونة من مليارات النجوم", "انعكاس البحر على السماء"], en: ["Smoke from a distant campfire", "A road of white clouds", "The Milky Way, our galaxy of billions of stars", "The sea reflected on the sky"] }, correct: 2,
        why: { ar: "درب التبانة هو منظر مجرتنا من الداخل، ونجومها الكثيرة تبدو كشريط ضبابي.", en: "The Milky Way is the view of our own galaxy from inside, its many stars looking like a misty band." } },
      { q: { ar: "النظر مباشرة إلى الشمس بالعين أو بالمنظار آمن إذا كان سريعاً.", en: "Looking directly at the Sun with your eyes or binoculars is safe if it is quick." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "ضوء الشمس القوي قد يؤذي العين بسرعة، فلا ننظر إليها مباشرة أبداً.", en: "The Sun's strong light can damage your eyes quickly, so we never look directly at it." } }
    ]
  },
  {
    id: "photographer", icon: "📷", category: "hobbies",
    name: { ar: "المصور", en: "Photographer" },
    sub: { ar: "التقط صوراً جميلة للطبيعة والمخيم، باحترام للناس والحيوانات والمكان من حولك.", en: "Take beautiful photos of nature and camp, with respect for people, animals and the place around you." },
    badge: { icon: "📷", name: { ar: "شارة المصور", en: "Photographer Badge" } },
    quiz: [
      { q: { ar: "متى يكون ضوء الشمس أجمل عادة لالتقاط الصور في الخارج؟", en: "When is sunlight usually most beautiful for outdoor photos?" },
        options: { ar: ["في الصباح الباكر وقبل غروب الشمس", "في منتصف النهار حين تكون الشمس فوقنا", "في الظلام التام", "عندما نستعمل الفلاش دائماً"], en: ["In the early morning and before sunset", "At midday when the Sun is overhead", "In complete darkness", "When we always use the flash"] }, correct: 0,
        why: { ar: "ضوء الصباح والمساء ناعم ودافئ، أما ضوء منتصف النهار فقاسٍ ويصنع ظلالاً حادة.", en: "Morning and evening light is soft and warm, while midday light is harsh and makes sharp shadows." } },
      { q: { ar: "ماذا تعني قاعدة الأثلاث في التصوير ببساطة؟", en: "What does the rule of thirds mean, simply, in photography?" },
        options: { ar: ["التقاط ثلاث صور دائماً", "الانتظار ثلاث دقائق قبل التصوير", "تقسيم الصورة بخطوط وهمية ووضع الموضوع قرب خط أو تقاطع منها", "استعمال ثلاث كاميرات"], en: ["Always taking three photos", "Waiting three minutes before taking a photo", "Dividing the picture with imaginary lines and placing the subject near a line or crossing", "Using three cameras"] }, correct: 2,
        why: { ar: "وضع الموضوع قرب خطوط الأثلاث يجعل الصورة متوازنة وممتعة للعين.", en: "Placing the subject near the thirds lines makes the picture balanced and pleasing to the eye." } },
      { q: { ar: "كيف نقلل اهتزاز الصورة ونجعلها واضحة؟", en: "How do we reduce camera shake and keep a photo sharp?" },
        options: { ar: ["نمسك الكاميرا بيد واحدة ونلوّح بها", "نركض أثناء التصوير", "نمسك الكاميرا بيدين ونقرب مرفقينا ونضغط الزر بلطف", "نهز الكاميرا قليلاً لتصبح الصورة فنية"], en: ["Hold the camera in one hand and wave it", "Run while taking the photo", "Hold the camera with two hands, tuck in our elbows and press the button gently", "Shake the camera a little to make the photo artistic"] }, correct: 2,
        why: { ar: "اليدان الثابتتان والمرفقان المقربان يمنعان الاهتزاز الذي يجعل الصورة ضبابية.", en: "Steady hands and tucked elbows prevent the shake that makes a photo blurry." } },
      { q: { ar: "رأيت طائراً جميلاً في الغابة وأردت تصويره. ما التصرف الصحيح؟", en: "You see a beautiful bird in the forest and want to photograph it. What is the right thing to do?" },
        options: { ar: ["أقترب منه كثيراً حتى يطير", "أطعمه ليبقى قربي", "أصرخ لينظر إلى الكاميرا", "أبقى بعيداً بهدوء وأستعمل تقريب العدسة"], en: ["Go very close until it flies away", "Feed it so it stays near me", "Shout so it looks at the camera", "Stay quietly at a distance and use the camera zoom"] }, correct: 3,
        why: { ar: "احترام مسافة الحيوانات البرية يحميها من الخوف ويمنحك صوراً طبيعية جميلة.", en: "Respecting wild animals' distance keeps them unafraid and gives you beautiful natural photos." } },
      { q: { ar: "قبل تصوير شخص لا تعرفه جيداً، ماذا تفعل؟", en: "Before photographing a person you do not know well, what do you do?" },
        options: { ar: ["أطلب إذنه باحترام وأقبل رفضه إن رفض", "أصوره بسرعة قبل أن ينتبه", "أختبئ خلف شجرة وأصوره", "أطلب من صديقي أن يصوره بدلاً مني"], en: ["Ask their permission politely and accept it if they refuse", "Photograph them quickly before they notice", "Hide behind a tree and photograph them", "Ask my friend to photograph them instead of me"] }, correct: 0,
        why: { ar: "طلب الإذن احترام للناس وحقهم في اختيار الظهور في الصور.", en: "Asking permission respects people and their right to choose whether to appear in photos." } },
      { q: { ar: "من المقبول قطف الأزهار أو تحريك الحجارة في الطبيعة لتحسين الصورة.", en: "It is fine to pick flowers or move stones in nature to improve a photo." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "المصور الكشاف يترك الطبيعة كما وجدها، فلا يقطف ولا يحرك شيئاً من أجل صورة.", en: "A scout photographer leaves nature as he found it, picking and moving nothing for a photo." } }
    ]
  },
  {
    id: "semaphore", icon: "🚩", category: "hobbies",
    name: { ar: "إشارات الأعلام", en: "Semaphore Signals" },
    sub: { ar: "تواصل بعلمين صغيرين: ضع ذراعيك في أوضاع مختلفة مثل عقربي الساعة لتشير إلى الحروف.", en: "Communicate with two small flags: place your arms in different positions, like clock hands, to signal letters." },
    badge: { icon: "🚩", name: { ar: "شارة إشارات الأعلام", en: "Semaphore Badge" } },
    letters: [
      { letter: "A", arms: ["7:30", "6:00"] },
      { letter: "B", arms: ["9:00", "6:00"] },
      { letter: "C", arms: ["10:30", "6:00"] },
      { letter: "D", arms: ["12:00", "6:00"] },
      { letter: "E", arms: ["1:30", "6:00"] },
      { letter: "F", arms: ["3:00", "6:00"] },
      { letter: "G", arms: ["4:30", "6:00"] }
    ]
  }
]);
