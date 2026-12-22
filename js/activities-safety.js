/* Extra safety activities: cyclist, road safety, electrician, sailor.
   All text bilingual (ar/en), every explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "cyclist", icon: "🚴", category: "safety",
    name: { ar: "راكب الدراجة", en: "Cyclist" },
    sub: { ar: "اركب دراجتك بأمان وذكاء", en: "Ride your bike safely and smartly" },
    badge: { icon: "🚴", name: { ar: "شارة راكب الدراجة", en: "Cyclist Badge" } },
    quiz: [
      { q: { ar: "ما أول ما تلبسه قبل ركوب الدراجة؟", en: "What is the first thing you put on before riding a bike?" },
        options: { ar: ["خوذة مناسبة لحجم رأسي ومثبتة جيداً", "نظارة شمسية", "قفازان فقط", "لا شيء"], en: ["A helmet that fits my head and is fastened well", "Sunglasses", "Just gloves", "Nothing"] }, correct: 0,
        why: { ar: "الخوذة تحمي رأسك إذا سقطت، ولا تعمل جيداً إلا إذا ناسبتك وثُبّتت.", en: "A helmet protects your head if you fall, and it only works well if it fits and is fastened." } },
      { q: { ar: "ماذا تفحص في الدراجة قبل الانطلاق؟", en: "What do you check on the bike before setting off?" },
        options: { ar: ["لون الدراجة فقط", "المكابح والعجلات والجرس", "عدد الملصقات عليها", "لا أفحص شيئاً"], en: ["Only the bike's colour", "The brakes, tyres and bell", "The number of stickers on it", "I check nothing"] }, correct: 1,
        why: { ar: "المكابح السليمة والعجلات المنفوخة والجرس يجعلون الركوب آمناً ويمكن التحكم فيه.", en: "Working brakes, pumped tyres and a bell make riding safe and controllable." } },
      { q: { ar: "كيف تخبر من خلفك أنك ستنعطف يساراً؟", en: "How do you tell people behind you that you will turn left?" },
        options: { ar: ["أمدّ ذراعي اليسرى مستقيمة إلى الجانب", "أصرخ بصوت عالٍ", "أنعطف فجأة دون إشارة", "أغمض عينيّ"], en: ["Stretch my left arm straight out to the side", "Shout loudly", "Turn suddenly with no signal", "Close my eyes"] }, correct: 0,
        why: { ar: "إشارة اليد الواضحة تنبّه السائقين والمشاة قبل أن تنعطف.", en: "A clear hand signal warns drivers and pedestrians before you turn." } },
      { q: { ar: "كيف تجعل نفسك مرئياً عند الركوب في المساء؟", en: "How do you make yourself visible when riding in the evening?" },
        options: { ar: ["ألبس ملابس سوداء", "أستعمل مصباحاً وعاكسات وملابس فاتحة أو عاكسة", "أركب بسرعة أكبر", "أطفئ كل الأضواء"], en: ["Wear black clothes", "Use a lamp, reflectors and bright or reflective clothing", "Ride faster", "Turn off all lights"] }, correct: 1,
        why: { ar: "المصباح والعاكسات يجعلان السائقين يرونك من بعيد في الظلام.", en: "A lamp and reflectors let drivers see you from far away in the dark." } },
      { q: { ar: "أين تركب دراجتك بأمان أكبر؟", en: "Where is it safest to ride your bike?" },
        options: { ar: ["وسط طريق سريع مزدحم", "بين السيارات المتوقفة فجأة", "في مسار الدراجات أو مكان آمن بعيد عن السيارات", "على الرصيف بسرعة بين المشاة"], en: ["In the middle of a busy fast road", "Weaving suddenly between parked cars", "On a cycle path or a safe place away from cars", "Fast on the pavement among pedestrians"] }, correct: 2,
        why: { ar: "مسار الدراجات والأماكن الآمنة تبعدك عن السيارات السريعة والمشاة معاً.", en: "Cycle paths and safe places keep you away from both fast cars and pedestrians." } },
      { q: { ar: "يمكننا ركوب الدراجة ونحن ننظر إلى الهاتف ونكتب رسالة.", en: "We can ride a bike while looking at a phone and writing a message." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "النظر إلى الهاتف يبعد عينيك ويديك عن الطريق، فتقع الحوادث بسرعة.", en: "Looking at a phone takes your eyes and hands off the road, so accidents happen fast." } }
    ]
  },
  {
    id: "roadsafety", icon: "🚦", category: "safety",
    name: { ar: "السلامة المرورية", en: "Road Safety" },
    sub: { ar: "اعبر الطريق واركب السيارة بأمان", en: "Cross the road and ride in a car safely" },
    badge: { icon: "🚦", name: { ar: "شارة السلامة المرورية", en: "Road Safety Badge" } },
    quiz: [
      { q: { ar: "ما أول ما تفعله قبل عبور الطريق؟", en: "What is the first thing you do before crossing a road?" },
        options: { ar: ["أركض بسرعة إلى الجهة الأخرى", "أتوقف عند حافة الرصيف وأنظر يميناً ويساراً وأستمع", "أغمض عينيّ وأعبر", "أعبر وأنا أنظر إلى الهاتف"], en: ["Run quickly to the other side", "Stop at the kerb, look both ways and listen", "Close my eyes and cross", "Cross while looking at my phone"] }, correct: 1,
        why: { ar: "التوقف والنظر والاستماع يكشفان السيارات القادمة قبل أن تخطو إلى الطريق.", en: "Stopping, looking and listening reveal coming cars before you step onto the road." } },
      { q: { ar: "أين تعبر الطريق بأمان أكبر؟", en: "Where is it safest to cross a road?" },
        options: { ar: ["بين سيارتين متوقفتين", "عند ممر المشاة أو إشارة عبور المشاة", "في منعطف لا أرى فيه السيارات", "خلف شاحنة كبيرة"], en: ["Between two parked cars", "At a pedestrian crossing", "On a bend where I cannot see cars", "Behind a big lorry"] }, correct: 1,
        why: { ar: "ممر المشاة مكان يتوقع فيه السائقون عبور الناس، ويرونك فيه بوضوح أكبر.", en: "A pedestrian crossing is where drivers expect people to cross, and they can see you more clearly." } },
      { q: { ar: "ماذا تعني إشارة المشاة الحمراء على شكل شخص واقف؟", en: "What does a red pedestrian light showing a standing person mean?" },
        options: { ar: ["اعبر بسرعة", "انتظر ولا تعبر", "اعبر إذا لم توجد سيارات قريبة", "العب في الطريق"], en: ["Cross quickly", "Wait and do not cross", "Cross if no cars are near", "Play on the road"] }, correct: 1,
        why: { ar: "الشخص الأحمر يعني أن السيارات تتحرك الآن، فانتظر حتى يظهر الشخص الأخضر.", en: "The red person means cars are moving now, so wait until the green person appears." } },
      { q: { ar: "ماذا تفعل فور جلوسك في السيارة؟", en: "What do you do as soon as you sit in a car?" },
        options: { ar: ["أفتح النافذة وأخرج رأسي", "أقف على المقعد", "أربط حزام الأمان وأجلس بهدوء", "ألعب بمقود السيارة"], en: ["Open the window and put my head out", "Stand on the seat", "Fasten my seatbelt and sit calmly", "Play with the steering wheel"] }, correct: 2,
        why: { ar: "حزام الأمان يبقيك في مكانك ويحميك إذا توقفت السيارة فجأة.", en: "A seatbelt keeps you in place and protects you if the car stops suddenly." } },
      { q: { ar: "لماذا لا نلعب بالكرة قرب الطريق؟", en: "Why don't we play ball near a road?" },
        options: { ar: ["لأن الكرة قد تتدحرج إلى الطريق فنجري خلفها دون انتباه", "لأن الكرة تخاف السيارات", "لأن اللعب ممنوع دائماً", "لا سبب"], en: ["Because the ball may roll onto the road and we run after it without looking", "Because balls fear cars", "Because playing is always forbidden", "No reason"] }, correct: 0,
        why: { ar: "الجري خلف كرة إلى الطريق دون نظر من أخطر أسباب حوادث الأطفال.", en: "Running after a ball onto the road without looking is one of the most dangerous causes of child accidents." } },
      { q: { ar: "في الظلام، الملابس الفاتحة أو العاكسة تساعد السائقين على رؤيتنا.", en: "In the dark, bright or reflective clothing helps drivers see us." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "العاكسات تلمع في أضواء السيارات، فينتبه السائق إلينا من بعيد.", en: "Reflectors shine in car headlights, so drivers notice us from far away." } }
    ]
  },
  {
    id: "electrician", icon: "⚡", category: "safety",
    name: { ar: "الكهربائي", en: "Electrician" },
    sub: { ar: "استعمل الكهرباء بأمان واحذر أخطارها", en: "Use electricity safely and respect its dangers" },
    badge: { icon: "⚡", name: { ar: "شارة الكهربائي", en: "Electrician Badge" } },
    quiz: [
      { q: { ar: "لماذا لا نلمس المقابس والأجهزة الكهربائية بأيدٍ مبللة؟", en: "Why don't we touch sockets and electrical devices with wet hands?" },
        options: { ar: ["لأن الماء يوصل الكهرباء وقد يصعقنا", "لأن الجهاز يبرد", "لأن الأيدي المبللة تنظف الجهاز", "لا سبب"], en: ["Because water conducts electricity and can give us a shock", "Because the device gets cold", "Because wet hands clean the device", "No reason"] }, correct: 0,
        why: { ar: "الماء ينقل الكهرباء إلى جسمك، فاجعل يديك جافتين دائماً قرب الكهرباء.", en: "Water carries electricity into your body, so always keep your hands dry near electricity." } },
      { q: { ar: "رأيت سلكاً كهربائياً مقطوعاً أو تالفاً. ماذا تفعل؟", en: "You see a cut or damaged electrical cable. What do you do?" },
        options: { ar: ["ألمسه لأتأكد", "أصلحه بنفسي بشريط لاصق", "أبتعد عنه وأخبر شخصاً بالغاً فوراً", "أضعه في الماء"], en: ["Touch it to check", "Fix it myself with sticky tape", "Keep away from it and tell an adult at once", "Put it in water"] }, correct: 2,
        why: { ar: "السلك التالف قد يصعق أو يشعل ناراً، وإصلاحه عمل الكبار المختصين فقط.", en: "A damaged cable can shock or start a fire, and repairing it is work for qualified adults only." } },
      { q: { ar: "ماذا تفعل إذا شممت رائحة احتراق من جهاز كهربائي؟", en: "What do you do if you smell burning from an electrical device?" },
        options: { ar: ["أتركه يعمل وأنام", "أخبر شخصاً بالغاً فوراً وأبتعد عن الجهاز", "أسكب عليه ماء", "أفتحه لأرى ما بداخله"], en: ["Leave it running and go to sleep", "Tell an adult at once and keep away from the device", "Pour water on it", "Open it to see what is inside"] }, correct: 1,
        why: { ar: "رائحة الاحتراق علامة خطر قد تسبق حريقاً، فيجب إخبار بالغ فوراً.", en: "A burning smell is a danger sign that may come before a fire, so tell an adult at once." } },
      { q: { ar: "لماذا لا نفتح الأجهزة الكهربائية بأنفسنا لإصلاحها؟", en: "Why don't we open electrical devices ourselves to repair them?" },
        options: { ar: ["لأن داخلها أجزاء قد تبقى مشحونة وتصعقنا", "لأنها ثقيلة فقط", "لأن لونها يتغير", "لا سبب"], en: ["Because parts inside may stay charged and shock us", "Only because they are heavy", "Because their colour changes", "No reason"] }, correct: 0,
        why: { ar: "حتى بعد فصل الجهاز قد تحتفظ أجزاء داخلية بشحنة خطرة، فاتركه للمختصين.", en: "Even after unplugging, inner parts can hold a dangerous charge, so leave it to specialists." } },
      { q: { ar: "كيف نفصل قابساً من المقبس بأمان؟", en: "How do we unplug a plug from a socket safely?" },
        options: { ar: ["أشدّ السلك بقوة", "أمسك القابس نفسه وأسحبه بلطف بيد جافة", "أستعمل مقصاً معدنياً", "أبلل يدي أولاً"], en: ["Pull the cable hard", "Hold the plug itself and pull gently with a dry hand", "Use metal scissors", "Wet my hand first"] }, correct: 1,
        why: { ar: "شدّ السلك يتلفه من الداخل، أما مسك القابس فيحمي السلك ويدك.", en: "Pulling the cable damages it inside, while holding the plug protects both cable and hand." } },
      { q: { ar: "يمكننا وضع أشياء معدنية داخل مقبس الكهرباء لاستكشافه.", en: "We may put metal objects into an electrical socket to explore it." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "المعدن يوصل الكهرباء فوراً إلى يدك، فلا تدخل أي شيء في المقبس أبداً.", en: "Metal carries electricity straight to your hand, so never put anything into a socket." } }
    ]
  },
  {
    id: "sailor", icon: "⛵", category: "safety",
    name: { ar: "البحار", en: "Sailor" },
    sub: { ar: "سلامة البحر والقوارب والرياح", en: "Sea, boat and wind safety" },
    badge: { icon: "⛵", name: { ar: "شارة البحار", en: "Sailor Badge" } },
    quiz: [
      { q: { ar: "ما أول ما تلبسه قبل ركوب قارب صغير؟", en: "What is the first thing you wear before getting into a small boat?" },
        options: { ar: ["سترة نجاة مناسبة لحجمي ومثبتة جيداً", "قبعة كبيرة فقط", "حذاء ثقيل", "لا شيء خاص"], en: ["A life jacket that fits me and is fastened well", "Just a big hat", "Heavy shoes", "Nothing special"] }, correct: 0,
        why: { ar: "سترة النجاة تبقيك طافياً إذا سقطت في الماء، حتى لو كنت تجيد السباحة.", en: "A life jacket keeps you afloat if you fall in, even if you swim well." } },
      { q: { ar: "ماذا يتحقق منه البحار قبل الإبحار؟", en: "What does a sailor check before setting sail?" },
        options: { ar: ["حالة الطقس والرياح والأمواج", "لون القارب فقط", "عدد الأسماك", "لا يتحقق من شيء"], en: ["The weather, wind and waves", "Only the boat's colour", "The number of fish", "He checks nothing"] }, correct: 0,
        why: { ar: "الطقس السيئ والرياح القوية يجعلان البحر خطراً، فلا نبحر عندها.", en: "Bad weather and strong wind make the sea dangerous, so we do not sail then." } },
      { q: { ar: "كيف تتحرك داخل قارب صغير بأمان؟", en: "How do you move safely inside a small boat?" },
        options: { ar: ["أقف وأقفز من جهة إلى أخرى", "أجلس بهدوء وأبقي وزني في الوسط وأتحرك ببطء", "أميل بجسمي خارج القارب", "أركض على حافة القارب"], en: ["Stand and jump from side to side", "Sit calmly, keep my weight in the middle and move slowly", "Lean my body out of the boat", "Run along the edge of the boat"] }, correct: 1,
        why: { ar: "الوقوف والقفز يقلبان القارب الصغير، أما الجلوس في الوسط فيحفظ توازنه.", en: "Standing and jumping capsize a small boat, while sitting in the middle keeps its balance." } },
      { q: { ar: "لماذا يخبر البحار شخصاً مسؤولاً بخطته قبل الإبحار؟", en: "Why does a sailor tell a responsible person his plan before sailing?" },
        options: { ar: ["ليحجز له مكاناً في الميناء", "ليعرف أين يبحث عنه إذا تأخر أو حدثت مشكلة", "ليشتري له سمكاً", "لا سبب"], en: ["To book him a place in the harbour", "So they know where to look for him if he is late or in trouble", "To buy him fish", "No reason"] }, correct: 1,
        why: { ar: "معرفة مكانك وموعد عودتك تجعل المساعدة تصل بسرعة عند الحاجة.", en: "Knowing where you are and when you should return makes help arrive fast when needed." } },
      { q: { ar: "هبّت رياح قوية وارتفعت الأمواج أثناء الرحلة. ما التصرف الصحيح؟", en: "Strong wind rises and waves grow during the trip. What is the right action?" },
        options: { ar: ["أكمل الإبحار بعيداً عن الشاطئ", "أقف لأرى الأمواج أفضل", "أعود إلى الشاطئ أو الميناء الآمن مع القائد", "أنزل إلى الماء للسباحة"], en: ["Keep sailing far from shore", "Stand up to see the waves better", "Return to shore or a safe harbour with the leader", "Get into the water to swim"] }, correct: 2,
        why: { ar: "الرياح والأمواج القوية قد تقلب القارب، فالعودة المبكرة إلى الأمان هي القرار الصحيح.", en: "Strong wind and waves can capsize a boat, so returning early to safety is the right decision." } },
      { q: { ar: "الشراع يدفع القارب بقوة الريح، والدفة توجّه القارب يميناً ويساراً.", en: "A sail pushes a boat with the power of the wind, and the rudder steers it left and right." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الريح في الشراع هي محرك القارب الشراعي، والدفة هي مقوده.", en: "Wind in the sail is a sailing boat's engine, and the rudder is its steering wheel." } }
    ]
  }
]);
