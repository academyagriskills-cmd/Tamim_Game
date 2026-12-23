/* «تميم الكشاف / Tamim the Scout» — the floating scout assistant's
   bilingual phrases and rotating scout tips. Original text written for
   this game; the character itself is layered CSS-3D in css/styles.css. */
(function () {
  "use strict";

  window.TAMIM_PHRASES = {
    greeting: {
      ar: [
        "أهلاً بك يا كشاف! أنا تميم، رفيقك في هذه المغامرة ⚜️",
        "مرحباً! جاهز لدرس جديد اليوم؟",
        "سعيد برؤيتك! لنواصل التقدم خطوة بخطوة."
      ],
      en: [
        "Hello, scout! I'm Tamim, your companion on this adventure ⚜️",
        "Hi there! Ready for a new lesson today?",
        "Great to see you! Let's keep moving step by step."
      ]
    },
    lesson: {
      ar: [
        "ركّز جيداً، أنت تستطيع! 💪",
        "اقرأ السؤال بهدوء ثم اختر.",
        "فكّر مثل الكشاف: لاحظ، حلّل، ثم قرّر."
      ],
      en: [
        "Focus — you can do this! 💪",
        "Read the question calmly, then choose.",
        "Think like a scout: observe, analyse, then decide."
      ]
    },
    correct: {
      ar: [
        "رائع! إجابة صحيحة 🎉",
        "أحسنت يا بطل! واصل هكذا.",
        "ممتاز! هذه روح الكشاف الحقيقية ⚜️"
      ],
      en: [
        "Brilliant! Correct answer 🎉",
        "Well done, champion! Keep it up.",
        "Excellent! That's true scout spirit ⚜️"
      ]
    },
    wrong: {
      ar: [
        "لا بأس! اقرأ بطاقة «لماذا؟» وستتذكرها في المرة القادمة 💡",
        "كل كشاف يخطئ ويتعلم. انظر إلى بطاقة «لماذا؟» الصفراء.",
        "محاولة جيدة! الشرح في بطاقة «لماذا؟» سيوضح لك الفكرة."
      ],
      en: [
        "No worries! Read the “Why?” card and you'll remember it next time 💡",
        "Every scout makes mistakes and learns. Look at the yellow “Why?” card.",
        "Good try! The “Why?” card will make the idea clear."
      ]
    },
    activityDone: {
      ar: [
        "أنهيت النشاط! عمل كشفي رائع 🏕️",
        "برافو! مهاراتك تكبر يوماً بعد يوم."
      ],
      en: [
        "Activity complete! Great scout work 🏕️",
        "Bravo! Your skills grow every day."
      ]
    },
    badge: {
      ar: [
        "شارة جديدة! أنا فخور بك يا كشاف 🎖️",
        "انظر إلى شارتك الجديدة! تستحقها بجدارة."
      ],
      en: [
        "A new badge! I'm proud of you, scout 🎖️",
        "Look at your new badge! You truly earned it."
      ]
    },
    dailyReminder: {
      ar: [
        "لا تنسَ تحدي اليوم! 5 أسئلة سريعة بانتظارك 🌅",
        "تحدي اليوم لم يُنجز بعد — هل نبدأه معاً؟"
      ],
      en: [
        "Don't forget today's challenge! 5 quick questions await 🌅",
        "Today's challenge isn't done yet — shall we start it together?"
      ]
    },
    streak: {
      ar: [
        "سلسلة أيامك مشتعلة! حافظ عليها 🔥",
        "يوماً بعد يوم تتقدم — هذا هو الالتزام الكشفي!"
      ],
      en: [
        "Your streak is on fire! Keep it alive 🔥",
        "Day after day you progress — that's scout commitment!"
      ]
    },
    chooseSection: {
      ar: ["اختر مرحلتك أولاً، وبعدها نبدأ المغامرة معاً!"],
      en: ["Choose your section first, then our adventure begins!"]
    }
  };

  window.TAMIM_TIPS = [
    { ar: "عند إشعال نار المخيم، جهّز الماء أو التراب للإطفاء قبل أن تبدأ، ولا تترك النار دون مراقبة أبداً.",
      en: "Before lighting a campfire, prepare water or soil to put it out, and never leave a fire unattended." },
    { ar: "العقدة المربعة تربط حبلين من السماكة نفسها، أما عقدة الصياد فتصلح للحبال مختلفة السماكة.",
      en: "A reef knot joins two ropes of the same thickness; a sheet bend works for ropes of different thickness." },
    { ar: "لإيجاد الشمال ليلاً، ابحث عن نجم القطب في نهاية ذيل الدب الأصغر.",
      en: "To find north at night, look for Polaris at the end of the Little Dipper's handle." },
    { ar: "انصب خيمتك على أرض مرتفعة قليلاً وجافة، بعيداً عن مجاري الماء وتحت الأشجار الميتة.",
      en: "Pitch your tent on slightly raised, dry ground, away from water channels and dead trees." },
    { ar: "في الإسعافات، أول خطوة هي التأكد من سلامتك أنت، ثم طلب مساعدة شخص بالغ أو الاتصال بالإسعاف.",
      en: "In first aid, first make sure you are safe, then get an adult or call for help." },
    { ar: "احمل دائماً ماءً كافياً في الرحلات، واشرب قبل أن تشعر بعطش شديد.",
      en: "Always carry enough water on hikes, and drink before you feel very thirsty." },
    { ar: "اترك مكان المخيم أنظف مما وجدته: اجمع كل نفاياتك وخذها معك.",
      en: "Leave your campsite cleaner than you found it: collect all your litter and take it with you." },
    { ar: "إشارة الاستغاثة في مورس هي SOS: ثلاث نقاط، ثلاث شرطات، ثلاث نقاط.",
      en: "The Morse distress signal is SOS: three dots, three dashes, three dots." },
    { ar: "عند عبور الطريق: قف، انظر يميناً ويساراً، استمع، ثم اعبر من ممر المشاة.",
      en: "Crossing a road: stop, look both ways, listen, then cross at the pedestrian crossing." },
    { ar: "لا تسبح أبداً وحدك، واسبح فقط في الأماكن المخصصة وتحت مراقبة الكبار.",
      en: "Never swim alone; swim only in designated places under adult supervision." },
    { ar: "رتّب حقيبة المخيم بحيث تكون الأشياء الثقيلة قريبة من ظهرك والأشياء المهمة في الأعلى.",
      en: "Pack your camp bag with heavy items close to your back and essentials on top." },
    { ar: "إذا ضللت الطريق، توقف مكانك وابقَ هادئاً واصفر أو نادِ حتى يسمعك فريقك.",
      en: "If you get lost, stop where you are, stay calm, and whistle or call until your team hears you." },
    { ar: "احترم العلم: ارفعه ببطء ووقار، ولا تدعه يلامس الأرض أبداً.",
      en: "Respect the flag: raise it slowly and with dignity, and never let it touch the ground." },
    { ar: "راقب الطيور بهدوء ومن بعيد، ولا تقترب من أعشاشها حتى لا تزعج صغارها.",
      en: "Watch birds quietly from a distance, and never approach their nests so you don't disturb the chicks." }
  ];
})();
