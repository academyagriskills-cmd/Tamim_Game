/* Verifies the question bank: counts, structure, bilingual completeness.
   Run from the project root:  node tools/verify.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const sandbox = { window: {} };
vm.createContext(sandbox);
["data-cubs.js", "data-scouts.js", "data-advanced.js", "data-rovers.js", "data-leaders.js",
   "activities-data.js", "activities-camp.js", "activities-nature.js", "activities-skills.js",
   "activities-outdoor.js", "activities-safety.js", "activities-hobbies.js",
   "activities-arts.js", "activities-earth.js", "activities-pros.js", "league.js",
   "anthems-data.js", "tamim-data.js", "wilayas-data.js",
   "encyclopedia-data.js", "club-data.js", "seasons-data.js", "story-data.js",
   "promise-data.js", "leader-data.js", "i18n.js"]
  .forEach((f) => {
    const code = fs.readFileSync(path.join(root, "js", f), "utf8");
    vm.runInContext(code, sandbox, { filename: f });
  });

const sections = (sandbox.window.SECTIONS || []).slice().sort((a, b) => a.order - b.order);
const activities = sandbox.window.ACTIVITIES || [];
let errors = [];
function fail(msg) { errors.push(msg); }

if (sections.length !== 5) fail(`expected 5 sections, got ${sections.length}`);

let totalAr = 0, totalEn = 0;
sections.forEach((s) => {
  if (!s.name || !s.name.ar || !s.name.en) fail(`${s.id}: missing bilingual name`);
  if (!Array.isArray(s.units) || s.units.length !== 7) fail(`${s.id}: expected 7 units, got ${s.units && s.units.length}`);
  const seenAr = new Set(), seenEn = new Set();
  let count = 0;
  (s.units || []).forEach((unit, ui) => {
    if (!unit.title || !unit.title.ar || !unit.title.en) fail(`${s.id} unit ${ui}: missing bilingual title`);
    if (!Array.isArray(unit.questions) || unit.questions.length !== 10)
      fail(`${s.id} unit ${ui}: expected 10 questions, got ${unit.questions && unit.questions.length}`);
    (unit.questions || []).forEach((q, qi) => {
      const where = `${s.id} unit ${ui} q ${qi}`;
      count++;
      ["ar", "en"].forEach((lang) => {
        if (!q.q || !q.q[lang] || !String(q.q[lang]).trim()) fail(`${where}: missing ${lang} question`);
        if (!q.why || !q.why[lang] || !String(q.why[lang]).trim()) fail(`${where}: missing ${lang} why`);
        const opts = q.options && q.options[lang];
        if (!Array.isArray(opts) || (opts.length !== 2 && opts.length !== 4))
          fail(`${where}: ${lang} options must be 2 (true/false) or 4`);
        else {
          if (opts.some((o) => !String(o).trim())) fail(`${where}: empty ${lang} option`);
          if (new Set(opts.map((o) => String(o).trim())).size !== opts.length)
            fail(`${where}: duplicate ${lang} options`);
        }
      });
      if (q.options && q.options.ar && q.options.en && q.options.ar.length !== q.options.en.length)
        fail(`${where}: ar/en option counts differ`);
      if (typeof q.correct !== "number" || q.correct < 0 ||
          (q.options && q.options.ar && q.correct >= q.options.ar.length))
        fail(`${where}: invalid correct index ${q.correct}`);
      if (q.q && q.q.ar) {
        if (seenAr.has(q.q.ar.trim())) fail(`${where}: duplicate Arabic question in section`);
        seenAr.add(q.q.ar.trim());
      }
      if (q.q && q.q.en) {
        if (seenEn.has(q.q.en.trim())) fail(`${where}: duplicate English question in section`);
        seenEn.add(q.q.en.trim());
      }
    });
  });
  if (count !== 70) fail(`${s.id}: expected 70 questions, got ${count}`);
  totalAr += count; totalEn += count;
  console.log(`${s.id}: ${count} questions (ar+en), ${s.units.length} units`);
});

if (totalAr !== 350) fail(`expected 350 Arabic questions, got ${totalAr}`);
if (totalEn !== 350) fail(`expected 350 English questions, got ${totalEn}`);

const EXPECTED_ACTIVITIES = ["fire", "knots", "compass", "packing", "firstaid", "trail",
  "tent", "morse", "flag", "farmer", "cook", "hiker", "carpenter",
  "environment", "birdwatcher", "weather", "fisherman",
  "swimmer", "astronomer", "photographer", "semaphore",
  "beekeeper", "tracker", "shelter", "water",
  "cyclist", "roadsafety", "electrician", "sailor",
  "coder", "baker", "calligrapher", "geographer",
  "musician", "painter", "tailor", "journalist",
  "gardener", "treeexpert", "geologist", "historian",
  "firefighter", "climber", "pilot", "mechanic"];
if (activities.length !== 45) fail(`expected 45 activities, got ${activities.length}`);
if (new Set(activities.map((a) => a.id)).size !== activities.length)
  fail("duplicate activity ids");
EXPECTED_ACTIVITIES.forEach((id) => {
  const a = activities.find((x) => x.id === id);
  if (!a) { fail(`missing activity ${id}`); return; }
  if (!a.name || !a.name.ar || !a.name.en) fail(`${id}: missing bilingual name`);
  if (!a.icon) fail(`${id}: missing icon`);
  if (!["camp", "nature", "safety", "hobbies"].includes(a.category))
    fail(`${id}: invalid category ${a.category}`);
  if (!a.badge || !a.badge.icon || !a.badge.name || !a.badge.name.ar || !a.badge.name.en)
    fail(`${id}: missing bilingual proficiency badge (icon + name ar/en)`);
});
function checkSteps(id, expected) {
  const a = activities.find((x) => x.id === id);
  if (!a || !Array.isArray(a.steps) || a.steps.length !== expected) {
    fail(`${id} activity must have ${expected} steps, got ${a && a.steps && a.steps.length}`);
    return;
  }
  a.steps.forEach((s, i) => {
    if (!s.text || !s.text.ar || !s.text.en) fail(`${id} step ${i}: missing bilingual text`);
    if (!s.why || !s.why.ar || !s.why.en) fail(`${id} step ${i}: missing bilingual why`);
  });
}
checkSteps("fire", 8);
checkSteps("tent", 8);
checkSteps("flag", 6);
checkSteps("farmer", 6);
checkSteps("cook", 6);
checkSteps("hiker", 6);
checkSteps("shelter", 6);
checkSteps("water", 6);
checkSteps("baker", 6);
checkSteps("gardener", 6);
checkSteps("mechanic", 6);
const MORSE = { S: "...", O: "---", A: ".-", B: "-...", C: "-.-.", D: "-..",
  E: ".", T: "-", M: "--", R: ".-.", K: "-.-" };
const morse = activities.find((a) => a.id === "morse");
if (!morse || !Array.isArray(morse.letters)) fail("morse activity needs a letters table");
else {
  Object.keys(MORSE).forEach((letter) => {
    const entry = morse.letters.find((x) => x.letter === letter);
    if (!entry) fail(`morse: missing letter ${letter}`);
    else if (entry.code !== MORSE[letter])
      fail(`morse: ${letter} must be ${MORSE[letter]}, got ${entry.code}`);
  });
  const codes = morse.letters.map((x) => x.code);
  if (new Set(codes).size !== codes.length) fail("morse: duplicate codes in letters table");
  if (!morse.sos || morse.sos.letter !== "SOS" || morse.sos.code !== "... --- ...")
    fail("morse: SOS must be ... --- ...");
  if (!morse.sos || !morse.sos.note || !morse.sos.note.ar || !morse.sos.note.en)
    fail("morse: SOS needs a bilingual note");
}
const compass = activities.find((a) => a.id === "compass");
if (!compass || compass.directions.length !== 8) fail("compass activity must have 8 directions");
["knots", "firstaid", "trail", "flag", "farmer", "cook", "hiker", "carpenter",
 "birdwatcher", "weather", "fisherman", "swimmer", "astronomer", "photographer",
 "beekeeper", "tracker", "shelter", "water", "cyclist", "roadsafety",
 "electrician", "sailor", "coder", "baker", "calligrapher", "geographer",
 "musician", "painter", "tailor", "journalist", "gardener", "treeexpert",
 "geologist", "historian", "firefighter", "climber", "pilot", "mechanic"].forEach((id) => {
  const a = activities.find((x) => x.id === id);
  if (!a || !a.quiz || a.quiz.length < 4) fail(`${id} activity needs a quiz of at least 4`);
  (a && a.quiz || []).forEach((q, i) => {
    if (!q.why || !q.why.ar || !q.why.en) fail(`${id} quiz ${i}: missing bilingual why`);
    if (!q.q || !q.q.ar || !q.q.en) fail(`${id} quiz ${i}: missing bilingual question`);
    if (!q.options || !q.options.ar || !q.options.en ||
        q.options.ar.length !== q.options.en.length)
      fail(`${id} quiz ${i}: bilingual options missing or mismatched`);
    else if (typeof q.correct !== "number" || q.correct < 0 || q.correct >= q.options.ar.length)
      fail(`${id} quiz ${i}: invalid correct index ${q.correct}`);
  });
});
const env = activities.find((a) => a.id === "environment");
if (!env || !Array.isArray(env.bins) || env.bins.length !== 3)
  fail("environment activity must have 3 sorting bins");
else {
  env.bins.forEach((b, i) => {
    if (!b.icon || !b.name || !b.name.ar || !b.name.en) fail(`environment bin ${i}: missing icon/bilingual name`);
  });
  if (!Array.isArray(env.items) || env.items.length !== 9)
    fail(`environment activity must have 9 sorting items, got ${env.items && env.items.length}`);
  const perBin = [0, 0, 0];
  (env.items || []).forEach((item, i) => {
    if (!item.icon || !item.name || !item.name.ar || !item.name.en)
      fail(`environment item ${i}: missing icon/bilingual name`);
    if (!item.why || !item.why.ar || !item.why.en)
      fail(`environment item ${i}: missing bilingual why`);
    if (typeof item.bin !== "number" || item.bin < 0 || item.bin > 2)
      fail(`environment item ${i}: invalid bin ${item.bin}`);
    else perBin[item.bin]++;
  });
  if (perBin.some((n) => n !== 3)) fail(`environment items must be 3 per bin, got ${perBin.join("/")}`);
}
const SEMAPHORE = { A: ["7:30", "6:00"], B: ["9:00", "6:00"], C: ["10:30", "6:00"],
  D: ["12:00", "6:00"], E: ["1:30", "6:00"], F: ["3:00", "6:00"], G: ["4:30", "6:00"] };
const sem = activities.find((a) => a.id === "semaphore");
if (!sem || !Array.isArray(sem.letters) || sem.letters.length !== 7)
  fail("semaphore activity must have 7 letters (A-G)");
else {
  Object.keys(SEMAPHORE).forEach((letter) => {
    const entry = sem.letters.find((x) => x.letter === letter);
    if (!entry) fail(`semaphore: missing letter ${letter}`);
    else if (JSON.stringify(entry.arms) !== JSON.stringify(SEMAPHORE[letter]))
      fail(`semaphore: ${letter} arms must be ${SEMAPHORE[letter].join("+")}, got ${(entry.arms || []).join("+")}`);
  });
}
const badgeNames = activities.map((a) => a.badge && a.badge.name && a.badge.name.en);
if (new Set(badgeNames).size !== badgeNames.length) fail("activity badge names must be unique");
console.log(`activities: ${activities.length} (${activities.map((a) => a.id).join(", ")})`);
console.log(`activity badges: ${badgeNames.filter(Boolean).length} bilingual proficiency badges`);

/* ---- league + daily challenge deterministic logic ---- */
const LG = sandbox.window.LEAGUE;
if (!LG) fail("league.js must expose window.LEAGUE");
else {
  if (!Array.isArray(LG.rivals) || LG.rivals.length !== 9)
    fail(`expected 9 league rivals, got ${LG.rivals && LG.rivals.length}`);
  (LG.rivals || []).forEach((r) => {
    if (!r.id || !r.name || !r.name.ar || !r.name.en) fail(`rival ${r.id}: missing bilingual name`);
  });
  // Monday-start week keys: 2026-12-21 is a Monday, 2026-12-27 its Sunday.
  if (LG.weekKeyFor(new Date(2026, 11, 21)) !== "2026-12-21")
    fail("weekKeyFor(Mon 2026-12-21) must be 2026-12-21");
  if (LG.weekKeyFor(new Date(2026, 11, 27)) !== "2026-12-21")
    fail("weekKeyFor(Sun 2026-12-27) must be 2026-12-21");
  if (LG.dayIndexFor(new Date(2026, 11, 21)) !== 0) fail("Monday day index must be 0");
  if (LG.dayIndexFor(new Date(2026, 11, 27)) !== 6) fail("Sunday day index must be 6");
  let sundayMax = 0;
  (LG.rivals || []).forEach((r) => {
    sections.forEach((s) => {
      let prev = -1;
      for (let day = 0; day <= 6; day++) {
        const xp = LG.rivalXp(r.id, s.id, "2026-12-21", day);
        if (xp !== LG.rivalXp(r.id, s.id, "2026-12-21", day))
          fail(`rival ${r.id}/${s.id} day ${day}: score not stable`);
        if (xp < prev) fail(`rival ${r.id}/${s.id}: score must not decrease through the week`);
        if (xp < 0 || xp > 350) fail(`rival ${r.id}/${s.id} day ${day}: score ${xp} outside 0..350`);
        prev = xp;
        if (day === 6) sundayMax = Math.max(sundayMax, xp);
      }
    });
  });
  const weekA = LG.rivals.map((r) => LG.rivalXp(r.id, "scouts", "2026-12-21", 6)).join(",");
  const weekB = LG.rivals.map((r) => LG.rivalXp(r.id, "scouts", "2026-12-28", 6)).join(",");
  if (weekA === weekB) fail("rival scores should differ between weeks");
  console.log(`league: 9 rivals, Sunday max ${sundayMax} XP, deterministic per week/day`);
  sections.forEach((s) => {
    const set1 = LG.dailyQuestions(s, "2026-12-21");
    const set2 = LG.dailyQuestions(s, "2026-12-21");
    if (set1.length !== 5) fail(`${s.id}: daily set must have 5 questions`);
    const keys = set1.map((x) => x.u + ":" + x.q);
    if (new Set(keys).size !== 5) fail(`${s.id}: daily set has duplicates`);
    if (JSON.stringify(set1) !== JSON.stringify(set2)) fail(`${s.id}: daily set not deterministic`);
    set1.forEach((x) => {
      if (!s.units[x.u] || !s.units[x.u].questions[x.q]) fail(`${s.id}: daily question out of range`);
    });
    const next = LG.dailyQuestions(s, "2026-12-22").map((x) => x.u + ":" + x.q).join(",");
    if (next === keys.join(",")) fail(`${s.id}: daily set should change the next day`);
  });
  console.log("daily challenge: 5 seeded questions per section/day, no duplicates");
}

