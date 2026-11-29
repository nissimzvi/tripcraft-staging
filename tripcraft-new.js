/*
 * TripCraft NEW (V200) – home page, popular destinations, book-ahead, sharing,
 * build-then-sign-in flow and 30-minute idle sign-out.
 * NOTE: review before production deployment.
 */
(function () {
  'use strict';
  if (window.TC_NEW) return;
  window.TC_NEW = { version: '200' };
  var HE = (document.documentElement.lang || 'he').indexOf('en') !== 0;
  var NEW_TRIP_RE;
  function t(he, en) { return HE ? he : en; }
  function $(id) { return document.getElementById(id); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function me() { try { return window.tcCustomer && window.tcCustomer(); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- 1. Popular destinations (passport-stamp cards) ---------- */
  var DEST = [
    { iso: 'IT', he: 'איטליה', en: 'Italy', days: '7–10', seasonHe: 'אפריל–יוני · ספט׳–אוק׳', seasonEn: 'Apr–Jun · Sep–Oct', tagHe: 'אוכל, ערים ואגמים', tagEn: 'Food, cities & lakes', hue: 14 },
    { iso: 'GR', he: 'יוון', en: 'Greece', days: '6–9', seasonHe: 'מאי–יוני · ספטמבר', seasonEn: 'May–Jun · Sep', tagHe: 'איים, חופים ורכב', tagEn: 'Islands, beaches, road trip', hue: 205 },
    { iso: 'AT', he: 'אוסטריה', en: 'Austria', days: '6–8', seasonHe: 'יוני–ספט׳ · חורף לסקי', seasonEn: 'Jun–Sep · winter ski', tagHe: 'אלפים ומשפחות', tagEn: 'Alps & families', hue: 150 },
    { iso: 'TH', he: 'תאילנד', en: 'Thailand', days: '10–16', seasonHe: 'נובמבר–מרץ', seasonEn: 'Nov–Mar', tagHe: 'איים, מקדשים, שווקים', tagEn: 'Islands, temples, markets', hue: 38 },
    { iso: 'PT', he: 'פורטוגל', en: 'Portugal', days: '7–10', seasonHe: 'אפריל–יוני · ספט׳–אוק׳', seasonEn: 'Apr–Jun · Sep–Oct', tagHe: 'חופים, ליסבון ופורטו', tagEn: 'Coast, Lisbon & Porto', hue: 0 },
    { iso: 'FR', he: 'צרפת', en: 'France', days: '6–10', seasonHe: 'אפריל–יוני · ספטמבר', seasonEn: 'Apr–Jun · Sep', tagHe: 'פריז, פרובאנס, ריביירה', tagEn: 'Paris, Provence, Riviera', hue: 225 },
    { iso: 'GE', he: 'גאורגיה', en: 'Georgia', days: '6–8', seasonHe: 'מאי–אוקטובר', seasonEn: 'May–Oct', tagHe: 'הרים, יין וטבע', tagEn: 'Mountains, wine, nature', hue: 350 },
    { iso: 'VN', he: 'ויאטנם', en: 'Vietnam', days: '14–21', seasonHe: 'פברואר–אפריל', seasonEn: 'Feb–Apr', tagHe: 'מצפון לדרום', tagEn: 'North to south', hue: 120 },
    { iso: 'CY', he: 'קפריסין', en: 'Cyprus', days: '3–5', seasonHe: 'אפריל–נובמבר', seasonEn: 'Apr–Nov', tagHe: 'קצר, קרוב, חופים', tagEn: 'Short, close, beaches', hue: 190 },
    { iso: 'CZ', he: 'צ׳כיה', en: 'Czechia', days: '4–6', seasonHe: 'אפריל–אוק׳ · דצמבר', seasonEn: 'Apr–Oct · December', tagHe: 'פראג וכפרים', tagEn: 'Prague & villages', hue: 265 },
    { iso: 'US', he: 'ארה״ב', en: 'USA', days: '12–18', seasonHe: 'מאי–אוקטובר', seasonEn: 'May–Oct', tagHe: 'ערים ופארקים לאומיים', tagEn: 'Cities & national parks', hue: 215 },
    { iso: 'IL', he: 'ישראל', en: 'Israel', days: '2–4', seasonHe: 'כל השנה', seasonEn: 'All year', tagHe: 'צפון, דרום וחופשה קצרה', tagEn: 'North, south, short breaks', hue: 210 }
  ];
  function flag(iso) { return String(iso || '').toUpperCase().replace(/./g, function (c) { return String.fromCodePoint(127397 + c.charCodeAt(0)); }); }
  function countryValue(iso) {
    var row = (window.TC_COUNTRIES_FULL || []).find(function (c) { return c[0] === iso; });
    return row ? row[1] : '';
  }
  function destSection() {
    return '<div class="tc-home-section tcn-dest" id="tcnDest"><div class="tc-home-section-head"><span>' + t('יעדים פופולריים', 'Popular destinations') + '</span><h2>' + t('לאן טסים? בחרו יעד ונתחיל לבנות', 'Where to? Pick a destination and start building') + '</h2><p>' + t('לחיצה על יעד פותחת את התכנון כשהיעד כבר בפנים. אתם רק מוסיפים תאריכים ומי נוסע.', 'Tap a destination to open the planner with it already filled in. You add the dates and who is travelling.') + '</p></div>' +
      '<div class="tcn-dest-grid">' + DEST.map(function (d, i) {
        return '<button type="button" class="tcn-stamp" data-tcn-dest="' + d.iso + '" style="--h:' + d.hue + '">' +
          '<span class="tcn-stamp-flag" aria-hidden="true">' + flag(d.iso) + '</span>' +
          '<span class="tcn-stamp-name">' + esc(t(d.he, d.en)) + '</span>' +
          '<span class="tcn-stamp-tag">' + esc(t(d.tagHe, d.tagEn)) + '</span>' +
          '<span class="tcn-stamp-meta"><b dir="ltr">' + d.days + '</b> ' + t('ימים', 'days') + ' · ' + esc(t(d.seasonHe, d.seasonEn)) + '</span>' +
          '<span class="tcn-stamp-cta">' + t('בנה טיול ל' + d.he, 'Plan ' + d.en) + ' ←</span>' +
          '<span class="tcn-stamp-mark" aria-hidden="true">TRIPCRAFT ✈ ' + String(i + 1).padStart(2, '0') + '</span></button>';
      }).join('') + '</div></div>';
  }
  function openPlannerFor(iso) {
    var d = DEST.find(function (x) { return x.iso === iso; }); if (!d) return;
    resetWizard();
    location.hash = '#planner';
    setTimeout(function () {
      var val = countryValue(iso) || d.he;
      var box = $('countryChoices');
      // a destination card starts a fresh trip: drop countries, region, must-sees and airports left from a previous trip
      if (box) [].forEach.call(box.querySelectorAll('input:checked'), function (x) { if (x.value !== val) { x.checked = false; x.dispatchEvent(new Event('change', { bubbles: true })); } });
      ['plDestination', 'plMust', 'plArrivalAirport', 'plDepartureAirport', 'plArrivalTime', 'plDepartureTime'].forEach(function (id) { var f = $(id); if (f && f.value) { f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); } });
      [].forEach.call(document.querySelectorAll('#plMustChips .tc-chip, .tc-must-chips .tc-chip'), function (c) { c.remove(); });
      var name0 = $('plTripName'); if (name0) name0.value = '';
      var inp = box && [].find.call(box.querySelectorAll('input'), function (x) { return x.value === val; });
      if (inp) { if (!inp.checked) { inp.checked = true; inp.dispatchEvent(new Event('change', { bubbles: true })); } }
      else if (window.tcAddCountry) window.tcAddCountry(val);
      var name = $('plTripName'); if (name && !name.value) { name.value = t('טיול ל' + d.he, 'Trip to ' + d.en); name.dispatchEvent(new Event('input', { bubbles: true })); }
      var first = $('plDestination') || name; if (first) first.focus();
      try { window.tcToast && window.tcToast(t('✓ ' + d.he + ' נבחרה. עכשיו בוחרים אזור ותאריכים.', '✓ ' + d.en + ' selected. Now choose a region and dates.')); } catch (e) {}
    }, 350);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tcn-dest]'); if (!b) return;
    e.preventDefault(); openPlannerFor(b.getAttribute('data-tcn-dest'));
  });

  /* ---------- 2. FAQ (honest about the AI) ---------- */
  var FAQ = [
    [t('כמה זה עולה?', 'How much does it cost?'), t('כרגע בניית טיול ב-TripCraft היא בחינם. ההרשמה נדרשת כדי לשמור את הטיול בחשבון שלכם ולחזור אליו מכל מכשיר.', 'Building a trip on TripCraft is currently free. Signing up is needed to save the trip to your account and open it on any device.')],
    [t('מה אני מקבל בסוף?', 'What do I get?'), t('מסלול יום־אחר־יום עם שעות, זמני נסיעה, ניווט ב-Waze וב-Google Maps לכל תחנה, 3 מלונות מומלצים לכל אזור לינה, הערכת תקציב, ורשימה של מה שחייבים להזמין מראש.', 'A day-by-day plan with times, drive times, Waze and Google Maps for every stop, 3 recommended hotels per stay, a budget estimate, and a list of what to book in advance.')],
    [t('ה-AI ממציא מקומות?', 'Does the AI make places up?'), t('ה-AI מתבסס על מקומות אמיתיים, ואחרי הבנייה המסלול עובר בדיקה נוספת. ובכל זאת: מקום שלא נמצא לו מיקום מדויק מסומן אצלנו בבירור, ולא מוסתר.', 'The AI works with real places, and every itinerary gets an extra check after it is built. Still, a place without an exact location is clearly marked, never hidden.')],
    [t('מה ה-AI לא עושה?', 'What does the AI not do?'), t('הוא לא מזמין בשבילכם כרטיסים או מלונות, ולא יודע אם מקום נסגר אתמול או שינה שעות. לכן לפני שטסים – בדקו שעות פתיחה והזמינו את מה שמסומן "להזמין מראש".', 'It does not book tickets or hotels for you, and it cannot know if a place closed yesterday or changed its hours. Before you fly, check opening hours and book everything marked "Book ahead".')],
    [t('אפשר לשנות את המסלול?', 'Can I change the plan?'), t('כן. כותבים לעוזר בשפה חופשית ("להחליף את יום 3 ביום חוף", "פחות נסיעות") והוא משנה רק את מה שביקשתם. אפשר גם לערוך כל תחנה בעצמכם.', 'Yes. Tell the assistant in plain words ("make day 3 a beach day", "less driving") and it changes only what you asked. You can also edit any stop yourself.')],
    [t('זה עובד גם לטיול בארץ?', 'Does it work for trips in Israel?'), t('כן. בטיול בארץ אין שלב טיסות, והמסלול מתחיל מהבית.', 'Yes. Trips in Israel skip the flights step and start from home.')],
    [t('איך משתפים את הטיול?', 'How do I share a trip?'), t('מ"החשבון שלי" או מעמוד הטיול: "העתק קישור" ושולחים למי שנוסע איתכם.', 'From My account or the trip page: "Copy link" and send it to your travel mates.')]
  ];
  function faqSection() {
    return '<div class="tc-home-section tcn-faq" id="tcnFaq"><div class="tc-home-section-head"><span>' + t('שאלות נפוצות', 'FAQ') + '</span><h2>' + t('בלי אותיות קטנות', 'No small print') + '</h2></div><div class="tcn-faq-list">' +
      FAQ.map(function (q, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('') + '</div>' +
      '<div class="tcn-cta-band"><div><b>' + t('הטיול הבא שלכם מתחיל כאן', 'Your next trip starts here') + '</b><span>' + t('ממלאים כמה שאלות, נרשמים בסוף – והמסלול מוכן תוך כשתי דקות.', 'Answer a few questions, sign up at the end – your plan is ready in about two minutes.') + '</span></div><a class="tcn-btn-coral" href="#planner" data-tcn-plan>' + t('בנה טיול חדש', 'Build a trip') + '</a></div></div>';
  }
  function setupHome() {
    var content = document.querySelector('.tc-home-content'); if (!content || $('tcnDest')) return;
    var first = content.querySelector('.tc-home-section');
    if (first) first.insertAdjacentHTML('beforebegin', destSection()); else content.insertAdjacentHTML('afterbegin', destSection());
    content.insertAdjacentHTML('beforeend', faqSection());
    var g = content.querySelector('.tc-guides .tc-home-section-head');
    if (g) {
      var span = g.querySelector('span'), h2 = g.querySelector('h2'), p = g.querySelector('p');
      if (span) span.textContent = t('השראה', 'Inspiration');
      if (h2) h2.textContent = t('טיולים שתכננו וטיילנו בהם', 'Trips we planned and travelled');
      if (p) p.textContent = t('מסלולים אמיתיים מהשטח: איפה ישנו, כמה נסענו ומה היה שווה. פתחו לקבלת השראה.', 'Real trips from the road: where we slept, how far we drove and what was worth it.');
    }
    // the Vietnam photo with app overlays -> cleaned crop
    [].forEach.call(document.querySelectorAll('img[src*="assets/vietnam.jpg"]'), function (im) { im.src = 'vietnam-clean.jpg'; });
    var kicker = document.querySelector('.home-kicker'); if (kicker) kicker.classList.add('tcn-kicker');
    var hero = $('home'); if (hero) hero.classList.add('tcn-hero');
    var trust = document.querySelector('.home-trust');
    if (trust && !trust.dataset.tcn) { trust.dataset.tcn = '1'; trust.insertAdjacentHTML('beforeend', '<span>🎟 ' + t('להזמין מראש – מסומן', 'Book-ahead flagged') + '</span><span>🏨 ' + t('3 מלונות לכל אזור', '3 hotels per stay') + '</span>'); }
  }

  /* ---------- 3. Build first, sign in at the end ---------- */
  var BUILD_AFTER_LOGIN = 'tcn_build_after_login';
  window.tcStartCleanTripGuest = function () { /* the wizard stays as the guest filled it */ };
  window.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#planner"]');
    if (!a || me() || a.closest('#planner')) return;
    // guests may open the planner; sign-in is requested only when building
    e.preventDefault(); e.stopImmediatePropagation();
    if (window.tcnIsNewTripLink && window.tcnIsNewTripLink(a)) window.tcnResetWizard();
    location.hash = '#planner';
    try { window.tcMenu && window.tcMenu(false); } catch (x) {}
  }, true);
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#plannerBuild'); if (!b || me()) return;
    ss(BUILD_AFTER_LOGIN, '1');
    // v170 handler sends the guest to #login and stores the return path
  }, true);
  function guestBuildNote() {
    var step = document.querySelector('.planner-step[data-step="7"]'); if (!step || $('tcnGuestNote')) return;
    step.insertAdjacentHTML('beforeend', '<div id="tcnGuestNote" class="tcn-guest-note" hidden>🔒 ' + t('כדי לבנות ולשמור את הטיול נבקש להתחבר במייל (קוד חד־פעמי, לוקח דקה). כל מה שמילאתם נשמר.', 'To build and save the trip we will ask you to sign in by email (one-time code, takes a minute). Everything you filled in is kept.') + '</div>');
  }
  function syncGuestNote() { var n = $('tcnGuestNote'); if (n) n.hidden = !!me(); }
  function resumeBuildAfterLogin() {
    if (ss(BUILD_AFTER_LOGIN) !== '1' || !me() || location.hash !== '#planner') return;
    ss(BUILD_AFTER_LOGIN, null);
    setTimeout(function () {
      var b = $('plannerBuild'); if (!b) return;
      try { window.tcToast && window.tcToast(t('✓ התחברתם. בונים את הטיול עכשיו…', '✓ Signed in. Building your trip now…')); } catch (e) {}
      b.hidden = false; b.disabled = false; b.click();
    }, 700);
  }

  /* ---------- 4. 30 minutes without activity = sign out ---------- */
  // index.html uses TC_AUTH_MAX_IDLE = 30 min; activity (click/typing/scroll/touch) keeps the session alive (tripcraft-v170 touchAuth).

  /* ---------- 6. Book ahead: box on the trip page ---------- */
  var BOOK_RE = /^\s*(?:🎟\s*)?(?:להזמין מראש|הזמנה מראש|book ahead|book in advance)\s*[:：\-–]\s*/i;
  function bookAheadItems(d) {
    var out = [];
    (d && d.days || []).forEach(function (day, di) {
      (day.stops || []).forEach(function (st) {
        var n = String(st.notes || '');
        if (BOOK_RE.test(n)) out.push({ di: di, date: day.date, name: st.name || st.place, text: n.replace(BOOK_RE, '') });
      });
    });
    return out;
  }
  function draft() { try { return planner && planner.draft; } catch (e) { return null; } }
  function renderTripExtras() {
    var d = draft(), res = $('plannerResult'); if (!d || !res || !d.days) return;
    var anchor = $('tcHotelPicks') || $('plannerDraftDays'); if (!anchor) return;
    var items = bookAheadItems(d), box = $('tcnBookAhead');
    if (items.length) {
      if (!box) { box = document.createElement('section'); box.id = 'tcnBookAhead'; box.className = 'tcn-book'; anchor.insertAdjacentElement('beforebegin', box); }
      box.innerHTML = '<div class="tcn-book-head"><span class="tcn-book-icon">🎟</span><div><h3>' + t('לפני שטסים: ' + items.length + ' דברים להזמין מראש', 'Before you fly: ' + items.length + ' things to book ahead') + '</h3><p>' + t('אלה מקומות שבדרך כלל נגמרים בהם הכרטיסים או שצריך שמירת מקום. כדאי לסגור אותם עכשיו.', 'These places usually sell out or need a reservation. Lock them in now.') + '</p></div></div><ol>' +
        items.map(function (x) { return '<li><b>' + t('יום', 'Day') + ' ' + (x.di + 1) + ' · ' + esc(x.name) + '</b><span>' + esc(x.text) + '</span></li>'; }).join('') + '</ol>';
    } else if (box) box.remove();
    var share = $('tcnShare');
    if (d.tripId && (d.status === 'ready' || /save/.test(String(d.buildStatus || '')))) {
      var base = (window.TRIPCRAFT_CONFIG && window.TRIPCRAFT_CONFIG.publicBaseUrl) || (location.origin + location.pathname);
      var link = base.replace(/[?#].*$/, '') + '#trip/' + encodeURIComponent(d.tripId);
      if (!share) { share = document.createElement('div'); share.id = 'tcnShare'; share.className = 'tcn-share'; (box || anchor).insertAdjacentElement('beforebegin', share); }
      share.innerHTML = '<span>' + t('שתפו את הטיול עם מי שנוסע איתכם:', 'Share the trip with your travel mates:') + '</span><button type="button" class="tc-btn tc-btn-soft" data-tcn-copy="' + esc(link) + '">🔗 ' + t('העתק קישור', 'Copy link') + '</button>';
    } else if (share) share.remove();
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-tcn-copy]'); if (!c) return;
    var v = c.getAttribute('data-tcn-copy');
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { window.tcToast && window.tcToast(t('✓ הקישור הועתק', '✓ Link copied')); }, function () { window.prompt(t('העתיקו את הקישור:', 'Copy the link:'), v); });
  });

  /* ---------- 7. Logo = home page, always ---------- */
  window.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.tc-logo-link, [data-tc-home-logo]'); if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { var m = $('plannerDayModal'); if (m && m.open && m.close) m.close(); } catch (x) {}
    try { window.tcMenu && window.tcMenu(false); } catch (x) {}
    if (location.hash !== '#home') location.hash = '#home'; else { try { window.applyPageFocus && window.applyPageFocus(); } catch (x) {} }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, true);

  /* ---------- 8. One-time code: paste always gives all 6 digits ---------- */
  function otpField() { return $('tcOtpCode'); }
  document.addEventListener('paste', function (e) {
    var f = otpField(); if (!f || e.target !== f) return;
    var txt = ((e.clipboardData || window.clipboardData) || { getData: function () { return ''; } }).getData('text') || '';
    var digits = txt.replace(/\D/g, '').slice(0, 6);
    if (!digits) return;
    e.preventDefault();
    f.value = digits; f.dispatchEvent(new Event('input', { bubbles: true }));
  }, true);
  document.addEventListener('input', function (e) {
    var f = otpField(); if (!f || e.target !== f) return;
    var clean = f.value.replace(/\D/g, '').slice(0, 6); if (clean !== f.value) f.value = clean;
  }, true);
  function fixOtpField() { var f = otpField(); if (f && f.getAttribute('maxlength') !== '12') { f.setAttribute('maxlength', '12'); } }

  /* ---------- 9. Build button visible right away on the summary step ---------- */
  function topBuildButton() {
    var step = document.querySelector('.planner-step[data-step="7"]'); if (!step || $('tcnBuildTop')) return;
    var head = step.querySelector('h2, h3') || step.firstElementChild;
    var wrap = document.createElement('div'); wrap.className = 'tcn-build-top';
    wrap.innerHTML = '<span>' + t('הכל נראה טוב? אפשר לבנות עכשיו, או לגלול ולבדוק את הפרטים.', 'All good? Build now, or scroll down to review the details.') + '</span><button type="button" id="tcnBuildTop" class="tcn-btn-coral">✨ ' + t('בנה את הטיול', 'Build my trip') + '</button>';
    if (head && head.parentNode === step) head.insertAdjacentElement('afterend', wrap); else step.insertBefore(wrap, step.firstChild);
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#tcnBuildTop')) return;
    e.preventDefault();
    var b = $('plannerBuild'); if (b) b.click(); // same flow as the bottom button
  });

  /* ---------- 10. New trip = a completely clean wizard ---------- */
  function resetWizard() {
    try { localStorage.removeItem('tripcraft_planner_draft_v57'); localStorage.removeItem('tc_v170_ai_notes'); } catch (e) {}
    try { if (window.planner) { planner.draft = null; planner.currentTripId = null; planner.step = 1; } } catch (e) {}
    try { plannerStep1Part = 1; } catch (e) {}
    try { ss('tcn_bike_mode', null); document.body.classList.remove('tcn-bike-mode'); } catch (e) {}
    var root = $('planner'); if (!root) return;
    // close the previous trip's result view (title, save, notes, share, days) – otherwise it stays on top of the wizard
    var res = $('plannerResult'); if (res) res.classList.remove('show');
    ['plannerShareBox', 'tcTripSavedNotice'].forEach(function (id) { var el = $(id); if (el) el.style.setProperty('display', 'none'); });
    ['tcV163RetrySave', 'tcnBookAhead', 'tcnShare'].forEach(function (id) { var el = $(id); if (el) el.remove(); });
    var dd = $('plannerDraftDays'); if (dd) dd.innerHTML = '';
    var chat = $('plannerChatLog'); if (chat) chat.innerHTML = '';
    // every field back to the value written in the page (name, dates, times, airports, notes, choices, travellers)
    [].forEach.call(root.querySelectorAll('input, textarea, select, output'), function (f) {
      if (f.closest('#plannerResult')) return;
      if (f.tagName === 'SELECT') { [].forEach.call(f.options, function (o) { o.selected = o.defaultSelected; }); }
      else if (f.tagName === 'OUTPUT') { f.textContent = f.defaultValue; }
      else if (f.type === 'checkbox' || f.type === 'radio') { f.checked = f.defaultChecked; }
      else if (f.type !== 'button' && f.type !== 'submit' && f.type !== 'file') { f.value = f.defaultValue || ''; }
    });
    // countries added from the search box are removed completely
    [].forEach.call(root.querySelectorAll('#countryChoices input'), function (x) { if (!x.defaultChecked) x.checked = false; });
    var notes = $('tcAiNotes'); if (notes) { notes.value = ''; notes.dispatchEvent(new Event('input', { bubbles: true })); }
    [].forEach.call(root.querySelectorAll('input, textarea, select'), function (f) { try { f.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {} });
    try { window.tcRenderMustChips && window.tcRenderMustChips(); } catch (e) {}
    [].forEach.call(root.querySelectorAll('#travelerBands .traveler-band'), function (card) { var o = card.querySelector('output'); if (o) o.textContent = card.dataset.band === 'adult' ? '2' : '0'; });
    try { typeof syncTravelerBands === 'function' && syncTravelerBands(); } catch (e) {}
    try { plannerShowStep(1); } catch (e) {}
    try { showPlannerStep1Part(1); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  window.tcnResetWizard = resetWizard;
  function isNewTripLink(a) { return a.hasAttribute('data-tc-new-trip') || a.hasAttribute('data-tcn-plan') || a.matches('#account .btn.planner-color, #account [onclick*="tcStartCleanTrip"]') || NEW_TRIP_RE.test((a.textContent || '').replace(/\s+/g, ' ').trim()); }
  window.tcnIsNewTripLink = isNewTripLink;
  NEW_TRIP_RE = /בנה טיול חדש|טיול חדש|Build a (new )?trip|New trip|^\s*\+?\s*(תכנון|Plan)\s*$/i;
  window.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#planner"], [data-tc-new-trip], [data-tcn-plan], #account .btn.planner-color, #account [onclick*="tcStartCleanTrip"]');
    if (!a || a.closest('#planner') || !isNewTripLink(a)) return;
    resetWizard(); // explicit "new trip" buttons always start clean
  }, true);
  // after a build was sent, the wizard is cleared so the next trip starts from zero
  window.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#plannerBuild') && me()) ss('tcn_reset_after_build', '1'); }, true);
  window.addEventListener('hashchange', function () {
    if (location.hash === '#account' && ss('tcn_reset_after_build') === '1') { ss('tcn_reset_after_build', null); setTimeout(resetWizard, 300); }
  });

  /* ---------- 11. Sign-in button at the top of every page ---------- */
  function authButton() {
    var host = document.querySelector('header .lang-switch') || document.querySelector('header nav') || document.querySelector('header');
    if (!host) return;
    var b = $('tcnAuthBtn');
    if (!b) {
      b = document.createElement('a'); b.id = 'tcnAuthBtn'; b.className = 'tcn-auth-btn';
      host.parentNode.insertBefore(b, host);
    }
    var u = me(), first = u && (u.firstName || u.first_name || '');
    var small = window.matchMedia && window.matchMedia('(max-width:640px)').matches;
    var want = u ? '#account' : '#login', label = u ? ('👤 ' + (small ? '' : (first || t('החשבון שלי', 'My account')))).trim() : ('🔑 ' + (small ? t('כניסה', 'Sign in') : t('התחברות', 'Sign in')));
    if (b.getAttribute('href') !== want) b.setAttribute('href', want);
    if (b.textContent !== label) b.textContent = label;
    b.setAttribute('aria-label', u ? t('החשבון שלי', 'My account') : t('התחברות או הרשמה', 'Sign in or sign up'));
  }

  /* ---------- 12. Flags on Windows (no flag emoji there): real flag images ---------- */
  var NEEDS_FLAG_IMG = /Windows/i.test(navigator.userAgent || '');
  var FLAG_RE = /([\uD83C][\uDDE6-\uDDFF]){2}/g;
  function flagImg(pair) {
    var cps = Array.from(pair).map(function (c) { return c.codePointAt(0) - 127397; });
    var cc = String.fromCharCode.apply(null, cps).toLowerCase();
    return '<img class="tcn-flag" src="https://flagcdn.com/w40/' + cc + '.png" srcset="https://flagcdn.com/w80/' + cc + '.png 2x" width="24" height="18" alt="" loading="lazy">';
  }
  function flagsToImages(root) {
    if (!NEEDS_FLAG_IMG || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) { FLAG_RE.lastIndex = 0; if (FLAG_RE.test(n.nodeValue) && !n.parentNode.closest('textarea,input,option,script,style,title')) list.push(n); }
    list.forEach(function (tn) {
      var span = document.createElement('span'); span.className = 'tcn-flag-wrap';
      span.innerHTML = esc(tn.nodeValue).replace(FLAG_RE, function (m) { return flagImg(m); });
      tn.parentNode.replaceChild(span, tn);
    });
  }
  if (NEEDS_FLAG_IMG) {
    var flagTimer = 0;
    new MutationObserver(function () { clearTimeout(flagTimer); flagTimer = setTimeout(function () { flagsToImages(document.body); }, 120); }).observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- 13. Real photos for each day (Wikipedia, free-licence images only) ----------
   * V212: a photo is accepted only from an article that has map coordinates (a real place – never a person,
   * a battle, a list or an Olympics page) and lies within 200 km of where the traveller sleeps that day.
   * Exact titles of all the day's places + towns go in ONE request per language; searches run alongside. */
  var IMG_KEY = 'tcn_dayimg_v9', PHOTO_V = 'v9:', imgCache = {}; try { imgCache = JSON.parse(localStorage.getItem(IMG_KEY) || '{}'); } catch (e) { imgCache = {}; }
  var SKIP_RE = /נחית|טיס|שדה התעופה|נמל התעופה|טרמינל|airport|terminal|flight|חני|חניון|parking|garage|תחנת|station|תדלוק|קניות|קניון|מכולת|supermarket|shopping|mall|outlet|ארוח|מסעד|צהריים|ערב טוסקנ|בוקר|צ['׳]ק|התמקמות|מלון|לינה|check.?in|check.?out|hotel|lunch|dinner|breakfast|meal|נסיעה|drive|רכב|car rental|השכרת|החזרת|מנוחה|rest/i;
  var GENERIC_RE = /^(altstadt|centro storico|historic cent|piazza|piazzale|ponte|campo|via|corso|chiesa|duomo|cattedrale|cathedral|castello|castle|museo|museum|old town|main square|market|mercato|beach|spiaggia|port|porto|harbou?r|church|square|plaza|park|parco|giardin|garden|palazzo|town hall|basilica|monastery|abbazia|fontana|fountain|lungomare|marina|centro|center|centre|area di|כיכר|הכיכר|פיאצה|גשר|קתדרל|כנסיי|מוזיאון|העיר העתיקה|מרכז|שוק|חוף|נמל|פארק|טיילת|רחוב|ארמון|מבצר|טירה|מנזר)/i;
  var BAD_TITLE_RE = /disambiguation|פירושונים|^list of|^רשימת|^lists? |battle of|^קרב |olympic|אולימפי/i;
  function words(t) { return String(t || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(function (w) { return w.length > 3; }); }
  function langOf(x) { return /[֐-׿]/.test(x) ? 'he' : 'en'; }
  function first(x) { return String(x || '').split(/[,–(]/)[0].trim(); }
  function okThumb(p) { return p.thumbnail && p.thumbnail.source && !/\.svg/i.test(p.thumbnail.source) && (p.thumbnail.width || 0) >= 300; }
  function hitOf(p) { var c = p.coordinates && p.coordinates[0]; return c ? { v: p.thumbnail.source + '|' + (p.fullurl || '') + '|' + p.title, lat: c.lat, lon: c.lon } : null; }
  var Q = 'action=query&format=json&origin=*&prop=pageimages|coordinates|info&inprop=url&piprop=thumbnail&pithumbsize=400&pilicense=free&colimit=max';
  function cached(key, url, parse) {
    if (imgCache[key] !== undefined) return Promise.resolve(imgCache[key]);
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) {
      if (!j || j.error) throw new Error('API'); // rate limit / error -> not cached, retried later
      var val = parse(j.query || {}); imgCache[key] = val; try { localStorage.setItem(IMG_KEY, JSON.stringify(imgCache)); } catch (e) {} return val;
    }).catch(function () { return null; }); // network errors are not cached
  }
  // many exact titles in one request; redirects resolved ("Lago di Carezza" -> "Karersee", "קטניה" -> "קטניה (עיר)")
  function lookupChunk(lang, titles, retry) {
    return cached('T|' + lang + '|' + titles.join('|'), 'https://' + lang + '.wikipedia.org/w/api.php?' + Q + '&pilimit=50&redirects=1&titles=' + encodeURIComponent(titles.join('|')), function (q) {
      var alias = {}, by = {}, out = {};
      (q.normalized || []).concat(q.redirects || []).forEach(function (m) { alias[m.from] = m.to; });
      var norm = {}; (q.normalized || []).forEach(function (m) { norm[m.from] = m.to; });
      Object.keys(q.pages || {}).forEach(function (k) { var p = q.pages[k]; if (okThumb(p) && !BAD_TITLE_RE.test(p.title)) by[p.title] = hitOf(p) || { v: p.thumbnail.source + '|' + (p.fullurl || '') + '|' + p.title }; });
      titles.forEach(function (tl) {
        var x = tl, n = 0; while (alias[x] && n++ < 3) x = alias[x]; var h = by[x];
        // a page without coordinates only when it IS the name asked for (Hebrew Wikipedia often has no coordinates);
        // never via a redirect ("ספאטה" -> a Roman sword)
        if (h && h.lat == null && !(lang === 'he' && x === (norm[tl] || tl))) h = null;
        if (h) out[tl] = h;
      });
      return out;
    }).then(function (x) { return x || (retry ? {} : new Promise(function (r) { setTimeout(r, 700); }).then(function () { return lookupChunk(lang, titles, true); })); });
  }
  // all titles of the whole trip: one request per 50 titles per language
  function lookupTitles(lang, titles) {
    titles = titles.filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    var chunks = []; for (var i = 0; i < titles.length; i += 50) chunks.push(titles.slice(i, i + 50));
    return Promise.all(chunks.map(function (c) { return lookupChunk(lang, c); })).then(function (rs) { return Object.assign.apply(null, [{}].concat(rs)); });
  }
  function searchPlace(lang, q, must) {
    return cached('S|' + lang + '|' + q, 'https://' + lang + '.wikipedia.org/w/api.php?' + Q + '&generator=search&gsrlimit=6&gsrsearch=' + encodeURIComponent(q), function (r) {
      var pages = Object.keys(r.pages || {}).map(function (k) { return r.pages[k]; }).sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
      var p = pages.find(function (p) { var tl = String(p.title || '').toLowerCase(); return okThumb(p) && hitOf(p) && !SKIP_RE.test(p.title) && !BAD_TITLE_RE.test(p.title) && (!must.length || must.some(function (w) { return tl.indexOf(w) >= 0; })); });
      return p ? hitOf(p) : '';
    });
  }
  function km(a, b) { var R = Math.PI / 180, x = (b.lon - a.lon) * R * Math.cos((a.lat + b.lat) / 2 * R), y = (b.lat - a.lat) * R; return Math.sqrt(x * x + y * y) * 6371; }
  // all places of the day, best first; works for new trips (map_query in English) and old ones (Hebrew names only)
  function dayCandidates(day, prev) {
    var stops = (day && day.stops) || [], places = [], towns = [], late = [], searches = [];
    var titleWords = String(day.title || '').split(/[\s,·–\-]+/).filter(function (w) { return w.length > 2; });
    var sc = function (x) { var txt = (x.name || '') + ' ' + (x.place || ''); return titleWords.filter(function (w) { return txt.indexOf(w) >= 0; }).length; };
    stops.slice().sort(function (a, b) { return sc(b) - sc(a); }).forEach(function (s) {
      var skip = SKIP_RE.test((s.name || '') + ' ' + (s.place || '') + ' ' + first(s.mapQuery));
      var parts = String(s.mapQuery || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      var he = String(s.place || '').split(/[,–(]/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (parts.length > 1) {
        var place = parts[0], town = parts.length > 2 ? parts[parts.length - 2] : (SKIP_RE.test(place) ? '' : place);
        if (!skip && !GENERIC_RE.test(place)) places.push(['en', place]);
        if (!skip && searches.length < 3) searches.push(['en', parts.length > 2 ? place + ' ' + town : place, words(place)]);
        if (town) (skip ? late : towns).push(['en', town]);
      }
      if (he.length) {
        if (!skip && !GENERIC_RE.test(he[0])) places.push([langOf(he[0]), he[0]]);
        if (!skip && !parts.length && searches.length < 3) searches.push(langOf(he[0]) === 'en' ? ['en', he[0], words(he[0])] : ['he', he.slice(0, 2).join(' '), words(he[0])]);
        if (he.length > 1) (skip ? late : towns).push([langOf(he[he.length - 1]), he[he.length - 1]]);
      }
    });
    var lodging = [day.lodging, prev && prev.lodging].map(first).filter(Boolean).map(function (l) { return [langOf(l), l]; });
    return { places: places, towns: towns, late: late.concat(lodging), lodging: lodging, searches: searches };
  }
  // the whole trip at once: ~2 requests for every day together, then a search only for days without a sight
  var tripJobs = typeof WeakMap === 'function' ? new WeakMap() : null;
  function tripPhotos(days) {
    var sig = days.map(function (d) { return (d && d.date) + ':' + (d && d.title) + ':' + ((d && d.stops) || []).length; }).join('|');
    var job = tripJobs && tripJobs.get(days); if (job && job.sig === sig) return job.p;
    var saved = days.map(function (d) { return d && d.photo && d.photo.indexOf(PHOTO_V) === 0 ? d.photo.slice(PHOTO_V.length) : null; });
    var todo = days.map(function (d, i) { return saved[i] === null ? i : -1; }).filter(function (i) { return i >= 0; });
    var cands = {}, byLang = {};
    todo.forEach(function (i) { var c = cands[i] = dayCandidates(days[i], days[i - 1]); c.places.concat(c.towns, c.late).forEach(function (x) { (byLang[x[0]] = byLang[x[0]] || []).push(x[1]); }); });
    var langs = Object.keys(byLang);
    var p = !todo.length ? Promise.resolve(saved) : Promise.all(langs.map(function (l) { return lookupTitles(l, byLang[l]); })).then(function (res) {
      var exact = {}; langs.forEach(function (l, k) { exact[l] = res[k] || {}; });
      var get = function (x) { return (exact[x[0]] || {})[x[1]] || null; };
      var out = saved.slice(), need = [];
      var hasXY = function (h) { return h && h.lat != null; };
      todo.forEach(function (i) { var c = cands[i]; c.anchor = c.lodging.concat(c.towns, c.late).map(get).find(hasXY) || null; });
      var tripAnchor = (todo.map(function (i) { return cands[i].anchor; }).find(Boolean)) || null;
      todo.forEach(function (i) {
        var c = cands[i], anchor = c.anchor, far = anchor ? 200 : 600; anchor = anchor || tripAnchor;
        // a page without coordinates is accepted only from an exact title; with coordinates it must be near where we sleep
        c.near = function (h) { return h && (!hasXY(h) || !anchor || km(anchor, h) <= far); };
        var sight = c.places.map(get).find(c.near);
        c.fallback = c.towns.map(get).find(c.near) || c.late.map(get).find(Boolean) || null;
        if (sight) out[i] = sight.v; else need.push(i);
      });
      return Promise.all(need.map(function (i) {
        var c = cands[i];
        return Promise.all(c.searches.slice(0, 2).map(function (q) { return searchPlace(q[0], q[1], q[2]); })).then(function (f) {
          var h = f.find(function (x) { return hasXY(x) && c.near(x); }) || c.fallback; out[i] = h ? h.v : '';
        });
      })).then(function () {
        // still nothing (e.g. a short airport day): the neighbouring day's photo – every day shows a picture
        out.forEach(function (v, i) { if (!v) out[i] = out[i - 1] || out[i + 1] || out.find(Boolean) || ''; });
        todo.forEach(function (i) { if (out[i]) { days[i].photo = PHOTO_V + out[i]; photoDirty = true; } });
        schedulePhotoSave();
        return out;
      });
    });
    if (tripJobs) tripJobs.set(days, { sig: sig, p: p });
    return p;
  }
  var photoDirty = false, photoSaveTimer = 0;
  function schedulePhotoSave() {
    clearTimeout(photoSaveTimer);
    photoSaveTimer = setTimeout(function () {
      if (!photoDirty || !me() || typeof window.tcSaveCurrentTrip !== 'function') return;
      var d = draft(); if (!d || !d.tripId || !(d.status === 'ready' || /save/.test(String(d.buildStatus || '')))) return;
      photoDirty = false; try { window.tcSaveCurrentTrip(false); } catch (e) {}
    }, 2500);
  }
  function sized(src, w) { return String(src).replace(/\/(\d+)px-/, '/' + w + 'px-'); }
  (function preconnect() {
    ['https://en.wikipedia.org', 'https://he.wikipedia.org', 'https://upload.wikimedia.org'].forEach(function (h) {
      var l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = ''; document.head.appendChild(l);
    });
  })();
  function setPhoto(el, val, big) {
    if (!el || !val) return;
    var parts = val.split('|'), src = big ? sized(parts[0], 800) : parts[0], link = parts[1], title = parts[2] || '';
    el.style.setProperty('background', 'linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.55)),url("' + src.replace(/"/g, '%22') + '") center/cover no-repeat', 'important');
    el.classList.add('tcn-photo');
    if (!el.querySelector('.tcn-credit')) el.insertAdjacentHTML('beforeend', '<a class="tcn-credit" target="_blank" rel="noopener" href="' + esc(link) + '" title="' + esc(title) + '">' + t('תמונה: ויקיפדיה', 'Photo: Wikipedia') + '</a>');
  }
  function applyDayPhotos() {
    var d = draft(); if (!d || !d.days) return;
    [].forEach.call(document.querySelectorAll('#plannerDraftDays .day-row'), function (row, i) {
      var ph = row.querySelector('.day-photo'), day = d.days[i]; if (!ph || !day || ph.dataset.tcnPhoto === (day.date || String(i))) return;
      ph.dataset.tcnPhoto = day.date || String(i);
      tripPhotos(d.days).then(function (vals) { setPhoto(ph, vals[i]); });
    });
  }
  function applyModalPhoto() {
    var d = draft(), di = -1; try { di = plannerEditingDay; } catch (e) {}
    var rb = $('plannerDayRouteBox'); if (!d || di < 0 || !d.days[di] || !rb) return;
    var hero = $('tcnDayHero');
    if (!hero) { hero = document.createElement('div'); hero.id = 'tcnDayHero'; hero.className = 'tcn-day-hero'; rb.parentNode.insertBefore(hero, rb); }
    if (hero.dataset.day === String(di)) return; hero.dataset.day = String(di); hero.style.removeProperty('background'); hero.classList.remove('tcn-photo'); hero.innerHTML = '';
    tripPhotos(d.days).then(function (vals) { var v = vals[di]; if (hero.dataset.day === String(di)) { if (v) setPhoto(hero, v, true); else hero.style.display = 'none'; } });
    hero.style.display = '';
  }


  /* ---------- 14. Bike-route trips (V214) ----------
   * Step "destination" offers: regular trip / bike routes. In bike mode the wizard asks only
   * destination + region, dates (+ flights abroad) and the bike: road / mountain, electric or not,
   * level and daily distance – then goes straight to the summary. The AI plans one real ride per day. */
  var BIKE = {
    type: [['mtb', '🚵', 'אופני שטח', 'Mountain bike'], ['road', '🚴', 'אופני כביש', 'Road bike'], ['gravel', '🛤️', 'גראבל / שבילים מעורבים', 'Gravel / mixed paths']],
    power: [['ebike', '⚡', 'חשמליים', 'Electric'], ['acoustic', '💪', 'לא חשמליים', 'Non-electric']],
    level: [['easy', '🙂', 'קלה – גם למתחילים ומשפחות', 'Easy – beginners & families'], ['medium', '😊', 'בינונית', 'Moderate'], ['hard', '🔥', 'מאתגרת', 'Challenging']],
    km: [['20', '', 'עד 20 ק"מ ביום', 'Up to 20 km a day'], ['40', '', '20–40 ק"מ', '20–40 km'], ['70', '', '40–70 ק"מ', '40–70 km'], ['100', '', '70+ ק"מ', '70+ km']]
  };
  var BIKE_KEY = 'tcn_bike_mode';
  function bikeOn() { return ss(BIKE_KEY) === '1'; }
  function bikeVal(name, def) { var x = document.querySelector('#tcnBikePanel input[name="tcnBike_' + name + '"]:checked'); return x ? x.value : def; }
  function bikeLabel(name, v) { var o = BIKE[name].find(function (x) { return x[0] === v; }); return o ? t(o[2], o[3]) : v; }
  window.tcBikePrefs = function () {
    if (!bikeOn()) return null;
    return { mode: 'bike', type: bikeVal('type', 'mtb'), power: bikeVal('power', 'ebike'), level: bikeVal('level', 'medium'), km: bikeVal('km', '40') };
  };
  window.tcBikeRule = function (b, region) {
    if (!b || b.mode !== 'bike') return '';
    var type = { mtb: 'MOUNTAIN BIKE (off-road: single tracks, forest and dirt trails)', road: 'ROAD BIKE (paved roads only – quiet roads, shoulders and traffic notes)', gravel: 'GRAVEL / mixed paths (dirt roads and paved paths)' }[b.type] || b.type;
    var lvl = { easy: 'EASY – beginners and families, little climbing, no technical sections', medium: 'MODERATE – some climbs, easy technical parts', hard: 'CHALLENGING – long climbs and technical sections for experienced riders' }[b.level] || b.level;
    var km = { '20': 'up to 20 km', '40': '20–40 km', '70': '40–70 km', '100': '70 km or more' }[b.km] || b.km + ' km';
    return 'BIKE TRIP MODE – this whole trip is a CYCLING trip, not a sightseeing trip. Bike: ' + type + ', ' + (b.power === 'ebike' ? 'ELECTRIC (e-bike)' : 'NON-electric') + '. Level: ' + lvl + '. Riding per day: ' + km + '.' + (region ? ' Region: ' + region + '.' : '') +
      ' For EVERY day recommend one real, existing, named ride in or near the region (two short rides only when they connect well); never repeat a ride. Stops for each day, in order:' +
      ' (1) the start point – a real parking lot, trailhead or train station, with its town; map_query = that start point as named on Google Maps;' +
      ' (2) the ride itself as one stop: say if it is a loop or one-way, length in km, total climb in metres, surface, technical difficulty' + (b.type === 'mtb' ? ', the names of the single tracks / trail sections' : b.type === 'road' ? ', the roads used and traffic / shoulder notes' : '') + ', water and shade points, estimated riding time at this level and the best start hour (early morning in hot months);' +
      ' (3) a café or lunch stop on the route or at the end;' +
      ' (4) a real bike shop near the start for rental' + (b.power === 'ebike' ? ' of e-bikes and charging' : '') + ' or repairs (rental only if they need bikes).' +
      (b.power === 'ebike' ? ' Check that the ride fits a typical e-bike battery (about 60–80 km off-road, more on roads) and mention where to charge.' : '') +
      ' Ignore sightseeing interests, museums and shopping. Use only real trails known to riders' + ' (in Israel for example the marked bike trails of KKL-JNF forests, the Sharon, Carmel, Galilee, Golan and Negev – with their real names).' +
      ' If the trip is a single day it is a day ride: no lodging (overnight_location = "home" in the trip language). Lodging: on a trip inside Israel the riders may sleep at home when the rides are near the center; otherwise recommend lodging near the next day\'s start. Safety: helmet, water amount by the season, and do not ride alone off-road.';
  };
  function chips(name, list, def) {
    return '<div class="choice-grid tcn-bike-grid" role="radiogroup">' + list.map(function (o) {
      return '<label><input type="radio" name="tcnBike_' + name + '" value="' + o[0] + '"' + (o[0] === def ? ' checked' : '') + '> ' + (o[1] ? '<span class="interest-emoji">' + o[1] + '</span>' : '') + t(o[2], o[3]) + '</label>';
    }).join('') + '</div>';
  }
  function setBikeMode(on) {
    ss(BIKE_KEY, on ? '1' : null);
    document.body.classList.toggle('tcn-bike-mode', !!on);
    [].forEach.call(document.querySelectorAll('#tcnTripMode input'), function (x) { x.checked = (x.value === 'bike') === !!on; });
    var panel = $('tcnBikePanel'); if (panel) panel.hidden = !on;
    // the cycling interest goes with it, so the summary and the AI see it too
    if (on) { var cb = $('countryChoices'); if (cb && !cb.querySelector('input:checked')) { var il = [].find.call(cb.querySelectorAll('input'), function (x) { return x.value === 'ישראל'; }); if (il) { il.checked = true; il.dispatchEvent(new Event('change', { bubbles: true })); } else if (window.tcAddCountry) window.tcAddCountry('ישראל'); } }
    var ci = document.querySelector('#interestChoices input[value="רכיבת אופניים"]'); if (ci && on && !ci.checked) { ci.checked = true; ci.dispatchEvent(new Event('change', { bubbles: true })); }
    renderBikeSummary();
  }
  window.tcnSetBikeMode = setBikeMode;
  // V215: bike rides in Israel are usually one day – the return date follows the start date (it can still be changed)
  function bikeDayDefault() {
    var dom = false; try { dom = window.tcIsDomesticTrip && window.tcIsDomesticTrip(); } catch (e) {}
    var st = $('plStart'), en = $('plEnd'); if (!bikeOn() || !dom || !st || !en || !st.value) return;
    if (!en.value || en.value < st.value) {
      en.value = st.value; en.dispatchEvent(new Event('input', { bubbles: true })); en.dispatchEvent(new Event('change', { bubbles: true }));
      try { window.TripCraftV140Calendar && window.TripCraftV140Calendar.updateDisplays(); } catch (e) {}
    }
  }
  document.addEventListener('change', function (e) { if (e.target && (e.target.id === 'plStart' || (e.target.name === 'tcnTripMode' && e.target.checked))) setTimeout(bikeDayDefault, 0); }, true);
  function setupBikeUi() {
    var dest = document.querySelector('#planner .v59-destination .v59-topic-body'), dates = document.querySelector('#planner .v59-dates .v59-topic-body');
    if (!dest || !dates || $('tcnTripMode')) return;
    dest.insertAdjacentHTML('afterbegin', '<div id="tcnTripMode" class="tcn-trip-mode"><div class="tcn-trip-mode-label">' + t('מה מתכננים?', 'What are you planning?') + '</div>' +
      '<div class="choice-grid" role="radiogroup"><label><input type="radio" name="tcnTripMode" value="trip" checked> <span class="interest-emoji">🧳</span>' + t('טיול (חו״ל או בארץ)', 'A trip (abroad or local)') + '</label>' +
      '<label><input type="radio" name="tcnTripMode" value="bike"> <span class="interest-emoji">🚴</span>' + t('מסלולי אופניים', 'Bike routes') + '</label></div>' +
      '<small class="tcn-trip-mode-note">' + t('במסלולי אופניים: בוחרים אזור, תאריכים וסוג אופניים – ומקבלים מסלול רכיבה מומלץ לכל יום.', 'Bike routes: choose a region, dates and your bike – and get a recommended ride for every day.') + '</small>' +
      '<a class="tcn-ride-entry" href="#ride">🗺️ ' + t('יודעים לאן? תכננו רכיבה מהבית – מאיפה, לאן ודרך איפה →', 'Know where? Plan your own ride – from, to and via →') + '</a></div>');
    dates.insertAdjacentHTML('beforeend', '<div id="tcnBikePanel" class="tcn-bike-panel" hidden><h4>🚴 ' + t('האופניים שלכם', 'Your bikes') + '</h4>' +
      '<div class="tcn-bike-q">' + t('סוג אופניים', 'Bike type') + '</div>' + chips('type', BIKE.type, 'mtb') +
      '<div class="tcn-bike-q">' + t('חשמליים?', 'Electric?') + '</div>' + chips('power', BIKE.power, 'ebike') +
      '<div class="tcn-bike-q">' + t('רמת קושי', 'Difficulty') + '</div>' + chips('level', BIKE.level, 'medium') +
      '<div class="tcn-bike-q">' + t('כמה רוכבים ביום', 'Daily distance') + '</div>' + chips('km', BIKE.km, '40') + '</div>');
    $('tcnTripMode').addEventListener('change', function (e) { if (e.target.name === 'tcnTripMode' && e.target.checked) setBikeMode(e.target.value === 'bike'); });
    $('tcnBikePanel').addEventListener('change', renderBikeSummary);
    setBikeMode(bikeOn());
  }
  function renderBikeSummary() {
    var s7 = document.querySelector('#planner .planner-step[data-step="7"]'); if (!s7) return;
    var box = $('tcnBikeSummary');
    if (!bikeOn()) { if (box) box.remove(); return; }
    var b = window.tcBikePrefs();
    if (!box) { box = document.createElement('div'); box.id = 'tcnBikeSummary'; box.className = 'tcn-bike-summary'; s7.insertBefore(box, s7.firstChild); }
    box.innerHTML = '🚴 <b>' + t('מסלולי אופניים', 'Bike routes') + ':</b> ' + esc([bikeLabel('type', b.type), bikeLabel('power', b.power), t('רמה ', 'level ') + bikeLabel('level', b.level).split(' –')[0], bikeLabel('km', b.km)].join(' · '));
  }
  // in bike mode the wizard skips travellers, style, interests, lodging and extras (steps 2–6)
  (function wrapSteps() {
    var orig = window.plannerShowStep; if (typeof orig !== 'function' || orig.__bike) return;
    var w = function (n) {
      if (bikeOn() && n >= 2 && n <= 6) {
        var cur = 1; try { cur = planner.step; } catch (e) {}
        if (n > cur) { orig(7); renderBikeSummary(); return; }
        var dom = false; try { dom = window.tcIsDomesticTrip && window.tcIsDomesticTrip(); } catch (e) {}
        try { plannerStep1Part = dom ? 2 : 3; } catch (e) {} // a trip in Israel has no flights part – back to the dates
        orig(1); try { showPlannerStep1Part(dom ? 2 : 3); } catch (e) {} return;
      }
      var r = orig.apply(this, arguments); if (n === 7) renderBikeSummary(); return r;
    };
    w.__bike = true; window.plannerShowStep = w; try { plannerShowStep = w; } catch (e) {}
  })();
  // the bike choice is saved with the trip, so later AI edits keep planning rides
  (function wrapData() {
    var orig = window.plannerData; if (typeof orig !== 'function' || orig.__bike) return;
    var w = function () { var d = orig.apply(this, arguments); try { var b = window.tcBikePrefs(); if (d && b) d.bike = b; } catch (e) {} return d; };
    w.__bike = true; window.plannerData = w; try { plannerData = w; } catch (e) {}
  })();


  /* ---------- 15. Ride navigation for bike trips (V216) ----------
   * The AI marks waypoints along the day's ride (server action bike_route); BRouter – a free cycling router on
   * OpenStreetMap trails – turns them into the real path (km + climb). The rider gets three one-tap buttons:
   * Waze to the start, Google Maps cycling navigation, and the GPX for OsmAnd (off-road, offline, re-routes). */
  var BROUTER = 'https://brouter.de/brouter';
  function bikeOfDraft(d) { var b = d && d.plannerProfile && d.plannerProfile.bike; return b && b.mode === 'bike' ? b : null; }
  function brProfile(b) { return b.type === 'road' ? 'road' : b.type === 'gravel' ? 'gravel' : 'mtb'; }
  function compactDay(day) {
    return { date: day.date, title: day.title, lodging: day.lodging, summary: day.summary || '', route: day.routeSummary || '',
      stops: (day.stops || []).map(function (s) { return { time: s.time, place: s.place, what: String(s.what || '').slice(0, 700), map_query: s.mapQuery, notes: String(s.notes || '').slice(0, 300) }; }) };
  }
  function geocode(q) {
    return fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(q)).then(function (r) { return r.json(); })
      .then(function (a) { return a && a[0] ? { name: q.split(',')[0], lat: +a[0].lat, lon: +a[0].lon } : null; }).catch(function () { return null; });
  }
  // fallback when the AI is not reachable: the day's places from Google-Maps names, one per second (Nominatim policy)
  function waypointsFromStops(day) {
    var qs = (day.stops || []).map(function (s) { return s.mapQuery; }).filter(function (q, i, a) { return q && a.indexOf(q) === i && !/airport|parking lot of hotel/i.test(q); }).slice(0, 4);
    var out = [];
    return qs.reduce(function (p, q, i) { return p.then(function () { return new Promise(function (r) { setTimeout(r, i ? 1100 : 0); }); }).then(function () { return geocode(q); }).then(function (w) { if (w) out.push(w); }); }, Promise.resolve())
      .then(function () { return { loop: out.length > 1, title: '', waypoints: out.length > 1 ? out.concat([out[0]]) : out }; });
  }
  function aiWaypoints(d, day, b) {
    var sb = null; try { sb = tcSupabase(); } catch (e) {}
    if (!sb || !sb.functions) return Promise.reject(new Error('NO_SB'));
    var pp = d.plannerProfile || {};
    return sb.functions.invoke('tripcraft-ai', { body: { action: 'bike_route', trip_id: d.tripId || null, user_id: (me() || {}).id || null, language: HE ? 'he' : 'en',
      bike: b, region: pp.destination || pp.region || '', country: pp.country || (pp.countries || []).join(', '), day: compactDay(day) } })
      .then(function (res) { var x = res && res.data; if (!x || !x.ok) throw new Error((x && x.error) || 'BIKE_ROUTE'); return x; });
  }
  // keep the waypoints that belong together (an AI point far away from the others is dropped)
  function tidy(wps) {
    wps = (wps || []).filter(function (w) { return isFinite(w.lat) && isFinite(w.lon); });
    if (wps.length < 3) return wps;
    var lat = wps.map(function (w) { return w.lat; }).sort(function (a, b) { return a - b; })[Math.floor(wps.length / 2)], lon = wps.map(function (w) { return w.lon; }).sort(function (a, b) { return a - b; })[Math.floor(wps.length / 2)];
    return wps.filter(function (w) { return km({ lat: lat, lon: lon }, w) < 60; });
  }
  /* off-road first: a mountain bike rides dirt tracks and paths wherever they exist, paved roads only to connect;
   * gravel prefers dirt a bit less; a road bike stays on paved roads (BRouter "fastbike"). The two dirt profiles are
   * uploaded once to BRouter (custom profile) and reused for a few hours. */
  var DIRT_BRF = "# TripCraft \"dirt first\" profile for mountain bikes: unpaved tracks and paths are cheap,\n# paved roads are expensive (the busier, the more), motorways / trunk roads / steps are not used.\n---context:global\nassign validForBikes 1\nassign processUnusedTags 0\nassign turnInstructionMode 1\nassign downhillcost 0\nassign downhillcutoff 1.5\nassign uphillcost 0\nassign uphillcutoff 1.5\n\n---context:way\nassign ispaved = surface=paved|asphalt|concrete|paving_stones|sett|cobblestone|metal|wood|stone\nassign isunpaved = surface=unpaved|dirt|ground|gravel|compacted|fine_gravel|earth|grass|sand|mud|pebblestone|rock|grass_paver|clay\nassign istrack = highway=track|path|bridleway\nassign bikeok = bicycle=yes|designated|permissive\nassign nobike = or bicycle=no|private|dismount and access=no|private|agricultural|delivery not bikeok\nassign badoneway = if reversedirection=yes then oneway=yes|true|1 else oneway=-1\nassign onewaypenalty = if and badoneway not oneway:bicycle=no then 10000 else 0\nassign basecost =\n  switch nobike 10000\n  switch highway=motorway|motorway_link|trunk|trunk_link 10000\n  switch highway=steps|construction|proposed|platform 10000\n  switch isunpaved 1.0\n  switch istrack ( switch ispaved 2.2 1.1 )\n  switch highway=cycleway ( switch ispaved 1.9 1.1 )\n  switch highway=footway|pedestrian|living_street ( switch ispaved 3.0 1.3 )\n  switch highway=residential|service|unclassified|road 3.5\n  switch highway=tertiary|tertiary_link 6\n  switch highway=secondary|secondary_link 9\n  switch highway=primary|primary_link 14\n  10000\nassign costfactor = add basecost onewaypenalty\nassign turncost = 0\nassign initialcost = 0\n\n---context:node\nassign initialcost = 0\n";
  var DIRT_LEVELS = { mtb: [10, 16, 25, 40, 4, 6], gravel: [6, 10, 15, 25, 3, 4] };
  function dirtProfileText(kind) {
    var v = DIRT_LEVELS[kind] || DIRT_LEVELS.mtb;
    return DIRT_BRF.replace('switch istrack ( switch ispaved 2.2 1.1 )', 'switch istrack ( switch ispaved ' + v[4] + ' 1.1 )')
      .replace('switch highway=footway|pedestrian|living_street ( switch ispaved 3.0 1.3 )', 'switch highway=footway|pedestrian|living_street ( switch ispaved ' + v[5] + ' 1.3 )')
      .replace('switch highway=residential|service|unclassified|road 3.5', 'switch highway=residential|service|unclassified|road ' + v[0])
      .replace('switch highway=tertiary|tertiary_link 6', 'switch highway=tertiary|tertiary_link ' + v[1])
      .replace('switch highway=secondary|secondary_link 9', 'switch highway=secondary|secondary_link ' + v[2])
      .replace('switch highway=primary|primary_link 14', 'switch highway=primary|primary_link ' + v[3]);
  }
  var profileJobs = {};
  function profileFor(kind, fresh) {
    if (kind === 'road' || kind === 'fastbike') return Promise.resolve('fastbike');
    if (kind !== 'mtb' && kind !== 'gravel') return Promise.resolve(kind); // a BRouter profile name
    var key = 'tcn_brf_' + kind + '_v1', saved = null;
    try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
    if (!fresh && saved && saved.id && Date.now() - saved.at < 6 * 3600 * 1000) return Promise.resolve(saved.id);
    if (!fresh && profileJobs[kind]) return profileJobs[kind];
    profileJobs[kind] = fetch(BROUTER + '/profile', { method: 'POST', body: dirtProfileText(kind) }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.profileid || j.error) throw new Error((j && j.error) || 'PROFILE');
      try { localStorage.setItem(key, JSON.stringify({ id: j.profileid, at: Date.now() })); } catch (e) {}
      return j.profileid;
    }).catch(function () { delete profileJobs[kind]; return kind === 'gravel' ? 'trekking' : 'mtb'; }); // the standard profiles if the upload fails
    return profileJobs[kind];
  }
  // how much of the route is on dirt (unpaved surface, tracks, paths)
  function dirtShare(props) {
    try {
      var m = props.messages, h = m[0], iD = h.indexOf('Distance'), iT = h.indexOf('WayTags'), tot = 0, dirt = 0;
      m.slice(1).forEach(function (r) { var d = +r[iD] || 0, w = String(r[iT] || ''); tot += d; if (/surface=(unpaved|dirt|ground|gravel|compacted|fine_gravel|sand|earth|grass|mud|pebblestone|rock|clay)|highway=(track|path|bridleway)|tracktype=/.test(w) && !/surface=(asphalt|paved|concrete|paving_stones|sett)/.test(w)) dirt += d; });
      return tot ? Math.round(100 * dirt / tot) : null;
    } catch (e) { return null; }
  }
  function brouter(wps, profile) {
    var ll = wps.map(function (w) { return (+w.lon).toFixed(5) + ',' + (+w.lat).toFixed(5); }).join('|');
    return fetch(BROUTER + '?lonlats=' + ll + '&profile=' + profile + '&alternativeidx=0&format=geojson').then(function (r) { return r.text(); }).then(function (txt) {
      var j; try { j = JSON.parse(txt); } catch (e) { throw new Error(txt.slice(0, 160)); }
      var f = j.features && j.features[0]; if (!f) throw new Error('NO_ROUTE');
      return { coords: f.geometry.coordinates, km: (+f.properties['track-length'] || 0) / 1000, ascend: +f.properties['filtered ascend'] || 0, dirt: dirtShare(f.properties) };
    });
  }
  // kind: mtb / gravel / road (or a BRouter profile name). A waypoint the router cannot reach (e.g. in a field)
  // is dropped and the route is tried again; an expired custom profile is uploaded again.
  function routeWithRetry(wps, kind, again) {
    return profileFor(kind, again === 'profile').then(function (profile) {
      return brouter(wps, profile).catch(function (err) {
        var msg = String(err && err.message);
        if (/profile/i.test(msg) && again !== 'profile' && /^custom_/.test(profile)) return routeWithRetry(wps, kind, 'profile');
        var m = /not mapped/i.test(msg);
        if (wps.length > 2) {
          var idx = m && /from-position/i.test(msg) ? 1 : wps.length - 2; // drop the doubtful point
          var next = wps.slice(); next.splice(Math.max(1, Math.min(idx, next.length - 2)), 1);
          if (next.length >= 2) return routeWithRetry(next, kind, again);
        }
        if (profile !== 'trekking') return brouter(wps, 'trekking');
        throw err;
      });
    });
  }
  function sample(coords, n) { var out = [], step = (coords.length - 1) / (n + 1); for (var i = 1; i <= n; i++) out.push(coords[Math.round(i * step)]); return out; }
  function gpxOf(route, title) {
    var x = function (v) { return String(v || '').replace(/[<&>"]/g, function (c) { return { '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="TripCraft" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>' + x(title) + '</name></metadata>' +
      route.waypoints.map(function (w) { return '<wpt lat="' + w.lat + '" lon="' + w.lon + '"><name>' + x(w.name) + '</name></wpt>'; }).join('') +
      '<trk><name>' + x(title) + '</name><trkseg>' + route.coords.map(function (c) { return '<trkpt lat="' + c[1] + '" lon="' + c[0] + '">' + (c[2] != null ? '<ele>' + c[2] + '</ele>' : '') + '</trkpt>'; }).join('') + '</trkseg></trk></gpx>';
  }
  var rideCache = {};
  function rideFor(d, i) {
    var day = d.days[i], b = bikeOfDraft(d), key = (d.tripId || 'x') + '|' + i + '|' + day.date + '|' + day.title;
    if (rideCache[key]) return rideCache[key];
    var saved = day.bikeRoute && day.bikeRoute.v === 1 && day.bikeRoute.waypoints && day.bikeRoute.waypoints.length > 1 ? Promise.resolve(day.bikeRoute) : null;
    var p = (saved || aiWaypoints(d, day, b).catch(function () { return waypointsFromStops(day); }).then(function (r) { return { v: 1, loop: !!r.loop, title: r.title || day.title, waypoints: tidy(r.waypoints) }; }))
      .then(function (r) {
        if (!r.waypoints || r.waypoints.length < 2) return { none: true };
        return routeWithRetry(r.waypoints, brProfile(b)).then(function (rt) {
          if (!saved) { day.bikeRoute = { v: 1, loop: r.loop, title: r.title, waypoints: r.waypoints, km: +rt.km.toFixed(1), ascend: Math.round(rt.ascend) }; try { if (me() && typeof window.tcSaveCurrentTrip === 'function' && d.tripId) window.tcSaveCurrentTrip(false); } catch (e) {} }
          return { title: r.title, loop: r.loop, waypoints: r.waypoints, coords: rt.coords, km: rt.km, ascend: rt.ascend, dirt: rt.dirt };
        });
      });
    p.catch(function () { delete rideCache[key]; });
    rideCache[key] = p; return p;
  }
  function rideButtons(box, route, day) {
    var start = route.waypoints[0], end = route.loop ? route.waypoints[0] : route.waypoints[route.waypoints.length - 1];
    var mids = route.waypoints.slice(1, route.loop ? -1 : -1);
    var gmaps = gmapsLink(end, mids.length > 8 ? mids.filter(function (w, i) { return i % Math.ceil(mids.length / 8) === 0; }) : mids, start);
    var waze = 'https://waze.com/ul?ll=' + start.lat + ',' + start.lon + '&navigate=yes';
    box.innerHTML = '<div class="tcn-ride-head">🚴 <b>' + esc(route.title || day.title) + '</b><span>' + route.km.toFixed(1) + t(' ק"מ', ' km') + ' · ' + t('טיפוס ', 'climb ') + Math.round(route.ascend) + t(' מ\'', ' m') + (route.dirt != null ? ' · 🟫 ' + route.dirt + t('% עפר', '% dirt') : '') + ' · ' + (route.loop ? t('מעגלי', 'loop') : t('בכיוון אחד', 'one way')) + '</span></div>' +
      '<div class="tcn-ride-map"></div>' +
      '<div class="tcn-ride-btns">' +
      '<button type="button" class="tcn-ride-btn tcn-ride-osmand tcn-rp-main">🧭 ' + t('נווט ב-OsmAnd', 'Navigate in OsmAnd') + '<small>' + t('המסלול המדויק · שטח', 'exact route · off-road') + '</small></button>' +
      '<a class="tcn-ride-btn" target="_blank" rel="noopener" href="' + gmaps + '">🚴 Google Maps<small>' + t('בלי הורדות', 'no download') + '</small></a>' +
      '<a class="tcn-ride-btn" target="_blank" rel="noopener" href="' + waze + '">🚗 ' + t('נסיעה להתחלה', 'Drive to start') + '<small>Waze</small></a></div>' +
      '<p class="tcn-ride-tip">' + (IOS ? t('ניווט שטח באייפון: בחלון שנפתח – "שמירה בקבצים"; ב-OsmAnd: תפריט ← המקומות שלי ← מסלולים ← ייבוא; לוחצים על המסלול ← "נווט".', 'Off-road on iPhone: Save to Files; in OsmAnd: Menu → My Places → Tracks → Import; tap the track → Navigate.') : t('ניווט שטח: בחלון שנפתח בוחרים OsmAnd, ובאפליקציה לוחצים "נווט".', 'Off-road: choose OsmAnd in the share sheet, then tap "Navigate".')) + ' ' + t('הניווט מתחיל מהמקום שבו אתם עומדים ומתקן לבד אם סוטים. עובד גם בלי קליטה.', 'It starts where you stand and re-routes if you go off track – works offline too.') +
      ' <a href="#" class="tcn-ride-gpx">' + t('הורדת GPX', 'Download GPX') + '</a></p>';
    var name = String(route.title || day.title || 'ride').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 60).trim() + '.gpx';
    var gpx = gpxOf(route, route.title || day.title);
    var download = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([gpx], { type: 'application/gpx+xml' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
    box.querySelector('.tcn-ride-osmand').addEventListener('click', function () {
      var file = null; try { file = new File([gpx], name, { type: 'application/gpx+xml' }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: name }).catch(function () {});
      else download();
    });
    box.querySelector('.tcn-ride-gpx').addEventListener('click', function (e) { e.preventDefault(); download(); });
    var mapEl = box.querySelector('.tcn-ride-map'); if (mapEl) drawMap(mapEl, route.coords, route.waypoints).catch(function () { mapEl.remove(); });
  }
  function rideError(box, d, i) {
    box.innerHTML = '<div class="tcn-ride-head">🚴 ' + t('לא הצלחנו לחשב את מסלול הרכיבה כרגע.', 'Could not prepare the ride right now.') + '</div><div class="tcn-ride-btns"><button type="button" class="tcn-ride-btn tcn-ride-go">🔄 ' + t('נסו שוב', 'Try again') + '</button></div>';
    box.querySelector('.tcn-ride-go').addEventListener('click', function () { prepareRide(box, d, i); });
  }
  function prepareRide(box, d, i) {
    box.innerHTML = '<div class="tcn-ride-head">🧭 ' + t('מכין את מסלול הרכיבה על מפת השבילים… (עד חצי דקה, רק בפעם הראשונה)', 'Preparing the ride on the trail map… (up to 30 seconds, first time only)') + '</div>';
    rideFor(d, i).then(function (r) {
      if (r.none) { box.innerHTML = '<div class="tcn-ride-head">' + t('אין רכיבה ביום הזה.', 'No ride on this day.') + '</div>'; return; }
      rideButtons(box, r, d.days[i]);
    }).catch(function (e) { console.warn('ride', e); rideError(box, d, i); });
  }
  function rideBox(host, d, i) {
    var box = document.createElement('div'); box.className = 'tcn-ride'; host.appendChild(box);
    var day = d.days[i];
    if ((day.bikeRoute && day.bikeRoute.v === 1) || bikeOfDraft(d)) { prepareRide(box, d, i); return; } // a bike trip shows the ride at once
    box.innerHTML = '<div class="tcn-ride-btns"><button type="button" class="tcn-ride-btn tcn-ride-go">🧭 ' + t('ניווט לרכיבה', 'Ride navigation') + '<small>' + t('Waze · Google Maps · OsmAnd', 'Waze · Google Maps · OsmAnd') + '</small></button></div>';
    box.querySelector('.tcn-ride-go').addEventListener('click', function () { prepareRide(box, d, i); });
  }
  function bikeTripView() {
    var d = draft(), on = !!(d && bikeOfDraft(d)), res = $('plannerResult');
    document.body.classList.toggle('tcn-bike-trip', on);
    if (!res) return;
    var keep = $('tcnBikeKeep'), back2 = $('tcnBikeBack2');
    if (!on) { if (keep) keep.remove(); if (back2) back2.remove(); return; }
    var pp = d.plannerProfile || {}, b = bikeOfDraft(d), notes = String(pp.aiNotes || pp.free || '').trim();
    var html = '<a class="tcn-bike-back" href="#account">' + t('→ חזרה לחשבון שלי', '← Back to my account') + '</a>' +
      '<div class="tcn-bike-chips">🚴 ' + esc([bikeLabel('type', b.type), bikeLabel('power', b.power), t('רמה ', 'level ') + bikeLabel('level', b.level).split(' –')[0]].join(' · ')) + '</div>' +
      (notes ? '<div class="tcn-bike-notes"><b>📝 ' + t('ההערות שלכם', 'Your notes') + '</b><p>' + esc(notes) + '</p></div>' : '');
    if (!keep) { keep = document.createElement('div'); keep.id = 'tcnBikeKeep'; keep.className = 'tcn-bike-keep'; var head = res.querySelector('.planner-result-head'); (head || res.firstChild) ? res.insertBefore(keep, head ? head.nextSibling : res.firstChild) : res.appendChild(keep); }
    keep.innerHTML = html;
    if (!back2) { back2 = document.createElement('a'); back2.id = 'tcnBikeBack2'; back2.className = 'tcn-bike-back tcn-bike-keep'; back2.href = '#account'; back2.textContent = t('→ חזרה לחשבון שלי', '← Back to my account'); res.appendChild(back2); }
    // the plan of each day: the stops with what to do there (the ride details)
    [].forEach.call(document.querySelectorAll('#plannerDraftDays .day-row'), function (row, i) {
      var day = d.days[i], main = row.querySelector('.day-main'); if (!day || !main || main.querySelector('.tcn-bike-plan')) return;
      var ul = document.createElement('ul'); ul.className = 'tcn-bike-plan';
      ul.innerHTML = (day.stops || []).map(function (s) { return '<li><b>' + esc(s.time ? s.time + ' · ' : '') + esc(s.place || s.name || '') + '</b>' + (s.what && s.what !== s.place ? '<span>' + esc(s.what) + '</span>' : '') + '</li>'; }).join('');
      var ride = main.querySelector('.tcn-ride'); ride ? main.insertBefore(ul, ride) : main.appendChild(ul);
    });
  }
  function applyRides() {
    try { bikeTripView(); } catch (e) { console.warn('bike view', e); }
    var d = draft(); if (!d || !d.days || !bikeOfDraft(d)) return;
    [].forEach.call(document.querySelectorAll('#plannerDraftDays .day-row'), function (row, i) {
      var host = row.querySelector('.day-main'); if (!host || !d.days[i] || host.querySelector('.tcn-ride')) return;
      rideBox(host, d, i);
    });
  }
  window.tcnRideFor = rideFor;


  /* ---------- 16. Ride planner #ride (V217) ----------
   * "From (my location) -> to, out via ..., back via ... -> home": the places are found on the map (OpenStreetMap
   * search), BRouter draws the real path on trails, the map shows it, and one tap opens navigation. */
  function toast(m, k) { try { window.tcToast && window.tcToast(m, k); } catch (e) {} }
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var RIDE_KEY = 'tcn_ride_last2', RIDE_SAVED = 'tcn_ride_saved2', GEO_KEY = 'tcn_geo_cache2';
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var geoCache = ls(GEO_KEY) || {};
  var lastGeo = 0;
  function findPlace(q, near) {
    q = String(q || '').trim(); if (!q) return Promise.resolve(null);
    var key = q + (near ? '|' + near.lat.toFixed(1) + ',' + near.lon.toFixed(1) : '');
    if (geoCache[key]) return Promise.resolve(geoCache[key]);
    var wait = Math.max(0, lastGeo + 1100 - Date.now()); lastGeo = Date.now() + wait; // OpenStreetMap search: one request a second
    var vb = near ? '&viewbox=' + (near.lon - 0.6) + ',' + (near.lat + 0.6) + ',' + (near.lon + 0.6) + ',' + (near.lat - 0.6) : '';
    var url = function (cc) { return 'https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=' + (HE ? 'he' : 'en') + vb + (cc ? '&countrycodes=' + cc : '') + '&q=' + encodeURIComponent(q); };
    // in Hebrew, places in Israel first ("קדימה" is the town in the Sharon, not a village abroad); anywhere else if nothing is found
    var cc = HE || (near && near.lat > 29 && near.lat < 33.5 && near.lon > 34 && near.lon < 36) ? 'il' : '';
    return new Promise(function (r) { setTimeout(r, wait); }).then(function () { return fetch(url(cc)); }).then(function (r) { return r.json(); }).then(function (a) {
      if ((a && a[0]) || !cc) return a;
      return new Promise(function (r) { setTimeout(r, 1100); }).then(function () { lastGeo = Date.now(); return fetch(url('')); }).then(function (r) { return r.json(); });
    }).then(function (a) {
      if ((!a || !a[0]) && /\d/.test(q) && !findPlace.noNum) {
        var q2 = q.replace(/\b\d+[א-תa-z]?\b/gi, ' ').replace(/\s+,/g, ',').replace(/\s{2,}/g, ' ').trim();
        if (q2 && q2 !== q) { findPlace.noNum = true; return findPlace(q2, near).then(function (h) { findPlace.noNum = false; return h ? Object.assign({}, h, { q: q, approx: true }) : null; }); }
      }
      if (!a || !a[0]) return null;
      var hit = { q: q, name: String(a[0].display_name || q).split(',').slice(0, 3).join(','), lat: +a[0].lat, lon: +a[0].lon };
      geoCache[key] = hit; ls(GEO_KEY, geoCache); return hit;
    }).catch(function () { return null; });
  }
  function myLocation() {
    return new Promise(function (res, rej) {
      if (!navigator.geolocation) return rej(new Error('NO_GEO'));
      navigator.geolocation.getCurrentPosition(function (p) { res({ q: '', name: t('המיקום שלי', 'My location'), lat: p.coords.latitude, lon: p.coords.longitude, here: true }); }, function (e) { rej(e); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
    });
  }
  var leafletP = null;
  function leaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletP) return leafletP;
    leafletP = new Promise(function (res, rej) {
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
      var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; sc.onload = function () { res(window.L); }; sc.onerror = rej; document.head.appendChild(sc);
    });
    return leafletP;
  }
  // the map lives in its own page on this site (ride-map.html), so the site's styles can never shift the route,
  // and the map tiles always get a proper address (an inline frame without one is refused by the map server on iPhone)
  function drawMap(el, coords, pts) {
    var step = Math.max(1, Math.ceil(coords.length / 1500)), line = [];
    for (var i = 0; i < coords.length; i += step) line.push([+coords[i][1].toFixed(5), +coords[i][0].toFixed(5)]);
    var last = coords[coords.length - 1]; if (last) line.push([+last[1].toFixed(5), +last[0].toFixed(5)]);
    var marks = (pts || []).map(function (p) { return [+(+p.lat).toFixed(5), +(+p.lon).toFixed(5), String(p.here ? t('המיקום שלי', 'My location') : (p.q || p.name || '')).split(',')[0]]; });
    var data = { line: line, marks: marks };
    el.innerHTML = '';
    var fr = document.createElement('iframe'); fr.className = 'tcn-map-frame'; fr.title = t('מפת המסלול', 'Route map');
    var send = function () { try { fr.contentWindow.postMessage({ tcRideMap: data }, location.origin); } catch (e) {} };
    var onMsg = function (e) { if (e.source === fr.contentWindow && e.data && e.data.tcRideMapReady) send(); };
    window.addEventListener('message', onMsg);
    fr.addEventListener('load', function () { setTimeout(send, 50); });
    fr.src = 'ride-map.html?v=1';
    el.appendChild(fr);
    return Promise.resolve(fr);
  }
  // the navigation links for one leg (start -> via -> finish); OsmAnd opens the app with the route when the link is supported
  function osmandLink(start, finish, via, profile) {
    var f = function (p) { return p.lat.toFixed(5) + ',' + p.lon.toFixed(5); };
    return 'https://osmand.net/map/?' + (start && !start.here ? 'start=' + f(start) + '&' : '') + 'finish=' + f(finish) + (via && via.length ? '&via=' + via.map(f).join(';') : '') + '&type=osmand&profile=' + (profile || 'bicycle') + '#13/' + f(finish).replace(',', '/');
  }
  // origin = the chosen start (empty = where I am now); waypoints = the places the rider chose (max 8)
  function gmapsLink(finish, via, origin) {
    var f = function (p) { return (+p.lat).toFixed(5) + ',' + (+p.lon).toFixed(5); };
    via = (via || []).slice(0, 8);
    return 'https://www.google.com/maps/dir/?api=1&travelmode=bicycling' + (origin && !origin.here ? '&origin=' + f(origin) : '&dir_action=navigate') + '&destination=' + f(finish) + (via.length ? '&waypoints=' + encodeURIComponent(via.map(f).join('|')) : '');
  }
  function shareGpx(route, title) {
    var name = String(title || 'ride').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 60).trim() + '.gpx', gpx = gpxOf(route, title), file = null;
    try { file = new File([gpx], name, { type: 'application/gpx+xml' }); } catch (e) {}
    var dl = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([gpx], { type: 'application/gpx+xml' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: name }).catch(function () {}); else dl();
  }
  /* the place fields: suggestions while typing (Photon – OpenStreetMap search made for typing), and a place must be picked */
  var biasPos = null; // my position, for suggestions near me
  function pickVal(p) { return p && isFinite(p.lat) ? p : null; }
  function rideRow(cls, val, ph) {
    var v = val && typeof val === 'object' ? val : { q: val || '' };
    return '<div class="tcn-rp-row"><div class="tcn-ac"><input class="tcn-rp-in ' + cls + (pickVal(v) ? ' tcn-picked' : '') + '" value="' + esc(v.q || '') + '" placeholder="' + esc(ph) + '" autocomplete="off"' + (pickVal(v) ? ' data-lat="' + v.lat + '" data-lon="' + v.lon + '" data-name="' + esc(v.name || v.q) + '"' : '') + '></div><button type="button" class="tcn-rp-x" aria-label="' + t('הסרה', 'Remove') + '">✕</button></div>';
  }
  function fieldVal(inp) { var q = inp.value.trim(); if (!q) return null; return inp.dataset.lat ? { q: q, lat: +inp.dataset.lat, lon: +inp.dataset.lon, name: inp.dataset.name || q } : { q: q }; }
  var acTimer = 0, acSeq = 0;
  function suggest(inp) {
    var q = inp.value.trim(), box = inp.parentNode.querySelector('.tcn-ac-list');
    if (!box) { box = document.createElement('div'); box.className = 'tcn-ac-list'; box.setAttribute('role', 'listbox'); inp.parentNode.appendChild(box); }
    if (q.length < 2) { box.hidden = true; return; }
    var seq = ++acSeq, bias = biasPos || { lat: 32.1, lon: 34.85 };
    var url = function (lang) { return 'https://photon.komoot.io/api/?limit=7&lat=' + bias.lat.toFixed(3) + '&lon=' + bias.lon.toFixed(3) + (lang ? '&lang=' + lang : '') + '&q=' + encodeURIComponent(q); };
    fetch(url(HE ? 'default' : 'en')).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return fetch(url('')).then(function (r) { return r.json(); }); }).then(function (j) {
      if (seq !== acSeq) return;
      var seen = {}, items = ((j && j.features) || []).map(function (f) {
        var p = f.properties || {}, c = f.geometry && f.geometry.coordinates; if (!c) return null;
        var main = p.name || [p.street, p.housenumber].filter(Boolean).join(' ');
        var sub = [p.name && p.street ? [p.street, p.housenumber].filter(Boolean).join(' ') : '', p.city || p.district || p.county || '', p.countrycode && p.countrycode !== 'IL' ? p.country : ''].filter(Boolean).join(', ');
        var key = main + '|' + sub; if (!main || seen[key]) return null; seen[key] = 1;
        return { q: main + (sub ? ', ' + sub.split(',')[0] : ''), name: main + (sub ? ', ' + sub : ''), lat: c[1], lon: c[0], main: main, sub: sub, il: p.countrycode === 'IL' };
      }).filter(Boolean);
      if (HE) items.sort(function (a, b) { return (b.il ? 1 : 0) - (a.il ? 1 : 0); });
      box.innerHTML = items.length ? items.map(function (it, i) { return '<button type="button" role="option" class="tcn-ac-item" data-i="' + i + '"><b>' + esc(it.main) + '</b>' + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</button>'; }).join('')
        : '<div class="tcn-ac-empty">' + t('לא נמצא. נסו שם קצר יותר – למשל "שפיים" או שם הרחוב בלי מספר.', 'Nothing found. Try a shorter name.') + '</div>';
      box.hidden = false; box._items = items;
    }).catch(function () { if (seq === acSeq) { box.innerHTML = '<div class="tcn-ac-empty">' + t('אין חיבור לחיפוש כרגע.', 'Search is not available right now.') + '</div>'; box.hidden = false; } });
  }
  function pick(inp, it) {
    inp.value = it.q; inp.dataset.lat = it.lat; inp.dataset.lon = it.lon; inp.dataset.name = it.name;
    inp.classList.add('tcn-picked'); inp.classList.remove('tcn-need-pick');
    var box = inp.parentNode.querySelector('.tcn-ac-list'); if (box) box.hidden = true;
  }
  function setupAutocomplete(sec) {
    sec.addEventListener('input', function (e) {
      var inp = e.target; if (!inp.classList || !inp.classList.contains('tcn-rp-in')) return;
      delete inp.dataset.lat; delete inp.dataset.lon; delete inp.dataset.name; inp.classList.remove('tcn-picked');
      clearTimeout(acTimer); acTimer = setTimeout(function () { suggest(inp); }, 300);
    });
    sec.addEventListener('click', function (e) {
      var it = e.target.closest('.tcn-ac-item'); if (!it) return;
      var box = it.closest('.tcn-ac-list'), inp = box.parentNode.querySelector('input'); pick(inp, box._items[+it.dataset.i]);
    });
    sec.addEventListener('focusout', function (e) { var ac = e.target.closest && e.target.closest('.tcn-ac'); if (!ac) return; setTimeout(function () { if (!ac.contains(document.activeElement)) { var b = ac.querySelector('.tcn-ac-list'); if (b) b.hidden = true; } }, 200); });
    // my position makes the suggestions local (asked once, quietly)
    try { if (navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then(function (st) { if (st.state === 'granted') myLocation().then(function (h) { biasPos = h; }).catch(function () {}); }); } catch (e) {}
  }
  function setupRidePage() {
    var app = $('mainApp'); if (!app || $('ride')) return;
    var last = {}; // a new ride always starts empty (nothing kept from the previous one)
    var vals = function (a) { return a && a.length ? a : ['']; };
    var sec = document.createElement('section'); sec.id = 'ride'; sec.className = 'panel tcn-ride-page';
    sec.innerHTML = '<div class="tcn-rp-card"><h2>🚴 ' + t('תכנון רכיבה', 'Plan a ride') + '</h2><p class="tcn-rp-lead">' + t('מאיפה יוצאים, לאן, ודרך איפה – ומקבלים מסלול שטח מוכן לניווט. מקלידים ובוחרים מקום מהרשימה.', 'Where you start, where to, and which way – and get a ride ready to navigate. Type and pick a place from the list.') + '</p>' +
      '<label>' + t('מאיפה', 'From') + '</label><div id="rideFromBox">' + rideRow('ride-from', last.from || '', '📍 ' + t('המיקום שלי (ברירת מחדל)', 'My location (default)')) + '</div>' +
      '<label>' + t('לאן', 'To') + ' <span class="req-star">*</span></label><div id="rideToBox">' + rideRow('ride-to', last.to || '', t('למשל: יער קדימה', 'e.g. a forest or a beach')) + '</div>' +
      '<label>' + t('הלוך דרך', 'Out via') + ' <small>' + t('(לא חובה)', '(optional)') + '</small></label><div id="rideOut">' + vals(last.out).map(function (v) { return rideRow('ride-out', v, t('למשל: תל מונד', 'e.g. a village')); }).join('') + '</div><button type="button" class="tcn-rp-add" data-for="rideOut">+ ' + t('עוד נקודה', 'Add a point') + '</button>' +
      '<label class="tcn-rp-check"><input type="checkbox" id="rideReturn"' + (last.ret !== false ? ' checked' : '') + '> ' + t('חזרה לנקודת היציאה', 'Return to the start') + '</label>' +
      '<div id="rideBackWrap"><label>' + t('חזרה דרך', 'Back via') + ' <small>' + t('(לא חובה)', '(optional)') + '</small></label><div id="rideBack">' + vals(last.back).map(function (v) { return rideRow('ride-back', v, t('למשל: שפיים', 'e.g. the beach')); }).join('') + '</div><button type="button" class="tcn-rp-add" data-for="rideBack">+ ' + t('עוד נקודה', 'Add a point') + '</button></div>' +
      '<label>' + t('אופניים', 'Bike') + '</label><div class="choice-grid tcn-bike-grid" id="rideType">' + BIKE.type.map(function (o) { return '<label><input type="radio" name="rideType" value="' + o[0] + '"' + (o[0] === (last.type || 'mtb') ? ' checked' : '') + '> <span class="interest-emoji">' + o[1] + '</span>' + t(o[2], o[3]) + '</label>'; }).join('') + '</div>' +
      '<button type="button" class="btn tcn-rp-go" id="rideGo">🗺️ ' + t('הצג מסלול', 'Show route') + '</button></div>' +
      '<div id="rideResult" class="tcn-rp-card" hidden></div>' +
      '<div id="rideSaved" class="tcn-rp-card" hidden></div>';
    var mainEl = app.querySelector('main.wrap') || app; mainEl.appendChild(sec);
    // the "from" and "to" rows have no remove button
    [].forEach.call(sec.querySelectorAll('#rideFromBox .tcn-rp-x, #rideToBox .tcn-rp-x'), function (x) { x.remove(); });
    sec.addEventListener('click', function (e) {
      var add = e.target.closest('.tcn-rp-add'); if (add) { var box = $(add.dataset.for); box.insertAdjacentHTML('beforeend', rideRow(add.dataset.for === 'rideOut' ? 'ride-out' : 'ride-back', '', t('שם מקום או רחוב', 'Place or street'))); box.lastElementChild.querySelector('input').focus(); return; }
      var x = e.target.closest('.tcn-rp-x'); if (x && x.closest('.tcn-rp-row')) { var row = x.closest('.tcn-rp-row'), par = row.parentNode; if (par.children.length > 1) row.remove(); else { var i0 = row.querySelector('input'); i0.value = ''; delete i0.dataset.lat; i0.classList.remove('tcn-picked'); } return; }
      var sv = e.target.closest('#rideSaved [data-ride-open]'); if (sv) { var r0 = $('rideSaved')._list[+sv.dataset.rideOpen]; if (r0) { loadRideForm(r0.form); } return; }
      var del = e.target.closest('#rideSaved [data-ride-del]'); if (del) { var r1 = $('rideSaved')._list[+del.dataset.rideDel]; if (r1 && window.confirm(t('למחוק את המסלול "' + r1.title + '"?', 'Delete "' + r1.title + '"?'))) deleteRide(r1).then(renderSaved); return; }
    });
    setupAutocomplete(sec);
    $('rideReturn').addEventListener('change', function () { $('rideBackWrap').hidden = !this.checked; });
    $('rideBackWrap').hidden = !$('rideReturn').checked;
    $('rideGo').addEventListener('click', planRide);
    renderSaved();
  }
  function rideForm() {
    var vals = function (id) { return [].map.call($(id).querySelectorAll('input'), fieldVal).filter(Boolean); };
    return { from: fieldVal(document.querySelector('#rideFromBox input')), to: fieldVal(document.querySelector('#rideToBox input')), out: vals('rideOut'), back: vals('rideBack'), ret: $('rideReturn').checked, type: ((document.querySelector('#rideType input:checked') || {}).value) || 'mtb' };
  }
  /* saved rides: in the account (Supabase "trips" rows with draft.kind = "ride") + on this device */
  function sbClient() { try { return tcSupabase(); } catch (e) { return null; } }
  function cloudRides() {
    var u = me(), sb = sbClient(); if (!u || !u.id || !sb) return Promise.resolve([]);
    return sb.from('trips').select('id,name,draft,updated_at').eq('user_id', u.id).order('updated_at', { ascending: false }).then(function (r) {
      return ((r && r.data) || []).filter(function (x) { return x.draft && x.draft.kind === 'ride' && x.draft.ride; }).map(function (x) { return Object.assign({ id: x.id, cloud: true }, x.draft.ride); });
    }).catch(function () { return []; });
  }
  function localRides() { return (ls(RIDE_SAVED) || []).filter(function (r) { return r && r.form && typeof r.form.to === 'object'; }); }
  function allRides() {
    return cloudRides().then(function (c) { var ids = {}; c.forEach(function (r) { ids[r.id] = 1; }); return c.concat(localRides().filter(function (r) { return !r.id || !ids[r.id]; })); });
  }
  function saveRide(ride) {
    ride.id = ride.id || ('TC-RIDE-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase());
    ride.savedAt = new Date().toISOString();
    var l = localRides().filter(function (r) { return r.id !== ride.id; }); l.unshift(ride); ls(RIDE_SAVED, l.slice(0, 30));
    var u = me(), sb = sbClient();
    if (!u || !u.id || !sb) return Promise.resolve({ local: true });
    return sb.from('trips').upsert({ id: ride.id, user_id: u.id, name: ride.title, destination: t('מסלול אופניים', 'Bike ride'), start_date: null, end_date: null, draft: { kind: 'ride', ride: ride }, updated_at: ride.savedAt }, { onConflict: 'id' })
      .then(function (r) { if (r && r.error) throw r.error; return { cloud: true }; }).catch(function (e) { console.warn('ride save', e); return { local: true, error: true }; });
  }
  function deleteRide(r) {
    ls(RIDE_SAVED, localRides().filter(function (x) { return x.id !== r.id && !(x.title === r.title && !x.id); }));
    var u = me(), sb = sbClient();
    if (r.cloud && u && sb) return sb.from('trips').delete().eq('id', r.id).eq('user_id', u.id).then(function () {}, function () {});
    return Promise.resolve();
  }
  var BIKE_SVG = '<svg class="tcn-bike-art" viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="28" cy="52" r="20"/><circle cx="92" cy="52" r="20"/><path d="M28 52 L48 24 L78 24 L92 52 M48 24 L62 52 L78 24 M62 52 L28 52"/><path d="M44 16 L56 16 M74 24 L70 12 L82 12"/></g></svg>';
  function bikeTripsAsRides() {
    var list = window.tcAccountBikeTrips || [];
    return list.map(function (p) {
      var dr = p.tripDraft || {}, b = (dr.plannerProfile || {}).bike || {};
      var km = (dr.days || []).reduce(function (n, d) { return n + (d.bikeRoute && d.bikeRoute.km || 0); }, 0);
      return { tripId: p.tripId, title: p.tripName || dr.name || p.tripId, kind: 'trip', days: (dr.days || []).length, start: p.start, end: p.end, km: km || 0, form: { type: b.type } };
    });
  }
  function bikeJobsHtml() {
    return (window.tcAccountBikeJobs || []).map(function (j) {
      return '<div class="tcn-ride-card tcn-ride-pending"><div class="tcn-ride-card-art">' + BIKE_SVG + '</div><div class="tcn-ride-card-info"><b>' + esc(j.name || '') + '</b><small>' + (j.state === 'failed' ? t('הבנייה נכשלה – נסו שוב ב"הטיולים שלי"', 'Build failed') : t('מסלולי הרכיבה נבנים עכשיו…', 'Your rides are being planned…')) + '</small></div></div>';
    }).join('');
  }
  function rideCardsHtml(list) {
    return list.map(function (r, i) {
      if (r.kind === 'trip') {
        var fd = function (v) { try { return typeof displayPlannerDate === 'function' ? displayPlannerDate(v) : v; } catch (e) { return v; } };
        var dates = r.start ? (r.start === r.end || !r.end ? fd(r.start) : fd(r.start) + ' – ' + fd(r.end)) : '';
        return '<div class="tcn-ride-card"><div class="tcn-ride-card-art">' + BIKE_SVG + '</div><div class="tcn-ride-card-info"><b>' + esc(r.title) + '</b><small>' + [r.days ? r.days + (r.days === 1 ? t(' יום רכיבה', ' ride day') : t(' ימי רכיבה', ' ride days')) : '', dates, r.form && r.form.type ? bikeLabel('type', r.form.type) : ''].filter(Boolean).map(esc).join(' · ') + '</small></div>' +
          '<div class="tcn-ride-card-btns"><button type="button" class="tc-btn tc-btn-primary" data-acc-open="' + esc(r.tripId) + '">' + t('פתח', 'Open') + '</button><button type="button" class="tc-btn tc-btn-ghost tc-danger-text" data-acc-del="' + esc(r.tripId) + '" data-name="' + esc(r.title) + '" aria-label="' + t('מחיקה', 'Delete') + '">🗑</button></div></div>';
      }
      return '<div class="tcn-ride-card"><div class="tcn-ride-card-art">' + BIKE_SVG + '</div><div class="tcn-ride-card-info"><b>' + esc(r.title) + '</b><small>' + [r.km ? (+r.km).toFixed(1) + t(' ק"מ', ' km') : '', r.ascend ? t('טיפוס ', 'climb ') + Math.round(r.ascend) + t(' מ\'', ' m') : '', r.form && r.form.type ? bikeLabel('type', r.form.type) : '', r.cloud ? '☁️ ' + t('בחשבון', 'in account') : '📱 ' + t('במכשיר הזה', 'on this device')].filter(Boolean).map(esc).join(' · ') + '</small></div>' +
        '<div class="tcn-ride-card-btns"><button type="button" class="tc-btn tc-btn-primary" data-ride-open="' + i + '">' + t('פתח', 'Open') + '</button><button type="button" class="tc-btn tc-btn-ghost tc-danger-text" data-ride-del="' + i + '" aria-label="' + t('מחיקה', 'Delete') + '">🗑</button></div></div>';
    }).join('');
  }
  function renderSaved() {
    var box = $('rideSaved'); if (!box) return;
    allRides().then(function (l) {
      box.hidden = !l.length; box._list = l;
      box.innerHTML = '<h3>⭐ ' + t('מסלולי האופניים שלי', 'My bike rides') + '</h3>' + rideCardsHtml(l);
    });
  }
  // entering the ride page = a new ride from zero; only "open" of a saved ride fills the form
  var rideOpening = false;
  function resetRideForm() {
    if (!$('rideFromBox')) return;
    $('rideFromBox').innerHTML = rideRow('ride-from', '', '📍 ' + t('המיקום שלי (ברירת מחדל)', 'My location (default)'));
    $('rideToBox').innerHTML = rideRow('ride-to', '', t('למשל: יער קדימה', 'e.g. a forest or a beach'));
    [].forEach.call(document.querySelectorAll('#rideFromBox .tcn-rp-x, #rideToBox .tcn-rp-x'), function (x) { x.remove(); });
    $('rideOut').innerHTML = rideRow('ride-out', '', t('למשל: תל מונד', 'e.g. a village'));
    $('rideBack').innerHTML = rideRow('ride-back', '', t('למשל: שפיים', 'e.g. the beach'));
    $('rideReturn').checked = true; $('rideBackWrap').hidden = false;
    var ty = document.querySelector('#rideType input[value="mtb"]'); if (ty) ty.checked = true;
    var res = $('rideResult'); if (res) { res.hidden = true; res.innerHTML = ''; }
  }
  window.addEventListener('hashchange', function () {
    if (location.hash !== '#ride') return;
    if (rideOpening) { rideOpening = false; return; }
    setTimeout(resetRideForm, 0);
  });
  function openRide(r) {
    if (!r) return;
    if (location.hash !== '#ride') { rideOpening = true; location.hash = '#ride'; }
    setTimeout(function () { loadRideForm(r.form); }, 250);
  }
  window.tcnOpenRide = openRide;
  function accountRideTab() {
    var acc = $('account'), body = $('tcAccountBody'); if (!acc || !body) return;
    if (!me()) { ['tcnAccTabs', 'tcnAccRides', 'tcnAccCardTop'].forEach(function (id) { var x = $(id); if (x) x.remove(); }); body.hidden = false; return; }
    var tabs = $('tcnAccTabs');
    if (!tabs) {
      tabs = document.createElement('div'); tabs.id = 'tcnAccTabs'; tabs.className = 'tcn-acc-tabs'; tabs.setAttribute('role', 'tablist');
      tabs.innerHTML = '<button type="button" role="tab" data-acc-tab="trips" aria-selected="true">🧳 ' + t('הטיולים שלי', 'My trips') + '</button><button type="button" role="tab" data-acc-tab="rides" aria-selected="false">🚴 ' + t('מסלולי אופניים', 'Bike rides') + '</button>';
      body.parentNode.insertBefore(tabs, body);
      var panel = document.createElement('div'); panel.id = 'tcnAccRides'; panel.className = 'tcn-acc-rides'; panel.hidden = true; body.parentNode.insertBefore(panel, body.nextSibling);
      tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-acc-tab]'); if (b) showAccTab(b.dataset.accTab); });
      panel.addEventListener('click', function (e) {
        var o = e.target.closest('[data-ride-open]'); if (o) { openRide(panel._list[+o.dataset.rideOpen]); return; }
        var d = e.target.closest('[data-ride-del]'); if (d) { var r = panel._list[+d.dataset.rideDel]; if (r && window.confirm(t('למחוק את המסלול "' + r.title + '"?', 'Delete "' + r.title + '"?'))) deleteRide(r).then(paintAccRides); }
      });
    }
    // my details + sign out stay at the top, above both tabs
    var liftCard = function () { var c = body.querySelector('.account-card'); if (!c) return; var old = $('tcnAccCardTop'); if (old) old.remove(); c.id = 'tcnAccCardTop'; tabs.parentNode.insertBefore(c, tabs); };
    liftCard();
    if (!body._tcnCardObs) { body._tcnCardObs = new MutationObserver(liftCard); body._tcnCardObs.observe(body, { childList: true }); }
    if (ss('tcn_acc_tab') === 'rides') showAccTab('rides');
  }
  window.tcnAfterAccountPaint = function () { var pn = $('tcnAccRides'); if (pn && !pn.hidden) paintAccRides(); };
  window.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#plannerBuild, #tcnBuildTop') && bikeOn()) ss('tcn_acc_tab', 'rides'); }, true);
  function showAccTab(which) {
    ss('tcn_acc_tab', which === 'rides' ? 'rides' : null);
    [].forEach.call(document.querySelectorAll('#tcnAccTabs [data-acc-tab]'), function (b) { b.setAttribute('aria-selected', String(b.dataset.accTab === which)); });
    var body = $('tcAccountBody'), panel = $('tcnAccRides'); if (!body || !panel) return;
    body.hidden = which === 'rides'; panel.hidden = which !== 'rides';
    if (which === 'rides') paintAccRides();
  }
  function paintAccRides() {
    var panel = $('tcnAccRides'); if (!panel) return;
    panel.innerHTML = '<p class="tcn-rp-hint">' + t('טוען…', 'Loading…') + '</p>';
    allRides().then(function (l) {
      l = bikeTripsAsRides().concat(l);
      panel._list = l;
      var jobs = bikeJobsHtml();
      panel.innerHTML = jobs + (l.length ? rideCardsHtml(l) : (jobs ? '' : '<div class="tc-empty">' + t('עוד אין מסלולי אופניים שמורים.', 'No saved bike rides yet.') + '</div>')) +
        '<a class="btn tcn-rp-save tcn-acc-newride" href="#ride">🚴 ' + t('תכנון רכיבה חדשה', 'Plan a new ride') + '</a>';
    });
  }

  function loadRideForm(f) {
    if (!$('rideFromBox')) return;
    $('rideFromBox').innerHTML = rideRow('ride-from', f.from || '', '📍 ' + t('המיקום שלי (ברירת מחדל)', 'My location (default)'));
    $('rideToBox').innerHTML = rideRow('ride-to', f.to || '', '');
    [].forEach.call(document.querySelectorAll('#rideFromBox .tcn-rp-x, #rideToBox .tcn-rp-x'), function (x) { x.remove(); });
    $('rideReturn').checked = f.ret; $('rideBackWrap').hidden = !f.ret;
    $('rideOut').innerHTML = (f.out.length ? f.out : ['']).map(function (v) { return rideRow('ride-out', v, ''); }).join('');
    $('rideBack').innerHTML = (f.back.length ? f.back : ['']).map(function (v) { return rideRow('ride-back', v, ''); }).join('');
    var ty = document.querySelector('#rideType input[value="' + f.type + '"]'); if (ty) ty.checked = true;
    planRide();
  }
  function planRide() {
    var f = rideForm(), res = $('rideResult');
    if (!f.to) { toast(t('נא לבחור לאן רוכבים.', 'Please choose where to.'), 'error'); document.querySelector('#rideToBox input').focus(); return; }
    // every place must be picked from the list – that is what makes the route reliable
    var unpicked = [].filter.call(document.querySelectorAll('#ride .tcn-rp-in'), function (i) { return i.value.trim() && !i.dataset.lat && !(i.closest('#rideBackWrap') && !f.ret); });
    [].forEach.call(document.querySelectorAll('#ride .tcn-rp-in'), function (i) { i.classList.toggle('tcn-need-pick', unpicked.indexOf(i) >= 0); });
    if (unpicked.length) { toast(t('בחרו כל מקום מהרשימה שנפתחת כשמקלידים.', 'Pick each place from the list that opens while typing.'), 'error'); unpicked[0].focus(); suggest(unpicked[0]); return; }
    res.hidden = false; res.innerHTML = '<p>🧭 ' + t('מחשב מסלול על השבילים…', 'Finding the route on the trails…') + '</p>';
    res.scrollIntoView({ behavior: 'smooth', block: 'start' });
    (f.from ? Promise.resolve(f.from) : myLocation().then(function (h) { return Object.assign({}, h, { here: true }); })).catch(function () { return null; }).then(function (start) {
      if (!start) { res.innerHTML = '<p>⚠️ ' + t('לא הצלחנו לקבל את המיקום שלך. אשרו גישה למיקום, או בחרו מקום ב"מאיפה".', 'Could not get your location. Allow location access, or choose a place in "From".') + '</p>'; return; }
      var out = f.out, to = f.to, back = f.ret ? f.back : [];
      var pts = [start].concat(out, [to], f.ret ? back.concat([start]) : []);
      var profile = f.type === 'road' ? 'road' : f.type === 'gravel' ? 'gravel' : 'mtb';
      return routeWithRetry(pts, profile).then(function (rt) {
        if (!(rt.km > 0.2)) throw new Error('EMPTY_ROUTE');
        var label = function (p) { return p.here ? t('המיקום שלי', 'My location') : String(p.q || p.name).split(',')[0]; };
        var arrow = t(' ← ', ' → '), title = label(start) + arrow + label(to) + (f.ret ? arrow + t('חזרה', 'back') : '');
        var route = { waypoints: pts, coords: rt.coords, km: rt.km, ascend: rt.ascend, loop: f.ret, title: title };
        res.innerHTML = '<div class="tcn-rp-sum"><b>🚴 ' + esc(title) + '</b><span>' + rt.km.toFixed(1) + t(' ק"מ', ' km') + ' · ' + t('טיפוס ', 'climb ') + Math.round(rt.ascend) + t(' מ\'', ' m') + (rt.dirt != null ? ' · 🟫 ' + rt.dirt + t('% דרך עפר', '% dirt') : '') + '</span>' +
          '<small>' + pts.map(label).map(esc).join(arrow) + '</small></div>' +
          '<div id="rideMap" class="tcn-rp-map"></div>' +
          '<div class="tcn-ride-btns">' +
          '<button type="button" class="tcn-ride-btn tcn-rp-main" id="rideGpx">🧭 ' + t('שלח ל-OsmAnd', 'Send to OsmAnd') + '<small>' + t('המסלול המדויק · שטח', 'exact route · off-road') + '</small></button>' +
          '<a class="tcn-ride-btn" target="_blank" rel="noopener" href="' + gmapsLink(f.ret ? start : to, f.ret ? out.concat([to], back) : out, start) + '">🚴 Google Maps<small>' + t('בלי הורדות', 'no download') + '</small></a></div>' +
          '<ol class="tcn-rp-steps">' + (IOS ? '<li>' + t('בחלון שנפתח: <b>שמירה ב"קבצים"</b>.', 'In the sheet: <b>Save to Files</b>.') + '</li><li>' + t('ב-OsmAnd: <b>תפריט ← המקומות שלי ← מסלולים ← ייבוא</b>, ובוחרים את הקובץ.', 'In OsmAnd: <b>Menu → My Places → Tracks → Import</b>, pick the file.') + '</li>'
            : '<li>' + t('בחלון שנפתח בוחרים <b>OsmAnd</b> (או שומרים את הקובץ ומייבאים ב-OsmAnd: תפריט ← המקומות שלי ← מסלולים ← ייבוא).', 'Choose <b>OsmAnd</b> in the sheet (or save the file and import it in OsmAnd: Menu → My Places → Tracks → Import).') + '</li>') +
          '<li>' + t('לוחצים על המסלול ← <b>נווט</b>. הניווט מתחיל מהמקום שבו אתם עומדים ומתקן לבד אם סוטים. המסלול נשאר ב-OsmAnd לפעם הבאה.', 'Tap the track → <b>Navigate</b>. It starts where you stand and re-routes if you go off track. The track stays in OsmAnd for next time.') + '</li></ol>' +
          '<button type="button" class="btn tcn-rp-save" id="rideSave">💾 ' + t('שמור מסלול', 'Save ride') + '</button><div id="rideSaveMsg" class="tcn-rp-hint"></div>';
        $('rideGpx').addEventListener('click', function () { shareGpx(route, title); });
        $('rideSave').addEventListener('click', function () {
          var btn = this; btn.disabled = true;
          saveRide({ id: btn.dataset.rideId || null, title: title, form: f, km: +rt.km.toFixed(1), ascend: Math.round(rt.ascend) }).then(function (r) {
            btn.disabled = false; btn.textContent = '✓ ' + t('נשמר', 'Saved'); btn.classList.add('tcn-saved');
            $('rideSaveMsg').innerHTML = r.cloud ? t('נשמר בחשבון שלך – ב"החשבון שלי" ← לשונית "🚴 מסלולי אופניים", בכל מכשיר.', 'Saved to your account – My account → "🚴 Bike rides", on every device.')
              : t('נשמר במכשיר הזה. ', 'Saved on this device. ') + '<a href="#login">' + t('התחברו', 'Sign in') + '</a>' + t(' כדי לשמור בחשבון ולראות בכל מכשיר.', ' to keep it in your account on every device.');
            $('rideSaveMsg').insertAdjacentHTML('beforeend', '<button type="button" class="btn tcn-rp-new" id="rideNew">➕ ' + t('תכנון רכיבה חדשה', 'Plan a new ride') + '</button>');
            $('rideNew').addEventListener('click', function () { resetRideForm(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
            renderSaved();
          });
        });
        return drawMap($('rideMap'), rt.coords, pts);
      });
    }).catch(function (e) { console.warn('ride plan', e); res.innerHTML = '<p>⚠️ ' + t('לא הצלחנו לחשב מסלול. נסו נקודות אחרות או סוג אופניים אחר.', 'Could not find a route. Try other points or another bike type.') + '</p>'; });
  }
  window.tcnPlanRide = planRide;

  /* ---------- boot ---------- */
  function wrapRender() {
    var orig = window.renderPlannerDraft; if (typeof orig !== 'function' || orig.__tcn) return;
    var w = function () { var r = orig.apply(this, arguments); try { renderTripExtras(); applyDayPhotos(); applyRides(); } catch (e) { console.warn('TCN extras', e); } return r; };
    w.__tcn = true; window.renderPlannerDraft = w; try { renderPlannerDraft = w; } catch (e) {}
  }
  function rideEntryHome() {
    var home = $('home'); if (!home || $('tcnRideHome')) return;
    var cta = home.querySelector('a[href="#planner"]'); if (!cta) return;
    var a = document.createElement('a'); a.id = 'tcnRideHome'; a.href = '#ride'; a.className = 'tcn-ride-home'; a.textContent = '🚴 ' + t('תכנון רכיבת אופניים', 'Plan a bike ride');
    cta.insertAdjacentElement('afterend', a);
  }
  function tick() { accountRideTab(); rideEntryHome(); setupRidePage(); setupBikeUi(); setupHome(); guestBuildNote(); topBuildButton(); syncGuestNote(); resumeBuildAfterLogin(); fixOtpField(); authButton(); flagsToImages(document.body); }
  function boot() {
    wrapRender(); tick();
    window.addEventListener('hashchange', function () { setTimeout(tick, 120); setTimeout(tick, 900); });
    setInterval(function () { syncGuestNote(); authButton(); }, 1500);
    var ed = $('plannerDayStopsEditor');
    if (ed) new MutationObserver(function () { try { applyModalPhoto(); } catch (e) {} }).observe(ed, { childList: true });
    var dd = $('plannerDraftDays');
    if (dd) new MutationObserver(function () { try { applyDayPhotos(); applyRides(); } catch (e) {} }).observe(dd, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
