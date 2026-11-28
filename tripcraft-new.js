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

  /* ---------- boot ---------- */
  function wrapRender() {
    var orig = window.renderPlannerDraft; if (typeof orig !== 'function' || orig.__tcn) return;
    var w = function () { var r = orig.apply(this, arguments); try { renderTripExtras(); applyDayPhotos(); } catch (e) { console.warn('TCN extras', e); } return r; };
    w.__tcn = true; window.renderPlannerDraft = w; try { renderPlannerDraft = w; } catch (e) {}
  }
  function tick() { setupHome(); guestBuildNote(); topBuildButton(); syncGuestNote(); resumeBuildAfterLogin(); fixOtpField(); authButton(); flagsToImages(document.body); }
  function boot() {
    wrapRender(); tick();
    window.addEventListener('hashchange', function () { setTimeout(tick, 120); setTimeout(tick, 900); });
    setInterval(function () { syncGuestNote(); authButton(); }, 1500);
    var ed = $('plannerDayStopsEditor');
    if (ed) new MutationObserver(function () { try { applyModalPhoto(); } catch (e) {} }).observe(ed, { childList: true });
    var dd = $('plannerDraftDays');
    if (dd) new MutationObserver(function () { try { applyDayPhotos(); } catch (e) {} }).observe(dd, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