/* ---- anthems: 12 songs, 6 official/patriotic + 6 original (shared spec) ---- */
const anthems = sandbox.window.ANTHEMS || [];
const EXPECTED_OFFICIAL = ["kashaf-hayya", "shuddu-alrihal", "kashaf-albilad",
  "min-jibalina", "shaab-aljazair", "qassaman"];
const EXPECTED_ORIGINAL = ["march", "campfire", "stars", "flag", "nature", "handinhand"];
const EXPECTED_ANTHEMS = EXPECTED_OFFICIAL.concat(EXPECTED_ORIGINAL);
if (anthems.length !== 12) fail(`expected 12 anthems, got ${anthems.length}`);
EXPECTED_OFFICIAL.forEach((id) => {
  const song = anthems.find((x) => x.id === id);
  if (song && song.group !== "official") fail(`${id}: group must be official`);
  if (song && (!song.occasion || !song.occasion.ar || !song.occasion.en))
    fail(`${id}: missing bilingual occasion note`);
});
EXPECTED_ORIGINAL.forEach((id) => {
  const song = anthems.find((x) => x.id === id);
  if (song && song.group !== "original") fail(`${id}: group must be original`);
});
if (anthems.filter((a) => a.group === "official").length !== 6)
  fail("expected exactly 6 official anthems");
if (anthems.filter((a) => a.group === "original").length !== 6)
  fail("expected exactly 6 original anthems");
if (new Set(anthems.map((a) => a.id)).size !== anthems.length) fail("duplicate anthem ids");
EXPECTED_ANTHEMS.forEach((id) => {
  const song = anthems.find((x) => x.id === id);
  if (!song) { fail(`missing anthem ${id}`); return; }
  if (!song.icon) fail(`${id}: missing icon`);
  if (!song.title || !song.title.ar || !song.title.en) fail(`${id}: missing bilingual title`);
  if (song.group === "original" &&
      (typeof song.bpm !== "number" || song.bpm < 50 || song.bpm > 160))
    fail(`${id}: bpm ${song.bpm} outside 50..160`);
  ["ar", "en"].forEach((lang) => {
    const lines = song.lines && song.lines[lang];
    if (!Array.isArray(lines) || lines.length < 4 || lines.length > 12)
      fail(`${id}: ${lang} lyrics must have 4-12 lines, got ${lines && lines.length}`);
    else if (lines.some((l) => !String(l).trim())) fail(`${id}: empty ${lang} lyric line`);
  });
  if (song.lines && song.lines.ar && song.lines.en &&
      song.lines.ar.length !== song.lines.en.length)
    fail(`${id}: ar/en lyric line counts differ`);
  if (song.group === "original" &&
      (!Array.isArray(song.melody) || !song.lines || song.melody.length !== song.lines.ar.length))
    fail(`${id}: melody must have one note row per lyric line`);
  (song.melody || []).forEach((row, li) => {
    if (!Array.isArray(row) || !row.length) fail(`${id} melody line ${li}: empty`);
    (row || []).forEach((note, ni) => {
      if (!Array.isArray(note) || note.length !== 2)
        fail(`${id} melody line ${li} note ${ni}: must be [frequency, beats]`);
      else {
        if (typeof note[0] !== "number" || note[0] < 100 || note[0] > 1200)
          fail(`${id} melody line ${li} note ${ni}: frequency ${note[0]} outside 100..1200 Hz`);
        if (typeof note[1] !== "number" || note[1] < 0.25 || note[1] > 3)
          fail(`${id} melody line ${li} note ${ni}: beats ${note[1]} outside 0.25..3`);
      }
    });
  });
});
const melodyKeys = anthems.filter((a) => a.melody).map((a) => JSON.stringify(a.melody));
if (new Set(melodyKeys).size !== melodyKeys.length) fail("anthem melodies must be distinct");
console.log(`anthems: ${anthems.length} bilingual songs (6 official + 6 original: ${anthems.map((a) => a.id).join(", ")})`);


/* ---- «تميم الكشاف» assistant: tips, phrases, UI strings ---- */
const tamimTips = sandbox.window.TAMIM_TIPS || [];
if (!Array.isArray(tamimTips) || tamimTips.length < 12)
  fail(`Tamim needs at least 12 scout tips, got ${tamimTips.length}`);
tamimTips.forEach((tip, i) => {
  if (!tip.ar || !String(tip.ar).trim()) fail(`tamim tip ${i}: missing Arabic`);
  if (!tip.en || !String(tip.en).trim()) fail(`tamim tip ${i}: missing English`);
});
if (new Set(tamimTips.map((t) => t.ar)).size !== tamimTips.length)
  fail("tamim tips must be unique (ar)");
if (new Set(tamimTips.map((t) => t.en)).size !== tamimTips.length)
  fail("tamim tips must be unique (en)");
