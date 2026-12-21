/* Data for the 9 interactive scout activities. All text bilingual (ar/en),
   every mistake explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = [
  {
    id: "fire", icon: "🔥",
    name: { ar: "إشعال نار المخيم", en: "Lighting the Campfire" },
    steps: [
      { text: { ar: "اختر مكاناً آمناً بعيداً عن الخيام والأشجار، وتأكد من إذن القائد واتجاه الريح", en: "Choose a safe spot away from tents and trees, check the leader's permission and the wind" },
        why: { ar: "الشرارات تطير مع الريح، فالمكان البعيد عن الخيام والأشجار يمنع انتشار النار.", en: "Sparks fly with the wind, so a spot far from tents and trees stops fire spreading." } },
      { text: { ar: "نظّف الأرض من الأوراق الجافة واصنع دائرة من الحجارة", en: "Clear the ground of dry leaves and make a ring of stones" },
        why: { ar: "دائرة الحجارة تحصر النار في مكانها وتمنعها من الزحف إلى العشب الجاف.", en: "A stone ring keeps the fire in its place and stops it creeping into dry grass." } },
      { text: { ar: "اجمع الحطب مرتباً: مواد إشعال صغيرة، ثم عيدان، ثم جذوع، وضع دلو ماء قريباً", en: "Gather wood in order: tinder, then sticks, then logs, and put a bucket of water nearby" },
        why: { ar: "الماء يجب أن يكون جاهزاً قبل الإشعال، لا أن نبحث عنه عند الحاجة إليه.", en: "Water must be ready before lighting, not searched for when it is suddenly needed." } },
      { text: { ar: "ابنِ هرماً صغيراً: مواد الإشعال في الوسط والعيدان حولها", en: "Build a small teepee: tinder in the middle, sticks around it" },
        why: { ar: "الهواء يصعد داخل الهرم فيساعد اللهب الصغير على النمو.", en: "Air rises inside the teepee and helps the small flame grow." } },
      { text: { ar: "أشعل مواد الإشعال بعود ثقاب وأنت تحمي اللهب من الريح، وبإشراف قائد", en: "Light the tinder with a match, shielding the flame from wind, with a leader supervising" },
        why: { ar: "اللهب الأول ضعيف، وحمايته من الريح تمنعه من الانطفاء قبل أن يمسك العيدان.", en: "The first flame is weak, and shielding it stops it dying before it catches the sticks." } },
      { text: { ar: "أضف عيداناً صغيرة تدريجياً وانفخ بلطف حتى تكبر النار", en: "Add small sticks gradually and blow gently until the fire grows" },
        why: { ar: "الجذوع الكبيرة دفعة واحدة تخنق اللهب الصغير، أما العيدان فتغذيه خطوة خطوة.", en: "Big logs at once smother a small flame, while sticks feed it step by step." } },
      { text: { ar: "أبقِ النار صغيرة ولا تتركها دون مراقبة أبداً", en: "Keep the fire small and never leave it unattended" },
        why: { ar: "نار صغيرة مراقبة آمنة، أما نار متروكة فقد تنشرها هبة ريح واحدة.", en: "A small watched fire is safe, but an abandoned one can be spread by a single gust." } },
      { text: { ar: "أطفئ النار بالماء، وحرّك الرماد، وتأكد أنه بارد تماماً قبل المغادرة", en: "Put the fire out with water, stir the ashes, and check they are completely cold before leaving" },
        why: { ar: "الجمر المخفي تحت الرماد قد يشتعل من جديد، فلا نغادر حتى يبرد كل شيء.", en: "Embers hidden under ash can flare up again, so we never leave until everything is cold." } }
    ]
  },
  {
    id: "knots", icon: "🪢",
    name: { ar: "العقد الكشفية", en: "Scout Knots" },
    learn: [
      { svg: "reef", name: { ar: "العقدة المربعة (الأفقية)", en: "Reef (square) knot" },
        use: { ar: "تربط حبلين من نفس السماكة، مثل ربط منديل أو ضمادة.", en: "Joins two ropes of the same thickness, like tying a scarf or a bandage." } },
      { svg: "bowline", name: { ar: "عقدة البولين (الكرسي)", en: "Bowline" },
        use: { ar: "تصنع حلقة ثابتة لا تضيق، مفيدة في الإنقاذ وربط الحبل حول الخصر.", en: "Makes a fixed loop that does not tighten, useful for rescue and tying a rope around the waist." } },
      { svg: "clove", name: { ar: "عقدة الوتد (القرنفلية)", en: "Clove hitch" },
        use: { ar: "تربط الحبل بعمود أو وتد، وتبدأ بها الربطات الكشفية غالباً.", en: "Attaches a rope to a pole or peg, and often starts scout lashings." } },
      { svg: "figure8", name: { ar: "عقدة الرقم ثمانية", en: "Figure-eight knot" },
        use: { ar: "عقدة مانعة في نهاية الحبل حتى لا ينزلق من ثقب أو بكرة.", en: "A stopper knot at a rope's end so it cannot slip through a hole or pulley." } }
    ],
    quiz: [
      { q: { ar: "أي عقدة تصنع حلقة ثابتة لا تضيق حول الخصر في الإنقاذ؟", en: "Which knot makes a fixed loop that does not tighten around the waist in a rescue?" },
        options: { ar: ["العقدة المربعة", "عقدة البولين", "عقدة الوتد", "عقدة الرقم ثمانية"], en: ["Reef knot", "Bowline", "Clove hitch", "Figure-eight"] }, correct: 1,
        why: { ar: "حلقة البولين ثابتة الحجم، فلا تخنق من حول خصره الحبل.", en: "The bowline loop keeps its size, so it does not squeeze the person wearing it." } },
      { q: { ar: "لربط حبلين من نفس السماكة نستعمل غالباً:", en: "To join two ropes of the same thickness we usually use:" },
        options: { ar: ["العقدة المربعة", "عقدة البولين", "عقدة الوتد", "الربطة المعينية"], en: ["Reef knot", "Bowline", "Clove hitch", "Diagonal lashing"] }, correct: 0,
        why: { ar: "العقدة المربعة مسطحة ومتوازنة، فتربط حبلين متساويين دون انزلاق.", en: "The reef knot lies flat and balanced, joining two equal ropes without slipping." } },
      { q: { ar: "ما الفرق بين الربطة المربعة والربطة المعينية؟", en: "What is the difference between square and diagonal lashing?" },
        options: { ar: ["لا فرق بينهما", "المربعة لخشبتين متعامدتين، والمعينية لخشبتين بزاوية مختلفة", "المعينية للحبال فقط", "المربعة أسرع دائماً"], en: ["There is no difference", "Square joins perpendicular poles, diagonal joins poles at an angle", "Diagonal is only for ropes", "Square is always faster"] }, correct: 1,
        why: { ar: "العقدة المربعة تربط خشبتين متعامدتين، أما المعينية فبزاوية مختلفة.", en: "Square lashing joins two perpendicular poles, diagonal lashing joins poles at an angle." } },
      { q: { ar: "بأي عقدة نبدأ غالباً ربط الحبل بعمود؟", en: "With which knot do we usually start attaching a rope to a pole?" },
        options: { ar: ["عقدة الرقم ثمانية", "العقدة المربعة", "عقدة الوتد", "عقدة البولين"], en: ["Figure-eight", "Reef knot", "Clove hitch", "Bowline"] }, correct: 2,
        why: { ar: "عقدة الوتد تمسك العمود بسرعة وتثبّت بداية الربطة.", en: "The clove hitch grips the pole quickly and anchors the start of a lashing." } },
      { q: { ar: "عقدة الرقم ثمانية في نهاية الحبل تمنع انزلاقه من ثقب.", en: "A figure-eight knot at a rope's end stops it slipping through a hole." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "هي عقدة مانعة كبيرة الحجم، فتقف عند الثقب ولا تمر منه.", en: "It is a bulky stopper knot, so it catches at the hole and cannot pass through." } },
      { q: { ar: "بعد إنهاء أي ربطة كشفية، ما الخطوة الذكية؟", en: "After finishing any scout lashing, what is the smart step?" },
        options: { ar: ["قطع طرف الحبل الزائد فوراً", "شدّ الربطة واختبار ثباتها قبل الاستعمال", "رشّها بالماء", "تركها دون فحص"], en: ["Cut the spare rope end at once", "Tighten the lashing and test it before use", "Spray it with water", "Leave it unchecked"] }, correct: 1,
        why: { ar: "اختبار الربطة قبل تحميلها يكشف أي ارتخاء وهي ما تزال آمنة للإصلاح.", en: "Testing a lashing before loading it reveals looseness while it is still safe to fix." } }
    ]
  },
  {
    id: "compass", icon: "🧭",
    name: { ar: "البوصلة والاتجاهات", en: "Compass & Directions" },
    directions: [
      { id: "N",  name: { ar: "الشمال", en: "North" },       why: { ar: "إبرة البوصلة تشير دائماً إلى الشمال، فهو مرجعنا لبقية الاتجاهات.", en: "The compass needle always points north, so it is our reference for all other directions." } },
      { id: "NE", name: { ar: "الشمال الشرقي", en: "North-East" }, why: { ar: "الشمال الشرقي يقع في المنتصف تماماً بين الشمال والشرق.", en: "North-east sits exactly halfway between north and east." } },
      { id: "E",  name: { ar: "الشرق", en: "East" },         why: { ar: "الشرق هو جهة شروق الشمس في الصباح.", en: "East is where the sun rises in the morning." } },
      { id: "SE", name: { ar: "الجنوب الشرقي", en: "South-East" }, why: { ar: "الجنوب الشرقي يقع في المنتصف تماماً بين الجنوب والشرق.", en: "South-east sits exactly halfway between south and east." } },
      { id: "S",  name: { ar: "الجنوب", en: "South" },       why: { ar: "الجنوب عكس الشمال تماماً، فإذا واجهت الشمال كان الجنوب خلفك.", en: "South is exactly opposite north: face north and south is behind you." } },
      { id: "SW", name: { ar: "الجنوب الغربي", en: "South-West" }, why: { ar: "الجنوب الغربي يقع في المنتصف تماماً بين الجنوب والغرب.", en: "South-west sits exactly halfway between south and west." } },
      { id: "W",  name: { ar: "الغرب", en: "West" },         why: { ar: "الغرب هو جهة غروب الشمس في المساء.", en: "West is where the sun sets in the evening." } },
      { id: "NW", name: { ar: "الشمال الغربي", en: "North-West" }, why: { ar: "الشمال الغربي يقع في المنتصف تماماً بين الشمال والغرب.", en: "North-west sits exactly halfway between north and west." } }
    ]
  },
  {
    id: "packing", icon: "🎒",
    name: { ar: "حقيبة المخيم", en: "Camp Packing" },
    items: [
      { icon: "💧", useful: true,  name: { ar: "قارورة ماء", en: "Water bottle" }, why: { ar: "الماء ضروري للشرب والترطيب طوال يوم المخيم.", en: "Water is essential for drinking and staying hydrated all camp day." } },
      { icon: "⛺", useful: true,  name: { ar: "خيمة", en: "Tent" }, why: { ar: "الخيمة مأواك للنوم والحماية من الريح والمطر.", en: "The tent is your shelter for sleeping and protection from wind and rain." } },
      { icon: "🔦", useful: true,  name: { ar: "مصباح يدوي", en: "Torch" }, why: { ar: "المصباح ينير طريقك ليلاً في المخيم بأمان.", en: "A torch lights your way safely around camp at night." } },
      { icon: "🩹", useful: true,  name: { ar: "حقيبة إسعافات", en: "First aid kit" }, why: { ar: "حقيبة الإسعافات تعالج الجروح والخدوش الصغيرة فوراً.", en: "A first aid kit treats small cuts and scrapes right away." } },
      { icon: "🧢", useful: true,  name: { ar: "قبعة شمس", en: "Sun hat" }, why: { ar: "القبعة تحمي رأسك من الشمس وضربة الحر.", en: "A hat protects your head from the sun and heatstroke." } },
      { icon: "🥾", useful: true,  name: { ar: "حذاء متين", en: "Sturdy shoes" }, why: { ar: "الحذاء المتين يحمي قدميك في المشي على الأرض الوعرة.", en: "Sturdy shoes protect your feet when walking on rough ground." } },
      { icon: "🧥", useful: true,  name: { ar: "معطف مطر", en: "Raincoat" }, why: { ar: "معطف المطر يبقيك جافاً ودافئاً إذا تغير الطقس فجأة.", en: "A raincoat keeps you dry and warm if the weather suddenly changes." } },
      { icon: "🧭", useful: true,  name: { ar: "بوصلة وخريطة", en: "Compass and map" }, why: { ar: "البوصلة والخريطة تساعدانك على معرفة طريقك وعدم الضياع.", en: "A compass and map help you know your way and not get lost." } },
      { icon: "📺", useful: false, name: { ar: "تلفاز", en: "Television" }, why: { ar: "التلفاز ثقيل ولا كهرباء في المخيم، والطبيعة هي برنامجنا.", en: "A TV is heavy, there is no electricity at camp, and nature is our programme." } },
      { icon: "🛋️", useful: false, name: { ar: "أريكة", en: "Sofa" }, why: { ar: "الأريكة لا تُحمل في حقيبة، وكيس النوم يكفي للراحة.", en: "A sofa cannot be carried in a bag, and a sleeping bag is enough for rest." } },
      { icon: "👠", useful: false, name: { ar: "حذاء كعب عالٍ", en: "High heels" }, why: { ar: "الكعب العالي يغوص في التراب ويؤلم القدم في المشي.", en: "High heels sink into soil and hurt your feet when walking." } },
      { icon: "🍦", useful: false, name: { ar: "علبة مثلجات كبيرة", en: "Big tub of ice cream" }, why: { ar: "المثلجات تذوب بسرعة في حرارة المخيم وتلوث الحقيبة.", en: "Ice cream melts quickly in camp heat and messes up the bag." } },
      { icon: "🏺", useful: false, name: { ar: "مزهرية زجاجية", en: "Glass vase" }, why: { ar: "الزجاج ينكسر بسهولة في الحقيبة ويصبح خطراً.", en: "Glass breaks easily in a bag and becomes a danger." } },
      { icon: "🎮", useful: false, name: { ar: "جهاز ألعاب فيديو", en: "Video game console" }, why: { ar: "المخيم وقت للطبيعة والأصدقاء، لا للشاشات.", en: "Camp is time for nature and friends, not screens." } }
    ]
  },
  {
    id: "firstaid", icon: "⛑️",
    name: { ar: "الإسعافات الأولية", en: "First Aid" },
    quiz: [
      { q: { ar: "جرح صديقك في يده وينزف. ما أول ما تفعله؟", en: "Your friend cut his hand and it is bleeding. What do you do first?" },
        options: { ar: ["أضع التراب على الجرح", "أضغط على الجرح بقطعة قماش نظيفة وأرفع اليد", "أغسل الجرح بماء متسخ", "أتركه دون فعل شيء"], en: ["Put soil on the wound", "Press the wound with a clean cloth and raise the hand", "Wash it with dirty water", "Leave it and do nothing"] }, correct: 1,
        why: { ar: "الضغط المباشر ورفع اليد يبطئان النزيف حتى يتوقف.", en: "Direct pressure and raising the hand slow the bleeding until it stops." } },
      { q: { ar: "أصيب كشاف بحرق بسيط من قدر ساخن. التصرف الصحيح:", en: "A scout got a minor burn from a hot pot. The right action is:" },
        options: { ar: ["وضع الثلج مباشرة", "وضع معجون الأسنان", "تبريد الحرق بماء جارٍ فاتر عدة دقائق", "فرك الحرق بقماش خشن"], en: ["Put ice directly on it", "Put toothpaste on it", "Cool the burn under cool running water for several minutes", "Rub the burn with rough cloth"] }, correct: 2,
        why: { ar: "الماء الفاتر الجاري يبرد الجلد ويخفف الألم دون إيذاء الحرق.", en: "Cool running water cools the skin and eases pain without harming the burn." } },
      { q: { ar: "في يوم حار، شعر كشاف بدوخة وغثيان وتوقف عرقه. هذا قد يكون:", en: "On a hot day a scout feels dizzy and sick and stops sweating. This may be:" },
        options: { ar: ["ضربة حر، يحتاج ظلاً وتبريداً ومساعدة قائد فوراً", "جوعاً بسيطاً فقط", "نعاساً عادياً", "حساسية من الغبار"], en: ["Heatstroke — needs shade, cooling and a leader's help at once", "Just simple hunger", "Normal sleepiness", "A dust allergy"] }, correct: 0,
        why: { ar: "توقف العرق مع الدوخة علامة خطر، فالتبريد السريع وطلب المساعدة ينقذان المصاب.", en: "Stopped sweating with dizziness is a danger sign; fast cooling and help save the casualty." } },
      { q: { ar: "التوى كاحل صديقك في المشي. ما الأفضل؟", en: "Your friend twisted his ankle while walking. What is best?" },
        options: { ar: ["جعله يكمل المشي بسرعة", "إراحته ورفع القدم ووضع كمادة باردة ورباط", "تدليك الكاحل بقوة", "وضع ماء ساخن عليه"], en: ["Make him keep walking fast", "Rest it, raise the foot, apply a cold pack and a bandage", "Massage the ankle hard", "Put hot water on it"] }, correct: 1,
        why: { ar: "الراحة والرفع والبرودة تخفف التورم والألم في الالتواء.", en: "Rest, elevation and cold reduce swelling and pain in a sprain." } },
      { q: { ar: "عند نزيف الأنف، نميل الرأس إلى الخلف بقوة.", en: "With a nosebleed, we tilt the head far back." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "نميل الرأس قليلاً إلى الأمام ونضغط الأنف، حتى لا ينزل الدم إلى الحلق.", en: "We lean slightly forward and pinch the nose, so blood does not run down the throat." } },
      { q: { ar: "شخص فاقد للوعي لكنه يتنفس. الوضعية الآمنة حتى وصول المساعدة:", en: "A person is unconscious but breathing. The safe position until help arrives is:" },
        options: { ar: ["على ظهره ورأسه مرفوع بوسادة عالية", "وضعية الإفاقة على جانبه", "جالساً على كرسي", "على بطنه ووجهه في الأرض"], en: ["On his back with a high pillow", "The recovery position on his side", "Sitting on a chair", "Face down on the ground"] }, correct: 1,
        why: { ar: "وضعية الإفاقة تبقي مجرى الهواء مفتوحاً وتمنع الاختناق.", en: "The recovery position keeps the airway open and prevents choking." } }
    ]
  },
  {
    id: "trail", icon: "🪨",
    name: { ar: "علامات الطريق", en: "Trail Signs" },
    learn: [
      { svg: "arrow", name: { ar: "سهم من الحجارة", en: "Stone arrow" },
        use: { ar: "يعني: اتبع هذا الاتجاه، الطريق من هنا.", en: "Means: follow this direction, the way is here." } },
      { svg: "cross", name: { ar: "علامة × بالعصي", en: "Cross of sticks" },
        use: { ar: "تعني: لا تذهب من هنا، هذا الطريق خطأ.", en: "Means: do not go this way, this path is wrong." } },
      { svg: "circle", name: { ar: "دائرة حجارة ونقطة في الوسط", en: "Stone circle with a dot" },
        use: { ar: "تعني: عدنا إلى المخيم، انتهت الرحلة هنا.", en: "Means: we have gone back to camp, the trail ends here." } },
      { svg: "three", name: { ar: "ثلاث حجارة في صف", en: "Three stones in a row" },
        use: { ar: "تعني: انتظر هنا أو ابحث عن رسالة قريبة.", en: "Means: wait here, or look for a message nearby." } },
      { svg: "split", name: { ar: "سهم منقسم إلى اتجاهين", en: "Split arrow" },
        use: { ar: "يعني: انقسمت المجموعة، وكل فريق ذهب في اتجاه.", en: "Means: the group split up, each team went a different way." } }
    ],
    quiz: [
      { q: { ar: "رأيت سهماً من الحجارة على الطريق. ماذا يعني؟", en: "You see a stone arrow on the trail. What does it mean?" },
        options: { ar: ["توقف هنا", "اتبع هذا الاتجاه", "ارجع إلى المخيم", "خطر أمامك"], en: ["Stop here", "Follow this direction", "Go back to camp", "Danger ahead"] }, correct: 1,
        why: { ar: "السهم يشير دائماً إلى اتجاه الطريق الصحيح.", en: "An arrow always points along the correct way." } },
      { q: { ar: "علامة × بالعصي على مدخل طريق تعني:", en: "A cross of sticks at a path entrance means:" },
        options: { ar: ["الطريق الصحيح", "مكان للراحة", "لا تذهب من هنا", "ماء قريب"], en: ["The correct path", "A resting place", "Do not go this way", "Water nearby"] }, correct: 2,
        why: { ar: "علامة × تحذّر من الطريق الخطأ حتى لا يضيع من يأتي بعدك.", en: "The cross warns against the wrong path so those behind you do not get lost." } },
      { q: { ar: "دائرة حجارة وفي وسطها حجر صغير تعني أن الفريق عاد إلى المخيم.", en: "A stone circle with a small stone in the middle means the team went back to camp." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الدائرة والنقطة علامة انتهاء الطريق والعودة إلى نقطة البداية.", en: "The circle and dot mark the end of the trail and return to the start." } },
      { q: { ar: "ثلاث حجارة مصفوفة في صف تعني غالباً في لعبتنا:", en: "Three stones in a row usually mean in our game:" },
        options: { ar: ["اركض بسرعة", "انتظر هنا أو ابحث عن رسالة قريبة", "الطريق مغلق نهائياً", "مكان للنوم"], en: ["Run fast", "Wait here or look for a message nearby", "The path is closed forever", "A sleeping place"] }, correct: 1,
        why: { ar: "الصف القصير علامة توقف وانتباه، لا علامة اتجاه.", en: "A short row is a stop-and-look sign, not a direction sign." } },
      { q: { ar: "لماذا نترك علامات طريق أصلاً؟", en: "Why do we leave trail signs at all?" },
        options: { ar: ["للزينة فقط", "لإرشاد من يأتي بعدنا ومنع الضياع", "لإخافة الحيوانات", "لإخفاء الطريق"], en: ["Just for decoration", "To guide those behind us and prevent getting lost", "To scare animals", "To hide the path"] }, correct: 1,
        why: { ar: "العلامات رسائل صامتة ترشد الفريق وتحافظ على سلامته.", en: "Signs are silent messages that guide the team and keep it safe." } },
      { q: { ar: "بعد انتهاء الرحلة، ماذا نفعل بعلامات الحجارة والعصي؟", en: "After the trail ends, what do we do with stone and stick signs?" },
        options: { ar: ["نتركها كما هي دائماً", "نزيلها ونعيد الطبيعة كما كانت", "نضيف إليها حجارة أكثر", "نصورها فقط"], en: ["Always leave them as they are", "Remove them and restore nature as it was", "Add more stones to them", "Only photograph them"] }, correct: 1,
        why: { ar: "الكشاف يترك المكان أنظف مما وجده، فلا يترك أثراً خلفه.", en: "A scout leaves a place cleaner than he found it, leaving no trace behind." } }
    ]
  },
  {
    id: "tent", icon: "⛺",
    name: { ar: "نصب الخيمة", en: "Pitching a Tent" },
    steps: [
      { text: { ar: "اختر أرضاً مستوية جافة بعيدة عن الأغصان الميتة ومجاري الماء والنار", en: "Choose flat, dry ground away from dead branches, water channels and fire" },
        why: { ar: "الأرض المستوية الجافة مريحة للنوم، والبعد عن المخاطر يحمي الخيمة ومن فيها.", en: "Flat dry ground is comfortable to sleep on, and distance from hazards protects the tent and everyone in it." } },
      { text: { ar: "نظّف المكان من الحجارة والأغصان الحادة وافحص الأرض جيداً", en: "Clear the spot of stones and sharp sticks and check the ground carefully" },
        why: { ar: "حجر حاد واحد قد يثقب أرضية الخيمة ويؤلم ظهرك طوال الليل.", en: "One sharp stone can puncture the tent floor and hurt your back all night." } },
      { text: { ar: "افرش بساط الأرضية ثم جسم الخيمة مسطحاً، واجعل الباب بعيداً عن اتجاه الريح", en: "Lay the groundsheet, then spread the tent body flat with the door away from the wind" },
        why: { ar: "بساط الأرضية يحمي الخيمة من الرطوبة، والباب بعيداً عن الريح يمنع دخول المطر والغبار.", en: "The groundsheet protects against damp, and a door away from the wind keeps out rain and dust." } },
      { text: { ar: "ركّب الأعمدة ومرّرها في أكمام الخيمة أو مشابكها دون قوة زائدة", en: "Assemble the poles and thread them through the tent sleeves or clips without forcing" },
        why: { ar: "القوة الزائدة قد تكسر العمود أو تمزق القماش، أما التمرير الهادئ فيحافظ عليهما.", en: "Forcing can snap a pole or tear the fabric, while gentle threading protects both." } },
      { text: { ar: "ارفع الخيمة مع زميل وثبّت أطراف الأعمدة في حلقاتها", en: "Raise the tent with a partner and seat the pole ends in their eyelets" },
        why: { ar: "الرفع مع زميل يوزع الشد بالتساوي فلا ينحني عمود أو يتمزق قماش.", en: "Raising it with a partner shares the tension evenly, so no pole bends or fabric tears." } },
      { text: { ar: "ثبّت الزوايا أولاً بأوتاد مائلة 45 درجة إلى الخارج بعيداً عن الخيمة", en: "Peg the corners first, with pegs angled at 45° outward, away from the tent" },
        why: { ar: "الوتد المائل إلى الخارج يمسك التربة بقوة أكبر ولا ينخلع مع الشد.", en: "A peg angled outward grips the soil more strongly and does not pull out under tension." } },
      { text: { ar: "اربط حبال الشد وشدّها بالتساوي دون إفراط، واجعل كل وتد على خط حبله", en: "Attach the guy ropes and tension them evenly without over-tightening, each peg in line with its rope" },
        why: { ar: "الشد المتساوي يثبّت الخيمة ضد الريح، والإفراط فيه قد يمزق القماش أو يخلع الأوتاد.", en: "Even tension holds the tent against wind, while over-tightening can tear fabric or pull pegs out." } },
      { text: { ar: "افحص الثبات والتهوية والسحّابات، ورتّب أغراضك، ولا تشعل أي نار داخل الخيمة أبداً", en: "Check stability, ventilation and zips, tidy your gear, and never light any flame inside the tent" },
        why: { ar: "التهوية تمنع تكاثف الرطوبة، وأي لهب داخل الخيمة خطر حريق واختناق.", en: "Ventilation prevents condensation, and any flame inside a tent is a fire and suffocation hazard." } }
    ]
  },
  {
    id: "morse", icon: "📡",
    name: { ar: "شفرة مورس", en: "Morse Code" },
    letters: [
      { letter: "S", code: "..." }, { letter: "O", code: "---" },
      { letter: "A", code: ".-" }, { letter: "B", code: "-..." },
      { letter: "C", code: "-.-." }, { letter: "D", code: "-.." },
      { letter: "E", code: "." }, { letter: "T", code: "-" },
      { letter: "M", code: "--" }, { letter: "R", code: ".-." },
      { letter: "K", code: "-.-" }
    ],
    sos: { letter: "SOS", code: "... --- ...",
      note: { ar: "إشارة الاستغاثة العالمية: ثلاث نقاط، ثلاث شرطات، ثلاث نقاط.", en: "The international distress signal: three dots, three dashes, three dots." } }
  },
  {
    id: "flag", icon: "🇩🇿",
    name: { ar: "رفع العلم", en: "Raising the Flag" },
    steps: [
      { text: { ar: "حضّر العلم مطوياً باحترام وافحصه للتأكد من نظافته وسلامته", en: "Prepare the flag folded respectfully and check it is clean and undamaged" },
        why: { ar: "العلم رمز الوطن، فنفحصه قبل الرفع حتى يليق به أن يرفرف نظيفاً سليماً.", en: "The flag is the nation's symbol, so we check it first so it flies clean and whole." } },
      { text: { ar: "ثبّت العلم في حبل السارية بالاتجاه الصحيح، الأخضر جهة السارية", en: "Attach the flag to the halyard the right way round, green side at the pole" },
        why: { ar: "النصف الأخضر يكون جهة السارية دائماً، والتثبيت الصحيح يمنع التفاف العلم أو سقوطه.", en: "The green half always goes at the pole, and correct attachment stops the flag twisting or falling." } },
      { text: { ar: "يقف الجميع باستعداد واحترام موجهين أنظارهم إلى العلم", en: "Everyone stands at attention, respectfully facing the flag" },
        why: { ar: "الوقوف باستعداد لحظة الرفع تعبير جماعي عن احترام الوطن ورمزه.", en: "Standing at attention during the raising is a shared expression of respect for the nation and its symbol." } },
      { text: { ar: "ارفع العلم بنشاط وسلاسة حتى يصل إلى قمة السارية", en: "Raise the flag briskly and smoothly until it reaches the top of the pole" },
        why: { ar: "يُرفع العلم بنشاط وحيوية، ويُحرص ألا يلمس الأرض أبداً أثناء الرفع.", en: "The flag is raised briskly and with energy, taking care it never touches the ground." } },
      { text: { ar: "حيِّ العلم وشارك في لحظة النشيد باحترام وهدوء", en: "Salute the flag and share the anthem moment respectfully and calmly" },
        why: { ar: "التحية والنشيد لحظة وحدة وانتماء، فنعيشها بهدوء واحترام كامل.", en: "The salute and anthem are a moment of unity and belonging, lived with calm and full respect." } },
      { text: { ar: "اربط حبل السارية بإحكام وترتيب، وتأكد أن العلم يرفرف بحرية", en: "Tie off the halyard firmly and neatly, and check the flag flies freely" },
        why: { ar: "ربط الحبل بإحكام يمنع انزلاق العلم، وتركه يرفرف بحرية يظهره بأجمل صورة.", en: "A firm tie-off stops the flag slipping, and letting it fly freely shows it at its best." } }
    ],
    quiz: [
      { q: { ar: "ماذا يرمز اللون الأخضر في علم الجزائر؟", en: "What does the green in Algeria's flag symbolize?" },
        options: { ar: ["الإسلام والأرض الخصبة", "البحر فقط", "الصحراء فقط", "الليل"], en: ["Islam and the fertile land", "Only the sea", "Only the desert", "The night"] }, correct: 0,
        why: { ar: "الأخضر لون الإسلام، ويذكّر أيضاً بأرض الجزائر الخصبة والأمل.", en: "Green is the colour of Islam, and also recalls Algeria's fertile land and hope." } },
      { q: { ar: "ماذا يرمز اللون الأبيض في علم الجزائر؟", en: "What does the white in Algeria's flag symbolize?" },
        options: { ar: ["الثلج فقط", "السلام والنقاء", "الغيوم", "الورق"], en: ["Only snow", "Peace and purity", "Clouds", "Paper"] }, correct: 1,
        why: { ar: "الأبيض رمز السلام والنقاء الذي نعيشه ونحافظ عليه.", en: "White symbolizes the peace and purity we live in and protect." } },
      { q: { ar: "ماذا يرمز اللون الأحمر في الهلال والنجمة؟", en: "What does the red of the crescent and star symbolize?" },
        options: { ar: ["الغروب", "الورود", "دم الشهداء", "النار"], en: ["Sunset", "Roses", "The blood of the martyrs", "Fire"] }, correct: 2,
        why: { ar: "الأحمر يذكّرنا بتضحية الشهداء من أجل استقلال الجزائر.", en: "Red reminds us of the martyrs' sacrifice for Algeria's independence." } },
      { q: { ar: "الهلال والنجمة في وسط العلم رمزان للإسلام.", en: "The crescent and star in the centre of the flag are symbols of Islam." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الهلال والنجمة الحمراوان في الوسط من رموز الإسلام المعروفة.", en: "The red crescent and star in the centre are well-known symbols of Islam." } },
      { q: { ar: "أثناء رفع العلم أو إنزاله، ما الذي يجب ألا يحدث أبداً؟", en: "While raising or lowering the flag, what must never happen?" },
        options: { ar: ["أن يرفرف مع الريح", "أن يلمس الأرض", "أن ينظر إليه الجميع", "أن يكون في القمة"], en: ["It flutters in the wind", "It touches the ground", "Everyone looks at it", "It reaches the top"] }, correct: 1,
        why: { ar: "العلم رمز الوطن، فلا يلمس الأرض أبداً احتراماً له.", en: "The flag is the nation's symbol, so out of respect it never touches the ground." } },
      { q: { ar: "كيف نرفع العلم وكيف ننزله باحترام؟", en: "How do we raise and lower the flag respectfully?" },
        options: { ar: ["نرفعه ببطء وننزله بسرعة", "نرفعه بنشاط وننزله ببطء ووقار", "نرميه إلى الأعلى", "لا يهم الأسلوب"], en: ["Raise it slowly and lower it fast", "Raise it briskly and lower it slowly with dignity", "Throw it upward", "The manner does not matter"] }, correct: 1,
        why: { ar: "الرفع بنشاط يعبر عن الحيوية، والإنزال ببطء ووقار يعبر عن الاحترام.", en: "Raising briskly shows energy, and lowering slowly with dignity shows respect." } }
    ]
  }
];
