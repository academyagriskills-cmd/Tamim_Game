/* Extra arts activities: musician, painter, tailor, journalist.
   All text bilingual (ar/en), every explanation is a one-line «لماذا؟» / "Why?" card. */
window.ACTIVITIES = (window.ACTIVITIES || []).concat([
  {
    id: "musician", icon: "🎵", category: "hobbies",
    name: { ar: "الموسيقي", en: "Musician" },
    sub: { ar: "أناشيد كشفية وإيقاع وآلات موسيقية", en: "Scout songs, rhythm and musical instruments" },
    badge: { icon: "🎵", name: { ar: "شارة الموسيقي", en: "Musician Badge" } },
    quiz: [
      { q: { ar: "ما هو الإيقاع في الموسيقى؟", en: "What is rhythm in music?" },
        options: { ar: ["نبض منتظم تتكرر فيه الضربات بترتيب", "لون الآلة الموسيقية", "اسم المغني", "مكان الحفل"], en: ["A regular pulse where beats repeat in a pattern", "The colour of the instrument", "The singer's name", "The place of the concert"] }, correct: 0,
        why: { ar: "الإيقاع مثل نبض القلب، يساعد الجميع على الغناء والتصفيق معاً في الوقت نفسه.", en: "Rhythm is like a heartbeat: it helps everyone sing and clap together in time." } },
      { q: { ar: "عند غناء نشيد جماعي، ماذا يفعل الكشاف الجيد؟", en: "When singing a group song, what does a good scout do?" },
        options: { ar: ["يصرخ أعلى من الجميع", "يستمع للآخرين ويغني معهم بنفس الإيقاع", "يغني نشيداً مختلفاً", "يغطي أذنيه"], en: ["Shouts louder than everyone", "Listens to the others and sings with them in the same rhythm", "Sings a different song", "Covers his ears"] }, correct: 1,
        why: { ar: "الغناء الجماعي ينجح حين نستمع لبعضنا، فتصبح الأصوات صوتاً واحداً جميلاً.", en: "Group singing works when we listen to each other, so many voices become one beautiful voice." } },
      { q: { ar: "أي آلة يُنفخ فيها لإخراج الصوت؟", en: "Which instrument do you blow into to make sound?" },
        options: { ar: ["الطبل", "الغيتار", "المزمار", "الدف"], en: ["Drum", "Guitar", "Flute (mizmar)", "Tambourine (daff)"] }, correct: 2,
        why: { ar: "المزمار آلة نفخ، بينما الطبل والدف يُقرعان والغيتار تُعزف أوتاره.", en: "The mizmar is a wind instrument, while drums are struck and guitar strings are plucked." } },
      { q: { ar: "كيف نعتني بآلة موسيقية بعد استعمالها؟", en: "How do we care for a musical instrument after using it?" },
        options: { ar: ["نتركها في الشمس والمطر", "ننظفها ونحفظها في مكان آمن جاف", "نرميها في الحقيبة مع الأحذية", "نبللها بالماء"], en: ["Leave it in sun and rain", "Clean it and store it in a safe, dry place", "Throw it in the bag with the shoes", "Soak it in water"] }, correct: 1,
        why: { ar: "التنظيف والحفظ الجاف يحميان الآلة من الكسر والصدأ فتعيش طويلاً.", en: "Cleaning and dry storage protect the instrument from damage and rust so it lasts." } },
      { q: { ar: "المخيم قريب من بيوت الجيران وحان وقت النوم. ماذا نفعل؟", en: "The camp is near neighbours' homes and it is bedtime. What do we do?" },
        options: { ar: ["نغني بأعلى صوت", "نقرع الطبول طوال الليل", "نخفض أصواتنا احتراماً لراحة الجيران", "نوقظ الجيران لينضموا إلينا"], en: ["Sing at the top of our voices", "Beat drums all night", "Lower our voices out of respect for the neighbours' rest", "Wake the neighbours to join us"] }, correct: 2,
        why: { ar: "الكشاف مهذب: نستمتع بأناشيدنا في وقتها ونحترم هدوء الجيران ليلاً.", en: "A scout is courteous: we enjoy our songs at the right time and respect neighbours' quiet at night." } },
      { q: { ar: "التصفيق على الإيقاع يساعد الفرقة على البقاء معاً في النشيد.", en: "Clapping to the rhythm helps the group stay together in a song." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الإيقاع المشترك يجمع الأصوات، فلا يسبق أحد ولا يتأخر عن الباقين.", en: "A shared rhythm unites the voices so nobody races ahead or falls behind." } }
    ]
  },
  {
    id: "painter", icon: "🎨", category: "hobbies",
    name: { ar: "الرسام", en: "Painter" },
    sub: { ar: "الألوان والرسم من الطبيعة", en: "Colours and painting from nature" },
    badge: { icon: "🎨", name: { ar: "شارة الرسام", en: "Painter Badge" } },
    quiz: [
      { q: { ar: "ما الألوان الأساسية في الرسم؟", en: "What are the primary colours in painting?" },
        options: { ar: ["الأخضر والبرتقالي والبنفسجي", "الأحمر والأزرق والأصفر", "الأسود والأبيض والرمادي", "الوردي والذهبي والفضي"], en: ["Green, orange and purple", "Red, blue and yellow", "Black, white and grey", "Pink, gold and silver"] }, correct: 1,
        why: { ar: "من الأحمر والأزرق والأصفر نخلط ألواناً كثيرة، لذلك تسمى الأساسية.", en: "From red, blue and yellow we can mix many colours, so they are called primary." } },
      { q: { ar: "ماذا نحصل عليه عند خلط الأزرق مع الأصفر؟", en: "What do we get when we mix blue with yellow?" },
        options: { ar: ["الأحمر", "البني", "الأخضر", "البنفسجي"], en: ["Red", "Brown", "Green", "Purple"] }, correct: 2,
        why: { ar: "الأزرق والأصفر يصنعان الأخضر، لون أوراق الشجر والعشب.", en: "Blue and yellow make green, the colour of leaves and grass." } },
      { q: { ar: "ماذا نحصل عليه عند خلط الأحمر مع الأبيض؟", en: "What do we get when we mix red with white?" },
        options: { ar: ["الوردي", "الأسود", "الأزرق", "الأخضر"], en: ["Pink", "Black", "Blue", "Green"] }, correct: 0,
        why: { ar: "الأبيض يفتّح اللون، فيصبح الأحمر وردياً ناعماً.", en: "White lightens a colour, so red becomes soft pink." } },
      { q: { ar: "كيف نعتني بفرشاة الرسم بعد الانتهاء؟", en: "How do we care for a paintbrush after finishing?" },
        options: { ar: ["نترك الطلاء يجف عليها", "نغسلها بالماء ونجففها بلطف", "نقص شعرها", "نرميها في التراب"], en: ["Leave the paint to dry on it", "Wash it with water and dry it gently", "Cut its bristles", "Throw it in the dirt"] }, correct: 1,
        why: { ar: "الفرشاة النظيفة تبقى ناعمة وترسم خطوطاً جميلة في المرة القادمة.", en: "A clean brush stays soft and paints beautiful lines next time." } },
      { q: { ar: "ترسم منظراً طبيعياً في الغابة. ما التصرف الصحيح؟", en: "You are painting a landscape in the forest. What is the right behaviour?" },
        options: { ar: ["أقطف الأزهار لأرسمها عن قرب", "أحفر اسمي على الشجرة", "أرسم ما أراه دون أن أؤذي النباتات وأجمع نفاياتي", "أترك علب الألوان في الغابة"], en: ["Pick the flowers to paint them up close", "Carve my name on the tree", "Paint what I see without harming plants and take my rubbish away", "Leave the paint pots in the forest"] }, correct: 2,
        why: { ar: "الفنان الكشاف يترك الطبيعة كما وجدها، فاللوحة تبقى والغابة تبقى جميلة.", en: "A scout artist leaves nature as he found it: the painting stays, and so does the forest's beauty." } },
      { q: { ar: "خلط كل الألوان معاً يعطينا عادة لوناً داكناً مائلاً إلى البني.", en: "Mixing all colours together usually gives a dark, brownish colour." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "لذلك نخلط لونين أو ثلاثة فقط في كل مرة لنحافظ على ألوان نظيفة.", en: "That is why we mix only two or three colours at a time to keep colours clean." } }
    ]
  },
  {
    id: "tailor", icon: "🧵", category: "hobbies",
    name: { ar: "الخياط", en: "Tailor" },
    sub: { ar: "أساسيات الخياطة والسلامة مع الإبرة", en: "Sewing basics and needle safety" },
    badge: { icon: "🧵", name: { ar: "شارة الخياط", en: "Tailor Badge" } },
    quiz: [
      { q: { ar: "ما فائدة الكشتبان في الخياطة؟", en: "What is a thimble for in sewing?" },
        options: { ar: ["حماية الإصبع عند دفع الإبرة", "قياس القماش", "قص الخيط", "تلوين القماش"], en: ["Protecting the finger when pushing the needle", "Measuring cloth", "Cutting thread", "Colouring cloth"] }, correct: 0,
        why: { ar: "الكشتبان غطاء معدني صغير يحمي إصبعك من وخز الإبرة.", en: "A thimble is a small metal cap that protects your finger from the needle's prick." } },
      { q: { ar: "أين نحفظ الإبر بعد الانتهاء من الخياطة؟", en: "Where do we keep needles after sewing?" },
        options: { ar: ["على الأرض", "في وسادة إبر أو علبة مغلقة بعيداً عن الصغار", "في جيب القميص", "بين صفحات كتاب دون انتباه"], en: ["On the floor", "In a pincushion or closed box, away from little children", "In a shirt pocket", "Between book pages without care"] }, correct: 1,
        why: { ar: "الإبرة الضائعة قد تجرح أحداً، فمكانها الآمن وسادة الإبر أو العلبة المغلقة.", en: "A lost needle can hurt someone, so its safe place is a pincushion or a closed box." } },
      { q: { ar: "لخياطة زر سقط من القميص، ما أول خطوة؟", en: "To sew back a button that fell off a shirt, what is the first step?" },
        options: { ar: ["أقص القميص", "ألصق الزر بالغراء القوي", "أمرر الخيط في ثقب الإبرة وأعقد طرفه", "أرمي القميص"], en: ["Cut the shirt", "Glue the button with strong glue", "Thread the needle and knot the end of the thread", "Throw the shirt away"] }, correct: 2,
        why: { ar: "الخيط المعقود يثبت في القماش، ثم نمرر الإبرة في ثقوب الزر عدة مرات.", en: "The knotted thread holds in the cloth, then we pass the needle through the button holes several times." } },
      { q: { ar: "بماذا نقص الخيط والقماش بأمان؟", en: "What do we cut thread and cloth with safely?" },
        options: { ar: ["بالأسنان", "بمقص حاد نمسكه بعناية ونغلقه بعد الاستعمال", "بسكين المطبخ الكبيرة", "بتمزيقه باليد دائماً"], en: ["With our teeth", "With sharp scissors held carefully and closed after use", "With a big kitchen knife", "Always by tearing by hand"] }, correct: 1,
        why: { ar: "المقص المغلق والمحفوظ في مكانه يحمي الأصابع ويقص بدقة.", en: "Scissors closed and stored in their place protect fingers and cut precisely." } },
      { q: { ar: "ماذا نفعل إذا وخزتنا الإبرة وخرج قليل من الدم؟", en: "What do we do if a needle pricks us and a little blood comes out?" },
        options: { ar: ["نخفي الأمر ونكمل", "نغسل المكان بالماء والصابون ونخبر شخصاً بالغاً", "نضع تراباً على الجرح", "نلمس الجرح بأيدٍ متسخة"], en: ["Hide it and carry on", "Wash the spot with water and soap and tell an adult", "Put dirt on the wound", "Touch the wound with dirty hands"] }, correct: 1,
        why: { ar: "الماء والصابون ينظفان الجرح الصغير، والبالغ يتأكد أن كل شيء بخير.", en: "Water and soap clean the small wound, and an adult makes sure everything is fine." } },
      { q: { ar: "إصلاح ملابسنا بدل رميها يحافظ على البيئة ويوفر المال.", en: "Mending our clothes instead of throwing them away protects the environment and saves money." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "الكشاف مقتصد: زر مخيط أو رقعة صغيرة تعيد للثوب حياته.", en: "A scout is thrifty: a sewn button or a small patch gives a garment new life." } }
    ]
  },
  {
    id: "journalist", icon: "📰", category: "hobbies",
    name: { ar: "الصحفي", en: "Journalist" },
    sub: { ar: "كتابة خبر صحيح عن نشاطات الفوج", en: "Writing a truthful report about troop activities" },
    badge: { icon: "📰", name: { ar: "شارة الصحفي", en: "Journalist Badge" } },
    quiz: [
      { q: { ar: "ما أول ما يفعله الصحفي قبل نشر خبر؟", en: "What is the first thing a journalist does before publishing news?" },
        options: { ar: ["ينشر بسرعة دون تحقق", "يتحقق من صحة المعلومات من مصدر موثوق", "يخترع تفاصيل مثيرة", "ينسخ خبراً قديماً"], en: ["Publishes quickly without checking", "Checks the facts with a reliable source", "Invents exciting details", "Copies an old story"] }, correct: 1,
        why: { ar: "الخبر الصحيح يبني ثقة القراء، أما الإشاعة فتضر الناس.", en: "True news builds readers' trust, while rumours harm people." } },
      { q: { ar: "ما هو «العنوان» في الخبر الصحفي؟", en: "What is the 'headline' in a news report?" },
        options: { ar: ["اسم الصحفي فقط", "جملة قصيرة تلخص أهم ما في الخبر", "آخر سطر في الخبر", "رقم الصفحة"], en: ["Only the journalist's name", "A short sentence summarising the most important part of the news", "The last line of the report", "The page number"] }, correct: 1,
        why: { ar: "العنوان الجيد يخبر القارئ بموضوع الخبر في كلمات قليلة.", en: "A good headline tells the reader the topic of the news in a few words." } },
      { q: { ar: "تريد تصوير كشافين ونشر الصورة في مجلة الفوج. ماذا تفعل؟", en: "You want to photograph scouts and publish the photo in the troop magazine. What do you do?" },
        options: { ar: ["أصورهم دون أن يعلموا", "أطلب إذنهم وإذن القائد أولاً", "أنشر صورة قديمة لأشخاص آخرين", "أصورهم وهم نائمون"], en: ["Photograph them without them knowing", "Ask their permission and the leader's first", "Publish an old photo of other people", "Photograph them while they sleep"] }, correct: 1,
        why: { ar: "احترام خصوصية الآخرين يبدأ بطلب الإذن قبل التصوير والنشر.", en: "Respecting others' privacy starts with asking permission before photographing and publishing." } },
      { q: { ar: "سمعت خبراً غريباً من صديق ولا تعرف إن كان صحيحاً. ماذا تفعل؟", en: "You heard strange news from a friend and do not know if it is true. What do you do?" },
        options: { ar: ["أنشره فوراً ليصل للجميع", "أضيف إليه تفاصيل من عندي", "لا أنشره حتى أتحقق منه", "أرسله لكل معارفي"], en: ["Publish it at once so everyone sees it", "Add details of my own", "Do not publish it until I check it", "Send it to all my contacts"] }, correct: 2,
        why: { ar: "نشر الإشاعات دون تحقق ينشر الخوف والخطأ، والكشاف صادق ومتأنٍّ.", en: "Spreading unchecked rumours spreads fear and error; a scout is truthful and careful." } },
      { q: { ar: "ما الأسئلة التي يجيب عنها الخبر الجيد؟", en: "Which questions does a good news report answer?" },
        options: { ar: ["من؟ ماذا؟ متى؟ أين؟ ولماذا؟", "كم السعر فقط؟", "ما لون الورق؟", "من الأسرع؟"], en: ["Who? What? When? Where? and Why?", "Only how much it costs?", "What colour is the paper?", "Who is fastest?"] }, correct: 0,
        why: { ar: "بهذه الأسئلة الخمسة يعرف القارئ القصة كاملة دون نقص.", en: "With these five questions the reader knows the whole story with nothing missing." } },
      { q: { ar: "الصحفي الجيد ينقل كلام الناس كما قالوه دون تغيير معناه.", en: "A good journalist reports people's words as they said them, without changing their meaning." },
        options: { ar: ["صح", "خطأ"], en: ["True", "False"] }, correct: 0,
        why: { ar: "تغيير كلام الناس خيانة للأمانة، والصدق أول صفات الصحفي والكشاف.", en: "Changing people's words breaks trust; honesty is the first quality of a journalist and a scout." } }
    ]
  }
]);