const tamimPhrases = sandbox.window.TAMIM_PHRASES || {};
["greeting", "lesson", "correct", "wrong", "activityDone", "badge",
 "dailyReminder", "streak", "chooseSection"].forEach((cat) => {
  const pack = tamimPhrases[cat];
  if (!pack) { fail(`tamim phrases: missing category ${cat}`); return; }
  ["ar", "en"].forEach((lang) => {
    if (!Array.isArray(pack[lang]) || !pack[lang].length ||
        pack[lang].some((x) => !String(x).trim()))
      fail(`tamim phrases ${cat}: missing/empty ${lang} lines`);
  });
  if (pack.ar && pack.en && pack.ar.length !== pack.en.length)
    fail(`tamim phrases ${cat}: ar/en line counts differ`);
});
const i18n = sandbox.window.I18N || {};
["tamimName", "tamimTip", "tamimDaily", "tamimAnthem", "tamimHide",
 "tamimShow", "tamimTapHint"].forEach((key) => {
  if (!i18n.ar || !i18n.ar[key]) fail(`i18n ar: missing ${key}`);
  if (!i18n.en || !i18n.en[key]) fail(`i18n en: missing ${key}`);
});
if (i18n.ar && i18n.ar.tamimName !== "تميم الكشاف")
  fail(`i18n ar tamimName must be «تميم الكشاف», got ${i18n.ar.tamimName}`);
if (i18n.en && i18n.en.tamimName !== "Tamim the Scout")
  fail(`i18n en tamimName must be "Tamim the Scout", got ${i18n.en.tamimName}`);
console.log(`tamim: ${tamimTips.length} bilingual scout tips, ` +
  `${Object.keys(tamimPhrases).length} phrase categories, name ar/en ok`);


/* ---- scout map of Algeria: 58 wilayas + generated mini-quiz data ---- */
const wilayas = sandbox.window.WILAYAS || [];
const wilayaRegions = sandbox.window.WILAYA_REGIONS || [];
const EXPECTED_REGION_IDS = ["center", "east", "west", "south"];
if (wilayaRegions.length !== 4) fail(`expected 4 wilaya regions, got ${wilayaRegions.length}`);
EXPECTED_REGION_IDS.forEach((id) => {
  const r = wilayaRegions.find((x) => x.id === id);
  if (!r) { fail(`missing wilaya region ${id}`); return; }
  if (!r.icon || !r.name || !r.name.ar || !r.name.en)
    fail(`wilaya region ${id}: missing icon/bilingual name`);
});
if (wilayas.length !== 58) fail(`expected 58 wilayas, got ${wilayas.length}`);
const EXPECTED_WILAYA_NAMES = { 1: ["أدرار", "Adrar"], 16: ["الجزائر", "Alger"],
  25: ["قسنطينة", "Constantine"], 31: ["وهران", "Oran"],
  49: ["تيميمون", "Timimoun"], 58: ["المنيعة", "El Meniaa"] };
wilayas.forEach((w, i) => {
  if (w.n !== i + 1) fail(`wilaya at index ${i}: number must be ${i + 1}, got ${w.n}`);
  if (!EXPECTED_REGION_IDS.includes(w.region)) fail(`wilaya ${w.n}: invalid region ${w.region}`);
  ["name", "landmark", "fact"].forEach((k) => {
    if (!w[k] || !String(w[k].ar || "").trim() || !String(w[k].en || "").trim())
      fail(`wilaya ${w.n}: missing bilingual ${k}`);
  });
  const exp = EXPECTED_WILAYA_NAMES[w.n];
  if (exp && (w.name.ar !== exp[0] || w.name.en !== exp[1]))
    fail(`wilaya ${w.n}: name must be ${exp[0]}/${exp[1]}, got ${w.name.ar}/${w.name.en}`);
});
if (new Set(wilayas.map((w) => w.n)).size !== wilayas.length) fail("wilaya numbers must be unique");
if (new Set(wilayas.map((w) => w.name.ar)).size !== wilayas.length) fail("wilaya Arabic names must be unique");
if (new Set(wilayas.map((w) => w.name.en)).size !== wilayas.length) fail("wilaya English names must be unique");
["ar", "en"].forEach((lang) => {
  const landmarks = wilayas.map((w) => w.landmark && w.landmark[lang]);
  if (new Set(landmarks).size !== landmarks.length)
    fail(`wilaya landmark phrases must be unique (${lang}) so quiz options never repeat`);
});
const regionCounts = {};
wilayas.forEach((w) => { regionCounts[w.region] = (regionCounts[w.region] || 0) + 1; });
EXPECTED_REGION_IDS.forEach((id) => {
  if (!regionCounts[id] || regionCounts[id] < 8)
    fail(`wilaya region ${id} must have at least 8 wilayas, got ${regionCounts[id] || 0}`);
});
/* Mirror app.js wilayaQuizQuestions(): landmark distractors come from fixed
   offsets, region options are the 4 regions — assert every generated quiz
   has 4 distinct options per language and a valid correct index. */
wilayas.forEach((w) => {
  const others = [7, 19, 31].map((off) => wilayas[(w.n - 1 + off) % wilayas.length]);
  if (others.some((o) => o.n === w.n)) fail(`wilaya ${w.n}: quiz distractor equals itself`);
  const opts = others.map((o) => o.landmark);
  opts.splice(w.n % 4, 0, w.landmark);
  ["ar", "en"].forEach((lang) => {
    const texts = opts.map((o) => o[lang]);
    if (texts.length !== 4 || new Set(texts).size !== 4)
      fail(`wilaya ${w.n}: landmark quiz options must be 4 distinct (${lang})`);
    if (texts[w.n % 4] !== w.landmark[lang])
      fail(`wilaya ${w.n}: landmark quiz correct option misplaced (${lang})`);
  });
  const regionIdx = EXPECTED_REGION_IDS.indexOf(w.region);
  if (regionIdx < 0 || regionIdx > 3) fail(`wilaya ${w.n}: region quiz correct index invalid`);
  /* Third question: official number, distractors by fixed offsets. */
  const numOpts = [13, 27, 41].map((off) => String(((w.n - 1 + off) % wilayas.length) + 1));
  numOpts.splice((w.n + 1) % 4, 0, String(w.n));
  if (numOpts.length !== 4 || new Set(numOpts).size !== 4)
    fail(`wilaya ${w.n}: number quiz options must be 4 distinct`);
  if (numOpts[(w.n + 1) % 4] !== String(w.n))
    fail(`wilaya ${w.n}: number quiz correct option misplaced`);
});
console.log(`wilayas: ${wilayas.length} (regions ` +
  EXPECTED_REGION_IDS.map((id) => `${id} ${regionCounts[id] || 0}`).join(", ") +
  `), bilingual names/landmarks/facts, 3-question quiz data valid (pass 2/3)`);

/* ---- scout encyclopedia: categories + bilingual entries ---- */
const encCats = sandbox.window.ENCYCLOPEDIA_CATS || [];
const encyclopedia = sandbox.window.ENCYCLOPEDIA || [];
const EXPECTED_ENC_CATS = ["knots", "firstaid", "law", "history", "badges", "camp", "nature"];
if (encCats.length !== EXPECTED_ENC_CATS.length)
  fail(`expected ${EXPECTED_ENC_CATS.length} encyclopedia categories, got ${encCats.length}`);
EXPECTED_ENC_CATS.forEach((id) => {
  const c = encCats.find((x) => x.id === id);
  if (!c) { fail(`missing encyclopedia category ${id}`); return; }
  if (!c.icon || !c.name || !c.name.ar || !c.name.en)
    fail(`encyclopedia category ${id}: missing icon/bilingual name`);
});
if (encyclopedia.length !== 50)
  fail(`encyclopedia must have exactly 50 entries (shared spec), got ${encyclopedia.length}`);
if (new Set(encyclopedia.map((e) => e.id)).size !== encyclopedia.length)
  fail("encyclopedia entry ids must be unique");
const encCounts = {};
encyclopedia.forEach((e) => {
  encCounts[e.cat] = (encCounts[e.cat] || 0) + 1;
  if (!e.id) fail("encyclopedia entry missing id");
  if (!EXPECTED_ENC_CATS.includes(e.cat)) fail(`${e.id}: invalid category ${e.cat}`);
  if (!e.icon) fail(`${e.id}: missing icon`);
  if (!e.title || !String(e.title.ar || "").trim() || !String(e.title.en || "").trim())
    fail(`${e.id}: missing bilingual title`);
  ["ar", "en"].forEach((lang) => {
    const lines = e.body && e.body[lang] ? String(e.body[lang]).split("\n") : [];
    if (lines.length < 3 || lines.length > 6)
      fail(`${e.id}: ${lang} body must have 3-6 lines, got ${lines.length}`);
    else if (lines.some((l) => !l.trim())) fail(`${e.id}: empty ${lang} body line`);
  });
  if (e.body && e.body.ar && e.body.en &&
      String(e.body.ar).split("\n").length !== String(e.body.en).split("\n").length)
    fail(`${e.id}: ar/en body line counts differ`);
});
EXPECTED_ENC_CATS.forEach((id) => {
  if (!encCounts[id] || encCounts[id] < 5)
    fail(`encyclopedia category ${id} needs at least 5 entries, got ${encCounts[id] || 0}`);
});
/* Map/encyclopedia UI strings must exist in both languages. */
const i18nAll = sandbox.window.I18N || {};
["mapTitle", "mapBannerSub", "mapSub", "stampsCollected", "searchWilaya",
 "wilayaWord", "stampEarned", "stampMissing", "landmarkWord", "startWilayaQuiz",
 "wilayaQuizHint", "wilayaQuizPractice", "qLandmark", "qRegion", "qNumber",
 "whyLandmark", "whyRegion", "whyNumber", "questionOf", "quizPassed",
 "quizPassedPractice", "quizPerfectBonus", "quizFailed",
 "anthemsOfficial", "anthemsOriginal", "anthemOccasion",
 "quizRetry", "backToMap", "regionComplete", "regionBonus", "allWilayasDone",
 "encTitle", "encBannerSub", "encSub", "searchEnc", "encFavs", "encReadChip",
 "encRewardHint", "encRewardDone", "backToEnc", "favAdd", "favRemove",
 "noResults", "entriesRead", "tamimMap", "tamimEnc"].forEach((key) => {
  if (!i18nAll.ar || !i18nAll.ar[key]) fail(`i18n ar: missing ${key}`);
  if (!i18nAll.en || !i18nAll.en[key]) fail(`i18n en: missing ${key}`);
});
console.log(`encyclopedia: ${encyclopedia.length} entries (` +
  EXPECTED_ENC_CATS.map((id) => `${id} ${encCounts[id] || 0}`).join(", ") +
  `), bilingual titles/bodies`);


