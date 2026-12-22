/* Extra camp activities: farmer, camp cook, hiker and carpenter.
   All text bilingual (ar/en), every explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "farmer", icon: "🌾", category: "nature",
    name: { ar: "المزارع", en: "Farmer" },
    badge: { icon: "🌾", name: { ar: "شارة المزارع", en: "Farmer Badge" } },
    sub: { ar: "ازرع بذرة صغيرة واعتنِ بها حتى الحصاد", en: "Plant a small seed and care for it until harvest" },
    steps: [
      { text: { ar: "حضّر التربة: قلّبها بلطف وأزل الحجارة والأعشاب، وأضف سماداً عضوياً إن توفر", en: "Prepare the soil: turn it gently, remove stones and weeds, and add compost if you have some" },
        why: { ar: "التربة الرخوة الغنية تسمح للجذور بالانتشار وتغذي النبتة منذ البداية.", en: "Loose, rich soil lets roots spread and feeds the plant from the start." } },
      { text: { ar: "ازرع البذور في صفوف متباعدة، مثل القمح أو الخضروات، وغطّها بطبقة رقيقة من التربة", en: "Sow the seeds in spaced rows, like wheat or vegetables, and cover them with a thin layer of soil" },
        why: { ar: "التباعد بين البذور يمنح كل نبتة ضوءاً وماءً ومساحة للنمو.", en: "Spacing seeds gives every plant light, water and room to grow." } },
      { text: { ar: "اسقِ التربة بلطف حتى تبقى رطبة دون أن تغرق البذور", en: "Water the soil gently so it stays moist without drowning the seeds" },
        why: { ar: "البذرة تحتاج الماء لتنبت، لكن الماء الزائد قد يعفّنها قبل أن تخرج.", en: "A seed needs water to sprout, but too much water can rot it before it emerges." } },
      { text: { ar: "اعتنِ بالنبتة: أزل الأعشاب الضارة حولها واحمِها من الآفات دون مواد خطرة", en: "Care for the plant: pull weeds around it and protect it from pests without dangerous chemicals" },
        why: { ar: "الأعشاب الضارة تسرق الماء والغذاء والضوء من نبتتك الصغيرة.", en: "Weeds steal water, food and light from your young plant." } },
      { text: { ar: "راقب النمو بصبر، واسقِ عند الحاجة، ولاحظ تغير الأوراق والأزهار والثمار", en: "Watch it grow patiently, water when needed, and notice the leaves, flowers and fruit changing" },
        why: { ar: "الملاحظة المنتظمة تكشف العطش أو المرض مبكراً قبل أن تتأذى النبتة.", en: "Regular watching spots thirst or sickness early, before the plant is harmed." } },
      { text: { ar: "احصد الثمار عندما تنضج، مثل الزيتون أو التمر أو القمح، وشارك المحصول مع الآخرين", en: "Harvest when the crop is ripe, like olives, dates or wheat, and share the harvest with others" },
        why: { ar: "الحصاد في وقت النضج يعطي أفضل طعم، والمشاركة تجعل الفرحة أكبر.", en: "Harvesting when ripe gives the best taste, and sharing makes the joy bigger." } }
    ],
    quiz: [
      { q: { ar: "ماذا تحتاج البذرة لكي تنبت؟", en: "What does a seed need in order to sprout?" },
        options: { ar: ["الظلام التام والجفاف", "الثلج والبرد الشديد", "الماء والدفء والهواء", "الريح القوية فقط"], en: ["Total darkness and dryness", "Snow and severe cold", "Water, warmth and air", "Strong wind only"] }, correct: 2,
        why: { ar: "الماء يوقظ البذرة، والدفء والهواء يساعدانها على بدء النمو.", en: "Water wakes the seed, and warmth and air help it start growing." } },
      { q: { ar: "لماذا نزيل الأعشاب الضارة من حول النبتة؟", en: "Why do we remove weeds from around a plant?" },
        options: { ar: ["لأنها تنافس النبتة على الماء والضوء والغذاء", "لأن لونها أخضر", "لأنها تجلب المطر", "لا سبب لذلك"], en: ["Because they compete with the plant for water, light and food", "Because they are green", "Because they bring rain", "There is no reason"] }, correct: 0,
        why: { ar: "إزالة الأعشاب تترك الماء والغذاء والضوء كله لنبتتك.", en: "Removing weeds leaves all the water, food and light for your plant." } },
      { q: { ar: "القمح ينضج ويصبح جاهزاً للحصاد بعد يوم واحد من زرعه.", en: "Wheat ripens and is ready to harvest one day after sowing." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "القمح يحتاج أشهراً من النمو حتى تصفرّ سنابله وتنضج حبوبه.", en: "Wheat needs months of growth before its ears turn golden and its grains ripen." } },
      { q: { ar: "أي محصول تشتهر به واحات جنوب الجزائر؟", en: "Which crop are the oases of southern Algeria famous for?" },
        options: { ar: ["التفاح", "التمر", "الكرز", "الفراولة"], en: ["Apples", "Dates", "Cherries", "Strawberries"] }, correct: 1,
        why: { ar: "نخيل التمر يحب شمس الجنوب وحرارته، وتمر دقلة نور من أشهر ثماره.", en: "Date palms love the south's sun and heat, and Deglet Nour is one of their most famous fruits." } }
    ]
  },
  {
    id: "cook", icon: "🍳", category: "camp",
    name: { ar: "طباخ المخيم", en: "Camp Cook" },
    badge: { icon: "🍳", name: { ar: "شارة الطباخ", en: "Camp Cook Badge" } },
    sub: { ar: "اطبخ طعاماً لذيذاً في المخيم بأمان ونظافة", en: "Cook tasty camp food safely and cleanly" },
    steps: [
      { text: { ar: "اغسل يديك جيداً بالماء والصابون قبل لمس الطعام وبعد لمس أي شيء متسخ", en: "Wash your hands well with soap and water before touching food and after touching anything dirty" },
        why: { ar: "الأيدي النظيفة تمنع الجراثيم من الانتقال إلى الطعام وإمراض الأصدقاء.", en: "Clean hands stop germs reaching the food and making friends ill." } },
      { text: { ar: "نظّف مكان الطبخ ورتّب المكونات والأدوات قبل أن تبدأ", en: "Clean the cooking area and lay out ingredients and tools before you start" },
        why: { ar: "المكان المرتب النظيف يمنع تلوث الطعام ويجعل الطبخ أسهل وأكثر أماناً.", en: "A tidy, clean area prevents food contamination and makes cooking easier and safer." } },
      { text: { ar: "اطبخ بإشراف قائد، وأبعد الشعر والملابس الفضفاضة عن النار، واستعمل قفازات أو قطعة قماش للقدور الساخنة", en: "Cook with a leader supervising, keep hair and loose clothes away from fire, and use gloves or a cloth for hot pots" },
        why: { ar: "النار والقدور الساخنة قد تحرق بسرعة، فالإشراف والحذر يحميانك.", en: "Fire and hot pots can burn quickly, so supervision and care protect you." } },
      { text: { ar: "اطبخ الطعام جيداً حتى ينضج تماماً، خاصة اللحم والبيض", en: "Cook food thoroughly until it is fully done, especially meat and eggs" },
        why: { ar: "الطبخ الكامل يقتل الجراثيم الضارة التي قد تكون في الطعام النيء.", en: "Thorough cooking kills harmful germs that may be in raw food." } },
      { text: { ar: "لا تترك الطبخ دون مراقبة أبداً، وابقَ قريباً حتى تنتهي", en: "Never leave cooking unattended, and stay nearby until you finish" },
        why: { ar: "القدر المتروك قد يفيض أو يحترق أو يشعل ناراً دون أن ينتبه أحد.", en: "An unattended pot can boil over, burn or start a fire with nobody noticing." } },
      { text: { ar: "قدّم الطعام ساخناً، واحفظ البقايا مغطاة في مكان بارد، ثم اغسل الأدوات ونظّف المكان", en: "Serve the food hot, store leftovers covered in a cool place, then wash the tools and clean the area" },
        why: { ar: "حفظ الطعام مغطى وبارداً يبطئ فساده، والتنظيف يترك المخيم آمناً من الحشرات والحيوانات.", en: "Keeping food covered and cool slows it spoiling, and cleaning keeps camp safe from insects and animals." } }
    ],
    quiz: [
      { q: { ar: "ما أول خطوة قبل تحضير الطعام في المخيم؟", en: "What is the first step before preparing food at camp?" },
        options: { ar: ["تذوق الطعام", "غسل اليدين بالماء والصابون", "إشعال نار كبيرة", "فتح كل العلب"], en: ["Tasting the food", "Washing hands with soap and water", "Lighting a big fire", "Opening all the tins"] }, correct: 1,
        why: { ar: "غسل اليدين أولاً يمنع الجراثيم من الوصول إلى طعام الجميع.", en: "Washing hands first stops germs reaching everyone's food." } },
      { q: { ar: "يمكننا ترك القدر على النار والذهاب للعب بعيداً عنه.", en: "We can leave a pot on the fire and go off to play far away." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "الطبخ دون مراقبة خطر، فقد يفيض القدر أو يحترق الطعام أو تنتشر النار.", en: "Unattended cooking is dangerous: the pot can boil over, food can burn, or fire can spread." } },
      { q: { ar: "كيف نتأكد أن اللحم نضج جيداً؟", en: "How do we make sure meat is cooked thoroughly?" },
        options: { ar: ["يبقى وردياً من الداخل", "يكون بارداً من الداخل", "لا يبقى فيه لون وردي ويخرج منه بخار ساخن", "نطبخه دقيقة واحدة فقط"], en: ["It stays pink inside", "It is cold inside", "No pink remains inside and it steams hot", "We cook it for only one minute"] }, correct: 2,
        why: { ar: "اختفاء اللون الوردي وخروج البخار علامتان على أن الحرارة قتلت الجراثيم.", en: "No pink colour and rising steam are signs the heat has killed the germs." } },
      { q: { ar: "كيف نحفظ بقايا الطعام بأمان بعد الوجبة؟", en: "How do we store leftover food safely after a meal?" },
        options: { ar: ["نتركها مكشوفة في الشمس", "نضعها قرب النار", "نخفيها في الخيمة دون غطاء", "نغطيها ونضعها في مكان بارد ونأكلها سريعاً"], en: ["Leave it uncovered in the sun", "Put it next to the fire", "Hide it uncovered in the tent", "Cover it, keep it somewhere cool and eat it soon"] }, correct: 3,
        why: { ar: "الغطاء والبرودة يبطئان نمو الجراثيم ويحميان الطعام من الحشرات.", en: "A cover and coolness slow germs growing and protect food from insects." } }
    ]
  },
  {
    id: "hiker", icon: "🥾", category: "camp",
    name: { ar: "الرحالة", en: "Hiker" },
    badge: { icon: "🥾", name: { ar: "شارة الرحالة", en: "Hiker Badge" } },
    sub: { ar: "استعد لرحلة مشي آمنة وممتعة في الطبيعة", en: "Get ready for a safe and fun hike in nature" },
    steps: [
      { text: { ar: "خطط للطريق مع القائد وأخبر شخصاً مسؤولاً أين ستذهب ومتى ستعود", en: "Plan the route with your leader and tell a responsible person where you are going and when you will return" },
        why: { ar: "إذا تأخرت المجموعة، يعرف المسؤول أين يبحث عنها بسرعة.", en: "If the group is late, the responsible person knows where to look for it quickly." } },
      { text: { ar: "تحقق من حالة الطقس قبل الانطلاق واختر وقتاً مناسباً للرحلة", en: "Check the weather forecast before setting out and choose a suitable time for the hike" },
        why: { ar: "معرفة المطر أو الحر الشديد مسبقاً تساعدك على الاستعداد أو تأجيل الرحلة بأمان.", en: "Knowing about rain or extreme heat in advance helps you prepare or postpone safely." } },
      { text: { ar: "احزم الماء والطعام والخريطة والبوصلة ومصباحاً وحقيبة إسعافات صغيرة", en: "Pack water, food, a map, a compass, a torch and a small first aid kit" },
        why: { ar: "الماء والطعام يحفظان طاقتك، والخريطة والإسعافات تساعدان عند الحاجة.", en: "Water and food keep your energy up, and a map and first aid help when needed." } },
      { text: { ar: "البس حذاءً مريحاً متيناً وملابس مناسبة للطقس، وقبعة في الشمس", en: "Wear comfortable, sturdy shoes and clothes suited to the weather, plus a hat in the sun" },
        why: { ar: "الحذاء المناسب يحمي قدميك من الحجارة، والملابس الصحيحة تحميك من الحر والبرد.", en: "Suitable shoes protect your feet from stones, and the right clothes protect you from heat and cold." } },
      { text: { ar: "امشِ مع المجموعة دون الابتعاد عنها، وخذ فترات راحة واشرب الماء بانتظام", en: "Walk with the group without straying away, take rest breaks and drink water regularly" },
        why: { ar: "البقاء مع المجموعة يمنع الضياع، والراحة والماء يمنعان التعب الشديد.", en: "Staying with the group prevents getting lost, and rest and water prevent exhaustion." } },
      { text: { ar: "اترك الطبيعة نظيفة: احمل نفاياتك معك ولا تقطف النباتات ولا تزعج الحيوانات", en: "Leave nature clean: carry your rubbish out, do not pick plants and do not disturb animals" },
        why: { ar: "الكشاف يترك المكان أجمل مما وجده، حتى يستمتع به من يأتي بعده.", en: "A scout leaves a place better than he found it, so those who come after can enjoy it." } }
    ],
    quiz: [
      { q: { ar: "قبل رحلة المشي، لماذا نخبر شخصاً مسؤولاً بطريقنا ووقت عودتنا؟", en: "Before a hike, why do we tell a responsible person our route and return time?" },
        options: { ar: ["للمفاخرة فقط", "حتى يحمل عنا الحقائب", "حتى يعرف أين يبحث عنا إذا تأخرنا", "لا فائدة من ذلك"], en: ["Just to show off", "So he carries our bags", "So he knows where to look if we are late", "It is of no use"] }, correct: 2,
        why: { ar: "معرفة الطريق ووقت العودة تجعل المساعدة سريعة إذا حدث تأخير أو طارئ.", en: "Knowing the route and return time makes help fast if there is a delay or emergency." } },
      { q: { ar: "ماذا نفعل إذا توقع الطقس عاصفة قوية يوم الرحلة؟", en: "What do we do if a strong storm is forecast on hike day?" },
        options: { ar: ["نؤجل الرحلة أو نغيّر خطتها مع القائد", "نمشي أسرع من العاصفة", "نختبئ تحت شجرة عالية", "نتجاهل الطقس تماماً"], en: ["Postpone the hike or change the plan with the leader", "Walk faster than the storm", "Shelter under a tall tree", "Ignore the weather completely"] }, correct: 0,
        why: { ar: "السلامة أولاً، فتأجيل رحلة أفضل من مواجهة عاصفة خطرة.", en: "Safety comes first: postponing a hike is better than facing a dangerous storm." } },
      { q: { ar: "من الآمن أن يبتعد كشاف وحده عن المجموعة لاستكشاف طريق جانبي.", en: "It is safe for a scout to leave the group alone to explore a side path." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 1,
        why: { ar: "الابتعاد وحيداً قد يسبب الضياع، فالكشاف يبقى مع مجموعته وقائده.", en: "Wandering off alone can lead to getting lost, so a scout stays with his group and leader." } },
      { q: { ar: "ماذا يعني «لا تترك أثراً» في رحلة المشي؟", en: "What does \"leave no trace\" mean on a hike?" },
        options: { ar: ["امشِ دون حذاء", "اكتب اسمك على الأشجار", "اترك نفاياتك خلفك", "احمل نفاياتك معك واترك المكان نظيفاً"], en: ["Walk without shoes", "Carve your name on trees", "Leave your rubbish behind", "Carry your rubbish out and leave the place clean"] }, correct: 3,
        why: { ar: "حمل النفايات يحمي الطبيعة والحيوانات ويترك المكان جميلاً للجميع.", en: "Carrying rubbish out protects nature and animals and leaves the place beautiful for everyone." } }
    ]
  },
  {
    id: "carpenter", icon: "🪵", category: "safety",
    name: { ar: "النجار", en: "Carpenter" },
    badge: { icon: "🪵", name: { ar: "شارة النجار", en: "Carpenter Badge" } },
    sub: { ar: "تعرف على أدوات النجارة واستعملها بأمان", en: "Learn woodwork tools and use them safely" },
    quiz: [
      { q: { ar: "عند استعمال المنشار اليدوي، أين يجب أن تكون أصابعك؟", en: "When using a hand saw, where should your fingers be?" },
        options: { ar: ["قريبة جداً من أسنان المنشار", "بعيدة عن خط القطع، ممسكة بالخشب من مكان آمن", "تحت الخشب مباشرة", "على نصل المنشار نفسه"], en: ["Very close to the saw teeth", "Away from the cutting line, holding the wood in a safe place", "Directly under the wood", "On the saw blade itself"] }, correct: 1,
        why: { ar: "إبعاد الأصابع عن خط القطع يحميها إذا انزلق المنشار فجأة.", en: "Keeping fingers away from the cutting line protects them if the saw slips suddenly." } },
      { q: { ar: "قبل نشر قطعة خشب، ما أفضل طريقة لتثبيتها؟", en: "Before sawing a piece of wood, what is the best way to hold it steady?" },
        options: { ar: ["أمسكها بقدمي", "أطلب من صديق إمساكها قرب المنشار", "أثبتها بملزمة على طاولة العمل", "أتركها تتحرك بحرية"], en: ["Hold it with my foot", "Ask a friend to hold it near the saw", "Clamp it in a vice on the workbench", "Let it move freely"] }, correct: 2,
        why: { ar: "الملزمة تثبت الخشب بقوة، فيبقى القطع مستقيماً ويداك بعيدتين عن الخطر.", en: "A clamp holds the wood firmly, so the cut stays straight and your hands stay away from danger." } },
      { q: { ar: "لماذا نلبس نظارات واقية عند النشر أو الصنفرة؟", en: "Why do we wear safety glasses when sawing or sanding?" },
        options: { ar: ["لحماية العينين من نشارة الخشب والغبار", "لرؤية الخشب بلون مختلف", "لأنها تبدو جميلة فقط", "لإخفاء العينين عن القائد"], en: ["To protect the eyes from sawdust and dust", "To see the wood in a different colour", "Just because they look nice", "To hide our eyes from the leader"] }, correct: 0,
        why: { ar: "نشارة صغيرة واحدة في العين مؤلمة، والنظارات تمنع وصولها إليها.", en: "One small wood chip in the eye hurts, and glasses stop it reaching the eye." } },
      { q: { ar: "ماذا تعني قاعدة النجار: «قِس مرتين واقطع مرة واحدة»؟", en: "What does the carpenter's rule \"measure twice, cut once\" mean?" },
        options: { ar: ["اقطع بسرعة دون قياس", "قس بعد القطع فقط", "اقطع قطعتين دائماً", "تأكد من القياس جيداً قبل القطع حتى لا تخطئ"], en: ["Cut quickly without measuring", "Measure only after cutting", "Always cut two pieces", "Check the measurement carefully before cutting so you do not make a mistake"] }, correct: 3,
        why: { ar: "الخشب المقطوع خطأ لا يعود كما كان، فالتأكد قبل القطع يوفر الوقت والخشب.", en: "Wood cut wrongly cannot be uncut, so checking first saves time and wood." } },
      { q: { ar: "ما فائدة صنفرة الخشب بورق الصنفرة بعد القطع؟", en: "What is the use of sanding wood with sandpaper after cutting?" },
        options: { ar: ["جعله أثقل", "تنعيم السطح وإزالة الشظايا الحادة", "تلوينه بالأحمر", "جعله أطول"], en: ["Making it heavier", "Smoothing the surface and removing sharp splinters", "Colouring it red", "Making it longer"] }, correct: 1,
        why: { ar: "الصنفرة تزيل الشظايا التي قد تجرح اليد وتجعل الخشب ناعماً وجميلاً.", en: "Sanding removes splinters that could cut your hand and makes the wood smooth and neat." } },
      { q: { ar: "ما التصرف الآمن مع أدوات النجارة الحادة؟", en: "What is the safe way to behave with sharp woodwork tools?" },
        options: { ar: ["استعمالها وحدي دون إخبار أحد", "اللعب بها مع الأصدقاء", "تركها على الأرض بعد الانتهاء", "استعمالها بإشراف شخص بالغ وإعادتها إلى مكانها بعد الانتهاء"], en: ["Using them alone without telling anyone", "Playing with them with friends", "Leaving them on the floor when finished", "Using them with an adult supervising and putting them back in their place afterwards"] }, correct: 3,
        why: { ar: "إشراف البالغ يمنع الحوادث، وإعادة الأدوات إلى مكانها تحمي من يأتي بعدك.", en: "Adult supervision prevents accidents, and putting tools away protects whoever comes next." } }
    ]
  }
]);
