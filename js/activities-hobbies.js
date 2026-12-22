/* Extra hobby activities: coder, baker, calligrapher, geographer.
   All text bilingual (ar/en), every explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "coder", icon: "💻", category: "hobbies",
    name: { ar: "المبرمج", en: "Coder" },
    sub: { ar: "أفكار البرمجة الأولى والسلامة على الإنترنت", en: "First coding ideas and staying safe online" },
    badge: { icon: "💻", name: { ar: "شارة المبرمج", en: "Coder Badge" } },
    quiz: [
      { q: { ar: "ما هي الخوارزمية؟", en: "What is an algorithm?" },
        options: { ar: ["خطوات مرتبة واضحة لحل مشكلة أو إنجاز مهمة", "نوع من الحاسوب", "لعبة إلكترونية", "اسم شركة"], en: ["Clear ordered steps to solve a problem or finish a task", "A type of computer", "An electronic game", "A company name"] }, correct: 0,
        why: { ar: "الخوارزمية مثل وصفة: خطوات بالترتيب الصحيح توصلنا إلى النتيجة.", en: "An algorithm is like a recipe: steps in the right order lead to the result." } },
      { q: { ar: "ماذا تفعل الحلقة (التكرار) في البرمجة؟", en: "What does a loop do in programming?" },
        options: { ar: ["تحذف البرنامج", "تكرر خطوات معينة عدة مرات دون كتابتها كل مرة", "تطفئ الحاسوب", "ترسم دائرة فقط"], en: ["Deletes the program", "Repeats certain steps many times without writing them each time", "Turns off the computer", "Only draws a circle"] }, correct: 1,
        why: { ar: "الحلقة توفر الجهد، فبدل كتابة «اقفز» عشر مرات نطلب تكرارها عشر مرات.", en: "A loop saves effort: instead of writing 'jump' ten times, we ask to repeat it ten times." } },
      { q: { ar: "ما هو «الخطأ البرمجي» (البق)؟", en: "What is a bug in programming?" },
        options: { ar: ["حشرة حقيقية داخل الحاسوب", "خطأ في التعليمات يجعل البرنامج يعمل بشكل غير صحيح", "اسم لعبة", "زر في لوحة المفاتيح"], en: ["A real insect inside the computer", "A mistake in the instructions that makes the program work wrongly", "The name of a game", "A key on the keyboard"] }, correct: 1,
        why: { ar: "المبرمج يبحث عن الخطأ ويصلحه، وهذا جزء طبيعي من تعلم البرمجة.", en: "The coder searches for the mistake and fixes it, and that is a normal part of learning to code." } },
      { q: { ar: "كيف تختار كلمة مرور قوية؟", en: "How do you choose a strong password?" },
        options: { ar: ["اسمي وتاريخ ميلادي", "123456", "كلمة طويلة فيها حروف وأرقام لا يعرفها غيري ولا أشاركها مع أحد", "كلمة «كلمة المرور» نفسها"], en: ["My name and birth date", "123456", "A long password with letters and numbers that only I know and I share with nobody", "The word 'password' itself"] }, correct: 2,
        why: { ar: "كلمة المرور الطويلة الصعبة تحمي حسابك، ولا نشاركها حتى مع الأصدقاء.", en: "A long, hard password protects your account, and we never share it, even with friends." } },
      { q: { ar: "طلب منك شخص غريب على الإنترنت اسم مدرستك وعنوان بيتك. ماذا تفعل؟", en: "A stranger online asks for your school name and home address. What do you do?" },
        options: { ar: ["أعطيه المعلومات بسرعة", "لا أشارك معلوماتي الشخصية وأخبر شخصاً بالغاً أثق به", "أرسل له صورتي أيضاً", "أقابله في مكان قريب"], en: ["Give him the information quickly", "Do not share my personal information and tell a trusted adult", "Send him my photo too", "Meet him somewhere nearby"] }, correct: 1,
        why: { ar: "المعلومات الشخصية سرّك، وإخبار بالغ تثق به يحميك من الغرباء على الإنترنت.", en: "Personal information is your secret, and telling a trusted adult protects you from online strangers." } },
      { q: { ar: "الحاسوب ينفذ التعليمات بالترتيب الذي كتبها به المبرمج.", en: "A computer follows instructions in the order the coder wrote them." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "لذلك يرتب المبرمج خطواته بعناية، فترتيب خاطئ يعطي نتيجة خاطئة.", en: "That is why a coder orders steps carefully: a wrong order gives a wrong result." } }
    ]
  },
  {
    id: "baker", icon: "🍞", category: "hobbies",
    name: { ar: "الخباز", en: "Baker" },
    sub: { ar: "اصنع خبزاً لذيذاً خطوة بخطوة", en: "Make tasty bread step by step" },
    badge: { icon: "🍞", name: { ar: "شارة الخباز", en: "Baker Badge" } },
    steps: [
      { text: { ar: "اغسل يديك جيداً وارتدِ مريلة نظيفة قبل لمس الطعام", en: "Wash your hands well and wear a clean apron before touching food" },
        why: { ar: "الأيدي النظيفة تمنع الجراثيم من الوصول إلى العجين والخبز.", en: "Clean hands stop germs reaching the dough and the bread." } },
      { text: { ar: "اخلط الدقيق والخميرة والملح والماء الدافئ في وعاء كبير", en: "Mix flour, yeast, salt and warm water in a large bowl" },
        why: { ar: "الماء الدافئ يوقظ الخميرة، والملح يعطي الخبز طعمه ويساعد العجين.", en: "Warm water wakes the yeast, and salt gives bread its taste and helps the dough." } },
      { text: { ar: "اعجن العجين بيديك حتى يصبح ناعماً ومرناً لا يلتصق كثيراً", en: "Knead the dough with your hands until it is smooth and stretchy and not too sticky" },
        why: { ar: "العجن يبني شبكة مرنة في العجين تحبس فقاعات الهواء فينتفخ الخبز.", en: "Kneading builds a stretchy net in the dough that traps air bubbles so bread rises." } },
      { text: { ar: "غطِّ العجين واتركه في مكان دافئ حتى يتخمر وينتفخ", en: "Cover the dough and leave it somewhere warm until it ferments and rises" },
        why: { ar: "الخميرة تصنع فقاعات غاز تنفخ العجين وتجعله خفيفاً.", en: "Yeast makes gas bubbles that puff up the dough and make it light." } },
      { text: { ar: "شكّل أرغفة الخبز واتركها ترتاح قليلاً قبل الخبز", en: "Shape the loaves and let them rest a little before baking" },
        why: { ar: "الراحة القصيرة تجعل الرغيف ينتفخ مرة أخرى فيصبح أخف بعد الخبز.", en: "A short rest lets the loaf rise again so it is lighter after baking." } },
      { text: { ar: "اخبز في فرن ساخن بإشراف شخص بالغ حتى يصبح الخبز ذهبياً، ثم اتركه يبرد قليلاً", en: "Bake in a hot oven with an adult supervising until the bread is golden, then let it cool a little" },
        why: { ar: "الفرن الساخن خطر على الأطفال، واللون الذهبي علامة نضج الخبز.", en: "A hot oven is dangerous for children, and a golden colour shows the bread is baked." } }
    ],
    quiz: [
      { q: { ar: "ما الذي يجعل العجين ينتفخ ويكبر؟", en: "What makes dough puff up and grow?" },
        options: { ar: ["الملح", "فقاعات الغاز التي تصنعها الخميرة", "الماء البارد", "الدقيق وحده"], en: ["Salt", "Gas bubbles made by the yeast", "Cold water", "Flour alone"] }, correct: 1,
        why: { ar: "الخميرة كائن حي صغير يصنع غازاً تنتفخ به فقاعات داخل العجين.", en: "Yeast is a tiny living thing that makes gas, puffing up bubbles inside the dough." } },
      { q: { ar: "كيف نعرف أن الخبز نضج في الفرن؟", en: "How do we know bread is baked in the oven?" },
        options: { ar: ["يصبح قشره ذهبياً ويصدر صوتاً أجوف عند النقر عليه", "يبقى أبيض وطرياً كالعجين", "يذوب في الصينية", "لا يتغير أبداً"], en: ["Its crust turns golden and it sounds hollow when tapped", "It stays white and soft like dough", "It melts in the tray", "It never changes"] }, correct: 0,
        why: { ar: "القشرة الذهبية والصوت الأجوف علامتان على أن الخبز نضج من الداخل.", en: "A golden crust and a hollow sound are signs the bread is baked inside." } },
      { q: { ar: "يمكن للأطفال استعمال الفرن الساخن وحدهم دون إشراف بالغ.", en: "Children may use a hot oven alone without an adult supervising." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "الفرن الساخن قد يحرق بسرعة، فلا نقترب منه إلا بإشراف شخص بالغ.", en: "A hot oven can burn quickly, so we only go near it with an adult supervising." } },
      { q: { ar: "لماذا نغطي العجين أثناء تخمره؟", en: "Why do we cover dough while it rises?" },
        options: { ar: ["ليختبئ عنا", "ليبقى دافئاً ورطباً فلا يجف سطحه", "ليصبح أثقل", "لا سبب"], en: ["So it hides from us", "To keep it warm and moist so its surface does not dry", "To make it heavier", "No reason"] }, correct: 1,
        why: { ar: "الدفء والرطوبة يساعدان الخميرة على العمل وينفخان العجين جيداً.", en: "Warmth and moisture help the yeast work and puff the dough up well." } }
    ]
  },
  {
    id: "calligrapher", icon: "✒️", category: "hobbies",
    name: { ar: "الخطاط", en: "Calligrapher" },
    sub: { ar: "فن الخط العربي الجميل", en: "The beautiful art of Arabic calligraphy" },
    badge: { icon: "✒️", name: { ar: "شارة الخطاط", en: "Calligrapher Badge" } },
    quiz: [
      { q: { ar: "ما الأداة التقليدية التي يكتب بها الخطاط العربي؟", en: "What is the traditional tool an Arabic calligrapher writes with?" },
        options: { ar: ["قلم القصب المقطوع بزاوية", "فرشاة أسنان", "عصا خشبية سميكة", "إصبع اليد"], en: ["A reed pen cut at an angle", "A toothbrush", "A thick wooden stick", "A finger"] }, correct: 0,
        why: { ar: "طرف قلم القصب المائل يصنع الخطوط السميكة والرفيعة التي تميز الخط العربي.", en: "The slanted tip of the reed pen makes the thick and thin strokes that mark Arabic calligraphy." } },
      { q: { ar: "أي خط عربي واضح وسهل القراءة ويُستعمل في الكتب والمصاحف المطبوعة؟", en: "Which Arabic script is clear, easy to read and used in printed books?" },
        options: { ar: ["خط النسخ", "خط الثلث", "الخط الديواني", "خط الرقعة"], en: ["Naskh script", "Thuluth script", "Diwani script", "Ruq'ah script"] }, correct: 0,
        why: { ar: "خط النسخ واضح الحروف، لذلك اختير لطباعة الكتب ليقرأه الجميع بسهولة.", en: "Naskh letters are clear, so it was chosen for printed books everyone can read easily." } },
      { q: { ar: "أي خط كبير مزخرف نراه غالباً على جدران المساجد واللوحات الفنية؟", en: "Which large, decorated script do we often see on mosque walls and artworks?" },
        options: { ar: ["خط الثلث", "خط النسخ", "خط الرقعة", "الخط المغربي"], en: ["Thuluth script", "Naskh script", "Ruq'ah script", "Maghrebi script"] }, correct: 0,
        why: { ar: "خط الثلث كبير وجميل الزخرفة، فيليق بالعناوين واللوحات والجدران.", en: "Thuluth is large and beautifully decorated, suiting titles, artworks and walls." } },
      { q: { ar: "ما الذي يحتاجه الخطاط ليتحسن خطه؟", en: "What does a calligrapher need to improve his writing?" },
        options: { ar: ["السرعة القصوى دائماً", "الصبر والتدريب المنتظم وجلسة صحيحة مريحة", "الكتابة دون النظر", "قلم أغلى فقط"], en: ["Always maximum speed", "Patience, regular practice and a correct, comfortable posture", "Writing without looking", "Only a more expensive pen"] }, correct: 1,
        why: { ar: "الخط الجميل يأتي بالتدريب البطيء المنتظم، لا بالسرعة والعجلة.", en: "Beautiful writing comes from slow, regular practice, not from speed and hurry." } },
      { q: { ar: "كيف يحافظ الخطاط على أدواته؟", en: "How does a calligrapher look after his tools?" },
        options: { ar: ["يترك الحبر مفتوحاً حتى يجف", "ينظف القلم بعد الاستعمال ويغلق علبة الحبر", "يرمي القلم في الماء", "يكسر طرف القلم كل يوم"], en: ["Leaves the ink open until it dries", "Cleans the pen after use and closes the ink pot", "Throws the pen in water", "Breaks the pen tip every day"] }, correct: 1,
        why: { ar: "تنظيف القلم وإغلاق الحبر يحفظان الأدوات جاهزة للكتابة الجميلة كل مرة.", en: "Cleaning the pen and closing the ink keep the tools ready for beautiful writing every time." } },
      { q: { ar: "الخط الديواني خط منحني مزخرف كانت تُكتب به رسائل الدواوين قديماً.", en: "Diwani is a curved, decorated script once used for official court letters." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "حروفه المنحنية المتداخلة جعلته خطاً فنياً مشهوراً في الرسائل الرسمية.", en: "Its curved, interwoven letters made it a famous artistic script for official letters." } }
    ]
  },
  {
    id: "geographer", icon: "🗺️", category: "nature",
    name: { ar: "الجغرافي", en: "Geographer" },
    sub: { ar: "اكتشف جغرافيا الجزائر الجميلة", en: "Discover the beautiful geography of Algeria" },
    badge: { icon: "🗺️", name: { ar: "شارة الجغرافي", en: "Geographer Badge" } },
    quiz: [
      { q: { ar: "ما عاصمة الجزائر؟", en: "What is the capital of Algeria?" },
        options: { ar: ["وهران", "الجزائر العاصمة", "قسنطينة", "عنابة"], en: ["Oran", "Algiers", "Constantine", "Annaba"] }, correct: 1,
        why: { ar: "الجزائر العاصمة مدينة ساحلية على البحر الأبيض المتوسط وهي عاصمة البلاد.", en: "Algiers is a coastal city on the Mediterranean Sea and the country's capital." } },
      { q: { ar: "أي بحر يطل على شمال الجزائر؟", en: "Which sea lies north of Algeria?" },
        options: { ar: ["البحر الأحمر", "بحر قزوين", "البحر الأبيض المتوسط", "المحيط الأطلسي"], en: ["The Red Sea", "The Caspian Sea", "The Mediterranean Sea", "The Atlantic Ocean"] }, correct: 2,
        why: { ar: "ساحل الجزائر الشمالي الطويل يطل على البحر الأبيض المتوسط.", en: "Algeria's long northern coast faces the Mediterranean Sea." } },
      { q: { ar: "ما أكبر صحراء حارة في العالم وتغطي جنوب الجزائر؟", en: "What is the largest hot desert in the world, covering southern Algeria?" },
        options: { ar: ["الصحراء الكبرى", "صحراء غوبي", "صحراء الربع الخالي", "الصحراء القطبية"], en: ["The Sahara", "The Gobi Desert", "The Empty Quarter", "The polar desert"] }, correct: 0,
        why: { ar: "الصحراء الكبرى تمتد عبر شمال أفريقيا، وجنوب الجزائر جزء كبير منها.", en: "The Sahara stretches across North Africa, and southern Algeria is a large part of it." } },
      { q: { ar: "ما اسم سلسلة الجبال الشهيرة في شمال الجزائر؟", en: "What is the famous mountain range in northern Algeria?" },
        options: { ar: ["جبال الألب", "جبال الأطلس", "جبال الهيمالايا", "جبال الأنديز"], en: ["The Alps", "The Atlas Mountains", "The Himalayas", "The Andes"] }, correct: 1,
        why: { ar: "جبال الأطلس تمتد عبر شمال الجزائر وتفصل الساحل عن الهضاب والصحراء.", en: "The Atlas Mountains stretch across northern Algeria, separating the coast from the highlands and desert." } },
      { q: { ar: "الجزائر هي أكبر بلد في أفريقيا من حيث المساحة.", en: "Algeria is the largest country in Africa by area." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "مساحة الجزائر الشاسعة تجعلها أكبر بلد أفريقي وعربي من حيث المساحة.", en: "Algeria's vast area makes it the largest African and Arab country by area." } },
      { q: { ar: "ماذا نسمي المكان الأخضر في الصحراء حيث يوجد الماء ونخيل التمر؟", en: "What do we call a green place in the desert with water and date palms?" },
        options: { ar: ["الواحة", "الجزيرة", "القمة", "الخليج"], en: ["An oasis", "An island", "A summit", "A gulf"] }, correct: 0,
        why: { ar: "الواحة مكان فيه ماء جوفي أو عين، فتنمو حوله النخيل والنباتات وسط الرمال.", en: "An oasis has groundwater or a spring, so palms and plants grow around it amid the sand." } }
    ]
  }
]);