/* ---- patrol competition, certificates/card data, camp tools ---- */
const patrolRivals = sandbox.window.PATROL_RIVALS || [];
const patrolEmblems = sandbox.window.PATROL_EMBLEMS || [];
const patrolColors = sandbox.window.PATROL_COLORS || [];
const patrolMissions = sandbox.window.PATROL_MISSIONS || [];
const scoutRanks = sandbox.window.SCOUT_RANKS || [];
const packingItems = sandbox.window.PACKING_ITEMS || [];
const whistleSignals = sandbox.window.WHISTLE_SIGNALS || [];
if (patrolRivals.length !== 7)
  fail(`expected 7 rival patrols, got ${patrolRivals.length}`);
if (new Set(patrolRivals.map((r) => r.id)).size !== patrolRivals.length)
  fail("rival patrol ids must be unique");
patrolRivals.forEach((r) => {
  if (!r.emblem || !/^#[0-9a-f]{6}$/i.test(r.color || ""))
    fail(`rival patrol ${r.id}: missing emblem/colour`);
  if (!r.name || !String(r.name.ar || "").trim() || !String(r.name.en || "").trim())
    fail(`rival patrol ${r.id}: missing bilingual name`);
});
if (patrolEmblems.length < 8) fail("patrol emblem choices need at least 8");
if (patrolColors.length < 6) fail("patrol colour choices need at least 6");
patrolColors.forEach((c) => {
  if (!/^#[0-9a-f]{6}$/i.test(c)) fail(`patrol colour ${c} is not a hex colour`);
});
if (patrolMissions.length < 6)
  fail(`patrol mission pool needs at least 6, got ${patrolMissions.length}`);
if (new Set(patrolMissions.map((m) => m.id)).size !== patrolMissions.length)
  fail("patrol mission ids must be unique");
patrolMissions.forEach((m) => {
  if (!["lessons", "stamps", "enc", "activities", "daily", "xp"].includes(m.stat))
    fail(`patrol mission ${m.id}: invalid stat ${m.stat}`);
  if (!(m.target > 0) || !(m.gems > 0) || !(m.xp > 0))
    fail(`patrol mission ${m.id}: target/rewards must be positive`);
  if (!m.icon || !m.name || !String(m.name.ar || "").trim() ||
      !String(m.name.en || "").trim())
    fail(`patrol mission ${m.id}: missing icon/bilingual name`);
});
/* Mirror app.js patrolMissionsForWeek(): the seeded rotation must pick
   3 distinct missions, deterministically, for any week key. */
const LG2 = sandbox.window.LEAGUE;
["2026-12-21", "2027-01-04", "2027-06-14"].forEach((wk) => {
  const pool = patrolMissions.slice();
  const rand = LG2.seededRandom(LG2.hashSeed("patrol-missions|" + wk));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
  }
  const picked = pool.slice(0, 3);
  if (picked.length !== 3 || new Set(picked.map((m) => m.id)).size !== 3)
    fail(`patrol missions for ${wk} must rotate in 3 distinct missions`);
});
/* Mirror rivalPatrolScore(): seeded, grows through the week, bounded. */
patrolRivals.forEach((r) => {
  const wk = "2026-12-21";
  const score = (day) => {
    const t = 500 + Math.floor(Math.pow(
      LG2.seededRandom(LG2.hashSeed("patrol|" + wk + "|" + r.id))(), 1.1) * 1001);
    const pace = 0.8 + LG2.seededRandom(
      LG2.hashSeed("patrol-pace|" + wk + "|" + r.id))() * 0.45;
    const frac = day === 6 ? 1 : Math.min(1, ((day + 1) / 7) * pace);
    return Math.round(t * frac);
  };
  if (score(0) > score(3) || score(3) > score(6))
    fail(`rival patrol ${r.id}: score must grow through the week`);
  if (score(6) < 500 || score(6) > 1500)
    fail(`rival patrol ${r.id}: Sunday score out of range ${score(6)}`);
  if (score(6) !== score(6)) fail(`rival patrol ${r.id}: score not deterministic`);
});
if (scoutRanks.length < 5) fail("scout card needs at least 5 rank titles");
scoutRanks.forEach((r, i) => {
  if (typeof r.min !== "number" || (i > 0 && r.min <= scoutRanks[i - 1].min))
    fail(`scout rank ${i}: thresholds must strictly increase`);
  if (!r.name || !String(r.name.ar || "").trim() || !String(r.name.en || "").trim())
    fail(`scout rank ${i}: missing bilingual name`);
});
if (scoutRanks[0] && scoutRanks[0].min !== 0)
  fail("first scout rank must start at 0 XP");
if (packingItems.length !== 25)
  fail(`packing checklist must have exactly 25 default items (shared spec), got ${packingItems.length}`);
if (new Set(packingItems.map((x) => x.id)).size !== packingItems.length)
  fail("packing item ids must be unique");
packingItems.forEach((x) => {
  if (!x.icon || !x.name || !String(x.name.ar || "").trim() ||
      !String(x.name.en || "").trim())
    fail(`packing item ${x.id}: missing icon/bilingual name`);
});
if (whistleSignals.length !== 4)
  fail(`expected 4 whistle signals, got ${whistleSignals.length}`);
["attention", "gather", "danger", "dismiss"].forEach((id) => {
  if (!whistleSignals.find((x) => x.id === id)) fail(`missing whistle signal ${id}`);
});
whistleSignals.forEach((sig) => {
  if (!Array.isArray(sig.pattern) || !sig.pattern.length ||
      sig.pattern.length % 2 === 0)
    fail(`whistle ${sig.id}: pattern must be beep/gap pairs ending in a beep`);
  else if (sig.pattern.some((d) => !(d > 0) || d > 2))
    fail(`whistle ${sig.id}: pattern durations must be 0-2 seconds`);
  if (!sig.icon || !sig.name || !String(sig.name.ar || "").trim() ||
      !String(sig.name.en || "").trim() ||
      !sig.desc || !String(sig.desc.ar || "").trim() ||
      !String(sig.desc.en || "").trim())
    fail(`whistle ${sig.id}: missing icon/bilingual name/description`);
});
/* Patrol/certs/tools UI strings must exist in both languages. */
["patrolTitle", "patrolBannerSub", "patrolSub", "patrolCreateTitle",
 "patrolNameLabel", "patrolNamePlaceholder", "patrolEmblemLabel",
 "patrolColorLabel", "patrolCreateBtn", "patrolJoinTitle", "patrolJoinSub",
 "patrolCodePlaceholder", "patrolJoinNamePlaceholder", "patrolJoinBtn",
 "patrolCodeLabel", "patrolCopyCode", "patrolCopied", "patrolCopyFail",
 "patrolBadCode", "patrolNameNeeded", "patrolLeave", "patrolLeaveConfirm",
 "patrolYourScore", "patrolScoreHow", "patrolMissionsTitle",
 "patrolMissionsSub", "patrolClaim", "patrolClaimed", "patrolMissionReward",
 "patrolRewardDone", "patrolRank", "patrolYou",
 "certsTitle", "certsBannerSub", "certsSub", "scoutNameLabel",
 "scoutNamePlaceholder", "scoutNameSave", "scoutNameNeeded", "scoutCardTitle",
 "scoutCardRank", "scoutCardSection", "scoutCardBadges", "scoutCardStamps",
 "scoutCardJoined", "scoutCardCodeNote", "certsListTitle", "certLocked",
 "certUnlocked", "certRequirement", "certView", "certDownload", "certShare",
 "certShareFail", "certAwardedTo", "certFor", "certDate", "certGameName",
 "certBack",
 "toolsTitle", "toolsBannerSub", "toolsSub", "toolCompass", "toolCompassSub",
 "toolFlash", "toolFlashSub", "toolWhistle", "toolWhistleSub", "toolSteps",
 "toolStepsSub", "toolPacking", "toolPackingSub", "toolTimer", "toolTimerSub",
 "backToTools", "compassStart", "compassLive", "compassNoSensor",
 "compassDemo", "compassHeading", "compassNorth", "compassNE", "compassEast",
 "compassSE", "compassSouth", "compassSW", "compassWest", "compassNW",
 "flashWhite", "flashRed", "flashSos", "flashTorch", "flashTorchFail",
 "flashOff", "flashNote", "whistlePlay", "whistleMuted", "stepsStart",
 "stepsStop", "stepsReset", "stepsCount", "stepsDistance", "stepsMeters",
 "stepsNoSensor", "stepsNote", "packingProgress", "packingAddPlaceholder",
 "packingAdd", "packingReset", "packingDone", "timerStopwatch",
 "timerCountdown", "timerStart", "timerPause", "timerResume", "timerReset",
 "timerMinutes", "timerDone", "timerMutedNote",
 "tamimPatrol", "tamimCerts", "tamimTools"].forEach((key) => {
  if (!i18nAll.ar || !i18nAll.ar[key]) fail(`i18n ar: missing ${key}`);
  if (!i18nAll.en || !i18nAll.en[key]) fail(`i18n en: missing ${key}`);
});
/* Certificates: exactly 12 definitions in app.js (shared spec). */
const certAppSrc = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
const EXPECTED_CERTS = ["path", "gold10", "wilayas58", "streak30", "enc25",
  "xp1000", "badges25", "streak7", "gold15", "activities45", "xp5000", "daily14"];
EXPECTED_CERTS.forEach((id) => {
  if (!certAppSrc.includes(`{ id: "${id}", icon:`)) fail(`missing certificate ${id}`);
});
const certCount = (certAppSrc.match(/\{ id: "(?:path|gold10|wilayas58|streak30|enc25|xp1000|badges25|streak7|gold15|activities45|xp5000|daily14)", icon:/g) || []).length;
if (certCount !== 12) fail(`expected exactly 12 certificates, got ${certCount}`);
console.log(`certificates: ${certCount} definitions (${EXPECTED_CERTS.join(", ")})`);
console.log(`patrol: ${patrolRivals.length} rival patrols, ` +
  `${patrolMissions.length} weekly missions in rotation; ` +
  `ranks ${scoutRanks.length}, packing ${packingItems.length} items, ` +
  `whistle signals ${whistleSignals.length}`);

/* ---- Tamim's voice: strings in both languages + safe defaults ---- */
["voiceSettingsTitle", "voiceSettingsSub", "tamimVoice", "voiceOn",
 "voiceOff", "autoReadQuestions", "autoReadShort", "speechRate",
 "rateSlow", "rateNormal", "rateFast", "voiceTest", "voiceTestText",
 "readQuestion", "readWhy", "readEntry", "stopSpeaking",
 "tamimSpeaking", "voiceMutedNote", "voiceUnavailable",
 "voiceDeviceNote", "questionIntro", "optionsIntro"].forEach((key) => {
  if (!i18nAll.ar || !String(i18nAll.ar[key] || "").trim())
    fail(`i18n ar: missing voice string ${key}`);
  if (!i18nAll.en || !String(i18nAll.en[key] || "").trim())
    fail(`i18n en: missing voice string ${key}`);
});
/* app.js is DOM code, so check its voice wiring as source text:
   defaults (voice on, auto-read off, normal rate), the read/stop/
   toggle actions, and speechSynthesis use. */
const appSrc = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
[["voiceOn: true", "Tamim voice must default ON"],
 ["autoRead: false", "auto-read must default OFF"],
 ['rate: "normal"', "speech rate must default to normal"],
 ["state.tamim.voiceOn = true", "old saves must gain voiceOn=true"],
 ["state.tamim.autoRead = false", "old saves must gain autoRead=false"],
 ["speechSynthesis", "voice must use device speechSynthesis"],
 ["voiceschanged", "voice list must refresh on voiceschanged"],
 ['"read-question"', "read-question button action missing"],
 ['"read-why"', "read-why button action missing"],
 ['"enc-read"', "encyclopedia read action missing"],
 ['"voice-stop"', "stop-speaking action missing"],
 ['"voice-toggle"', "voice on/off toggle missing"],
 ['"voice-auto-toggle"', "auto-read toggle missing"],
 ['"voice-test"', "voice test button missing"],
 ["questionSpeechText", "question+options speech text builder missing"],
 ["cleanSpeechText", "spoken-text cleaning missing"],
 ["maybeAutoRead", "auto-read wiring missing"],
].forEach(([needle, msg]) => {
  if (!appSrc.includes(needle)) fail(`voice: ${msg} (${needle})`);
});
const cssSrc = fs.readFileSync(path.join(root, "css", "styles.css"), "utf8");
if (!cssSrc.includes(".tamim-root.talking .t-mouth"))
  fail("voice: talking mouth animation CSS missing");
if (!cssSrc.includes("tamim-talk"))
  fail("voice: tamim-talk keyframes missing");
console.log("voice: bilingual strings, defaults (on/off/normal), " +
  "read/stop/auto/test actions, talking animation ok");

/* ---- author credit: exact strings in both languages + wiring ---- */
const CREDIT = {
  ar: ["تصميم وفكرة اللعبة: الكشاف عبيد الله تميم عطيه",
       "العنوان: بلدية حساني عبد الكريم، ولاية الوادي، الجزائر",
       "© جميع الحقوق محفوظة"],
  en: ["Game design & idea: Scout Obeid Allah Tamim Attia",
       "Address: Hassani Abdelkrim Municipality, El Oued Province, Algeria",
       "© All rights reserved"],
};
["ar", "en"].forEach((lng) => {
  ["aboutTitle", "creditDesign", "creditName", "creditAddress",
   "creditRights", "creditFooter"].forEach((key) => {
    if (!String((i18nAll[lng] || {})[key] || "").trim())
      fail(`credit: i18n ${lng} missing ${key}`);
  });
  CREDIT[lng].forEach((line) => {
    const joined = ["creditDesign", "creditAddress", "creditRights", "creditFooter"]
      .map((k) => i18nAll[lng][k]).join(" | ");
    if (!joined.includes(line)) fail(`credit: i18n ${lng} missing exact line: ${line}`);
  });
});
["aboutCardHtml", "creditFooterHtml", 't("creditFooter")'].forEach((needle) => {
  if (!appSrc.includes(needle)) fail(`credit: app.js wiring missing ${needle}`);
});
const readmeSrc = fs.readFileSync(path.join(root, "README.md"), "utf8");
CREDIT.ar.concat(CREDIT.en).forEach((line) => {
  if (!readmeSrc.includes(line)) fail(`credit: README missing exact line: ${line}`);
});
console.log("credit: author name/address/rights exact in ar+en, about card, " +
  "path footer, certificate footer, README ok");


/* ---- installable PWA: manifest, icons, service-worker coverage ---- */
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
if (!manifest.name || !manifest.short_name) fail("pwa: manifest missing name/short_name");
if (manifest.display !== "standalone") fail("pwa: manifest display must be standalone");
if (!manifest.start_url || !manifest.theme_color) fail("pwa: manifest missing start_url/theme_color");
const iconSrcs = (manifest.icons || []).map((i) => i.src);
["icons/icon.svg","icons/icon-192.png","icons/icon-512.png"].forEach((src) => {
  if (!iconSrcs.includes(src)) fail(`pwa: manifest icons missing ${src}`);
  if (!fs.existsSync(path.join(root, src))) fail(`pwa: icon file missing on disk: ${src}`);
});
const svgIcon = fs.readFileSync(path.join(root, "icons/icon.svg"), "utf8");
if (!svgIcon.includes("<svg") || !svgIcon.includes("#16a34a") || !svgIcon.includes("#dc2626"))
  fail("pwa: icon.svg must be an SVG tent in Algerian green/red");
const swSrc = fs.readFileSync(path.join(root, "sw.js"), "utf8");
if (!swSrc.includes("tamim-game-v13")) fail("pwa: sw.js cache name must be tamim-game-v13");
["skipWaiting", "clients.claim"].forEach((needle) => {
  if (!swSrc.includes(needle)) fail(`pwa: sw.js missing ${needle} (update flow)`);
});
const jsOnDisk = fs.readdirSync(path.join(root, "js")).filter((f) => f.endsWith(".js"));
jsOnDisk.forEach((f) => {
  if (!swSrc.includes(`"./js/${f}"`)) fail(`pwa: sw.js ASSETS missing ./js/${f}`);
});
["./index.html", "./manifest.webmanifest", "./css/styles.css",
 "./icons/icon.svg","./icons/icon-192.png","./icons/icon-512.png"].forEach((asset) => {
  if (!swSrc.includes(`"${asset}"`)) fail(`pwa: sw.js ASSETS missing ${asset}`);
});
const indexSrc = fs.readFileSync(path.join(root, "index.html"), "utf8");
if (!indexSrc.includes('rel="manifest"')) fail("pwa: index.html missing manifest link");
if (!indexSrc.includes("icons/icon.svg")) fail("pwa: index.html missing SVG favicon fallback");
if (!indexSrc.includes("serviceWorker")) fail("pwa: index.html missing SW registration");
["ar", "en"].forEach((lng) => {
  ["installTitle", "installSub", "installBtn", "installDismiss",
   "installIos", "installDone", "installTamim"].forEach((key) => {
    if (!String((i18nAll[lng] || {})[key] || "").trim())
      fail(`pwa: i18n ${lng} missing ${key}`);
  });
});
["beforeinstallprompt", "appinstalled", "installBannerHtml",
 'data-action="install-app"', "install-dismiss", "display-mode: standalone"]
  .forEach((needle) => {
    if (!appSrc.includes(needle)) fail(`pwa: app.js install wiring missing ${needle}`);
  });
if (!readmeSrc.includes("https://academyagriskills-cmd.github.io/Tamim_Game/"))
  fail("pwa: README missing play/install link");
["initTamimDrag", "pointerdown", "pointermove", "pointerup",
 "setPointerCapture", "tamimState().pos", "data-letter", "hero-tamim"]
  .forEach((needle) => {
    if (!appSrc.includes(needle))
      fail(`redesign: app.js missing ${needle} (draggable Tamim / letter chips)`);
  });
console.log(`pwa: manifest valid, icons svg, sw tamim-game-v13 covers ` +
  `${jsOnDisk.length} js files, install prompt ar+en ok`);


/* ---- scout accounts (Firebase): files, placeholder, rules, guest ---- */
const authSrc = fs.readFileSync(path.join(root, "js/auth.js"), "utf8");
const fbConfigSrc = fs.readFileSync(
  path.join(root, "js/firebase-config.js"), "utf8");
if (!fbConfigSrc.includes("window.TAMIM_FIREBASE_CONFIG"))
  fail("auth: firebase-config.js missing TAMIM_FIREBASE_CONFIG");
["firebase-app-compat.js", "firebase-auth-compat.js",
 "firebase-firestore-compat.js", "gstatic.com/firebasejs",
 "createUserWithEmailAndPassword", "signInWithEmailAndPassword",
 "GoogleAuthProvider", "sendPasswordResetEmail", "onAuthStateChanged",
 "enablePersistence", "mergeDecision", "realLeagueRows", "realPatrol",
 "orderBy(\"weeklyXp\"", "patrolCode", "visibilitychange"]
  .forEach((needle) => {
    if (!authSrc.includes(needle)) fail(`auth: auth.js missing ${needle}`);
  });
/* Google sign-in must be GIS (ID token -> signInWithCredential), never
   the Firebase popup/redirect handler that breaks in iframes. */
["https://accounts.google.com/gsi/client",
 "199546576971-2jo2264949l1j7es3c2k54glhea08d63.apps.googleusercontent.com",
 "accounts.id.initialize", "accounts.id.renderButton",
 "GoogleAuthProvider.credential(idToken)", "signInWithCredential",
 "data-gis-slot"]
  .forEach((needle) => {
    if (!authSrc.includes(needle)) fail(`auth: GIS wiring missing ${needle}`);
  });
["signInWithPopup", "signInWithRedirect", "getRedirectResult"]
  .forEach((needle) => {
    if (authSrc.includes(needle))
      fail(`auth: ${needle} must not be used (GIS replaces it)`);
  });
if (!fs.existsSync(path.join(root, "firestore.rules")))
  fail("auth: firestore.rules missing at repo root");
else {
  const rulesSrc = fs.readFileSync(path.join(root, "firestore.rules"), "utf8");
  ["rules_version = '2'", "match /users/{uid}", "request.auth.uid == uid",
   "allow read: if signedIn()", "allow create, update: if isOwner(uid)"]
    .forEach((needle) => {
      if (!rulesSrc.includes(needle))
        fail(`auth: firestore.rules missing ${needle}`);
    });
}
["TAMIM_AUTH.init", "TAMIM_AUTH.bannerHtml", "TAMIM_AUTH.cardHtml",
 "TAMIM_AUTH.onProgressSaved", "TAMIM_AUTH.realLeagueRows",
 "TAMIM_AUTH.handleAction", "applyProgress"]
  .forEach((needle) => {
    if (!appSrc.includes(needle)) fail(`auth: app.js wiring missing ${needle}`);
  });
["js/firebase-config.js", "js/auth.js"].forEach((src) => {
  if (!indexSrc.includes(src)) fail(`auth: index.html missing ${src}`);
});
if (indexSrc.indexOf("js/firebase-config.js") >
    indexSrc.indexOf("js/auth.js") ||
    indexSrc.indexOf("js/auth.js") > indexSrc.indexOf("js/app.js"))
  fail("auth: index.html script order must be config -> auth -> app");
["ar", "en"].forEach((lng) => {
  ["authTitle", "authCreate", "authSignIn", "authGoogle", "authForgot",
   "authSignOut", "authGuestNote", "authContinueGuest", "authSoon",
   "authOffline", "authErrWrongPass", "authErrEmailUsed",
   "leagueReal", "leagueSimulated", "patrolRealMembers"]
    .forEach((key) => {
      if (!String((i18nAll[lng] || {})[key] || "").trim())
        fail(`auth: i18n ${lng} missing ${key}`);
    });
});
if (!(i18nAll.ar.authCreate || "").includes("أنشئ حساب كشاف"))
  fail("auth: ar authCreate must be «أنشئ حساب كشاف»");
if (!(i18nAll.en.authCreate || "").includes("Create scout account"))
  fail("auth: en authCreate must be 'Create scout account'");
["firestore.rules", "firebase-config.js", "Authorized domains",
 "Email/Password"].forEach((needle) => {
  if (!readmeSrc.includes(needle)) fail(`auth: README setup missing ${needle}`);
});
console.log("auth: firebase config placeholder, auth.js SDK/sync/merge, " +
  "firestore.rules, guest fallback ar+en, README setup ok");


/* ---- promotion path «طريق الترقية» ---- */
["PROMO_REQS", "highestUnlocked", "sectionUnlocked", "promoChecklist",
 "promotionCardHtml", "startPromotionExam", "finishPromotionExam",
 "renderPromoCeremony", 'kind: "promotion"', "promo-exam", "promo-go-next",
 "promo-cert", "promotedFrom", "hasProgress"]
  .forEach((needle) => {
    if (!appSrc.includes(needle)) fail(`promo: app.js missing ${needle}`);
  });
[["cubs", 300, 3, 3, 2], ["scouts", 500, 5, 5, 3],
 ["advanced", 700, 8, 8, 4], ["rovers", 900, 10, 10, 6]].forEach((r) => {
  const re = new RegExp(r[0] + ":\\s+\\{ lessons: 10, xp: " + r[1] +
    ", badges: " + r[2] + ",\\s+stamps: " + r[3] + ",\\s+anthems: " + r[4] + " \\}");
  if (!re.test(appSrc)) fail(`promo: requirements for ${r[0]} not as spec`);
});
if (!appSrc.includes("score >= 7")) fail("promo: exam pass mark must be 7/10");
if (!appSrc.includes("p.gems += 100")) fail("promo: +100 gems reward missing");
["ar", "en"].forEach((lng) => {
  ["promoTitle", "promoSub", "promoExam", "promoExamStart", "promoPassed",
   "promoFailed", "promoCeremony", "promoCert", "promoLeaderMastery",
   "promoLockedSection", "promoReqLessons", "promoReqXp", "promoReqBadges",
   "promoReqStamps", "promoReqAnthems", "promoRankCubs", "promoRankScouts",
   "promoRankAdvanced", "promoRankRovers", "promoRankLeaders"]
    .forEach((key) => {
      if (!String((i18nAll[lng] || {})[key] || "").trim())
        fail(`promo: i18n ${lng} missing ${key}`);
    });
});
if (!(i18nAll.ar.promoTitle || "").includes("طريق الترقية"))
  fail("promo: ar promoTitle must be «طريق الترقية»");
if (!(i18nAll.en.promoTitle || "").includes("Promotion Path"))
  fail("promo: en promoTitle must be 'Promotion Path'");
["طريق الترقية", "Promotion Path", "امتحان الترقية"].forEach((needle) => {
  if (!readmeSrc.includes(needle)) fail(`promo: README missing ${needle}`);
});
console.log("promo: ladder reqs scaled, exam 10q pass>=7, ceremony, " +
  "grandfathering, ar+en strings, README ok");


/* ---- seasons & occasions «المواسم والمناسبات»: 8 annual seasons ---- */
const seasons = sandbox.window.SEASONS || [];
if (seasons.length !== 8) fail(`seasons: expected 8 seasons, got ${seasons.length}`);
const seasonSpec = {
  "yennayer": [[1,5],[1,12]], "ramadan": [[2,7],[3,8]],
  "scout-week": [[5,20],[5,27]], "independence": [[7,1],[7,5]],
  "summer-camp": [[7,15],[8,31]], "scout-year": [[9,15],[10,15]],
  "november": [[10,29],[11,1]], "winter-camp": [[12,15],[1,15]]
};
seasons.forEach((season) => {
  const spec = seasonSpec[season.id];
  if (!spec) { fail(`seasons: unexpected season id ${season.id}`); return; }
  if (JSON.stringify(season.start) !== JSON.stringify(spec[0]) ||
      JSON.stringify(season.end) !== JSON.stringify(spec[1]))
    fail(`seasons: ${season.id} dates must be ${spec[0]} -> ${spec[1]}`);
  ["name", "desc", "badge"].forEach((k) => {
    if (!season[k] || !season[k].ar || !season[k].en)
      fail(`seasons: ${season.id} missing bilingual ${k}`);
  });
  if (!season.icon || !season.color) fail(`seasons: ${season.id} missing icon/color`);
  if (!Array.isArray(season.missions) || season.missions.length !== 5)
    fail(`seasons: ${season.id} must have exactly 5 missions`);
  (season.missions || []).forEach((m, i) => {
    if (!m.ar || !m.en) fail(`seasons: ${season.id} mission ${i} not bilingual`);
  });
});
const ramadan = seasons.find((x) => x.id === "ramadan");
if (!ramadan || ramadan.approx !== true)
  fail("seasons: ramadan must be labelled approximate dates");
["seasonWindow", "seasonStatus", "activeSeason", "nextSeason", "seasonRecord",
 "seasonProgress", "checkSeasonReward", "renderSeasons", "startSeasonQuiz",
 "seasonEntryCardHtml", "seasonActiveBannerHtml", "season-mission",
 "season-quiz", "seasons-open", "seasonTamim", "backToSeasons"]
  .forEach((needle) => {
    if (!appSrc.includes(needle)) fail(`seasons: app.js missing ${needle}`);
  });
if (!appSrc.includes("correctFirst >= 3"))
  fail("seasons: quiz pass mark must be 3/5");
if (!appSrc.includes("addXp(p, 100)") || !appSrc.includes("p.gems += 20"))
  fail("seasons: completion reward must be +100 XP +20 gems");
if (!indexSrc.includes("js/seasons-data.js"))
  fail("seasons: index.html missing seasons-data.js script");
["ar", "en"].forEach((lng) => {
  ["seasonsTitle", "seasonsSub", "seasonActive", "seasonStartsIn",
   "seasonEndsIn", "seasonLocked", "seasonMissions", "seasonQuiz",
   "seasonQuizStart", "seasonQuizDone", "seasonProgress",
   "seasonBadgeEarned", "seasonBadgesArchive", "seasonNext", "seasonTamim"]
    .forEach((key) => {
      if (!String((i18nAll[lng] || {})[key] || "").trim())
        fail(`seasons: i18n ${lng} missing ${key}`);
    });
});
if (!(i18nAll.ar.seasonsTitle || "").includes("المواسم والمناسبات"))
  fail("seasons: ar seasonsTitle must be «المواسم والمناسبات»");
console.log("seasons: 8 annual seasons, 5 missions each, quiz pass>=3, " +
  "badge +100XP/+20 gems once per season-year, archive, ar+en ok");

/* ---- interactive history story «رحلة الكشاف عبر الزمن»: 6 chapters ---- */
const storyChapters = sandbox.window.STORY_CHAPTERS || [];
if (storyChapters.length !== 6)
  fail(`story: expected 6 chapters, got ${storyChapters.length}`);
const STORY_SPEC = [
  ["beginning-1935", "البداية 1935", "The Beginning 1935"],
  ["martyr-bouras", "الشهيد محمد بوراس", "The Martyr Mohamed Bouras"],
  ["revolution", "الكشاف في الثورة", "Scouts in the Revolution"],
  ["independence-1962", "فجر الاستقلال", "Dawn of Independence"],
  ["scouting-today", "الكشافة اليوم", "Scouting Today"],
  ["your-future", "مستقبلك يا كشاف", "Your Future, Scout"]
];
if (new Set(storyChapters.map((c) => c.id)).size !== storyChapters.length)
  fail("story: chapter ids must be unique");
storyChapters.forEach((ch, ci) => {
  const spec = STORY_SPEC[ci];
  if (!spec || ch.id !== spec[0])
    fail(`story: chapter ${ci} id must be ${spec && spec[0]}, got ${ch.id}`);
  if (!ch.title || ch.title.ar !== spec[1] || ch.title.en !== spec[2])
    fail(`story: ${ch.id} title must be «${spec[1]}» / "${spec[2]}"`);
  ["year", "desc"].forEach((k) => {
    if (!ch[k] || !String(ch[k].ar || "").trim() || !String(ch[k].en || "").trim())
      fail(`story: ${ch.id} missing bilingual ${k}`);
  });
  if (!ch.icon || !/^#[0-9a-f]{6}$/i.test(ch.color || ""))
    fail(`story: ${ch.id} missing icon/colour`);
  if (!ch.medallion || !ch.medallion.icon || !ch.medallion.name ||
      !ch.medallion.name.ar || !ch.medallion.name.en)
    fail(`story: ${ch.id} missing bilingual chapter medallion`);
  if (!Array.isArray(ch.scenes) || ch.scenes.length < 4 || ch.scenes.length > 6)
    fail(`story: ${ch.id} must have 4-6 scenes, got ${ch.scenes && ch.scenes.length}`);
  (ch.scenes || []).forEach((scene, si) => {
    if (!scene.icon) fail(`story: ${ch.id} scene ${si} missing icon`);
    ["title", "text"].forEach((k) => {
      if (!scene[k] || !String(scene[k].ar || "").trim() ||
          !String(scene[k].en || "").trim())
        fail(`story: ${ch.id} scene ${si} missing bilingual ${k}`);
    });
  });
  if (!Array.isArray(ch.decisions) || ch.decisions.length !== 2)
    fail(`story: ${ch.id} must have exactly 2 decision points, got ${ch.decisions && ch.decisions.length}`);
  (ch.decisions || []).forEach((dec, di) => {
    if (!dec.prompt || !dec.prompt.ar || !dec.prompt.en)
      fail(`story: ${ch.id} decision ${di} missing bilingual prompt`);
    if (!Array.isArray(dec.choices) || dec.choices.length !== 2)
      fail(`story: ${ch.id} decision ${di} must have exactly 2 choices`);
    (dec.choices || []).forEach((choice, chi) => {
      ["label", "feedback"].forEach((k) => {
        if (!choice[k] || !String(choice[k].ar || "").trim() ||
            !String(choice[k].en || "").trim())
          fail(`story: ${ch.id} decision ${di} choice ${chi} missing bilingual ${k}`);
      });
    });
  });
  if (!Array.isArray(ch.quiz) || ch.quiz.length !== 3)
    fail(`story: ${ch.id} quiz must have exactly 3 questions, got ${ch.quiz && ch.quiz.length}`);
  (ch.quiz || []).forEach((q, qi) => {
    const where = `story: ${ch.id} quiz ${qi}`;
    ["ar", "en"].forEach((lng) => {
      if (!q.q || !String(q.q[lng] || "").trim()) fail(`${where}: missing ${lng} question`);
      if (!q.why || !String(q.why[lng] || "").trim()) fail(`${where}: missing ${lng} why`);
      const opts = q.options && q.options[lng];
      if (!Array.isArray(opts) || opts.length !== 3)
        fail(`${where}: ${lng} options must be 3`);
      else if (new Set(opts.map((o) => String(o).trim())).size !== opts.length)
        fail(`${where}: duplicate ${lng} options`);
    });
    if (typeof q.correct !== "number" || q.correct < 0 || q.correct > 2)
      fail(`${where}: invalid correct index ${q.correct}`);
  });
});
/* Key facts must be present in the story text (shared spec). */
const storyTextAr = JSON.stringify(storyChapters);
[["محمد بوراس", "Mohamed Bouras"], ["الفلاح", "Al-Falah"],
 ["1935", "1935"], ["27 ماي 1941", "27 May 1941"],
 ["اليوم الوطني للكشاف", "National Scout Day"],
 ["1954", "1954"], ["1962", "1962"], ["58 ولاية", "58 wilayas"]
].forEach(([ar, en]) => {
  if (!storyTextAr.includes(ar)) fail(`story: missing fact (ar): ${ar}`);
  if (!storyTextAr.includes(en)) fail(`story: missing fact (en): ${en}`);
});
["ensureStory", "storyUnlocked", "storyDoneCount", "storyEntryCardHtml",
 "renderStory", "renderStoryPlay", "startStoryChapter", "speakStoryCurrent",
 "finishStoryQuiz", "story-open", "story-start", "story-choice",
 "story-quiz-start", "story-check", "p.story", "story: { done: {}"]
  .forEach((needle) => {
    if (!appSrc.includes(needle)) fail(`story: app.js missing ${needle}`);
  });
if (!appSrc.includes("storySession.correct >= 2"))
  fail("story: quiz pass mark must be 2/3");
if (!appSrc.includes("addXp(p, 50)") || !appSrc.includes("p.gems += 10"))
  fail("story: chapter reward must be +50 XP +10 gems");
if (!appSrc.includes("addXp(p, 200)") || !appSrc.includes("finalRewarded"))
  fail("story: full-journey reward must be +200 XP once (finalRewarded)");
if (!appSrc.includes("speakText(L(ch.scenes[step.i].text)"))
  fail("story: Tamim must narrate scene text via speakText");
/* Entry cards on home (path) and profile. */
if ((appSrc.match(/storyEntryCardHtml\(\)/g) || []).length < 3)
  fail("story: entry card must be wired on home and profile");
if (!indexSrc.includes("js/story-data.js"))
  fail("story: index.html missing story-data.js script");
if (!swSrc.includes('"./js/story-data.js"'))
  fail("story: sw.js ASSETS missing ./js/story-data.js");
["ar", "en"].forEach((lng) => {
  ["storyTitle", "storySub", "storyBannerSub", "storyProgress",
   "storyChapter", "storyLocked", "storyDone", "storyStart", "storyReplay",
   "storySceneOf", "storyTamimSays", "storyReadScene", "storyDecision",
   "storyDecisionHint", "storyQuizTitle", "storyQuizSub", "storyQuizStart",
   "storyPass", "storyFail", "storyRetryQuiz", "storyMedallion",
   "storyReward", "storyAlreadyRewarded", "storyNextChapter",
   "storyBackTimeline", "storyFinalTitle", "storyFinalSub",
   "storyFinalReward", "storyScore"].forEach((key) => {
    if (!String((i18nAll[lng] || {})[key] || "").trim())
      fail(`story: i18n ${lng} missing ${key}`);
  });
});
if (!(i18nAll.ar.storyTitle || "").includes("رحلة الكشاف عبر الزمن"))
  fail("story: ar storyTitle must be «رحلة الكشاف عبر الزمن»");
if (!(i18nAll.en.storyTitle || "").includes("A Scout Through Time"))
  fail("story: en storyTitle must be 'A Scout Through Time'");
if (!(i18nAll.ar.storyFinalTitle || "").includes("حارس الذاكرة الكشفية"))
  fail("story: ar storyFinalTitle must be «حارس الذاكرة الكشفية»");
if (!(i18nAll.en.storyFinalTitle || "").includes("Guardian of Scout Memory"))
  fail("story: en storyFinalTitle must be 'Guardian of Scout Memory'");
console.log("story: 6 chapters, 5 scenes + 2 decisions (2 choices) + " +
  "3-question quiz (pass>=2) each, medallion +50XP/+10 gems first " +
  "completion, Guardian title +200XP once, ar+en ok");


/* ---- promise & law «الوعد والقانون»: cubs + scouts ---- */
const promiseLaw = sandbox.window.PROMISE_LAW || {};
const PROMISE_SPEC = {
  cubs: {
    tabAr: "الأشبال والزهرات", tabEn: "Cubs",
    promiseAr: "أعد أن أبذل جهدي في القيام بواجبي نحو الله والوطن وأن أساعد الناس في كل حين وأن أعمل بقانون الأشبال",
    mottoAr: "أبذل الجهد", mottoEn: "Do Your Best",
    lawAr: ["الصدق", "التعاون", "المساعدة", "الاحترام", "النظام"]
  },
  scouts: {
    tabAr: "الكشاف", tabEn: "Scouts",
    promiseAr: "أعد بأن أبذل جهدي في القيام بواجبي نحو الله ونحو الوطن وأن أساعد غيري وأن أخدم وأطبق قانون الكشاف",
    mottoAr: "كن مستعداً", mottoEn: "Be Prepared",
    lawAr: [
      "شرف الكشاف موثوق به",
      "الكشاف مخلص لله ولوالديه ولوطنه ولرؤسائه ومرؤوسيه",
      "الكشاف نافع ويساعد الآخرين",
      "الكشاف حميد السجايا عطوف على الضعفاء رفيق بالحيوان",
      "الكشاف أخ الكشاف وصديق الجميع",
      "الكشاف يحب النبات ويرى في الطبيعة قدرة الخالق",
      "الكشاف مطيع وثابت في أعماله",
      "الكشاف بشوش ويبتسم أمام الشدائد",
      "الكشاف مقتصد ويحسن التدبير",
      "الكشاف طاهر السريرة والبدن طيب الأقوال كريم الفعال"
    ]
  }
};
["cubs", "scouts"].forEach((tab) => {
  const d = promiseLaw[tab], spec = PROMISE_SPEC[tab];
  if (!d) { fail(`promise: missing ${tab} tab data`); return; }
  if (!d.tab || d.tab.ar !== spec.tabAr || d.tab.en !== spec.tabEn)
    fail(`promise: ${tab} tab must be «${spec.tabAr}» / "${spec.tabEn}"`);
  if (!d.promise || d.promise.ar !== spec.promiseAr)
    fail(`promise: ${tab} Arabic promise text must match the spec word for word`);
  if (!String((d.promise || {}).en || "").trim())
    fail(`promise: ${tab} missing English promise`);
  if (!d.motto || d.motto.ar !== spec.mottoAr || d.motto.en !== spec.mottoEn)
    fail(`promise: ${tab} motto must be «${spec.mottoAr}» / "${spec.mottoEn}"`);
  if (!d.badge || d.badge.ar !== "حافظ الوعد والقانون" ||
      d.badge.en !== "Keeper of the Promise & Law")
    fail(`promise: ${tab} badge must be «حافظ الوعد والقانون»`);
  if (!d.icon || !/^#[0-9a-f]{6}$/i.test(d.color || ""))
    fail(`promise: ${tab} missing icon/colour`);
  if (!Array.isArray(d.law) || d.law.length !== spec.lawAr.length)
    fail(`promise: ${tab} law must have ${spec.lawAr.length} points, got ${d.law && d.law.length}`);
  (d.law || []).forEach((item, i) => {
    if (!item.text || item.text.ar !== spec.lawAr[i])
      fail(`promise: ${tab} law ${i + 1} Arabic text must match the spec word for word`);
    if (!item.icon) fail(`promise: ${tab} law ${i + 1} missing icon`);
    ["text", "explain", "example"].forEach((k) => {
      if (!item[k] || !String(item[k].ar || "").trim() ||
          !String(item[k].en || "").trim())
        fail(`promise: ${tab} law ${i + 1} missing bilingual ${k}`);
    });
  });
  if (!Array.isArray(d.quiz) || d.quiz.length !== 5)
    fail(`promise: ${tab} quiz must have exactly 5 questions, got ${d.quiz && d.quiz.length}`);
  (d.quiz || []).forEach((q, qi) => {
    const where = `promise: ${tab} quiz ${qi}`;
    ["ar", "en"].forEach((lng) => {
      if (!q.q || !String(q.q[lng] || "").trim()) fail(`${where}: missing ${lng} question`);
      if (!q.why || !String(q.why[lng] || "").trim()) fail(`${where}: missing ${lng} why`);
      const opts = q.options && q.options[lng];
      if (!Array.isArray(opts) || opts.length !== 3)
        fail(`${where}: ${lng} options must be 3`);
      else if (new Set(opts.map((o) => String(o).trim())).size !== opts.length)
        fail(`${where}: duplicate ${lng} options`);
    });
    if (typeof q.correct !== "number" || q.correct < 0 || q.correct > 2)
      fail(`${where}: invalid correct index ${q.correct}`);
  });
});
["ensurePromiseLaw", "promiseDefaultTab", "promiseEntryCardHtml",
 "renderPromise", "renderPromiseQuiz", "renderPromiseCeremony",
 "finishPromiseQuiz", "checkPromiseReward", "promise-open", "promise-tab",
 "promise-read", "promise-memorize", "promise-word", "promise-quiz-start",
 "promise-check", "promise-ceremony-confirm", "p.promiseLaw",
 "promiseLaw: {}"]
  .forEach((needle) => {
    if (!appSrc.includes(needle)) fail(`promise: app.js missing ${needle}`);
  });
if (!appSrc.includes('state.sectionId === "cubs" ? "cubs" : "scouts"'))
  fail("promise: default tab must follow the player's section");
if (!appSrc.includes("ui.correct >= 4"))
  fail("promise: quiz pass mark must be 4/5");
if (!appSrc.includes("rec.quizPassed && rec.ceremonyDate && !rec.rewarded") ||
    !appSrc.includes("addXp(p, 50)"))
  fail("promise: badge must grant +50 XP once per tab after quiz + ceremony");
if (!appSrc.includes("ceremonyDate = new Date().toISOString().slice(0, 10)"))
  fail("promise: ceremony must store its date");
if (!appSrc.includes("speakText(readText"))
  fail("promise: Tamim must read promise/law aloud via speakText");
if ((appSrc.match(/promiseEntryCardHtml\(\)/g) || []).length < 3)
  fail("promise: entry card must be wired on home and profile");
if (!indexSrc.includes("js/promise-data.js"))
  fail("promise: index.html missing promise-data.js script");
if (!swSrc.includes('"./js/promise-data.js"'))
  fail("promise: sw.js ASSETS missing ./js/promise-data.js");
["ar", "en"].forEach((lng) => {
  ["promiseTitle", "promiseSub", "promiseBannerSub", "promiseMotto",
   "promiseRead", "promiseReadLaw", "promiseMemorize", "promiseMemorizeHint",
   "promiseShowAll", "promiseHideAll", "promiseQuizTitle", "promiseQuizSub",
   "promiseQuizStart", "promisePass", "promiseFail", "promiseScore",
   "promiseBest", "promiseCeremonyBtn", "promiseCeremonyTitle",
   "promiseCeremonyHint", "promiseCeremonyDone", "promiseCeremonyDate",
   "promiseBadgeEarned", "promiseBadgeHint", "promiseReward", "promiseBack"]
    .forEach((key) => {
      if (!String((i18nAll[lng] || {})[key] || "").trim())
        fail(`promise: i18n ${lng} missing ${key}`);
    });
});
if (!(i18nAll.ar.promiseTitle || "").includes("الوعد والقانون"))
  fail("promise: ar promiseTitle must be «الوعد والقانون»");
if (!(i18nAll.en.promiseTitle || "").includes("Promise & Law"))
  fail("promise: en promiseTitle must be 'Promise & Law'");
if (!(i18nAll.ar.promiseCeremonyBtn || "").includes("أؤدي الوعد"))
  fail("promise: ar ceremony button must be «أؤدي الوعد»");
console.log("promise: cubs (5 law points) + scouts (10 law points), exact " +
  "promise/law texts, mottoes, memorize mode, 5-question quiz (pass>=4) " +
  "each, ceremony with stored date, Keeper badge +50XP once per tab, ar+en ok");


/* ---- leader mode + real-world missions «وضع القائد» ---- */
const realMissions = sandbox.window.REAL_MISSIONS || [];
const MISSION_IDS = ["tree", "neighbor", "clean", "knot", "visit", "water",
  "story", "exercise", "home", "recycle", "anthem", "secret"];
if (realMissions.length !== 12)
  fail(`leader: catalog must have 12 missions, got ${realMissions.length}`);
MISSION_IDS.forEach((id, i) => {
  const m = realMissions[i];
  if (!m || m.id !== id) { fail(`leader: mission ${i} must be ${id}`); return; }
  if (!m.icon) fail(`leader: ${id} missing icon`);
  ["title", "desc"].forEach((k) => {
    if (!m[k] || !String(m[k].ar || "").trim() || !String(m[k].en || "").trim())
      fail(`leader: ${id} missing bilingual ${k}`);
  });
});
if (new Set(realMissions.map((m) => m.id)).size !== realMissions.length)
  fail("leader: duplicate mission ids");
["ensureLeader", "weeklyRealMissions", "leaderBadgeTier",
 "leaderEntryCardHtml", "renderLeader", "renderLeaderScout",
 "renderLeaderBoard", "leaderAssignmentText", "leader-open", "leader-tab",
 "leader-done", "leader-custom-add", "leader-pick", "leader-copy",
 "leader-share", "p.leader", "LEADER_BADGE_TIERS = [5, 15, 30]"]
  .forEach((needle) => {
    if (!appSrc.includes(needle)) fail(`leader: app.js missing ${needle}`);
  });
if (!appSrc.includes("addXp(p, 30); p.gems += 5"))
  fail("leader: mission reward must be +30 XP +5 gems");
if (!appSrc.includes("if (ldState.done[ldWk][ldKey]) break;"))
  fail("leader: mission reward must be once per week");
if (!appSrc.includes("lpState.picks[lpWk].length < 3"))
  fail("leader: leader picks must cap at 3 missions");
if (!appSrc.includes("realPatrolInfo(p)") ||
    !appSrc.includes("leaderGuestNote"))
  fail("leader: board must use real patrol members + guest/offline note");
if ((appSrc.match(/leaderEntryCardHtml\(\)/g) || []).length < 3)
  fail("leader: entry card must be wired on home and profile");
if (!indexSrc.includes("js/leader-data.js"))
  fail("leader: index.html missing leader-data.js script");
if (!swSrc.includes('"./js/leader-data.js"'))
  fail("leader: sw.js ASSETS missing ./js/leader-data.js");
if (!authSrc.includes("rows: rows") || !authSrc.includes('bridge.view() === "leader"'))
  fail("leader: auth.js must expose real member rows and rerender leader view");
["ar", "en"].forEach((lng) => {
  ["leaderTitle", "leaderMissionsTitle", "leaderBannerSub", "leaderSub",
   "leaderScoutTab", "leaderLeaderTab", "leaderSafety", "leaderHonest",
   "leaderWeekMissions", "leaderReward", "leaderDone", "leaderMarkDone",
   "leaderNotePh", "leaderDoneMsg", "leaderCustomTitle", "leaderCustomSub",
   "leaderCustomPh", "leaderCustomAdd", "leaderTotal", "leaderBadge",
   "leaderBadgeNext", "leaderBadgeMax", "leaderTroop", "leaderTroopCode",
   "leaderNoTroop", "leaderGoPatrol", "leaderMembers", "leaderMembersReal",
   "leaderGuestNote", "leaderLoading", "leaderNoMembers", "leaderWeeklyXp",
   "leaderTotalXp", "leaderSummary", "leaderPickTitle", "leaderPickSub",
   "leaderCustomAssignPh", "leaderDeadline", "leaderAssignTitle",
   "leaderCopy", "leaderShare", "leaderCopied", "leaderCopyFail",
   "leaderAssignHead", "leaderAssignJoin", "leaderAssignDeadline"]
    .forEach((key) => {
      if (!String((i18nAll[lng] || {})[key] || "").trim())
        fail(`leader: i18n ${lng} missing ${key}`);
    });
});
if (!(i18nAll.ar.leaderTitle || "").includes("وضع القائد"))
  fail("leader: ar leaderTitle must be «وضع القائد»");
if (!(i18nAll.ar.leaderMissionsTitle || "").includes("مهام العالم الحقيقي"))
  fail("leader: ar missions title must be «مهام العالم الحقيقي»");
if (!(i18nAll.en.leaderTitle || "").includes("Leader Mode"))
  fail("leader: en leaderTitle must be 'Leader Mode'");
console.log("leader: 12 real-world missions ar+en, weekly rotation of 3, " +
  "self-confirmed +30XP/+5gems once/week, badge tiers 5/15/30, leader " +
  "board with real troop members (guest/offline note), pick up to 3 + " +
  "copy/share assignment text, safety + honest-limits notes ok");

console.log(`TOTAL: ${totalAr} Arabic + ${totalEn} English questions`);

if (errors.length) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  errors.slice(0, 40).forEach((e) => console.error(" - " + e));
  process.exit(1);
}
console.log("\nAll checks passed ✓");
