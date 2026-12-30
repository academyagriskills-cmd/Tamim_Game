/* «لعبة الكشافة الجزائرية» — standalone Duolingo-style scout game.
   Plain HTML/CSS/JS, no dependencies. Progress persists in localStorage. */
(function () {
  "use strict";
  var STORE_KEY = "tamim-game-v1";
  var HEART_REGEN_MS = 20 * 60 * 1000;
  var MAX_HEARTS = 5;

  var SECTIONS = (window.SECTIONS || []).slice().sort(function (a, b) { return a.order - b.order; });
  var ACTIVITIES = window.ACTIVITIES || [];
  var ANTHEMS = window.ANTHEMS || [];
  var WILAYAS = window.WILAYAS || [];
  var WILAYA_REGIONS = window.WILAYA_REGIONS || [];
  var ENCYCLOPEDIA = window.ENCYCLOPEDIA || [];
  var ENCYCLOPEDIA_CATS = window.ENCYCLOPEDIA_CATS || [];
  var PATROL_RIVALS = window.PATROL_RIVALS || [];
  var PATROL_EMBLEMS = window.PATROL_EMBLEMS || ["⚜️"];
  var PATROL_COLORS = window.PATROL_COLORS || ["#16a34a"];
  var PATROL_MISSIONS = window.PATROL_MISSIONS || [];
  var SCOUT_RANKS = window.SCOUT_RANKS || [{ min: 0, name: { ar: "كشاف", en: "Scout" } }];
  var PACKING_ITEMS = window.PACKING_ITEMS || [];
  var WHISTLE_SIGNALS = window.WHISTLE_SIGNALS || [];
  var SEASONS = window.SEASONS || [];
  var STORY = window.STORY_CHAPTERS || [];
  var PROMISE_LAW = window.PROMISE_LAW || {};
  var REAL_MISSIONS = window.REAL_MISSIONS || [];

  /* ---------------- state ---------------- */
  function defaultProg() {
    return {
      xp: 0, gems: 100, hearts: MAX_HEARTS, lastHeartAt: Date.now(),
      streak: 0, lastDay: null,
      completed: {}, chests: {}, finalDone: false,
      mistakes: [], activities: {}, reviewsCleared: 0,
      weekKey: null, weeklyXp: 0, tier: 0, lastWeekRank: null,
      leagueTop3: false, leagueFirst: false,
      daily: null, dailyCount: 0, anthems: {},
      wilayas: {}, wilayaRegions: {}, encRead: {}, encFav: {},
      patrol: null, patrolClaims: {}, certDates: {},
      scoutName: "", joinedAt: null,
      pack: { checked: {}, custom: [] }, weekStats: null, seasons: {},
      story: { done: {}, rewarded: {}, finalRewarded: false },
      promiseLaw: {},
      leader: { isLeader: false, picks: {}, assignCustom: {},
        deadline: {}, custom: {}, done: {}, total: 0 }
    };
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && typeof s === "object") return s;
      }
    } catch (e) { /* fresh start */ }
    return { lang: "ar", sectionId: null, sound: true, langToggled: false, sections: {},
      tamim: { hidden: false, tipIndex: 0, voiceOn: true, autoRead: false,
        rate: "normal" } };
  }
  var state = loadState();
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    /* Scout accounts: debounced cloud sync when signed in (no-op guest). */
    if (window.TAMIM_AUTH) window.TAMIM_AUTH.onProgressSaved();
  }
  function lang() { return state.lang === "en" ? "en" : "ar"; }
  function t(key) { return (window.I18N[lang()] || {})[key] || key; }
  function L(obj) { return obj ? (obj[lang()] || obj.ar || "") : ""; }
  function section() {
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].id === state.sectionId) return SECTIONS[i];
    return null;
  }
  function prog() {
    if (!state.sectionId) return defaultProg();
    if (!state.sections[state.sectionId]) state.sections[state.sectionId] = defaultProg();
    var p = state.sections[state.sectionId];
    if (!p.anthems || typeof p.anthems !== "object") p.anthems = {};
    ["wilayas", "wilayaRegions", "encRead", "encFav", "seasons"].forEach(function (k) {
      if (!p[k] || typeof p[k] !== "object") p[k] = {};
    });
    ensureStory(p);
    ensurePromiseLaw(p);
    ensureLeader(p);
    ensureLeague(p);
    ensureClub(p);
    regenHearts(p);
    return p;
  }

  /* ---------------- seasons & occasions «المواسم والمناسبات» ----------------
     8 annual seasons (js/seasons-data.js). Progress is stored per
     season+year in p.seasons["<id>:<startYear>"] = {missions:{i:true},
     quiz:bool, rewarded:bool}; old saves simply gain an empty object.
     Winter camp wraps the year (Dec 15 -> Jan 15). */
  function seasonWindow(season, startYear) {
    var start = new Date(startYear, season.start[0] - 1, season.start[1]);
    var wraps = season.end[0] < season.start[0] ||
      (season.end[0] === season.start[0] && season.end[1] < season.start[1]);
    var end = new Date(startYear + (wraps ? 1 : 0), season.end[0] - 1, season.end[1], 23, 59, 59);
    return { start: start, end: end, year: startYear, key: season.id + ":" + startYear };
  }
  function seasonStatus(season, now) {
    now = now || new Date();
    var y = now.getFullYear();
    var candidates = [seasonWindow(season, y - 1), seasonWindow(season, y),
      seasonWindow(season, y + 1)];
    for (var i = 0; i < candidates.length; i++) {
      if (now >= candidates[i].start && now <= candidates[i].end)
        return { active: true, win: candidates[i],
          daysLeft: Math.ceil((candidates[i].end - now) / 86400000) };
    }
    var next = candidates.filter(function (w) { return w.start > now; })[0];
    return { active: false, win: next,
      daysUntil: Math.ceil((next.start - now) / 86400000) };
  }
  function activeSeason(now) {
    for (var i = 0; i < SEASONS.length; i++) {
      var st = seasonStatus(SEASONS[i], now);
      if (st.active) return { season: SEASONS[i], status: st };
    }
    return null;
  }
  function nextSeason(now) {
    var best = null;
    SEASONS.forEach(function (season) {
      var st = seasonStatus(season, now);
      if (!st.active && (!best || st.daysUntil < best.status.daysUntil))
        best = { season: season, status: st };
    });
    return best;
  }
  function seasonRecord(p, key) {
    if (!p.seasons || typeof p.seasons !== "object") p.seasons = {};
    if (!p.seasons[key] || typeof p.seasons[key] !== "object")
      p.seasons[key] = { missions: {}, quiz: false, rewarded: false };
    var rec = p.seasons[key];
    if (!rec.missions || typeof rec.missions !== "object") rec.missions = {};
    return rec;
  }
  function seasonProgress(rec) {
    var done = Object.keys(rec.missions).filter(function (k) {
      return !!rec.missions[k];
    }).length;
    return done + (rec.quiz ? 1 : 0);
  }
  /* Completing 5 missions + quiz grants the seasonal badge and
     +100 XP +20 gems, once per season-year. Returns true if granted. */
  function checkSeasonReward(p, season, key) {
    var rec = seasonRecord(p, key);
    if (rec.rewarded || seasonProgress(rec) < 6) return false;
    rec.rewarded = true;
    addXp(p, 100);
    p.gems += 20;
    touchStreak(p);
    return true;
  }
  function seasonDatesText(season) {
    function fmt(md) {
      return new Date(2026, md[0] - 1, md[1]).toLocaleDateString(
        lang() === "ar" ? "ar-DZ" : "en-GB", { day: "numeric", month: "long" });
    }
    return fmt(season.start) + " – " + fmt(season.end) +
      (season.approx ? " (" + t("seasonApprox") + ")" : "");
  }
  function seasonEntryCardHtml() {
    var cur = activeSeason();
    var nxt = nextSeason();
    var focus = cur || nxt;
    if (!focus) return "";
    var season = focus.season, st = focus.status;
    var sub = cur
      ? t("seasonActive") + " · " + t("seasonEndsIn").replace("{n}", st.daysLeft)
      : t("seasonNext") + " · " + t("seasonStartsIn").replace("{n}", st.daysUntil);
    return '<button class="anthems-banner season-banner" data-action="seasons-open" ' +
      'style="background:linear-gradient(135deg,' + season.color + ',' + season.color + 'cc)">' +
      '<span class="ico">' + season.icon + '</span><span class="txt">' +
      '<span class="t">' + esc(t("seasonsTitle")) + '</span>' +
      '<span class="s">' + esc(L(season.name)) + ' · ' + esc(sub) + '</span></span>' +
      '<span class="chev">' + (lang() === "ar" ? "‹" : "›") + '</span></button>';
  }
  function seasonActiveBannerHtml() {
    var cur = activeSeason();
    if (!cur) return "";
    var season = cur.season, p = prog();
    var rec = seasonRecord(p, cur.status.win.key);
    return '<button class="season-active-banner" data-action="seasons-open" ' +
      'style="background:linear-gradient(135deg,' + season.color + ',' + season.color + 'bb)">' +
      '<span class="ico">' + season.icon + '</span><span class="txt">' +
      '<span class="t">' + esc(t("seasonActive")) + ': ' + esc(L(season.name)) + '</span>' +
      '<span class="s">' + esc(t("seasonProgress")) + ' ' + seasonProgress(rec) + '/6 · ' +
      esc(t("seasonEndsIn").replace("{n}", cur.status.daysLeft)) + '</span></span>' +
      '<span class="chev">' + (lang() === "ar" ? "‹" : "›") + '</span></button>';
  }
  function renderSeasons() {
    var p = prog();
    var html = topbar() + '<div class="main">' +
      '<h2 class="center">🎉 ' + esc(t("seasonsTitle")) + '</h2>' +
      '<p class="muted center">' + esc(t("seasonsSub")) + '</p>';
    if (seasonMsg) html += '<div class="season-msg">' + esc(seasonMsg) + '</div>';
    SEASONS.forEach(function (season) {
      var st = seasonStatus(season);
      var rec = seasonRecord(p, st.win.key);
      var prog6 = seasonProgress(rec);
      html += '<div class="season-card' + (st.active ? " active" : " locked") +
        '" style="border-color:' + season.color + '">' +
        '<div class="season-head" style="background:linear-gradient(135deg,' +
        season.color + ',' + season.color + 'bb)">' +
        '<span class="ico">' + season.icon + '</span><span class="txt">' +
        '<span class="t">' + esc(L(season.name)) + '</span>' +
        '<span class="s">' + esc(seasonDatesText(season)) + '</span></span>' +
        '<span class="season-state">' + (st.active
          ? "🟢 " + esc(t("seasonEndsIn").replace("{n}", st.daysLeft))
          : "🔒 " + esc(t("seasonStartsIn").replace("{n}", st.daysUntil))) +
        '</span></div>' +
        '<p class="season-desc">' + esc(L(season.desc)) + '</p>' +
        '<div class="season-progress-row"><span>' + esc(t("seasonProgress")) +
        ' ' + prog6 + '/6</span><span class="unit-progress"><i style="width:' +
        Math.round(prog6 / 6 * 100) + '%;background:' + season.color +
        '"></i></span></div>';
      if (st.active) {
        html += '<h3>' + esc(t("seasonMissions")) + '</h3>' +
          '<p class="muted">' + esc(t("seasonMissionHint")) + '</p>';
        season.missions.forEach(function (m, mi) {
          var done = !!rec.missions[mi];
          html += '<button class="season-mission' + (done ? " done" : "") +
            '" data-action="season-mission" data-id="' + season.id +
            '" data-i="' + mi + '"><span class="box">' + (done ? "✅" : "⬜") +
            '</span><span>' + esc(L(m)) + '</span></button>';
        });
        html += '<div class="season-quiz-row"><span>🧠 <b>' +
          esc(t("seasonQuiz")) + '</b><br><small>' + esc(t("seasonQuizSub")) +
          '</small></span>' + (rec.quiz
            ? '<span class="season-quiz-done">' + esc(t("seasonQuizDone")) + '</span>'
            : '<button class="btn small" data-action="season-quiz" data-id="' +
              season.id + '">' + esc(t("seasonQuizStart")) + '</button>') +
          '</div>';
      } else {
        html += '<p class="muted">🔒 ' + esc(t("seasonLocked")) + ' · ' +
          esc(t("seasonStartsIn").replace("{n}", st.daysUntil)) + '</p>';
      }
      html += '</div>';
    });
    /* Badge archive: earned (any year) vs locked. */
    html += '<h3 class="center">🏅 ' + esc(t("seasonBadgesArchive")) + '</h3>' +
      '<div class="season-archive">';
    SEASONS.forEach(function (season) {
      var earnedYears = Object.keys(p.seasons).filter(function (k) {
        return k.indexOf(season.id + ":") === 0 && p.seasons[k].rewarded;
      }).map(function (k) { return k.split(":")[1]; });
      var earned = earnedYears.length > 0;
      html += '<div class="season-badge' + (earned ? " earned" : " locked") +
        '" style="border-color:' + season.color + '">' +
        '<div class="ico">' + (earned ? season.icon : "🔒") + '</div>' +
        '<div class="name">' + esc(L(season.badge)) + '</div>' +
        '<div class="years">' + (earned ? earnedYears.join(" · ") : "—") +
        '</div></div>';
    });
    html += '</div>' + creditFooterHtml() + '</div>' + bottomNav();
    return html;
  }
  function startSeasonQuiz(seasonId) {
    var season = null;
    SEASONS.forEach(function (x) { if (x.id === seasonId) season = x; });
    if (!season || !seasonStatus(season).active) return;
    var s = section();
    var pool = [];
    s.units.forEach(function (unit, u) {
      unit.questions.forEach(function (_, q) { pool.push({ u: u, q: q, retry: false }); });
    });
    lesson = { kind: "season", seasonId: seasonId,
      seasonKey: seasonStatus(season).win.key,
      queue: shuffle(pool).slice(0, 5), idx: 0, selected: -1, checked: false,
      correctFirst: 0, total: 5, answered: 0 };
    view = "lesson"; sound("click"); render();
  }

  /* ---------------- interactive history story «رحلة الكشاف عبر الزمن» ----------------
     6 sequential chapters (js/story-data.js): Tamim narrates 5 scene
     cards, 2 decision points (both choices acceptable, no punishment),
     then a 3-question quiz passed with 2+ correct and no hearts lost.
     First completion: chapter medallion +50 XP +10 gems; finishing all
     6 grants the title «حارس الذاكرة الكشفية» +200 XP once. Progress
     lives in the section progress (p.story) so scout-account sync
     carries it; old saves simply gain the default shape. */
  function ensureStory(p) {
    if (!p.story || typeof p.story !== "object")
      p.story = { done: {}, rewarded: {}, finalRewarded: false };
    if (!p.story.done || typeof p.story.done !== "object") p.story.done = {};
    if (!p.story.rewarded || typeof p.story.rewarded !== "object")
      p.story.rewarded = {};
    if (typeof p.story.finalRewarded !== "boolean")
      p.story.finalRewarded = false;
    return p.story;
  }
  function storyChapterById(id) {
    for (var i = 0; i < STORY.length; i++) if (STORY[i].id === id) return STORY[i];
    return null;
  }
  function storyChapterIndex(id) {
    for (var i = 0; i < STORY.length; i++) if (STORY[i].id === id) return i;
    return -1;
  }
  function storyDoneCount(p) {
    var st = ensureStory(p);
    return STORY.filter(function (ch) { return !!st.done[ch.id]; }).length;
  }
  function storyUnlocked(p, idx) {
    if (idx <= 0) return true;
    var st = ensureStory(p);
    return !!st.done[STORY[idx - 1].id] || !!st.done[STORY[idx].id];
  }
  function storyEntryCardHtml() {
    if (!STORY.length) return "";
    var p = prog(), done = storyDoneCount(p);
    var sub = done >= STORY.length
      ? "🏅 " + t("storyFinalTitle") + " · " + done + "/" + STORY.length
      : t("storyBannerSub") + " · " + done + "/" + STORY.length;
    return '<button class="anthems-banner story-banner" data-action="story-open">' +
      '<span class="ico">🕰️</span><span class="txt"><b>' +
      esc(t("storyTitle")) + '</b><small>' + esc(sub) + '</small></span>' +
      '<span class="go">›</span></button>';
  }
  function renderStory() {
    var p = prog(), st = ensureStory(p), done = storyDoneCount(p);
    var html = topbar() + '<div class="main">' +
      '<h2 class="center">🕰️ ' + esc(t("storyTitle")) + '</h2>' +
      '<p class="muted center">' + esc(t("storySub")) + '</p>' +
      '<div class="season-progress-row story-progress-row"><span>' +
      esc(t("storyProgress")) + ' ' + done + '/' + STORY.length +
      '</span><span class="unit-progress"><i style="width:' +
      Math.round(done / STORY.length * 100) +
      '%;background:#7c3aed"></i></span></div>';
    if (done >= STORY.length)
      html += '<div class="story-final-banner">🏅 <b>' +
        esc(t("storyFinalTitle")) + '</b><br><small>' +
        esc(t("storyFinalSub")) + '</small></div>';
    html += '<div class="story-timeline">';
    STORY.forEach(function (ch, i) {
      var unlocked = storyUnlocked(p, i), isDone = !!st.done[ch.id];
      html += '<div class="story-chapter' + (isDone ? " done" : "") +
        (unlocked ? "" : " locked") + '" style="border-color:' + ch.color + '">' +
        '<div class="story-chapter-head" style="background:linear-gradient(135deg,' +
        ch.color + ',' + ch.color + 'bb)">' +
        '<span class="ico">' + (unlocked ? ch.icon : "🔒") + '</span>' +
        '<span class="txt"><span class="t">' + esc(t("storyChapter")) + ' ' +
        (i + 1) + ' · ' + esc(L(ch.title)) + '</span>' +
        '<span class="s">' + esc(L(ch.year)) + '</span></span>' +
        '<span class="story-medallion-chip" title="' +
        esc(t("storyMedallion")) + '">' +
        (isDone ? ch.medallion.icon : "🔒") + '</span></div>' +
        '<p class="story-desc">' + esc(L(ch.desc)) + '</p>' +
        '<p class="story-medallion-line">' + ch.medallion.icon + ' ' +
        esc(t("storyMedallion")) + ': <b>' + esc(L(ch.medallion.name)) +
        '</b>' + (isDone ? ' ✓' : '') + '</p>';
      if (unlocked)
        html += '<button class="btn small story-start-btn" data-action="story-start" ' +
          'data-id="' + ch.id + '" style="background:' + ch.color + '">' +
          (isDone ? "🔁 " + esc(t("storyReplay"))
                  : "▶️ " + esc(t("storyStart"))) + '</button>' +
          (isDone ? '<p class="muted center story-done-note">' +
            esc(t("storyDone")) + '</p>' : '');
      else
        html += '<p class="muted">🔒 ' + esc(t("storyLocked")) + '</p>';
      html += '</div>';
    });
    html += '</div>' + creditFooterHtml() + '</div>' + bottomNav();
    return html;
  }
  /* Step list for a chapter: scenes with the 2 decisions interleaved,
     then the quiz intro. */
  function storySteps(ch) {
    var steps = [];
    ch.scenes.forEach(function (scene, i) {
      steps.push({ type: "scene", i: i });
      if (i === 1 && ch.decisions[0]) steps.push({ type: "decision", i: 0 });
      if (i === ch.scenes.length - 2 && ch.decisions[1])
        steps.push({ type: "decision", i: 1 });
    });
    steps.push({ type: "quiz-intro", i: 0 });
    return steps;
  }
  function startStoryChapter(id) {
    var ch = storyChapterById(id);
    if (!ch) return;
    var p = prog();
    if (!storyUnlocked(p, storyChapterIndex(id))) {
      sound("wrong");
      toastModal("🔒 " + t("storyTitle"), t("storyLocked"));
      return;
    }
    stopAnthemAudio(); stopTools();
    storySession = { chapterId: id, step: 0, phase: "story",
      decisionChoice: -1, quizIdx: 0, selected: -1, checked: false,
      correct: 0, result: null };
    view = "story-play"; sound("click"); render();
    speakStoryCurrent();
  }
  /* Tamim narrates the current scene / decision prompt aloud, through
     the existing voice (respects voice on/off, sound and rate). */
  function speakStoryCurrent() {
    if (!storySession || storySession.phase !== "story") return;
    var ch = storyChapterById(storySession.chapterId);
    if (!ch) return;
    var step = storySteps(ch)[storySession.step];
    if (!step) return;
    if (step.type === "scene")
      speakText(L(ch.scenes[step.i].text), { bubble: false, quiet: true });
    else if (step.type === "decision" && storySession.decisionChoice < 0)
      speakText(L(ch.decisions[step.i].prompt), { bubble: false, quiet: true });
  }
  function storyProgressPct(ch) {
    var total = storySteps(ch).length + ch.quiz.length;
    var at = storySession.phase === "result" ? total
      : storySession.phase === "quiz"
        ? storySteps(ch).length + storySession.quizIdx
        : storySession.step;
    return Math.round(at / total * 100);
  }
  function renderStoryPlay() {
    var ch = storyChapterById(storySession.chapterId);
    var idx = storyChapterIndex(ch.id);
    var html = '<div class="lesson-top">' +
      '<button class="close-x" data-action="story-close" aria-label="close">✕</button>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' +
      storyProgressPct(ch) + '%;background:' + ch.color + '"></div></div>' +
      '<span class="stat">🕰️ ' + (idx + 1) + '/' + STORY.length + '</span></div>' +
      '<div class="main"><p class="muted" style="font-weight:700">' +
      ch.icon + ' ' + esc(t("storyChapter")) + ' ' + (idx + 1) + ': ' +
      esc(L(ch.title)) + ' · ' + esc(L(ch.year)) + '</p>';
    if (storySession.phase === "quiz") html += renderStoryQuiz(ch);
    else if (storySession.phase === "result") html += renderStoryResult(ch, idx);
    else {
      var step = storySteps(ch)[storySession.step];
      if (step.type === "scene") {
        var scene = ch.scenes[step.i];
        html += '<div class="story-scene" style="background:linear-gradient(150deg,' +
          ch.color + ',' + ch.color + '99)">' +
          '<div class="story-scene-ico">' + scene.icon + '</div>' +
          '<div class="story-scene-title">' + esc(L(scene.title)) + '</div>' +
          '<div class="story-scene-count">' +
          esc(t("storySceneOf").replace("{a}", step.i + 1)
            .replace("{b}", ch.scenes.length)) + '</div></div>' +
          '<div class="story-dialogue"><div class="story-tamim">' +
          tamimCharHtml() + '</div><div class="story-bubble">' +
          '<div class="story-bubble-name">⚜️ ' + esc(t("storyTamimSays")) +
          '</div><p>' + esc(L(scene.text)) + '</p></div></div>' +
          '<div class="voice-toolbar">' +
          '<button class="voice-btn" data-action="story-read">🔊 ' +
          esc(t("storyReadScene")) + '</button>' +
          '<button class="voice-btn voice-stop-btn" data-action="voice-stop" ' +
          'aria-label="' + esc(t("stopSpeaking")) + '" title="' +
          esc(t("stopSpeaking")) + '">⏹</button></div>' +
          (voiceMsg ? '<div class="voice-msg">' + esc(voiceMsg) + '</div>' : '') +
          '<div style="margin-top:16px"><button class="btn" data-action="story-continue" ' +
          'style="background:' + ch.color + '">' + esc(t("continueBtn")) +
          '</button></div>';
      } else if (step.type === "decision") {
        var dec = ch.decisions[step.i];
        html += '<div class="story-decision"><h3>🤔 ' +
          esc(t("storyDecision")) + '</h3><p class="story-decision-prompt">' +
          esc(L(dec.prompt)) + '</p><p class="muted">' +
          esc(t("storyDecisionHint")) + '</p><div class="options">';
        dec.choices.forEach(function (choice, ci) {
          var chosen = storySession.decisionChoice === ci;
          html += '<button class="option' + (chosen ? " correct" : "") +
            '" data-action="story-choice" data-i="' + ci +
            '" data-letter="' + optionLetter(ci) + '"' +
            (storySession.decisionChoice >= 0 ? " disabled" : "") + '>' +
            esc(L(choice.label)) + '</button>';
        });
        html += '</div>';
        if (storySession.decisionChoice >= 0)
          html += '<div class="feedback good story-feedback">' +
            '<div class="headline">⚜️ ' + esc(t("tamimName")) + '</div>' +
            '<p>' + esc(L(dec.choices[storySession.decisionChoice].feedback)) +
            '</p><button class="btn" data-action="story-continue" ' +
            'style="background:' + ch.color + '">' + esc(t("continueBtn")) +
            '</button></div>';
        html += '</div>';
      } else { /* quiz intro */
        html += '<div class="story-quiz-intro"><div class="story-scene-ico">🧠</div>' +
          '<h3>' + esc(t("storyQuizTitle")) + '</h3><p>' +
          esc(t("storyQuizSub")) + '</p><p>' + ch.medallion.icon + ' ' +
          esc(t("storyMedallion")) + ': <b>' + esc(L(ch.medallion.name)) +
          '</b> · ' + esc(t("storyReward")) + ': +50 ⭐ +10 💎</p>' +
          '<button class="btn" data-action="story-quiz-start" ' +
          'style="background:' + ch.color + '">' + esc(t("storyQuizStart")) +
          '</button></div>';
      }
    }
    return html + '</div>';
  }
  function renderStoryQuiz(ch) {
    var q = ch.quiz[storySession.quizIdx];
    var html = '<p class="muted" style="font-weight:700">🧠 ' +
      esc(t("storyQuizTitle")) + ' — ' +
      esc(t("questionOf").replace("{a}", storySession.quizIdx + 1)
        .replace("{b}", ch.quiz.length)) + '</p>' +
      '<div style="display:flex;gap:10px;align-items:flex-start">' +
      mascot(64) + '<div class="question" style="flex:1">' +
      esc(L(q.q)) + '</div></div>' + voiceToolbar("story") +
      '<div class="options">';
    q.options[lang()].forEach(function (opt, i) {
      var cls = "option";
      if (storySession.checked && i === q.correct) cls += " correct";
      else if (storySession.checked && i === storySession.selected)
        cls += " wrong";
      else if (i === storySession.selected) cls += " selected";
      html += '<button class="' + cls + '" data-action="story-option" data-i="' +
        i + '" data-letter="' + optionLetter(i) + '"' +
        (storySession.checked ? " disabled" : "") + '>' + esc(opt) + '</button>';
    });
    html += '</div>';
    if (!storySession.checked) {
      html += '<div style="margin-top:20px"><button class="btn" ' +
        'data-action="story-check"' +
        (storySession.selected < 0 ? " disabled" : "") + '>' +
        esc(t("check")) + '</button></div>';
    } else {
      var wasCorrect = storySession.selected === q.correct;
      html += '<div class="feedback ' + (wasCorrect ? "good" : "bad") + '">' +
        '<div class="headline">' +
        (wasCorrect ? "✅ " + esc(t("correct")) : "❌ " + esc(t("wrong"))) +
        '</div>';
      if (!wasCorrect) {
        html += '<div class="correct-answer">' + esc(t("correctAnswerIs")) +
          ' ' + esc(q.options[lang()][q.correct]) + '</div>' +
          whyCard(L(q.why));
      }
      html += '<button class="btn" data-action="story-quiz-continue">' +
        esc(t("continueBtn")) + '</button></div>';
    }
    return html;
  }
  /* Quiz finished: pass with 2+ of 3, no hearts lost. First completion
     grants the medallion +50 XP +10 gems; completing all 6 chapters
     grants the Guardian title +200 XP, each exactly once. */
  function finishStoryQuiz() {
    var ch = storyChapterById(storySession.chapterId);
    var p = prog(), st = ensureStory(p);
    var pass = storySession.correct >= 2;
    var result = { pass: pass, score: storySession.correct,
      xp: 0, gems: 0, finalXp: 0, first: false };
    if (pass) {
      result.first = !st.done[ch.id];
      st.done[ch.id] = true;
      if (!st.rewarded[ch.id]) {
        st.rewarded[ch.id] = true;
        result.xp = 50; result.gems = 10;
        addXp(p, 50);
        p.gems += 10;
      }
      if (storyDoneCount(p) >= STORY.length && !st.finalRewarded) {
        st.finalRewarded = true;
        result.finalXp = 200;
        addXp(p, 200);
      }
      touchStreak(p);
      save();
      sound(result.finalXp ? "complete" : "chest");
      tamimReact("badge", "happy");
    } else {
      sound("pop");
      tamimSay({ kind: "text", text: t("storyFail") }, "wave", 7000,
        { speak: false });
    }
    storySession.result = result;
    storySession.phase = "result";
    render();
  }
  function renderStoryResult(ch, idx) {
    var p = prog(), r = storySession.result;
    var allDone = storyDoneCount(p) >= STORY.length;
    var html = '<div class="story-result center">';
    if (r.pass) {
      html += '<div class="story-result-medallion">' + ch.medallion.icon +
        '</div><h2>' + esc(t("storyPass")) + '</h2>' +
        '<p>' + esc(t("storyMedallion")) + ': <b>' +
        esc(L(ch.medallion.name)) + '</b></p>' +
        '<p class="muted">' + esc(t("storyScore")) + ': ' + r.score + '/' +
        ch.quiz.length + ' · ' + esc(t("storyProgress")) + ' ' +
        storyDoneCount(p) + '/' + STORY.length + '</p>';
      if (r.xp || r.gems)
        html += '<div class="stat-grid story-reward-grid">' +
          '<div class="stat-box"><div class="v">⭐ +' + r.xp +
          '</div><div class="l">' + esc(t("storyReward")) + '</div></div>' +
          '<div class="stat-box"><div class="v">💎 +' + r.gems +
          '</div><div class="l">' + esc(t("gems")) + '</div></div></div>';
      else
        html += '<p class="muted">' + esc(t("storyAlreadyRewarded")) + '</p>';
      if (allDone && idx === STORY.length - 1)
        html += '<div class="story-final-banner">🎉🏅<h3>' +
          esc(t("storyFinalTitle")) + '</h3><p>' +
          esc(t("storyFinalSub")) + '</p>' +
          (r.finalXp ? '<p><b>' + esc(t("storyFinalReward")) +
            ': +200 ⭐</b></p>' : '') + '</div>';
    } else {
      html += '<div class="story-result-medallion">💪</div><h2>' +
        esc(t("storyFail")) + '</h2><p class="muted">' +
        esc(t("storyScore")) + ': ' + r.score + '/' + ch.quiz.length +
        '</p><button class="btn" data-action="story-quiz-retry" ' +
        'style="background:' + ch.color + '">🔁 ' +
        esc(t("storyRetryQuiz")) + '</button>';
    }
    html += '<div class="row-btns story-result-btns">';
    if (r.pass && idx + 1 < STORY.length)
      html += '<button class="btn" data-action="story-start" data-id="' +
        STORY[idx + 1].id + '">🕰️ ' + esc(t("storyNextChapter")) + ': ' +
        esc(L(STORY[idx + 1].title)) + '</button>';
    html += '<button class="btn secondary" data-action="story-close">🗺️ ' +
      esc(t("storyBackTimeline")) + '</button></div></div>';
    return html;
  }

  /* ---------------- promise & law «الوعد والقانون» ----------------
     Cubs + Scouts tabs (js/promise-data.js), default tab by section.
     Each tab: promise + motto + law items with icon, explanation and a
     daily example (ar/en), Tamim read-aloud, memorize mode (words
     hidden, tap to reveal), a 5-question quiz passed with 4+, and the
     «أؤدي الوعد» ceremony storing the date. Passing the quiz AND
     taking the ceremony earns the «حافظ الوعد والقانون» badge +50 XP
     once per tab. State in p.promiseLaw so account sync carries it;
     old saves simply gain the default shape. */
  function ensurePromiseLaw(p) {
    if (!p.promiseLaw || typeof p.promiseLaw !== "object") p.promiseLaw = {};
    ["cubs", "scouts"].forEach(function (tab) {
      if (!p.promiseLaw[tab] || typeof p.promiseLaw[tab] !== "object")
        p.promiseLaw[tab] = { quizBest: 0, quizPassed: false,
          ceremonyDate: null, rewarded: false };
      var r = p.promiseLaw[tab];
      if (typeof r.quizBest !== "number") r.quizBest = 0;
      if (typeof r.quizPassed !== "boolean") r.quizPassed = false;
      if (typeof r.rewarded !== "boolean") r.rewarded = false;
    });
    return p.promiseLaw;
  }
  function promiseDefaultTab() {
    return state.sectionId === "cubs" ? "cubs" : "scouts";
  }
  function promiseUiState() {
    if (!promiseUi) promiseUi = { tab: promiseDefaultTab(), memorize: false,
      revealed: {}, phase: "learn", quizIdx: 0, selected: -1,
      checked: false, correct: 0, result: null, badgeJustEarned: false };
    if (!PROMISE_LAW[promiseUi.tab]) promiseUi.tab = promiseDefaultTab();
    return promiseUi;
  }
  function promiseEntryCardHtml() {
    if (!PROMISE_LAW.cubs || !PROMISE_LAW.scouts) return "";
    var p = prog(), pl = ensurePromiseLaw(p);
    var badges = (pl.cubs.rewarded ? 1 : 0) + (pl.scouts.rewarded ? 1 : 0);
    return '<button class="anthems-banner promise-banner" data-action="promise-open">' +
      '<span class="ico">✋</span><span class="txt"><b>' +
      esc(t("promiseTitle")) + '</b><small>' + esc(t("promiseBannerSub")) +
      ' · 🏅 ' + badges + '/2</small></span><span class="go">›</span></button>';
  }
  function promiseWordsHtml(text, prefix) {
    var ui = promiseUiState();
    return String(text).split(/\s+/).map(function (word, i) {
      var key = prefix + ":" + i;
      if (ui.memorize && !ui.revealed[key])
        return '<button class="promise-word hidden" data-action="promise-word" ' +
          'data-k="' + key + '" aria-label="word">' +
          esc(word.replace(/[^\s]/g, "•")) + '</button>';
      return '<span class="promise-word">' + esc(word) + '</span>';
    }).join(" ");
  }
  function checkPromiseReward(p, tab) {
    var rec = ensurePromiseLaw(p)[tab];
    if (rec.quizPassed && rec.ceremonyDate && !rec.rewarded) {
      rec.rewarded = true;
      addXp(p, 50);
      touchStreak(p);
      return true;
    }
    return false;
  }
  function renderPromise() {
    var ui = promiseUiState();
    var data = PROMISE_LAW[ui.tab];
    var p = prog(), rec = ensurePromiseLaw(p)[ui.tab];
    var html = topbar() + '<div class="main">' +
      '<h2 class="center">✋ ' + esc(t("promiseTitle")) + '</h2>' +
      '<p class="muted center">' + esc(t("promiseSub")) + '</p>' +
      '<div class="promise-tabs">';
    ["cubs", "scouts"].forEach(function (tab) {
      var d = PROMISE_LAW[tab], r = ensurePromiseLaw(p)[tab];
      html += '<button class="promise-tab' + (ui.tab === tab ? " active" : "") +
        '" data-action="promise-tab" data-id="' + tab + '">' + d.icon + ' ' +
        esc(L(d.tab)) + (r.rewarded ? ' 🏅' : '') + '</button>';
    });
    html += '</div>';
    if (ui.phase === "quiz") html += renderPromiseQuiz(data);
    else if (ui.phase === "ceremony" || ui.phase === "ceremony-done")
      html += renderPromiseCeremony(data, rec);
    else {
      html += '<div class="promise-card" style="border-color:' + data.color + '">' +
        '<div class="promise-card-head" style="background:linear-gradient(135deg,' +
        data.color + ',' + data.color + 'bb)"><span class="ico">' + data.icon +
        '</span><span class="txt"><span class="t">' + esc(L(data.promiseTitle)) +
        '</span><span class="s">' + esc(t("promiseMotto")) + ': «' +
        esc(L(data.motto)) + '»</span></span></div>' +
        '<p class="promise-text">' + promiseWordsHtml(L(data.promise), "promise") +
        '</p><div class="voice-toolbar">' +
        '<button class="voice-btn" data-action="promise-read" data-what="promise">🔊 ' +
        esc(t("promiseRead")) + '</button>' +
        '<button class="voice-btn voice-stop-btn" data-action="voice-stop" ' +
        'aria-label="' + esc(t("stopSpeaking")) + '" title="' +
        esc(t("stopSpeaking")) + '">⏹</button></div>' +
        (voiceMsg ? '<div class="voice-msg">' + esc(voiceMsg) + '</div>' : '') +
        '</div>';
      html += '<div class="promise-tools">' +
        '<button class="btn small' + (ui.memorize ? "" : " secondary") +
        '" data-action="promise-memorize">🧠 ' + esc(t("promiseMemorize")) +
        (ui.memorize ? ' ✓' : '') + '</button>';
      if (ui.memorize)
        html += '<button class="btn small secondary" data-action="promise-show-all">' +
          esc(t("promiseShowAll")) + '</button>' +
          '<button class="btn small secondary" data-action="promise-hide-all">' +
          esc(t("promiseHideAll")) + '</button>';
      html += '</div>';
      if (ui.memorize)
        html += '<p class="muted center">' + esc(t("promiseMemorizeHint")) + '</p>';
      html += '<h3 class="promise-law-title">📜 ' + esc(L(data.lawTitle)) +
        ' (' + data.law.length + ')</h3>' +
        '<div class="voice-toolbar"><button class="voice-btn" ' +
        'data-action="promise-read" data-what="law">🔊 ' +
        esc(t("promiseReadLaw")) + '</button></div>' +
        '<div class="promise-law-list">';
      data.law.forEach(function (item, i) {
        html += '<div class="promise-law-item"><div class="promise-law-head">' +
          '<span class="promise-law-num" style="background:' + data.color + '">' +
          (i + 1) + '</span><span class="promise-law-ico">' + item.icon +
          '</span><span class="promise-law-text">' +
          promiseWordsHtml(L(item.text), "law" + i) + '</span>' +
          '<button class="voice-btn promise-item-read" data-action="promise-read" ' +
          'data-what="item" data-i="' + i + '" aria-label="' +
          esc(t("promiseRead")) + '">🔊</button></div>';
        if (!ui.memorize)
          html += '<p class="promise-explain">' + esc(L(item.explain)) + '</p>' +
            '<p class="promise-example">' + esc(L(item.example)) + '</p>';
        html += '</div>';
      });
      html += '</div>';
      /* badge checklist + quiz + ceremony */
      html += '<div class="promise-badge-card">' +
        '<div class="promise-badge-ico">' + (rec.rewarded ? "🏅" : "🔒") + '</div>' +
        '<b>' + esc(L(data.badge)) + '</b>' +
        '<p class="muted">' + esc(t("promiseBadgeHint")) + '</p>' +
        '<p>' + (rec.quizPassed ? "✅" : "⬜") + ' ' +
        esc(t("promiseQuizTitle")) +
        (rec.quizBest ? ' · ' + esc(t("promiseBest")) + ': ' + rec.quizBest +
          '/' + data.quiz.length : '') + '<br>' +
        (rec.ceremonyDate ? "✅" : "⬜") + ' ' + esc(t("promiseCeremonyBtn")) +
        (rec.ceremonyDate ? ' · ' + esc(t("promiseCeremonyDate")) + ': ' +
          esc(rec.ceremonyDate) : '') + '</p>' +
        (rec.rewarded ? '<p><b>' + esc(t("promiseBadgeEarned")) + '</b></p>' : '') +
        '<div class="row-btns promise-action-btns">' +
        '<button class="btn" data-action="promise-quiz-start" style="background:' +
        data.color + '">🧠 ' + esc(t("promiseQuizStart")) + '</button>' +
        '<button class="btn secondary" data-action="promise-ceremony">✋ ' +
        esc(t("promiseCeremonyBtn")) + '</button></div></div>';
    }
    html += creditFooterHtml() + '</div>' + bottomNav();
    return html;
  }
  function renderPromiseQuiz(data) {
    var ui = promiseUiState();
    if (ui.phase === "quiz" && ui.result) return renderPromiseQuizResult(data);
    var q = data.quiz[ui.quizIdx];
    var html = '<p class="muted" style="font-weight:700">🧠 ' +
      esc(t("promiseQuizTitle")) + ' — ' +
      esc(t("questionOf").replace("{a}", ui.quizIdx + 1)
        .replace("{b}", data.quiz.length)) + '</p>' +
      '<div style="display:flex;gap:10px;align-items:flex-start">' +
      mascot(64) + '<div class="question" style="flex:1">' +
      esc(L(q.q)) + '</div></div><div class="options">';
    q.options[lang()].forEach(function (opt, i) {
      var cls = "option";
      if (ui.checked && i === q.correct) cls += " correct";
      else if (ui.checked && i === ui.selected) cls += " wrong";
      else if (i === ui.selected) cls += " selected";
      html += '<button class="' + cls + '" data-action="promise-option" data-i="' +
        i + '" data-letter="' + optionLetter(i) + '"' +
        (ui.checked ? " disabled" : "") + '>' + esc(opt) + '</button>';
    });
    html += '</div>';
    if (!ui.checked) {
      html += '<div style="margin-top:20px"><button class="btn" ' +
        'data-action="promise-check"' + (ui.selected < 0 ? " disabled" : "") +
        '>' + esc(t("check")) + '</button></div>';
    } else {
      var wasCorrect = ui.selected === q.correct;
      html += '<div class="feedback ' + (wasCorrect ? "good" : "bad") + '">' +
        '<div class="headline">' +
        (wasCorrect ? "✅ " + esc(t("correct")) : "❌ " + esc(t("wrong"))) +
        '</div>';
      if (!wasCorrect)
        html += '<div class="correct-answer">' + esc(t("correctAnswerIs")) +
          ' ' + esc(q.options[lang()][q.correct]) + '</div>' + whyCard(L(q.why));
      html += '<button class="btn" data-action="promise-quiz-continue">' +
        esc(t("continueBtn")) + '</button></div>';
    }
    return html;
  }
  function finishPromiseQuiz() {
    var ui = promiseUiState(), data = PROMISE_LAW[ui.tab];
    var p = prog(), rec = ensurePromiseLaw(p)[ui.tab];
    var pass = ui.correct >= 4;
    if (ui.correct > rec.quizBest) rec.quizBest = ui.correct;
    var badge = false;
    if (pass) {
      rec.quizPassed = true;
      badge = checkPromiseReward(p, ui.tab);
      touchStreak(p);
      sound(badge ? "complete" : "chest");
      tamimReact("badge", "happy");
    } else sound("pop");
    save();
    ui.result = { pass: pass, score: ui.correct, badge: badge };
    render();
  }
  function renderPromiseQuizResult(data) {
    var ui = promiseUiState(), r = ui.result;
    var html = '<div class="story-result center">' +
      '<div class="story-result-medallion">' + (r.pass ? "🏅" : "💪") + '</div>' +
      '<h2>' + esc(r.pass ? t("promisePass") : t("promiseFail")) + '</h2>' +
      '<p class="muted">' + esc(t("promiseScore")) + ': ' + r.score + '/' +
      data.quiz.length + '</p>';
    if (r.badge) html += '<p><b>' + esc(t("promiseBadgeEarned")) + '</b></p>';
    else if (r.pass) html += '<p class="muted">' + esc(t("promiseBadgeHint")) + '</p>';
    html += '<div class="row-btns story-result-btns">';
    if (!r.pass)
      html += '<button class="btn" data-action="promise-quiz-start" style="background:' +
        data.color + '">🔁 ' + esc(t("storyRetryQuiz")) + '</button>';
    html += '<button class="btn secondary" data-action="promise-back">✋ ' +
      esc(t("promiseBack")) + '</button></div></div>';
    return html;
  }
  function renderPromiseCeremony(data, rec) {
    var ui = promiseUiState();
    var done = ui.phase === "ceremony-done";
    var confetti = "";
    if (done) {
      var pieces = ["🎉", "✨", "⚜️", "🎊", "⭐", "💚", "🤍", "❤️"];
      confetti = '<div class="promise-confetti" aria-hidden="true">' +
        pieces.concat(pieces).map(function (c, i) {
          return '<span style="inset-inline-start:' + (4 + i * 6) +
            '%;animation-delay:' + (i * 0.12) + 's">' + c + '</span>';
        }).join("") + '</div>';
    }
    var html = '<div class="promise-ceremony center">' + confetti +
      '<div class="promise-salute">' + tamimCharHtml() +
      '<span class="promise-salute-hand">✋</span></div>' +
      '<h2>' + esc(done ? t("promiseCeremonyDone") : t("promiseCeremonyTitle")) +
      '</h2>';
    if (!done)
      html += '<p class="muted">' + esc(t("promiseCeremonyHint")) + '</p>';
    html += '<div class="promise-card" style="border-color:' + data.color + '">' +
      '<p class="promise-text big">«' + esc(L(data.promise)) + '»</p>' +
      '<p class="promise-motto-line">' + data.icon + ' ' +
      esc(t("promiseMotto")) + ': <b>«' + esc(L(data.motto)) + '»</b></p></div>' +
      '<div class="voice-toolbar">' +
      '<button class="voice-btn" data-action="promise-read" data-what="promise">🔊 ' +
      esc(t("promiseRead")) + '</button></div>';
    if (done) {
      if (rec.ceremonyDate)
        html += '<p class="muted">' + esc(t("promiseCeremonyDate")) + ': ' +
          esc(rec.ceremonyDate) + '</p>';
      if (ui.badgeJustEarned)
        html += '<p><b>' + esc(t("promiseBadgeEarned")) + '</b></p>';
      else if (!rec.rewarded)
        html += '<p class="muted">' + esc(t("promiseBadgeHint")) + '</p>';
      html += '<button class="btn" data-action="promise-back">✋ ' +
        esc(t("promiseBack")) + '</button>';
    } else {
      html += '<button class="btn promise-ceremony-confirm" ' +
        'data-action="promise-ceremony-confirm" style="background:' + data.color +
        '">✋ ' + esc(t("promiseCeremonyBtn")) + '</button>' +
        '<div style="margin-top:12px"><button class="btn secondary" ' +
        'data-action="promise-back">' + esc(t("back")) + '</button></div>';
    }
    return html + '</div>';
  }

  /* ---------------- leader mode + real-world missions -------------
     «وضع القائد» + «مهام العالم الحقيقي» (js/leader-data.js, 12
     missions ar/en). The existing patrol code IS the troop code.
     Leader board: troop summary + (signed in + online) the real
     registered scouts sharing that code from Firestore users —
     guests/offline get a clear note, simulated rivals are never
     presented as members. The leader picks up to 3 weekly missions
     from the catalog or writes a custom one, then copies/shares an
     assignment text (troop code + missions + deadline) to send to
     the scouts — there is no remote leader approval and no photos.
     Scout view: 3 catalog missions rotating by week + a custom
     mission entered from the leader, self-confirmed with an
     optional note, +30 XP +5 gems per mission once a week, streak
     credit, badge tiers at 5/15/30. State in p.leader so account
     sync carries it; old saves gain the default shape. */
  var LEADER_BADGE_TIERS = [5, 15, 30];
  function ensureLeader(p) {
    if (!p.leader || typeof p.leader !== "object")
      p.leader = { isLeader: false, picks: {}, assignCustom: {},
        deadline: {}, custom: {}, done: {}, total: 0 };
    var ld = p.leader;
    ["picks", "assignCustom", "deadline", "custom", "done"].forEach(function (k) {
      if (!ld[k] || typeof ld[k] !== "object") ld[k] = {};
    });
    if (typeof ld.isLeader !== "boolean") ld.isLeader = false;
    if (typeof ld.total !== "number" || ld.total < 0) ld.total = 0;
    return ld;
  }
  function leaderWeekKey() { return window.LEAGUE.weekKeyFor(new Date()); }
  function realMissionById(id) {
    for (var i = 0; i < REAL_MISSIONS.length; i++)
      if (REAL_MISSIONS[i].id === id) return REAL_MISSIONS[i];
    return null;
  }
  /* 3 catalog missions rotating by week (seeded, same for everyone). */
  function weeklyRealMissions(weekKey) {
    var pool = REAL_MISSIONS.slice();
    var rand = window.LEAGUE.seededRandom(
      window.LEAGUE.hashSeed("real-missions|" + weekKey));
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    return pool.slice(0, 3);
  }
  function leaderBadgeTier(total) {
    var tier = 0;
    LEADER_BADGE_TIERS.forEach(function (n, i) { if (total >= n) tier = i + 1; });
    return tier;
  }
  function leaderEntryCardHtml() {
    if (!REAL_MISSIONS.length) return "";
    var p = prog(), ld = ensureLeader(p);
    var tier = leaderBadgeTier(ld.total);
    return '<button class="anthems-banner leader-banner" data-action="leader-open">' +
      '<span class="ico">🌍</span><span class="txt"><b>' +
      esc(t("leaderMissionsTitle")) + ' · ' + esc(t("leaderTitle")) + '</b><small>' +
      esc(t("leaderBannerSub")) + ' · 🌟 ' + ld.total +
      (tier ? ' · 🏅 ' + esc(tierName(tier)) : '') +
      '</small></span><span class="go">›</span></button>';
  }
  function leaderUiState() {
    if (!leaderUi) leaderUi = { tab: "scout", msg: null };
    return leaderUi;
  }
  function leaderDoneRec(p, weekKey, missionKey) {
    var ld = ensureLeader(p);
    return (ld.done[weekKey] || {})[missionKey] || null;
  }
  function leaderMissionCardHtml(p, weekKey, key, icon, title, desc) {
    var rec = leaderDoneRec(p, weekKey, key);
    var html = '<div class="card leader-mission' + (rec ? " done" : "") + '">' +
      '<div class="leader-mission-head"><span class="ico">' + icon + '</span>' +
      '<span class="txt"><b>' + esc(title) + '</b>' +
      (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span>' +
      (rec ? '<span class="leader-done-chip">' + esc(t("leaderDone")) + '</span>' : '') +
      '</div>';
    if (rec) {
      if (rec.note) html += '<p class="muted">📝 ' + esc(rec.note) + '</p>';
    } else {
      html += '<input class="search-input" id="leader-note-' + esc(key) +
        '" type="text" maxlength="120" placeholder="' + esc(t("leaderNotePh")) + '">' +
        '<button class="btn small" data-action="leader-done" data-id="' + esc(key) +
        '">✅ ' + esc(t("leaderMarkDone")) + ' · +30 ⭐ +5 💎</button>';
    }
    return html + '</div>';
  }
  function renderLeaderScout(p) {
    var ld = ensureLeader(p), wk = leaderWeekKey();
    var tier = leaderBadgeTier(ld.total);
    var next = LEADER_BADGE_TIERS[tier];
    var html = '<div class="card leader-badge-card"><div class="leader-mission-head">' +
      '<span class="ico">🏅</span><span class="txt"><b>' + esc(t("leaderBadge")) +
      (tier ? ' · ' + esc(tierName(tier)) : '') + '</b><small>🌟 ' + ld.total + ' ' +
      esc(t("leaderTotal")) + ' · ' +
      esc(next ? t("leaderBadgeNext").replace("{n}", String(next))
               : t("leaderBadgeMax")) +
      '</small></span></div><div class="leader-tier-row">' +
      LEADER_BADGE_TIERS.map(function (n, i) {
        return '<span class="leader-tier' + (ld.total >= n ? " earned" : "") + '">' +
          (ld.total >= n ? "🏅" : "🔒") + ' ' + n + '</span>';
      }).join("") + '</div></div>';
    html += '<h3>🌍 ' + esc(t("leaderWeekMissions")) + '</h3>' +
      '<p class="muted">' + esc(t("leaderReward")) + '</p>';
    weeklyRealMissions(wk).forEach(function (m) {
      html += leaderMissionCardHtml(p, wk, m.id, m.icon, L(m.title), L(m.desc));
    });
    html += '<div class="card"><h3>✉️ ' + esc(t("leaderCustomTitle")) + '</h3>' +
      '<p class="muted">' + esc(t("leaderCustomSub")) + '</p>';
    if (ld.custom[wk])
      html += leaderMissionCardHtml(p, wk, "custom", "✉️", ld.custom[wk], "");
    html += '<input class="search-input" id="leader-custom" type="text" maxlength="140" ' +
      'placeholder="' + esc(t("leaderCustomPh")) + '">' +
      '<button class="btn secondary small" data-action="leader-custom-add">➕ ' +
      esc(t("leaderCustomAdd")) + '</button></div>';
    return html;
  }
  function leaderSectionLabel(id) {
    for (var i = 0; i < SECTIONS.length; i++)
      if (SECTIONS[i].id === id) return L(SECTIONS[i].name);
    return String(id || "");
  }
  function leaderWilayaLabel(w) {
    for (var i = 0; i < WILAYAS.length; i++)
      if (String(WILAYAS[i].n) === String(w))
        return WILAYAS[i].n + " · " + L(WILAYAS[i].name);
    return String(w || "");
  }
  function leaderAssignmentText(p) {
    var ld = ensureLeader(p), wk = leaderWeekKey();
    var picks = (ld.picks[wk] || []).map(realMissionById).filter(Boolean);
    var lines = ["⚜️ " + t("leaderAssignHead") + " ⚜️"];
    if (p.patrol) lines.push(t("leaderTroop") + ": " + p.patrol.emblem + " " + p.patrol.name);
    lines.push("");
    picks.forEach(function (m, i) {
      lines.push((i + 1) + ". " + m.icon + " " + L(m.title) + " — " + L(m.desc));
    });
    if (ld.assignCustom[wk])
      lines.push((picks.length + 1) + ". ✉️ " + ld.assignCustom[wk]);
    lines.push("");
    if (ld.deadline[wk])
      lines.push("📅 " + t("leaderAssignDeadline") + ": " + ld.deadline[wk]);
    if (p.patrol) {
      lines.push("🔑 " + t("leaderTroopCode") + ": " + patrolCodeFor(p.patrol));
      lines.push(t("leaderAssignJoin"));
    }
    lines.push("⚠️ " + t("leaderSafety"));
    return lines.join("\n");
  }
  function renderLeaderBoard(p) {
    var ld = ensureLeader(p), wk = leaderWeekKey();
    var html = '<h3>👑 ' + esc(t("leaderSummary")) + '</h3>';
    if (!p.patrol) {
      html += '<div class="card"><p>' + esc(t("leaderNoTroop")) + '</p>' +
        '<button class="btn small" data-action="patrol-open">🏆 ' +
        esc(t("leaderGoPatrol")) + '</button></div>';
    } else {
      var code = patrolCodeFor(p.patrol);
      var signedIn = !!(window.TAMIM_AUTH && window.TAMIM_AUTH.isSignedIn());
      var online = typeof navigator === "undefined" || navigator.onLine !== false;
      var real = signedIn && online ? realPatrolInfo(p) : null;
      html += '<div class="card"><div class="leader-mission-head">' +
        '<span class="ico">' + esc(p.patrol.emblem) + '</span><span class="txt"><b>' +
        esc(p.patrol.name) + '</b><small>' + esc(t("leaderTroopCode")) + ': ' +
        esc(code) + '</small></span></div>' +
        '<div class="stat-grid leader-stats">' +
        '<div class="stat-box"><div class="v">👥 ' +
        (real ? real.members : "—") + '</div><div class="l">' +
        esc(t("leaderMembers")) + '</div></div>' +
        '<div class="stat-box"><div class="v">🏆 ' +
        (real ? real.totalWeeklyXp : (p.weeklyXp || 0)) + '</div><div class="l">' +
        esc(t("leaderWeeklyXp")) + '</div></div></div>';
      if (!signedIn || !online) {
        html += '<p class="muted">ℹ️ ' + esc(t("leaderGuestNote")) + '</p>';
      } else if (!real) {
        html += '<p class="muted">⏳ ' + esc(t("leaderLoading")) + '</p>';
      } else if (!real.rows || !real.rows.length) {
        html += '<p class="muted">' + esc(t("leaderNoMembers")) + '</p>';
      } else {
        html += '<p class="muted">✅ ' + esc(t("leaderMembersReal")) + '</p>' +
          '<div class="leader-members">' + real.rows.map(function (r) {
            return '<div class="leader-member"><span class="txt"><b>' +
              esc(r.name) + (r.me ? " ⭐" : "") + '</b><small>' +
              esc(leaderSectionLabel(r.section)) +
              (r.wilaya ? ' · ' + esc(leaderWilayaLabel(r.wilaya)) : '') +
              '</small></span><span class="leader-member-xp">🏆 ' + r.weeklyXp +
              '<small>' + esc(t("leaderWeeklyXp")) + ' · ⭐ ' + r.totalXp + ' ' +
              esc(t("leaderTotalXp")) + '</small></span></div>';
          }).join("") + '</div>';
      }
      html += '</div>';
    }
    /* Pick up to 3 weekly missions (catalog or custom) + share text. */
    var picks = ld.picks[wk] || [];
    html += '<div class="card"><h3>🎯 ' + esc(t("leaderPickTitle")) + '</h3>' +
      '<p class="muted">' + esc(t("leaderPickSub")) + ' (' + picks.length + '/3)</p>' +
      '<div class="leader-pick-grid">' + REAL_MISSIONS.map(function (m) {
        var on = picks.indexOf(m.id) !== -1;
        return '<button class="leader-pick' + (on ? " active" : "") +
          '" data-action="leader-pick" data-id="' + m.id + '">' + m.icon + ' ' +
          esc(L(m.title)) + (on ? ' ✓' : '') + '</button>';
      }).join("") + '</div>' +
      '<input class="search-input" id="leader-assign-custom" type="text" maxlength="140" ' +
      'placeholder="' + esc(t("leaderCustomAssignPh")) + '" value="' +
      esc(ld.assignCustom[wk] || "") + '">' +
      '<label class="field-label">' + esc(t("leaderDeadline")) + '</label>' +
      '<input class="search-input" id="leader-deadline" type="date" value="' +
      esc(ld.deadline[wk] || "") + '">' +
      '<button class="btn secondary small" data-action="leader-assign-save">💾 ' +
      esc(t("leaderAssignTitle")) + '</button>' +
      '<label class="field-label">' + esc(t("leaderAssignTitle")) + '</label>' +
      '<textarea class="search-input leader-assign-text" id="leader-assign-text" ' +
      'rows="9" readonly>' + esc(leaderAssignmentText(p)) + '</textarea>' +
      '<div class="row-btns">' +
      '<button class="btn small" data-action="leader-copy">📋 ' + esc(t("leaderCopy")) + '</button>' +
      '<button class="btn secondary small" data-action="leader-share">📤 ' +
      esc(t("leaderShare")) + '</button></div></div>';
    return html;
  }
  function renderLeader() {
    var ui = leaderUiState();
    var p = ensureClub(prog());
    var html = topbar() + '<div class="main">' +
      '<h2 class="center">🌍 ' + esc(t("leaderMissionsTitle")) + '</h2>' +
      '<p class="muted center">' + esc(t("leaderSub")) + '</p>' +
      '<p class="leader-safety">⚠️ ' + esc(t("leaderSafety")) + '</p>' +
      '<p class="muted center">ℹ️ ' + esc(t("leaderHonest")) + '</p>';
    if (ui.msg) html += '<div class="anthem-msg">' + esc(ui.msg) + '</div>';
    html += '<div class="promise-tabs">' +
      '<button class="promise-tab' + (ui.tab === "scout" ? " active" : "") +
      '" data-action="leader-tab" data-id="scout">🌍 ' + esc(t("leaderScoutTab")) + '</button>' +
      '<button class="promise-tab' + (ui.tab === "leader" ? " active" : "") +
      '" data-action="leader-tab" data-id="leader">👑 ' + esc(t("leaderTitle")) + '</button></div>';
    html += ui.tab === "leader" ? renderLeaderBoard(p) : renderLeaderScout(p);
    return html + '</div>' + bottomNav();
  }
  function leaderSaveAssignInputs(p) {
    var ld = ensureLeader(p), wk = leaderWeekKey();
    var customEl = document.getElementById("leader-assign-custom");
    var deadlineEl = document.getElementById("leader-deadline");
    if (customEl) ld.assignCustom[wk] = customEl.value.trim().slice(0, 140);
    if (deadlineEl) ld.deadline[wk] = deadlineEl.value || "";
  }

  /* ---------------- promotion path «طريق الترقية» ----------------
     Ladder cubs→scouts→advanced→rovers→leaders. A scout starts in the
     section they first choose; sections above the highest unlocked one
     stay locked until the promotion checklist + exam are passed.
     Grandfathering: any section with existing progress (or the current
     section of an existing save) is always unlocked — nobody who
     already played a section is ever locked out of it. */
  var PROMO_REQS = {
    cubs:     { lessons: 10, xp: 300, badges: 3,  stamps: 3,  anthems: 2 },
    scouts:   { lessons: 10, xp: 500, badges: 5,  stamps: 5,  anthems: 3 },
    advanced: { lessons: 10, xp: 700, badges: 8,  stamps: 8,  anthems: 4 },
    rovers:   { lessons: 10, xp: 900, badges: 10, stamps: 10, anthems: 6 }
  };
  var PROMO_RANK_KEYS = { cubs: "promoRankCubs", scouts: "promoRankScouts",
    advanced: "promoRankAdvanced", rovers: "promoRankRovers",
    leaders: "promoRankLeaders" };
  function promoState() {
    if (!state.promotion || typeof state.promotion !== "object")
      state.promotion = { highest: -1, history: {} };
    if (typeof state.promotion.highest !== "number") state.promotion.highest = -1;
    if (!state.promotion.history || typeof state.promotion.history !== "object")
      state.promotion.history = {};
    return state.promotion;
  }
  function sectionIndex(id) {
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].id === id) return i;
    return -1;
  }
  function hasProgress(p) {
    if (!p || typeof p !== "object") return false;
    if ((p.xp || 0) > 0 || p.finalDone || (p.dailyCount || 0) > 0) return true;
    var maps = ["completed", "activities", "wilayas", "anthems"];
    for (var i = 0; i < maps.length; i++) {
      var m = p[maps[i]];
      if (m && typeof m === "object" && Object.keys(m).some(function (k) { return !!m[k]; }))
        return true;
    }
    return false;
  }
  /* Highest ladder index the scout may enter; -1 before first choice. */
  function highestUnlocked() {
    var hi = promoState().highest;
    var cur = sectionIndex(state.sectionId);
    if (cur > hi) hi = cur; // existing save's current section stays open
    SECTIONS.forEach(function (s, i) {
      if (i > hi && hasProgress(state.sections[s.id])) hi = i;
    });
    return hi;
  }
  function sectionUnlocked(id) {
    var hi = highestUnlocked();
    return hi < 0 || sectionIndex(id) <= hi;
  }
  function promoRankName(id) { return t(PROMO_RANK_KEYS[id] || "promoRankScouts"); }
  function promoChecklist(s, p) {
    var req = PROMO_REQS[s.id];
    if (!req) return null;
    var rows = [
      { key: "promoReqLessons", icon: "📚", have: Object.keys(p.completed || {}).length, need: req.lessons },
      { key: "promoReqXp", icon: "⭐", have: p.xp || 0, need: req.xp },
      { key: "promoReqBadges", icon: "🎖️", have: badgesEarnedCount(p), need: req.badges },
      { key: "promoReqStamps", icon: "🇩🇿", have: stampCount(p), need: req.stamps },
      { key: "promoReqAnthems", icon: "🎵",
        have: ANTHEMS.filter(function (song) { return !!(p.anthems || {})[song.id]; }).length,
        need: req.anthems }
    ];
    rows.forEach(function (r) { r.done = r.have >= r.need; });
    return { rows: rows, ready: rows.every(function (r) { return r.done; }) };
  }
  function promotionCardHtml() {
    var s = section(), p = prog();
    if (!s) return "";
    var idx = sectionIndex(s.id);
    var next = SECTIONS[idx + 1] || null;
    var html = '<div class="card promo-card"><h3>🎓 ' + esc(t("promoTitle")) + '</h3>' +
      '<p class="muted">' + esc(t("promoSub")) + '</p><div class="promo-ladder">';
    SECTIONS.forEach(function (sec, i) {
      var cls = i === idx ? " current" : sectionUnlocked(sec.id) ? " open" : " locked";
      html += '<span class="promo-rung' + cls + '" title="' + esc(L(sec.name)) + '">' +
        '<span class="promo-rung-ico">' + (sectionUnlocked(sec.id) ? sec.icon : "🔒") + '</span>' +
        '<small>' + esc(promoRankName(sec.id)) + '</small></span>' +
        (i < SECTIONS.length - 1 ? '<span class="promo-arrow">' +
          (lang() === "ar" ? "←" : "→") + '</span>' : '');
    });
    html += '</div>';
    if (!next) {
      html += '<p class="promo-mastery">🌟 ' + esc(t("promoLeaderMastery")) + '</p></div>';
      return html;
    }
    html += '<p><b>' + esc(t("promoNext")) + ':</b> ' + next.icon + ' ' +
      esc(L(next.name)) + ' (' + esc(promoRankName(next.id)) + ')</p>';
    if (sectionUnlocked(next.id)) {
      html += '<p class="muted">' + esc(t("promoAlreadyUnlocked")) + '</p>' +
        '<button class="btn" data-action="promo-go-next">' +
        esc(t("promoGoNext").replace("{section}", L(next.name))) + '</button></div>';
      return html;
    }
    var check = promoChecklist(s, p);
    html += '<div class="promo-checklist">';
    check.rows.forEach(function (r) {
      var pct = Math.min(100, Math.round(r.have / r.need * 100));
      html += '<div class="promo-req' + (r.done ? " done" : "") + '">' +
        '<span class="promo-req-ico">' + (r.done ? "✅" : r.icon) + '</span>' +
        '<span class="promo-req-txt">' +
        esc(t(r.key).replace("{n}", r.need)) +
        '<span class="promo-bar"><i style="width:' + pct + '%"></i></span></span>' +
        '<b>' + Math.min(r.have, r.need) + '/' + r.need + '</b></div>';
    });
    html += '</div><p class="muted"><b>' + esc(t("promoExam")) + ':</b> ' +
      esc(t("promoExamSub")) + '</p>' +
      '<button class="btn" data-action="promo-exam"' + (check.ready ? "" : " disabled") + '>' +
      esc(t("promoExamStart")) + '</button>' +
      (check.ready ? "" : '<p class="muted center">' + esc(t("promoExamLocked")) + '</p>') +
      '</div>';
    return html;
  }
  function startPromotionExam() {
    var s = section(), p = prog();
    var idx = sectionIndex(s.id), next = SECTIONS[idx + 1];
    if (!next || sectionUnlocked(next.id)) return;
    var check = promoChecklist(s, p);
    if (!check || !check.ready) return;
    /* 10 questions mixed across all units of the current section. */
    var unitOrder = shuffle(s.units.map(function (_, u) { return u; }));
    var queue = [];
    unitOrder.forEach(function (u, i) {
      var picks = shuffle(s.units[u].questions.map(function (_, q) { return q; }))
        .slice(0, i < 3 ? 2 : 1);
      picks.forEach(function (q) { queue.push({ u: u, q: q, retry: false }); });
    });
    lesson = { kind: "promotion", queue: shuffle(queue).slice(0, 10), idx: 0,
      selected: -1, checked: false, correctFirst: 0, total: 10, answered: 0,
      fromSection: s.id, toSection: next.id };
    view = "lesson"; sound("click"); render();
  }
  var promoCeremony = null; // {from, to, score} after a passed exam
  function finishPromotionExam() {
    var p = prog();
    var score = lesson.correctFirst;
    var from = lesson.fromSection, to = lesson.toSection;
    var passed = score >= 7;
    touchStreak(p);
    if (passed) {
      var ps = promoState();
      var firstTime = !ps.history[from];
      ps.history[from] = { to: to, score: score,
        at: window.LEAGUE.dateKey(new Date()) };
      ps.highest = Math.max(ps.highest, sectionIndex(to));
      if (firstTime) p.gems += 100;
      var scoutName = p.scoutName || "";
      state.sectionId = to;
      var np = prog(); // creates the new section's progress
      if (scoutName && !np.scoutName) np.scoutName = scoutName;
      np.promotedFrom = from; // survives cloud sync inside sections
      promoCeremony = { from: from, to: to, score: score, gems: firstTime ? 100 : 0 };
      lesson = null; view = "promo-ceremony";
      save(); // also syncs account section field when signed in
      sound("complete"); render();
    } else {
      celebrate = { title: t("promoFailed"), xp: 0, gems: 0,
        accuracy: Math.round(score / 10 * 100), streak: p.streak,
        hearts: p.hearts, showReview: false, promoRetry: true,
        promoScore: score };
      lesson = null; view = "celebrate"; save(); render();
    }
  }
  function renderPromoCeremony() {
    var c = promoCeremony || { from: "cubs", to: state.sectionId, score: 10, gems: 100 };
    var next = SECTIONS[sectionIndex(c.to)] || section();
    var html = '<div class="main"><div class="celebrate promo-ceremony">' +
      '<div class="promo-ceremony-tamim">' + tamimCharHtml() + '</div>' +
      '<div class="big">🎓</div><h2>' + esc(t("promoCeremony")) + '</h2>' +
      '<p>' + esc(t("promoPassed")) + '</p>' +
      '<p class="muted">' + esc(t("promoScore")) + ': ' + c.score + '/10</p>' +
      '<div class="promo-rank-banner">' + (next ? next.icon : "⚜️") + ' ' +
      esc(t("promoNowRank")) + ' <b>' + esc(promoRankName(c.to)) + '</b></div>' +
      '<p>' + esc(t("promoWelcomeSection").replace("{section}",
        next ? L(next.name) : "")) + '</p>' +
      (c.gems ? '<div class="stat-grid"><div class="stat-box"><div class="v">💎 +' +
        c.gems + '</div><div class="l">' + esc(t("promoGemsReward")) +
        '</div></div></div>' : '') +
      '<div class="row-btns">' +
      '<button class="btn" data-action="promo-go-section">' +
      esc(t("promoGoSection")) + '</button>' +
      '<button class="btn secondary" data-action="promo-cert" data-id="promo-' +
      c.from + '">🎓 ' + esc(t("promoCert")) + '</button>' +
      '</div></div></div>';
    return html;
  }
  /* Fill league/daily fields for progress saved before they existed, and
     roll the weekly league over when a new Monday-start week begins.
     Total XP is never touched; existing players start weekly XP at 0. */
  function ensureLeague(p) {
    var LG = window.LEAGUE;
    if (typeof p.weeklyXp !== "number") p.weeklyXp = 0;
    if (typeof p.tier !== "number") p.tier = 0;
    if (typeof p.dailyCount !== "number") p.dailyCount = 0;
    if (!("daily" in p)) p.daily = null;
    if (!("lastWeekRank" in p)) p.lastWeekRank = null;
    var wk = LG.weekKeyFor(new Date());
    if (!p.weekKey) { p.weekKey = wk; return; }
    if (p.weekKey !== wk) {
      var finalRank = leagueRank(p, p.weekKey, 6);
      p.lastWeekRank = finalRank;
      if (finalRank <= 3) { p.leagueTop3 = true; p.tier = Math.min(2, p.tier + 1); }
      else if (finalRank >= 8) p.tier = Math.max(0, p.tier - 1);
      p.weeklyXp = 0;
      p.weekKey = wk;
      save();
    }
  }
  function leagueStandings(p, weekKey, dayIndex) {
    var LG = window.LEAGUE;
    var rows = LG.rivals.map(function (r) {
      return { id: r.id, name: r.name, avatar: r.avatar, me: false,
        xp: LG.rivalXp(r.id, state.sectionId, weekKey, dayIndex) };
    });
    rows.push({ id: "me", name: null, avatar: "⚜️", me: true, xp: p.weeklyXp || 0 });
    rows.sort(function (a, b) { return b.xp - a.xp || (a.me ? -1 : b.me ? 1 : 0); });
    rows.forEach(function (row, i) { row.rank = i + 1; });
    return rows;
  }
  function leagueRank(p, weekKey, dayIndex) {
    var rows = leagueStandings(p, weekKey, dayIndex);
    for (var i = 0; i < rows.length; i++) if (rows[i].me) return rows[i].rank;
    return rows.length;
  }
  /* Single place XP is earned, so weekly league XP always stays in sync. */
  function addXp(p, amount) {
    if (!amount) return;
    ensureLeague(p);
    p.xp += amount;
    p.weeklyXp += amount;
    if (leagueRank(p, p.weekKey, window.LEAGUE.dayIndexFor(new Date())) === 1) p.leagueFirst = true;
  }
  function weekTimeLeft() {
    var now = new Date();
    var monday = window.LEAGUE.mondayOf(now);
    var end = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
    var ms = Math.max(0, end.getTime() - now.getTime());
    return { days: Math.floor(ms / 86400000), hours: Math.floor((ms % 86400000) / 3600000) };
  }
  function timeToMidnight() {
    var now = new Date();
    var end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    var ms = Math.max(0, end.getTime() - now.getTime());
    return { hours: Math.floor(ms / 3600000), minutes: Math.floor((ms % 3600000) / 60000) };
  }
  function dailyDoneToday(p) {
    return !!(p.daily && p.daily.date === window.LEAGUE.dateKey(new Date()));
  }
  function regenHearts(p) {
    if (p.hearts >= MAX_HEARTS) { p.lastHeartAt = Date.now(); return; }
    var elapsed = Date.now() - (p.lastHeartAt || Date.now());
    var gained = Math.floor(elapsed / HEART_REGEN_MS);
    if (gained > 0) {
      p.hearts = Math.min(MAX_HEARTS, p.hearts + gained);
      p.lastHeartAt = p.hearts >= MAX_HEARTS ? Date.now() : (p.lastHeartAt + gained * HEART_REGEN_MS);
      save();
    }
  }
  function nextHeartMinutes(p) {
    if (p.hearts >= MAX_HEARTS) return 0;
    var remain = HEART_REGEN_MS - (Date.now() - (p.lastHeartAt || Date.now()));
    return Math.max(1, Math.ceil(remain / 60000));
  }
  function touchStreak(p) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var dayMs = 24 * 60 * 60 * 1000;
    if (!p.lastDay) { p.streak = 1; }
    else {
      var diff = Math.round((today.getTime() - p.lastDay) / dayMs);
      if (diff === 1) p.streak += 1;
      else if (diff > 1) p.streak = 1;
      else if (p.streak < 1) p.streak = 1;
    }
    p.lastDay = today.getTime();
  }
  function loseHeart(p) {
    if (p.hearts >= MAX_HEARTS) p.lastHeartAt = Date.now();
    p.hearts = Math.max(0, p.hearts - 1);
  }

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  var audioCtx = null;
  function sound(kind) {
    if (!state.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var notes = { correct: [660, 880], wrong: [220, 165], complete: [523, 659, 784, 1047], click: [440], chest: [784, 988, 1319], pop: [520, 780] }[kind] || [440];
      notes.forEach(function (freq, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = "sine"; o.frequency.value = freq;
        g.gain.setValueAtTime(0.12, audioCtx.currentTime + i * 0.11);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.11 + 0.16);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(audioCtx.currentTime + i * 0.11);
        o.stop(audioCtx.currentTime + i * 0.11 + 0.18);
      });
    } catch (e) { /* sound is optional */ }
  }
  function morseBeep(code) {
    if (!state.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.resume) audioCtx.resume();
      var unit = 0.09, at = audioCtx.currentTime + 0.03;
      String(code).split("").forEach(function (ch) {
        if (ch === " ") { at += unit * 2; return; }
        var dur = ch === "-" ? unit * 3 : unit;
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = "sine"; o.frequency.value = 720;
        g.gain.setValueAtTime(0.14, at);
        g.gain.exponentialRampToValueAtTime(0.001, at + dur);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(at); o.stop(at + dur + 0.02);
        at += dur + unit;
      });
    } catch (e) { /* sound is optional */ }
  }
  function mascot(size) {
    size = size || 110;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" role="img" aria-label="Fennek">' +
      '<ellipse cx="28" cy="30" rx="13" ry="26" fill="#f5d7a1" transform="rotate(-18 28 30)"/>' +
      '<ellipse cx="92" cy="30" rx="13" ry="26" fill="#f5d7a1" transform="rotate(18 92 30)"/>' +
      '<ellipse cx="28" cy="32" rx="6" ry="17" fill="#f2a7bb" transform="rotate(-18 28 32)"/>' +
      '<ellipse cx="92" cy="32" rx="6" ry="17" fill="#f2a7bb" transform="rotate(18 92 32)"/>' +
      '<circle cx="60" cy="68" r="38" fill="#f8e3b8"/>' +
      '<ellipse cx="60" cy="84" rx="20" ry="15" fill="#fff7e6"/>' +
      '<circle cx="45" cy="64" r="5" fill="#1f2937"/><circle cx="75" cy="64" r="5" fill="#1f2937"/>' +
      '<circle cx="47" cy="62" r="1.8" fill="#fff"/><circle cx="77" cy="62" r="1.8" fill="#fff"/>' +
      '<ellipse cx="60" cy="78" rx="5" ry="4" fill="#374151"/>' +
      '<path d="M60 82 q0 6 -7 6 M60 82 q0 6 7 6" stroke="#374151" fill="none" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M34 44 q26 -14 52 0 l-4 10 q-22 -10 -44 0 z" fill="#16a34a"/>' +
      '<circle cx="60" cy="40" r="5" fill="#dc2626"/></svg>';
  }
  function whyCard(whyText) {
    return '<div class="why-card">💡 <b>' + esc(t("why")) + '</b> ' + esc(whyText) +
      '<button class="why-read-btn" data-action="read-why" data-text="' +
      esc(encodeURIComponent(whyText || "")) + '">🔊 ' + esc(t("readWhy")) +
      '</button></div>';
  }

  function optionLetter(i) {
    return (lang() === "ar" ? ["أ", "ب", "ج", "د", "هـ", "و"] : ["A", "B", "C", "D", "E", "F"])[i] || String(i + 1);
  }

  /* ---------------- view state ---------------- */
  var view = state.sectionId ? "path" : "sections";
  var lesson = null;      // active lesson/final/review session
  var activity = null;    // active activity session
  var celebrate = null;   // celebration payload
  var timerId = null;
  var actFilter = "all"; // activities hub category filter
  var anthemId = null;   // open anthem song id
  var anthemSession = null; // {id, mode, line, timers:[], oscs:[]} while audio plays
  var anthemMsg = null;  // status/reward message on the anthem screen
  var mapFilter = "all"; // wilaya map region filter
  var mapQuery = "";     // wilaya map search text
  var wilayaNum = null;  // open wilaya number
  var mapQuiz = null;    // active wilaya mini-quiz session
  var encFilter = "all"; // encyclopedia category filter ("favs" = favourites)
  var encQuery = "";     // encyclopedia search text
  var encId = null;      // open encyclopedia entry id
  var encMsg = null;     // reward message on the entry screen
  var patrolMsg = null;  // status/reward message on the patrol screen
  var patrolEmblemSel = PATROL_EMBLEMS[0];
  var patrolColorSel = PATROL_COLORS[0];
  var certId = null;     // open certificate id
  var certMsg = null;    // status message on certificates screens
  var toolId = null;     // open camp tool id
  var toolMsg = null;    // status message on a camp tool screen
  var seasonMsg = null;  // status/reward message on the seasons screen
  var storySession = null; // active «رحلة الكشاف عبر الزمن» chapter session
  var promiseUi = null; // «الوعد والقانون» tab/memorize/quiz/ceremony state
  var leaderUi = null; // «وضع القائد» scout/leader tab + message
  /* «تميم الكشاف» floating assistant session state (prefs persist in
     state.tamim; mood/bubble/menu are per-session only). */
  var tamim = { side: "a", facing: "right", mood: "idle", moodUntil: 0,
    bubble: null, menu: false, walking: false, greeted: false,
    dailyReminded: false, streakCheered: false, lessonBubbles: 0,
    phraseIdx: {}, bubbleTimer: null, moodTimer: null, pending: null,
    suppressLessonBubble: false, started: false };
  /* Tamim's voice (device speechSynthesis). Settings persist in
     state.tamim (voiceOn default on, autoRead default off, rate);
     speaking/gesture/pending are per-session only. Speech only starts
     after a user gesture, as browsers require. */
  var voice = { speaking: false, seq: 0, gesture: false, pending: null,
    autoKey: null, voices: [] };
  var voiceMsg = null; // status note shown near read buttons / settings

  function setDir() {
    document.documentElement.lang = lang();
    document.documentElement.dir = lang() === "ar" ? "rtl" : "ltr";
    document.title = t("appName");
  }

  function topbar() {
    var s = section(), p = prog();
    return '<div class="topbar">' +
      '<span class="section-name">' + esc(s ? L(s.name) : t("appName")) + '</span>' +
      '<span class="stat" title="XP">⭐ ' + p.xp + '</span>' +
      '<span class="stat" title="streak">🔥 ' + p.streak + '</span>' +
      '<span class="stat" title="gems">💎 ' + p.gems + '</span>' +
      '<button class="stat" data-action="stat-hearts" aria-label="hearts">❤️ ' + p.hearts + '</button>' +
      '</div>';
  }
  function bottomNav() {
    var items = [
      ["path", "🗺️", t("path")], ["league", "🏆", t("league")],
      ["activities", "🏕️", t("activities")],
      ["badges", "🏅", t("badges")], ["profile", "👤", t("profile")]
    ];
    var html = '<nav class="bottomnav">';
    var navView = ["anthems", "anthem", "map", "wilaya", "encyclopedia", "enc-entry",
      "patrol", "certs", "cert", "tools", "tool", "seasons", "story", "story-play", "promise", "leader"]
      .indexOf(view) !== -1 ? "activities" : view;
    items.forEach(function (it) {
      html += '<button data-action="nav" data-view="' + it[0] + '" class="' + (navView === it[0] ? "active" : "") + '">' +
        '<span class="ico">' + it[1] + '</span>' + esc(it[2]) + '</button>';
    });
    html += '<button data-action="lang"><span class="ico">🌐</span>' + esc(t("langBtn")) + '</button>';
    return html + '</nav>';
  }

  /* ---------------- section select ---------------- */
  function renderSections() {
    var html = '<div class="main"><div class="hero"><div class="hero-tamim">' +
      tamimCharHtml() + '</div><div class="hero-mascot">' + mascot(74) + '</div>' +
      '<h1>' + esc(t("appName")) + '</h1><p class="tagline">' + esc(t("tagline")) + '</p>' +
      '<button class="lang-toggle" data-action="lang">🌐 ' + esc(t("langBtn")) + '</button></div>' +
      (window.TAMIM_AUTH ? window.TAMIM_AUTH.bannerHtml() : "") +
      '<h2 class="center">' + esc(t("chooseSection")) + '</h2>' +
      '<p class="muted center">' + esc(t("chooseSectionSub")) + '</p>';
    SECTIONS.forEach(function (s, i) {
      var locked = !sectionUnlocked(s.id);
      var prev = SECTIONS[i - 1];
      html += '<button class="section-card' + (locked ? " locked" : "") +
        (s.id === state.sectionId ? " current" : "") +
        '" data-action="choose-section" data-id="' + s.id + '">' +
        '<span class="ico">' + (locked ? "🔒" : s.icon) + '</span><span><span class="name">' +
        esc(L(s.name)) + (s.id === state.sectionId ? " ✓" : "") + '</span><br>' +
        '<span class="ages">' + esc(locked && prev
          ? t("promoUnlockHint").replace("{section}", L(prev.name))
          : L(s.ages)) + '</span></span><span class="chev">' +
        (locked ? "🔒" : (lang() === "ar" ? "‹" : "›")) + '</span></button>';
    });
    return html + aboutCardHtml() + '</div>';
  }

  /* ---------------- path ---------------- */
  function lessonCount(s) { return s.units.length * 2; }
  function isLessonDone(p, i) { return !!p.completed[i]; }
  function firstIncomplete(p, s) {
    for (var i = 0; i < lessonCount(s); i++) if (!isLessonDone(p, i)) return i;
    return -1;
  }
  function dailyCard() {
    var p = prog();
    if (dailyDoneToday(p)) {
      var left = timeToMidnight();
      return '<div class="daily-card done"><div class="daily-head"><span class="ico">🌅</span>' +
        '<span><span class="t">' + esc(t("dailyDoneTitle")) + '</span><br>' +
        '<span class="s">' + esc(t("dailyScore")) + ': ' + p.daily.score + '/5 · ' + esc(t("comeBackTomorrow")) +
        ' (' + esc(t("newChallengeIn")) + ' ' + left.hours + ' ' + esc(t("hoursWord")) + ' ' +
        left.minutes + ' ' + esc(t("minutes")) + ')</span></span></div>' +
        '<button class="btn secondary small" data-action="start-daily">🔁 ' + esc(t("practiceDaily")) + '</button></div>';
    }
    return '<div class="daily-card"><div class="daily-head"><span class="ico">🌅</span>' +
      '<span><span class="t">' + esc(t("dailyChallenge")) + '</span><br>' +
      '<span class="s">' + esc(t("dailySub")) + ' ' + esc(t("dailyReward")) + '</span></span></div>' +
      '<button class="btn small" data-action="start-daily">⚡ ' + esc(t("startDaily")) + '</button></div>';
  }
  function renderPath() {
    var s = section(), p = prog();
    var current = firstIncomplete(p, s);
    var offsets = [0, 44, 72, 44, 0, -44, -72, -44];
    var html = topbar() + '<div class="main">';
    var doneCount = Object.keys(p.completed).length;
    html += '<div class="path-hero"><span class="path-hero-ico">' + s.icon + '</span>' +
      '<span class="path-hero-txt"><b>' + esc(L(s.name)) + '</b><small>' +
      doneCount + '/' + lessonCount(s) + ' · ⭐ ' + p.xp + '</small></span>' +
      '<span class="path-hero-ring">' + Math.round(doneCount / lessonCount(s) * 100) + '%</span></div>';
    html += seasonActiveBannerHtml();
    html += dailyCard();
    html += seasonEntryCardHtml();
    html += storyEntryCardHtml();
    html += promiseEntryCardHtml();
    html += leaderEntryCardHtml();
    html += promotionCardHtml();
    html += installBannerHtml(false);
    if (p.mistakes.length > 0) {
      html += '<button class="banner" data-action="banner-review"><span class="ico">❤️</span><span>' +
        esc(t("mistakesBanner")) + ' (' + p.mistakes.length + ')</span></button>';
    }
    var nodeIdx = 0;
    s.units.forEach(function (unit, ui) {
      var unitDone = (isLessonDone(p, ui * 2) ? 1 : 0) + (isLessonDone(p, ui * 2 + 1) ? 1 : 0);
      html += '<div class="unit-banner" style="background:' + s.color + '"><span class="ico">' + unit.icon + '</span>' +
        '<span class="unit-txt"><span class="t">' + esc(t("unit")) + ' ' + (ui + 1) + ': ' + esc(L(unit.title)) + '</span><br>' +
        '<span class="s">' + esc(L(s.name)) + '</span>' +
        '<span class="unit-progress"><i style="width:' + (unitDone * 50) + '%"></i></span></span>' +
        '<span class="unit-chip">' + unitDone + '/2</span></div><div class="path">';
      for (var half = 0; half < 2; half++) {
        var i = ui * 2 + half;
        var done = isLessonDone(p, i);
        var locked = !done && i !== current;
        var off = offsets[nodeIdx % offsets.length]; nodeIdx++;
        html += '<div class="node-wrap" style="transform:translateX(' + off + 'px)">' +
          (i === current ? '<span class="start-bubble">' + esc(t("start")) + '</span>' : '') +
          '<button class="node' + (done ? " done" : locked ? " locked" : " current") + '" style="background:' + s.color + '"' +
          ' data-action="node-lesson" data-i="' + i + '" aria-label="' + esc(t("lesson")) + ' ' + (i + 1) + '">' +
          '<span class="node-ring"></span><span class="node-face">' +
          (done ? "✓" : locked ? "🔒" : unit.icon) + '</span>' +
          (done ? '<span class="node-stars">★★★</span>' : '') + '</button>' +
          '<span class="node-label">' + esc(t("lesson")) + ' ' + (i + 1) + '</span></div>';
      }
      html += '</div>';
      if (ui === 1 || ui === 3) {
        var chestId = "chest" + ui;
        var chestReady = isLessonDone(p, ui * 2 + 1);
        var chestOpen = !!p.chests[chestId];
        html += '<div class="path"><div class="node-wrap">' +
          '<button class="node' + (chestOpen ? " done" : chestReady ? " current" : " locked") + '" style="background:#f59e0b"' +
          ' data-action="node-chest" data-id="' + chestId + '" data-ready="' + (chestReady ? 1 : 0) + '">' +
          '<span class="node-ring"></span><span class="node-face">🎁</span></button>' +
          '<span class="node-label">' + esc(t("chest")) + '</span></div></div>';
      }
    });
    var finalReady = current === -1;
    html += '<div class="path"><div class="node-wrap">' +
      (finalReady && !p.finalDone ? '<span class="start-bubble">' + esc(t("start")) + '</span>' : '') +
      '<button class="node' + (p.finalDone ? " done" : finalReady ? " current" : " locked") + '" style="background:#dc2626"' +
      ' data-action="node-final" data-ready="' + (finalReady ? 1 : 0) + '">' +
      '<span class="node-ring"></span><span class="node-face">🏆</span></button>' +
      '<span class="node-label">' + esc(t("final")) + '<br>' + esc(t("finalSub")) + '</span></div></div>';
    html += creditFooterHtml() + '</div>' + bottomNav();
    return html;
  }

  /* ---------------- hearts modal ---------------- */
  function showHeartsModal() {
    var p = prog();
    var body;
    if (p.hearts >= MAX_HEARTS) body = '<p>' + esc(t("heartsFull")) + '</p>';
    else body = '<p>' + esc(t("heartsInfo")) + '</p><p class="muted">' + esc(t("nextHeartIn")) + ' ' +
      nextHeartMinutes(p) + ' ' + esc(t("minutes")) + '</p>';
    showModal('<h3>❤️ ' + esc(t("heartsTitle")) + ' — ' + p.hearts + '/' + MAX_HEARTS + '</h3>' + body +
      '<div class="row-btns">' +
      '<button class="btn" data-action="hearts-review">❤️ ' + esc(t("reviewMistakes")) + '</button>' +
      '<button class="btn secondary" data-action="hearts-refill">💎 ' + esc(t("refillHearts")) + '</button>' +
      '<button class="btn secondary" data-action="modal-close">' + esc(t("close")) + '</button></div>');
  }
  function showModal(html) {
    document.getElementById("modal-root").innerHTML =
      '<div class="modal-back" data-action="modal-back"><div class="modal">' + html + '</div></div>';
  }
  function closeModal() { document.getElementById("modal-root").innerHTML = ""; }
  function toastModal(title, body) {
    showModal('<h3>' + esc(title) + '</h3><p>' + esc(body) + '</p>' +
      '<div class="row-btns"><button class="btn" data-action="modal-close">' + esc(t("close")) + '</button></div>');
  }

  /* ---------------- lessons / final / review ---------------- */
  function questionAt(s, u, q) { return s.units[u].questions[q]; }
  function startLesson(i) {
    var s = section(), p = prog();
    if (p.hearts <= 0 && !isLessonDone(p, i)) { showNoHearts(); return; }
    var unitIdx = Math.floor(i / 2), half = i % 2;
    var queue = [];
    for (var k = 0; k < 5; k++) queue.push({ u: unitIdx, q: half * 5 + k, retry: false });
    lesson = { kind: "lesson", lessonIndex: i, queue: queue, idx: 0, selected: -1, checked: false,
      correctFirst: 0, total: 5, answered: 0 };
    view = "lesson"; render();
  }
  function startFinal() {
    var s = section(), p = prog();
    if (p.hearts <= 0) { showNoHearts(); return; }
    var pool = [];
    s.units.forEach(function (unit, u) {
      unit.questions.forEach(function (_, q) { pool.push({ u: u, q: q, retry: false }); });
    });
    lesson = { kind: "final", queue: shuffle(pool).slice(0, 6), idx: 0, selected: -1, checked: false,
      correctFirst: 0, total: 6, answered: 0, timeLeft: 90 };
    view = "lesson"; render(); startTimer();
  }
  function startReview() {
    closeModal();
    var s = section(), p = prog();
    var queue = [];
    if (p.mistakes.length > 0) {
      queue = p.mistakes.slice(0, 10).map(function (m) {
        return { u: m.u, q: m.q, retry: false, mistake: true };
      });
    } else {
      var pool = [];
      Object.keys(p.completed).forEach(function (li) {
        var i = Number(li), u = Math.floor(i / 2), half = i % 2;
        for (var k = 0; k < 5; k++) pool.push({ u: u, q: half * 5 + k, retry: false, mistake: false });
      });
      if (pool.length === 0) { toastModal(t("reviewMistakes"), t("lessonLocked")); return; }
      queue = shuffle(pool).slice(0, 5);
    }
    lesson = { kind: "review", queue: queue, idx: 0, selected: -1, checked: false,
      correctFirst: 0, total: queue.length, answered: 0, heartsRestored: 0, xpGained: 0 };
    view = "lesson"; render();
  }
  function startDaily() {
    closeModal();
    var s = section(), p = prog();
    var today = window.LEAGUE.dateKey(new Date());
    var queue = window.LEAGUE.dailyQuestions(s, today).map(function (item) {
      return { u: item.u, q: item.q, retry: false };
    });
    lesson = { kind: "daily", queue: queue, idx: 0, selected: -1, checked: false,
      correctFirst: 0, total: 5, answered: 0, practice: dailyDoneToday(p) };
    view = "lesson"; sound("click"); render();
  }
  function showNoHearts() {
    showModal('<h3>💔 ' + esc(t("noHearts")) + '</h3><p>' + esc(t("noHeartsSub")) + '</p>' +
      '<div class="row-btns">' +
      '<button class="btn" data-action="hearts-review">❤️ ' + esc(t("reviewMistakes")) + '</button>' +
      '<button class="btn secondary" data-action="hearts-refill">💎 ' + esc(t("refillHearts")) + '</button>' +
      '<button class="btn secondary" data-action="modal-close">' + esc(t("close")) + '</button></div>');
  }
  function startTimer() {
    stopTimer();
    timerId = setInterval(function () {
      if (!lesson || lesson.kind !== "final") { stopTimer(); return; }
      lesson.timeLeft--;
      var el = document.getElementById("timer");
      if (el) {
        el.textContent = "⏱️ " + Math.max(0, lesson.timeLeft) + " " + t("seconds");
        if (lesson.timeLeft <= 10) el.classList.add("low");
      }
      if (lesson.timeLeft <= 0) { stopTimer(); finishLesson(true); }
    }, 1000);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function renderLesson() {
    var s = section(), p = prog();
    var item = lesson.queue[lesson.idx];
    var q = questionAt(s, item.u, item.q);
    var pct = Math.round((lesson.idx / lesson.queue.length) * 100);
    var title = lesson.kind === "promotion" ? t("promoExamTitle")
      : lesson.kind === "review" ? t("reviewTitle")
      : lesson.kind === "final" ? t("final")
      : lesson.kind === "season" ? "🎉 " + t("seasonQuiz")
      : lesson.kind === "daily" ? "🌅 " + t("dailyChallenge") + (lesson.practice ? " · " + t("practiceDaily") : "")
      : L(s.units[item.u].title);
    var html = '<div class="lesson-top"><button class="close-x" data-action="close-lesson" aria-label="close">✕</button>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      (lesson.kind === "final"
        ? '<span class="timer' + (lesson.timeLeft <= 10 ? " low" : "") + '" id="timer">⏱️ ' + lesson.timeLeft + ' ' + esc(t("seconds")) + '</span>'
        : lesson.kind === "promotion" || lesson.kind === "season"
          ? '<span class="stat">🎓 ' + (lesson.idx + 1) + '/' + lesson.total + '</span>'
          : '<span class="stat">❤️ ' + p.hearts + '</span>') +
      '</div><div class="main">';
    html += '<p class="muted" style="font-weight:700">' + esc(title) +
      (lesson.kind === "review" ? ' — ' + esc(t("reviewSub")) : '') + '</p>';
    html += '<div style="display:flex;gap:10px;align-items:flex-start">' + mascot(64) +
      '<div class="question" style="flex:1">' + esc(L(q.q)) + '</div></div>';
    html += voiceToolbar("lesson");
    html += '<div class="options">';
    q.options[lang()].forEach(function (opt, i) {
      var cls = "option";
      if (lesson.checked && i === q.correct) cls += " correct";
      else if (lesson.checked && i === lesson.selected) cls += " wrong";
      else if (i === lesson.selected) cls += " selected";
      html += '<button class="' + cls + '" data-action="option" data-i="' + i + '\" data-letter=\"' + optionLetter(i) + '\"' +
        (lesson.checked ? " disabled" : "") + '>' + esc(opt) + '</button>';
    });
    html += '</div>';
    if (!lesson.checked) {
      html += '<div style="margin-top:20px"><button class="btn" data-action="check"' +
        (lesson.selected < 0 ? " disabled" : "") + '>' + esc(t("check")) + '</button></div>';
    } else {
      var wasCorrect = lesson.selected === q.correct;
      html += '<div class="feedback ' + (wasCorrect ? "good" : "bad") + '">' +
        '<div class="headline">' + (wasCorrect ? "✅ " + esc(t("correct")) : "❌ " + esc(t("wrong"))) + '</div>';
      if (!wasCorrect) {
        html += '<div class="correct-answer">' + esc(t("correctAnswerIs")) + ' ' + esc(q.options[lang()][q.correct]) + '</div>';
        html += whyCard(L(q.why));
      } else if (lesson.kind === "review" && lesson.lastReward) {
        html += '<div class="correct-answer">' + esc(lesson.lastReward) + '</div>';
      }
      html += '<button class="btn" data-action="continue">' + esc(t("continueBtn")) + '</button></div>';
    }
    return html + '</div>';
  }

  function checkAnswer() {
    stopSpeech();
    var s = section(), p = prog();
    var item = lesson.queue[lesson.idx];
    var q = questionAt(s, item.u, item.q);
    var correct = lesson.selected === q.correct;
    lesson.checked = true;
    lesson.answered++;
    lesson.lastReward = null;
    if (correct) {
      sound("correct");
      if (!item.retry) lesson.correctFirst++;
      if (lesson.kind === "review") {
        if (item.mistake) {
          p.mistakes = p.mistakes.filter(function (m) { return !(m.u === item.u && m.q === item.q); });
          p.reviewsCleared++;
        }
        if (p.hearts < MAX_HEARTS) { p.hearts++; lesson.heartsRestored++; lesson.lastReward = t("heartBack"); }
        else { addXp(p, 2); lesson.xpGained += 2; lesson.lastReward = t("xpInstead"); }
      }
    } else {
      sound("wrong");
      if (lesson.kind !== "review" && lesson.kind !== "promotion" && lesson.kind !== "season" && !item.retry) {
        if (lesson.kind !== "daily") loseHeart(p); // daily challenge costs no hearts
        var exists = p.mistakes.some(function (m) { return m.u === item.u && m.q === item.q; });
        if (!exists) p.mistakes.push({ u: item.u, q: item.q });
        lesson.queue.push({ u: item.u, q: item.q, retry: true });
      }
    }
    tamimReact(correct ? "correct" : "wrong", correct ? "happy" : "sad");
    save(); render();
  }
  function continueLesson() {
    stopSpeech();
    lesson.idx++; lesson.selected = -1; lesson.checked = false;
    if (lesson.idx >= lesson.queue.length) finishLesson(false);
    else render();
  }
  function finishLesson(timeUp) {
    stopTimer();
    if (lesson && lesson.kind === "promotion") { finishPromotionExam(); return; }
    var p = prog();
    var accuracy = lesson.total ? Math.round((lesson.correctFirst / lesson.total) * 100) : 0;
    var xpGain = 0, gemGain = 0, title = t("lessonComplete");
    touchStreak(p);
    if (lesson.kind === "lesson") {
      xpGain = 10 + Math.round(accuracy / 10); gemGain = 5;
      p.completed[lesson.lessonIndex] = true;
      weekStat(p, "lessons");
    } else if (lesson.kind === "final") {
      title = timeUp ? t("timeUp") : t("finalComplete");
      xpGain = 20; gemGain = 15;
      if (!timeUp) p.finalDone = true;
    } else if (lesson.kind === "daily") {
      title = t("dailyComplete");
      if (!lesson.practice) {
        xpGain = lesson.correctFirst * 10 + 20;
        gemGain = lesson.correctFirst === lesson.total ? 10 : 5;
        p.daily = { date: window.LEAGUE.dateKey(new Date()), score: lesson.correctFirst };
        p.dailyCount = (p.dailyCount || 0) + 1;
        weekStat(p, "daily");
      }
    } else if (lesson.kind === "season") {
      var season = null;
      SEASONS.forEach(function (x) { if (x.id === lesson.seasonId) season = x; });
      var rec = seasonRecord(p, lesson.seasonKey);
      if (lesson.correctFirst >= 3) {
        rec.quiz = true;
        title = t("seasonQuizPass");
        if (season && checkSeasonReward(p, season, lesson.seasonKey)) {
          seasonMsg = season.icon + " " + t("seasonBadgeEarned") + " " +
            L(season.badge) + " · " + t("seasonReward") + ": +100 ⭐ +20 💎";
        }
      } else {
        title = t("seasonQuizFail");
      }
    } else {
      title = t("reviewComplete");
      xpGain = lesson.xpGained || 0; // already added answer-by-answer via addXp
    }
    if (lesson.kind !== "review") addXp(p, xpGain);
    p.gems += gemGain;
    celebrate = { title: title, xp: xpGain, gems: gemGain, accuracy: accuracy,
      backToSeasons: lesson.kind === "season",
      streak: p.streak, hearts: p.hearts, showReview: p.mistakes.length > 0 && lesson.kind !== "review" };
    tamim.pending = p.streak >= 3 ? "streak" : "correct";
    lesson = null; view = "celebrate"; save(); sound("complete"); render();
  }
  function renderCelebrate() {
    var c = celebrate;
    var html = '<div class="main"><div class="celebrate">' + mascot(130) +
      '<div class="big">🎉</div><h2>' + esc(c.title) + '</h2>' +
      '<p class="muted">' + esc(t("fennekSays")) + ' ' + esc(t("greatJob")) + '</p>' +
      (c.badge ? '<div class="badge-banner tier-' + c.badge.tier + '">' +
        '<div class="badge-banner-ico">' + c.badge.icon + '</div>' +
        '<div><div class="badge-banner-title">' + esc(t(c.badge.upgraded ? "badgeUpgraded" : "badgeEarned")) + '</div>' +
        '<div class="badge-banner-name">' + esc(L(c.badge.name)) + ' · ' + esc(tierName(c.badge.tier)) + '</div></div></div>' : '') +
      '<div class="stat-grid">' +
      '<div class="stat-box"><div class="v">⭐ +' + c.xp + '</div><div class="l">' + esc(t("xp")) + '</div></div>' +
      '<div class="stat-box"><div class="v">💎 +' + c.gems + '</div><div class="l">' + esc(t("gems")) + '</div></div>' +
      '<div class="stat-box"><div class="v">🎯 ' + c.accuracy + '%</div><div class="l">' + esc(t("accuracy")) + '</div></div>' +
      '<div class="stat-box"><div class="v">🔥 ' + c.streak + '</div><div class="l">' + esc(t("streak")) + '</div></div>' +
      '</div>' +
      (c.promoRetry ? '<p class="muted">' + esc(t("promoScore")) + ': ' +
        c.promoScore + '/10</p>' : '') +
      '<div class="row-btns">' +
      (c.promoRetry ? '<button class="btn" data-action="promo-exam">🎓 ' +
        esc(t("promoRetry")) + '</button>' : '') +
      (c.showReview ? '<button class="btn" data-action="celebrate-review">❤️ ' + esc(t("reviewMistakes")) + '</button>' : '') +
      '<button class="btn' + (c.showReview ? " secondary" : "") + '" data-action="celebrate-path">' + esc(t("continueBtn")) + '</button>' +
      '</div></div></div>';
    return html;
  }

  /* ---------------- league ---------------- */
  function renderLeague() {
    var p = prog();
    var LG = window.LEAGUE;
    /* Signed in + online: real registered scouts in this section.
       Otherwise the simulated on-device league, labelled as such. */
    var realRows = window.TAMIM_AUTH ? window.TAMIM_AUTH.realLeagueRows() : null;
    var isReal = !!(realRows && realRows.length);
    var rows = isReal ? realRows.map(function (r) {
      return { id: r.uid, name: r.name, avatar: "⚜️", me: r.me,
        xp: r.xp, rank: r.rank };
    }) : leagueStandings(p, p.weekKey, LG.dayIndexFor(new Date()));
    var me = rows.filter(function (r) { return r.me; })[0] || rows[0];
    if (me.rank === 1 && p.weeklyXp > 0 && !p.leagueFirst) { p.leagueFirst = true; save(); }
    var left = weekTimeLeft();
    var tiers = [
      { icon: "🥉", name: t("tierBronze") }, { icon: "🥈", name: t("tierSilver") },
      { icon: "🥇", name: t("tierGold") }
    ];
    var tier = tiers[Math.max(0, Math.min(2, p.tier || 0))];
    var medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
    var html = topbar() + '<div class="main"><h2>🏆 ' + esc(t("leagueTitle")) + '</h2>' +
      '<p class="muted">' + esc(isReal ? t("leagueReal")
        : (window.TAMIM_AUTH && window.TAMIM_AUTH.isSignedIn()
            ? t("leagueLoadingReal") : t("leagueSimulated"))) + '</p>' +
      '<div class="league-meta"><span class="league-chip">' + tier.icon + ' ' + esc(t("leagueTier")) + ' ' + esc(tier.name) + '</span>' +
      '<span class="league-chip">⏳ ' + esc(t("weekEndsIn")) + ' ' + left.days + ' ' + esc(t("daysWord")) +
      ' ' + left.hours + ' ' + esc(t("hoursWord")) + '</span>' +
      (p.lastWeekRank ? '<span class="league-chip">📊 ' + esc(t("lastWeekRank")) + ': #' + p.lastWeekRank + '</span>' : '') +
      '</div>' + dailyCard() +
      '<div class="league-summary"><span>' + esc(t("yourRank")) + ': <b>#' + me.rank + '</b> · ⭐ ' +
      p.weeklyXp + ' ' + esc(t("weeklyXp")) + '</span><span class="muted">' +
      (me.rank === 1 || !rows[me.rank - 2] ? esc(t("rankOne"))
        : esc(t("xpToOvertake")
            .replace("{n}", String(rows[me.rank - 2].xp - p.weeklyXp + 1))
            .replace("{name}", typeof rows[me.rank - 2].name === "string"
              ? rows[me.rank - 2].name : L(rows[me.rank - 2].name)))) +
      '</span></div><div class="league-list">';
    rows.forEach(function (row) {
      if (row.rank === 1) html += '<div class="zone-label up">' + esc(t("promotionZone")) + '</div>';
      if (!isReal && row.rank === 8) html += '<div class="zone-label down">' + esc(t("demotionZone")) + '</div>';
      var zone = row.rank <= 3 ? " zone-up"
        : (!isReal && row.rank >= 8 ? " zone-down" : "");
      html += '<div class="league-row' + zone + (row.me ? " me" : "") + '">' +
        '<span class="league-rank">' + (medals[row.rank] || row.rank) + '</span>' +
        '<span class="league-avatar">' + row.avatar + '</span>' +
        '<span class="league-name">' + esc(row.me
          ? (isReal && typeof row.name === "string" && row.name
              ? row.name + " (" + t("you") + ")" : t("you"))
          : (typeof row.name === "string" ? row.name : L(row.name))) + '</span>' +
        '<span class="league-xp">⭐ ' + row.xp + '</span></div>';
    });
    return html + '</div></div>' + bottomNav();
  }

  /* ---------------- badges & profile ---------------- */
  function badgeDefs(p) {
    var lessons = Object.keys(p.completed).length;
    var acts = Object.keys(p.activities).length;
    var stars = Object.keys(p.activities).reduce(function (sum, k) { return sum + (p.activities[k] || 0); }, 0);
    return [
      { icon: "🌱", name: { ar: "أول خطوة", en: "First Step" }, desc: { ar: "أنهِ أول درس", en: "Finish your first lesson" }, got: lessons >= 1 },
      { icon: "📚", name: { ar: "متعلم نشيط", en: "Keen Learner" }, desc: { ar: "أنهِ 5 دروس", en: "Finish 5 lessons" }, got: lessons >= 5 },
      { icon: "🏆", name: { ar: "بطل المسار", en: "Path Champion" }, desc: { ar: "أنهِ كل الدروس الـ12", en: "Finish all 12 lessons" }, got: lessons >= 12 },
      { icon: "👑", name: { ar: "ملك التحدي", en: "Challenge Royalty" }, desc: { ar: "أنهِ التحدي الأخير", en: "Finish the final challenge" }, got: !!p.finalDone },
      { icon: "⭐", name: { ar: "جامع النقاط", en: "XP Collector" }, desc: { ar: "اجمع 100 نقطة XP", en: "Earn 100 XP" }, got: p.xp >= 100 },
      { icon: "🌟", name: { ar: "نجم الكشافة", en: "Scout Star" }, desc: { ar: "اجمع 300 نقطة XP", en: "Earn 300 XP" }, got: p.xp >= 300 },
      { icon: "🔥", name: { ar: "سلسلة مشتعلة", en: "On Fire" }, desc: { ar: "سلسلة 3 أيام", en: "3-day streak" }, got: p.streak >= 3 },
      { icon: "💎", name: { ar: "أسبوع كامل", en: "Full Week" }, desc: { ar: "سلسلة 7 أيام", en: "7-day streak" }, got: p.streak >= 7 },
      { icon: "🏕️", name: { ar: "مغامر المخيم", en: "Camp Adventurer" }, desc: { ar: "أنهِ أول نشاط", en: "Finish your first activity" }, got: acts >= 1 },
      { icon: "🧭", name: { ar: "خبير النشاطات", en: "Activity Expert" }, desc: { ar: "أنهِ النشاطات الـ45 كلها", en: "Finish all 45 activities" }, got: acts >= 45 },
      { icon: "🎖️", name: { ar: "جامع الشارات", en: "Badge Collector" }, desc: { ar: "افتح 15 شارة نشاطات", en: "Unlock 15 activity badges" }, got: acts >= 15 },
      { icon: "🥇", name: { ar: "بطل الشارات الذهبية", en: "Golden Badge Champion" }, desc: { ar: "احصل على 20 شارة ذهبية (3 نجوم)", en: "Earn 20 gold badges (3 stars)" }, got: goldBadges(p) >= 20 },
      { icon: "✨", name: { ar: "جامع النجوم", en: "Star Collector" }, desc: { ar: "اجمع 45 نجمة في النشاطات", en: "Collect 45 activity stars" }, got: stars >= 45 },
      { icon: "❤️", name: { ar: "بطل المراجعة", en: "Review Hero" }, desc: { ar: "صحّح 5 أخطاء في المراجعة", en: "Fix 5 mistakes in review" }, got: p.reviewsCleared >= 5 },
      { icon: "🎁", name: { ar: "صياد الكنوز", en: "Treasure Hunter" }, desc: { ar: "افتح صندوق كنز", en: "Open a treasure chest" }, got: Object.keys(p.chests).length >= 1 },
      { icon: "🌐", name: { ar: "ثنائي اللغة", en: "Bilingual Scout" }, desc: { ar: "بدّل لغة اللعبة", en: "Switch the game language" }, got: !!state.langToggled },
      { icon: "🌅", name: { ar: "بطل التحدي اليومي", en: "Daily Challenger" }, desc: { ar: "أنهِ أول تحدي يومي", en: "Finish your first daily challenge" }, got: (p.dailyCount || 0) >= 1 },
      { icon: "📅", name: { ar: "أسبوع من التحديات", en: "Week of Challenges" }, desc: { ar: "أنهِ 7 تحديات يومية", en: "Finish 7 daily challenges" }, got: (p.dailyCount || 0) >= 7 },
      { icon: "🏆", name: { ar: "نجم الصدارة", en: "League Star" }, desc: { ar: "أنهِ أسبوعاً في المراكز الثلاثة الأولى أو تصدّر الدوري", en: "Finish a week in the top 3 or reach rank 1" }, got: !!(p.leagueTop3 || p.leagueFirst) },
      { icon: "🗺️", name: { ar: "مستكشف الولايات", en: "Wilaya Explorer" }, desc: { ar: "اجمع طوابع 10 ولايات في خريطة الجزائر", en: "Collect 10 wilaya stamps on the Algeria map" }, got: stampCount(p) >= 10 },
      { icon: "🏅", name: { ar: "جامع الولايات", en: "Wilaya Collector" }, desc: { ar: "اجمع طوابع الولايات الـ58 كلها", en: "Collect all 58 wilaya stamps" }, got: WILAYAS.length > 0 && stampCount(p) >= WILAYAS.length },
      { icon: "📚", name: { ar: "قارئ الموسوعة", en: "Encyclopedia Reader" }, desc: { ar: "اقرأ 10 مقالات في الموسوعة الكشفية", en: "Read 10 scout encyclopedia entries" }, got: Object.keys(p.encRead || {}).length >= 10 }
    ];
  }
  function renderBadges() {
    var p = prog();
    var earned = ACTIVITIES.filter(function (a) { return (p.activities[a.id] || 0) > 0; }).length;
    var html = topbar() + '<div class="main"><h2>🎖️ ' + esc(t("activityBadges")) + '</h2>' +
      '<p class="muted">' + esc(t("activityBadgesSub")) + '</p>' +
      '<div class="league-summary"><span>' + esc(t("badgesEarned")) + ': <b>' + earned + '/' +
      ACTIVITIES.length + '</b></span></div><div class="badge-grid">';
    ACTIVITIES.forEach(function (a) {
      var tier = badgeTier(p.activities[a.id] || 0);
      html += '<div class="badge tier-' + tier + (tier === 0 ? " locked" : "") + '">' +
        '<div class="ico">' + a.badge.icon + '</div>' +
        '<div class="name">' + esc(L(a.badge.name)) + '</div>' +
        '<div class="stars">' + starsText(p.activities[a.id] || 0) + '</div>' +
        '<div class="tier-chip tier-' + tier + '">' + esc(tierName(tier)) + '</div>' +
        (tier === 0 ? '<div class="desc">' + esc(t("howToEarnBadge").replace("{name}", L(a.name))) + '</div>' : '') +
        '</div>';
    });
    html += '</div><h2 style="margin-top:26px">🏅 ' + esc(t("achievementsTitle")) + '</h2>' +
      '<p class="muted">' + esc(t("badgesSub")) + '</p><div class="badge-grid">';
    badgeDefs(p).forEach(function (b) {
      html += '<div class="badge' + (b.got ? "" : " locked") + '"><div class="ico">' + b.icon + '</div>' +
        '<div class="name">' + esc(L(b.name)) + '</div><div class="desc">' + esc(L(b.desc)) + '</div></div>';
    });
    return html + '</div></div>' + bottomNav();
  }
  function aboutCardHtml() {
    return '<div class="about-card"><div class="about-fleur">⚜️</div>' +
      '<h3>' + esc(t("aboutTitle")) + '</h3>' +
      '<p class="about-design">' + esc(t("creditDesign")) + '</p>' +
      '<p class="about-name">' + esc(t("creditName")) + '</p>' +
      '<p class="about-address">📍 ' + esc(t("creditAddress")) + '</p>' +
      '<p class="about-rights">' + esc(t("creditRights")) + ' 2026</p></div>';
  }
  function creditFooterHtml() {
    return '<footer class="credit-footer">⚜️ ' + esc(t("creditFooter")) + '</footer>';
  }

  /* ---------------- installable app (PWA) ---------------- */
  var deferredInstall = null; // captured beforeinstallprompt event
  function isStandalone() {
    try {
      return (window.matchMedia &&
        window.matchMedia("(display-mode: standalone)").matches) ||
        window.navigator.standalone === true || !!state.installed;
    } catch (e) { return !!state.installed; }
  }
  function isIosDevice() {
    var ua = (window.navigator && window.navigator.userAgent) || "";
    return /iPhone|iPad|iPod/.test(ua) ||
      (/Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1);
  }
  function installBannerHtml(force) {
    if (isStandalone())
      return force ? '<div class="install-banner done"><span class="ico">📲</span>' +
        '<span class="install-text">' + esc(t("installDone")) + '</span></div>' : "";
    if (!force && state.installDismissed) return "";
    var canPrompt = !!deferredInstall;
    if (!force && !canPrompt && !isIosDevice()) return "";
    var html = '<div class="install-banner"><span class="ico">📲</span>' +
      '<span class="install-text"><strong>' + esc(t("installTitle")) + '</strong><br>' +
      '<span class="s">' + esc(t("installSub")) + '</span>';
    if (!canPrompt && isIosDevice())
      html += '<br><span class="s">' + esc(t("installIos")) + '</span>';
    html += '</span>';
    if (canPrompt)
      html += '<button class="btn small" data-action="install-app">' +
        esc(t("installBtn")) + '</button>';
    if (!force)
      html += '<button class="install-x" data-action="install-dismiss" aria-label="' +
        esc(t("installDismiss")) + '">✕</button>';
    return html + '</div>';
  }
  if (window.addEventListener) {
    window.addEventListener("beforeinstallprompt", function (e) {
      if (e.preventDefault) e.preventDefault();
      deferredInstall = e;
      if (!state.installTamimSaid && !state.installDismissed) {
        state.installTamimSaid = true; save();
        setTimeout(function () {
          tamimSay({ kind: "text", text: t("installTamim") }, "wave", 8000,
            { speak: false });
        }, 2500);
      }
      render(true);
    });
    window.addEventListener("appinstalled", function () {
      deferredInstall = null; state.installed = true; save(); render(true);
    });
  }
  function renderProfile() {
    var s = section(), p = prog();
    var html = topbar() + '<div class="main"><div class="profile-head">' + mascot(100) +
      '<h2>' + esc(L(s.name)) + '</h2><p class="muted">' + esc(L(s.ages)) + '</p></div>' +
      '<div class="stat-grid">' +
      '<div class="stat-box"><div class="v">⭐ ' + p.xp + '</div><div class="l">' + esc(t("totalXp")) + '</div></div>' +
      '<div class="stat-box"><div class="v">💎 ' + p.gems + '</div><div class="l">' + esc(t("totalGems")) + '</div></div>' +
      '<div class="stat-box"><div class="v">🔥 ' + p.streak + '</div><div class="l">' + esc(t("currentStreak")) + '</div></div>' +
      '<div class="stat-box"><div class="v">📚 ' + Object.keys(p.completed).length + '/' + lessonCount(s) + '</div><div class="l">' + esc(t("lessonsDone")) + '</div></div>' +
      '<div class="stat-box"><div class="v">❤️ ' + p.hearts + '/' + MAX_HEARTS + '</div><div class="l">' + esc(t("heartsTitle")) + '</div></div>' +
      '<div class="stat-box"><div class="v">📝 ' + p.mistakes.length + '</div><div class="l">' + esc(t("mistakesWaiting")) + '</div></div>' +
      '<div class="stat-box"><div class="v">🏆 ' + (p.weeklyXp || 0) + '</div><div class="l">' + esc(t("weeklyXp")) + '</div></div>' +
      '<div class="stat-box"><div class="v">🌅 ' + (p.dailyCount || 0) + '</div><div class="l">' + esc(t("dailyChallenge")) + '</div></div>' +
      '</div>' + seasonEntryCardHtml() + storyEntryCardHtml() + promiseEntryCardHtml() + leaderEntryCardHtml() + promotionCardHtml() +
      (window.TAMIM_AUTH ? window.TAMIM_AUTH.cardHtml() : "") +
      voiceSettingsHtml() + aboutCardHtml() + installBannerHtml(true) + '<div class="row-btns">' +
      '<button class="btn" data-action="hearts-review">❤️ ' + esc(t("reviewMistakes")) + '</button>' +
      '<button class="btn secondary" data-action="change-section">🔄 ' + esc(t("changeSection")) + '</button>' +
      '<button class="btn secondary" data-action="sound-toggle">' + esc(state.sound ? t("soundOn") : t("soundOff")) + '</button>' +
      '<button class="btn danger" data-action="reset">🗑️ ' + esc(t("resetSection")) + '</button>' +
      '</div></div>' + bottomNav();
    return html;
  }

  /* ---------------- activities ---------------- */
  function activityById(id) {
    for (var i = 0; i < ACTIVITIES.length; i++) if (ACTIVITIES[i].id === id) return ACTIVITIES[i];
    return null;
  }
  function starsText(n) {
    var out = "";
    for (var i = 1; i <= 3; i++) out += i <= n ? "★" : '<span class="off">★</span>';
    return out;
  }
  /* Activity proficiency badges: tier comes from best stars in this
     section, so badges apply retroactively to saved progress. */
  function badgeTier(stars) { return Math.max(0, Math.min(3, stars || 0)); }
  function tierName(tier) {
    return t(["tierLocked", "tierBronzeBadge", "tierSilverBadge", "tierGoldBadge"][badgeTier(tier)]);
  }
  function goldBadges(p) {
    return ACTIVITIES.filter(function (a) { return (p.activities[a.id] || 0) >= 3; }).length;
  }
  function renderActivities() {
    var p = prog();
    var cats = [["all", t("catAll")], ["camp", t("catCamp")], ["nature", t("catNature")],
      ["safety", t("catSafety")], ["hobbies", t("catHobbies")]];
    var html = topbar() + '<div class="main"><h2>🏕️ ' + esc(t("activitiesTitle")) + '</h2>' +
      '<p class="muted">' + esc(t("activitiesSub")) + '</p>' +
      '<button class="anthems-banner" data-action="anthems-open">' +
      '<span class="ico">🎵</span><span class="txt"><b>' + esc(t("anthemsTitle")) + '</b>' +
      '<small>' + esc(t("anthemsBannerSub")) + '</small></span><span class="go">›</span></button>' +
      '<button class="anthems-banner map-banner" data-action="map-open">' +
      '<span class="ico">🗺️</span><span class="txt"><b>' + esc(t("mapTitle")) + '</b>' +
      '<small>' + esc(t("mapBannerSub")) + ' · ' + stampCount(p) + '/' + WILAYAS.length +
      '</small></span><span class="go">›</span></button>' +
      '<button class="anthems-banner enc-banner" data-action="enc-open">' +
      '<span class="ico">📚</span><span class="txt"><b>' + esc(t("encTitle")) + '</b>' +
      '<small>' + esc(t("encBannerSub")) + '</small></span><span class="go">›</span></button>' +
      '<button class="anthems-banner patrol-banner" data-action="patrol-open">' +
      '<span class="ico">🏆</span><span class="txt"><b>' + esc(t("patrolTitle")) + '</b>' +
      '<small>' + esc(t("patrolBannerSub")) +
      (p.patrol ? ' · ' + esc(p.patrol.emblem + " " + p.patrol.name) : '') +
      '</small></span><span class="go">›</span></button>' +
      '<button class="anthems-banner certs-banner" data-action="certs-open">' +
      '<span class="ico">🎓</span><span class="txt"><b>' + esc(t("certsTitle")) + '</b>' +
      '<small>' + esc(t("certsBannerSub")) + '</small></span><span class="go">›</span></button>' +
      '<button class="anthems-banner tools-banner" data-action="tools-open">' +
      '<span class="ico">🧭</span><span class="txt"><b>' + esc(t("toolsTitle")) + '</b>' +
      '<small>' + esc(t("toolsBannerSub")) + '</small></span><span class="go">›</span></button>' +
      '<div class="chip-row">';
    cats.forEach(function (c) {
      html += '<button class="chip' + (actFilter === c[0] ? " active" : "") +
        '" data-action="act-filter" data-cat="' + c[0] + '">' + esc(c[1]) + '</button>';
    });
    html += '</div><div class="activity-grid">';
    ACTIVITIES.forEach(function (a) {
      if (actFilter !== "all" && a.category !== actFilter) return;
      var tier = badgeTier(p.activities[a.id] || 0);
      html += '<button class="activity-card" data-action="activity-open" data-id="' + a.id + '">' +
        '<div class="ico">' + a.icon + '</div><div class="name">' + esc(L(a.name)) + '</div>' +
        '<div class="stars">' + starsText(p.activities[a.id] || 0) + '</div>' +
        '<div class="card-badge tier-' + tier + '">' + a.badge.icon + ' ' + esc(L(a.badge.name)) +
        (tier > 0 ? ' · ' + esc(tierName(tier)) : '') + '</div></button>';
    });
    return html + '</div></div>' + bottomNav();
  }
  function startActivity(id) {
    var a = activityById(id);
    activity = { id: id, errors: 0, idx: 0, selected: -1, checked: false, lastWhy: null,
      currentQ: null,
      phase: (a.learn || id === "morse" || id === "semaphore") ? "learn" : "play",
      doneSteps: [], stepOrder: [], packSelected: {}, rounds: [] };
    if (a.steps) activity.stepOrder = shuffle(a.steps.map(function (_, i) { return i; }));
    if (id === "morse") {
      var entries = a.letters.concat([a.sos]);
      var picked = shuffle(a.letters);
      var mRounds = [];
      function morseRound(entry, type) {
        var others = shuffle(entries.filter(function (x) { return x.letter !== entry.letter; })).slice(0, 3);
        var opts = shuffle([entry].concat(others)).map(function (x) {
          return type === "decode" ? x.letter : x.code;
        });
        return { type: type, letter: entry.letter, code: entry.code, options: opts,
          correct: opts.indexOf(type === "decode" ? entry.letter : entry.code) };
      }
      mRounds.push(morseRound(a.sos, "decode"));
      picked.slice(0, 4).forEach(function (e) { mRounds.push(morseRound(e, "decode")); });
      picked.slice(4, 7).forEach(function (e) { mRounds.push(morseRound(e, "encode")); });
      activity.rounds = shuffle(mRounds);
    }
    if (a.bins && a.items) { // sorting game: one round per item, choose its bin
      activity.rounds = shuffle(a.items).map(function (item) {
        return { item: item, correct: item.bin };
      });
    }
    if (id === "semaphore") {
      activity.rounds = shuffle(a.letters).slice(0, 7).map(function (entry) {
        var others = shuffle(a.letters.filter(function (x) { return x.letter !== entry.letter; })).slice(0, 3);
        var opts = shuffle([entry].concat(others)).map(function (x) { return x.letter; });
        return { entry: entry, options: opts, correct: opts.indexOf(entry.letter) };
      });
    }
    if (id === "compass") {
      var dirs = shuffle(a.directions);
      var rounds = [];
      dirs.slice(0, 4).forEach(function (d) { rounds.push({ type: "tap", dir: d.id }); });
      dirs.slice(4, 8).forEach(function (d) {
        var others = shuffle(a.directions.filter(function (x) { return x.id !== d.id; })).slice(0, 3);
        rounds.push({ type: "name", dir: d.id, options: shuffle([d.id].concat(others.map(function (x) { return x.id; }))) });
      });
      activity.rounds = shuffle(rounds);
    }
    view = "activity"; render();
  }
  function finishActivity() {
    if (!activity) return;
    var p = prog();
    var stars = activity.errors === 0 ? 3 : activity.errors <= 2 ? 2 : 1;
    var prevBest = p.activities[activity.id] || 0;
    var isNewBest = stars > prevBest;
    if (isNewBest) p.activities[activity.id] = stars;
    var xpGain = 10 + stars * 5;
    var gemGain = isNewBest ? stars * 5 : 2;
    addXp(p, xpGain); p.gems += gemGain;
    touchStreak(p);
    weekStat(p, "activities");
    var actDef = activityById(activity.id);
    var newTier = badgeTier(Math.max(prevBest, stars));
    celebrate = { title: t("activityComplete") + (isNewBest ? " " + t("newBest") : ""),
      xp: xpGain, gems: gemGain, accuracy: stars * 33 + (stars === 3 ? 1 : 0),
      streak: p.streak, hearts: p.hearts, showReview: false, stars: stars,
      badge: newTier > badgeTier(prevBest)
        ? { icon: actDef.badge.icon, name: actDef.badge.name, tier: newTier,
            upgraded: badgeTier(prevBest) > 0 }
        : null };
    tamim.pending = celebrate.badge ? "badge" : "activityDone";
    activity = null; view = "celebrate"; save(); sound("complete"); render();
  }
  function knotSvg(kind) {
    var rope = 'stroke="#b45309" stroke-width="7" fill="none" stroke-linecap="round"';
    var rope2 = 'stroke="#d97706" stroke-width="7" fill="none" stroke-linecap="round"';
    var inner = "";
    if (kind === "reef") inner = '<path d="M15 35 Q50 15 85 35" ' + rope + '/><path d="M15 65 Q50 85 85 65" ' + rope2 + '/><path d="M38 30 Q50 50 62 70" ' + rope + '/><path d="M62 30 Q50 50 38 70" ' + rope2 + '/>';
    else if (kind === "bowline") inner = '<circle cx="62" cy="42" r="24" ' + rope + '/><path d="M45 60 Q30 85 12 88" ' + rope2 + '/><path d="M62 66 L62 90" ' + rope + '/>';
    else if (kind === "clove") inner = '<rect x="44" y="8" width="12" height="84" rx="5" fill="#92400e"/><path d="M14 32 Q50 18 86 32" ' + rope + '/><path d="M14 62 Q50 48 86 62" ' + rope2 + '/><path d="M30 24 L70 70" ' + rope + '/>';
    else if (kind === "figure8") inner = '<path d="M50 8 Q78 30 50 50 Q22 70 50 92" ' + rope + '/><path d="M50 8 Q22 30 50 50 Q78 70 50 92" ' + rope2 + '/>';
    else if (kind === "arrow") inner = '<g fill="#9ca3af"><circle cx="18" cy="50" r="8"/><circle cx="38" cy="50" r="8"/><circle cx="58" cy="50" r="8"/><circle cx="74" cy="34" r="8"/><circle cx="74" cy="66" r="8"/></g>';
    else if (kind === "cross") inner = '<path d="M25 20 L75 80 M75 20 L25 80" stroke="#92400e" stroke-width="9" stroke-linecap="round"/>';
    else if (kind === "circle") inner = '<g fill="#9ca3af"><circle cx="50" cy="16" r="8"/><circle cx="80" cy="34" r="8"/><circle cx="80" cy="68" r="8"/><circle cx="50" cy="86" r="8"/><circle cx="20" cy="68" r="8"/><circle cx="20" cy="34" r="8"/><circle cx="50" cy="51" r="7" fill="#dc2626"/></g>';
    else if (kind === "three") inner = '<g fill="#9ca3af"><circle cx="22" cy="50" r="10"/><circle cx="50" cy="50" r="10"/><circle cx="78" cy="50" r="10"/></g>';
    else if (kind === "split") inner = '<g fill="#9ca3af"><circle cx="14" cy="50" r="8"/><circle cx="34" cy="50" r="8"/><circle cx="54" cy="34" r="8"/><circle cx="54" cy="66" r="8"/><circle cx="76" cy="22" r="8"/><circle cx="76" cy="78" r="8"/></g>';
    return '<svg width="100" height="100" viewBox="0 0 100 100" aria-hidden="true">' + inner + '</svg>';
  }
  function fireScene(doneCount) {
    var stones = "", i, angle;
    if (doneCount >= 2) {
      for (i = 0; i < 9; i++) {
        angle = (i / 9) * Math.PI * 2;
        stones += '<circle cx="' + (150 + Math.cos(angle) * 62) + '" cy="' + (128 + Math.sin(angle) * 17) + '" r="10" fill="#9ca3af"/>';
      }
    }
    var twigs = doneCount >= 4 ? '<path d="M118 132 L150 92 L182 132 M128 132 L150 100 L172 132" stroke="#92400e" stroke-width="7" fill="none" stroke-linecap="round"/>' : "";
    var logs = doneCount >= 6 ? '<path d="M112 140 L188 128 M112 128 L188 140" stroke="#78350f" stroke-width="11" stroke-linecap="round"/>' : "";
    var flame = "";
    if (doneCount >= 5 && doneCount < 8) {
      var h = doneCount === 5 ? 34 : doneCount === 6 ? 52 : 66;
      flame = '<path d="M150 ' + (132 - h) + ' Q172 ' + (132 - h / 2) + ' 162 130 Q150 140 138 130 Q128 ' + (132 - h / 2) + ' 150 ' + (132 - h) + ' Z" fill="#f97316"/>' +
        '<path d="M150 ' + (132 - h * 0.62) + ' Q162 ' + (132 - h * 0.3) + ' 156 130 Q150 136 144 130 Q138 ' + (132 - h * 0.3) + ' 150 ' + (132 - h * 0.62) + ' Z" fill="#facc15"/>';
    }
    var out = doneCount >= 8 ? '<text x="150" y="92" font-size="34" text-anchor="middle">💨</text><text x="212" y="140" font-size="30">🪣</text>' : "";
    var bucket = doneCount >= 3 && doneCount < 8 ? '<text x="212" y="140" font-size="30">🪣</text>' : "";
    return '<svg width="300" height="165" viewBox="0 0 300 165" style="max-width:100%" aria-hidden="true">' +
      '<circle cx="262" cy="30" r="15" fill="#fef9c3"/><text x="26" y="42" font-size="26">⭐</text><text x="60" y="24" font-size="18">⭐</text>' +
      '<rect x="0" y="132" width="300" height="33" fill="#166534"/>' +
      '<text x="8" y="132" font-size="44">🌲</text><text x="252" y="132" font-size="44">🌲</text>' +
      stones + twigs + logs + flame + bucket + out + '</svg>';
  }
  function codeDisplay(code) {
    return String(code).replace(/\./g, "·").replace(/-/g, "−");
  }
  function tentScene(doneCount) {
    var cleared = doneCount >= 2 ? '<ellipse cx="150" cy="140" rx="104" ry="15" fill="#a7f3d0"/>' : "";
    var sheet = doneCount >= 3 ? '<polygon points="62,146 238,146 218,132 82,132" fill="#0ea5e9" opacity="0.75"/>' : "";
    var poles = "";
    if (doneCount === 4) {
      poles = '<path d="M84 146 L150 66 L216 146 M104 146 L150 82 L196 146" stroke="#6b7280" stroke-width="5" fill="none" stroke-linecap="round"/>';
    }
    var body = "";
    if (doneCount >= 5) {
      body = '<polygon points="150,52 66,146 234,146" fill="#f97316"/>' +
        '<polygon points="150,52 150,146 234,146" fill="#ea580c"/>' +
        '<polygon points="150,92 124,146 176,146" fill="#7c2d12"/>' +
        '<polygon points="150,92 150,146 176,146" fill="#431407"/>';
    }
    var pegs = "";
    if (doneCount >= 6) {
      pegs = '<g stroke="#374151" stroke-width="5" stroke-linecap="round">' +
        '<path d="M66 146 L50 156"/><path d="M234 146 L250 156"/></g>' +
        '<circle cx="50" cy="156" r="4" fill="#374151"/><circle cx="250" cy="156" r="4" fill="#374151"/>';
    }
    var ropes = "";
    if (doneCount >= 7) {
      ropes = '<path d="M92 112 L40 150 M208 112 L260 150" stroke="#fef3c7" stroke-width="3"/>' +
        '<g stroke="#374151" stroke-width="5" stroke-linecap="round"><path d="M40 150 L30 160"/><path d="M260 150 L270 160"/></g>';
    }
    var check = doneCount >= 8 ? '<text x="238" y="52" font-size="34">✅</text><text x="30" y="140" font-size="30">🎒</text>' : "";
    var marker = doneCount >= 1 && doneCount < 3 ? '<text x="150" y="128" font-size="30" text-anchor="middle">📍</text>' : "";
    return '<svg width="300" height="175" viewBox="0 0 300 175" style="max-width:100%" aria-hidden="true">' +
      '<circle cx="262" cy="30" r="17" fill="#fde047"/>' +
      '<rect x="0" y="140" width="300" height="35" fill="#22c55e"/>' +
      '<text x="2" y="142" font-size="42">🌲</text><text x="256" y="142" font-size="42">🌲</text>' +
      cleared + sheet + poles + body + ropes + pegs + marker + check + '</svg>';
  }
  function flagScene(doneCount, totalSteps) {
    var topY = 22, bottomY = 108;
    var frac = totalSteps > 1 ? Math.max(0, (doneCount - 3)) / (totalSteps - 3) : 0;
    if (doneCount >= totalSteps) frac = 1;
    var flagY = bottomY - (bottomY - topY) * Math.min(1, frac);
    var flag = "";
    if (doneCount >= 2) {
      flag = '<g>' +
        '<rect x="158" y="' + flagY + '" width="42" height="56" fill="#007a33"/>' +
        '<rect x="200" y="' + flagY + '" width="42" height="56" fill="#ffffff"/>' +
        '<defs><mask id="crescent-mask"><rect x="158" y="' + flagY + '" width="84" height="56" fill="#fff"/>' +
        '<circle cx="206" cy="' + (flagY + 28) + '" r="11" fill="#000"/></mask></defs>' +
        '<circle cx="200" cy="' + (flagY + 28) + '" r="14" fill="#d21034" mask="url(#crescent-mask)"/>' +
        '<polygon points="208,' + (flagY + 20) + ' 210.4,' + (flagY + 26.2) + ' 217,' + (flagY + 26.4) + ' 211.8,' + (flagY + 30.4) + ' 213.6,' + (flagY + 36.8) + ' 208,' + (flagY + 33.2) + ' 202.4,' + (flagY + 36.8) + ' 204.2,' + (flagY + 30.4) + ' 199,' + (flagY + 26.4) + ' 205.6,' + (flagY + 26.2) + '" fill="#d21034"/>' +
        '</g>';
    } else {
      flag = '<text x="196" y="150" font-size="30" text-anchor="middle">🇩🇿</text>';
    }
    var salute = doneCount >= 5 ? '<text x="52" y="158" font-size="30">🧑‍🤝‍🧑</text><text x="252" y="52" font-size="26">🎵</text>' : "";
    var rope = '<path d="M152 18 L152 150" stroke="#d6d3d1" stroke-width="2.5"/>';
    return '<svg width="300" height="185" viewBox="0 0 300 185" style="max-width:100%" aria-hidden="true">' +
      '<circle cx="36" cy="30" r="17" fill="#fde047"/>' +
      '<rect x="0" y="156" width="300" height="29" fill="#22c55e"/>' +
      '<rect x="146" y="14" width="7" height="146" rx="3" fill="#78716c"/>' +
      '<circle cx="149.5" cy="13" r="6" fill="#f59e0b"/>' +
      '<rect x="128" y="156" width="44" height="10" rx="4" fill="#9ca3af"/>' +
      rope + flag + salute + '</svg>';
  }
  function semaphoreSvg(arms) {
    var vec = { "6:00": [0, 1], "7:30": [-0.707, 0.707], "9:00": [-1, 0],
      "10:30": [-0.707, -0.707], "12:00": [0, -1], "1:30": [0.707, -0.707],
      "3:00": [1, 0], "4:30": [0.707, 0.707] };
    var cx = 60, cy = 52, len = 40;
    var armSvg = arms.map(function (pos) {
      var v = vec[pos] || [0, 1];
      var x = cx + v[0] * len, y = cy + v[1] * len;
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) +
        '" stroke="#374151" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="' + (x - 9).toFixed(1) + '" y="' + (y - 9).toFixed(1) +
        '" width="18" height="18" rx="3" fill="#dc2626" stroke="#fff" stroke-width="2"/>';
    }).join("");
    return '<svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="semaphore">' +
      '<circle cx="60" cy="30" r="13" fill="#f8e3b8"/>' +
      '<path d="M46 24 q14 -8 28 0 l-2 6 q-12 -5 -24 0 z" fill="#16a34a"/>' +
      '<line x1="60" y1="44" x2="60" y2="86" stroke="#16a34a" stroke-width="13" stroke-linecap="round"/>' +
      '<line x1="60" y1="86" x2="46" y2="112" stroke="#374151" stroke-width="8" stroke-linecap="round"/>' +
      '<line x1="60" y1="86" x2="74" y2="112" stroke="#374151" stroke-width="8" stroke-linecap="round"/>' +
      armSvg + '</svg>';
  }
  function compassSvg(highlightId, showLabels) {
    var a = activityById("compass");
    var angles = { N: -90, NE: -45, E: 0, SE: 45, S: 90, SW: 135, W: 180, NW: -135 };
    var shortAr = { N: "شمال", NE: "ش.شرق", E: "شرق", SE: "ج.شرق", S: "جنوب", SW: "ج.غرب", W: "غرب", NW: "ش.غرب" };
    var html = '<svg viewBox="0 0 300 300" role="img" aria-label="compass">' +
      '<circle cx="150" cy="150" r="138" fill="#fffbeb" stroke="#d97706" stroke-width="4"/>' +
      '<polygon points="150,52 162,150 150,140 138,150" fill="#dc2626"/>' +
      '<polygon points="150,248 162,150 150,160 138,150" fill="#9ca3af"/>' +
      '<circle cx="150" cy="150" r="12" fill="#374151"/>';
    a.directions.forEach(function (d) {
      var rad = angles[d.id] * Math.PI / 180;
      var x = 150 + Math.cos(rad) * 104, y = 150 + Math.sin(rad) * 104;
      var isHi = d.id === highlightId;
      html += '<g class="compass-point" data-action="compass-point" data-id="' + d.id + '">' +
        '<circle cx="' + x + '" cy="' + y + '" r="29" ' + (isHi ? 'style="fill:#fef9c3;stroke:#f59e0b;stroke-width:3"' : "") + '/>' +
        '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="' + (lang() === "ar" ? 12 : 14) + '">' +
        esc(showLabels ? (lang() === "ar" ? shortAr[d.id] : d.id) : (isHi ? "؟" : "·")) + '</text></g>';
    });
    return html + '</svg>';
  }

  function activitySub(a) {
    if (a.sub) return L(a.sub);
    var key = a.id + "Sub";
    var val = t(key);
    return val === key ? "" : val;
  }
  function activityHeader(a, sub) {
    return '<div class="lesson-top"><button class="close-x" data-action="activity-close" aria-label="close">✕</button>' +
      '<h2 style="flex:1">' + a.icon + ' ' + esc(L(a.name)) + '</h2></div>' +
      '<div class="main">' + (sub ? '<p class="muted">' + esc(sub) + '</p>' : '');
  }
  function quizBlock(q, actionPrefix) {
    if (activity) activity.currentQ = q;
    var html = '<div style="display:flex;gap:10px;align-items:flex-start">' + mascot(64) +
      '<div class="question" style="flex:1">' + esc(L(q.q)) + '</div></div>' +
      voiceToolbar("activity") + '<div class="options">';
    q.options[lang()].forEach(function (opt, i) {
      var cls = "option";
      if (activity.checked && i === q.correct) cls += " correct";
      else if (activity.checked && i === activity.selected) cls += " wrong";
      else if (i === activity.selected) cls += " selected";
      html += '<button class="' + cls + '" data-action="' + actionPrefix + '-option" data-i="' + i + '\" data-letter=\"' + optionLetter(i) + '\"' +
        (activity.checked ? " disabled" : "") + '>' + esc(opt) + '</button>';
    });
    html += '</div>';
    if (!activity.checked) {
      html += '<div style="margin-top:20px"><button class="btn" data-action="' + actionPrefix + '-check"' +
        (activity.selected < 0 ? " disabled" : "") + '>' + esc(t("check")) + '</button></div>';
    } else {
      var wasCorrect = activity.selected === q.correct;
      html += '<div class="feedback ' + (wasCorrect ? "good" : "bad") + '">' +
        '<div class="headline">' + (wasCorrect ? "✅ " + esc(t("correct")) : "❌ " + esc(t("wrong"))) + '</div>';
      if (!wasCorrect) {
        html += '<div class="correct-answer">' + esc(t("correctAnswerIs")) + ' ' + esc(q.options[lang()][q.correct]) + '</div>';
        html += whyCard(L(q.why));
      }
      html += '<button class="btn" data-action="' + actionPrefix + '-continue">' + esc(t("continueBtn")) + '</button></div>';
    }
    return html;
  }
  function renderActivity() {
    var a = activityById(activity.id);
    var html = "";
    if (a.steps && activity.phase === "play") {
      html = activityHeader(a, activitySub(a));
      var scene = activity.id === "tent" ? tentScene(activity.doneSteps.length)
        : activity.id === "flag" ? flagScene(activity.doneSteps.length, a.steps.length)
        : activity.id === "fire" ? fireScene(activity.doneSteps.length)
        : '<div class="big-scene-ico">' + a.icon + '</div>' +
          '<div class="step-progress">' + activity.doneSteps.length + '/' + a.steps.length + '</div>';
      html += '<div class="scene' + (activity.id === "fire" ? "" : " day") + '">' + scene + '</div>';
      if (activity.lastWhy) html += whyCard(activity.lastWhy);
      html += '<div class="step-list">';
      activity.stepOrder.forEach(function (stepIdx) {
        var done = activity.doneSteps.indexOf(stepIdx) !== -1;
        html += '<button class="step-btn' + (done ? " done" : "") + '" data-action="order-step" data-i="' + stepIdx + '"' +
          (done ? " disabled" : "") + '>' + (done ? "✓ " : "") + esc(L(a.steps[stepIdx].text)) + '</button>';
      });
      html += '</div></div>';
    } else if (activity.id === "morse" && activity.phase === "learn") {
      html = activityHeader(a, t("morseSub"));
      html += '<div class="learn-grid">';
      a.letters.concat([a.sos]).forEach(function (entry) {
        html += '<div class="learn-card"><div class="morse-big">' + esc(entry.letter) + '</div>' +
          '<div class="morse-code">' + esc(codeDisplay(entry.code)) + '</div>' +
          (entry.note ? '<div class="use">' + esc(L(entry.note)) + '</div>' : "") +
          '<button class="btn secondary listen-btn" data-action="morse-play" data-code="' + esc(entry.code) + '">🔊 ' + esc(t("morseListen")) + '</button></div>';
      });
      html += '</div><button class="btn" data-action="activity-start-quiz">' + esc(t("startQuiz")) + '</button></div>';
    } else if (activity.id === "morse") {
      var mRound = activity.rounds[activity.idx];
      var mOpts = mRound.options.map(function (o) { return mRound.type === "encode" ? codeDisplay(o) : o; });
      var mQ = {
        q: { ar: mRound.type === "decode" ? window.I18N.ar.morseDecodeQ : window.I18N.ar.morseEncodeQ,
             en: mRound.type === "decode" ? window.I18N.en.morseDecodeQ : window.I18N.en.morseEncodeQ },
        options: { ar: mOpts, en: mOpts }, correct: mRound.correct,
        why: { ar: window.I18N.ar.morseWhy.replace("{letter}", mRound.letter).replace("{code}", codeDisplay(mRound.code)),
               en: window.I18N.en.morseWhy.replace("{letter}", mRound.letter).replace("{code}", codeDisplay(mRound.code)) }
      };
      html = activityHeader(a, "");
      html += '<div class="morse-display">' +
        (mRound.type === "decode"
          ? '<div class="morse-code">' + esc(codeDisplay(mRound.code)) + '</div>' +
            '<button class="btn secondary listen-btn" data-action="morse-play" data-code="' + esc(mRound.code) + '">🔊 ' + esc(t("morseListen")) + '</button>'
          : '<div class="morse-big">' + esc(mRound.letter) + '</div>') +
        '</div>';
      html += quizBlock(mQ, "act") + '</div>';
    } else if (a.learn && activity.phase === "learn") {
      html = activityHeader(a, t("learnFirst"));
      html += '<div class="learn-grid">';
      a.learn.forEach(function (card) {
        html += '<div class="learn-card">' + (card.svg ? knotSvg(card.svg) : '<div class="learn-ico">' + (card.icon || a.icon) + '</div>') +
          '<div class="name">' + esc(L(card.name)) + '</div><div class="use">' + esc(L(card.use)) + '</div></div>';
      });
      html += '</div><button class="btn" data-action="activity-start-quiz">' + esc(t("startQuiz")) + '</button></div>';
    } else if (a.quiz && (activity.phase === "quiz" || activity.phase === "play")) {
      html = activityHeader(a, activity.id === "flag" ? t("flagQuizSub") : activity.phase === "play" ? activitySub(a) : "");
      if (activity.id === "flag") {
        html += '<div class="scene day">' + flagScene(a.steps.length, a.steps.length) + '</div>';
      }
      html += quizBlock(a.quiz[activity.idx], "act") + '</div>';
    } else if (activity.id === "semaphore" && activity.phase === "learn") {
      html = activityHeader(a, activitySub(a));
      html += '<div class="learn-grid">';
      a.letters.forEach(function (entry) {
        html += '<div class="learn-card">' + semaphoreSvg(entry.arms) +
          '<div class="name">' + esc(entry.letter) + '</div>' +
          '<div class="use">' + esc(entry.arms.join(" + ")) + '</div></div>';
      });
      html += '</div><button class="btn" data-action="activity-start-quiz">' + esc(t("startQuiz")) + '</button></div>';
    } else if (activity.id === "semaphore") {
      var sRound = activity.rounds[activity.idx];
      html = activityHeader(a, "");
      html += '<div class="morse-display">' + semaphoreSvg(sRound.entry.arms) + '</div>';
      var sQ = { q: { ar: window.I18N.ar.semaphoreQ, en: window.I18N.en.semaphoreQ },
        options: { ar: sRound.options, en: sRound.options }, correct: sRound.correct,
        why: { ar: "الحرف " + sRound.entry.letter + " ذراعاه عند " + sRound.entry.arms.join(" و") + " مثل عقارب الساعة.",
               en: "The letter " + sRound.entry.letter + " has its arms at " + sRound.entry.arms.join(" and ") + ", like clock hands." } };
      html += quizBlock(sQ, "act") + '</div>';
    } else if (a.bins && a.items) {
      var sortRound = activity.rounds[activity.idx];
      html = activityHeader(a, activitySub(a));
      html += '<div class="morse-display"><div class="sort-ico">' + sortRound.item.icon + '</div>' +
        '<div class="name" style="font-weight:800;font-size:20px">' + esc(L(sortRound.item.name)) + '</div></div>';
      var sortQ = { q: { ar: window.I18N.ar.sortSub, en: window.I18N.en.sortSub },
        options: { ar: a.bins.map(function (b) { return b.icon + " " + b.name.ar; }),
                   en: a.bins.map(function (b) { return b.icon + " " + b.name.en; }) },
        correct: sortRound.correct, why: sortRound.item.why };
      html += quizBlock(sortQ, "act") + '</div>';
    } else if (activity.id === "compass") {
      var round = activity.rounds[activity.idx];
      var target = a.directions.filter(function (d) { return d.id === round.dir; })[0];
      html = activityHeader(a, "");
      if (round.type === "tap") {
        activity.currentQ = { q: { ar: window.I18N.ar.tapDirection + ": " + target.name.ar,
            en: window.I18N.en.tapDirection + ": " + target.name.en },
          options: { ar: [], en: [] }, correct: 0, why: target.why };
        html += '<div class="question center">' + esc(t("tapDirection")) + ': <span style="color:var(--green-dark)">' + esc(L(target.name)) + '</span></div>' +
          voiceToolbar("activity");
        html += '<div class="compass-wrap">' + compassSvg(null, true) + '</div>';
        if (activity.lastWhy) {
          html += whyCard(activity.lastWhy);
          html += '<button class="btn" data-action="compass-continue">' + esc(t("continueBtn")) + '</button>';
        }
      } else {
        html += '<div class="question center">' + esc(t("whichDirection")) + '</div>';
        html += '<div class="compass-wrap">' + compassSvg(round.dir, false) + '</div>';
        var q = { q: { ar: t("whichDirection"), en: t("whichDirection") },
          options: { ar: [], en: [] }, correct: round.options.indexOf(round.dir),
          why: target.why };
        round.options.forEach(function (id) {
          var d = a.directions.filter(function (x) { return x.id === id; })[0];
          q.options.ar.push(d.name.ar); q.options.en.push(d.name.en);
        });
        html += quizBlock(q, "act");
      }
      html += '</div>';
    } else if (activity.id === "packing") {
      html = activityHeader(a, t("packSub"));
      activity.currentQ = { q: { ar: window.I18N.ar.packSub, en: window.I18N.en.packSub },
        options: { ar: a.items.map(function (it) { return it.name.ar; }),
                   en: a.items.map(function (it) { return it.name.en; }) },
        correct: 0, why: { ar: "", en: "" } };
      html += voiceToolbar("activity");
      html += '<div class="pack-grid">';
      a.items.forEach(function (item, i) {
        var cls = "pack-item";
        if (activity.checked) {
          var sel = !!activity.packSelected[i];
          if (sel && item.useful) cls += " good";
          else if (sel && !item.useful) cls += " bad";
          else if (!sel && item.useful) cls += " bad";
        } else if (activity.packSelected[i]) cls += " selected";
        html += '<button class="' + cls + '" data-action="pack-item" data-i="' + i + '"' +
          (activity.checked ? " disabled" : "") + '><span class="ico">' + item.icon + '</span>' + esc(L(item.name)) + '</button>';
      });
      html += '</div>';
      if (!activity.checked) {
        html += '<button class="btn" data-action="pack-check">' + esc(t("check")) + '</button>';
      } else {
        if (activity.packWhys && activity.packWhys.length) {
          activity.packWhys.forEach(function (w) { html += whyCard(w); });
        } else {
          html += '<div class="why-card">🎒 <b>' + esc(t("correct")) + '</b></div>';
        }
        html += '<button class="btn" data-action="pack-continue">' + esc(t("continueBtn")) + '</button>';
      }
      html += '</div>';
    }
    return html;
  }

  /* ---------------- anthems (readable + audible songs) ---------------- */
  function anthemById(id) {
    for (var i = 0; i < ANTHEMS.length; i++) if (ANTHEMS[i].id === id) return ANTHEMS[i];
    return null;
  }
  function renderAnthems() {
    var p = prog();
    var html = topbar() + '<div class="main"><h2>🎵 ' + esc(t("anthemsTitle")) + '</h2>' +
      '<p class="muted">' + esc(t("anthemsSub")) + '</p>';
    [["official", "anthemsOfficial"], ["original", "anthemsOriginal"]].forEach(function (g) {
      var songs = ANTHEMS.filter(function (song) { return song.group === g[0]; });
      if (!songs.length) return;
      html += '<h3 class="region-head">' + esc(t(g[1])) +
        ' <span class="region-count">' + songs.length + '</span></h3><div class="anthem-list">';
      songs.forEach(function (song) {
        var done = !!p.anthems[song.id];
        html += '<button class="anthem-card" data-action="anthem-open" data-id="' + song.id + '">' +
          '<span class="ico">' + song.icon + '</span><span class="txt">' +
          '<b>' + esc(L(song.title)) + '</b>' +
          '<small>' + esc(song.lines[lang()][0]) + '…</small>' +
          (done ? '<span class="song-chip">' + esc(t("songEarnedChip")) + '</span>' : '') +
          '</span><span class="go">›</span></button>';
      });
      html += '</div>';
    });
    return html + '</div>' + bottomNav();
  }
  function renderAnthem() {
    var p = prog(), song = anthemById(anthemId);
    if (!song) { view = "anthems"; return renderAnthems(); }
    var playing = !!(anthemSession && anthemSession.id === song.id);
    var html = topbar() + '<div class="main">' +
      '<button class="back-btn" data-action="anthems-open">' + esc(t("backToAnthems")) + '</button>' +
      '<div class="anthem-head"><div class="ico">' + song.icon + '</div>' +
      '<h2>' + esc(L(song.title)) + '</h2>' +
      '<p class="muted">' + esc(p.anthems[song.id] ? t("songEarnedChip") : t("songRewardHint")) + '</p></div>' +
      (song.occasion ? '<div class="card"><b>🎤 ' + esc(t("anthemOccasion")) + ':</b> ' +
        esc(L(song.occasion)) + '</div>' : '');
    if (playing) {
      html += '<button class="btn danger" data-action="anthem-stop">⏹ ' + esc(t("stopAudio")) + '</button>';
    } else {
      html += '<div class="anthem-controls">' +
        (song.melody ? '<button class="btn" data-action="anthem-melody">🎵 ' + esc(t("playMelody")) + '</button>' : '') +
        '<button class="btn' + (song.melody ? " secondary" : "") + '" data-action="anthem-read">🔊 ' + esc(t("readAloud")) + '</button></div>';
    }
    if (anthemMsg) html += '<div class="anthem-msg">' + esc(anthemMsg) + '</div>';
    html += '<div class="anthem-lyrics">';
    song.lines[lang()].forEach(function (line, i) {
      var active = playing && anthemSession.line === i;
      html += '<p class="anthem-line' + (active ? " active" : "") + '" data-line="' + i + '">' +
        esc(line) + '</p>';
    });
    return html + '</div></div>' + bottomNav();
  }
  function highlightAnthemLine(idx) {
    if (anthemSession) anthemSession.line = idx;
    try {
      var els = document.querySelectorAll(".anthem-line");
      for (var i = 0; i < els.length; i++) {
        if (els[i].classList) {
          if (i === idx) els[i].classList.add("active");
          else els[i].classList.remove("active");
        }
      }
    } catch (e) { /* highlight is decorative */ }
  }
  function stopAnthemAudio() {
    if (!anthemSession) return;
    var sess = anthemSession;
    anthemSession = null;
    (sess.timers || []).forEach(function (id) { clearTimeout(id); });
    (sess.oscs || []).forEach(function (o) { try { o.stop(); } catch (e) { /* already stopped */ } });
    if (sess.mode === "tts") {
      voice.speaking = false;
      if (window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
      }
      renderTamim();
    }
  }
  function finishAnthem(song) {
    var p = prog();
    anthemSession = null;
    voice.speaking = false;
    if (!p.anthems[song.id]) {
      p.anthems[song.id] = true;
      addXp(p, 5);
      touchStreak(p);
      anthemMsg = t("songRewardDone");
    } else {
      anthemMsg = t("songRewardAlready");
    }
    save();
    render(true);
  }
  function playAnthemMelody(song) {
    stopAnthemAudio();
    anthemMsg = null;
    if (!state.sound) { anthemMsg = t("soundMutedNote"); render(true); return; }
    var ctx;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      ctx = audioCtx;
      if (ctx.resume) ctx.resume();
    } catch (e) { anthemMsg = t("ttsUnavailable"); render(true); return; }
    var beat = 60 / (song.bpm || 96);
    var sess = { id: song.id, mode: "melody", line: 0, timers: [], oscs: [] };
    anthemSession = sess;
    var at = ctx.currentTime + 0.05;
    var elapsedMs = 50;
    song.melody.forEach(function (lineNotes, li) {
      var lineStartMs = elapsedMs;
      sess.timers.push(setTimeout(function () {
        if (anthemSession === sess) highlightAnthemLine(li);
      }, lineStartMs));
      lineNotes.forEach(function (note) {
        var freq = note[0], dur = note[1] * beat;
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle"; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.16, at + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, at + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(at); o.stop(at + dur + 0.02);
        sess.oscs.push(o);
        at += dur;
        elapsedMs += dur * 1000;
      });
      at += 0.18; elapsedMs += 180;
    });
    sess.timers.push(setTimeout(function () {
      if (anthemSession === sess) finishAnthem(song);
    }, elapsedMs + 60));
    render(true);
    highlightAnthemLine(0);
  }
  function readAnthemAloud(song) {
    stopAnthemAudio();
    stopSpeech(true); // keep the (just stopped) anthem session state
    voice.gesture = true;
    anthemMsg = null;
    if (!state.sound) { anthemMsg = t("soundMutedNote"); render(true); return; }
    var synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== "function") {
      anthemMsg = t("ttsUnavailable"); render(true); return;
    }
    var wantLang = lang() === "ar" ? "ar-DZ" : "en-US";
    refreshVoices();
    var picked = pickVoice(wantLang);
    if (voice.voices.length && !picked) {
      anthemMsg = t("ttsUnavailable"); render(true); return;
    }
    var lines = song.lines[lang()];
    var sess = { id: song.id, mode: "tts", line: 0, timers: [], oscs: [] };
    anthemSession = sess;
    voice.speaking = true;
    render(true);
    var speakLine = function (idx) {
      if (anthemSession !== sess) return;
      if (idx >= lines.length) { finishAnthem(song); return; }
      highlightAnthemLine(idx);
      tamimSay({ kind: "text", text: lines[idx] }, null, 0,
        { speak: false, keepBubble: true });
      var u = new window.SpeechSynthesisUtterance(cleanSpeechText(lines[idx]));
      u.lang = wantLang;
      u.rate = voiceRate() * 0.97;
      u.pitch = 1.12;
      if (picked) u.voice = picked;
      u.onstart = function () {
        if (anthemSession === sess) { voice.speaking = true; renderTamim(); }
      };
      u.onend = function () { speakLine(idx + 1); };
      u.onerror = function (ev) {
        if (anthemSession !== sess) return;
        if (ev && (ev.error === "canceled" || ev.error === "interrupted")) return;
        anthemSession = null;
        voice.speaking = false;
        anthemMsg = t("ttsUnavailable");
        render(true);
      };
      try { synth.speak(u); } catch (e) { u.onerror(); }
    };
    speakLine(0);
  }

  /* ---------------- scout map of Algeria (58 wilayas) ----------------
     Stamps, region bonuses, encyclopedia reads/favourites persist per
     section in prog() (p.wilayas, p.wilayaRegions, p.encRead, p.encFav),
     like activity stars and anthems. */
  function wilayaByNum(n) {
    for (var i = 0; i < WILAYAS.length; i++) if (WILAYAS[i].n === n) return WILAYAS[i];
    return null;
  }
  function regionById(id) {
    for (var i = 0; i < WILAYA_REGIONS.length; i++)
      if (WILAYA_REGIONS[i].id === id) return WILAYA_REGIONS[i];
    return null;
  }
  function stampCount(p) {
    return WILAYAS.filter(function (w) { return !!p.wilayas[w.n]; }).length;
  }
  function regionStamps(p, regionId) {
    var list = WILAYAS.filter(function (w) { return w.region === regionId; });
    var got = list.filter(function (w) { return !!p.wilayas[w.n]; }).length;
    return { got: got, total: list.length };
  }
  function mapMatches(w, q) {
    if (!q) return true;
    var hay = (w.name.ar + " " + w.name.en + " " + w.n + " " +
      w.landmark.ar + " " + w.landmark.en).toLowerCase();
    return hay.indexOf(q.toLowerCase()) !== -1;
  }
  function renderMap() {
    var p = prog();
    var got = stampCount(p);
    var html = topbar() + '<div class="main"><h2>🗺️ ' + esc(t("mapTitle")) + '</h2>' +
      '<p class="muted">' + esc(t("mapSub")) + '</p>' +
      '<div class="league-summary"><span>🏅 ' + esc(t("stampsCollected")) + ': <b>' +
      got + '/' + WILAYAS.length + '</b></span>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' +
      Math.round(got / WILAYAS.length * 100) + '%"></div></div></div>' +
      '<input class="search-input" type="search" data-search="map" value="' +
      esc(mapQuery) + '" placeholder="🔎 ' + esc(t("searchWilaya")) + '" aria-label="' +
      esc(t("searchWilaya")) + '">' +
      '<div class="chip-row"><button class="chip' + (mapFilter === "all" ? " active" : "") +
      '" data-action="map-filter" data-cat="all">' + esc(t("catAll")) + '</button>';
    WILAYA_REGIONS.forEach(function (r) {
      html += '<button class="chip' + (mapFilter === r.id ? " active" : "") +
        '" data-action="map-filter" data-cat="' + r.id + '">' + r.icon + ' ' +
        esc(L(r.name)) + '</button>';
    });
    html += '</div>';
    var anyShown = false;
    WILAYA_REGIONS.forEach(function (r) {
      if (mapFilter !== "all" && mapFilter !== r.id) return;
      var list = WILAYAS.filter(function (w) {
        return w.region === r.id && mapMatches(w, mapQuery.trim());
      });
      if (!list.length) return;
      anyShown = true;
      var rs = regionStamps(p, r.id);
      html += '<h3 class="region-head">' + r.icon + ' ' + esc(L(r.name)) +
        ' <span class="region-count">' + rs.got + '/' + rs.total + '</span></h3>' +
        '<div class="wilaya-grid">';
      list.forEach(function (w) {
        var has = !!p.wilayas[w.n];
        html += '<button class="wilaya-tile' + (has ? " stamped" : "") +
          '" data-action="wilaya-open" data-n="' + w.n + '">' +
          '<span class="w-num">' + w.n + '</span>' +
          '<span class="w-name">' + esc(L(w.name)) + '</span>' +
          '<span class="w-stamp">' + (has ? "🏅" : "🔒") + '</span></button>';
      });
      html += '</div>';
    });
    if (!anyShown) html += '<p class="muted center">' + esc(t("noResults")) + '</p>';
    return html + '</div>' + bottomNav();
  }
  /* 3-question mini-quiz generated from the wilaya's own data: its famous
     landmark (distractors are other wilayas' landmarks, picked by fixed
     offsets so the quiz is stable), its region and its official number.
     Pass = at least 2 of 3 (shared spec with the hosted Space). */
  function wilayaQuizQuestions(w) {
    var others = [7, 19, 31].map(function (off) {
      return WILAYAS[(w.n - 1 + off) % WILAYAS.length];
    });
    var landmarkOpts = others.map(function (o) { return o.landmark; });
    var pos = w.n % 4;
    landmarkOpts.splice(pos, 0, w.landmark);
    var regionOpts = WILAYA_REGIONS.map(function (r) { return r.name; });
    var regionCorrect = WILAYA_REGIONS.map(function (r) { return r.id; }).indexOf(w.region);
    var numOpts = [13, 27, 41].map(function (off) {
      return String(((w.n - 1 + off) % WILAYAS.length) + 1);
    });
    var numPos = (w.n + 1) % 4;
    numOpts.splice(numPos, 0, String(w.n));
    return [
      { q: { ar: t2("ar", "qLandmark", w), en: t2("en", "qLandmark", w) },
        options: { ar: landmarkOpts.map(function (o) { return o.ar; }),
                   en: landmarkOpts.map(function (o) { return o.en; }) },
        correct: pos,
        why: { ar: fill(window.I18N.ar.whyLandmark, w, "ar"),
               en: fill(window.I18N.en.whyLandmark, w, "en") } },
      { q: { ar: t2("ar", "qRegion", w), en: t2("en", "qRegion", w) },
        options: { ar: regionOpts.map(function (o) { return o.ar; }),
                   en: regionOpts.map(function (o) { return o.en; }) },
        correct: regionCorrect,
        why: { ar: fill(window.I18N.ar.whyRegion, w, "ar"),
               en: fill(window.I18N.en.whyRegion, w, "en") } },
      { q: { ar: t2("ar", "qNumber", w), en: t2("en", "qNumber", w) },
        options: { ar: numOpts.slice(), en: numOpts.slice() },
        correct: numPos,
        why: { ar: fill(window.I18N.ar.whyNumber, w, "ar"),
               en: fill(window.I18N.en.whyNumber, w, "en") } }
    ];
  }
  function fill(template, w, lg) {
    return String(template || "")
      .replace("{name}", w.name[lg])
      .replace("{landmark}", w.landmark[lg])
      .replace("{region}", regionById(w.region).name[lg])
      .replace("{number}", String(w.n));
  }
  function t2(lg, key, w) { return fill((window.I18N[lg] || {})[key], w, lg); }
  function startWilayaQuiz(n) {
    var w = wilayaByNum(n);
    if (!w) return;
    mapQuiz = { n: n, idx: 0, selected: -1, checked: false, correctCount: 0,
      questions: wilayaQuizQuestions(w), done: false, msg: null };
  }
  function renderWilaya() {
    var p = prog(), w = wilayaByNum(wilayaNum);
    if (!w) { view = "map"; return renderMap(); }
    var region = regionById(w.region);
    var has = !!p.wilayas[w.n];
    var html = topbar() + '<div class="main">' +
      '<button class="back-btn" data-action="map-open">‹ ' + esc(t("backToMap")) + '</button>' +
      '<div class="wilaya-head"><div class="w-big-num">' + w.n + '</div>' +
      '<h2>' + esc(t("wilayaWord")) + ' ' + esc(L(w.name)) + '</h2>' +
      '<p class="muted">' + region.icon + ' ' + esc(L(region.name)) + ' · ' +
      esc(has ? t("stampEarned") : t("stampMissing")) + '</p></div>' +
      '<div class="card wilaya-card"><div class="wilaya-landmark">📍 <b>' +
      esc(t("landmarkWord")) + ':</b> ' + esc(L(w.landmark)) + '</div>' +
      '<p class="wilaya-fact">' + esc(L(w.fact)) + '</p></div>';
    if (!mapQuiz || mapQuiz.n !== w.n) {
      html += '<p class="muted center">' +
        esc(has ? t("wilayaQuizPractice") : t("wilayaQuizHint")) + '</p>' +
        '<button class="btn" data-action="wilaya-quiz-start">' +
        esc(t("startWilayaQuiz")) + '</button>';
    } else if (mapQuiz.done) {
      var passed = mapQuiz.correctCount >= 2;
      html += '<div class="anthem-msg">' + esc(mapQuiz.msg || "") + '</div>' +
        '<div class="row-btns">' +
        (passed ? '' : '<button class="btn" data-action="wilaya-quiz-start">' +
          esc(t("quizRetry")) + '</button>') +
        '<button class="btn' + (passed ? "" : " secondary") +
        '" data-action="map-open">🗺️ ' + esc(t("backToMap")) + '</button></div>';
    } else {
      var q = mapQuiz.questions[mapQuiz.idx];
      html += '<p class="step-progress center">' + esc(t("questionOf")
        .replace("{a}", String(mapQuiz.idx + 1))
        .replace("{b}", String(mapQuiz.questions.length))) + '</p>' +
        '<div class="question">' + esc(L(q.q)) + '</div>' +
        voiceToolbar("wilaya") + '<div class="options">';
      q.options[lang()].forEach(function (opt, i) {
        var cls = "option";
        if (mapQuiz.checked && i === q.correct) cls += " correct";
        else if (mapQuiz.checked && i === mapQuiz.selected) cls += " wrong";
        else if (i === mapQuiz.selected) cls += " selected";
        html += '<button class="' + cls + '" data-action="wilaya-option" data-i="' + i + '\" data-letter=\"' + optionLetter(i) + '\"' +
          (mapQuiz.checked ? " disabled" : "") + '>' + esc(opt) + '</button>';
      });
      html += '</div>';
      if (!mapQuiz.checked) {
        html += '<div style="margin-top:20px"><button class="btn" data-action="wilaya-check"' +
          (mapQuiz.selected < 0 ? " disabled" : "") + '>' + esc(t("check")) + '</button></div>';
      } else {
        var wasCorrect = mapQuiz.selected === q.correct;
        html += '<div class="feedback ' + (wasCorrect ? "good" : "bad") + '">' +
          '<div class="headline">' + (wasCorrect ? "✅ " + esc(t("correct")) : "❌ " + esc(t("wrong"))) + '</div>';
        if (!wasCorrect) {
          html += '<div class="correct-answer">' + esc(t("correctAnswerIs")) + ' ' +
            esc(q.options[lang()][q.correct]) + '</div>' + whyCard(L(q.why));
        }
        html += '<button class="btn" data-action="wilaya-continue">' +
          esc(t("continueBtn")) + '</button></div>';
      }
    }
    return html + '</div>' + bottomNav();
  }
  function finishWilayaQuiz() {
    var p = prog(), w = wilayaByNum(mapQuiz.n);
    var passed = mapQuiz.correctCount >= 2;
    var perfect = mapQuiz.correctCount === mapQuiz.questions.length;
    mapQuiz.done = true;
    if (!passed) {
      mapQuiz.msg = t("quizFailed");
      sound("wrong");
      tamimReact("wrong", "sad");
      render(true);
      return;
    }
    if (p.wilayas[w.n]) {
      mapQuiz.msg = t("quizPassedPractice");
      sound("correct");
      tamimReact("correct", "happy");
      render(true);
      return;
    }
    p.wilayas[w.n] = true;
    weekStat(p, "stamps");
    addXp(p, 15);
    p.gems += 5 + (perfect ? 5 : 0);
    touchStreak(p);
    mapQuiz.msg = t("quizPassed") + " ⭐ +15 XP · 💎 +5" +
      (perfect ? "\n" + t("quizPerfectBonus") : "");
    var region = regionById(w.region);
    var rs = regionStamps(p, w.region);
    var regionDone = rs.got === rs.total && !p.wilayaRegions[w.region];
    if (regionDone) {
      p.wilayaRegions[w.region] = true;
      p.gems += 30;
    }
    var allDone = stampCount(p) === WILAYAS.length;
    save();
    sound("complete");
    tamimReact("badge", "happy");
    render(true);
    if (allDone) {
      toastModal("🏆 " + t("mapTitle"), t("allWilayasDone") +
        (regionDone ? "\n" + t("regionBonus") : ""));
    } else if (regionDone) {
      toastModal(region.icon + " " + t("regionComplete").replace("{region}", L(region.name)),
        t("regionBonus"));
    }
  }

  /* ---------------- scout encyclopedia ---------------- */
  function encById(id) {
    for (var i = 0; i < ENCYCLOPEDIA.length; i++)
      if (ENCYCLOPEDIA[i].id === id) return ENCYCLOPEDIA[i];
    return null;
  }
  function encCatById(id) {
    for (var i = 0; i < ENCYCLOPEDIA_CATS.length; i++)
      if (ENCYCLOPEDIA_CATS[i].id === id) return ENCYCLOPEDIA_CATS[i];
    return null;
  }
  function encMatches(entry, q) {
    if (!q) return true;
    var hay = (entry.title.ar + " " + entry.title.en + " " +
      entry.body.ar + " " + entry.body.en).toLowerCase();
    return hay.indexOf(q.toLowerCase()) !== -1;
  }
  function renderEncyclopedia() {
    var p = prog();
    var readCount = ENCYCLOPEDIA.filter(function (e) { return !!p.encRead[e.id]; }).length;
    var html = topbar() + '<div class="main"><h2>📚 ' + esc(t("encTitle")) + '</h2>' +
      '<p class="muted">' + esc(t("encSub")) + '</p>' +
      '<div class="league-summary"><span>📖 ' + esc(t("entriesRead")) + ': <b>' +
      readCount + '/' + ENCYCLOPEDIA.length + '</b></span></div>' +
      '<input class="search-input" type="search" data-search="enc" value="' +
      esc(encQuery) + '" placeholder="🔎 ' + esc(t("searchEnc")) + '" aria-label="' +
      esc(t("searchEnc")) + '">' +
      '<div class="chip-row"><button class="chip' + (encFilter === "all" ? " active" : "") +
      '" data-action="enc-filter" data-cat="all">' + esc(t("catAll")) + '</button>' +
      '<button class="chip' + (encFilter === "favs" ? " active" : "") +
      '" data-action="enc-filter" data-cat="favs">' + esc(t("encFavs")) + '</button>';
    ENCYCLOPEDIA_CATS.forEach(function (c) {
      html += '<button class="chip' + (encFilter === c.id ? " active" : "") +
        '" data-action="enc-filter" data-cat="' + c.id + '">' + c.icon + ' ' +
        esc(L(c.name)) + '</button>';
    });
    html += '</div><div class="anthem-list">';
    var shown = 0;
    ENCYCLOPEDIA.forEach(function (entry) {
      if (encFilter === "favs" && !p.encFav[entry.id]) return;
      if (encFilter !== "all" && encFilter !== "favs" && entry.cat !== encFilter) return;
      if (!encMatches(entry, encQuery.trim())) return;
      shown++;
      var cat = encCatById(entry.cat);
      html += '<div class="enc-card"><button class="enc-open" data-action="enc-open-entry" data-id="' +
        entry.id + '"><span class="ico">' + entry.icon + '</span><span class="txt">' +
        '<b>' + esc(L(entry.title)) + '</b>' +
        '<small>' + cat.icon + ' ' + esc(L(cat.name)) +
        (p.encRead[entry.id] ? ' · ' + esc(t("encReadChip")) : '') + '</small>' +
        '</span></button>' +
        '<button class="enc-fav' + (p.encFav[entry.id] ? " on" : "") +
        '" data-action="enc-fav" data-id="' + entry.id + '" aria-label="' +
        esc(t(p.encFav[entry.id] ? "favRemove" : "favAdd")) + '">' +
        (p.encFav[entry.id] ? "⭐" : "☆") + '</button></div>';
    });
    html += '</div>';
    if (!shown) html += '<p class="muted center">' + esc(t("noResults")) + '</p>';
    return html + '</div>' + bottomNav();
  }
  function renderEncEntry() {
    var p = prog(), entry = encById(encId);
    if (!entry) { view = "encyclopedia"; return renderEncyclopedia(); }
    var cat = encCatById(entry.cat);
    var html = topbar() + '<div class="main">' +
      '<button class="back-btn" data-action="enc-open">‹ ' + esc(t("backToEnc")) + '</button>' +
      '<div class="anthem-head"><div class="ico">' + entry.icon + '</div>' +
      '<h2>' + esc(L(entry.title)) + '</h2>' +
      '<p class="muted">' + cat.icon + ' ' + esc(L(cat.name)) + '</p></div>';
    if (encMsg) html += '<div class="anthem-msg">' + esc(encMsg) + '</div>';
    html += '<div class="card enc-body">';
    L(entry.body).split("\n").forEach(function (line) {
      html += '<p>' + esc(line) + '</p>';
    });
    html += '</div><div class="voice-row">' +
      '<button class="btn secondary small" data-action="enc-read">🔊 ' +
      esc(t("readEntry")) + '</button>' +
      '<button class="btn secondary small voice-stop-btn" data-action="voice-stop" ' +
      'aria-label="' + esc(t("stopSpeaking")) + '">⏹</button></div>' +
      (voiceMsg ? '<div class="voice-msg">' + esc(voiceMsg) + '</div>' : '') +
      '<button class="btn secondary" data-action="enc-fav" data-id="' +
      entry.id + '">' + esc(t(p.encFav[entry.id] ? "favRemove" : "favAdd")) +
      '</button></div>' + bottomNav();
    return html;
  }
  function openEncEntry(id) {
    var p = prog(), entry = encById(id);
    if (!entry) return;
    encId = id;
    encMsg = null;
    if (!p.encRead[id]) {
      p.encRead[id] = true;
      weekStat(p, "enc");
      addXp(p, 2);
      touchStreak(p);
      encMsg = t("encRewardDone");
      save();
    }
    view = "enc-entry";
    sound("click");
    render();
  }

  /* ---------------- patrol competition, certificates, camp tools ----
     All local to this device: rival patrols are simulated (seeded,
     like the league), patrol codes only carry name/emblem/colour, and
     camp tools use phone sensors only after the player taps to allow. */
  function ensureClub(p) {
    if (!p.patrol || typeof p.patrol !== "object") p.patrol = null;
    if (!p.patrolClaims || typeof p.patrolClaims !== "object") p.patrolClaims = {};
    if (!p.certDates || typeof p.certDates !== "object") p.certDates = {};
    if (!p.pack || typeof p.pack !== "object") p.pack = { checked: {}, custom: [] };
    if (!p.pack.checked || typeof p.pack.checked !== "object") p.pack.checked = {};
    if (!Array.isArray(p.pack.custom)) p.pack.custom = [];
    if (typeof p.scoutName !== "string") p.scoutName = "";
    if (!p.joinedAt) p.joinedAt = window.LEAGUE.dateKey(new Date());
    var wk = window.LEAGUE.weekKeyFor(new Date());
    if (!p.weekStats || p.weekStats.weekKey !== wk) {
      p.weekStats = { weekKey: wk, lessons: 0, activities: 0, stamps: 0,
        enc: 0, dailyDays: {} };
    }
    if (!p.weekStats.dailyDays || typeof p.weekStats.dailyDays !== "object")
      p.weekStats.dailyDays = {};
    return p;
  }
  function weekStat(p, key) {
    ensureClub(p);
    if (key === "daily") p.weekStats.dailyDays[window.LEAGUE.dateKey(new Date())] = true;
    else p.weekStats[key] = (p.weekStats[key] || 0) + 1;
  }
  /* Patrol code: TM- + base64url of "name|emblemIndex|colourIndex",
     UTF-8 safe so Arabic patrol names survive the trip. */
  function patrolCodeFor(patrol) {
    var raw = patrol.name + "|" + PATROL_EMBLEMS.indexOf(patrol.emblem) +
      "|" + PATROL_COLORS.indexOf(patrol.color);
    var b64 = btoa(unescape(encodeURIComponent(raw)))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return "TM-" + b64;
  }
  function decodePatrolCode(code) {
    try {
      var s = String(code || "").trim().replace(/^TM-/i, "")
        .replace(/-/g, "+").replace(/_/g, "/");
      while (s.length % 4) s += "=";
      var raw = decodeURIComponent(escape(atob(s)));
      var parts = raw.split("|");
      if (parts.length !== 3 || !parts[0].trim()) return null;
      var ei = Number(parts[1]), ci = Number(parts[2]);
      return { name: parts[0].trim().slice(0, 40),
        emblem: PATROL_EMBLEMS[ei] || "⚜️",
        color: PATROL_COLORS[ci] || PATROL_COLORS[0] };
    } catch (e) { return null; }
  }
  function patrolMissionsForWeek(weekKey) {
    var pool = PATROL_MISSIONS.slice();
    var rand = window.LEAGUE.seededRandom(
      window.LEAGUE.hashSeed("patrol-missions|" + weekKey));
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    return pool.slice(0, 3);
  }
  function missionProgress(p, mission) {
    ensureClub(p);
    if (mission.stat === "xp") return p.weeklyXp || 0;
    if (mission.stat === "daily")
      return Object.keys(p.weekStats.dailyDays).length;
    return p.weekStats[mission.stat] || 0;
  }
  function patrolClaimedCount(p) {
    var claims = (p.patrolClaims || {})[p.weekKey] || {};
    return patrolMissionsForWeek(p.weekKey)
      .filter(function (m) { return !!claims[m.id]; }).length;
  }
  /* Signed in + online: real patrol members (same join code on their
     accounts) and their summed weekly XP; null for guests/offline. */
  function realPatrolInfo(p) {
    if (!window.TAMIM_AUTH || !p.patrol) return null;
    return window.TAMIM_AUTH.realPatrol(patrolCodeFor(p.patrol));
  }
  function patrolScore(p) {
    var real = realPatrolInfo(p);
    var weekly = real ? real.totalWeeklyXp : (p.weeklyXp || 0);
    return weekly * 4 + patrolClaimedCount(p) * 50;
  }
  function rivalPatrolScore(rivalId, weekKey, dayIndex) {
    var LG = window.LEAGUE;
    var r = LG.seededRandom(LG.hashSeed("patrol|" + weekKey + "|" + rivalId))();
    var target = 500 + Math.floor(Math.pow(r, 1.1) * 1001); // 500..1500
    var pace = 0.8 + LG.seededRandom(
      LG.hashSeed("patrol-pace|" + weekKey + "|" + rivalId))() * 0.45;
    var day = Math.max(0, Math.min(6, dayIndex));
    var frac = day === 6 ? 1 : Math.min(1, ((day + 1) / 7) * pace);
    return Math.round(target * frac);
  }
  function patrolStandings(p) {
    var LG = window.LEAGUE;
    var rows = PATROL_RIVALS.map(function (r) {
      return { id: r.id, name: r.name, emblem: r.emblem, color: r.color,
        me: false, score: rivalPatrolScore(r.id, p.weekKey, LG.dayIndexFor(new Date())) };
    });
    if (p.patrol) rows.push({ id: "me", name: null, emblem: p.patrol.emblem,
      color: p.patrol.color, me: true, score: patrolScore(p) });
    rows.sort(function (a, b) { return b.score - a.score || (a.me ? -1 : b.me ? 1 : 0); });
    rows.forEach(function (row, i) { row.rank = i + 1; });
    return rows;
  }
  function renderPatrol() {
    var p = ensureClub(prog());
    var html = topbar() + '<div class="main"><h2>🏆 ' + esc(t("patrolTitle")) + '</h2>' +
      '<p class="muted">' + esc(t("patrolSub")) + '</p>';
    if (patrolMsg) html += '<div class="anthem-msg">' + esc(patrolMsg) + '</div>';
    if (!p.patrol) {
      html += '<div class="card"><h3>' + esc(t("patrolCreateTitle")) + '</h3>' +
        '<label class="field-label">' + esc(t("patrolNameLabel")) + '</label>' +
        '<input class="search-input" id="patrol-name" type="text" maxlength="40" placeholder="' +
        esc(t("patrolNamePlaceholder")) + '">' +
        '<label class="field-label">' + esc(t("patrolEmblemLabel")) + '</label><div class="pick-row">';
      PATROL_EMBLEMS.forEach(function (e) {
        html += '<button class="pick-btn' + (patrolEmblemSel === e ? " active" : "") +
          '" data-action="patrol-emblem" data-id="' + e + '" aria-label="' + e + '">' + e + '</button>';
      });
      html += '</div><label class="field-label">' + esc(t("patrolColorLabel")) +
        '</label><div class="pick-row">';
      PATROL_COLORS.forEach(function (c) {
        html += '<button class="pick-btn color-pick' + (patrolColorSel === c ? " active" : "") +
          '" data-action="patrol-color" data-id="' + c + '" style="background:' + c +
          '" aria-label="' + c + '"></button>';
      });
      html += '</div><div style="margin-top:14px"><button class="btn" data-action="patrol-create">' +
        esc(t("patrolCreateBtn")) + '</button></div></div>' +
        '<div class="card"><h3>' + esc(t("patrolJoinTitle")) + '</h3>' +
        '<p class="muted">' + esc(t("patrolJoinSub")) + '</p>' +
        '<input class="search-input" id="patrol-code" type="text" placeholder="' +
        esc(t("patrolCodePlaceholder")) + '">' +
        '<input class="search-input" id="patrol-join-name" type="text" maxlength="40" placeholder="' +
        esc(t("patrolJoinNamePlaceholder")) + '">' +
        '<div style="margin-top:14px"><button class="btn secondary" data-action="patrol-join">' +
        esc(t("patrolJoinBtn")) + '</button></div></div>';
    } else {
      var rows = patrolStandings(p);
      var me = rows.filter(function (r) { return r.me; })[0];
      var left = weekTimeLeft();
      html += '<div class="patrol-head" style="border-color:' + esc(p.patrol.color) + '">' +
        '<div class="patrol-emblem" style="background:' + esc(p.patrol.color) + '">' +
        esc(p.patrol.emblem) + '</div><div class="patrol-head-txt"><h3>' +
        esc(p.patrol.name) + '</h3><p class="muted">' + esc(t("patrolYourScore")) +
        ': <b>' + patrolScore(p) + '</b> · ' + esc(t("patrolRank")) + ': <b>#' +
        me.rank + '</b> · ⏳ ' + left.days + ' ' + esc(t("daysWord")) + ' ' +
        left.hours + ' ' + esc(t("hoursWord")) + '</p></div></div>' +
        '<p class="muted">' + esc(t("patrolScoreHow")) + '</p>' +
        '<div class="card"><label class="field-label">' + esc(t("patrolCodeLabel")) +
        '</label><div class="code-row"><code class="patrol-code">' +
        esc(patrolCodeFor(p.patrol)) + '</code>' +
        '<button class="btn secondary small" data-action="patrol-copy">' +
        esc(t("patrolCopyCode")) + '</button></div></div>' +
        (function () {
          var real = realPatrolInfo(p);
          if (!real) return "";
          return '<div class="card auth-patrol"><h3>☁️ ' +
            esc(t("patrolRealMembers")) + ' (' + real.members + ')</h3>' +
            '<p class="muted">' + esc(real.names.join(" · ")) + '</p>' +
            '<p><b>' + esc(t("patrolRealTotal")) + ': ⭐ ' +
            real.totalWeeklyXp + '</b></p>' +
            '<p class="muted">' + esc(t("patrolRealNote")) + '</p></div>';
        })() +
        '<h3 style="margin-top:20px">🎯 ' + esc(t("patrolMissionsTitle")) + '</h3>' +
        '<p class="muted">' + esc(t("patrolMissionsSub")) + '</p>';
      var claims = (p.patrolClaims || {})[p.weekKey] || {};
      patrolMissionsForWeek(p.weekKey).forEach(function (m) {
        var progNow = Math.min(missionProgress(p, m), m.target);
        var done = progNow >= m.target;
        var pct = Math.round((progNow / m.target) * 100);
        html += '<div class="card mission-card"><div class="mission-top"><span class="ico">' +
          m.icon + '</span><b>' + esc(L(m.name)) + '</b>' +
          '<span class="mission-count">' + progNow + '/' + m.target + '</span></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + pct +
          '%"></div></div><p class="muted">' +
          esc(t("patrolMissionReward").replace("{xp}", m.xp).replace("{gems}", m.gems)) + '</p>' +
          (claims[m.id]
            ? '<button class="btn secondary small" disabled>' + esc(t("patrolClaimed")) + '</button>'
            : '<button class="btn small" data-action="patrol-claim" data-id="' + m.id + '"' +
              (done ? "" : " disabled") + '>' + esc(t("patrolClaim")) + '</button>') +
          '</div>';
      });
      html += '<h3 style="margin-top:20px">🏆 ' + esc(t("leagueTitle")) + '</h3><div class="league-list">';
      rows.forEach(function (row) {
        if (row.rank === 1) html += '<div class="zone-label up">' + esc(t("promotionZone")) + '</div>';
        if (row.rank === 7) html += '<div class="zone-label down">' + esc(t("demotionZone")) + '</div>';
        var zone = row.rank <= 2 ? " zone-up" : row.rank >= 7 ? " zone-down" : "";
        html += '<div class="league-row' + zone + (row.me ? " me" : "") + '">' +
          '<span class="league-rank">' + row.rank + '</span>' +
          '<span class="league-avatar patrol-avatar" style="background:' + esc(row.color) +
          '">' + esc(row.emblem) + '</span>' +
          '<span class="league-name">' +
          esc(row.me ? p.patrol.name + " (" + t("patrolYou") + ")" : L(row.name)) +
          '</span><span class="league-xp">⭐ ' + row.score + '</span></div>';
      });
      html += '</div><div style="margin-top:16px"><button class="btn danger" ' +
        'data-action="patrol-leave">' + esc(t("patrolLeave")) + '</button></div>';
    }
    return html + '</div>' + bottomNav();
  }

  /* ---------------- certificates & scout card ---------------- */
  function rankFor(p) {
    var rank = SCOUT_RANKS[0];
    SCOUT_RANKS.forEach(function (r) { if (p.xp >= r.min) rank = r; });
    return rank;
  }
  function badgesEarnedCount(p) {
    return ACTIVITIES.filter(function (a) { return (p.activities[a.id] || 0) > 0; }).length;
  }
  function certDefs(p) {
    var s = section();
    var lessons = Object.keys(p.completed).length;
    var promoCerts = [];
    var hist = promoState().history;
    SECTIONS.forEach(function (sec, i) {
      var to = SECTIONS[i + 1];
      if (!to) return;
      var earned = !!hist[sec.id] ||
        (state.sections[to.id] && state.sections[to.id].promotedFrom === sec.id);
      if (earned) promoCerts.push({ id: "promo-" + sec.id, icon: "🎓",
        name: { ar: t("promoCert") + " — " + promoRankName(to.id),
          en: "Promotion Certificate — " + promoRankName(to.id) },
        req: { ar: t("promoCertReq").replace("{section}", L(to.name)),
          en: "Promotion to the " + L(to.name) + " section" },
        got: true });
    });
    return promoCerts.concat([
      { id: "path", icon: "🗺️",
        name: { ar: "شهادة إكمال المسار", en: "Path Completion Certificate" },
        req: { ar: "أنهِ كل دروس مرحلتك", en: "Finish every lesson in your section" },
        got: !!s && lessons >= lessonCount(s) },
      { id: "gold10", icon: "🥇",
        name: { ar: "شهادة الشارات الذهبية", en: "Golden Badges Certificate" },
        req: { ar: "احصل على 10 شارات ذهبية", en: "Earn 10 gold activity badges" },
        got: goldBadges(p) >= 10 },
      { id: "wilayas58", icon: "🇩🇿",
        name: { ar: "شهادة جامع الولايات", en: "Wilaya Collector Certificate" },
        req: { ar: "اجمع طوابع الولايات الـ58 كلها", en: "Collect all 58 wilaya stamps" },
        got: WILAYAS.length > 0 && stampCount(p) >= WILAYAS.length },
      { id: "streak30", icon: "🔥",
        name: { ar: "شهادة المثابرة", en: "Perseverance Certificate" },
        req: { ar: "حافظ على سلسلة 30 يوماً", en: "Keep a 30-day streak" },
        got: p.streak >= 30 },
      { id: "enc25", icon: "📚",
        name: { ar: "شهادة قارئ الموسوعة", en: "Encyclopedia Reader Certificate" },
        req: { ar: "اقرأ 25 مقالاً في الموسوعة الكشفية", en: "Read 25 scout encyclopedia entries" },
        got: Object.keys(p.encRead || {}).length >= 25 },
      { id: "xp1000", icon: "⭐",
        name: { ar: "شهادة نجم الكشافة", en: "Scout Star Certificate" },
        req: { ar: "اجمع 1000 نقطة XP", en: "Earn 1000 XP" },
        got: p.xp >= 1000 },
      { id: "badges25", icon: "🎖️",
        name: { ar: "شهادة جامع الشارات", en: "Badge Collector Certificate" },
        req: { ar: "افتح 25 شارة نشاطات", en: "Unlock 25 activity badges" },
        got: badgesEarnedCount(p) >= 25 },
      { id: "streak7", icon: "📅",
        name: { ar: "شهادة أسبوع المثابرة", en: "Seven-Day Streak Certificate" },
        req: { ar: "حافظ على سلسلة 7 أيام", en: "Keep a 7-day streak" },
        got: p.streak >= 7 },
      { id: "gold15", icon: "👑",
        name: { ar: "شهادة بطل الشارات الذهبية", en: "Golden Badge Champion Certificate" },
        req: { ar: "احصل على 15 شارة ذهبية", en: "Earn 15 gold activity badges" },
        got: goldBadges(p) >= 15 },
      { id: "activities45", icon: "🏕️",
        name: { ar: "شهادة خبير النشاطات", en: "Activity Expert Certificate" },
        req: { ar: "أنهِ النشاطات الكشفية الـ45 كلها", en: "Finish all 45 scout activities" },
        got: ACTIVITIES.length > 0 && badgesEarnedCount(p) >= ACTIVITIES.length },
      { id: "xp5000", icon: "🚀",
        name: { ar: "شهادة أسطورة النقاط", en: "XP Legend Certificate" },
        req: { ar: "اجمع 5000 نقطة XP", en: "Earn 5000 XP" },
        got: p.xp >= 5000 },
      { id: "daily14", icon: "🌅",
        name: { ar: "شهادة بطل التحدي اليومي", en: "Daily Challenge Certificate" },
        req: { ar: "أنهِ 14 تحدياً يومياً", en: "Finish 14 daily challenges" },
        got: (p.dailyCount || 0) >= 14 }
    ]);
  }
  function decorativeCodeHtml(seedText) {
    var rand = window.LEAGUE.seededRandom(window.LEAGUE.hashSeed("card|" + seedText));
    var cells = "";
    for (var i = 0; i < 144; i++)
      cells += '<span class="' + (rand() > 0.52 ? "on" : "") + '"></span>';
    return '<div class="deco-code" aria-hidden="true">' + cells + '</div>';
  }
  function renderCerts() {
    var p = ensureClub(prog()), s = section();
    var changed = false;
    certDefs(p).forEach(function (c) {
      if (c.got && !p.certDates[c.id]) {
        p.certDates[c.id] = window.LEAGUE.dateKey(new Date()); changed = true;
      }
    });
    if (changed) save();
    var html = topbar() + '<div class="main"><h2>🎓 ' + esc(t("certsTitle")) + '</h2>' +
      '<p class="muted">' + esc(t("certsSub")) + '</p>';
    if (certMsg) html += '<div class="anthem-msg">' + esc(certMsg) + '</div>';
    html += '<div class="card"><label class="field-label">' + esc(t("scoutNameLabel")) +
      '</label><div class="code-row"><input class="search-input" id="scout-name" type="text" ' +
      'maxlength="40" value="' + esc(p.scoutName) + '" placeholder="' +
      esc(t("scoutNamePlaceholder")) + '">' +
      '<button class="btn small" data-action="scout-name-save">' + esc(t("scoutNameSave")) +
      '</button></div></div>' +
      '<div class="scout-card"><div class="scout-card-top"><span class="scout-card-fleur">⚜️</span>' +
      '<div><div class="scout-card-title">' + esc(t("scoutCardTitle")) + '</div>' +
      '<div class="scout-card-game">' + esc(t("appName")) + '</div></div>' +
      '<span class="scout-card-tamim">' + esc(t("tamimName")) + '</span></div>' +
      '<div class="scout-card-name">' + esc(p.scoutName || "—") + '</div>' +
      '<div class="scout-card-grid">' +
      '<div><small>' + esc(t("scoutCardRank")) + '</small><b>' + esc(L(rankFor(p).name)) + '</b></div>' +
      '<div><small>' + esc(t("scoutCardSection")) + '</small><b>' + esc(s ? L(s.name) : "—") + '</b></div>' +
      '<div><small>⭐ XP</small><b>' + p.xp + '</b></div>' +
      '<div><small>' + esc(t("scoutCardBadges")) + '</small><b>' + badgesEarnedCount(p) +
      '/' + ACTIVITIES.length + '</b></div>' +
      '<div><small>' + esc(t("scoutCardStamps")) + '</small><b>' + stampCount(p) +
      '/' + WILAYAS.length + '</b></div>' +
      '<div><small>🔥 ' + esc(t("streak")) + '</small><b>' + p.streak + '</b></div>' +
      '<div><small>' + esc(t("scoutCardJoined")) + '</small><b>' + esc(p.joinedAt) + '</b></div>' +
      (p.patrol ? '<div><small>🏆 ' + esc(t("patrolYou")) + '</small><b>' +
        esc(p.patrol.emblem + " " + p.patrol.name) + '</b></div>' : '') +
      '</div>' +
      decorativeCodeHtml(p.scoutName + "|" + p.xp + "|" + badgesEarnedCount(p)) +
      '<p class="muted center scout-card-note">' + esc(t("scoutCardCodeNote")) + '</p></div>' +
      '<h3 style="margin-top:22px">🎓 ' + esc(t("certsListTitle")) + '</h3><div class="anthem-list">';
    certDefs(p).forEach(function (c) {
      html += '<div class="card cert-card' + (c.got ? "" : " locked") + '">' +
        '<div class="mission-top"><span class="ico">' + c.icon + '</span><b>' +
        esc(L(c.name)) + '</b><span class="mission-count">' +
        esc(t(c.got ? "certUnlocked" : "certLocked")) + '</span></div>' +
        '<p class="muted">' + esc(t("certRequirement").replace("{req}", L(c.req))) +
        (c.got && p.certDates[c.id] ? ' · ' + esc(t("certDate")) + ': ' +
          esc(p.certDates[c.id]) : '') + '</p>' +
        (c.got ? '<button class="btn small" data-action="cert-open" data-id="' + c.id +
          '">' + esc(t("certView")) + '</button>' : '') + '</div>';
    });
    return html + '</div></div>' + bottomNav();
  }
  function certById(p, id) {
    var defs = certDefs(p);
    for (var i = 0; i < defs.length; i++) if (defs[i].id === id) return defs[i];
    return null;
  }
  function renderCert() {
    var p = ensureClub(prog()), s = section(), c = certById(p, certId);
    if (!c || !c.got) { view = "certs"; return renderCerts(); }
    var html = topbar() + '<div class="main">' +
      '<button class="back-btn" data-action="certs-open">‹ ' + esc(t("certBack")) + '</button>';
    if (certMsg) html += '<div class="anthem-msg">' + esc(certMsg) + '</div>';
    html += '<div class="certificate"><div class="cert-fleur">⚜️</div>' +
      '<div class="cert-game">' + esc(t("certGameName")) + '</div>' +
      '<h2>' + c.icon + ' ' + esc(L(c.name)) + '</h2>' +
      '<p class="muted">' + esc(t("certAwardedTo")) + '</p>' +
      '<div class="cert-name">' + esc(p.scoutName || "—") + '</div>' +
      '<p>' + esc(t("certFor")) + '<br><b>' + esc(L(c.req)) + '</b></p>' +
      '<p class="muted">' + esc(s ? L(s.name) : "") + ' · ' + esc(L(rankFor(p).name)) +
      '<br>' + esc(t("certDate")) + ': ' + esc(p.certDates[c.id] || "") + '</p>' +
      '<div class="cert-seal">🏅</div>' +
      '<p class="cert-credit">' + esc(t("creditFooter")) + '</p></div>' +
      '<div class="row-btns"><button class="btn" data-action="cert-download">' +
      esc(t("certDownload")) + '</button>' +
      '<button class="btn secondary" data-action="cert-share">' +
      esc(t("certShare")) + '</button></div></div>' + bottomNav();
    return html;
  }
  function drawCertificate(c, p) {
    var canvas = document.createElement("canvas");
    canvas.width = 1000; canvas.height = 700;
    var ctx = canvas.getContext("2d");
    var s = section();
    ctx.fillStyle = "#fffdf5"; ctx.fillRect(0, 0, 1000, 700);
    ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, 952, 652);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
    ctx.strokeRect(44, 44, 912, 612);
    ctx.textAlign = "center";
    ctx.direction = lang() === "ar" ? "rtl" : "ltr";
    ctx.fillStyle = "#15803d";
    ctx.font = "64px sans-serif";
    ctx.fillText("⚜️", 500, 120);
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(t("certGameName"), 500, 172);
    ctx.fillStyle = "#1f2937";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(c.icon + " " + L(c.name), 500, 248);
    ctx.fillStyle = "#6b7280";
    ctx.font = "26px sans-serif";
    ctx.fillText(t("certAwardedTo"), 500, 312);
    ctx.fillStyle = "#b45309";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText(p.scoutName || "—", 500, 388);
    ctx.fillStyle = "#1f2937";
    ctx.font = "28px sans-serif";
    ctx.fillText(t("certFor"), 500, 452);
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(L(c.req), 500, 500);
    ctx.fillStyle = "#6b7280";
    ctx.font = "24px sans-serif";
    ctx.fillText((s ? L(s.name) : "") + " · " + L(rankFor(p).name), 500, 564);
    ctx.fillText(t("certDate") + ": " + (p.certDates[c.id] || ""), 500, 604);
    ctx.font = "44px sans-serif";
    ctx.fillText("🏅", 500, 646);
    ctx.fillStyle = "#6b7280";
    ctx.font = "17px sans-serif";
    ctx.fillText(t("creditFooter"), 500, 682);
    return canvas;
  }
  function downloadCertificate() {
    var p = ensureClub(prog()), c = certById(p, certId);
    if (!c) return;
    if (!p.scoutName.trim()) { certMsg = t("scoutNameNeeded"); render(true); return; }
    var canvas = drawCertificate(c, p);
    var a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "certificate-" + c.id + ".png";
    document.body.appendChild(a);
    a.click();
    if (a.remove) a.remove();
    sound("complete");
  }
  function shareCertificate() {
    var p = ensureClub(prog()), c = certById(p, certId);
    if (!c) return;
    if (!p.scoutName.trim()) { certMsg = t("scoutNameNeeded"); render(true); return; }
    var canvas = drawCertificate(c, p);
    function fallback() { certMsg = t("certShareFail"); render(true); }
    if (!canvas.toBlob || !navigator.share) { fallback(); return; }
    canvas.toBlob(function (blob) {
      try {
        var file = new File([blob], "certificate-" + c.id + ".png",
          { type: "image/png" });
        if (navigator.canShare && !navigator.canShare({ files: [file] })) {
          fallback(); return;
        }
        navigator.share({ files: [file], title: L(c.name),
          text: t("certGameName") + " — " + L(c.name) })
          .catch(function () { /* player cancelled */ });
      } catch (e) { fallback(); }
    }, "image/png");
  }

  /* ---------------- real camp tools ----------------
     Sensors/camera are only touched after the player taps a button
     that asks for them; every tool has an honest fallback. */
  var toolState = {
    compass: { heading: 0, live: false, handler: null },
    flash: { mode: null, interval: null, stream: null },
    steps: { count: 0, running: false, handler: null, lastAt: 0, lastMag: 0 },
    timer: { mode: "stopwatch", running: false, startAt: 0, elapsed: 0,
      remain: 0, interval: null, done: false }
  };
  function stopTools() {
    var f = toolState.flash;
    if (f.interval) { clearInterval(f.interval); f.interval = null; }
    if (f.stream) {
      try {
        f.stream.getTracks().forEach(function (tr) { tr.stop(); });
      } catch (e) { /* already stopped */ }
      f.stream = null;
    }
    f.mode = null;
    var ov = document.getElementById("flash-overlay");
    if (ov && ov.remove) ov.remove();
    var c = toolState.compass;
    if (c.handler && window.removeEventListener)
      window.removeEventListener("deviceorientation", c.handler);
    c.handler = null; c.live = false;
    var st = toolState.steps;
    if (st.handler && window.removeEventListener)
      window.removeEventListener("devicemotion", st.handler);
    st.handler = null; st.running = false;
    var tm = toolState.timer;
    if (tm.interval) { clearInterval(tm.interval); tm.interval = null; }
    if (tm.running && tm.mode === "stopwatch")
      tm.elapsed += Date.now() - tm.startAt;
    tm.running = false;
  }
  function cardinalName(deg) {
    var keys = ["compassNorth", "compassNE", "compassEast", "compassSE",
      "compassSouth", "compassSW", "compassWest", "compassNW"];
    return t(keys[Math.round(((deg % 360) + 360) % 360 / 45) % 8]);
  }
  function updateCompassDom() {
    var deg = Math.round(((toolState.compass.heading % 360) + 360) % 360);
    var dial = document.getElementById("compass-dial");
    if (dial) dial.style.transform = "rotate(" + (-deg) + "deg)";
    var label = document.getElementById("compass-label");
    if (label) label.textContent = t("compassHeading") + ": " + deg + "° · " +
      cardinalName(deg);
  }
  function startCompass() {
    function listen() {
      toolState.compass.handler = function (ev) {
        var heading = null;
        if (typeof ev.webkitCompassHeading === "number")
          heading = ev.webkitCompassHeading;
        else if (typeof ev.alpha === "number") heading = 360 - ev.alpha;
        if (heading === null || isNaN(heading)) return;
        toolState.compass.heading = heading;
        toolState.compass.live = true;
        updateCompassDom();
      };
      window.addEventListener("deviceorientation", toolState.compass.handler);
      toolMsg = t("compassLive");
      render(true);
      setTimeout(function () {
        if (!toolState.compass.live && view === "tool" && toolId === "compass") {
          toolMsg = t("compassNoSensor");
          render(true);
        }
      }, 2500);
    }
    var DOE = window.DeviceOrientationEvent;
    if (!DOE) { toolMsg = t("compassNoSensor"); render(true); return; }
    if (typeof DOE.requestPermission === "function") {
      DOE.requestPermission().then(function (res) {
        if (res === "granted") listen();
        else { toolMsg = t("compassNoSensor"); render(true); }
      }).catch(function () { toolMsg = t("compassNoSensor"); render(true); });
    } else listen();
  }
  function setFlashMode(mode) {
    var f = toolState.flash;
    if (f.interval) { clearInterval(f.interval); f.interval = null; }
    f.mode = mode;
    var ov = document.getElementById("flash-overlay");
    if (!mode) {
      if (ov && ov.remove) ov.remove();
      render(true);
      return;
    }
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "flash-overlay";
      document.body.appendChild(ov);
    }
    ov.className = "flash-overlay flash-" + mode;
    ov.innerHTML = '<button class="flash-off" data-action="flash-off">' +
      esc(t("flashOff")) + ' ✕</button>';
    if (mode === "sos") {
      /* SOS in Morse: ··· −−− ··· with a pause, looping. */
      var seq = [200, 200, 200, 600, 600, 600, 200, 200, 200];
      var step = 0, on = true;
      var tick = function () {
        ov.classList.toggle("flash-dark", !on);
        var wait = on ? seq[step] : 200;
        if (!on) step++;
        if (step >= seq.length) { step = 0; wait = 1200; }
        on = !on;
        f.interval = setTimeout(tick, wait);
      };
      tick();
    }
  }
  function startTorch() {
    var md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) {
      toolMsg = t("flashTorchFail"); render(true); return;
    }
    md.getUserMedia({ video: { facingMode: "environment" } })
      .then(function (stream) {
        toolState.flash.stream = stream;
        var track = stream.getVideoTracks()[0];
        return track.applyConstraints({ advanced: [{ torch: true }] });
      })
      .then(function () { toolState.flash.mode = "torch"; render(true); })
      .catch(function () {
        if (toolState.flash.stream) {
          try {
            toolState.flash.stream.getTracks()
              .forEach(function (tr) { tr.stop(); });
          } catch (e) { /* ignore */ }
          toolState.flash.stream = null;
        }
        toolMsg = t("flashTorchFail"); render(true);
      });
  }
  function playWhistle(signal) {
    if (!state.sound) { toolMsg = t("whistleMuted"); render(true); return; }
    toolMsg = null;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.resume) audioCtx.resume();
      var at = audioCtx.currentTime + 0.03;
      signal.pattern.forEach(function (dur, i) {
        if (i % 2 === 1) { at += dur; return; } // odd entries are gaps
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        var lfo = audioCtx.createOscillator(), lfoGain = audioCtx.createGain();
        o.type = "sine"; o.frequency.value = 2150;
        lfo.type = "sine"; lfo.frequency.value = 32;
        lfoGain.gain.value = 260;
        lfo.connect(lfoGain); lfoGain.connect(o.frequency);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.16, at + 0.03);
        g.gain.setValueAtTime(0.16, at + Math.max(0.04, dur - 0.04));
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(at); lfo.start(at);
        o.stop(at + dur + 0.02); lfo.stop(at + dur + 0.02);
        at += dur;
      });
    } catch (e) { /* sound is optional */ }
    render(true);
  }
  function updateStepsDom() {
    var n = document.getElementById("steps-count");
    if (n) n.textContent = toolState.steps.count;
    var d = document.getElementById("steps-dist");
    if (d) d.textContent = Math.round(toolState.steps.count * 0.7);
  }
  function startSteps() {
    function listen() {
      var st = toolState.steps;
      st.handler = function (ev) {
        var a = ev.accelerationIncludingGravity || ev.acceleration;
        if (!a) return;
        var mag = Math.sqrt((a.x || 0) * (a.x || 0) +
          (a.y || 0) * (a.y || 0) + (a.z || 0) * (a.z || 0));
        var now = Date.now();
        if (mag > 13 && st.lastMag <= 13 && now - st.lastAt > 300) {
          st.count++; st.lastAt = now; updateStepsDom();
        }
        st.lastMag = mag;
      };
      window.addEventListener("devicemotion", st.handler);
      st.running = true;
      toolMsg = null;
      render(true);
    }
    var DME = window.DeviceMotionEvent;
    if (!DME) { toolMsg = t("stepsNoSensor"); render(true); return; }
    if (typeof DME.requestPermission === "function") {
      DME.requestPermission().then(function (res) {
        if (res === "granted") listen();
        else { toolMsg = t("stepsNoSensor"); render(true); }
      }).catch(function () { toolMsg = t("stepsNoSensor"); render(true); });
    } else listen();
  }
  function fmtClock(ms) {
    var total = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(total / 60), s = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function timerDisplayMs() {
    var tm = toolState.timer;
    if (tm.mode === "stopwatch")
      return tm.elapsed + (tm.running ? Date.now() - tm.startAt : 0);
    return tm.running ? Math.max(0, tm.remain - (Date.now() - tm.startAt))
      : tm.remain;
  }
  function updateTimerDom() {
    var el = document.getElementById("timer-display");
    if (el) el.textContent = fmtClock(timerDisplayMs());
  }
  function startTimerTool() {
    var tm = toolState.timer;
    if (tm.mode === "countdown" && !tm.running && tm.remain <= 0) {
      var input = document.getElementById("timer-minutes");
      var mins = input ? Number(input.value) : 5;
      if (!mins || mins <= 0) mins = 5;
      tm.remain = Math.min(180, mins) * 60000;
    }
    tm.done = false;
    tm.running = true;
    tm.startAt = Date.now();
    if (tm.interval) clearInterval(tm.interval);
    tm.interval = setInterval(function () {
      updateTimerDom();
      if (tm.mode === "countdown" && timerDisplayMs() <= 0) {
        clearInterval(tm.interval); tm.interval = null;
        tm.running = false; tm.remain = 0; tm.done = true;
        sound("complete");
        setTimeout(function () { sound("complete"); }, 450);
        if (view === "tool" && toolId === "timer") render(true);
      }
    }, 250);
    render(true);
  }
  function pauseTimerTool() {
    var tm = toolState.timer;
    if (tm.mode === "stopwatch" && tm.running)
      tm.elapsed += Date.now() - tm.startAt;
    if (tm.mode === "countdown" && tm.running)
      tm.remain = Math.max(0, tm.remain - (Date.now() - tm.startAt));
    tm.running = false;
    if (tm.interval) { clearInterval(tm.interval); tm.interval = null; }
    render(true);
  }
  function packItems(p) {
    return PACKING_ITEMS.concat(p.pack.custom.map(function (text, i) {
      return { id: "custom-" + i, icon: "🎒",
        name: { ar: text, en: text }, custom: true };
    }));
  }
  var TOOLS = [
    ["compass", "🧭", "toolCompass", "toolCompassSub"],
    ["flash", "🔦", "toolFlash", "toolFlashSub"],
    ["whistle", "📣", "toolWhistle", "toolWhistleSub"],
    ["steps", "🚶", "toolSteps", "toolStepsSub"],
    ["packing", "🎒", "toolPacking", "toolPackingSub"],
    ["timer", "⏱️", "toolTimer", "toolTimerSub"]
  ];
  function renderTools() {
    var html = topbar() + '<div class="main"><h2>🧭 ' + esc(t("toolsTitle")) + '</h2>' +
      '<p class="muted">' + esc(t("toolsSub")) + '</p><div class="activity-grid">';
    TOOLS.forEach(function (tool) {
      html += '<button class="activity-card" data-action="tool-open" data-id="' +
        tool[0] + '"><div class="ico">' + tool[1] + '</div><div class="name">' +
        esc(t(tool[2])) + '</div><div class="card-badge">' + esc(t(tool[3])) +
        '</div></button>';
    });
    return html + '</div></div>' + bottomNav();
  }
  function renderTool() {
    var p = ensureClub(prog());
    var meta = TOOLS.filter(function (x) { return x[0] === toolId; })[0];
    if (!meta) { view = "tools"; return renderTools(); }
    var html = topbar() + '<div class="main">' +
      '<button class="back-btn" data-action="tools-open">‹ ' + esc(t("backToTools")) +
      '</button><div class="anthem-head"><div class="ico">' + meta[1] + '</div><h2>' +
      esc(t(meta[2])) + '</h2><p class="muted">' + esc(t(meta[3])) + '</p></div>';
    if (toolMsg) html += '<div class="anthem-msg">' + esc(toolMsg) + '</div>';
    if (toolId === "compass") {
      var deg = Math.round(((toolState.compass.heading % 360) + 360) % 360);
      html += '<div class="compass-wrap"><div class="compass-dial" id="compass-dial" ' +
        'style="transform:rotate(' + (-deg) + 'deg)">' +
        '<span class="compass-pt pt-n">N</span><span class="compass-pt pt-e">E</span>' +
        '<span class="compass-pt pt-s">S</span><span class="compass-pt pt-w">W</span>' +
        '<span class="compass-needle"></span></div>' +
        '<div class="compass-center">⚜️</div></div>' +
        '<p class="center tool-big" id="compass-label">' + esc(t("compassHeading")) +
        ': ' + deg + '° · ' + esc(cardinalName(deg)) + '</p>' +
        '<button class="btn" data-action="compass-start">' + esc(t("compassStart")) +
        '</button><label class="field-label">' + esc(t("compassDemo")) + '</label>' +
        '<input class="range-input" id="compass-demo" type="range" min="0" max="359" value="' +
        deg + '">';
    } else if (toolId === "flash") {
      html += '<div class="row-btns">' +
        '<button class="btn" data-action="flash-mode" data-id="white">🤍 ' +
        esc(t("flashWhite")) + '</button>' +
        '<button class="btn secondary" data-action="flash-mode" data-id="red">🔴 ' +
        esc(t("flashRed")) + '</button>' +
        '<button class="btn secondary" data-action="flash-mode" data-id="sos">🆘 ' +
        esc(t("flashSos")) + '</button>' +
        '<button class="btn secondary" data-action="flash-torch">' +
        esc(t("flashTorch")) + '</button>' +
        (toolState.flash.mode
          ? '<button class="btn danger" data-action="flash-off">' +
            esc(t("flashOff")) + '</button>' : '') +
        '</div><p class="muted">' + esc(t("flashNote")) + '</p>';
    } else if (toolId === "whistle") {
      if (!state.sound) html += '<div class="anthem-msg">' + esc(t("whistleMuted")) + '</div>';
      WHISTLE_SIGNALS.forEach(function (sig) {
        html += '<div class="card"><div class="mission-top"><span class="ico">' +
          sig.icon + '</span><b>' + esc(L(sig.name)) + '</b></div>' +
          '<p class="muted">' + esc(L(sig.desc)) + '</p>' +
          '<button class="btn small" data-action="whistle-play" data-id="' + sig.id +
          '">🔊 ' + esc(t("whistlePlay")) + '</button></div>';
      });
    } else if (toolId === "steps") {
      html += '<div class="tool-big center"><span id="steps-count">' +
        toolState.steps.count + '</span> ' + esc(t("stepsCount")) + '</div>' +
        '<p class="center muted">' + esc(t("stepsDistance")) + ': <b id="steps-dist">' +
        Math.round(toolState.steps.count * 0.7) + '</b> ' + esc(t("stepsMeters")) + '</p>' +
        '<div class="row-btns">' +
        (toolState.steps.running
          ? '<button class="btn danger" data-action="steps-stop">' + esc(t("stepsStop")) + '</button>'
          : '<button class="btn" data-action="steps-start">' + esc(t("stepsStart")) + '</button>') +
        '<button class="btn secondary" data-action="steps-reset">' + esc(t("stepsReset")) +
        '</button></div><p class="muted">' + esc(t("stepsNote")) + '</p>';
    } else if (toolId === "packing") {
      var items = packItems(p);
      var doneCount = items.filter(function (it) { return !!p.pack.checked[it.id]; }).length;
      var pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
      html += '<div class="league-summary"><span>🎒 ' +
        esc(t("packingProgress").replace("{done}", doneCount)
          .replace("{total}", items.length).replace("{pct}", pct)) + '</span></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct +
        '%"></div></div>';
      if (doneCount === items.length && items.length)
        html += '<div class="anthem-msg">' + esc(t("packingDone")) + '</div>';
      html += '<div class="pack-list">';
      items.forEach(function (it) {
        var on = !!p.pack.checked[it.id];
        html += '<div class="pack-row' + (on ? " on" : "") + '">' +
          '<button class="pack-toggle" data-action="pack-toggle" data-id="' + it.id +
          '" aria-pressed="' + on + '"><span class="pack-check">' + (on ? "✅" : "⬜") +
          '</span><span class="ico">' + it.icon + '</span><span>' + esc(L(it.name)) +
          '</span></button>' +
          (it.custom ? '<button class="pack-remove" data-action="pack-remove" data-id="' +
            it.id + '" aria-label="remove">✕</button>' : '') + '</div>';
      });
      html += '</div><div class="code-row" style="margin-top:14px">' +
        '<input class="search-input" id="pack-add" type="text" maxlength="60" placeholder="' +
        esc(t("packingAddPlaceholder")) + '">' +
        '<button class="btn small" data-action="pack-add">' + esc(t("packingAdd")) +
        '</button></div><div style="margin-top:12px">' +
        '<button class="btn secondary" data-action="pack-reset">' +
        esc(t("packingReset")) + '</button></div>';
    } else if (toolId === "timer") {
      var tm = toolState.timer;
      html += '<div class="chip-row">' +
        '<button class="chip' + (tm.mode === "stopwatch" ? " active" : "") +
        '" data-action="timer-mode" data-id="stopwatch">⏱️ ' + esc(t("timerStopwatch")) +
        '</button><button class="chip' + (tm.mode === "countdown" ? " active" : "") +
        '" data-action="timer-mode" data-id="countdown">⏳ ' + esc(t("timerCountdown")) +
        '</button></div>' +
        '<div class="tool-big center" id="timer-display">' +
        fmtClock(timerDisplayMs()) + '</div>';
      if (tm.done) html += '<div class="anthem-msg">' + esc(t("timerDone")) + '</div>';
      if (!state.sound)
        html += '<p class="muted center">' + esc(t("timerMutedNote")) + '</p>';
      if (tm.mode === "countdown" && !tm.running && tm.remain <= 0) {
        html += '<label class="field-label">' + esc(t("timerMinutes")) + '</label>' +
          '<input class="search-input" id="timer-minutes" type="number" min="1" max="180" value="5">' +
          '<div class="chip-row">' +
          [1, 5, 10, 15].map(function (m) {
            return '<button class="chip" data-action="timer-preset" data-id="' + m +
              '">' + m + ' ' + esc(t("minutes")) + '</button>';
          }).join("") + '</div>';
      }
      html += '<div class="row-btns">' +
        (tm.running
          ? '<button class="btn danger" data-action="timer-pause">' + esc(t("timerPause")) + '</button>'
          : '<button class="btn" data-action="timer-start">' +
            esc(tm.elapsed > 0 || tm.remain > 0 ? t("timerResume") : t("timerStart")) +
            '</button>') +
        '<button class="btn secondary" data-action="timer-reset">' + esc(t("timerReset")) +
        '</button></div>';
    }
    return html + '</div>' + bottomNav();
  }

  /* ---------------- «تميم الكشاف» assistant ----------------
     A small layered CSS-3D scout (perspective + translateZ layers +
     gradient shading, no external assets) floating above the bottom
     nav. He walks between screen sides, reacts to answers, and offers
     tips / daily challenge / anthems from a tap menu. */
  function tamimState() {
    if (!state.tamim || typeof state.tamim !== "object")
      state.tamim = { hidden: false, tipIndex: 0 };
    if (typeof state.tamim.hidden !== "boolean") state.tamim.hidden = false;
    if (typeof state.tamim.tipIndex !== "number") state.tamim.tipIndex = 0;
    if (typeof state.tamim.voiceOn !== "boolean") state.tamim.voiceOn = true;
    if (typeof state.tamim.autoRead !== "boolean") state.tamim.autoRead = false;
    if (["slow", "normal", "fast"].indexOf(state.tamim.rate) === -1)
      state.tamim.rate = "normal";
    if (state.tamim.pos && (typeof state.tamim.pos.x !== "number" ||
        typeof state.tamim.pos.y !== "number")) state.tamim.pos = null;
    return state.tamim;
  }
  /* ---------------- Tamim's voice (speechSynthesis) ----------------
     Device TTS only, no external assets. Tamim speaks his phrases and
     tips, reads questions/options, Why cards and encyclopedia entries.
     Explicit read buttons always work (unless game sound is muted);
     spontaneous speech respects the voice on/off setting, and auto-read
     is a separate opt-in toggle. */
  function voiceRate() {
    var r = tamimState().rate;
    return r === "slow" ? 0.78 : r === "fast" ? 1.16 : 0.95;
  }
  function refreshVoices() {
    try {
      var synth = window.speechSynthesis;
      if (synth && synth.getVoices) voice.voices = synth.getVoices() || [];
    } catch (e) { /* voices stay as they were */ }
    return voice.voices;
  }
  function pickVoice(wantLang) {
    var voices = refreshVoices();
    var prefix = wantLang.slice(0, 2).toLowerCase();
    var best = null, bestScore = -1;
    voices.forEach(function (v) {
      var vl = String(v.lang || "").toLowerCase().replace("_", "-");
      if (vl.indexOf(prefix) !== 0) return;
      var score = vl === wantLang.toLowerCase() ? 100 : 70;
      if (v.localService) score += 5;
      if (v.default) score += 2;
      if (score > bestScore) { bestScore = score; best = v; }
    });
    return best;
  }
  function cleanSpeechText(text) {
    var s = String(text == null ? "" : text)
      .replace(/<[^>]*>/g, " ");
    /* Morse code on its own: say the dots and dashes as words. */
    if (/^[·.\-−\s]+$/.test(s.trim()) && /[·.\-−]/.test(s)) {
      s = s.split("").map(function (ch) {
        if (ch === "·" || ch === ".")
          return lang() === "ar" ? " نقطة " : " dot ";
        if (ch === "-" || ch === "−")
          return lang() === "ar" ? " شرطة " : " dash ";
        return " ";
      }).join("");
    }
    s = s.replace(/·/g, lang() === "ar" ? " نقطة " : " dot ")
      .replace(/−/g, lang() === "ar" ? " شرطة " : " dash ")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, " ")
      .replace(/[«»“”"*_#>|]/g, " ")
      .replace(/\s+([.!?؟،,؛:])/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
    return s;
  }
  function speechChunks(text) {
    var parts = String(text).split(/(?<=[.!?؟])\s+|\n+/);
    var chunks = [], cur = "";
    parts.forEach(function (part) {
      part = part.trim();
      if (!part) return;
      while (part.length > 180) {
        var cut = part.lastIndexOf(" ", 180);
        if (cut < 60) cut = 180;
        if (cur) { chunks.push(cur); cur = ""; }
        chunks.push(part.slice(0, cut).trim());
        part = part.slice(cut).trim();
      }
      if ((cur + " " + part).trim().length > 180) {
        if (cur) chunks.push(cur);
        cur = part;
      } else cur = (cur + " " + part).trim();
    });
    if (cur) chunks.push(cur);
    return chunks.length ? chunks : [text];
  }
  function voiceFail(msg, opts) {
    voiceMsg = msg;
    if (!opts.quiet && opts.bubble !== false)
      tamimSay({ kind: "text", text: msg }, "wave", 8000, { speak: false });
    return false;
  }
  function speakText(text, opts) {
    opts = opts || {};
    var clean = cleanSpeechText(text);
    if (!clean) return false;
    if (!state.sound) return voiceFail(t("voiceMutedNote"), opts);
    if (!opts.force && !tamimState().voiceOn) return false;
    if (opts.force) voice.gesture = true;
    if (!voice.gesture) {
      /* Browsers need a user gesture first: remember the greeting and
         speak it after the player's first tap. */
      voice.pending = { text: clean, bubble: tamim.bubble };
      return false;
    }
    var synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== "function")
      return voiceFail(t("voiceUnavailable"), opts);
    var wantLang = lang() === "ar" ? "ar-DZ" : "en-US";
    var picked = pickVoice(wantLang);
    if (voice.voices.length && !picked)
      return voiceFail(t("voiceUnavailable"), opts);
    if (anthemSession && anthemSession.mode === "tts") stopAnthemAudio();
    var seq = ++voice.seq;
    voice.pending = null;
    voiceMsg = null;
    voice.speaking = true;
    if (opts.bubble !== false) {
      tamimSay({ kind: "text", text: opts.bubbleText || clean },
        opts.mood || null, 0, { speak: false, keepBubble: true,
          moodMs: Math.min(30000, 2500 + clean.length * 90) });
    }
    renderTamim();
    var chunks = speechChunks(clean);
    var speakChunk = function (idx) {
      if (seq !== voice.seq) return;
      if (idx >= chunks.length) {
        voice.speaking = false;
        renderTamim();
        if (tamim.bubble && tamim.bubble.kind === "text" &&
            tamim.bubble.text === (opts.bubbleText || clean)) {
          if (tamim.bubbleTimer) clearTimeout(tamim.bubbleTimer);
          tamim.bubbleTimer = setTimeout(function () {
            tamim.bubble = null;
            if (!tamim.walking) tamim.mood = tamimBaseMood();
            renderTamim();
          }, 2400);
        }
        if (opts.onEnd) opts.onEnd();
        return;
      }
      var u = new window.SpeechSynthesisUtterance(chunks[idx]);
      u.lang = wantLang;
      u.rate = voiceRate() * (opts.rateFactor || 1);
      u.pitch = 1.15; // slightly youthful
      u.volume = 1;
      if (picked) u.voice = picked;
      u.onstart = function () {
        if (seq === voice.seq) { voice.speaking = true; renderTamim(); }
      };
      u.onend = function () { speakChunk(idx + 1); };
      u.onerror = function (ev) {
        if (seq !== voice.seq) return;
        if (ev && (ev.error === "canceled" || ev.error === "interrupted")) return;
        voice.speaking = false;
        renderTamim();
        voiceFail(t("voiceUnavailable"), opts);
      };
      try { synth.speak(u); } catch (e) { u.onerror(); }
    };
    try { synth.cancel(); } catch (e) { /* ignore */ }
    speakChunk(0);
    return true;
  }
  function stopSpeech(keepAnthem) {
    voice.seq++;
    voice.pending = null;
    if (!keepAnthem && anthemSession && anthemSession.mode === "tts")
      stopAnthemAudio();
    var synth = window.speechSynthesis;
    if (synth) { try { synth.cancel(); } catch (e) { /* ignore */ } }
    if (voice.speaking) { voice.speaking = false; renderTamim(); }
  }
  function maybeSpeakPending() {
    var pending = voice.pending;
    if (!pending || voice.speaking) return;
    voice.pending = null;
    if (tamim.bubble !== pending.bubble) return;
    speakText(pending.text, { bubble: false, quiet: true });
  }
  function questionSpeechText(q) {
    var ordAr = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"];
    var ordEn = ["one", "two", "three", "four", "five", "six"];
    var text = t("questionIntro") + ": " + cleanSpeechText(L(q.q));
    if (!/[.!?؟]$/.test(text)) text += lang() === "ar" ? "؟" : ".";
    var opts = (q.options && q.options[lang()]) || [];
    if (opts.length) {
      text += " " + t("optionsIntro") + ": ";
      opts.forEach(function (opt, i) {
        text += (lang() === "ar"
          ? "الاختيار " + (ordAr[i] || (i + 1)) + ": "
          : "Option " + (ordEn[i] || (i + 1)) + ": ") +
          cleanSpeechText(opt) + ". ";
      });
    }
    return text.trim();
  }
  function currentQuestion(kind) {
    if (kind === "lesson" && lesson) {
      var item = lesson.queue[lesson.idx];
      return item ? questionAt(section(), item.u, item.q) : null;
    }
    if (kind === "wilaya" && mapQuiz && !mapQuiz.done)
      return mapQuiz.questions[mapQuiz.idx] || null;
    if (kind === "activity" && activity) return activity.currentQ || null;
    if (kind === "story" && storySession && storySession.phase === "quiz") {
      var ch = storyChapterById(storySession.chapterId);
      return ch ? ch.quiz[storySession.quizIdx] || null : null;
    }
    return null;
  }
  function readCurrentQuestion(kind) {
    var q = currentQuestion(kind);
    if (!q) return false;
    return speakText(questionSpeechText(q),
      { force: true, mood: "think" });
  }
  function voiceToolbar(kind) {
    var ts = tamimState();
    return '<div class="voice-toolbar">' +
      '<button class="voice-btn" data-action="read-question" data-kind="' +
      kind + '">🔊 ' + esc(t("readQuestion")) + '</button>' +
      '<button class="voice-btn voice-stop-btn" data-action="voice-stop" ' +
      'aria-label="' + esc(t("stopSpeaking")) + '" title="' +
      esc(t("stopSpeaking")) + '">⏹</button>' +
      '<button class="voice-btn voice-auto' + (ts.autoRead ? " active" : "") +
      '" data-action="voice-auto-toggle" aria-pressed="' +
      (ts.autoRead ? "true" : "false") + '">📖 ' + esc(t("autoReadShort")) +
      ': ' + esc(ts.autoRead ? t("voiceOn") : t("voiceOff")) + '</button></div>' +
      (voiceMsg ? '<div class="voice-msg">' + esc(voiceMsg) + '</div>' : '');
  }
  function maybeAutoRead(force) {
    var ts = tamimState();
    if (!ts.autoRead || !ts.voiceOn || !state.sound || !voice.gesture)
      return;
    var kind = null, key = null;
    if (view === "lesson" && lesson && !lesson.checked) {
      var item = lesson.queue[lesson.idx];
      kind = "lesson";
      key = "lesson|" + lesson.kind + "|" + lesson.idx + "|" +
        (item ? item.u + "-" + item.q : "");
    } else if (view === "wilaya" && mapQuiz && !mapQuiz.done &&
        !mapQuiz.checked) {
      kind = "wilaya";
      key = "wilaya|" + mapQuiz.n + "|" + mapQuiz.idx;
    } else if (view === "activity" && activity && activity.currentQ &&
        !activity.checked && !activity.lastWhy) {
      kind = "activity";
      key = "activity|" + activity.id + "|" + activity.phase + "|" +
        activity.idx;
    } else if (view === "story-play" && storySession &&
        storySession.phase === "quiz" && !storySession.checked) {
      kind = "story";
      key = "story|" + storySession.chapterId + "|" + storySession.quizIdx;
    }
    if (!kind) return;
    if (!force && voice.autoKey === key) return;
    voice.autoKey = key;
    readCurrentQuestion(kind);
  }
  function voiceSettingsHtml() {
    var ts = tamimState();
    var rates = [["slow", t("rateSlow")], ["normal", t("rateNormal")],
      ["fast", t("rateFast")]];
    var html = '<div class="card voice-settings"><h3>🎙️ ' +
      esc(t("voiceSettingsTitle")) + '</h3><p class="muted">' +
      esc(t("voiceSettingsSub")) + '</p>' +
      '<div class="voice-setting-row"><span>' + esc(t("tamimVoice")) +
      '</span><button class="voice-btn' + (ts.voiceOn ? " active" : "") +
      '" data-action="voice-toggle" aria-pressed="' +
      (ts.voiceOn ? "true" : "false") + '">' +
      esc(ts.voiceOn ? t("voiceOn") : t("voiceOff")) + '</button></div>' +
      '<div class="voice-setting-row"><span>' +
      esc(t("autoReadQuestions")) +
      '</span><button class="voice-btn' + (ts.autoRead ? " active" : "") +
      '" data-action="voice-auto-toggle" aria-pressed="' +
      (ts.autoRead ? "true" : "false") + '">' +
      esc(ts.autoRead ? t("voiceOn") : t("voiceOff")) + '</button></div>' +
      '<div class="voice-setting-row"><span>' + esc(t("speechRate")) +
      '</span><span class="voice-rate-row">';
    rates.forEach(function (r) {
      html += '<button class="voice-btn' + (ts.rate === r[0] ? " active" : "") +
        '" data-action="voice-rate" data-rate="' + r[0] + '">' +
        esc(r[1]) + '</button>';
    });
    html += '</span></div><div class="voice-row">' +
      '<button class="btn secondary small" data-action="voice-test">' +
      esc(t("voiceTest")) + '</button>' +
      '<button class="btn secondary small voice-stop-btn" ' +
      'data-action="voice-stop" aria-label="' + esc(t("stopSpeaking")) +
      '">⏹</button></div>' +
      (voiceMsg ? '<div class="voice-msg">' + esc(voiceMsg) + '</div>' : '') +
      (!state.sound ? '<div class="voice-msg">' + esc(t("voiceMutedNote")) +
        '</div>' : '') +
      '<p class="muted voice-device-note">' + esc(t("voiceDeviceNote")) +
      '</p></div>';
    return html;
  }

  function tamimReducedMotion() {
    try {
      return !!(window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) { return false; }
  }
  function tamimBaseMood() {
    if (view === "celebrate") return "happy";
    if (view === "lesson" && lesson && !lesson.checked) return "think";
    if (view === "activity" && activity && !activity.checked && !activity.lastWhy)
      return "think";
    return "idle";
  }
  function tamimPhraseText(cat, idx) {
    var pack = (window.TAMIM_PHRASES || {})[cat];
    if (!pack) return "";
    var list = pack[lang()] || pack.ar || [];
    if (!list.length) return "";
    return list[((idx || 0) % list.length + list.length) % list.length];
  }
  function tamimBubbleText() {
    if (!tamim.bubble) return "";
    if (tamim.bubble.kind === "text") return tamim.bubble.text || "";
    if (tamim.bubble.kind === "tip") {
      var tips = window.TAMIM_TIPS || [];
      var tip = tips[tamim.bubble.idx % tips.length];
      return tip ? "💡 " + L(tip) : "";
    }
    return tamimPhraseText(tamim.bubble.cat, tamim.bubble.idx);
  }
  function tamimSay(bubble, mood, ms, opts) {
    opts = opts || {};
    if (bubble && bubble.kind === "phrase" && typeof bubble.idx !== "number") {
      var cat = bubble.cat;
      tamim.phraseIdx[cat] = (tamim.phraseIdx[cat] || 0);
      bubble = { kind: "phrase", cat: cat, idx: tamim.phraseIdx[cat] };
      tamim.phraseIdx[cat]++;
    }
    tamim.bubble = bubble;
    if (mood) {
      tamim.mood = mood;
      tamim.moodUntil = Date.now() + (opts.moodMs || ms || 5000);
    }
    if (tamim.bubbleTimer) clearTimeout(tamim.bubbleTimer);
    if (!opts.keepBubble) {
      tamim.bubbleTimer = setTimeout(function () {
        tamim.bubble = null;
        if (!tamim.walking) tamim.mood = tamimBaseMood();
        renderTamim();
      }, ms || 5200);
    }
    renderTamim();
    /* Tamim speaks his phrases and tips aloud (unless this bubble is
       itself the spoken-text display, or auto-read is about to read a
       lesson question and would clash with the encouragement). */
    if (opts.speak !== false && bubble &&
        (bubble.kind === "phrase" || bubble.kind === "tip")) {
      var clash = bubble.kind === "phrase" && bubble.cat === "lesson" &&
        tamimState().autoRead;
      if (!clash) speakText(tamimBubbleText(), { bubble: false, quiet: true });
    }
  }
  function tamimReact(cat, mood) {
    tamimSay({ kind: "phrase", cat: cat }, mood, mood === "sad" ? 6500 : 4500);
  }
  function tamimCharHtml() {
    return '<span class="tamim-flip"><span class="tamim-scene"><span class="tamim-char">' +
      '<span class="t-backpack"></span>' +
      '<span class="t-leg t-leg-l"><span class="t-boot"></span></span>' +
      '<span class="t-leg t-leg-r"><span class="t-boot"></span></span>' +
      '<span class="t-arm t-arm-l"><span class="t-hand"></span></span>' +
      '<span class="t-torso"><span class="t-strap t-strap-l"></span><span class="t-strap t-strap-r"></span>' +
      '<span class="t-pocket t-pocket-l"></span><span class="t-pocket t-pocket-r"></span>' +
      '<span class="t-buttons"></span><span class="t-badge">⚜</span><span class="t-belt"></span></span>' +
      '<span class="t-scarf"></span><span class="t-knot"></span>' +
      '<span class="t-arm t-arm-r"><span class="t-hand"></span></span>' +
      '<span class="t-head">' +
        '<span class="t-ear t-ear-l"></span><span class="t-ear t-ear-r"></span>' +
        '<span class="t-brow t-brow-l"></span><span class="t-brow t-brow-r"></span>' +
        '<span class="t-eye t-eye-l"></span><span class="t-eye t-eye-r"></span>' +
        '<span class="t-nose"></span>' +
        '<span class="t-cheek t-cheek-l"></span><span class="t-cheek t-cheek-r"></span>' +
        '<span class="t-mouth"></span><span class="t-hair"></span>' +
      '</span>' +
      '<span class="t-cap"><span class="t-cap-badge">⚜</span></span>' +
      '<span class="t-brim"></span>' +
      '<span class="t-think">?</span>' +
      '<span class="t-sparkles">✨</span>' +
      '</span></span></span>' +
      '<span class="tamim-shadow"></span>' +
      '<span class="tamim-nameplate">' + esc(t("tamimName")) + '</span>';
  }
  function renderTamim() {
    var root = document.getElementById("tamim-root");
    if (!root) return;
    var ts = tamimState();
    var raised = (view === "lesson" && lesson && lesson.checked) ||
      (view === "activity" && activity && activity.checked);
    var placedSide = ts.pos ? ((ts.pos.x > (window.innerWidth || 360) / 2) ? "b" : "a") : tamim.side;
    root.className = "tamim-root side-" + placedSide +
      " face-" + tamim.facing + " mood-" + tamim.mood +
      (voice.speaking ? " talking" : "") +
      (tamim.walking ? " walking" : "") +
      (tamim.menu ? " menu-open" : "") +
      (raised ? " tamim-raised" : "") +
      (ts.hidden ? " tamim-hidden" : "");
    if (ts.pos && !ts.hidden) {
      var vw = window.innerWidth || 360, vh = window.innerHeight || 640;
      var px = Math.max(2, Math.min(vw - 112, ts.pos.x));
      var py = Math.max(2, Math.min(vh - 160, ts.pos.y));
      root.style.left = px + "px"; root.style.top = py + "px";
      root.style.bottom = "auto";
      root.className += " tamim-placed";
    } else {
      root.style.left = ""; root.style.top = ""; root.style.bottom = "";
    }
    if (ts.hidden) {
      root.innerHTML = '<button class="tamim-show" data-action="tamim-show" ' +
        'aria-label="' + esc(t("tamimShow")) + '" title="' + esc(t("tamimShow")) +
        '">⚜️</button>';
      return;
    }
    var html = "";
    if (tamim.bubble || tamim.menu) {
      html += '<div class="tamim-bubble"><div class="tamim-bubble-name">⚜️ ' +
        esc(t("tamimName")) +
        (voice.speaking ? ' <span class="tamim-speaking">🔊 ' +
          esc(t("tamimSpeaking")) + '</span>' : '') +
        '</div><div class="tamim-bubble-text">' +
        esc(tamim.bubble ? tamimBubbleText() : t("tamimTapHint")) + '</div>' +
        (voice.speaking
          ? '<button class="tamim-stop-btn" data-action="voice-stop">⏹ ' +
            esc(t("stopSpeaking")) + '</button>'
          : '') + '</div>';
    }
    if (tamim.menu) {
      var vts = tamimState();
      html += '<div class="tamim-menu">' +
        '<button data-action="tamim-tip">💡 ' + esc(t("tamimTip")) + '</button>' +
        '<button data-action="voice-toggle" aria-pressed="' +
        (vts.voiceOn ? "true" : "false") + '">🎙️ ' + esc(t("tamimVoice")) +
        ': ' + esc(vts.voiceOn ? t("voiceOn") : t("voiceOff")) + '</button>' +
        '<button data-action="voice-auto-toggle" aria-pressed="' +
        (vts.autoRead ? "true" : "false") + '">📖 ' +
        esc(t("autoReadShort")) + ': ' +
        esc(vts.autoRead ? t("voiceOn") : t("voiceOff")) + '</button>' +
        '<button data-action="voice-test">' + esc(t("voiceTest")) + '</button>' +
        '<button data-action="voice-rate-cycle">⏩ ' + esc(t("speechRate")) +
        ': ' + esc(t(vts.rate === "slow" ? "rateSlow"
          : vts.rate === "fast" ? "rateFast" : "rateNormal")) + '</button>' +
        '<button data-action="tamim-daily">🎯 ' + esc(t("tamimDaily")) + '</button>' +
        '<button data-action="tamim-anthem">🎵 ' + esc(t("tamimAnthem")) + '</button>' +
        '<button data-action="tamim-map">🗺️ ' + esc(t("tamimMap")) + '</button>' +
        '<button data-action="tamim-enc">📚 ' + esc(t("tamimEnc")) + '</button>' +
        '<button data-action="tamim-patrol">🏆 ' + esc(t("tamimPatrol")) + '</button>' +
        '<button data-action="tamim-certs">🎓 ' + esc(t("tamimCerts")) + '</button>' +
        '<button data-action="tamim-tools">🧭 ' + esc(t("tamimTools")) + '</button>' +
        '<button data-action="tamim-hide">👋 ' + esc(t("tamimHide")) + '</button>' +
        '</div>';
    }
    html += '<button class="tamim-char-btn" data-action="tamim-tap" aria-label="' +
      esc(t("tamimName")) + '" title="' + esc(t("tamimName")) + '">' +
      tamimCharHtml() + '</button>';
    root.innerHTML = html;
  }
  function tamimWalk() {
    if (tamimState().hidden || tamimState().pos || tamim.menu ||
        voice.speaking || tamimReducedMotion()) return;
    if (typeof document !== "undefined" && document.hidden) return;
    tamim.facing = tamim.side === "a" ? "right" : "left";
    tamim.side = tamim.side === "a" ? "b" : "a";
    tamim.walking = true;
    tamim.mood = "walk";
    renderTamim();
    setTimeout(function () {
      tamim.walking = false;
      tamim.facing = tamim.side === "a" ? "right" : "left";
      if (Date.now() >= tamim.moodUntil) tamim.mood = tamimBaseMood();
      renderTamim();
    }, 3200);
  }
  function tamimOnRender(prevView) {
    if (!tamim.walking && Date.now() >= tamim.moodUntil)
      tamim.mood = tamimBaseMood();
    if (view !== prevView) {
      tamim.menu = false;
      tamim.moodUntil = 0;
      if (!tamim.walking) tamim.mood = tamimBaseMood();
      if (view === "celebrate" && tamim.pending) {
        var cat = tamim.pending;
        tamim.pending = null;
        if (cat === "streak") tamim.streakCheered = true;
        tamimReact(cat, "happy");
        return;
      }
      if (view === "path" || view === "sections") {
        if (!tamim.greeted) {
          tamim.greeted = true;
          tamimReact("greeting", "wave");
          setTimeout(function () {
            if (view === "path" && section() && !tamim.dailyReminded &&
                !dailyDoneToday(prog()) && !tamim.menu) {
              tamim.dailyReminded = true;
              tamimReact("dailyReminder", "wave");
            }
          }, 7000);
          return;
        }
        if (view === "path" && section()) {
          var p = prog();
          if (!dailyDoneToday(p) && !tamim.dailyReminded) {
            tamim.dailyReminded = true;
            tamimReact("dailyReminder", "wave");
            return;
          }
          var curSeason = activeSeason();
          if (curSeason && !tamim.seasonReminded) {
            tamim.seasonReminded = true;
            tamimSay({ kind: "text", text: t("seasonTamim")
              .replace("{name}", L(curSeason.season.name)) }, "wave", 7000);
            return;
          }
          if (p.streak >= 3 && !tamim.streakCheered) {
            tamim.streakCheered = true;
            tamimReact("streak", "happy");
            return;
          }
        }
      } else if (view === "lesson" || view === "activity") {
        if (tamim.suppressLessonBubble) {
          tamim.suppressLessonBubble = false;
        } else if (tamim.lessonBubbles < 3) {
          tamim.lessonBubbles++;
          tamimReact("lesson", "think");
          return;
        }
      }
    }
    renderTamim();
  }
  /* Drag Tamim anywhere by finger/mouse (pointer events); a short
     press without movement still counts as a tap and opens his menu.
     Position persists in state.tamim.pos and is clamped on render. */
  function initTamimDrag() {
    var root = document.getElementById("tamim-root");
    if (!root || root.dataset.dragWired) return;
    root.dataset.dragWired = "1";
    var drag = null;
    root.addEventListener("pointerdown", function (ev) {
      var btn = ev.target.closest ? ev.target.closest(".tamim-char-btn") : null;
      if (!btn || tamimState().hidden) return;
      var r = root.getBoundingClientRect();
      drag = { id: ev.pointerId, startX: ev.clientX, startY: ev.clientY,
        baseX: r.left, baseY: r.top, moved: false };
      try { root.setPointerCapture(ev.pointerId); } catch (e) { /* optional */ }
    });
    root.addEventListener("pointermove", function (ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      var dx = ev.clientX - drag.startX, dy = ev.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) < 9) return;
      drag.moved = true;
      tamim.menu = false;
      var vw = window.innerWidth || 360, vh = window.innerHeight || 640;
      var x = Math.max(2, Math.min(vw - 112, drag.baseX + dx));
      var y = Math.max(2, Math.min(vh - 160, drag.baseY + dy));
      root.style.left = x + "px"; root.style.top = y + "px";
      root.style.bottom = "auto";
      root.classList.add("tamim-placed", "tamim-dragging");
      root.classList.toggle("side-b", x > vw / 2);
      root.classList.toggle("side-a", x <= vw / 2);
      tamim.facing = dx < 0 ? "left" : "right";
      ev.preventDefault();
    });
    function endDrag(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      if (drag.moved) {
        tamimState().pos = { x: Math.round(parseFloat(root.style.left) || 0),
          y: Math.round(parseFloat(root.style.top) || 0) };
        tamim.draggedAt = Date.now();
        save(); sound("pop"); renderTamim();
      }
      drag = null;
    }
    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointercancel", endDrag);
    window.addEventListener("resize", function () { renderTamim(); });
  }
  function startTamim() {
    if (tamim.started) return;
    tamim.started = true;
    refreshVoices();
    try {
      var synth = window.speechSynthesis;
      if (synth && synth.addEventListener)
        synth.addEventListener("voiceschanged", refreshVoices);
      else if (synth) synth.onvoiceschanged = refreshVoices;
    } catch (e) { /* voice list refresh is best-effort */ }
    renderTamim();
    initTamimDrag();
    if (!tamimReducedMotion()) {
      setTimeout(tamimWalk, 14000);
      setInterval(tamimWalk, 20000);
    }
  }

  /* ---------------- render root ---------------- */
  function render(keepScroll) {
    var prevView = tamim.lastView;
    if (prevView && view !== prevView) stopSpeech();
    setDir();
    var app = document.getElementById("app");
    if (view === "sections" || !section()) app.innerHTML = renderSections();
    else if (view === "path") app.innerHTML = renderPath();
    else if (view === "league") app.innerHTML = renderLeague();
    else if (view === "activities") app.innerHTML = renderActivities();
    else if (view === "badges") app.innerHTML = renderBadges();
    else if (view === "profile") app.innerHTML = renderProfile();
    else if (view === "lesson") app.innerHTML = renderLesson();
    else if (view === "activity") app.innerHTML = renderActivity();
    else if (view === "celebrate") app.innerHTML = renderCelebrate();
    else if (view === "promo-ceremony") app.innerHTML = renderPromoCeremony();
    else if (view === "anthems") app.innerHTML = renderAnthems();
    else if (view === "anthem") app.innerHTML = renderAnthem();
    else if (view === "map") app.innerHTML = renderMap();
    else if (view === "wilaya") app.innerHTML = renderWilaya();
    else if (view === "encyclopedia") app.innerHTML = renderEncyclopedia();
    else if (view === "enc-entry") app.innerHTML = renderEncEntry();
    else if (view === "patrol") app.innerHTML = renderPatrol();
    else if (view === "certs") app.innerHTML = renderCerts();
    else if (view === "cert") app.innerHTML = renderCert();
    else if (view === "tools") app.innerHTML = renderTools();
    else if (view === "tool") app.innerHTML = renderTool();
    else if (view === "seasons") app.innerHTML = renderSeasons();
    else if (view === "story") app.innerHTML = renderStory();
    else if (view === "story-play") app.innerHTML = renderStoryPlay();
    else if (view === "promise") app.innerHTML = renderPromise();
    else if (view === "leader") app.innerHTML = renderLeader();
    if (!keepScroll) window.scrollTo(0, 0);
    tamimOnRender(prevView);
    tamim.lastView = view;
    maybeAutoRead(false);
  }

  /* ---------------- events ---------------- */
  document.addEventListener("click", function (ev) {
    if (!voice.gesture) {
      voice.gesture = true;
      setTimeout(maybeSpeakPending, 90);
    }
    var el = ev.target.closest ? ev.target.closest("[data-action]") : null;
    if (!el) return;
    var action = el.getAttribute("data-action");
    var p = section() ? prog() : null;
    if (action && action.indexOf("auth-") === 0 && window.TAMIM_AUTH) {
      sound("click");
      window.TAMIM_AUTH.handleAction(action);
      return;
    }
    switch (action) {
      case "lang":
        stopSpeech(); stopAnthemAudio(); stopTools();
        voiceMsg = null; voice.autoKey = null;
        state.lang = lang() === "ar" ? "en" : "ar";
        state.langToggled = true; save(); sound("click"); render(); break;
      case "choose-section": {
        var chosenId = el.getAttribute("data-id");
        if (!sectionUnlocked(chosenId)) {
          sound("wrong");
          toastModal("🔒 " + t("promoTitle"), t("promoLockedSection"));
          break;
        }
        if (highestUnlocked() < 0)
          promoState().highest = sectionIndex(chosenId); // starting section
        state.sectionId = chosenId; prog(); save();
        view = "path"; sound("click"); render(); break;
      }
      case "promo-exam": startPromotionExam(); break;
      case "seasons-open":
        stopAnthemAudio(); stopTools(); seasonMsg = null;
        view = "seasons"; sound("click"); render(); break;
      case "season-mission": {
        var sId = el.getAttribute("data-id");
        var sObj = null;
        SEASONS.forEach(function (x) { if (x.id === sId) sObj = x; });
        if (!sObj || !p) break;
        var sSt = seasonStatus(sObj);
        if (!sSt.active) break;
        var sRec = seasonRecord(p, sSt.win.key);
        var mi = el.getAttribute("data-i");
        if (sRec.missions[mi]) delete sRec.missions[mi];
        else sRec.missions[mi] = true;
        if (checkSeasonReward(p, sObj, sSt.win.key)) {
          seasonMsg = sObj.icon + " " + t("seasonBadgeEarned") + " " +
            L(sObj.badge) + " · " + t("seasonReward") + ": +100 ⭐ +20 💎";
          sound("chest"); tamimReact("correct", "happy");
        } else sound("pop");
        save(); render(true); break;
      }
      case "season-quiz": startSeasonQuiz(el.getAttribute("data-id")); break;
      case "story-open":
        stopAnthemAudio(); stopTools(); storySession = null;
        view = "story"; sound("click"); render(); break;
      case "story-start":
        stopSpeech(); startStoryChapter(el.getAttribute("data-id")); break;
      case "story-close":
        stopSpeech(); storySession = null;
        view = "story"; sound("click"); render(); break;
      case "story-read": {
        voiceMsg = null;
        if (storySession && storySession.phase === "story") {
          var rCh = storyChapterById(storySession.chapterId);
          var rStep = rCh && storySteps(rCh)[storySession.step];
          if (rStep && rStep.type === "scene")
            speakText(L(rCh.scenes[rStep.i].text),
              { force: true, bubble: false, mood: "think" });
          else if (rStep && rStep.type === "decision")
            speakText(L(rCh.decisions[rStep.i].prompt),
              { force: true, bubble: false, mood: "think" });
        }
        if (voiceMsg) render(true); else renderTamim();
        break;
      }
      case "story-choice": {
        if (!storySession || storySession.phase !== "story" ||
            storySession.decisionChoice >= 0) break;
        var dCh = storyChapterById(storySession.chapterId);
        var dStep = storySteps(dCh)[storySession.step];
        if (!dStep || dStep.type !== "decision") break;
        storySession.decisionChoice = Number(el.getAttribute("data-i"));
        sound("pop"); render(true);
        speakText(L(dCh.decisions[dStep.i]
          .choices[storySession.decisionChoice].feedback),
          { bubble: false, quiet: true });
        break;
      }
      case "story-continue": {
        if (!storySession || storySession.phase !== "story") break;
        stopSpeech();
        storySession.step++;
        storySession.decisionChoice = -1;
        sound("click"); render();
        speakStoryCurrent();
        break;
      }
      case "story-quiz-start":
        if (!storySession) break;
        stopSpeech();
        storySession.phase = "quiz"; storySession.quizIdx = 0;
        storySession.selected = -1; storySession.checked = false;
        storySession.correct = 0;
        sound("click"); render(); break;
      case "story-quiz-retry":
        if (!storySession) break;
        stopSpeech();
        storySession.phase = "quiz"; storySession.quizIdx = 0;
        storySession.selected = -1; storySession.checked = false;
        storySession.correct = 0; storySession.result = null;
        sound("click"); render(); break;
      case "story-option":
        if (storySession && storySession.phase === "quiz" &&
            !storySession.checked) {
          storySession.selected = Number(el.getAttribute("data-i"));
          sound("click"); render(true);
        }
        break;
      case "story-check": {
        if (!storySession || storySession.phase !== "quiz" ||
            storySession.checked || storySession.selected < 0) break;
        stopSpeech();
        var qCh = storyChapterById(storySession.chapterId);
        var sQ = qCh.quiz[storySession.quizIdx];
        storySession.checked = true;
        if (storySession.selected === sQ.correct) {
          storySession.correct++;
          sound("correct"); tamimReact("correct", "happy");
        } else { sound("wrong"); tamimReact("wrong", "sad"); }
        render(true); break;
      }
      case "story-quiz-continue": {
        if (!storySession || storySession.phase !== "quiz") break;
        stopSpeech();
        var cCh = storyChapterById(storySession.chapterId);
        storySession.quizIdx++;
        storySession.selected = -1; storySession.checked = false;
        if (storySession.quizIdx >= cCh.quiz.length) finishStoryQuiz();
        else render();
        break;
      }
      case "promise-open":
        stopAnthemAudio(); stopTools();
        promiseUi = null; promiseUiState();
        view = "promise"; sound("click"); render(); break;
      case "promise-tab": {
        stopSpeech();
        var pUi = promiseUiState();
        pUi.tab = el.getAttribute("data-id");
        pUi.phase = "learn"; pUi.revealed = {}; pUi.result = null;
        pUi.badgeJustEarned = false;
        sound("click"); render(); break;
      }
      case "promise-read": {
        voiceMsg = null;
        var rUi = promiseUiState(), rData = PROMISE_LAW[rUi.tab];
        var what = el.getAttribute("data-what");
        var readText = L(rData.promise);
        if (what === "law")
          readText = rData.law.map(function (item, i) {
            return (i + 1) + ". " + L(item.text);
          }).join(". ");
        else if (what === "item") {
          var rItem = rData.law[Number(el.getAttribute("data-i"))];
          if (rItem) readText = L(rItem.text) + ". " + L(rItem.explain);
        }
        speakText(readText, { force: true, bubble: false, mood: "think" });
        if (voiceMsg) render(true); else renderTamim();
        break;
      }
      case "promise-memorize": {
        var mUi = promiseUiState();
        mUi.memorize = !mUi.memorize;
        if (mUi.memorize) mUi.revealed = {};
        sound("click"); render(true); break;
      }
      case "promise-word": {
        var wUi = promiseUiState();
        wUi.revealed[el.getAttribute("data-k")] = true;
        sound("pop"); render(true); break;
      }
      case "promise-show-all": {
        var sUi = promiseUiState(), sData = PROMISE_LAW[sUi.tab];
        L(sData.promise).split(/\s+/).forEach(function (w, i) {
          sUi.revealed["promise:" + i] = true;
        });
        sData.law.forEach(function (item, li) {
          L(item.text).split(/\s+/).forEach(function (w, i) {
            sUi.revealed["law" + li + ":" + i] = true;
          });
        });
        sound("click"); render(true); break;
      }
      case "promise-hide-all":
        promiseUiState().revealed = {};
        sound("click"); render(true); break;
      case "promise-quiz-start": {
        stopSpeech();
        var qUi = promiseUiState();
        qUi.phase = "quiz"; qUi.quizIdx = 0; qUi.selected = -1;
        qUi.checked = false; qUi.correct = 0; qUi.result = null;
        sound("click"); render(); break;
      }
      case "promise-option": {
        var oUi = promiseUiState();
        if (oUi.phase === "quiz" && !oUi.checked && !oUi.result) {
          oUi.selected = Number(el.getAttribute("data-i"));
          sound("click"); render(true);
        }
        break;
      }
      case "promise-check": {
        var cUi = promiseUiState();
        if (cUi.phase !== "quiz" || cUi.checked || cUi.selected < 0 ||
            cUi.result) break;
        stopSpeech();
        var cQ = PROMISE_LAW[cUi.tab].quiz[cUi.quizIdx];
        cUi.checked = true;
        if (cUi.selected === cQ.correct) {
          cUi.correct++;
          sound("correct"); tamimReact("correct", "happy");
        } else { sound("wrong"); tamimReact("wrong", "sad"); }
        render(true); break;
      }
      case "promise-quiz-continue": {
        var nUi = promiseUiState();
        if (nUi.phase !== "quiz" || nUi.result) break;
        stopSpeech();
        nUi.quizIdx++; nUi.selected = -1; nUi.checked = false;
        if (nUi.quizIdx >= PROMISE_LAW[nUi.tab].quiz.length)
          finishPromiseQuiz();
        else render();
        break;
      }
      case "promise-ceremony": {
        stopSpeech();
        var ceUi = promiseUiState();
        ceUi.phase = "ceremony"; ceUi.badgeJustEarned = false;
        sound("click"); render();
        speakText(L(PROMISE_LAW[ceUi.tab].promise),
          { bubble: false, quiet: true });
        break;
      }
      case "promise-ceremony-confirm": {
        if (!p) break;
        var cfUi = promiseUiState();
        var cfRec = ensurePromiseLaw(p)[cfUi.tab];
        if (!cfRec.ceremonyDate)
          cfRec.ceremonyDate = new Date().toISOString().slice(0, 10);
        cfUi.badgeJustEarned = checkPromiseReward(p, cfUi.tab);
        cfUi.phase = "ceremony-done";
        touchStreak(p); save();
        sound("complete"); tamimReact("badge", "happy");
        render(); break;
      }
      case "promise-back": {
        stopSpeech();
        var bUi = promiseUiState();
        bUi.phase = "learn"; bUi.result = null; bUi.badgeJustEarned = false;
        sound("click"); render(); break;
      }
      case "leader-open":
        stopAnthemAudio(); stopTools();
        leaderUi = null; leaderUiState();
        view = "leader"; sound("click"); render(); break;
      case "leader-tab": {
        var ltUi = leaderUiState();
        ltUi.tab = el.getAttribute("data-id") === "leader" ? "leader" : "scout";
        ltUi.msg = null;
        if (p) { ensureLeader(p).isLeader = ltUi.tab === "leader"; save(); }
        sound("click"); render(); break;
      }
      case "leader-done": {
        if (!p) break;
        var ldWk = leaderWeekKey(), ldKey = el.getAttribute("data-id");
        var ldState = ensureLeader(p);
        if (!ldState.done[ldWk]) ldState.done[ldWk] = {};
        if (ldState.done[ldWk][ldKey]) break; // once per week
        var noteEl = document.getElementById("leader-note-" + ldKey);
        ldState.done[ldWk][ldKey] = {
          note: noteEl ? noteEl.value.trim().slice(0, 120) : "",
          date: new Date().toISOString().slice(0, 10) };
        ldState.total += 1;
        addXp(p, 30); p.gems += 5;
        touchStreak(p); save();
        leaderUiState().msg = t("leaderDoneMsg");
        sound("complete"); tamimReact("badge", "happy");
        render(true); break;
      }
      case "leader-custom-add": {
        if (!p) break;
        var lcEl = document.getElementById("leader-custom");
        var lcText = lcEl ? lcEl.value.trim().slice(0, 140) : "";
        if (!lcText) break;
        ensureLeader(p).custom[leaderWeekKey()] = lcText;
        save(); sound("click"); render(true); break;
      }
      case "leader-pick": {
        if (!p) break;
        leaderSaveAssignInputs(p);
        var lpWk = leaderWeekKey(), lpId = el.getAttribute("data-id");
        var lpState = ensureLeader(p);
        if (!Array.isArray(lpState.picks[lpWk])) lpState.picks[lpWk] = [];
        var lpIdx = lpState.picks[lpWk].indexOf(lpId);
        if (lpIdx !== -1) lpState.picks[lpWk].splice(lpIdx, 1);
        else if (lpState.picks[lpWk].length < 3) lpState.picks[lpWk].push(lpId);
        save(); sound("click"); render(true); break;
      }
      case "leader-assign-save":
        if (p) { leaderSaveAssignInputs(p); save(); }
        sound("click"); render(true); break;
      case "leader-copy": {
        if (p) { leaderSaveAssignInputs(p); save(); }
        var copyText = p ? leaderAssignmentText(p) : "";
        var copyDone = function (ok) {
          leaderUiState().msg = t(ok ? "leaderCopied" : "leaderCopyFail");
          render(true);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(copyText).then(
            function () { copyDone(true); },
            function () { copyDone(false); });
        } else {
          var ta = document.getElementById("leader-assign-text");
          var okCopy = false;
          if (ta) { ta.select(); try { okCopy = document.execCommand("copy"); } catch (e) { okCopy = false; } }
          copyDone(okCopy);
        }
        break;
      }
      case "leader-share": {
        if (p) { leaderSaveAssignInputs(p); save(); }
        var shareText = p ? leaderAssignmentText(p) : "";
        if (navigator.share) {
          navigator.share({ title: t("leaderAssignHead"), text: shareText })
            .catch(function () { /* user cancelled */ });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareText).then(function () {
            leaderUiState().msg = t("leaderCopied"); render(true);
          }, function () {
            leaderUiState().msg = t("leaderCopyFail"); render(true);
          });
        }
        break;
      }
      case "promo-go-next": {
        var nx = SECTIONS[sectionIndex(state.sectionId) + 1];
        if (nx && sectionUnlocked(nx.id)) {
          state.sectionId = nx.id; prog(); save();
          view = "path"; sound("click"); render();
        }
        break;
      }
      case "promo-go-section":
        promoCeremony = null; view = "path"; sound("click"); render(); break;
      case "promo-cert":
        certId = el.getAttribute("data-id"); certMsg = null;
        view = "cert"; sound("click"); render(); break;
      case "nav":
        stopAnthemAudio(); stopTools();
        view = el.getAttribute("data-view"); sound("click"); render(); break;
      case "anthems-open":
        stopAnthemAudio(); anthemMsg = null;
        view = "anthems"; sound("click"); render(); break;
      case "anthem-open":
        stopAnthemAudio(); anthemMsg = null;
        anthemId = el.getAttribute("data-id");
        view = "anthem"; sound("click"); render(); break;
      case "anthem-melody": playAnthemMelody(anthemById(anthemId)); break;
      case "anthem-read": readAnthemAloud(anthemById(anthemId)); break;
      case "anthem-stop":
        stopAnthemAudio(); anthemMsg = null; render(true); break;
      case "map-open":
        stopAnthemAudio(); mapQuiz = null;
        view = "map"; sound("click"); render(); break;
      case "map-filter": mapFilter = el.getAttribute("data-cat"); sound("click"); render(true); break;
      case "wilaya-open":
        wilayaNum = Number(el.getAttribute("data-n")); mapQuiz = null;
        view = "wilaya"; sound("click"); render(); break;
      case "wilaya-quiz-start": startWilayaQuiz(wilayaNum); sound("click"); render(true); break;
      case "wilaya-option":
        if (mapQuiz && !mapQuiz.checked) {
          mapQuiz.selected = Number(el.getAttribute("data-i")); sound("click"); render(true);
        }
        break;
      case "wilaya-check": {
        if (!mapQuiz || mapQuiz.checked || mapQuiz.selected < 0) break;
        stopSpeech();
        var mq = mapQuiz.questions[mapQuiz.idx];
        mapQuiz.checked = true;
        if (mapQuiz.selected === mq.correct) {
          mapQuiz.correctCount++; sound("correct"); tamimReact("correct", "happy");
        } else { sound("wrong"); tamimReact("wrong", "sad"); }
        render(true); break;
      }
      case "wilaya-continue":
        if (!mapQuiz) break;
        stopSpeech();
        mapQuiz.idx++; mapQuiz.selected = -1; mapQuiz.checked = false;
        if (mapQuiz.idx >= mapQuiz.questions.length) finishWilayaQuiz();
        else render(true);
        break;
      case "enc-open":
        stopAnthemAudio(); encMsg = null;
        view = "encyclopedia"; sound("click"); render(); break;
      case "enc-filter": encFilter = el.getAttribute("data-cat"); sound("click"); render(true); break;
      case "enc-open-entry": openEncEntry(el.getAttribute("data-id")); break;
      case "enc-fav": {
        var favId = el.getAttribute("data-id");
        if (p.encFav[favId]) delete p.encFav[favId];
        else p.encFav[favId] = true;
        save(); sound("pop"); render(true); break;
      }
      case "stat-hearts": showHeartsModal(); break;
      case "modal-close": closeModal(); break;
      case "modal-back": if (ev.target === el) closeModal(); break;
      case "hearts-review": startReview(); break;
      case "banner-review": startReview(); break;
      case "start-daily": startDaily(); break;
      case "celebrate-review": startReview(); break;
      case "hearts-refill":
        if (p.hearts >= MAX_HEARTS) { closeModal(); break; }
        if (p.gems >= 50) { p.gems -= 50; p.hearts = MAX_HEARTS; p.lastHeartAt = Date.now(); save(); closeModal(); sound("chest"); render(); }
        else toastModal(t("refillHearts"), t("notEnoughGems"));
        break;
      case "node-lesson": {
        var i = Number(el.getAttribute("data-i"));
        var cur = firstIncomplete(p, section());
        if (!isLessonDone(p, i) && i !== cur) { toastModal(t("lesson") + " " + (i + 1), t("lessonLocked")); break; }
        startLesson(i); break;
      }
      case "node-chest": {
        var chestId = el.getAttribute("data-id");
        if (el.getAttribute("data-ready") !== "1") { toastModal(t("chest"), t("chestLocked")); break; }
        if (!p.chests[chestId]) {
          p.chests[chestId] = true; p.gems += 20; touchStreak(p); save(); sound("chest");
          toastModal("🎁 " + t("chestOpened"), "+20 💎");
          render();
        }
        break;
      }
      case "node-final":
        if (el.getAttribute("data-ready") !== "1") { toastModal(t("final"), t("lessonLocked")); break; }
        startFinal(); break;
      case "option":
        if (!lesson.checked) { lesson.selected = Number(el.getAttribute("data-i")); sound("click"); render(); }
        break;
      case "check": checkAnswer(); break;
      case "continue": continueLesson(); break;
      case "close-lesson":
        stopTimer(); lesson = null; view = "path"; save(); render(); break;
      case "celebrate-path":
        view = celebrate && celebrate.backToSeasons ? "seasons" : "path";
        render(); break;
      case "act-filter": actFilter = el.getAttribute("data-cat"); sound("click"); render(); break;
      case "activity-open": startActivity(el.getAttribute("data-id")); break;
      case "activity-close": activity = null; view = "activities"; render(); break;
      case "activity-start-quiz":
        stopSpeech();
        activity.phase = "quiz"; activity.idx = 0; activity.selected = -1;
        activity.checked = false; activity.currentQ = null; render(); break;
      case "fire-step":
      case "order-step": {
        var stepAct = activityById(activity.id);
        var stepIdx = Number(el.getAttribute("data-i"));
        var expected = activity.doneSteps.length;
        if (stepIdx === expected) {
          activity.doneSteps.push(stepIdx); activity.lastWhy = null; sound("correct");
          if (activity.doneSteps.length >= stepAct.steps.length) {
            render();
            if (stepAct.quiz && activity.phase === "play") {
              var doneId = activity.id;
              setTimeout(function () {
                if (!activity || activity.id !== doneId) return;
                activity.phase = "quiz"; activity.idx = 0;
                activity.selected = -1; activity.checked = false;
                activity.currentQ = null; render();
              }, 650);
            } else setTimeout(finishActivity, 650);
          }
          else render();
        } else {
          activity.errors++; sound("wrong");
          activity.lastWhy = L(stepAct.steps[expected].why);
          tamimReact("wrong", "sad");
          render();
        }
        break;
      }
      case "morse-play":
        morseBeep(el.getAttribute("data-code") || ""); break;
      case "act-option":
        if (!activity.checked) { activity.selected = Number(el.getAttribute("data-i")); sound("click"); render(); }
        break;
      case "act-check": {
        stopSpeech();
        var a = activityById(activity.id);
        var q;
        if (activity.id === "compass") {
          var round = activity.rounds[activity.idx];
          q = { correct: round.options.indexOf(round.dir) };
        } else if (activity.rounds && activity.rounds.length) {
          q = { correct: activity.rounds[activity.idx].correct };
        } else q = a.quiz[activity.idx];
        activity.checked = true;
        if (activity.selected === q.correct) { sound("correct"); tamimReact("correct", "happy"); }
        else { activity.errors++; sound("wrong"); tamimReact("wrong", "sad"); }
        render(); break;
      }
      case "act-continue": {
        stopSpeech();
        var total = (activity.rounds && activity.rounds.length)
          ? activity.rounds.length : activityById(activity.id).quiz.length;
        activity.idx++; activity.selected = -1; activity.checked = false;
        if (activity.idx >= total) finishActivity(); else render();
        break;
      }
      case "compass-point": {
        if (activity.lastWhy) break;
        stopSpeech();
        var r = activity.rounds[activity.idx];
        if (!r || r.type !== "tap") break;
        var tapped = el.getAttribute("data-id");
        if (tapped === r.dir) {
          sound("correct");
          activity.idx++;
          if (activity.idx >= activity.rounds.length) finishActivity(); else render();
        } else {
          activity.errors++; sound("wrong");
          var target = activityById("compass").directions.filter(function (d) { return d.id === r.dir; })[0];
          activity.lastWhy = L(target.why);
          tamimReact("wrong", "sad");
          render();
        }
        break;
      }
      case "compass-continue":
        stopSpeech();
        activity.lastWhy = null; activity.idx++;
        if (activity.idx >= activity.rounds.length) finishActivity(); else render();
        break;
      case "pack-item": {
        var pi = Number(el.getAttribute("data-i"));
        activity.packSelected[pi] = !activity.packSelected[pi];
        sound("click"); render(); break;
      }
      case "pack-check": {
        stopSpeech();
        var items = activityById("packing").items;
        activity.checked = true; activity.packWhys = []; activity.errors = 0;
        items.forEach(function (item, idx) {
          var sel = !!activity.packSelected[idx];
          if (sel !== item.useful) { activity.errors++; activity.packWhys.push(L(item.why)); }
        });
        sound(activity.errors === 0 ? "correct" : "wrong");
        tamimReact(activity.errors === 0 ? "correct" : "wrong",
          activity.errors === 0 ? "happy" : "sad");
        render(); break;
      }
      case "pack-continue": finishActivity(); break;
      case "patrol-open":
        stopAnthemAudio(); stopTools(); patrolMsg = null;
        view = "patrol"; sound("click"); render(); break;
      case "patrol-emblem":
        patrolEmblemSel = el.getAttribute("data-id"); sound("pop"); render(true); break;
      case "patrol-color":
        patrolColorSel = el.getAttribute("data-id"); sound("pop"); render(true); break;
      case "patrol-create": {
        var nameInput = document.getElementById("patrol-name");
        var patrolName = nameInput ? nameInput.value.trim().slice(0, 40) : "";
        if (!patrolName) { patrolMsg = t("patrolNameNeeded"); render(true); break; }
        ensureClub(p);
        p.patrol = { name: patrolName, emblem: patrolEmblemSel,
          color: patrolColorSel, joined: false };
        patrolMsg = null; save(); sound("complete");
        tamimReact("badge", "happy"); render(); break;
      }
      case "patrol-join": {
        var codeInput = document.getElementById("patrol-code");
        var joinNameInput = document.getElementById("patrol-join-name");
        var decoded = decodePatrolCode(codeInput ? codeInput.value : "");
        var typedName = joinNameInput ? joinNameInput.value.trim().slice(0, 40) : "";
        ensureClub(p);
        if (decoded) {
          p.patrol = { name: decoded.name, emblem: decoded.emblem,
            color: decoded.color, joined: true };
          patrolMsg = null; save(); sound("complete");
          tamimReact("badge", "happy"); render();
        } else if (typedName) {
          var hash = window.LEAGUE.hashSeed("patrol-join|" + typedName);
          p.patrol = { name: typedName,
            emblem: PATROL_EMBLEMS[hash % PATROL_EMBLEMS.length],
            color: PATROL_COLORS[hash % PATROL_COLORS.length], joined: true };
          patrolMsg = null; save(); sound("complete");
          tamimReact("badge", "happy"); render();
        } else { patrolMsg = t("patrolBadCode"); render(true); }
        break;
      }
      case "patrol-copy": {
        var code = patrolCodeFor(p.patrol);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(function () {
            patrolMsg = t("patrolCopied"); render(true);
          }).catch(function () {
            patrolMsg = t("patrolCopyFail"); render(true);
          });
        } else { patrolMsg = t("patrolCopyFail"); render(true); }
        break;
      }
      case "patrol-claim": {
        ensureClub(p);
        var missionId = el.getAttribute("data-id");
        var mission = patrolMissionsForWeek(p.weekKey)
          .filter(function (m) { return m.id === missionId; })[0];
        if (!mission) break;
        if (!p.patrolClaims[p.weekKey]) p.patrolClaims[p.weekKey] = {};
        if (p.patrolClaims[p.weekKey][missionId]) break;
        if (missionProgress(p, mission) < mission.target) break;
        p.patrolClaims[p.weekKey][missionId] = true;
        addXp(p, mission.xp);
        p.gems += mission.gems;
        touchStreak(p);
        patrolMsg = t("patrolRewardDone")
          .replace("{xp}", mission.xp).replace("{gems}", mission.gems);
        save(); sound("complete");
        tamimReact("badge", "happy"); render(true); break;
      }
      case "patrol-leave":
        showModal('<h3>🏆 ' + esc(t("patrolLeave")) + '</h3><p>' +
          esc(t("patrolLeaveConfirm")) + '</p>' +
          '<div class="row-btns"><button class="btn danger" data-action="patrol-leave-confirm">' +
          esc(t("patrolLeave")) + '</button>' +
          '<button class="btn secondary" data-action="modal-close">' +
          esc(t("cancel")) + '</button></div>');
        break;
      case "patrol-leave-confirm":
        ensureClub(p); p.patrol = null; patrolMsg = null;
        save(); closeModal(); sound("click"); render(); break;
      case "certs-open":
        stopAnthemAudio(); stopTools(); certMsg = null;
        view = "certs"; sound("click"); render(); break;
      case "scout-name-save": {
        var scoutInput = document.getElementById("scout-name");
        ensureClub(p);
        p.scoutName = scoutInput ? scoutInput.value.trim().slice(0, 40) : "";
        certMsg = p.scoutName ? null : t("scoutNameNeeded");
        save(); sound("pop"); render(true); break;
      }
      case "cert-open":
        ensureClub(p);
        if (!p.scoutName.trim()) { certMsg = t("scoutNameNeeded"); render(true); break; }
        certId = el.getAttribute("data-id"); certMsg = null;
        view = "cert"; sound("click"); render(); break;
      case "cert-download": downloadCertificate(); break;
      case "cert-share": shareCertificate(); break;
      case "tools-open":
        stopAnthemAudio(); stopTools(); toolMsg = null; toolId = null;
        view = "tools"; sound("click"); render(); break;
      case "tool-open":
        stopTools(); toolMsg = null;
        toolId = el.getAttribute("data-id");
        view = "tool"; sound("click"); render(); break;
      case "compass-start": startCompass(); break;
      case "flash-mode": toolMsg = null; setFlashMode(el.getAttribute("data-id")); break;
      case "flash-torch": toolMsg = null; startTorch(); break;
      case "flash-off": stopTools(); render(true); break;
      case "whistle-play": {
        var sig = WHISTLE_SIGNALS.filter(function (x) {
          return x.id === el.getAttribute("data-id");
        })[0];
        if (sig) playWhistle(sig);
        break;
      }
      case "steps-start": startSteps(); break;
      case "steps-stop": {
        var stp = toolState.steps;
        if (stp.handler && window.removeEventListener)
          window.removeEventListener("devicemotion", stp.handler);
        stp.handler = null; stp.running = false;
        sound("click"); render(true); break;
      }
      case "steps-reset":
        toolState.steps.count = 0; sound("pop"); render(true); break;
      case "pack-toggle": {
        ensureClub(p);
        var packId = el.getAttribute("data-id");
        if (p.pack.checked[packId]) delete p.pack.checked[packId];
        else p.pack.checked[packId] = true;
        save(); sound("pop"); render(true); break;
      }
      case "pack-add": {
        var packInput = document.getElementById("pack-add");
        var packText = packInput ? packInput.value.trim().slice(0, 60) : "";
        if (!packText) break;
        ensureClub(p);
        p.pack.custom.push(packText);
        save(); sound("pop"); render(true); break;
      }
      case "pack-remove": {
        ensureClub(p);
        var rmIdx = Number(String(el.getAttribute("data-id")).replace("custom-", ""));
        if (rmIdx >= 0 && rmIdx < p.pack.custom.length) {
          p.pack.custom.splice(rmIdx, 1);
          var newChecked = {};
          Object.keys(p.pack.checked).forEach(function (k) {
            if (k.indexOf("custom-") !== 0) newChecked[k] = true;
            else {
              var ci = Number(k.replace("custom-", ""));
              if (ci < rmIdx) newChecked[k] = true;
              else if (ci > rmIdx) newChecked["custom-" + (ci - 1)] = true;
            }
          });
          p.pack.checked = newChecked;
          save();
        }
        sound("pop"); render(true); break;
      }
      case "pack-reset":
        ensureClub(p); p.pack.checked = {};
        save(); sound("click"); render(true); break;
      case "timer-mode": {
        var tmd = toolState.timer;
        if (tmd.interval) { clearInterval(tmd.interval); tmd.interval = null; }
        tmd.running = false; tmd.done = false;
        tmd.mode = el.getAttribute("data-id");
        sound("click"); render(true); break;
      }
      case "timer-preset": {
        var presetInput = document.getElementById("timer-minutes");
        if (presetInput) presetInput.value = el.getAttribute("data-id");
        sound("pop"); break;
      }
      case "timer-start": startTimerTool(); break;
      case "timer-pause": pauseTimerTool(); break;
      case "timer-reset": {
        var trs = toolState.timer;
        if (trs.interval) { clearInterval(trs.interval); trs.interval = null; }
        trs.running = false; trs.elapsed = 0; trs.remain = 0; trs.done = false;
        sound("click"); render(true); break;
      }
      case "read-question":
        voiceMsg = null;
        readCurrentQuestion(el.getAttribute("data-kind"));
        if (voiceMsg) render(true); else renderTamim();
        break;
      case "read-why": {
        voiceMsg = null;
        var whyText = "";
        try { whyText = decodeURIComponent(el.getAttribute("data-text") || ""); }
        catch (e) { whyText = ""; }
        if (whyText) speakText(t("why") + " " + whyText,
          { force: true, mood: "think" });
        if (voiceMsg) render(true); else renderTamim();
        break;
      }
      case "enc-read": {
        voiceMsg = null;
        var encEntry = encById(encId);
        if (encEntry) speakText(L(encEntry.title) + ". " +
          L(encEntry.body).split("\n").join(". "),
          { force: true, mood: "think" });
        if (voiceMsg) render(true); else renderTamim();
        break;
      }
      case "voice-stop":
        stopSpeech(); renderTamim(); break;
      case "voice-toggle": {
        var vts2 = tamimState();
        vts2.voiceOn = !vts2.voiceOn;
        if (!vts2.voiceOn) stopSpeech();
        voiceMsg = null; save(); sound("pop"); render(true); break;
      }
      case "voice-auto-toggle": {
        var vts3 = tamimState();
        vts3.autoRead = !vts3.autoRead;
        voiceMsg = null; save(); sound("pop");
        if (!vts3.autoRead) stopSpeech();
        render(true);
        if (vts3.autoRead) { voice.autoKey = null; maybeAutoRead(true); }
        break;
      }
      case "voice-rate":
        tamimState().rate = el.getAttribute("data-rate");
        save(); sound("pop"); render(true); break;
      case "voice-rate-cycle": {
        var order = ["slow", "normal", "fast"];
        var cur = order.indexOf(tamimState().rate);
        tamimState().rate = order[(cur + 1) % order.length];
        save(); sound("pop"); render(true); break;
      }
      case "voice-test":
        tamim.menu = false; voiceMsg = null;
        speakText(t("voiceTestText"), { force: true, mood: "wave" });
        if (voiceMsg) render(true); else renderTamim();
        break;
      case "tamim-patrol":
        tamim.menu = false;
        if (!section()) { tamimSay({ kind: "phrase", cat: "chooseSection" }, "wave", 5000); break; }
        stopAnthemAudio(); stopTools(); patrolMsg = null;
        view = "patrol"; sound("click"); render(); break;
      case "tamim-certs":
        tamim.menu = false;
        if (!section()) { tamimSay({ kind: "phrase", cat: "chooseSection" }, "wave", 5000); break; }
        stopAnthemAudio(); stopTools(); certMsg = null;
        view = "certs"; sound("click"); render(); break;
      case "tamim-tools":
        tamim.menu = false;
        if (!section()) { tamimSay({ kind: "phrase", cat: "chooseSection" }, "wave", 5000); break; }
        stopAnthemAudio(); stopTools(); toolMsg = null; toolId = null;
        view = "tools"; sound("click"); render(); break;
      case "tamim-tap":
        if (tamim.draggedAt && Date.now() - tamim.draggedAt < 350) break;
        if (voice.speaking) {
          stopSpeech(); tamim.menu = false; renderTamim(); break;
        }
        tamim.menu = !tamim.menu;
        if (tamim.menu && !tamim.bubble) tamimSay({ kind: "phrase", cat: "greeting" }, "wave", 6000);
        sound("pop"); renderTamim(); break;
      case "tamim-tip": {
        tamim.menu = false;
        var tips = window.TAMIM_TIPS || [];
        if (tips.length) {
          var ts = tamimState();
          var tipIdx = ((ts.tipIndex || 0) % tips.length + tips.length) % tips.length;
          ts.tipIndex = tipIdx + 1; save();
          tamimSay({ kind: "tip", idx: tipIdx }, "happy", 9000);
        }
        sound("pop"); break;
      }
      case "tamim-daily":
        tamim.menu = false;
        if (!section()) { tamimSay({ kind: "phrase", cat: "chooseSection" }, "wave", 5000); break; }
        tamim.suppressLessonBubble = true;
        startDaily(); break;
      case "tamim-anthem":
        tamim.menu = false;
        if (!section()) { tamimSay({ kind: "phrase", cat: "chooseSection" }, "wave", 5000); break; }
        stopAnthemAudio(); anthemMsg = null;
        view = "anthems"; sound("click"); render(); break;
      case "tamim-map":
        tamim.menu = false;
        if (!section()) { tamimSay({ kind: "phrase", cat: "chooseSection" }, "wave", 5000); break; }
        stopAnthemAudio(); mapQuiz = null;
        view = "map"; sound("click"); render(); break;
      case "tamim-enc":
        tamim.menu = false;
        if (!section()) { tamimSay({ kind: "phrase", cat: "chooseSection" }, "wave", 5000); break; }
        stopAnthemAudio(); encMsg = null;
        view = "encyclopedia"; sound("click"); render(); break;
      case "tamim-hide":
        stopSpeech();
        tamim.menu = false; tamim.bubble = null;
        tamimState().hidden = true; save(); sound("pop"); renderTamim(); break;
      case "tamim-show":
        tamimState().hidden = false; save(); sound("pop");
        tamimSay({ kind: "phrase", cat: "greeting" }, "wave", 5000); break;
      case "install-app":
        if (deferredInstall && deferredInstall.prompt) {
          var dp = deferredInstall; deferredInstall = null;
          dp.prompt();
          if (dp.userChoice && dp.userChoice.then)
            dp.userChoice.then(function (choice) {
              if (choice && choice.outcome === "accepted") {
                state.installed = true; save();
              }
              render(true);
            });
          else render(true);
        }
        break;
      case "install-dismiss":
        state.installDismissed = true; save(); sound("click"); render(true); break;
      case "change-section": view = "sections"; render(); break;
      case "sound-toggle":
        if (state.sound) { stopSpeech(); stopAnthemAudio(); }
        state.sound = !state.sound; save(); render(); if (state.sound) sound("click"); break;
      case "reset":
        showModal('<h3>🗑️ ' + esc(t("resetSection")) + '</h3><p>' + esc(t("resetConfirm")) + '</p>' +
          '<div class="row-btns"><button class="btn danger" data-action="reset-confirm">' + esc(t("yesReset")) + '</button>' +
          '<button class="btn secondary" data-action="modal-close">' + esc(t("cancel")) + '</button></div>');
        break;
      case "reset-confirm":
        state.sections[state.sectionId] = defaultProg(); save(); closeModal(); view = "path"; render(); break;
    }
  });

  document.addEventListener("input", function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    if (el.id === "compass-demo") {
      toolState.compass.heading = Number(el.value) || 0;
      toolState.compass.live = false;
      updateCompassDom();
      return;
    }
    var which = el.getAttribute("data-search");
    if (which !== "map" && which !== "enc") return;
    if (which === "map") mapQuery = el.value; else encQuery = el.value;
    render(true);
    var again = document.querySelector('[data-search="' + which + '"]');
    if (again && again.focus) {
      again.focus();
      try { again.setSelectionRange(again.value.length, again.value.length); }
      catch (e) { /* search inputs may not support selection */ }
    }
  });

  document.addEventListener("keydown", function () {
    if (!voice.gesture) {
      voice.gesture = true;
      setTimeout(maybeSpeakPending, 90);
    }
  });

  /* ---------------- scout accounts bridge ----------------
     js/auth.js owns Firebase; it reaches game state only through this
     bridge. Cloud progress replaces local only when its total XP is
     higher (merge rule in auth.js), so local progress is never lost. */
  if (window.TAMIM_AUTH) {
    window.TAMIM_AUTH.init({
      lang: lang,
      sections: SECTIONS,
      wilayas: WILAYAS,
      view: function () { return view; },
      getState: function () { return state; },
      rerender: function () { render(true); },
      currentPatrol: function () {
        if (!section()) return null;
        var p = prog();
        return p.patrol ? { code: patrolCodeFor(p.patrol),
          name: p.patrol.name } : null;
      },
      applyProgress: function (cloud, prof) {
        if (!cloud || !cloud.sections) return;
        state.sections = cloud.sections;
        if (cloud.sectionId && SECTIONS.some(function (s) {
          return s.id === cloud.sectionId;
        })) state.sectionId = cloud.sectionId;
        if (prof && prof.name && state.sectionId) {
          var p = prog();
          if (!p.scoutName) p.scoutName = prof.name;
        }
        if (view === "sections" && state.sectionId) view = "path";
        save();
        render(true);
      }
    });
  }

  render();
  startTamim();
})();
