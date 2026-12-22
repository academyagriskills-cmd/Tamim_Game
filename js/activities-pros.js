/* Extra profession activities: firefighter, climber, pilot, mechanic.
   All text bilingual (ar/en), every explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "firefighter", icon: "🚒", category: "safety",
    name: { ar: "رجل الإطفاء", en: "Firefighter" },
    sub: { ar: "السلامة من الحريق والتصرف الصحيح", en: "Fire safety and doing the right thing" },
    badge: { icon: "🚒", name: { ar: "شارة رجل الإطفاء", en: "Firefighter Badge" } },
    quiz: [
      { q: { ar: "اشتعلت ملابسك لا قدر الله. ماذا تفعل؟", en: "If your clothes catch fire, God forbid, what do you do?" },
        options: { ar: ["أركض بسرعة", "أتوقف وأسقط أرضاً وأتدحرج حتى تنطفئ النار", "ألوح بيديّ", "أختبئ تحت السرير"], en: ["Run fast", "Stop, drop to the ground and roll until the fire is out", "Wave my arms", "Hide under the bed"] }, correct: 1,
        why: { ar: "قاعدة «توقف، اسقط، تدحرج»: الركض يزيد النار، والتدحرج يخنقها.", en: "The 'stop, drop and roll' rule: running feeds the fire, rolling smothers it." } },
      { q: { ar: "كيف نتحرك في مكان مليء بالدخان؟", en: "How do we move through a place full of smoke?" },
        options: { ar: ["نقف ونركض ورأسنا عالٍ", "نزحف منخفضين قريباً من الأرض", "نتنفس بعمق من الدخان", "نغلق عيوننا ونقف مكاننا"], en: ["Stand and run with our heads high", "Crawl low, close to the floor", "Breathe the smoke deeply", "Close our eyes and stand still"] }, correct: 1,
        why: { ar: "الدخان يصعد إلى الأعلى، فالهواء قرب الأرض أنقى وأسهل للتنفس.", en: "Smoke rises, so the air near the floor is cleaner and easier to breathe." } },
      { q: { ar: "رأيت حريقاً صغيراً في المطبخ. ما أول تصرف؟", en: "You see a small fire in the kitchen. What is the first action?" },
        options: { ar: ["أختبئ ولا أخبر أحداً", "أبتعد وأخبر شخصاً بالغاً فوراً لطلب الحماية المدنية", "ألعب بالماء قرب الكهرباء", "أفتح كل النوافذ وأبقى بجانب النار"], en: ["Hide and tell nobody", "Move away and tell an adult at once to call civil protection", "Play with water near electricity", "Open all windows and stay beside the fire"] }, correct: 1,
        why: { ar: "إخبار البالغين بسرعة وطلب الحماية المدنية ينقذ الأرواح والممتلكات.", en: "Telling adults quickly and calling civil protection saves lives and property." } },
      { q: { ar: "خرجت من بيت يحترق ونسيت لعبتك بالداخل. ماذا تفعل؟", en: "You got out of a burning house and left your toy inside. What do you do?" },
        options: { ar: ["أعود بسرعة لآخذها", "لا أعود أبداً وأخبر رجال الإطفاء", "أرسل أخي الصغير", "أدخل من النافذة"], en: ["Go back quickly to fetch it", "Never go back, and tell the firefighters", "Send my little brother", "Climb in through the window"] }, correct: 1,
        why: { ar: "لا شيء أغلى من حياتك، ورجال الإطفاء مدربون ومجهزون للدخول بأمان.", en: "Nothing is worth more than your life, and firefighters are trained and equipped to enter safely." } },
      { q: { ar: "أين يجب أن تكون أعواد الثقاب والولاعات في البيت؟", en: "Where should matches and lighters be kept at home?" },
        options: { ar: ["في متناول الأطفال", "بعيداً عن الأطفال وفي مكان يعرفه البالغون", "قرب الستائر", "تحت الوسادة"], en: ["Within children's reach", "Away from children, in a place adults know", "Near the curtains", "Under the pillow"] }, correct: 1,
        why: { ar: "اللعب بالنار من أخطر أسباب الحرائق، فأدوات الإشعال للبالغين فقط.", en: "Playing with fire is among the most dangerous causes of fires; ignition tools are for adults only." } },
      { q: { ar: "عند سماع إنذار الحريق نخرج بهدوء من أقرب مخرج آمن دون استعمال المصعد.", en: "When we hear a fire alarm we leave calmly by the nearest safe exit without using the lift." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "المصعد قد يتوقف أو يمتلئ بالدخان، فالدرج هو الطريق الآمن.", en: "A lift may stop or fill with smoke, so the stairs are the safe way out." } }
    ]
  },
  {
    id: "climber", icon: "🧗", category: "safety",
    name: { ar: "المتسلق", en: "Climber" },
    sub: { ar: "تسلق آمن مع المدرب والمعدات", en: "Safe climbing with an instructor and gear" },
    badge: { icon: "🧗", name: { ar: "شارة المتسلق", en: "Climber Badge" } },
    quiz: [
      { q: { ar: "متى يجوز للكشاف أن يتسلق جداراً أو صخرة عالية؟", en: "When may a scout climb a high wall or rock?" },
        options: { ar: ["وحده في أي وقت", "مع مدرب مختص ومعدات سلامة مفحوصة", "مع الأصدقاء دون بالغ", "في الليل سراً"], en: ["Alone at any time", "With a qualified instructor and checked safety gear", "With friends and no adult", "At night in secret"] }, correct: 1,
        why: { ar: "التسلق رياضة جميلة لكنها تحتاج إشراف مدرب ومعدات سليمة دائماً.", en: "Climbing is a beautiful sport, but it always needs an instructor's supervision and sound gear." } },
      { q: { ar: "ما فائدة الخوذة في التسلق؟", en: "What is the helmet for in climbing?" },
        options: { ar: ["للتباهي", "حماية الرأس من الصخور الصغيرة الساقطة والصدمات", "للدفء فقط", "لإخفاء الشعر"], en: ["For showing off", "Protecting the head from small falling rocks and bumps", "Only for warmth", "For hiding hair"] }, correct: 1,
        why: { ar: "حصاة صغيرة ساقطة من علو قد تجرح، والخوذة تحمي رأسك.", en: "A small stone falling from height can injure; the helmet protects your head." } },
      { q: { ar: "قبل بدء التسلق، ماذا يفعل المدرب؟", en: "Before climbing starts, what does the instructor do?" },
        options: { ar: ["يبدأ فوراً دون فحص", "يفحص الحزام والحبل والعقد ويتأكد من سلامتها", "يطلب من الجميع الركض", "يطفئ الأنوار"], en: ["Starts at once without checking", "Checks the harness, rope and knots and makes sure they are safe", "Asks everyone to run", "Turns off the lights"] }, correct: 1,
        why: { ar: "فحص المعدات قبل التسلق يمنع الحوادث، فالحبل والحزام خط حياتك.", en: "Checking gear before climbing prevents accidents: rope and harness are your lifeline." } },
      { q: { ar: "بدأ المطر والبرق أثناء نشاط تسلق في الجبل. ماذا نفعل؟", en: "Rain and lightning start during a mountain climbing activity. What do we do?" },
        options: { ar: ["نكمل التسلق بسرعة", "نتوقف وننزل بأمان مع المدرب إلى مكان آمن", "نقف تحت شجرة عالية", "نمسك الحبل المعدني وننتظر"], en: ["Keep climbing quickly", "Stop and descend safely with the instructor to a safe place", "Stand under a tall tree", "Hold the metal cable and wait"] }, correct: 1,
        why: { ar: "الصخر المبلل زلق والبرق خطر في الأماكن العالية، فالسلامة أولاً.", en: "Wet rock is slippery and lightning is dangerous in high places, so safety comes first." } },
      { q: { ar: "أثناء التسلق، أين يجب أن يقف زملاؤك المتفرجون؟", en: "While climbing, where should your watching teammates stand?" },
        options: { ar: ["تحت المتسلق مباشرة", "بعيداً عن أسفل الجدار حتى لا تسقط عليهم حجارة", "على الحبل", "فوق الجدار"], en: ["Directly under the climber", "Away from the foot of the wall so stones cannot fall on them", "On the rope", "On top of the wall"] }, correct: 1,
        why: { ar: "قد تسقط حجارة صغيرة أثناء التسلق، فالوقوف بعيداً يحمي الجميع.", en: "Small stones may fall during climbing, so standing back protects everyone." } },
      { q: { ar: "نتسلق فقط في الأماكن المخصصة والمسموحة، ولا نتسلق الأسوار والأسطح.", en: "We climb only in designated, permitted places, never on fences and roofs." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الأماكن المخصصة مجهزة وآمنة، أما الأسوار والأسطح فخطر وغير مسموحة.", en: "Designated places are equipped and safe, while fences and roofs are dangerous and not allowed." } }
    ]
  },
  {
    id: "pilot", icon: "✈️", category: "hobbies",
    name: { ar: "الطيار", en: "Pilot" },
    sub: { ar: "كيف تطير الطائرة وسلامة السفر", en: "How planes fly and travel safety" },
    badge: { icon: "✈️", name: { ar: "شارة الطيار", en: "Pilot Badge" } },
    quiz: [
      { q: { ar: "ما الذي يرفع الطائرة في الهواء؟", en: "What lifts an aeroplane into the air?" },
        options: { ar: ["أجنحتها التي تولد قوة الرفع عند مرور الهواء فوقها وتحتها", "عجلاتها", "نوافذها", "لونها الأبيض"], en: ["Its wings, which create lift as air flows over and under them", "Its wheels", "Its windows", "Its white colour"] }, correct: 0,
        why: { ar: "شكل الجناح يجعل الهواء يرفع الطائرة إلى الأعلى حين تتحرك بسرعة.", en: "The wing's shape makes the air lift the plane upward as it moves fast." } },
      { q: { ar: "ماذا يفعل الطيار قبل كل رحلة؟", en: "What does the pilot do before every flight?" },
        options: { ar: ["ينام في الطائرة", "يفحص الطائرة والطقس وخطة الرحلة", "يختار الركاب", "يدهن الطائرة"], en: ["Sleeps in the plane", "Checks the aircraft, the weather and the flight plan", "Chooses the passengers", "Paints the plane"] }, correct: 1,
        why: { ar: "الفحص الدقيق قبل الإقلاع هو سر سلامة الطيران.", en: "Careful checks before take-off are the secret of flight safety." } },
      { q: { ar: "لماذا نربط حزام الأمان في الطائرة؟", en: "Why do we fasten the seat belt in a plane?" },
        options: { ar: ["للزينة", "ليحمينا عند الاهتزاز أو التوقف المفاجئ", "لننام أفضل", "لأنه ثقيل"], en: ["For decoration", "To protect us during turbulence or a sudden stop", "To sleep better", "Because it is heavy"] }, correct: 1,
        why: { ar: "الحزام يثبتك في مقعدك إذا اهتزت الطائرة فجأة بسبب الهواء.", en: "The belt holds you in your seat if the plane suddenly shakes in the air." } },
      { q: { ar: "أين يجلس الطيار ويقود الطائرة؟", en: "Where does the pilot sit and fly the plane?" },
        options: { ar: ["في ذيل الطائرة", "في قمرة القيادة في مقدمة الطائرة", "على الجناح", "في المطبخ"], en: ["In the tail of the plane", "In the cockpit at the front of the plane", "On the wing", "In the kitchen"] }, correct: 1,
        why: { ar: "في قمرة القيادة توجد أدوات التحكم والشاشات التي تساعد الطيار.", en: "The cockpit holds the controls and screens that help the pilot." } },
      { q: { ar: "كيف تتصرف في المطار مع أسرتك؟", en: "How do you behave at the airport with your family?" },
        options: { ar: ["أركض بعيداً وحدي", "أبقى قريباً من أسرتي وأتبع تعليمات الموظفين واللافتات", "أدخل الأماكن الممنوعة", "أصرخ في القاعة"], en: ["Run far away alone", "Stay close to my family and follow staff instructions and signs", "Enter forbidden areas", "Shout in the hall"] }, correct: 1,
        why: { ar: "المطار مكان كبير ومزدحم، والبقاء مع الأسرة واتباع التعليمات يحميك.", en: "An airport is big and crowded; staying with family and following instructions keeps you safe." } },
      { q: { ar: "تحتاج الطائرة إلى مدرج طويل لتقلع وتهبط بأمان.", en: "An aeroplane needs a long runway to take off and land safely." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "على المدرج تكتسب الطائرة سرعتها حتى ترفعها أجنحتها في الهواء.", en: "On the runway the plane gains speed until its wings lift it into the air." } }
    ]
  },
  {
    id: "mechanic", icon: "🔧", category: "camp",
    name: { ar: "الميكانيكي", en: "Mechanic" },
    sub: { ar: "إصلاح الدراجة والعناية بها", en: "Repairing and caring for a bicycle" },
    badge: { icon: "🔧", name: { ar: "شارة الميكانيكي", en: "Mechanic Badge" } },
    steps: [
      { text: { ar: "افحص الإطارات: هل فيها هواء كافٍ وهل فيها ثقب؟", en: "Check the tyres: enough air, and any puncture?" },
        why: { ar: "الإطار المنفوخ جيداً يجعل القيادة سهلة ويحمي العجلة.", en: "A well-inflated tyre makes riding easy and protects the wheel." } },
      { text: { ar: "افحص الفرامل واضغطها لتتأكد أنها توقف العجلة", en: "Check the brakes and squeeze them to be sure they stop the wheel" },
        why: { ar: "فرامل سليمة تعني توقفاً آمناً عند الحاجة.", en: "Sound brakes mean a safe stop when you need it." } },
      { text: { ar: "افحص السلسلة ونظفها وضع عليها قليلاً من الزيت", en: "Check the chain, clean it and add a little oil" },
        why: { ar: "السلسلة النظيفة المزيتة تدور بسلاسة ولا تصدأ.", en: "A clean, oiled chain turns smoothly and does not rust." } },
      { text: { ar: "شد البراغي المرتخية بالمفتاح المناسب دون إفراط", en: "Tighten loose bolts with the right spanner, without overdoing it" },
        why: { ar: "البرغي المرتخي خطر، والشد الزائد قد يكسر القطعة.", en: "A loose bolt is a danger, and over-tightening can break the part." } },
      { text: { ar: "إذا كان الإطار مثقوباً، أصلحه مع شخص بالغ أو عند مصلح الدراجات", en: "If the tyre is punctured, repair it with an adult or at a bike shop" },
        why: { ar: "إصلاح الثقب يحتاج أدوات وخبرة، ومساعدة البالغ تجعله آمناً وصحيحاً.", en: "Fixing a puncture needs tools and experience; an adult's help makes it safe and correct." } },
      { text: { ar: "جرّب الدراجة في مكان آمن خالٍ قبل الخروج إلى الطريق", en: "Test the bicycle in a safe, empty place before going on the road" },
        why: { ar: "التجربة القصيرة تكشف أي مشكلة قبل أن تصبح خطراً في الطريق.", en: "A short test reveals any problem before it becomes a danger on the road." } }
    ],
    quiz: [
      { q: { ar: "ماذا يحدث إذا ركبت دراجة بفرامل ضعيفة؟", en: "What happens if you ride a bicycle with weak brakes?" },
        options: { ar: ["تصبح أسرع", "قد لا تتوقف في الوقت المناسب وتقع حادثة", "لا شيء", "تصبح أخف"], en: ["It becomes faster", "It may not stop in time and an accident happens", "Nothing", "It becomes lighter"] }, correct: 1,
        why: { ar: "لذلك نفحص الفرامل قبل كل خروج، فالسلامة قبل السرعة.", en: "That is why we check brakes before every ride: safety before speed." } },
      { q: { ar: "كيف نعتني بأدوات الإصلاح بعد استعمالها؟", en: "How do we care for repair tools after using them?" },
        options: { ar: ["نتركها في التراب", "ننظفها ونعيدها إلى صندوق الأدوات", "نرميها", "نخبئها في العشب"], en: ["Leave them in the dirt", "Clean them and return them to the toolbox", "Throw them away", "Hide them in the grass"] }, correct: 1,
        why: { ar: "الأدوات النظيفة المحفوظة لا تصدأ ونجدها بسرعة عند الحاجة.", en: "Clean, stored tools do not rust and are easy to find when needed." } },
      { q: { ar: "سمعت صوتاً غريباً من عجلة الدراجة أثناء القيادة. ماذا تفعل؟", en: "You hear a strange noise from the bicycle wheel while riding. What do you do?" },
        options: { ar: ["أزيد السرعة", "أتوقف في مكان آمن وأفحص الدراجة أو أخبر بالغاً", "أتجاهل الصوت دائماً", "أقفز من الدراجة وهي تتحرك"], en: ["Speed up", "Stop in a safe place and check the bike or tell an adult", "Always ignore the noise", "Jump off while it is moving"] }, correct: 1,
        why: { ar: "الصوت الغريب علامة على مشكلة صغيرة قد تكبر إن تجاهلناها.", en: "A strange noise is a sign of a small problem that can grow if ignored." } },
      { q: { ar: "غسل الدراجة وتجفيفها يحميها من الصدأ.", en: "Washing and drying a bicycle protects it from rust." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الطين والماء يسببان الصدأ، فالتنظيف والتجفيف يطيلان عمر الدراجة.", en: "Mud and water cause rust, so cleaning and drying make the bicycle last longer." } }
    ]
  }
]);
