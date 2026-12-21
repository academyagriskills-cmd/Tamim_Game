/* Verifies the question bank: counts, structure, bilingual completeness.
   Run from the project root:  node tools/verify.js */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const sandbox = { window: {} };
vm.createContext(sandbox);
["data-cubs.js", "data-scouts.js", "data-advanced.js", "data-rovers.js", "data-leaders.js", "activities-data.js"]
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

if (activities.length !== 9) fail(`expected 9 activities, got ${activities.length}`);
["fire", "knots", "compass", "packing", "firstaid", "trail", "tent", "morse", "flag"].forEach((id) => {
  const a = activities.find((x) => x.id === id);
  if (!a) fail(`missing activity ${id}`);
  else if (!a.name || !a.name.ar || !a.name.en) fail(`${id}: missing bilingual name`);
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
["knots", "firstaid", "trail", "flag"].forEach((id) => {
  const a = activities.find((x) => x.id === id);
  if (!a || !a.quiz || a.quiz.length < 6) fail(`${id} activity needs a quiz of at least 6`);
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
console.log(`activities: ${activities.length} (${activities.map((a) => a.id).join(", ")})`);
console.log(`TOTAL: ${totalAr} Arabic + ${totalEn} English questions`);

if (errors.length) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  errors.slice(0, 40).forEach((e) => console.error(" - " + e));
  process.exit(1);
}
console.log("\nAll checks passed ✓");
