/* Real scout accounts for «لعبة الكشافة الجزائرية» (Firebase Auth +
   Firestore), layered over the guest game:
   - No config in js/firebase-config.js (or offline): the game is fully
     playable as a guest exactly as before; no network calls at all.
   - Config present + online: the Firebase compat SDK is lazy-loaded
     from the gstatic CDN, scouts can sign up / sign in (email+password
     or Google), progress syncs to Firestore users/{uid}, and the
     league + patrol standings show real scouts.
   Merge rule on sign-in: the side with the higher total XP wins whole;
   local progress is never silently lost (ties keep local, then push). */
(function () {
  "use strict";

  var SDK_BASE = "https://www.gstatic.com/firebasejs/10.12.2/";
  var SDK_FILES = ["firebase-app-compat.js", "firebase-auth-compat.js",
    "firebase-firestore-compat.js"];
  /* Google sign-in uses Google Identity Services (GIS): the button
     returns an ID token directly to this page, which is exchanged via
     signInWithCredential. No Firebase popup/redirect handler is
     involved, so it works inside storage-partitioned iframes (the
     Space) where the redirect handler loses its initial state. */
  var GIS_SRC = "https://accounts.google.com/gsi/client";
  var GIS_CLIENT_ID =
    "199546576971-2jo2264949l1j7es3c2k54glhea08d63.apps.googleusercontent.com";
  var gisState = "idle";    // idle | loading | ready | failed
  var gisInitDone = false;

  var bridge = null;        // set by app.js: state/lang/render access
  var status = "disabled";  // disabled | offline | loading | ready
  var started = false;
  var fbAuth = null, fbDb = null;
  var user = null;          // {uid, email, displayName}
  var profile = null;       // {name, section, wilaya} from users/{uid}
  var pendingProfile = null; // signup form profile awaiting first doc
  var docExists = false;
  var mode = "signup";      // signup | signin
  var expanded = false;     // section-select banner form open
  var busy = false;
  var msg = null;           // {kind: "ok"|"err", key} i18n key
  var syncState = "idle";   // idle | syncing | synced | failed
  var lastSyncAt = 0;
  var syncTimer = null;
  var applyingCloud = false;
  var formCache = {};       // keep typed values across re-renders
  var leagueCache = null;   // {at, sectionId, rows}
  var leagueFetching = false;
  var patrolCache = null;   // {at, code, members, totalWeeklyXp, names}
  var patrolFetching = false;

  function config() {
    var c = window.TAMIM_FIREBASE_CONFIG;
    return (c && typeof c === "object" && c.apiKey && c.projectId) ? c : null;
  }
  function lang() { return bridge && bridge.lang ? bridge.lang() : "ar"; }
  function t(key) {
    var dict = (window.I18N || {})[lang()] || {};
    return dict[key] || key;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
        "'": "&#39;" }[c];
    });
  }
  function L(obj) { return obj ? (obj[lang()] || obj.ar || "") : ""; }
  function rerender() { if (bridge && bridge.rerender) bridge.rerender(); }
  function online() {
    return !window.navigator || window.navigator.onLine !== false;
  }
  function weekKeyNow() {
    return window.LEAGUE ? window.LEAGUE.weekKeyFor(new Date()) : "";
  }

  /* ---------------- progress payload / merge ---------------- */
  function totalXpOf(sections) {
    var sum = 0;
    Object.keys(sections || {}).forEach(function (k) {
      var p = sections[k];
      if (p && typeof p.xp === "number") sum += p.xp;
    });
    return sum;
  }
  function weeklyXpOf(sections) {
    var wk = weekKeyNow(), best = 0;
    Object.keys(sections || {}).forEach(function (k) {
      var p = sections[k];
      if (p && p.weekKey === wk && typeof p.weeklyXp === "number")
        best = Math.max(best, p.weeklyXp);
    });
    return best;
  }
  /* Firestore users/{uid} document built from local state. */
  function buildDoc(state, prof, patrol) {
    var sections = (state && state.sections) || {};
    var cur = sections[state && state.sectionId] || {};
    return {
      name: String((prof && prof.name) || cur.scoutName ||
        (user && user.displayName) || "").slice(0, 60),
      section: String((state && state.sectionId) ||
        (prof && prof.section) || "").slice(0, 40),
      wilaya: String((prof && prof.wilaya) || "").slice(0, 60),
      patrolCode: String((patrol && patrol.code) || "").slice(0, 200),
      patrolName: String((patrol && patrol.name) || "").slice(0, 60),
      weeklyXp: weeklyXpOf(sections),
      weekKey: weekKeyNow(),
      totalXp: totalXpOf(sections),
      progress: JSON.stringify({
        sectionId: (state && state.sectionId) || null, sections: sections
      }),
      updatedAt: Date.now()
    };
  }
  /* Higher total XP wins whole; tie keeps local (never lose local). */
  function mergeDecision(localXp, cloudXp) {
    return cloudXp > localXp ? "cloud" : "local";
  }
  function parseProgress(raw) {
    try {
      var p = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (p && typeof p === "object" && p.sections &&
          typeof p.sections === "object") return p;
    } catch (e) { /* corrupt cloud progress: keep local */ }
    return null;
  }

  /* ---------------- sync ---------------- */
  function pushNow() {
    if (!user || !fbDb || !bridge) return Promise.resolve(false);
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    syncState = "syncing";
    var doc = buildDoc(bridge.getState(), profile,
      bridge.currentPatrol ? bridge.currentPatrol() : null);
    if (!docExists) doc.createdAt = Date.now();
    return fbDb.collection("users").doc(user.uid)
      .set(doc, { merge: true })
      .then(function () {
        docExists = true;
        syncState = "synced"; lastSyncAt = Date.now();
        leagueCache = null; patrolCache = null;
        if (bridge.view && (bridge.view() === "profile")) rerender();
        return true;
      })
      .catch(function () {
        syncState = "failed";
        if (bridge.view && bridge.view() === "profile") rerender();
        return false;
      });
  }
  function scheduleSync() {
    if (!user || applyingCloud) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(function () { pushNow(); }, 2500);
  }
  /* Called by app.js save() on every progress change. */
  function onProgressSaved() { scheduleSync(); }

  function handleSignedIn(fbUser) {
    user = { uid: fbUser.uid, email: fbUser.email || "",
      displayName: fbUser.displayName || "" };
    msg = null; busy = false;
    if (!fbDb || !bridge) { rerender(); return; }
    fbDb.collection("users").doc(user.uid).get()
      .then(function (snap) {
        var data = snap && snap.exists ? snap.data() : null;
        docExists = !!data;
        if (data) {
          profile = {
            name: data.name || user.displayName || "",
            section: data.section || "",
            wilaya: data.wilaya || ""
          };
          if (pendingProfile) { // fresh signup fields win for profile
            profile.name = pendingProfile.name || profile.name;
            profile.section = pendingProfile.section || profile.section;
            profile.wilaya = pendingProfile.wilaya || profile.wilaya;
          }
          var cloud = parseProgress(data.progress);
          var localXp = totalXpOf(bridge.getState().sections);
          var cloudXp = cloud ? totalXpOf(cloud.sections)
            : (typeof data.totalXp === "number" ? data.totalXp : 0);
          if (cloud && mergeDecision(localXp, cloudXp) === "cloud") {
            applyingCloud = true;
            try { bridge.applyProgress(cloud, profile); }
            finally { applyingCloud = false; }
            msg = { kind: "ok", key: "authCloudLoaded" };
          } else {
            msg = { kind: "ok", key: "authWelcomeBack" };
          }
        } else {
          profile = pendingProfile || {
            name: user.displayName || "", section: "", wilaya: "" };
          msg = { kind: "ok", key: "authWelcome" };
        }
        pendingProfile = null;
        expanded = false;
        return pushNow();
      })
      .then(function () { rerender(); })
      .catch(function () {
        msg = { kind: "err", key: "authSyncFailed" };
        rerender();
      });
  }

  /* ---------------- Firebase bootstrap ---------------- */
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src; s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("sdk load failed")); };
      document.head.appendChild(s);
    });
  }
  function initFirebase() {
    if (started || !config()) return;
    if (!online()) { status = "offline"; rerender(); return; }
    started = true;
    status = "loading";
    var chain = Promise.resolve();
    if (!window.firebase) {
      SDK_FILES.forEach(function (f) {
        chain = chain.then(function () { return loadScript(SDK_BASE + f); });
      });
    }
    chain.then(function () {
      var fb = window.firebase;
      if (!fb.apps || !fb.apps.length) fb.initializeApp(config());
      fbAuth = fb.auth();
      fbDb = fb.firestore();
      if (fbDb.enablePersistence) {
        // Offline queue: writes made offline sync when back online.
        fbDb.enablePersistence({ synchronizeTabs: true })
          .catch(function () { /* multi-tab / unsupported: fine */ });
      }
      status = "ready";
      fbAuth.onAuthStateChanged(function (fbUser) {
        if (fbUser) handleSignedIn(fbUser);
        else {
          user = null; profile = null; docExists = false;
          leagueCache = null; patrolCache = null;
          rerender();
        }
      });
      rerender();
    }).catch(function () {
      started = false;
      status = online() ? "offline" : "offline";
      rerender();
    });
  }

  /* ---------------- errors ---------------- */
  function errorKey(err) {
    var code = (err && err.code) || "";
    var map = {
      "auth/email-already-in-use": "authErrEmailUsed",
      "auth/invalid-email": "authErrEmail",
      "auth/weak-password": "authErrWeakPass",
      "auth/user-not-found": "authErrNoUser",
      "auth/wrong-password": "authErrWrongPass",
      "auth/invalid-credential": "authErrWrongPass",
      "auth/invalid-login-credentials": "authErrWrongPass",
      "auth/too-many-requests": "authErrTooMany",
      "auth/network-request-failed": "authErrNetwork",
      "auth/operation-not-allowed": "authErrNotAllowed",
      "auth/user-disabled": "authErrDisabled"
    };
    return map[code] || "authErrGeneric";
  }
  function fail(err) {
    busy = false;
    msg = { kind: "err", key: errorKey(err) };
    rerender();
  }

  /* ---------------- form handling ---------------- */
  function readForm() {
    ["auth-name", "auth-email", "auth-pass", "auth-section",
     "auth-wilaya"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) formCache[id] = el.value;
    });
    return formCache;
  }
  function field(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || "").trim() : (formCache[id] || "");
  }
  function doSignup() {
    readForm();
    var name = field("auth-name"), email = field("auth-email"),
      pass = field("auth-pass"), section = field("auth-section"),
      wilaya = field("auth-wilaya");
    if (!name || !email || !section || !wilaya) {
      msg = { kind: "err", key: "authErrFillAll" }; rerender(); return;
    }
    if (pass.length < 6) {
      msg = { kind: "err", key: "authErrWeakPass" }; rerender(); return;
    }
    busy = true; msg = null; rerender();
    pendingProfile = { name: name.slice(0, 60), section: section,
      wilaya: wilaya };
    fbAuth.createUserWithEmailAndPassword(email, pass)
      .then(function (cred) {
        if (cred.user && cred.user.updateProfile)
          return cred.user.updateProfile({ displayName: name })
            .catch(function () { /* name also stored in Firestore */ });
      })
      .catch(fail);
  }
  function doSignin() {
    readForm();
    var email = field("auth-email"), pass = field("auth-pass");
    if (!email || !pass) {
      msg = { kind: "err", key: "authErrFillAll" }; rerender(); return;
    }
    busy = true; msg = null; rerender();
    fbAuth.signInWithEmailAndPassword(email, pass).catch(fail);
  }
  /* GIS callback: response.credential is a Google ID token. */
  function onGisCredential(response) {
    if (busy || !fbAuth) return;
    var idToken = response && response.credential;
    if (!idToken) {
      msg = { kind: "err", key: "authErrGeneric" }; rerender(); return;
    }
    readForm();
    var name = field("auth-name"), section = field("auth-section"),
      wilaya = field("auth-wilaya");
    if (name || section || wilaya)
      pendingProfile = { name: name.slice(0, 60), section: section,
        wilaya: wilaya };
    busy = true; msg = null; rerender();
    var credential =
      window.firebase.auth.GoogleAuthProvider.credential(idToken);
    fbAuth.signInWithCredential(credential).catch(fail);
  }
  function gisReady() {
    return !!(window.google && window.google.accounts &&
      window.google.accounts.id);
  }
  function initGis() {
    if (!gisReady() || gisInitDone) return;
    window.google.accounts.id.initialize({
      client_id: GIS_CLIENT_ID,
      callback: onGisCredential,
      auto_select: false,
      cancel_on_tap_outside: true
    });
    gisInitDone = true;
  }
  /* Render the GIS button into every empty slot in the account card.
     Called after each render that includes the form; lazy-loads the
     GIS client only then, and only while online. */
  function mountGisButtons() {
    if (status !== "ready" || user || !online()) return;
    var slots = document.querySelectorAll("[data-gis-slot]");
    if (!slots.length) return;
    if (gisState === "failed") {
      slots.forEach(function (slot) {
        if (!slot.getAttribute("data-gis-done")) {
          slot.setAttribute("data-gis-done", "1");
          slot.innerHTML = '<span class="muted">' +
            esc(t("authErrNetwork")) + '</span> ' +
            '<button class="auth-link" data-action="auth-gis-retry">' +
            esc(t("authRetry")) + '</button>';
        }
      });
      return;
    }
    if (!gisReady()) {
      if (gisState !== "loading") {
        gisState = "loading";
        loadScript(GIS_SRC).then(function () {
          gisState = "ready"; initGis(); mountGisButtons();
        }).catch(function () {
          gisState = "failed"; mountGisButtons();
        });
      }
      return;
    }
    gisState = "ready";
    initGis();
    slots.forEach(function (slot) {
      if (slot.getAttribute("data-gis-done")) return;
      slot.setAttribute("data-gis-done", "1");
      var width = Math.min(360, Math.max(240,
        (slot.parentElement && slot.parentElement.clientWidth) || 320));
      window.google.accounts.id.renderButton(slot, {
        type: "standard", theme: "outline", size: "large",
        text: "continue_with", shape: "pill",
        logo_alignment: "center", width: width,
        locale: lang() === "ar" ? "ar" : "en"
      });
    });
  }
  function scheduleGisMount() {
    if (typeof setTimeout === "function")
      setTimeout(mountGisButtons, 0);
  }
  function doReset() {
    readForm();
    var email = field("auth-email");
    if (!email) {
      msg = { kind: "err", key: "authErrEmailNeeded" }; rerender(); return;
    }
    busy = true; msg = null; rerender();
    fbAuth.sendPasswordResetEmail(email)
      .then(function () {
        busy = false;
        msg = { kind: "ok", key: "authResetSent" }; rerender();
      })
      .catch(fail);
  }
  function doSignout() {
    busy = true; rerender();
    if (gisReady() && window.google.accounts.id.disableAutoSelect)
      window.google.accounts.id.disableAutoSelect();
    pushNow().then(function () { return fbAuth.signOut(); })
      .then(function () {
        busy = false;
        msg = { kind: "ok", key: "authSignedOut" }; rerender();
      })
      .catch(fail);
  }
  function handleAction(action) {
    switch (action) {
      case "auth-expand": expanded = true; rerender(); return true;
      case "auth-guest":
        expanded = false; msg = null; rerender(); return true;
      case "auth-mode-signup":
        readForm(); mode = "signup"; msg = null; rerender(); return true;
      case "auth-mode-signin":
        readForm(); mode = "signin"; msg = null; rerender(); return true;
      case "auth-signup": if (!busy && fbAuth) doSignup(); return true;
      case "auth-signin": if (!busy && fbAuth) doSignin(); return true;
      case "auth-gis-retry":
        gisState = "idle"; rerender(); return true;
      case "auth-reset": if (!busy && fbAuth) doReset(); return true;
      case "auth-signout": if (!busy && fbAuth) doSignout(); return true;
      case "auth-retry": initFirebase(); rerender(); return true;
    }
    return false;
  }

  /* ---------------- real league / patrol ---------------- */
  function maybeFetchLeague() {
    if (!user || !fbDb || leagueFetching) return;
    var sectionId = bridge && bridge.getState().sectionId;
    if (leagueCache && leagueCache.sectionId === sectionId &&
        Date.now() - leagueCache.at < 60000) return;
    leagueFetching = true;
    fbDb.collection("users").orderBy("weeklyXp", "desc").limit(20).get()
      .then(function (snap) {
        var wk = weekKeyNow(), rows = [];
        snap.forEach(function (doc) {
          var d = doc.data() || {};
          if (d.section !== sectionId || d.weekKey !== wk) return;
          rows.push({ uid: doc.id, name: d.name || "⚜️",
            wilaya: d.wilaya || "", xp: d.weeklyXp || 0,
            me: doc.id === user.uid });
        });
        if (!rows.some(function (r) { return r.me; })) {
          var st = bridge.getState();
          rows.push({ uid: user.uid,
            name: (profile && profile.name) || t("you"),
            wilaya: (profile && profile.wilaya) || "",
            xp: weeklyXpOf(st.sections), me: true });
        }
        rows.sort(function (a, b) {
          return b.xp - a.xp || (a.me ? -1 : b.me ? 1 : 0);
        });
        rows.forEach(function (r, i) { r.rank = i + 1; });
        leagueCache = { at: Date.now(), sectionId: sectionId, rows: rows };
        leagueFetching = false;
        if (bridge.view && bridge.view() === "league") rerender();
      })
      .catch(function () { leagueFetching = false; });
  }
  function realLeagueRows() {
    if (!user) return null;
    maybeFetchLeague();
    var sectionId = bridge && bridge.getState().sectionId;
    if (leagueCache && leagueCache.sectionId === sectionId &&
        leagueCache.rows.length) return leagueCache.rows;
    return null;
  }
  function maybeFetchPatrol(code) {
    if (!user || !fbDb || !code || patrolFetching) return;
    if (patrolCache && patrolCache.code === code &&
        Date.now() - patrolCache.at < 60000) return;
    patrolFetching = true;
    fbDb.collection("users").where("patrolCode", "==", code).get()
      .then(function (snap) {
        var wk = weekKeyNow(), total = 0, names = [], rows = [];
        snap.forEach(function (doc) {
          var d = doc.data() || {};
          names.push(d.name || "⚜️");
          if (d.weekKey === wk) total += d.weeklyXp || 0;
          /* Leader Mode: real registered members sharing the troop
             (patrol) code — name/section/wilaya/weekly+total XP. */
          rows.push({ uid: doc.id, name: d.name || "⚜️",
            section: d.section || "", wilaya: d.wilaya || "",
            weeklyXp: d.weekKey === wk ? (d.weeklyXp || 0) : 0,
            totalXp: d.totalXp || 0, me: doc.id === user.uid });
        });
        rows.sort(function (a, b) {
          return b.weeklyXp - a.weeklyXp || b.totalXp - a.totalXp;
        });
        patrolCache = { at: Date.now(), code: code,
          members: names.length, totalWeeklyXp: total, names: names,
          rows: rows };
        patrolFetching = false;
        if (bridge.view && (bridge.view() === "patrol" ||
            bridge.view() === "leader")) rerender();
      })
      .catch(function () { patrolFetching = false; });
  }
  function realPatrol(code) {
    if (!user || !code) return null;
    maybeFetchPatrol(code);
    if (patrolCache && patrolCache.code === code) return patrolCache;
    return null;
  }

  /* ---------------- UI ---------------- */
  function msgHtml() {
    if (!msg) return "";
    return '<div class="auth-msg ' + msg.kind + '">' +
      esc(t(msg.key)) + '</div>';
  }
  function wilayaLabel(n) {
    var list = (bridge && bridge.wilayas) || [];
    for (var i = 0; i < list.length; i++)
      if (String(list[i].n) === String(n))
        return list[i].n + " · " + L(list[i].name);
    return String(n || "");
  }
  function sectionLabel(id) {
    var list = (bridge && bridge.sections) || [];
    for (var i = 0; i < list.length; i++)
      if (list[i].id === id) return L(list[i].name);
    return String(id || "");
  }
  function formHtml() {
    var f = formCache;
    var html = '<div class="auth-tabs">' +
      '<button class="auth-tab' + (mode === "signup" ? " active" : "") +
      '" data-action="auth-mode-signup">' + esc(t("authCreate")) +
      '</button>' +
      '<button class="auth-tab' + (mode === "signin" ? " active" : "") +
      '" data-action="auth-mode-signin">' + esc(t("authSignIn")) +
      '</button></div>' + msgHtml();
    if (mode === "signup") {
      html += '<label class="field-label">' + esc(t("authName")) + '</label>' +
        '<input class="search-input" id="auth-name" type="text" maxlength="60" ' +
        'autocomplete="name" value="' + esc(f["auth-name"] || "") +
        '" placeholder="' + esc(t("authNamePh")) + '">';
    }
    html += '<label class="field-label">' + esc(t("authEmail")) + '</label>' +
      '<input class="search-input auth-ltr" id="auth-email" type="email" ' +
      'autocomplete="email" value="' + esc(f["auth-email"] || "") +
      '" placeholder="scout@example.com">' +
      '<label class="field-label">' + esc(t("authPassword")) + '</label>' +
      '<input class="search-input auth-ltr" id="auth-pass" type="password" ' +
      'autocomplete="' + (mode === "signup" ? "new-password" : "current-password") +
      '" placeholder="••••••">';
    if (mode === "signup") {
      var curSection = f["auth-section"] ||
        (bridge && bridge.getState().sectionId) || "";
      html += '<label class="field-label">' + esc(t("authSection")) +
        '</label><select class="search-input" id="auth-section">';
      ((bridge && bridge.sections) || []).forEach(function (s) {
        html += '<option value="' + esc(s.id) + '"' +
          (s.id === curSection ? " selected" : "") + '>' + s.icon + ' ' +
          esc(L(s.name)) + '</option>';
      });
      html += '</select><label class="field-label">' + esc(t("authWilaya")) +
        '</label><select class="search-input" id="auth-wilaya">' +
        '<option value="">' + esc(t("authWilayaPh")) + '</option>';
      ((bridge && bridge.wilayas) || []).forEach(function (w) {
        html += '<option value="' + w.n + '"' +
          (String(f["auth-wilaya"] || "") === String(w.n) ? " selected" : "") +
          '>' + w.n + ' · ' + esc(L(w.name)) + '</option>';
      });
      html += '</select>';
    }
    html += '<div style="margin-top:14px"><button class="btn" data-action="' +
      (mode === "signup" ? "auth-signup" : "auth-signin") + '"' +
      (busy ? " disabled" : "") + '>' +
      esc(busy ? t("authWorking") :
        (mode === "signup" ? t("authCreateBtn") : t("authSignInBtn"))) +
      '</button></div>' +
      '<div class="auth-gis-slot" data-gis-slot role="group" aria-label="' +
      esc(t("authGoogle")) + '"></div>';
    scheduleGisMount();
    if (mode === "signin")
      html += '<button class="auth-link" data-action="auth-reset">' +
        esc(t("authForgot")) + '</button>';
    html += '<p class="muted auth-guest-note">' + esc(t("authGuestNote")) +
      '</p>';
    return html;
  }
  function signedInHtml() {
    var name = (profile && profile.name) || user.displayName || t("you");
    var syncTxt = syncState === "syncing" ? t("authSyncing")
      : syncState === "failed" ? t("authSyncFailed")
      : lastSyncAt ? t("authSynced") : t("authSyncIdle");
    return msgHtml() +
      '<div class="auth-user"><span class="auth-avatar">⚜️</span><span>' +
      '<b>' + esc(name) + '</b><br><small class="muted auth-ltr">' +
      esc(user.email) + '</small>' +
      (profile && profile.section
        ? '<br><small class="muted">' + esc(sectionLabel(profile.section)) +
          (profile.wilaya ? ' · ' + esc(wilayaLabel(profile.wilaya)) : '') +
          '</small>' : '') +
      '</span></div>' +
      '<p class="muted auth-sync">☁️ ' + esc(syncTxt) + '</p>' +
      '<button class="btn secondary" data-action="auth-signout"' +
      (busy ? " disabled" : "") + '>' + esc(t("authSignOut")) + '</button>';
  }
  function cardHtml() {
    if (!bridge) return "";
    var head = '<div class="card auth-card"><h3>👤 ' +
      esc(t("authTitle")) + '</h3>';
    if (status === "disabled")
      return head + '<p class="muted">' + esc(t("authSoon")) + '</p>' +
        '<p class="muted auth-guest-note">' + esc(t("authGuestNote")) +
        '</p></div>';
    if (status === "offline")
      return head + '<p class="muted">' + esc(t("authOffline")) + '</p>' +
        '<button class="btn secondary small" data-action="auth-retry">' +
        esc(t("authRetry")) + '</button>' +
        '<p class="muted auth-guest-note">' + esc(t("authGuestNote")) +
        '</p></div>';
    if (status === "loading")
      return head + '<p class="muted">⏳ ' + esc(t("authWorking")) +
        '</p></div>';
    if (user) return head + signedInHtml() + '</div>';
    return head + '<p class="muted">' + esc(t("authSub")) + '</p>' +
      formHtml() + '</div>';
  }
  function bannerHtml() {
    if (!bridge) return "";
    if (user) {
      var name = (profile && profile.name) || user.displayName || "";
      return '<div class="auth-banner done"><span class="ico">⚜️</span>' +
        '<span class="auth-banner-txt"><strong>' +
        esc(t("authHello").replace("{name}", name)) + '</strong><br>' +
        '<span class="s">' + esc(t("authSyncedNote")) + '</span></span></div>';
    }
    var sub = status === "disabled" ? t("authSoon")
      : status === "offline" ? t("authOffline") : t("authBannerSub");
    var html = '<div class="auth-banner"><span class="ico">👤</span>' +
      '<span class="auth-banner-txt"><strong>' + esc(t("authCreate")) +
      '</strong><br><span class="s">' + esc(sub) + '</span></span>';
    if (status === "ready" && !expanded)
      html += '<button class="btn small" data-action="auth-expand">' +
        esc(t("authCreateBtn")) + '</button>';
    html += '</div>';
    if (expanded && status === "ready")
      html += cardHtml() +
        '<button class="auth-link" data-action="auth-guest">' +
        esc(t("authContinueGuest")) + '</button>';
    return html;
  }

  /* ---------------- public API ---------------- */
  function init(b) {
    bridge = b;
    if (!config()) { status = "disabled"; return; }
    status = online() ? "loading" : "offline";
    initFirebase();
    if (window.addEventListener) {
      window.addEventListener("online", function () {
        if (!started) { initFirebase(); rerender(); }
        else if (user) pushNow();
      });
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden" && user) pushNow();
      });
      window.addEventListener("pagehide", function () {
        if (user) pushNow();
      });
    }
  }

  window.TAMIM_AUTH = {
    init: init,
    cardHtml: cardHtml,
    bannerHtml: bannerHtml,
    handleAction: handleAction,
    onProgressSaved: onProgressSaved,
    realLeagueRows: realLeagueRows,
    realPatrol: realPatrol,
    isSignedIn: function () { return !!user; },
    status: function () { return status; },
    _test: {
      buildDoc: buildDoc, mergeDecision: mergeDecision,
      totalXpOf: totalXpOf, weeklyXpOf: weeklyXpOf,
      parseProgress: parseProgress, errorKey: errorKey,
      setUser: function (u) { user = u; }
    }
  };
})();
