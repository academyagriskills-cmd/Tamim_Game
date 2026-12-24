/* Patrol & troop competition, certificates/scout card and real camp
   tools: static bilingual data for «لعبة الكشافة الجزائرية».
   Everything here is local to the player's device — there is no server,
   so rival patrols are simulated and patrol codes only carry the
   patrol's name/emblem/colour between devices by hand. */
(function () {
  "use strict";

  /* Rival patrols for the weekly patrol league (simulated, seeded). */
  var PATROL_RIVALS = [
    { id: "eagles",   name: { ar: "طليعة النسور",   en: "Eagles Patrol" },   emblem: "🦅", color: "#b45309" },
    { id: "lions",    name: { ar: "طليعة الأسود",   en: "Lions Patrol" },    emblem: "🦁", color: "#d97706" },
    { id: "falcons",  name: { ar: "طليعة الصقور",   en: "Falcons Patrol" },  emblem: "🦉", color: "#7c3aed" },
    { id: "stars",    name: { ar: "طليعة النجوم",   en: "Stars Patrol" },    emblem: "⭐", color: "#0284c7" },
    { id: "heroes",   name: { ar: "طليعة الأبطال",  en: "Heroes Patrol" },   emblem: "🏆", color: "#dc2626" },
    { id: "brave",    name: { ar: "طليعة الشجعان",  en: "Brave Patrol" },    emblem: "🛡️", color: "#0891b2" },
    { id: "pioneers", name: { ar: "طليعة الرواد",   en: "Pioneers Patrol" }, emblem: "🧭", color: "#16a34a" }
  ];

  /* Emblems and colours a player can pick for their own patrol. */
  var PATROL_EMBLEMS = ["🦅", "🦁", "🐺", "🦊", "⭐", "🌙", "🔥", "🌴", "⚜️", "🏕️", "🧭", "🛡️"];
  var PATROL_COLORS = ["#16a34a", "#dc2626", "#0284c7", "#d97706", "#7c3aed", "#0891b2", "#db2777", "#65a30d"];

  /* Weekly patrol missions pool: 3 rotate in each week (seeded by the
     week key). `stat` names the weekly counter in prog().weekStats,
     except "xp" which reads the player's weekly league XP. Rewards are
     claimed once per week. */
  var PATROL_MISSIONS = [
    { id: "lessons", icon: "📚", stat: "lessons", target: 3, gems: 15, xp: 20,
      name: { ar: "أكمل 3 دروس هذا الأسبوع", en: "Finish 3 lessons this week" } },
    { id: "stamps", icon: "🗺️", stat: "stamps", target: 3, gems: 15, xp: 20,
      name: { ar: "اجمع 3 أختام ولايات جديدة", en: "Collect 3 new wilaya stamps" } },
    { id: "enc", icon: "📖", stat: "enc", target: 4, gems: 10, xp: 15,
      name: { ar: "اقرأ 4 مقالات في الموسوعة", en: "Read 4 encyclopedia entries" } },
    { id: "activities", icon: "🏕️", stat: "activities", target: 2, gems: 15, xp: 20,
      name: { ar: "العب نشاطين كشفيين", en: "Play 2 scout activities" } },
    { id: "daily", icon: "🌅", stat: "daily", target: 3, gems: 20, xp: 25,
      name: { ar: "أنجز التحدي اليومي في 3 أيام", en: "Finish the daily challenge on 3 days" } },
    { id: "xp", icon: "⭐", stat: "xp", target: 150, gems: 20, xp: 25,
      name: { ar: "اجمع 150 نقطة XP هذا الأسبوع", en: "Earn 150 XP this week" } }
  ];

  /* Scout-card rank titles by total XP (highest threshold first match
     wins from the end of the list). */
  var RANKS = [
    { min: 0,    name: { ar: "كشاف مبتدئ",   en: "Beginner Scout" } },
    { min: 100,  name: { ar: "كشاف نشيط",    en: "Active Scout" } },
    { min: 300,  name: { ar: "كشاف ماهر",    en: "Skilled Scout" } },
    { min: 600,  name: { ar: "كشاف متقدم",   en: "Advanced Scout" } },
    { min: 1000, name: { ar: "قائد طليعة",   en: "Patrol Leader" } },
    { min: 1800, name: { ar: "قائد كشفي",    en: "Scout Leader" } },
    { min: 3000, name: { ar: "أسطورة الكشافة", en: "Scout Legend" } }
  ];

  /* Default camp packing checklist (players can add their own items). */
  var PACKING = [
    { id: "tent",     icon: "⛺", name: { ar: "خيمة وأوتادها",        en: "Tent and pegs" } },
    { id: "sleepbag", icon: "🛌", name: { ar: "كيس نوم وبطانية",      en: "Sleeping bag and blanket" } },
    { id: "water",    icon: "💧", name: { ar: "قارورة ماء ممتلئة",    en: "Full water bottle" } },
    { id: "food",     icon: "🍞", name: { ar: "طعام ووجبات خفيفة",    en: "Food and snacks" } },
    { id: "uniform",  icon: "👕", name: { ar: "الزي الكشفي والمنديل",  en: "Scout uniform and neckerchief" } },
    { id: "clothes",  icon: "🧦", name: { ar: "ملابس إضافية وجوارب",  en: "Spare clothes and socks" } },
    { id: "shoes",    icon: "🥾", name: { ar: "حذاء مشي مريح",        en: "Comfortable walking shoes" } },
    { id: "torch",    icon: "🔦", name: { ar: "مصباح يدوي وبطاريات",  en: "Torch and spare batteries" } },
    { id: "firstaid", icon: "⛑️", name: { ar: "حقيبة إسعافات أولية",  en: "First-aid kit" } },
    { id: "compass",  icon: "🧭", name: { ar: "بوصلة وخريطة",         en: "Compass and map" } },
    { id: "rope",     icon: "🪢", name: { ar: "حبل للعقد والربطات",   en: "Rope for knots and lashings" } },
    { id: "whistle",  icon: "📣", name: { ar: "صفارة كشفية",          en: "Scout whistle" } },
    { id: "hat",      icon: "🧢", name: { ar: "قبعة وواقي شمس",       en: "Hat and sunscreen" } },
    { id: "rain",     icon: "🧥", name: { ar: "معطف مطر",             en: "Raincoat" } },
    { id: "hygiene",  icon: "🧼", name: { ar: "فرشاة أسنان وصابون",   en: "Toothbrush and soap" } },
    { id: "notebook", icon: "📓", name: { ar: "دفتر وقلم",            en: "Notebook and pencil" } },
    { id: "bag",      icon: "🎒", name: { ar: "حقيبة ظهر مريحة",      en: "Comfortable backpack" } },
    { id: "trashbag", icon: "🗑️", name: { ar: "كيس للنفايات",         en: "Bag for rubbish" } },
    { id: "mat",      icon: "🧘", name: { ar: "حصيرة أو فراش أرضي",   en: "Sleeping mat" } },
    { id: "utensils", icon: "🍽️", name: { ar: "صحون وأدوات أكل",      en: "Plate, cup and cutlery" } },
    { id: "towel",    icon: "🏖️", name: { ar: "منشفة",                en: "Towel" } },
    { id: "insect",   icon: "🦟", name: { ar: "طارد حشرات",           en: "Insect repellent" } },
    { id: "drybags",  icon: "🛍️", name: { ar: "أكياس ضد الماء",       en: "Waterproof bags" } },
    { id: "emergency",icon: "🪪", name: { ar: "بطاقة طوارئ وعنوان",   en: "Emergency contact card" } },
    { id: "games",    icon: "🎲", name: { ar: "لعبة صغيرة أو كتاب",   en: "Small game or book" } }
  ];

  /* Whistle signals: pattern = [beep seconds, gap seconds, beep, …].
     Common scout-camp conventions, explained in plain words. */
  var WHISTLE_SIGNALS = [
    { id: "attention", icon: "👂", pattern: [0.7],
      name: { ar: "انتباه", en: "Attention" },
      desc: { ar: "صفارة واحدة طويلة: توقّف وانظر إلى القائد واستمع للتعليمات.",
              en: "One long blast: stop, look at the leader and listen for instructions." } },
    { id: "gather", icon: "🧑‍🤝‍🧑", pattern: [0.25, 0.2, 0.25, 0.2, 0.25],
      name: { ar: "تجمّع", en: "Gather / assemble" },
      desc: { ar: "ثلاث صفارات قصيرة: تعالوا بسرعة وتجمّعوا عند القائد.",
              en: "Three short blasts: come quickly and gather around the leader." } },
    { id: "danger", icon: "🚨", pattern: [0.25, 0.15, 0.25, 0.15, 0.25, 0.15, 0.25, 0.15, 0.25, 0.15, 0.25],
      name: { ar: "خطر / استغاثة", en: "Danger / distress" },
      desc: { ar: "صفارات قصيرة متكررة كثيرة: خطر! ابتعد عن المكان واطلب مساعدة راشد فوراً.",
              en: "Many repeated short blasts: danger! Move away and get an adult's help at once." } },
    { id: "dismiss", icon: "👋", pattern: [0.7, 0.3, 0.25],
      name: { ar: "انصراف", en: "Dismiss" },
      desc: { ar: "صفارة طويلة ثم قصيرة: انتهى النشاط، يمكنكم الانصراف بنظام.",
              en: "One long blast then a short one: the activity is over, you may leave in order." } }
  ];

  window.PATROL_RIVALS = PATROL_RIVALS;
  window.PATROL_EMBLEMS = PATROL_EMBLEMS;
  window.PATROL_COLORS = PATROL_COLORS;
  window.PATROL_MISSIONS = PATROL_MISSIONS;
  window.SCOUT_RANKS = RANKS;
  window.PACKING_ITEMS = PACKING;
  window.WHISTLE_SIGNALS = WHISTLE_SIGNALS;
})();
