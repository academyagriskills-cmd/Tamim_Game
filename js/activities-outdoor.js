/* Extra outdoor activities: beekeeper, tracker, shelter builder, water purifier.
   All text bilingual (ar/en), every explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "beekeeper", icon: "🐝", category: "nature",
    name: { ar: "النحال", en: "Beekeeper" },
    sub: { ar: "عالم النحل والعسل والتلقيح", en: "The world of bees, honey and pollination" },
    badge: { icon: "🐝", name: { ar: "شارة النحال", en: "Beekeeper Badge" } },
    quiz: [
      { q: { ar: "من هي النحلة التي تضع البيض في الخلية؟", en: "Which bee lays the eggs in the hive?" },
        options: { ar: ["الملكة", "العاملة", "الذكر", "كل النحل"], en: ["The queen", "The worker", "The drone", "All the bees"] }, correct: 0,
        why: { ar: "الملكة هي أم الخلية، فهي التي تضع البيض الذي يصبح نحلاً جديداً.", en: "The queen is the mother of the hive, laying the eggs that become new bees." } },
      { q: { ar: "ماذا تجمع النحلة العاملة من الأزهار لصنع العسل؟", en: "What does a worker bee collect from flowers to make honey?" },
        options: { ar: ["الماء فقط", "الرحيق", "الأوراق", "التربة"], en: ["Only water", "Nectar", "Leaves", "Soil"] }, correct: 1,
        why: { ar: "تجمع العاملة الرحيق الحلو من الأزهار ويحوّله النحل في الخلية إلى عسل.", en: "Workers gather sweet nectar from flowers and the bees turn it into honey in the hive." } },
      { q: { ar: "كيف يساعد النحل النباتات أثناء زيارة الأزهار؟", en: "How do bees help plants while visiting flowers?" },
        options: { ar: ["يأكل الأوراق", "ينقل حبوب اللقاح فيساعد النبات على إنتاج البذور والثمار", "يسقي النبات بالماء", "يقطع الأغصان"], en: ["They eat the leaves", "They carry pollen, helping plants make seeds and fruit", "They water the plant", "They cut the branches"] }, correct: 1,
        why: { ar: "هذا هو التلقيح، وبدونه تقلّ كثير من الثمار والخضروات التي نأكلها.", en: "This is pollination, and without it many fruits and vegetables we eat would become scarce." } },
      { q: { ar: "اقتربت نحلة منك وأنت في الحديقة. ما التصرف الصحيح؟", en: "A bee comes close to you in the garden. What is the right thing to do?" },
        options: { ar: ["التلويح بيدي بسرعة", "ضربها بحذائي", "البقاء هادئاً والابتعاد ببطء دون إزعاجها", "الصراخ والركض"], en: ["Wave my hands quickly", "Hit it with my shoe", "Stay calm and move away slowly without disturbing it", "Scream and run"] }, correct: 2,
        why: { ar: "النحلة لا تهاجم عادة إلا دفاعاً عن نفسها، فالهدوء يمنع اللسعة.", en: "A bee usually stings only to defend itself, so staying calm prevents a sting." } },
      { q: { ar: "ماذا يرتدي النحال قبل فتح الخلية؟", en: "What does a beekeeper wear before opening a hive?" },
        options: { ar: ["بدلة وقناعاً وقفازين للحماية", "ملابس سباحة", "لا شيء خاص", "قبعة شمس فقط"], en: ["A protective suit, veil and gloves", "Swimming clothes", "Nothing special", "Just a sun hat"] }, correct: 0,
        why: { ar: "البدلة والقناع والقفازان تحمي النحال من اللسعات أثناء العمل قرب الخلية.", en: "The suit, veil and gloves protect the beekeeper from stings while working at the hive." } },
      { q: { ar: "لسعتك نحلة وشعرت بصعوبة في التنفس. ماذا تفعل؟", en: "A bee stung you and you feel difficulty breathing. What do you do?" },
        options: { ar: ["أنتظر وحدي حتى يزول الألم", "أخبر قائداً أو شخصاً بالغاً فوراً لطلب المساعدة الطبية", "أضع عسلاً على اللسعة وأكمل اللعب", "أخفي الأمر عن الجميع"], en: ["Wait alone until the pain goes", "Tell a leader or adult at once to get medical help", "Put honey on the sting and keep playing", "Hide it from everyone"] }, correct: 1,
        why: { ar: "صعوبة التنفس بعد لسعة قد تكون حساسية خطيرة، فتحتاج مساعدة طبية سريعة.", en: "Difficulty breathing after a sting can be a serious allergy, so it needs fast medical help." } }
    ]
  },
  {
    id: "tracker", icon: "🐾", category: "nature",
    name: { ar: "تتبع الأثر", en: "Tracker" },
    sub: { ar: "قراءة آثار الحيوانات وعلاماتها في الطبيعة", en: "Read animal tracks and signs in nature" },
    badge: { icon: "🐾", name: { ar: "شارة متتبع الأثر", en: "Tracker Badge" } },
    quiz: [
      { q: { ar: "أين تظهر آثار أقدام الحيوانات بوضوح أكبر؟", en: "Where do animal footprints show most clearly?" },
        options: { ar: ["في الطين أو الرمل الرطب", "على الصخر الأملس", "في الماء الجاري", "فوق أوراق الشجر"], en: ["In mud or damp sand", "On smooth rock", "In running water", "On top of leaves"] }, correct: 0,
        why: { ar: "الطين والرمل الرطب يحتفظان بشكل القدم، أما الصخر والماء فلا يتركان أثراً واضحاً.", en: "Mud and damp sand hold the shape of a foot, while rock and water leave no clear print." } },
      { q: { ar: "وجدت أثر قدمين طويلتين في الأمام وقدمين صغيرتين، كأثر الأرنب. ماذا يعني هذا غالباً؟", en: "You found two long prints in front and two small ones, like a rabbit's. What does this usually mean?" },
        options: { ar: ["الحيوان كان يزحف", "الحيوان كان يقفز برجليه الخلفيتين الطويلتين", "الحيوان كان يطير", "الحيوان كان يسبح"], en: ["The animal was crawling", "The animal was hopping with its long back legs", "The animal was flying", "The animal was swimming"] }, correct: 1,
        why: { ar: "الأرنب يقفز، فتقع رجلاه الخلفيتان الطويلتان أمام يديه الصغيرتين.", en: "A rabbit hops, so its long back feet land in front of its small front paws." } },
      { q: { ar: "أثر مشقوق إلى نصفين كقلب صغير يدل غالباً على حيوان ذي حافر مثل:", en: "A print split into two halves like a small heart usually belongs to a hoofed animal such as:" },
        options: { ar: ["البطة", "القط", "الغزال أو الماعز", "الضفدع"], en: ["A duck", "A cat", "A gazelle or goat", "A frog"] }, correct: 2,
        why: { ar: "حافر الغزال والماعز مشقوق إلى جزأين، فيترك أثراً على شكل نصفين.", en: "The hoof of a gazelle or goat is split in two, leaving a two-part print." } },
      { q: { ar: "ما العلامات الأخرى غير آثار الأقدام التي تدل على مرور حيوان؟", en: "Besides footprints, what other signs show an animal passed by?" },
        options: { ar: ["ريش أو فراء أو أغصان مقضومة أو فضلات", "غيوم في السماء", "صوت الريح", "لون التربة فقط"], en: ["Feathers, fur, nibbled twigs or droppings", "Clouds in the sky", "The sound of wind", "Only the soil colour"] }, correct: 0,
        why: { ar: "المتتبع الجيد يقرأ كل العلامات، لا آثار الأقدام فقط.", en: "A good tracker reads all the signs, not just footprints." } },
      { q: { ar: "وجدت جحر حيوان أو عشه أثناء التتبع. ما التصرف الصحيح؟", en: "While tracking, you find an animal's burrow or nest. What is the right thing to do?" },
        options: { ar: ["أدخل يدي داخله", "أنتظر بجانبه حتى يخرج الحيوان", "ألاحظ من بعيد ولا أزعج الحيوان ولا ألمس بيته", "أغطي مدخله بالحجارة"], en: ["Put my hand inside it", "Wait beside it until the animal comes out", "Observe from far away and do not disturb the animal or touch its home", "Cover its entrance with stones"] }, correct: 2,
        why: { ar: "بيت الحيوان مكانه الآمن، وإزعاجه قد يخيفه أو يدفعه للدفاع عن صغاره.", en: "An animal's home is its safe place, and disturbing it may scare it or make it defend its young." } },
      { q: { ar: "آثار الأقدام الطازجة في الطين الرطب تكون حوافها واضحة وحادة.", en: "Fresh footprints in wet mud have clear, sharp edges." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "مع مرور الوقت تنهار حواف الأثر وتجف، فيصبح قديماً وغير واضح.", en: "With time the edges of a print crumble and dry, so it becomes old and unclear." } }
    ]
  },
  {
    id: "shelter", icon: "🏕️", category: "camp",
    name: { ar: "بناء الملجأ", en: "Shelter Builder" },
    sub: { ar: "ابنِ ملجأً بسيطاً آمناً واترك الطبيعة كما وجدتها", en: "Build a simple safe shelter and leave nature as you found it" },
    badge: { icon: "🏕️", name: { ar: "شارة بناء الملجأ", en: "Shelter Builder Badge" } },
    steps: [
      { text: { ar: "اختر مكاناً آمناً مع القائد: أرض مستوية جافة بعيداً عن مجرى الماء والأغصان الميتة المعلقة", en: "Choose a safe spot with your leader: flat, dry ground away from watercourses and dead hanging branches" },
        why: { ar: "الأرض الجافة المستوية تحميك من الماء المتجمع ومن الأغصان التي قد تسقط.", en: "Flat, dry ground protects you from pooling water and branches that might fall." } },
      { text: { ar: "اجمع مواد ساقطة على الأرض فقط، مثل الأغصان الميتة والأوراق الجافة، دون قطع الأشجار الحية", en: "Gather only material already fallen on the ground, like dead branches and dry leaves, without cutting living trees" },
        why: { ar: "استعمال المواد الساقطة يحمي الأشجار الحية ويترك الغابة سليمة.", en: "Using fallen material protects living trees and leaves the forest unharmed." } },
      { text: { ar: "ابنِ الهيكل: عصا طويلة مائلة على دعامة قوية أو حبل بين شجرتين، وأغصان بجانبها", en: "Build the frame: a long pole leaning on a strong support or a rope between two trees, with branches along it" },
        why: { ar: "الهيكل المائل القوي يحمل الغطاء ويجعل ماء المطر ينزلق بعيداً عنك.", en: "A strong sloping frame holds the cover and lets rainwater run off away from you." } },
      { text: { ar: "غطِّ الهيكل بطبقة سميكة من الأغصان والأوراق أو قماش مشمع، بدءاً من الأسفل إلى الأعلى", en: "Cover the frame with a thick layer of branches and leaves or a tarp, working from bottom to top" },
        why: { ar: "الطبقات المتداخلة من الأسفل إلى الأعلى تجعل المطر ينزلق فوقها لا داخلها.", en: "Overlapping layers from bottom to top make rain slide over them, not inside." } },
      { text: { ar: "اصنع فراشاً من أوراق جافة أو عشب جاف ليعزلك عن برودة الأرض", en: "Make a bed of dry leaves or dry grass to insulate you from the cold ground" },
        why: { ar: "الأرض الباردة تسحب حرارة جسمك، فالفراش الجاف السميك يحفظ دفئك.", en: "Cold ground draws heat from your body, so a thick dry bed keeps you warm." } },
      { text: { ar: "اختبر الملجأ بحذر مع القائد، وبعد الانتهاء فكّكه وأعد المواد إلى مكانها واترك المكان نظيفاً", en: "Test the shelter carefully with your leader, and afterwards take it apart, return the materials and leave the place clean" },
        why: { ar: "الفحص يكشف الضعف قبل الاعتماد عليه، وترك المكان نظيفاً هو قاعدة الكشاف في الطبيعة.", en: "Checking reveals weakness before you rely on it, and leaving the place clean is the scout rule in nature." } }
    ],
    quiz: [
      { q: { ar: "أي مكان هو الأسوأ لبناء ملجأ؟", en: "Which place is the worst for building a shelter?" },
        options: { ar: ["أرض مستوية جافة", "مجرى وادٍ جاف قد يمتلئ بالماء عند المطر", "قرب شجرة سليمة", "مكان مرتفع قليلاً"], en: ["Flat, dry ground", "A dry stream bed that may fill with water when it rains", "Near a healthy tree", "Slightly raised ground"] }, correct: 1,
        why: { ar: "مجرى الوادي قد يمتلئ بالماء فجأة عند هطول المطر حتى لو بدا جافاً.", en: "A stream bed can fill with water suddenly when rain falls, even if it looks dry." } },
      { q: { ar: "لماذا نبني سقف الملجأ مائلاً؟", en: "Why do we build a shelter roof sloping?" },
        options: { ar: ["ليبدو أجمل فقط", "ليجمع ماء المطر فوقنا", "ليصعب الدخول إليه", "لينزلق ماء المطر بعيداً ولا يتجمع فوق السقف"], en: ["Just to look nicer", "To collect rainwater above us", "To make it hard to enter", "So rainwater runs off and does not pool on the roof"] }, correct: 3,
        why: { ar: "السقف المائل يصرف الماء، أما المسطح فيجمعه حتى يثقل وينهار أو يسرّب.", en: "A sloping roof sheds water, while a flat one collects it until it gets heavy, leaks or collapses." } },
      { q: { ar: "يمكننا قطع أغصان خضراء من شجرة حية لبناء ملجئنا متى أردنا.", en: "We may cut green branches from a living tree to build our shelter whenever we like." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "نستعمل المواد الساقطة على الأرض ونحمي الأشجار الحية، فهي بيت لكائنات كثيرة.", en: "We use fallen material and protect living trees, which are home to many creatures." } },
      { q: { ar: "ماذا تفعل بعد تفكيك الملجأ في نهاية النشاط؟", en: "What do you do after taking the shelter apart at the end of the activity?" },
        options: { ar: ["أترك كل شيء كما هو", "أرمي المواد في النهر", "أعيد المواد إلى الطبيعة وأترك المكان نظيفاً كما وجدته", "أحرق الأغصان كلها"], en: ["Leave everything as it is", "Throw the materials in the river", "Return the materials to nature and leave the place clean as I found it", "Burn all the branches"] }, correct: 2,
        why: { ar: "قاعدة «لا تترك أثراً» تعني أن المكان يبدو بعدنا كما كان قبلنا.", en: "The leave-no-trace rule means the place looks after us just as it did before us." } }
    ]
  },
  {
    id: "water", icon: "💧", category: "camp",
    name: { ar: "تنقية الماء", en: "Water Purifier" },
    sub: { ar: "اجعل ماء الشرب آمناً في المخيم", en: "Make drinking water safe at camp" },
    badge: { icon: "💧", name: { ar: "شارة تنقية الماء", en: "Water Purifier Badge" } },
    steps: [
      { text: { ar: "اختر أنظف مصدر ماء متاح مع القائد، وابتعد عن الماء الراكد أو القريب من النفايات", en: "Choose the cleanest water source available with your leader, avoiding stagnant water or water near litter" },
        why: { ar: "البدء بأنظف ماء ممكن يجعل كل خطوات التنقية التالية أسهل وأكثر أماناً.", en: "Starting with the cleanest water possible makes every later purification step easier and safer." } },
      { text: { ar: "اترك الماء العكر يستقر حتى ينزل الطين إلى القاع، ثم اسكب الماء الصافي بلطف", en: "Let cloudy water settle until the mud sinks to the bottom, then pour the clear water off gently" },
        why: { ar: "الاستقرار يزيل كثيراً من الطين والشوائب قبل الترشيح والغلي.", en: "Settling removes much of the mud and dirt before filtering and boiling." } },
      { text: { ar: "رشّح الماء عبر قماش نظيف لإزالة الأوراق والحشرات والشوائب الكبيرة", en: "Filter the water through a clean cloth to remove leaves, insects and large dirt" },
        why: { ar: "القماش يحجز الشوائب الكبيرة، لكنه وحده لا يقتل الجراثيم الصغيرة.", en: "Cloth traps large dirt, but on its own it does not kill tiny germs." } },
      { text: { ar: "اغلِ الماء بإشراف قائد حتى يغلي بقوة، فالغلي يقتل الجراثيم", en: "Boil the water with a leader supervising until it boils strongly, because boiling kills germs" },
        why: { ar: "الغلي هو الخطوة التي تقتل الجراثيم الممرضة التي لا تراها العين.", en: "Boiling is the step that kills the disease germs the eye cannot see." } },
      { text: { ar: "اترك الماء المغلي يبرد وهو مغطى حتى لا يدخله غبار أو حشرات", en: "Let the boiled water cool while covered so no dust or insects get in" },
        why: { ar: "الغطاء يحمي الماء النظيف من التلوث من جديد أثناء التبريد.", en: "A cover protects the clean water from being contaminated again while it cools." } },
      { text: { ar: "خزّن الماء في قارورة نظيفة مغلقة مخصصة لماء الشرب، واشرب منها فقط", en: "Store the water in a clean, closed bottle kept for drinking water, and drink only from it" },
        why: { ar: "القارورة النظيفة المغلقة تحفظ الماء آمناً وتمنع خلطه بالماء غير المعالج.", en: "A clean closed bottle keeps water safe and stops it being mixed with untreated water." } }
    ],
    quiz: [
      { q: { ar: "هل يمكن شرب ماء جدول صافٍ يبدو نظيفاً دون معالجته؟", en: "Can you drink clear stream water that looks clean without treating it?" },
        options: { ar: ["نعم، ما دام صافياً", "لا، فقد يحتوي جراثيم لا تُرى بالعين", "نعم، إذا كان بارداً", "نعم، إذا شربت منه الحيوانات"], en: ["Yes, as long as it is clear", "No, it may contain germs too small to see", "Yes, if it is cold", "Yes, if animals drink from it"] }, correct: 1,
        why: { ar: "الماء الصافي قد يخفي جراثيم ممرضة، لذلك لا نشرب أبداً ماءً غير معالج.", en: "Clear water can hide disease germs, so we never drink untreated water." } },
      { q: { ar: "ما الخطوة التي تقتل الجراثيم في الماء؟", en: "Which step kills the germs in water?" },
        options: { ar: ["الترشيح بقماش فقط", "ترك الماء في الشمس دقيقة", "الغلي القوي", "سكب الماء من قارورة إلى أخرى"], en: ["Filtering through cloth only", "Leaving water in the sun for a minute", "Strong boiling", "Pouring water from one bottle to another"] }, correct: 2,
        why: { ar: "الترشيح يزيل الشوائب الكبيرة، أما الغلي فيقتل الجراثيم الصغيرة الممرضة.", en: "Filtering removes large dirt, while boiling kills the tiny disease germs." } },
      { q: { ar: "من يستعمل أقراص أو مواد معالجة الماء الكيميائية؟", en: "Who should use water-treatment tablets or chemicals?" },
        options: { ar: ["أي كشاف وحده", "شخص بالغ فقط، باتباع التعليمات المكتوبة بدقة", "أصغر كشاف في الفرقة", "لا أحد، نضعها دون قراءة التعليمات"], en: ["Any scout alone", "An adult only, following the written instructions exactly", "The youngest scout in the troop", "Nobody reads instructions, we just add them"] }, correct: 1,
        why: { ar: "المواد الكيميائية تحتاج جرعة ووقتاً صحيحين، لذلك يتولاها البالغون حسب التعليمات.", en: "Chemicals need the correct dose and waiting time, so adults handle them following the instructions." } },
      { q: { ar: "بعد غلي الماء وتبريده، نخزنه مغطى في قارورة نظيفة.", en: "After boiling and cooling water, we store it covered in a clean bottle." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "التخزين النظيف المغطى يمنع تلوث الماء من جديد بالغبار والحشرات والأيدي.", en: "Clean covered storage stops the water being contaminated again by dust, insects and hands." } }
    ]
  }
]);
