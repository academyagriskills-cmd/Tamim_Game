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
   "activities-arts.js", "activities-earth.js", "activities-pros.js", "league.js"]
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
  if (!Array.isArray(s.units) || s.units.length !== 6) fail(`${s.id}: expected 6 units, got ${s.units && s.units.length}`);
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
  if (count !== 60) fail(`${s.id}: expected 60 questions, got ${count}`);
  totalAr += count; totalEn += count;
  console.log(`${s.id}: ${count} questions (ar+en), ${s.units.length} units`);
});

if (totalAr !== 300) fail(`expected 300 Arabic questions, got ${totalAr}`);
if (totalEn !== 300) fail(`expected 300 English questions, got ${totalEn}`);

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

console.log(`TOTAL: ${totalAr} Arabic + ${totalEn} English questions`);

if (errors.length) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  errors.slice(0, 40).forEach((e) => console.error(" - " + e));
  process.exit(1);
}
console.log("\nAll checks passed ✓");
