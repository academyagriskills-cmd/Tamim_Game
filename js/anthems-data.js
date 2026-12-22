/* «الأناشيد الكشفية» — six scout songs written originally for this game
   (original lyrics and original simple melodies; none of these is an
   official anthem). Each melody is one array of [frequencyHz, beats]
   notes per lyric line, so the karaoke highlight stays in sync. */
(function () {
  "use strict";
  var D3 = 146.83, E3 = 164.81, F3 = 174.61, G3 = 196.00, A3 = 220.00, B3 = 246.94;
  var C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00,
      A4 = 440.00, B4 = 493.88, C5 = 523.25, D5 = 587.33, E5 = 659.25;

  window.ANTHEMS = [
    {
      id: "march", icon: "🥁", bpm: 112,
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
      id: "campfire", icon: "🔥", bpm: 84,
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
      id: "stars", icon: "🌙", bpm: 72,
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
      id: "flag", icon: "🇩🇿", bpm: 96,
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
      id: "nature", icon: "🌳", bpm: 100,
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
      id: "handinhand", icon: "🤝", bpm: 108,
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
