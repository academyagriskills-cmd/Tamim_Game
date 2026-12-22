/* Weekly league + daily challenge: pure, deterministic logic.
   No server and no accounts: the league is local to the player's device.
   Rival scores and the daily question set are seeded, so they are stable
   within a day/week and identical on every reload. */
(function () {
  "use strict";

  var RIVALS = [
    { id: "amine",   name: { ar: "أمين",   en: "Amine" },   avatar: "🦊" },
    { id: "yasmine", name: { ar: "ياسمين", en: "Yasmine" }, avatar: "🌸" },
    { id: "ayoub",   name: { ar: "أيوب",   en: "Ayoub" },   avatar: "🦁" },
    { id: "mariam",  name: { ar: "مريم",   en: "Mariam" },  avatar: "🦉" },
    { id: "ilyes",   name: { ar: "إلياس",  en: "Ilyes" },   avatar: "🐺" },
    { id: "nour",    name: { ar: "نور",    en: "Nour" },    avatar: "⭐" },
    { id: "sofiane", name: { ar: "سفيان",  en: "Sofiane" }, avatar: "🦅" },
    { id: "khadija", name: { ar: "خديجة",  en: "Khadija" }, avatar: "🌿" },
    { id: "rayan",   name: { ar: "ريان",   en: "Rayan" },   avatar: "🐎" }
  ];

  /* FNV-1a string hash -> 32-bit seed */
  function hashSeed(str) {
    var h = 0x811c9dc5;
    str = String(str);
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }
  /* mulberry32 PRNG: same seed -> same sequence, every time */
  function seededRandom(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rngFor(key) { return seededRandom(hashSeed(key)); }

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function dateKey(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  /* Monday-start week: key is the Monday's local date, day index Mon=0..Sun=6 */
  function mondayOf(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var dow = (x.getDay() + 6) % 7; // Mon=0
    x.setDate(x.getDate() - dow);
    return x;
  }
  function weekKeyFor(d) { return dateKey(mondayOf(d || new Date())); }
  function dayIndexFor(d) { return ((d || new Date()).getDay() + 6) % 7; }

  /* A rival's full-week target: 60..340 XP, seeded by week+section+rival. */
  function rivalTarget(rivalId, sectionId, weekKey) {
    var r = rngFor("target|" + weekKey + "|" + sectionId + "|" + rivalId)();
    return 60 + Math.floor(Math.pow(r, 1.15) * 281); // 60..340
  }
  /* XP earned by a given day of the week: grows daily, stable within a day,
     reaches the target by Sunday. Pace varies a little per rival/week. */
  function rivalXp(rivalId, sectionId, weekKey, dayIndex) {
    var target = rivalTarget(rivalId, sectionId, weekKey);
    var pace = 0.8 + rngFor("pace|" + weekKey + "|" + sectionId + "|" + rivalId)() * 0.45;
    var day = Math.max(0, Math.min(6, dayIndex));
    var frac = Math.min(1, ((day + 1) / 7) * pace);
    if (day === 6) frac = 1;
    return Math.round(target * frac);
  }

  /* Daily challenge: 5 distinct questions from a section's 60, seeded by
     date + section so everyone in that section gets the same set that day. */
  function dailyQuestions(section, dateKeyStr) {
    var pool = [];
    section.units.forEach(function (unit, u) {
      unit.questions.forEach(function (_, q) { pool.push({ u: u, q: q }); });
    });
    var rand = rngFor("daily|" + dateKeyStr + "|" + section.id);
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    return pool.slice(0, 5);
  }

  window.LEAGUE = {
    rivals: RIVALS,
    hashSeed: hashSeed,
    seededRandom: seededRandom,
    dateKey: dateKey,
    weekKeyFor: weekKeyFor,
    dayIndexFor: dayIndexFor,
    mondayOf: mondayOf,
    rivalTarget: rivalTarget,
    rivalXp: rivalXp,
    dailyQuestions: dailyQuestions
  };
})();
