/* «الأناشيد الكشفية» — 12 songs in two labelled groups, matching the
   hosted Space: 6 official/patriotic songs (group "official", readable
   established verses + English meaning, heard via read-aloud) and 6
   songs written originally for this game (group "original", original
   lyrics and simple melodies; each melody is one array of
   [frequencyHz, beats] notes per lyric line for karaoke highlight). */
(function () {
  "use strict";
  var D3 = 146.83, E3 = 164.81, F3 = 174.61, G3 = 196.00, A3 = 220.00, B3 = 246.94;
  var C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00,
      A4 = 440.00, B4 = 493.88, C5 = 523.25, D5 = 587.33, E5 = 659.25;

  window.ANTHEMS = [
    {
      id: "kashaf-hayya", icon: "⚜️", group: "official",
      title: { ar: "كشاف هيّا طلق المحيّا", en: "Scout, Come Forth Cheerfully" },
      occasion: { ar: "النشيد الرسمي للكشافة الإسلامية الجزائرية، يُنشد في التجمعات والمناسبات الكشفية.",
                  en: "The official anthem of the Algerian Muslim Scouts, sung at gatherings and scout occasions." },
      lines: {
        ar: ["كشاف هيّا طلق المحيّا", "أدِّ إلى الهدى رسالة الفدا", "بأيدي سفرةٍ كرامٍ بررة", "كشاف هيّا هيّا كشاف",
             "بشّر بنا العالمين واهتف بنا كل حين", "نحن الملاك الأمين نحن ابتسام الحزين", "من كل جنسٍ من كل دين"],
        en: ["Scout, come forth with a cheerful face", "Deliver the message of sacrifice to guidance",
             "With the hands of noble, righteous envoys", "Scout, come on, come on, O scout",
             "Bring glad tidings of us to the worlds, call out for us at all times",
             "We are the trustworthy angel, we are the smile of the sorrowful",
             "From every race, from every faith"]
      }
    },
    {
      id: "shuddu-alrihal", icon: "🎒", group: "official",
      title: { ar: "شدّوا الرحال", en: "Pack Up and Set Out" },
      occasion: { ar: "نشيد كشفي تقليدي يُنشد عند الانطلاق إلى المخيم والرحلات.",
                  en: "A traditional scout song sung when setting out for camp and hikes." },
      lines: {
        ar: ["شدّوا الرحال وهيّا معنا", "هاتوا الحقائب هاتوا الحبال", "في الغابة تحلو أيامنا", "وإلى العلا تعلو الجبال",
             "سنمشي ونمشي وزادٌ قليل", "سنعلو ونختفي بين الهضاب", "طريقنا صعبٌ طويل", "لكننا نهوى الصعاب"],
        en: ["Pack up and set out, come along with us", "Bring the bags, bring the ropes",
             "In the forest our days are sweet", "And toward the heights the mountains rise",
             "We will walk and walk with little provision", "We will climb and vanish among the hills",
             "Our road is hard and long", "But we love a challenge"]
      }
    },
    {
      id: "kashaf-albilad", icon: "🛡️", group: "official",
      title: { ar: "نحن كشاف البلاد", en: "We Are the Scouts of the Land" },
      occasion: { ar: "نشيد كشفي تقليدي عن صدق الكشاف وعمله وخدمته لوطنه.",
                  en: "A traditional scout song about the scout's honesty, work and service to his homeland." },
      lines: {
        ar: ["نحن كشاف البلاد خير ركنٍ للوطن", "في طريق الحق نمضي لا نبالي بالمحن",
             "شيمة الكشاف صدقٌ روحه روح العمل", "وهو للعطاء ذخرٌ وعمادٌ وأمل"],
        en: ["We are the scouts of the land, the homeland's finest pillar",
             "On the path of truth we go, heedless of trials",
             "The scout's trait is honesty; his spirit is a spirit of work",
             "He is a store of giving, a support and a hope"]
      }
    },
    {
      id: "min-jibalina", icon: "⛰️", group: "official",
      title: { ar: "من جبالنا", en: "From Our Mountains" },
      occasion: { ar: "نشيد وطني جزائري من كلمات محمد العيد آل خليفة، يُنشد في المناسبات الوطنية والكشفية.",
                  en: "An Algerian patriotic song by Mohamed Laid Al-Khalifa, sung on national and scout occasions." },
      lines: {
        ar: ["من جبالنا طلع صوت الأحرار", "ينادينا للاستقلال ينادينا للاستقلال", "لاستقلال وطننا",
             "تضحيتنا للوطن خيرٌ من الحياة", "أضحّي بحياتي وبمالي عليك",
             "يا بلادي يا بلادي أنا لا أهوى سواك", "قد سلا الدنيا فؤادي وتفانى في هواك"],
        en: ["From our mountains rose the voice of the free", "Calling us to independence, calling us to independence",
             "To the independence of our homeland", "Our sacrifice for the homeland is better than life",
             "I sacrifice my life and my wealth for you", "O my country, O my country, I love none but you",
             "My heart has forgotten the world and devoted itself to your love"]
      }
    },
    {
      id: "shaab-aljazair", icon: "🌿", group: "official",
      title: { ar: "شعب الجزائر مسلم", en: "The People of Algeria Are Muslim" },
      occasion: { ar: "قصيدة العلامة عبد الحميد بن باديس، نشيد وطني يُنشد في المناسبات الوطنية والكشفية.",
                  en: "A poem by Abdelhamid Ben Badis, a patriotic song sung on national and scout occasions." },
      lines: {
        ar: ["شعب الجزائر مسلمٌ وإلى العروبة ينتسب", "من قال حاد عن أصله أو قال مات فقد كذب",
             "أو رام إدماجاً له رام المحال من الطلب", "يا نشء أنت رجاؤنا وبك الصباح قد اقترب",
             "خذ للحياة سلاحها وخض الخطوب ولا تهب", "وارفع منار العدل والإحسان واصدم من غصب"],
        en: ["The people of Algeria are Muslim and belong to Arabness",
             "Whoever says they strayed from their origin, or died, has lied",
             "Or whoever sought to assimilate them sought the impossible",
             "O youth, you are our hope, and through you the morning draws near",
             "Take up life's weapon, face hardships and do not fear",
             "Raise the beacon of justice and kindness, and confront the usurper"]
      }
    },
    {
      id: "qassaman", icon: "🇩🇿", group: "official",
      title: { ar: "قسماً (النشيد الوطني)", en: "Kassaman (National Anthem)" },
      occasion: { ar: "النشيد الوطني الجزائري من كلمات مفدي زكريا، يُنشد وقوفاً في المناسبات الرسمية ورفع العلم.",
                  en: "Algeria's national anthem, words by Moufdi Zakaria, sung standing on official occasions and at flag raising." },
      lines: {
        ar: ["قسماً بالنازلات الماحقات", "والدماء الزاكيات الطاهرات", "والبنود اللامعات الخافقات",
             "في الجبال الشامخات الشاهقات", "نحن ثرنا فحياةٌ أو ممات", "وعقدنا العزم أن تحيا الجزائر",
             "فاشهدوا فاشهدوا فاشهدوا"],
        en: ["We swear by the crushing calamities", "And the pure, generous blood",
             "And the shining, fluttering banners", "In the towering, lofty mountains",
             "We rose up: life or death", "And we resolved that Algeria shall live",
             "So bear witness, bear witness, bear witness"]
      }
    },
    {
      id: "march", group: "original", icon: "🥁", bpm: 112,
      title: { ar: "هيا بنا يا كشاف", en: "Come On, Scout" },
      lines: {
        ar: [
          "هيا بنا يا كشاف نمشي على الدرب الطويل",
          "نحمل في القلب أملاً ونرفع الرأس الأصيل",
          "خطواتنا ثابتةٌ وعزمنا لا يلين",
          "نخدم الناس بحبٍّ ونصون عهد الأمين",
          "هيا بنا يا كشاف والشمس تشرق في الصباح",
          "نزرع الخير بذوراً في السهول وفي البطاح",
          "يدُنا تبني وتُعطي وقلبُنا لا يخون",
          "نحن أبناء الجزائر عهدُنا أن نكون",
          "هيا بنا يا كشاف نحو غدٍ أجملِ",
          "بالعلم والعمل نمضي وبروحٍ لا تملِّ"
        ],
        en: [
          "Come on, scout, we walk the long road together",
          "Hope in our hearts and our heads held high",
          "Our steps are steady and our will never bends",
          "We serve people with love and keep our promise true",
          "Come on, scout, as the sun rises in the morning",
          "We sow seeds of kindness on plains and in valleys",
          "Our hands build and give, and our hearts stay loyal",
          "We are children of Algeria, and this is our vow",
          "Come on, scout, toward a brighter tomorrow",
          "With knowledge and work we go, with a tireless spirit"
        ]
      },
      melody: [
        [[C4, 1], [E4, 1], [G4, 1], [E4, 1]],
        [[F4, 1], [E4, 1], [D4, 1], [C4, 2]],
        [[C4, 1], [E4, 1], [G4, 1], [A4, 1]],
        [[G4, 1], [E4, 1], [D4, 2]],
        [[C4, 1], [E4, 1], [G4, 1], [E4, 1]],
        [[F4, 1], [A4, 1], [G4, 1], [E4, 1]],
        [[D4, 1], [E4, 1], [F4, 1], [D4, 1]],
        [[E4, 1], [D4, 1], [C4, 2]],
        [[G4, 1], [A4, 1], [C5, 1], [A4, 1]],
        [[G4, 1], [E4, 1], [D4, 1], [C4, 2]]
      ]
    },
    {
      id: "campfire", group: "original", icon: "🔥", bpm: 84,
      title: { ar: "نار المخيم", en: "The Campfire" },
      lines: {
        ar: [
          "حول نار المخيم نجلس في المساء",
          "تتراقص ألسنة النور وتعلو في السماء",
          "نحكي قصص الأجداد ونضحك في صفاء",
          "ونرشف شاي الأعشاب تحت ضوء القمر",
          "دفء النار يجمعنا أصدقاء أوفياء",
          "نغني معاً بصوتٍ يملأ هذا الفضاء",
          "نحرس النار بحذرٍ فالسلامة أولاً",
          "لا نتركها وحيدةً ولا نقترب عبثاً",
          "نطفئها بالماء تماماً قبل أن ننام",
          "ونترك أرض المخيم نظيفةً في الختام"
        ],
        en: [
          "Around the campfire we sit in the evening",
          "Tongues of light dance and rise into the sky",
          "We tell stories of our grandparents and laugh together",
          "And sip herb tea beneath the light of the moon",
          "The fire's warmth gathers us, loyal friends",
          "We sing together, our voices filling the air",
          "We guard the fire with care, for safety comes first",
          "We never leave it alone or come too close in play",
          "We put it out fully with water before we sleep",
          "And leave the campsite clean at the end of the day"
        ]
      },
      melody: [
        [[E4, 1.5], [G4, 0.5], [A4, 1], [G4, 1]],
        [[E4, 1.5], [D4, 0.5], [E4, 2]],
        [[F4, 1.5], [A4, 0.5], [G4, 1], [F4, 1]],
        [[E4, 1], [D4, 1], [C4, 2]],
        [[E4, 1.5], [G4, 0.5], [A4, 1], [C5, 1]],
        [[B4, 1.5], [A4, 0.5], [G4, 2]],
        [[A4, 1], [G4, 1], [F4, 1], [E4, 1]],
        [[F4, 1], [E4, 1], [D4, 2]],
        [[E4, 1], [F4, 1], [G4, 1], [E4, 1]],
        [[D4, 1], [E4, 1], [C4, 2]]
      ]
    },
    {
      id: "stars", group: "original", icon: "🌙", bpm: 72,
      title: { ar: "تحت النجوم", en: "Under the Stars" },
      lines: {
        ar: [
          "تحت النجوم نسهر والليل هادئ جميل",
          "قمرٌ يطل علينا من فوق التل الطويل",
          "نجم الشمال يهدينا إن ضاع منا الدليل",
          "ونعدّ النجوم معاً في صمتٍ لا يزول",
          "خيمتنا بيت صغير في حضن هذا الخلاء",
          "نسمع صوت الرياح تحكي حكايا السماء",
          "نحلم بغدٍ مشرقٍ ونحن في أمان",
          "ونشكر الله دائماً على نعمة المكان",
          "نم يا صديقي قريراً فالصبح قادم قريب",
          "تحت النجوم ننام وقلبنا مطمئن حبيب"
        ],
        en: [
          "Under the stars we stay up, the night calm and fair",
          "The moon looks down on us from above the long hill",
          "The North Star guides us if we ever lose our way",
          "And we count the stars together in lasting silence",
          "Our tent is a little home in the arms of the wild",
          "We hear the wind telling stories of the sky",
          "We dream of a bright tomorrow, safe and sound",
          "And thank God always for the gift of this place",
          "Sleep in peace, my friend, for morning is near",
          "Under the stars we sleep with calm and loving hearts"
        ]
      },
      melody: [
        [[A3, 2], [C4, 1], [E4, 1]],
        [[D4, 2], [C4, 1], [B3, 1]],
        [[A3, 2], [C4, 1], [E4, 1]],
        [[G4, 2], [E4, 2]],
        [[F4, 2], [E4, 1], [D4, 1]],
        [[E4, 2], [D4, 1], [C4, 1]],
        [[D4, 2], [F4, 1], [E4, 1]],
        [[D4, 2], [B3, 2]],
        [[A3, 2], [C4, 1], [B3, 1]],
        [[A3, 3], [E3, 1]]
      ]
    },
    {
      id: "flag", group: "original", icon: "🇩🇿", bpm: 96,
      title: { ar: "علم بلادي", en: "My Country's Flag" },
      lines: {
        ar: [
          "يرفرف علم بلادي فوق السارية عالياً",
          "أخضرُه أملٌ ينمو وأبيضُه سلامٌ صافيا",
          "أحمرُه يذكّرنا بتضحيات الأوفياء",
          "وهلالُه ونجمتُه نورٌ في قلب السماء",
          "نقف له احتراماً في صفٍّ مستقيم",
          "نرفعه في الصباح بيدٍ ثابتةٍ وحليم",
          "لا ندعه يلامس الأرض أبداً يا رفاق",
          "نطويه بعنايةٍ عند الغروب في اتفاق",
          "علم بلادي رمزُنا وعهدُنا أن نصون",
          "أرض الجزائر حرةً ما دامت العيون"
        ],
        en: [
          "My country's flag flies high above the pole",
          "Its green is growing hope, its white is pure peace",
          "Its red reminds us of the sacrifices of the loyal",
          "Its crescent and star are light in the heart of the sky",
          "We stand for it with respect in a straight line",
          "We raise it in the morning with a steady, gentle hand",
          "We never let it touch the ground, my friends",
          "We fold it with care at sunset, all together",
          "My country's flag is our symbol, and we vow to guard",
          "The land of Algeria, free as long as eyes can see"
        ]
      },
      melody: [
        [[G4, 1], [C5, 1], [B4, 1], [A4, 1]],
        [[G4, 1], [A4, 1], [B4, 2]],
        [[A4, 1], [B4, 1], [C5, 1], [B4, 1]],
        [[A4, 1], [G4, 1], [E4, 2]],
        [[G4, 1], [C5, 1], [D5, 1], [C5, 1]],
        [[B4, 1], [A4, 1], [G4, 2]],
        [[E4, 1], [G4, 1], [A4, 1], [B4, 1]],
        [[A4, 1], [G4, 1], [E4, 2]],
        [[G4, 1], [A4, 1], [B4, 1], [C5, 1]],
        [[B4, 1], [A4, 1], [G4, 2]]
      ]
    },
    {
      id: "nature", group: "original", icon: "🌳", bpm: 100,
      title: { ar: "صديق الطبيعة", en: "Friend of Nature" },
      lines: {
        ar: [
          "أنا صديق الطبيعة أحمي الشجر والماء",
          "أزرع غرسةً صغيرةً تكبر نحو السماء",
          "لا أقطع الأغصان ولا أؤذي الطيور",
          "أترك المكان نظيفاً أجمل مما كان نور",
          "أفرز نفاياتي دوماً وأعيد التدوير",
          "وأحافظ على الينابيع من كل تلوثٍ خطير",
          "أصغي لصوت العصافير في أول النهار",
          "وأمشي في الغابة بهدوءٍ واحترامٍ ووقار",
          "الأرض بيتنا الكبير فلنحفظها معاً",
          "لأطفال الغد تبقى خضراءً دائماً أبداً"
        ],
        en: [
          "I am a friend of nature, I protect trees and water",
          "I plant a little sapling that grows toward the sky",
          "I never break branches or harm the birds",
          "I leave every place cleaner and brighter than before",
          "I always sort my rubbish and recycle what I can",
          "And guard the springs from dangerous pollution",
          "I listen to the birdsong at the start of the day",
          "And walk in the forest quietly, with respect",
          "The earth is our big home, so let us protect it together",
          "So it stays green forever for tomorrow's children"
        ]
      },
      melody: [
        [[D4, 0.5], [E4, 0.5], [F4, 1], [E4, 1], [D4, 1]],
        [[F4, 1], [G4, 1], [A4, 2]],
        [[A4, 0.5], [G4, 0.5], [F4, 1], [E4, 1], [D4, 1]],
        [[E4, 1], [D4, 1], [C4, 2]],
        [[D4, 0.5], [E4, 0.5], [F4, 1], [G4, 1], [F4, 1]],
        [[E4, 1], [F4, 1], [D4, 2]],
        [[F4, 1], [A4, 1], [G4, 1], [F4, 1]],
        [[E4, 1], [D4, 1], [E4, 2]],
        [[G4, 1], [F4, 1], [E4, 1], [D4, 1]],
        [[E4, 1], [D4, 1], [D4, 2]]
      ]
    },
    {
      id: "handinhand", group: "original", icon: "🤝", bpm: 108,
      title: { ar: "يداً بيد", en: "Hand in Hand" },
      lines: {
        ar: [
          "يداً بيد نمضي معاً لا يتراجع أحد",
          "طليعتنا أسرةٌ واحدةٌ قلبُها متحد",
          "إن تعب صديقي ساعدتُه حتى يقوى",
          "وإن فرحنا تقاسمنا الفرح والنجوى",
          "نخدم حيّنا بحبٍّ ونزرع الابتسام",
          "نزور الكبير ونعينه باحترامٍ وسلام",
          "ننظف الساحة معاً ونرسم الجدران",
          "ألواننا تجمعنا كألوان البستان",
          "يداً بيد يا رفاقي فالخير يجمعنا",
          "وخدمة الناس شرفٌ يرفعنا ويجمعنا"
        ],
        en: [
          "Hand in hand we go together, no one left behind",
          "Our patrol is one family with a united heart",
          "If my friend grows tired, I help until he is strong",
          "And when we rejoice, we share the joy together",
          "We serve our neighbourhood with love and plant smiles",
          "We visit the elderly and help them with respect",
          "We clean the square together and paint the walls",
          "Our colours unite us like the colours of a garden",
          "Hand in hand, my friends, for goodness brings us together",
          "And serving people is an honour that lifts us all"
        ]
      },
      melody: [
        [[F3, 1], [A3, 1], [C4, 1], [A3, 1]],
        [[B3, 1], [A3, 1], [G3, 2]],
        [[F3, 1], [A3, 1], [C4, 1], [D4, 1]],
        [[C4, 1], [A3, 1], [G3, 2]],
        [[A3, 1], [C4, 1], [F4, 1], [E4, 1]],
        [[D4, 1], [C4, 1], [A3, 2]],
        [[B3, 1], [C4, 1], [D4, 1], [B3, 1]],
        [[C4, 1], [A3, 1], [G3, 2]],
        [[F3, 1], [A3, 1], [C4, 1], [A3, 1]],
        [[G3, 1], [A3, 1], [F3, 2]]
      ]
    }
  ];
})();
