(function () {
  'use strict';

  var DATA = window.GRADE4_DATA;
  var ENGINE = window.HintEngine;
  var SFX = window.SoundFX;
  var CLOUD = window.CloudSync;

  function pushActiveStudentToCloud(immediate) {
    if (!CLOUD || typeof CLOUD.isConfigured !== 'function' || !CLOUD.isConfigured()) return;
    if (!ENGINE || typeof ENGINE.getActiveStudentSnapshot !== 'function') return;
    var snap = ENGINE.getActiveStudentSnapshot();
    if (!snap) return;
    if (immediate && typeof CLOUD.pushStudentRecord === 'function') {
      CLOUD.pushStudentRecord(snap);
    } else if (typeof CLOUD.schedulePush === 'function') {
      CLOUD.schedulePush(snap);
    }
  }

  function syncCloudStudentsForTeacher(forceRender) {
    if (!CLOUD || typeof CLOUD.isConfigured !== 'function' || !CLOUD.isConfigured()) {
      state.cloudSyncStatus = 'unconfigured';
      return;
    }
    if (state.cloudSyncStatus === 'loading') return;
    state.cloudSyncStatus = 'loading';
    state.cloudSyncError = '';
    if (forceRender && state.screen === 'teacher') render();
    CLOUD.fetchAllStudents().then(function (res) {
      if (res && res.ok) {
        if (ENGINE && typeof ENGINE.mergeCloudStudents === 'function' && Array.isArray(res.students)) {
          ENGINE.mergeCloudStudents(res.students);
        }
        state.cloudSyncStatus = 'ok';
        state.cloudLastSyncAt = new Date().toISOString();
        state.cloudSyncError = '';
      } else {
        state.cloudSyncStatus = 'error';
        state.cloudSyncError = (res && res.status === 403)
          ? 'قواعد الأمان في Firebase تمنع القراءة (تأكدي من Rules).'
          : 'تعذّر الاتصال بالسحابة حالياً — يتم عرض البيانات المحفوظة محلياً.';
      }
      if (state.screen === 'teacher') render();
    });
  }

  var activeAudioEl = null;
  var audioPlaybackRate = 1;

  function stopLessonAudio() {
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (e) { /* ignore */ }
      activeAudioEl = null;
    }
  }

  function getLessonAudioSrc(lesson) {
    if (!lesson) return '';
    if (lesson.audioSrc) return lesson.audioSrc;
    if (window.GRADE4_AUDIO && window.GRADE4_AUDIO[lesson.id]) {
      return window.GRADE4_AUDIO[lesson.id];
    }
    return '';
  }

  function formatAudioTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var total = Math.floor(sec);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function syncSfxButtonUI() {
    var btn = document.getElementById('sfx-toggle-btn');
    var onIcon = document.getElementById('sfx-icon-on');
    var offIcon = document.getElementById('sfx-icon-off');
    if (!btn) return;
    var muted = SFX && typeof SFX.isMuted === 'function' ? SFX.isMuted() : false;
    btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    btn.setAttribute('aria-label', muted ? 'تشغيل المؤثرات الصوتية' : 'كتم المؤثرات الصوتية');
    btn.classList.toggle('is-muted', muted);
    if (onIcon) onIcon.classList.toggle('hidden', muted);
    if (offIcon) offIcon.classList.toggle('hidden', !muted);
  }

  function bindLessonAudioPlayer() {
    var card = document.getElementById('lesson-audio-card');
    var audio = document.getElementById('lesson-audio-el');
    var playBtn = document.getElementById('lesson-audio-play-btn');
    var playLabel = document.getElementById('lesson-audio-play-label');
    var playIcon = document.getElementById('lesson-audio-play-icon');
    var speedBtn = document.getElementById('lesson-audio-speed-btn');
    var seekEl = document.getElementById('lesson-audio-seek');
    var timeEl = document.getElementById('lesson-audio-time');
    if (!audio || !playBtn || !card) return;
    if (audio.getAttribute('data-bound') === '1') return;
    audio.setAttribute('data-bound', '1');

    activeAudioEl = audio;
    audio.playbackRate = audioPlaybackRate;

    function updatePlayState(playing) {
      card.classList.toggle('is-playing', playing);
      if (playLabel) playLabel.textContent = playing ? 'إيقاف مؤقت' : 'استمع إلى الشرح';
      if (playIcon) {
        playIcon.innerHTML = playing
          ? '<rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect>'
          : '<polygon points="6 4 20 12 6 20 6 4"></polygon>';
      }
    }

    function updateTime() {
      var cur = audio.currentTime || 0;
      var dur = isFinite(audio.duration) ? audio.duration : 0;
      if (timeEl) timeEl.textContent = formatAudioTime(cur) + ' / ' + formatAudioTime(dur);
      if (seekEl && dur > 0) seekEl.value = String(Math.round((cur / dur) * 100));
    }

    playBtn.addEventListener('click', function () {
      if (audio.paused) {
        var playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () { updatePlayState(false); });
        }
      } else {
        audio.pause();
      }
    });

    if (speedBtn) {
      speedBtn.textContent = audioPlaybackRate === 1 ? '1x عادي' : '0.85x أبطأ';
      speedBtn.addEventListener('click', function () {
        audioPlaybackRate = audioPlaybackRate === 1 ? 0.85 : 1;
        audio.playbackRate = audioPlaybackRate;
        speedBtn.textContent = audioPlaybackRate === 1 ? '1x عادي' : '0.85x أبطأ';
        if (SFX && SFX.playNav) SFX.playNav();
      });
    }

    if (seekEl) {
      seekEl.addEventListener('input', function () {
        if (isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = (Number(seekEl.value) / 100) * audio.duration;
        }
      });
    }

    audio.addEventListener('play', function () { updatePlayState(true); });
    audio.addEventListener('pause', function () { updatePlayState(false); });
    audio.addEventListener('ended', function () {
      updatePlayState(false);
      if (seekEl) seekEl.value = '0';
      if (SFX && SFX.playNav) SFX.playNav();
    });
    audio.addEventListener('loadedmetadata', updateTime);
    audio.addEventListener('timeupdate', updateTime);
  }

  var appEl = document.getElementById('app');
  var modalRootEl = document.getElementById('modal-root');
  var sidebarEl = document.getElementById('sidebar');
  var sidebarTreeEl = document.getElementById('sidebar-tree');
  var sidebarBackdropEl = document.getElementById('sidebar-backdrop');
  var sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
  var sidebarCloseBtn = document.getElementById('sidebar-close-btn');
  var sidebarTeacherFooterEl = document.getElementById('sidebar-teacher-footer');
  var sidebarTeacherBtn = document.getElementById('sidebar-teacher-btn');
  var headerBackBtn = document.getElementById('header-back-btn');
  var headerBrandBtn = document.getElementById('header-brand-btn');
  var headerHomeBtn = document.getElementById('header-home-btn');
  var headerTeacherBtn = document.getElementById('header-teacher-btn');
  var studentGateEl = document.getElementById('student-gate');
  var gateRoleStepEl = document.getElementById('gate-role-step');
  var gateStudentStepEl = document.getElementById('gate-student-step');
  var gateTeacherStepEl = document.getElementById('gate-teacher-step');
  var gateChooseStudentBtn = document.getElementById('gate-choose-student');
  var gateChooseTeacherBtn = document.getElementById('gate-choose-teacher');
  var studentGateFormEl = document.getElementById('student-gate-form');
  var studentNameInputEl = document.getElementById('student-name-input');
  var studentGateErrorEl = document.getElementById('student-gate-error');
  var gateTeacherFormEl = document.getElementById('gate-teacher-form');
  var gateTeacherPwInputEl = document.getElementById('gate-teacher-password-input');
  var gateTogglePassBtn = document.getElementById('gate-toggle-pass-btn');
  var gateEyeShowEl = document.getElementById('gate-eye-show');
  var gateEyeHideEl = document.getElementById('gate-eye-hide');
  var gatePastePassBtn = document.getElementById('gate-paste-pass-btn');
  var gateTeacherErrorEl = document.getElementById('gate-teacher-error');
  var sidebarStudentBarEl = document.getElementById('sidebar-student-bar');

  function getSavedStudentName() {
    if (ENGINE && typeof ENGINE.getStudentName === 'function') {
      return ENGINE.getStudentName() || '';
    }
    return '';
  }

  function setGateStep(step) {
    if (gateRoleStepEl) gateRoleStepEl.classList.toggle('hidden', step !== 'choose');
    if (gateStudentStepEl) gateStudentStepEl.classList.toggle('hidden', step !== 'student');
    if (gateTeacherStepEl) gateTeacherStepEl.classList.toggle('hidden', step !== 'teacher');
    if (studentGateErrorEl) {
      studentGateErrorEl.textContent = '';
      studentGateErrorEl.classList.add('hidden');
    }
    if (gateTeacherErrorEl) {
      gateTeacherErrorEl.textContent = '';
      gateTeacherErrorEl.classList.add('hidden');
    }
    if (step === 'student') {
      setTimeout(function () {
        if (studentNameInputEl) studentNameInputEl.focus();
      }, 30);
    } else if (step === 'teacher') {
      if (gateTeacherPwInputEl) {
        gateTeacherPwInputEl.type = 'password';
      }
      if (gateEyeShowEl) gateEyeShowEl.classList.remove('hidden');
      if (gateEyeHideEl) gateEyeHideEl.classList.add('hidden');
      if (gateTogglePassBtn) gateTogglePassBtn.setAttribute('aria-label', 'إظهار كلمة المرور');
      setTimeout(function () {
        if (gateTeacherPwInputEl) gateTeacherPwInputEl.focus();
      }, 30);
    }
  }

  function openStudentGate(prefill, step) {
    if (!studentGateEl) return;
    var targetStep = step || 'choose';
    if (studentNameInputEl) {
      studentNameInputEl.value = typeof prefill === 'string' ? prefill : '';
    }
    if (gateTeacherPwInputEl && targetStep === 'choose') {
      gateTeacherPwInputEl.value = '';
    }
    setGateStep(targetStep);
    studentGateEl.classList.remove('hidden');
  }

  function closeStudentGate() {
    if (!studentGateEl) return;
    studentGateEl.classList.add('hidden');
  }

  function syncRoleUI() {
    var isTeacherRole = state.userRole === 'teacher';
    if (headerTeacherBtn) {
      headerTeacherBtn.classList.toggle('hidden', !isTeacherRole);
    }
    if (sidebarTeacherFooterEl) {
      sidebarTeacherFooterEl.classList.toggle('hidden', !isTeacherRole);
    }
  }

  function renderStudentBar() {
    if (!sidebarStudentBarEl) return;
    if (state.userRole === 'teacher') {
      sidebarStudentBarEl.classList.remove('hidden');
      sidebarStudentBarEl.innerHTML =
        '<div class="sidebar-student-info">' +
          '<span class="sidebar-student-dot sidebar-teacher-dot" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>' +
          '</span>' +
          '<span class="sidebar-student-name">وضع المعلمة</span>' +
        '</div>' +
        '<button type="button" class="btn-3d-copy change-name-btn" data-switch-role>خروج</button>';
      return;
    }
    var name = getSavedStudentName();
    if (!name || state.userRole !== 'student') {
      sidebarStudentBarEl.innerHTML = '';
      sidebarStudentBarEl.classList.add('hidden');
      return;
    }
    sidebarStudentBarEl.classList.remove('hidden');
    sidebarStudentBarEl.innerHTML =
      '<div class="sidebar-student-info">' +
        '<span class="sidebar-student-dot" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M5 20a7 7 0 0 1 14 0"></path></svg>' +
        '</span>' +
        '<span class="sidebar-student-name">أهلاً يا ' + escapeHtml(name) + '</span>' +
      '</div>' +
      '<div class="sidebar-student-actions">' +
        '<button type="button" class="btn-3d-copy change-name-btn" data-change-student-name>تغيير الاسم</button>' +
        '<button type="button" class="btn-3d-copy change-name-btn" data-switch-role>خروج</button>' +
      '</div>';
  }

  var state = {
    screen: 'home', // 'home' | 'term' | 'unit' | 'lesson' | 'solver' | 'practice' | 'teacher'
    activeTerm: 1,
    activeUnitId: null,
    lessonId: null,
    expandedTerms: { 1: true, 2: false },
    expandedUnits: {},
    sidebarOpen: false,
    solverMode: 'pick',
    activeProblem: null,
    activeSession: null,
    feedback: null,
    customValuesByLesson: {},
    customError: null,
    practice: null,
    teacherFilter: 'all',
    teacherSearchQuery: '',
    selectedStudentKey: null,
    showStudentDetails: false,
    cloudSyncStatus: 'idle', // 'idle' | 'unconfigured' | 'loading' | 'ok' | 'error'
    cloudLastSyncAt: '',
    cloudSyncError: '',
    userRole: null, // null | 'student' | 'teacher'
    teacherUnlocked: false,
    independentFeedback: {},
    modal: null
  };

  var TEACHER_HASH = '6719e9bc-6aee61cb';

  function verifyTeacherCode(rawInput) {
    var digits = toEnglishDigits(String(rawInput || ''))
      .replace(/[\u00A0\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
      .replace(/\s+/g, '');
    var str = 'smm-gate-v1:' + digits;
    var h1 = 0x811c9dc5;
    var h2 = 0x9e3779b9;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + i * 31) & 0xffffffff;
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    var hex1 = ('00000000' + h1.toString(16)).slice(-8);
    var hex2 = ('00000000' + h2.toString(16)).slice(-8);
    return (hex1 + '-' + hex2) === TEACHER_HASH;
  }

  /* -------------------- Utilities -------------------- */

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toEnglishDigits(val) {
    if (val === null || val === undefined) return '';
    var s = String(val);
    if (ENGINE && typeof ENGINE.toWesternDigits === 'function') {
      return ENGINE.toWesternDigits(s);
    }
    return s
      .replace(/[\u0660-\u0669]/g, function (ch) { return String(ch.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (ch) { return String(ch.charCodeAt(0) - 0x06F0); });
  }

  function toArabic(val) {
    return toEnglishDigits(val);
  }

  function formatMathHtml(value) {
    var safe = escapeHtml(toEnglishDigits(value));
    return safe.replace(/(\d{1,4})\/(\d{1,4})/g, function (match, num, den, offset, full) {
      var prev = offset > 0 ? full.charAt(offset - 1) : '';
      var next = offset + match.length < full.length ? full.charAt(offset + match.length) : '';
      if ((prev && /[0-9A-Za-z\/]/.test(prev)) || (next && /[0-9A-Za-z\/]/.test(next))) {
        return match;
      }
      return '<span class="math-frac" dir="ltr"><span class="frac-num">' + num + '</span><span class="frac-den">' + den + '</span></span>';
    });
  }

  function svgBrandEmblem(size, gradId) {
    var sz = size || 40;
    var gid = gradId || 'smmGrad';
    return (
      '<svg viewBox="0 0 80 80" width="' + sz + '" height="' + sz + '" fill="none" aria-hidden="true">' +
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">' +
          '<stop offset="0%" stop-color="#3b0764"></stop>' +
          '<stop offset="55%" stop-color="#9333ea"></stop>' +
          '<stop offset="100%" stop-color="#db2777"></stop>' +
        '</linearGradient></defs>' +
        '<rect x="2" y="2" width="76" height="76" rx="20" fill="url(#' + gid + ')" stroke="#fbbf24" stroke-width="3"></rect>' +
        '<path d="M40 16c-9.4 0-16.5 6.8-16.5 15.6 0 5.5 2.7 10.1 6.8 13 .9.7 1.5 1.8 1.5 3V51h16.4v-3.4c0-1.2.6-2.3 1.5-3 4.1-2.9 6.8-7.5 6.8-13C56.5 22.8 49.4 16 40 16z" fill="#fffbeb" stroke="#fbbf24" stroke-width="2.5" stroke-linejoin="round"></path>' +
        '<path d="M33 56h14M35 61h10" stroke="#fde047" stroke-width="3" stroke-linecap="round"></path>' +
        '<path d="M33 33h14M40 26v14" stroke="#7e22ce" stroke-width="3.2" stroke-linecap="round"></path>' +
        '<path d="M62 15l1.6 3.6 3.6 1.6-3.6 1.6L62 25.4l-1.6-3.6-3.6-1.6 3.6-1.6L62 15z" fill="#fde047"></path>' +
        '<circle cx="18" cy="21" r="2.6" fill="#fde047"></circle>' +
      '</svg>'
    );
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      return d.toLocaleString('ar-EG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return String(iso);
    }
  }

  function codeSpan(code) {
    return '<span class="code-ltr" dir="ltr">' + escapeHtml(code) + '</span>';
  }

  function getUnits() {
    return DATA && Array.isArray(DATA.units) ? DATA.units : [];
  }

  function getLessons() {
    return DATA && Array.isArray(DATA.lessons) ? DATA.lessons : [];
  }

  function getUnitById(id) {
    var units = getUnits();
    for (var i = 0; i < units.length; i++) {
      if (units[i].id === id) return units[i];
    }
    return null;
  }

  function getLessonById(id) {
    var lessons = getLessons();
    for (var i = 0; i < lessons.length; i++) {
      if (lessons[i].id === id) return lessons[i];
    }
    return null;
  }

  function getUnitsByTerm(term) {
    return getUnits().filter(function (u) {
      return Number(u.term) === Number(term);
    });
  }

  function getDifficultyInfo(diff) {
    if (diff === 'easy') return { label: 'سهل', cls: 'badge-emerald' };
    if (diff === 'hard') return { label: 'تحدي', cls: 'badge-pink' };
    return { label: 'متوسط', cls: 'badge-amber' };
  }

  function formatSymbolDisplay(ans) {
    var s = String(ans || '').trim();
    if (s === '>') return '<span class="math-sym">&gt;</span>';
    if (s === '<') return '<span class="math-sym">&lt;</span>';
    if (s === '=') return '<span class="math-sym">=</span>';
    return escapeHtml(ans);
  }

  function getSafeSessionsByLesson(lessonId) {
    try {
      return ENGINE.getSessionsByLesson(lessonId) || [];
    } catch (e) {
      return [];
    }
  }

  function getSafeSummary() {
    try {
      return ENGINE.getTeacherSummary(getLessons());
    } catch (e) {
      return {
        overall: {
          totalSessions: 0,
          completedSessions: 0,
          solvedAloneCount: 0,
          totalHintsUsed: 0,
          totalPracticeRuns: 0,
          masteredCount: 0,
          totalSeededLessons: getLessons().length
        },
        byLesson: []
      };
    }
  }

  function buildSummaryIndex(summary) {
    var map = {};
    var arr = summary && Array.isArray(summary.byLesson) ? summary.byLesson : [];
    for (var i = 0; i < arr.length; i++) {
      map[arr[i].lessonId] = arr[i];
    }
    return map;
  }

  function emptyProg() {
    return {
      completedSessions: 0,
      solvedAloneCount: 0,
      practiceRuns: 0,
      bestPracticePct: 0,
      mastered: false,
      masteryReason: ''
    };
  }

  function getLessonProgressFromIndex(summaryIndex, lessonId) {
    return summaryIndex[lessonId] || emptyProg();
  }

  function getLessonProgressSummary(lessonId) {
    var summary = getSafeSummary();
    var idx = buildSummaryIndex(summary);
    return getLessonProgressFromIndex(idx, lessonId);
  }

  function getSolvedProblemIds(lessonId) {
    var map = {};
    var sessions = getSafeSessionsByLesson(lessonId);
    for (var i = 0; i < sessions.length; i++) {
      var s = sessions[i];
      if (s && s.completed && s.problemId) {
        if (!map[s.problemId] || s.solvedAlone) {
          map[s.problemId] = { solvedAlone: !!s.solvedAlone };
        }
      }
    }
    return map;
  }

  function saveCurrentSession() {
    if (!state.activeSession) return;
    try {
      ENGINE.saveSession(state.activeSession);
      pushActiveStudentToCloud(false);
    } catch (e) {
      // ignore storage quota errors gracefully
    }
  }

  function ensureParentExpandedForLesson(lesson) {
    if (!lesson) return;
    if (lesson.term === 1 || lesson.term === 2) {
      state.expandedTerms[lesson.term] = true;
      state.activeTerm = lesson.term;
    }
    if (lesson.unitId) {
      state.expandedUnits[lesson.unitId] = true;
      state.activeUnitId = lesson.unitId;
    }
  }

  function countTermLessons(term) {
    var units = getUnitsByTerm(term);
    var total = 0;
    for (var i = 0; i < units.length; i++) {
      total += Array.isArray(units[i].lessons) ? units[i].lessons.length : 0;
    }
    return total;
  }

  function countMasteredInUnits(units, summaryIndex) {
    var count = 0;
    for (var i = 0; i < units.length; i++) {
      var ls = Array.isArray(units[i].lessons) ? units[i].lessons : [];
      for (var j = 0; j < ls.length; j++) {
        if (getLessonProgressFromIndex(summaryIndex, ls[j].id).mastered) count++;
      }
    }
    return count;
  }

  /* -------------------- Inline SVG Icons -------------------- */

  function iconArrowBack() {
    return (
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M5 12h14"></path><path d="M13 6l6 6-6 6"></path>' +
      '</svg>'
    );
  }

  function iconHome(size) {
    var s = size || 18;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3 11l9-7 9 7"></path><path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10"></path>' +
      '</svg>'
    );
  }

  function iconBook(size) {
    var s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>' +
      '</svg>'
    );
  }

  function iconGrid(size) {
    var s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect>' +
        '<rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect>' +
      '</svg>'
    );
  }

  function iconTrophyMini(size) {
    var s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>' +
        '<path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>' +
        '<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>' +
        '<path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path>' +
      '</svg>'
    );
  }

  function iconChevronLeft(size) {
    var s = size || 16;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M15 18l-6-6 6-6"></path>' +
      '</svg>'
    );
  }

  function iconCheckCircle(size) {
    var s = size || 16;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10"></circle><path d="M8.5 12.5l2.5 2.5 4.8-5.2"></path>' +
      '</svg>'
    );
  }

  function iconZoomIn(size) {
    var s = size || 15;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path><path d="M11 8v6M8 11h6"></path>' +
      '</svg>'
    );
  }

  function iconImage(size) {
    var s = size || 19;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3" y="4" width="18" height="16" rx="3"></rect><circle cx="8.5" cy="9.5" r="1.5"></circle><path d="M21 15l-5-5L5 20"></path>' +
      '</svg>'
    );
  }

  function iconLightbulb(size) {
    var s = size || 18;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M9 18h6"></path><path d="M10 22h4"></path>' +
        '<path d="M12 2a7 7 0 0 0-4 12.74V16a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-1.26A7 7 0 0 0 12 2z"></path>' +
      '</svg>'
    );
  }

  function getLessonBookPages(lesson) {
    if (!lesson) return [];
    if (Array.isArray(lesson.bookPages) && lesson.bookPages.length > 0) return lesson.bookPages;
    var map = window.GRADE4_BOOK_PAGES;
    if (map && Array.isArray(map[lesson.id]) && map[lesson.id].length > 0) return map[lesson.id];
    return [];
  }

  function svgTrophy(isAlone) {
    if (isAlone) {
      return (
        '<svg viewBox="0 0 96 96" width="84" height="84" fill="none" aria-hidden="true">' +
          '<circle cx="48" cy="48" r="44" fill="#D1FAE5"></circle>' +
          '<path d="M30 26h36v18c0 10-8 18-18 18s-18-8-18-18V26z" fill="#FBBF24" stroke="#78350F" stroke-width="3.5" stroke-linejoin="round"></path>' +
          '<path d="M30 32h-8c0 10 4 16 10 17M66 32h8c0 10-4 16-10 17" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"></path>' +
          '<path d="M48 62v10M35 72h26" stroke="#78350F" stroke-width="4" stroke-linecap="round"></path>' +
          '<path d="M48 34l3 6.2 6.8 1-4.9 4.8 1.2 6.8L48 49.6l-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1L48 34z" fill="#FEF3C7"></path>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 96 96" width="84" height="84" fill="none" aria-hidden="true">' +
        '<circle cx="48" cy="48" r="44" fill="#F3E8FF"></circle>' +
        '<path d="M48 18l8.6 17.5 19.4 2.8-14 13.7 3.3 19.3L48 62.2l-17.3 9.1 3.3-19.3-14-13.7 19.4-2.8L48 18z" fill="#FBBF24" stroke="#78350F" stroke-width="3.5" stroke-linejoin="round"></path>' +
        '<circle cx="41" cy="46" r="2.6" fill="#1E0C38"></circle>' +
        '<circle cx="55" cy="46" r="2.6" fill="#1E0C38"></circle>' +
        '<path d="M43 52c2.8 3 7.2 3 10 0" stroke="#1E0C38" stroke-width="2.6" stroke-linecap="round"></path>' +
      '</svg>'
    );
  }

  function svgEmptyClipboard() {
    return (
      '<svg viewBox="0 0 88 88" width="76" height="76" fill="none" aria-hidden="true">' +
        '<circle cx="44" cy="44" r="40" fill="#FAF5FF"></circle>' +
        '<rect x="24" y="20" width="40" height="50" rx="8" fill="#FFFFFF" stroke="#9333EA" stroke-width="3.2"></rect>' +
        '<rect x="34" y="14" width="20" height="11" rx="5" fill="#F3E8FF" stroke="#9333EA" stroke-width="2.8"></rect>' +
        '<path d="M33 38h22M33 48h22M33 58h14" stroke="#C084FC" stroke-width="3" stroke-linecap="round"></path>' +
      '</svg>'
    );
  }

  /* -------------------- Drawer Controls -------------------- */

  function setSidebarOpen(open) {
    state.sidebarOpen = !!open;
    if (sidebarEl) sidebarEl.classList.toggle('is-open', state.sidebarOpen);
    if (sidebarBackdropEl) sidebarBackdropEl.classList.toggle('is-open', state.sidebarOpen);
    if (sidebarToggleBtn) sidebarToggleBtn.setAttribute('aria-expanded', state.sidebarOpen ? 'true' : 'false');
  }

  /* -------------------- Routing -------------------- */

  function setHash(hash) {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
  }

  function navigate(screen, lessonId, options) {
    var opts = options || {};
    state.screen = screen;

    if (screen === 'home') {
      state.lessonId = null;
      state.activeUnitId = null;
      state.activeProblem = null;
      state.activeSession = null;
      state.feedback = null;
      state.customError = null;
      state.practice = null;
      if (!opts.fromHash) setHash('#/home');
    } else if (screen === 'term') {
      var t = Number(opts.term) === 2 ? 2 : 1;
      state.activeTerm = t;
      state.expandedTerms[t] = true;
      state.activeUnitId = null;
      state.lessonId = null;
      state.activeProblem = null;
      state.activeSession = null;
      state.feedback = null;
      state.customError = null;
      state.practice = null;
      if (!opts.fromHash) setHash('#/term/' + t);
    } else if (screen === 'unit') {
      var unit = getUnitById(opts.unitId);
      if (!unit) return navigate('home');
      state.activeUnitId = unit.id;
      state.activeTerm = Number(unit.term);
      state.expandedTerms[Number(unit.term)] = true;
      state.expandedUnits[unit.id] = true;
      state.lessonId = null;
      state.activeProblem = null;
      state.activeSession = null;
      state.feedback = null;
      state.customError = null;
      state.practice = null;
      if (!opts.fromHash) setHash('#/unit/' + encodeURIComponent(unit.id));
    } else if (screen === 'lesson') {
      var lesson = getLessonById(lessonId);
      if (!lesson) return navigate('home');
      state.lessonId = lesson.id;
      ensureParentExpandedForLesson(lesson);
      state.activeProblem = null;
      state.activeSession = null;
      state.feedback = null;
      state.customError = null;
      state.practice = null;
      if (!opts.fromHash) setHash('#/lesson/' + encodeURIComponent(lessonId));
    } else if (screen === 'solver') {
      var solverLesson = getLessonById(lessonId);
      if (!solverLesson) return navigate('home');
      state.lessonId = solverLesson.id;
      ensureParentExpandedForLesson(solverLesson);
      if (!opts.keepSession) {
        state.activeProblem = null;
        state.activeSession = null;
        state.feedback = null;
        state.customError = null;
        state.solverMode = opts.solverMode || 'pick';
      }
      if (!opts.fromHash) setHash('#/solve/' + encodeURIComponent(lessonId));
    } else if (screen === 'practice') {
      var practiceLesson = getLessonById(lessonId);
      if (!practiceLesson) return navigate('home');
      state.lessonId = practiceLesson.id;
      ensureParentExpandedForLesson(practiceLesson);
      if (!state.practice || state.practice.lessonId !== lessonId || opts.restart) {
        initPractice(practiceLesson);
      }
      if (!opts.fromHash) setHash('#/practice/' + encodeURIComponent(lessonId));
    } else if (screen === 'teacher') {
      if (state.userRole !== 'teacher' || !state.teacherUnlocked) {
        return navigate('home', null, { fromHash: opts.fromHash, closeDrawer: opts.closeDrawer });
      }
      state.lessonId = null;
      state.activeUnitId = null;
      state.activeProblem = null;
      state.activeSession = null;
      state.feedback = null;
      state.showStudentDetails = false;
      if (!opts.fromHash) setHash('#/teacher');
      syncCloudStudentsForTeacher(false);
    }

    syncRoleUI();
    stopLessonAudio();
    if (!opts.fromHash && SFX && typeof SFX.playNav === 'function') {
      SFX.playNav();
    }
    if (opts.closeDrawer) setSidebarOpen(false);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function applyHashRoute() {
    var raw = (window.location.hash || '').replace(/^#\/?/, '');
    if (!raw || raw === 'home') return navigate('home', null, { fromHash: true });

    var parts = raw.split('/');
    var route = parts[0];
    var id = parts[1] ? decodeURIComponent(parts[1]) : null;

    if (route === 'term' && (id === '1' || id === '2')) {
      return navigate('term', null, { term: Number(id), fromHash: true });
    }
    if (route === 'unit' && id) {
      return navigate('unit', null, { unitId: id, fromHash: true });
    }
    if (route === 'lesson' && id) {
      return navigate('lesson', id, { fromHash: true });
    }
    if (route === 'solve' && id) {
      return navigate('solver', id, { fromHash: true });
    }
    if (route === 'practice' && id) {
      return navigate('practice', id, { fromHash: true });
    }
    if (route === 'teacher') {
      return navigate('teacher', null, { fromHash: true });
    }
    return navigate('home', null, { fromHash: true });
  }

  function handleBackAction() {
    if (state.screen === 'solver' && state.activeSession) {
      state.activeSession = null;
      state.activeProblem = null;
      state.feedback = null;
      render();
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    if (state.screen === 'solver' || state.screen === 'practice') {
      navigate('lesson', state.lessonId);
      return;
    }
    if (state.screen === 'lesson') {
      var l = getLessonById(state.lessonId);
      if (l && l.unitId) navigate('unit', null, { unitId: l.unitId });
      else navigate('home');
      return;
    }
    if (state.screen === 'unit') {
      var u = getUnitById(state.activeUnitId);
      if (u) navigate('term', null, { term: Number(u.term) });
      else navigate('home');
      return;
    }
    if (state.screen === 'term' || state.screen === 'teacher') {
      navigate('home');
    }
  }

  function syncHeaderUI() {
    var showBack = state.screen !== 'home';
    headerBackBtn.classList.toggle('hidden', !showBack);

    var isTeacher = state.screen === 'teacher';
    var isHome = state.screen === 'home';

    headerHomeBtn.classList.toggle('is-active', isHome);
    headerHomeBtn.classList.toggle('active-tab', isHome);
    headerTeacherBtn.classList.toggle('is-active', isTeacher);
    headerTeacherBtn.classList.toggle('active-tab', isTeacher);
    if (sidebarTeacherBtn) {
      sidebarTeacherBtn.classList.toggle('is-active-teacher', isTeacher);
    }
  }

  /* -------------------- Practice State -------------------- */

  function initPractice(lesson) {
    var qs = Array.isArray(lesson.practice) ? lesson.practice : [];
    state.practice = {
      lessonId: lesson.id,
      index: 0,
      firstTryCorrect: qs.map(function () { return null; }),
      firstSelectedIndices: qs.map(function () { return null; }),
      triedWrong: [],
      showHint: false,
      answeredCorrect: false,
      selectedCorrectIndex: null,
      finished: false,
      resultSaved: false,
      score: 0
    };
  }

  function finishPractice(lesson) {
    var p = state.practice;
    var qs = Array.isArray(lesson.practice) ? lesson.practice : [];
    var score = 0;
    var answers = [];
    for (var i = 0; i < qs.length; i++) {
      var ok = p.firstTryCorrect[i] === true;
      if (ok) score++;
      answers.push({
        questionId: qs[i].id,
        correct: ok,
        selectedIndex: p.firstSelectedIndices[i],
        usedHint: p.firstTryCorrect[i] === false
      });
    }
    p.score = score;
    p.finished = true;
    if (!p.resultSaved) {
      try {
        ENGINE.savePracticeResult(lesson.id, {
          total: qs.length,
          correct: score,
          answers: answers,
          completedAt: new Date().toISOString()
        });
        pushActiveStudentToCloud(true);
      } catch (e) {
        // ignore storage errors
      }
      p.resultSaved = true;
    }
  }

  /* -------------------- Sidebar Tree Renderer -------------------- */

  function renderSidebar(summaryIndex) {
    if (!sidebarTreeEl) return;

    var homeActive = state.screen === 'home';
    var html =
      '<button type="button" class="sidebar-home-btn btn-3d-tab' + (homeActive ? ' is-active active-tab' : '') + '" data-sidebar-home>' +
        iconHome(18) +
        '<span>الرئيسية</span>' +
      '</button>';

    [1, 2].forEach(function (term) {
      var isExpanded = !!state.expandedTerms[term];
      var isTermView = state.screen === 'term' && Number(state.activeTerm) === term;
      var termUnits = getUnitsByTerm(term);
      var termTitle = term === 1 ? 'الترم الأول' : 'الترم الثاني';

      var unitsHtml = '';
      if (isExpanded) {
        unitsHtml =
          '<div class="acc-units-list">' +
            termUnits.map(function (unit) {
              var uExpanded = !!state.expandedUnits[unit.id];
              var isUnitView = state.screen === 'unit' && state.activeUnitId === unit.id;
              var unitLessons = Array.isArray(unit.lessons) ? unit.lessons : [];

              var lessonsHtml = '';
              if (uExpanded) {
                lessonsHtml =
                  '<div class="acc-lessons-list">' +
                    unitLessons.map(function (ul, lIdx) {
                      var displayCode = ul.code || (String(unit.number) + '-' + String(lIdx + 1));
                      var isActiveLesson = (state.screen === 'lesson' || state.screen === 'solver' || state.screen === 'practice') && state.lessonId === ul.id;
                      var prog = getLessonProgressFromIndex(summaryIndex, ul.id);
                      var statusDot = prog.mastered
                        ? '<span class="acc-status-dot is-mastered" title="متقن" aria-label="متقن"></span>'
                        : (prog.completedSessions > 0
                            ? '<span class="acc-status-dot is-progress" title="قيد التدريب" aria-label="قيد التدريب"></span>'
                            : '');

                      return (
                        '<button type="button" class="acc-lesson-btn" data-sidebar-lesson="' + escapeHtml(ul.id) + '"' + (isActiveLesson ? ' aria-current="page"' : '') + '>' +
                          '<span class="acc-lesson-code code-ltr" dir="ltr">' + escapeHtml(displayCode) + '</span>' +
                          '<span class="acc-lesson-title">' + escapeHtml(ul.title) + '</span>' +
                          statusDot +
                        '</button>'
                      );
                    }).join('') +
                  '</div>';
              }

              return (
                '<div class="acc-unit">' +
                  '<button type="button" class="acc-unit-btn' + (isUnitView ? ' is-active-view' : '') + '" data-sidebar-unit="' + escapeHtml(unit.id) + '" aria-expanded="' + (uExpanded ? 'true' : 'false') + '">' +
                    '<span class="acc-unit-left">' +
                      '<span class="number-circle number-circle-xs">' + escapeHtml(toArabic(unit.number)) + '</span>' +
                      '<span class="acc-unit-label">' + escapeHtml(unit.title) + '</span>' +
                    '</span>' +
                    '<span class="acc-chevron">' + iconChevronLeft(15) + '</span>' +
                  '</button>' +
                  lessonsHtml +
                '</div>'
              );
            }).join('') +
          '</div>';
      }

      html +=
        '<div class="acc-term">' +
          '<button type="button" class="acc-term-btn' + (isTermView ? ' is-active-view' : '') + '" data-sidebar-term="' + term + '" aria-expanded="' + (isExpanded ? 'true' : 'false') + '">' +
            '<span class="acc-term-title-wrap">' +
              '<span>' + escapeHtml(termTitle) + '</span>' +
            '</span>' +
            '<span class="acc-chevron">' + iconChevronLeft(17) + '</span>' +
          '</button>' +
          unitsHtml +
        '</div>';
    });

    sidebarTreeEl.innerHTML = html;
  }

  /* -------------------- Main Screen Renderers -------------------- */

  function renderLoadError() {
    appEl.innerHTML =
      '<div class="empty-state">' +
        '<h3>تعذّر تحميل بيانات التطبيق</h3>' +
        '<p>من فضلك تأكد من وجود ملفات <code>js/data-lessons.js</code> و <code>js/hint-engine.js</code> ثم أعد فتح الصفحة.</p>' +
      '</div>';
  }

  function renderHome(summaryIndex) {
    var units = getUnits();
    var allLessons = getLessons();
    var totalMastered = countMasteredInUnits(units, summaryIndex);

    var termCardsHtml = [1, 2].map(function (term) {
      var termUnits = getUnitsByTerm(term);
      var tLessonCount = countTermLessons(term);
      var tMastered = countMasteredInUnits(termUnits, summaryIndex);
      var pct = tLessonCount > 0 ? Math.round((tMastered / tLessonCount) * 100) : 0;
      var termTitle = term === 1 ? 'الترم الأول' : 'الترم الثاني';
      var btnCls = 'btn-3d-violet';

      return (
        '<button type="button" class="term-overview-card" data-open-term="' + term + '">' +
          '<div>' +
            '<div class="lesson-card-top">' +
              '<span class="badge badge-purple">' + escapeHtml(toArabic(termUnits.length)) + ' وحدات</span>' +
              '<span class="badge badge-emerald">' + escapeHtml(toArabic(tMastered)) + ' / ' + escapeHtml(toArabic(tLessonCount)) + ' متقن</span>' +
            '</div>' +
            '<h2 class="term-card-title">' + escapeHtml(termTitle) + '</h2>' +
            '<p class="term-card-sub">' + escapeHtml(toArabic(tLessonCount)) + ' درساً بإرشاد خطوة بخطوة وتدريبات متدرجة</p>' +
            '<div class="progress-bar-mini"><span style="width:' + Math.max(4, pct) + '%;"></span></div>' +
          '</div>' +
          '<span class="lesson-card-action ' + btnCls + '">استكشف ' + escapeHtml(termTitle) + ' ←</span>' +
        '</button>'
      );
    }).join('');

    var savedName = getSavedStudentName();
    var heroHeading = state.userRole === 'teacher'
      ? 'أهلاً بكِ يا معلمة هناء في ذاكرتي الرياضية الذكية!'
      : (state.userRole === 'student' && savedName
          ? 'أهلاً بك يا ' + escapeHtml(savedName) + ' في ذاكرتي الرياضية الذكية!'
          : 'ذاكرتي الرياضية الذكية');
    var teacherHomeBarHtml = state.userRole === 'teacher'
      ? '<div class="teacher-home-bar">' +
          '<div class="teacher-home-bar-info">' +
            '<span class="teacher-home-bar-dot" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path><path d="M9 7h7M9 11h5"></path></svg>' +
            '</span>' +
            '<span>وضع المعلمة نشط — يمكنك متابعة تقدم جميع الطلاب</span>' +
          '</div>' +
          '<div class="teacher-home-bar-actions">' +
            '<button type="button" class="btn btn-3d-pink btn-sm" data-open-teacher-summary>ملخص الطلاب ←</button>' +
            '<button type="button" class="btn btn-3d-copy btn-sm" data-switch-role>خروج</button>' +
          '</div>' +
        '</div>'
      : '';
    appEl.innerHTML =
      '<section class="screen">' +
        '<div class="hero-banner">' +
          '<span class="hero-sparkle hero-sparkle-1" aria-hidden="true">✦</span>' +
          '<span class="hero-sparkle hero-sparkle-2" aria-hidden="true">★</span>' +
          '<div class="hero-copy">' +
            '<span class="hero-en-sub" dir="ltr">SMART MATH MEMORY</span>' +
            '<h1 class="hero-title">' + heroHeading + '</h1>' +
            '<p class="hero-teacher">المعلمة هناء علي محمود</p>' +
            '<p class="hero-tagline">(أفهم اليوم.. أتذكر غداً.. أحل بمفردي)</p>' +
            '<p class="hero-promise">إرشاد خطوة بخطوة يساعدك تفهم وتحل بنفسك.</p>' +
          '</div>' +
          '<div class="hero-mascot-wrap">' +
            '<div class="brand-emblem-hero">' + svgBrandEmblem(146, 'heroEmblemGrad') + '</div>' +
          '</div>' +
        '</div>' +
        teacherHomeBarHtml +

        '<div class="progress-strip">' +
          '<div class="mini-stat">' +
            '<span class="mini-stat-icon" style="background:var(--primary-soft);color:var(--purple-700);">' + iconBook(22) + '</span>' +
            '<div><div class="mini-stat-val">' + escapeHtml(toArabic(allLessons.length)) + '</div><div class="mini-stat-label">درساً تفاعلياً جاهزاً</div></div>' +
          '</div>' +
          '<div class="mini-stat">' +
            '<span class="mini-stat-icon" style="background:var(--amber-soft);color:var(--gold-900);">' + iconGrid(22) + '</span>' +
            '<div><div class="mini-stat-val">' + escapeHtml(toArabic(units.length)) + '</div><div class="mini-stat-label">وحدات دراسية</div></div>' +
          '</div>' +
          '<div class="mini-stat">' +
            '<span class="mini-stat-icon" style="background:var(--emerald-soft);color:var(--emerald-900);">' + iconTrophyMini(22) + '</span>' +
            '<div><div class="mini-stat-val">' + escapeHtml(toArabic(totalMastered)) + ' / ' + escapeHtml(toArabic(allLessons.length)) + '</div><div class="mini-stat-label">دروس متقنة</div></div>' +
          '</div>' +
        '</div>' +

        '<section aria-label="اختر الترم">' +
          '<h2 class="strip-title">' + iconBook(21) + '<span>اختر الفصل الدراسي</span></h2>' +
          '<div class="term-cards-grid">' + termCardsHtml + '</div>' +
        '</section>' +
      '</section>';
  }

  function renderTermOverview(summaryIndex) {
    var term = Number(state.activeTerm) === 2 ? 2 : 1;
    var termUnits = getUnitsByTerm(term);
    var termTitle = term === 1 ? 'الترم الأول' : 'الترم الثاني';
    var termLessonCount = countTermLessons(term);
    var termMastered = countMasteredInUnits(termUnits, summaryIndex);

    var cardsHtml = termUnits.map(function (unit) {
      var unitLessons = Array.isArray(unit.lessons) ? unit.lessons : [];
      var uMastered = 0;
      for (var i = 0; i < unitLessons.length; i++) {
        if (getLessonProgressFromIndex(summaryIndex, unitLessons[i].id).mastered) uMastered++;
      }
      var pct = unitLessons.length > 0 ? Math.round((uMastered / unitLessons.length) * 100) : 0;

      return (
        '<button type="button" class="unit-overview-card" data-open-unit="' + escapeHtml(unit.id) + '">' +
          '<div>' +
            '<div class="lesson-card-row">' +
              '<span class="number-circle number-circle-unit">' + escapeHtml(toArabic(unit.number)) + '</span>' +
              '<div class="lesson-card-info">' +
                '<div class="lesson-card-top">' +
                  '<span class="badge badge-purple">الوحدة ' + escapeHtml(toArabic(unit.number)) + '</span>' +
                  '<span class="badge badge-emerald">' + escapeHtml(toArabic(uMastered)) + ' / ' + escapeHtml(toArabic(unitLessons.length)) + ' متقن</span>' +
                '</div>' +
                '<h3 class="lesson-card-title">' + escapeHtml(unit.title) + '</h3>' +
                '<p class="lesson-card-meta">' + escapeHtml(toArabic(unitLessons.length)) + ' دروس جاهزة للتدريب</p>' +
              '</div>' +
            '</div>' +
            '<div class="progress-bar-mini"><span style="width:' + Math.max(4, pct) + '%;"></span></div>' +
          '</div>' +
          '<span class="lesson-card-action btn-3d-violet">افتح الوحدة ←</span>' +
        '</button>'
      );
    }).join('');

    appEl.innerHTML =
      '<section class="screen">' +
        '<div class="back-row">' +
          '<button type="button" class="back-btn-inline btn-3d-copy" data-go-home>' + iconArrowBack() + '<span>العودة للرئيسية</span></button>' +
        '</div>' +
        '<div class="overview-hero">' +
          '<div class="overview-hero-row">' +
            '<span class="number-circle number-circle-code">' + escapeHtml(toArabic(term)) + '</span>' +
            '<div>' +
              '<span class="badge badge-purple">' + escapeHtml(toArabic(termUnits.length)) + ' وحدات <span aria-hidden="true"> | </span> ' + escapeHtml(toArabic(termLessonCount)) + ' درساً</span>' +
              '<h1 class="overview-hero-title">' + escapeHtml(termTitle) + '</h1>' +
            '</div>' +
          '</div>' +
          '<p class="overview-hero-sub">أنجزت إتقان ' + escapeHtml(toArabic(termMastered)) + ' من ' + escapeHtml(toArabic(termLessonCount)) + ' درساً — اختر أي وحدة لبدء التدريب!</p>' +
        '</div>' +
        '<div class="units-overview-grid">' + cardsHtml + '</div>' +
      '</section>';
  }

  function renderUnitOverview(summaryIndex) {
    var unit = getUnitById(state.activeUnitId);
    if (!unit) return renderHome(summaryIndex);

    var term = Number(unit.term) === 2 ? 2 : 1;
    var termTitle = term === 1 ? 'الترم الأول' : 'الترم الثاني';
    var unitLessons = Array.isArray(unit.lessons) ? unit.lessons : [];

    var cardsHtml = unitLessons.map(function (ul, lIdx) {
      var displayCode = ul.code || (String(unit.number) + '-' + String(lIdx + 1));
      var full = getLessonById(ul.id);
      var prog = getLessonProgressFromIndex(summaryIndex, ul.id);
      var badge = prog.mastered
        ? '<span class="badge badge-emerald">' + iconCheckCircle(14) + '<span>متقن</span></span>'
        : (prog.completedSessions > 0
            ? '<span class="badge badge-amber">' + escapeHtml(toArabic(prog.completedSessions)) + ' مكتمل</span>'
            : '<span class="badge badge-pink">ابدأ الآن</span>');

      return (
        '<button type="button" class="lesson-card lesson-card-seeded" data-open-lesson="' + escapeHtml(ul.id) + '">' +
          '<div class="lesson-card-row">' +
            '<span class="number-circle number-circle-code">' + escapeHtml(displayCode) + '</span>' +
            '<div class="lesson-card-info">' +
              '<div class="lesson-card-top">' +
                '<span class="badge badge-purple">الدرس ' + codeSpan(displayCode) + '</span>' +
                badge +
              '</div>' +
              '<h3 class="lesson-card-title">' + escapeHtml(ul.title) + '</h3>' +
              '<p class="lesson-card-meta">' + escapeHtml(toArabic(full && full.problems ? full.problems.length : 10)) + ' تدريب<span aria-hidden="true"> | </span>' + escapeHtml(toArabic(full && full.independentQuestions ? full.independentQuestions.length : 5)) + ' اختبار</p>' +
            '</div>' +
          '</div>' +
          '<span class="lesson-card-action btn-3d-violet">افتح الدرس ←</span>' +
        '</button>'
      );
    }).join('');

    appEl.innerHTML =
      '<section class="screen">' +
        '<div class="back-row">' +
          '<button type="button" class="back-btn-inline btn-3d-copy" data-open-term="' + term + '">' + iconArrowBack() + '<span>العودة إلى ' + escapeHtml(termTitle) + '</span></button>' +
        '</div>' +
        '<div class="overview-hero">' +
          '<div class="overview-hero-row">' +
            '<span class="number-circle number-circle-code">' + escapeHtml(toArabic(unit.number)) + '</span>' +
            '<div>' +
              '<div class="lesson-hero-badges">' +
                '<span class="badge badge-purple">' + escapeHtml(termTitle) + '</span>' +
                '<span class="badge badge-amber">الوحدة ' + escapeHtml(toArabic(unit.number)) + '</span>' +
              '</div>' +
              '<h1 class="overview-hero-title">' + escapeHtml(unit.title) + '</h1>' +
            '</div>' +
          '</div>' +
          '<p class="overview-hero-sub">' + escapeHtml(toArabic(unitLessons.length)) + ' دروس مرتبة بنفس ترتيب الكتاب — اختر درساً لتبدأ الحل خطوة بخطوة.</p>' +
        '</div>' +
        '<div class="lessons-grid">' + cardsHtml + '</div>' +
      '</section>';
  }

  function getIndependentMap(lessonId) {
    var map = {};
    if (!ENGINE || typeof ENGINE.getIndependentByLesson !== 'function') return map;
    try {
      var res = ENGINE.getIndependentByLesson(lessonId);
      if (Array.isArray(res)) {
        for (var i = 0; i < res.length; i++) {
          if (res[i] && res[i].questionId) map[res[i].questionId] = res[i];
        }
      } else if (res && typeof res === 'object') {
        var keys = Object.keys(res);
        for (var k = 0; k < keys.length; k++) {
          var item = res[keys[k]];
          if (item && item.questionId) map[item.questionId] = item;
          else if (item) map[keys[k]] = item;
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    return map;
  }

  function renderIndependentCard(q, displayNum, savedEntry) {
    var isSolved = !!(savedEntry && savedEntry.solved);
    var fb = state.independentFeedback[q.id];
    var isNum = q.inputType === 'number';
    var isSymbol = q.inputType === 'symbol';

    var inputHtml = '';
    if (isSymbol) {
      inputHtml =
        '<div class="symbol-grid" role="group" aria-label="اختر علامة المقارنة">' +
          '<button type="button" class="symbol-btn btn-3d-violet" data-ind-symbol=">" data-ind-qid="' + escapeHtml(q.id) + '"><span class="symbol-glyph">&gt;</span><span class="symbol-label">أكبر من</span><span class="symbol-sub">الأول أكبر</span></button>' +
          '<button type="button" class="symbol-btn btn-3d-pink" data-ind-symbol="<" data-ind-qid="' + escapeHtml(q.id) + '"><span class="symbol-glyph">&lt;</span><span class="symbol-label">أصغر من</span><span class="symbol-sub">الأول أصغر</span></button>' +
          '<button type="button" class="symbol-btn btn-3d-gold" data-ind-symbol="=" data-ind-qid="' + escapeHtml(q.id) + '"><span class="symbol-glyph">=</span><span class="symbol-label">يساوي</span><span class="symbol-sub">العددان متساويان</span></button>' +
        '</div>';
    } else {
      inputHtml =
        '<form class="ind-answer-form" data-ind-form="' + escapeHtml(q.id) + '" novalidate>' +
          '<div class="independent-form-row">' +
            '<label for="ind-input-' + escapeHtml(q.id) + '" class="sr-only">إجابتك</label>' +
            '<input id="ind-input-' + escapeHtml(q.id) + '" name="answer" type="text" ' + (isNum ? 'inputmode="numeric" dir="ltr" ' : 'dir="auto" ') + 'class="text-input text-input-hint" placeholder="' + (isNum ? 'اكتب الرقم هنا...' : 'اكتب إجابتك هنا...') + '" autocomplete="off">' +
            '<button type="submit" class="btn btn-3d-pink">تحقق من إجابتي</button>' +
          '</div>' +
        '</form>';
    }

    var fbHtml = '';
    if (fb) {
      fbHtml =
        '<div class="independent-feedback ' + (fb.ok ? 'is-ok' : 'is-retry') + '" role="status">' +
          '<span>' + (fb.ok ? '✓' : '↺') + '</span>' +
          '<span>' + escapeHtml(fb.message) + '</span>' +
        '</div>';
    } else if (isSolved) {
      fbHtml =
        '<div class="independent-feedback is-ok" role="status">' +
          '<span>✓</span>' +
          '<span>أحسنت يا بطل! حللت السؤال بنفسك بنجاح!</span>' +
        '</div>';
    }

    return (
      '<div class="independent-card' + (isSolved ? ' is-solved' : '') + '">' +
        '<div class="independent-card-top">' +
          '<span class="independent-num-row"><span class="number-circle number-circle-sm">' + escapeHtml(toArabic(displayNum)) + '</span><span>سؤال ' + escapeHtml(toArabic(displayNum)) + '</span></span>' +
          (isSolved
            ? '<span class="badge badge-emerald">' + iconCheckCircle(14) + '<span>تم الحل وحدك</span></span>'
            : '<span class="badge badge-pink">تحدّي مستقل</span>') +
        '</div>' +
        '<p class="independent-statement">' + formatMathHtml(q.statement) + '</p>' +
        inputHtml +
        fbHtml +
      '</div>'
    );
  }

  function renderLesson(summaryIndex) {
    var lesson = getLessonById(state.lessonId);
    if (!lesson) return renderHome(summaryIndex);

    // If student clicked a hinted problem inside the lesson view, render the interactive hint ladder in-place
    if (state.activeSession && state.activeProblem) {
      renderSolverActive(lesson, true);
      return;
    }

    var prog = getLessonProgressFromIndex(summaryIndex, lesson.id);
    var steps = Array.isArray(lesson.explanationSteps) ? lesson.explanationSteps : [];
    var example = lesson.example || null;
    var problems = Array.isArray(lesson.problems) ? lesson.problems : [];
    var indQuestions = Array.isArray(lesson.independentQuestions) ? lesson.independentQuestions : [];
    var solvedMap = getSolvedProblemIds(lesson.id);
    var indMap = getIndependentMap(lesson.id);

    var indSolvedCount = 0;
    for (var ii = 0; ii < indQuestions.length; ii++) {
      if (indMap[indQuestions[ii].id] && indMap[indQuestions[ii].id].solved) indSolvedCount++;
    }
    var hintedSolvedCount = 0;
    for (var hi = 0; hi < problems.length; hi++) {
      if (solvedMap[problems[hi].id]) hintedSolvedCount++;
    }

    var stepsHtml = steps.map(function (st, idx) {
      return (
        '<li class="step-item">' +
          '<span class="number-circle number-circle-sm">' + escapeHtml(toArabic(idx + 1)) + '</span>' +
          '<span>' + formatMathHtml(st) + '</span>' +
        '</li>'
      );
    }).join('');

    var exampleHtml = '';
    if (example) {
      var walkthrough = Array.isArray(example.walkthrough) ? example.walkthrough : [];
      exampleHtml =
        '<div class="example-box" style="margin-top:16px;">' +
          '<h3 class="strip-title" style="margin-bottom:6px;">مثال محلول خطوة بخطوة</h3>' +
          '<div class="example-statement">' + formatMathHtml(example.statement) + '</div>' +
          '<ol class="example-walkthrough">' +
            walkthrough.map(function (w) { return '<li>' + formatMathHtml(w) + '</li>'; }).join('') +
          '</ol>' +
        '</div>';
    }

    var hasCustom = !!(lesson.customTemplate && Array.isArray(lesson.customTemplate.fields) && lesson.customTemplate.fields.length > 0);
    var mode = hasCustom ? state.solverMode : 'pick';
    var hintedBodyHtml = '';
    if (mode === 'pick') {
      hintedBodyHtml =
        '<div class="problems-list">' +
          problems.map(function (prob, idx) {
            var diff = getDifficultyInfo(prob.difficulty);
            var solved = solvedMap[prob.id];
            var solvedBadge = solved
              ? '<span class="badge badge-emerald">' + iconCheckCircle(13) + '<span>' + (solved.solvedAlone ? 'وحدك' : 'تم الحل') + '</span></span>'
              : '<span class="badge badge-purple">خطوة بخطوة</span>';
            return (
              '<button type="button" class="problem-row-card' + (solved ? ' is-solved' : '') + '" data-pick-problem="' + escapeHtml(prob.id) + '">' +
                '<div class="problem-row-start">' +
                  '<span class="number-circle number-circle-code">' + escapeHtml(toArabic(idx + 1)) + '</span>' +
                  '<div class="problem-row-main">' +
                    '<div class="problem-row-badges">' +
                      '<span class="badge ' + diff.cls + '">' + escapeHtml(diff.label) + '</span>' +
                      solvedBadge +
                    '</div>' +
                    '<p class="problem-row-statement">' + formatMathHtml(prob.statement) + '</p>' +
                  '</div>' +
                '</div>' +
                '<span class="problem-row-cta ' + (solved ? 'btn-3d-emerald' : 'btn-3d-violet') + '">' + (solved ? 'أعد الحل ←' : 'ابدأ الحل ←') + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';
    } else {
      var tpl = lesson.customTemplate;
      var savedVals = state.customValuesByLesson[lesson.id] || {};
      var fields = tpl && Array.isArray(tpl.fields) ? tpl.fields : [];
      var errorHtml = state.customError
        ? '<div class="feedback-banner feedback-retry" role="alert"><span class="feedback-icon">!</span><span>' + escapeHtml(state.customError) + '</span></div>'
        : '';
      hintedBodyHtml =
        '<div class="card">' +
          '<p class="page-subtitle" style="margin-bottom:14px;">' + escapeHtml(tpl && tpl.description ? tpl.description : 'أدخل الأرقام وسيصنع لك التطبيق أسئلة إرشادية خطوة بخطوة.') + '</p>' +
          errorHtml +
          '<form id="custom-problem-form" class="custom-form" novalidate>' +
            '<div class="custom-fields-grid">' +
              fields.map(function (f) {
                var val = savedVals[f.name] !== undefined ? savedVals[f.name] : '';
                return (
                  '<div class="field-group">' +
                    '<label class="field-label" for="custom-field-' + escapeHtml(f.name) + '">' + escapeHtml(f.label) + '</label>' +
                    '<input id="custom-field-' + escapeHtml(f.name) + '" name="' + escapeHtml(f.name) + '" type="text" inputmode="numeric" class="text-input text-input-hint" placeholder="' + escapeHtml(f.placeholder || '') + '" value="' + escapeHtml(val) + '" autocomplete="off" dir="ltr">' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
            '<button type="submit" class="btn btn-3d-violet btn-lg btn-block">ابدأ خطوة بخطوة ←</button>' +
          '</form>' +
        '</div>';
    }

    var independentHtml = '';
    if (indQuestions.length > 0) {
      independentHtml =
        '<div class="questions-part-card is-independent">' +
          '<div class="part-header">' +
            '<div>' +
              '<h3 class="part-title">الجزء الثاني: الاختبار (الأسئلة ' + escapeHtml(toArabic(problems.length + 1)) + '–' + escapeHtml(toArabic(problems.length + indQuestions.length)) + ')</h3>' +
              '<p class="part-sub">اعتمد على نفسك تماماً! تحدّي مستقل بدون خطوات مساعدة.</p>' +
            '</div>' +
            '<span class="badge badge-pink">' + escapeHtml(toArabic(indSolvedCount)) + ' / ' + escapeHtml(toArabic(indQuestions.length)) + ' مكتمل</span>' +
          '</div>' +
          '<div class="independent-list">' +
            indQuestions.map(function (q, qIdx) {
              return renderIndependentCard(q, problems.length + qIdx + 1, indMap[q.id]);
            }).join('') +
          '</div>' +
        '</div>';
    }

    var bookPages = getLessonBookPages(lesson);
    var bookPagesHtml = '';
    if (bookPages.length > 0) {
      bookPagesHtml =
        '<div class="book-pages-section">' +
          '<div class="book-pages-head">' +
            '<h3 class="book-pages-title">' + iconImage(20) + '<span>صور الشرح من الكتاب</span></h3>' +
            '<span class="badge badge-amber">' + escapeHtml(toArabic(bookPages.length)) + ' صفحات</span>' +
          '</div>' +
          '<div class="book-pages-grid">' +
            bookPages.map(function (pg, pgIdx) {
              var cap = pg.caption || ('صفحة ' + toArabic(pgIdx + 1));
              return (
                '<button type="button" class="book-page-card" data-open-lightbox="' + pgIdx + '" aria-label="تكبير صورة: ' + escapeHtml(cap) + '">' +
                  '<div class="book-page-thumb-wrap">' +
                    '<img src="' + escapeHtml(pg.src || '') + '" alt="' + escapeHtml(cap) + '" class="book-page-img" loading="lazy">' +
                    '<span class="book-page-zoom-pill">' + iconZoomIn(14) + '<span>اضغط للتكبير</span></span>' +
                  '</div>' +
                  '<div class="book-page-caption">' + escapeHtml(cap) + '</div>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    }

    var masteryBadge = prog.mastered
      ? '<span class="badge badge-emerald">' + iconCheckCircle(14) + '<span>متقن</span></span>'
      : '<span class="badge badge-amber">قيد التدريب</span>';

    var totalQs = problems.length + indQuestions.length;

    var audioSrc = getLessonAudioSrc(lesson);
    var audioPlayerHtml = audioSrc
      ? '<div id="lesson-audio-card" class="lesson-audio-card no-print">' +
          '<div class="lesson-audio-top">' +
            '<div class="lesson-audio-meta">' +
              '<span class="lesson-audio-icon" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>' +
              '</span>' +
              '<div><h3 class="lesson-audio-title">استمع إلى شرح المعلم</h3><p class="lesson-audio-sub">صوت عربي واضح بالفصحى يعمل على كل الأجهزة بدون إنترنت</p></div>' +
            '</div>' +
            '<div class="lesson-audio-controls">' +
              '<button type="button" id="lesson-audio-play-btn" class="btn btn-3d-violet btn-sm audio-play-btn">' +
                '<svg id="lesson-audio-play-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>' +
                '<span id="lesson-audio-play-label">استمع إلى الشرح</span>' +
              '</button>' +
              '<button type="button" id="lesson-audio-speed-btn" class="btn btn-3d-copy btn-sm audio-speed-btn" title="تغيير سرعة القراءة">1x عادي</button>' +
            '</div>' +
          '</div>' +
          '<div class="lesson-audio-progress-row">' +
            '<span id="lesson-audio-time" class="lesson-audio-time">0:00 / 0:00</span>' +
            '<input id="lesson-audio-seek" type="range" min="0" max="100" value="0" class="lesson-audio-seek" aria-label="تقديم أو ترجيع الصوت">' +
          '</div>' +
          '<audio id="lesson-audio-el" preload="none" src="' + escapeHtml(audioSrc) + '"></audio>' +
        '</div>'
      : '';

    appEl.innerHTML =
      '<section class="screen">' +
        '<div class="back-row">' +
          '<button type="button" class="back-btn-inline btn-3d-copy" data-open-unit="' + escapeHtml(lesson.unitId || '') + '">' + iconArrowBack() + '<span>العودة للوحدة</span></button>' +
        '</div>' +

        '<div class="lesson-hero">' +
          '<div class="lesson-hero-top">' +
            (lesson.code ? '<span class="number-circle number-circle-code">' + escapeHtml(lesson.code) + '</span>' : '') +
            '<div>' +
              '<div class="lesson-hero-badges">' +
                '<span class="badge badge-purple">الترم ' + escapeHtml(lesson.term === 1 ? 'الأول' : 'الثاني') + '</span>' +
                '<span class="badge badge-pink">' + escapeHtml(lesson.unit || '') + '</span>' +
                masteryBadge +
              '</div>' +
              '<h1 class="lesson-hero-title">' + escapeHtml(lesson.title) + '</h1>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="progress-strip">' +
          '<div class="mini-stat">' +
            '<span class="mini-stat-icon" style="background:var(--purple-100);color:var(--purple-700);">' + iconCheckCircle(22) + '</span>' +
            '<div><div class="mini-stat-val">' + escapeHtml(toArabic(hintedSolvedCount)) + ' / ' + escapeHtml(toArabic(problems.length)) + '</div><div class="mini-stat-label">التدريب</div></div>' +
          '</div>' +
          '<div class="mini-stat">' +
            '<span class="mini-stat-icon" style="background:var(--pink-100);color:var(--pink-800);">' + iconTrophyMini(22) + '</span>' +
            '<div><div class="mini-stat-val">' + escapeHtml(toArabic(indSolvedCount)) + ' / ' + escapeHtml(toArabic(indQuestions.length)) + '</div><div class="mini-stat-label">الاختبار</div></div>' +
          '</div>' +
          '<div class="mini-stat">' +
            '<span class="mini-stat-icon" style="background:var(--emerald-100);color:var(--emerald-900);">' + iconBook(22) + '</span>' +
            '<div><div class="mini-stat-val">' + escapeHtml(toArabic(prog.solvedAloneCount)) + '</div><div class="mini-stat-label">حلول وحدك تماماً</div></div>' +
          '</div>' +
        '</div>' +

        '<div class="lesson-section-heading">' +
          '<h2 class="lesson-section-title"><span class="section-step-pill">أولاً</span><span>الشرح الوافي للدرس</span></h2>' +
        '</div>' +
        '<div class="explanation-first-card">' +
          audioPlayerHtml +
          '<p class="explanation-lead">' + formatMathHtml(lesson.explanation || '') + '</p>' +
          '<h3 class="strip-title" style="margin-bottom:10px;">خطوات الحل بالترتيب</h3>' +
          '<ul class="steps-list">' + stepsHtml + '</ul>' +
          exampleHtml +
          bookPagesHtml +
        '</div>' +

        '<div class="lesson-section-heading">' +
          '<h2 class="lesson-section-title"><span class="section-step-pill">ثانياً</span><span>قسم الأسئلة (' + escapeHtml(toArabic(totalQs)) + ' سؤالاً)</span></h2>' +
        '</div>' +

        '<div class="questions-part-card">' +
          '<div class="part-header">' +
            '<div>' +
              '<h3 class="part-title">الجزء الأول: التدريب (الأسئلة 1–' + escapeHtml(toArabic(problems.length)) + ')</h3>' +
              '<p class="part-sub">اضغط على أي سؤال للبدء — إرشاد خطوة بخطوة بدون كشف الإجابة النهائية.</p>' +
            '</div>' +
            '<span class="badge badge-purple">' + escapeHtml(toArabic(hintedSolvedCount)) + ' / ' + escapeHtml(toArabic(problems.length)) + ' مكتمل</span>' +
          '</div>' +
          (hasCustom
            ? '<div class="mode-switch" role="tablist">' +
                '<button type="button" class="mode-btn btn-3d-tab' + (mode === 'pick' ? ' is-active active-tab' : '') + '" data-solver-mode="pick" role="tab" aria-selected="' + (mode === 'pick') + '">اختر مسألة</button>' +
                '<button type="button" class="mode-btn btn-3d-tab' + (mode === 'custom' ? ' is-active active-tab' : '') + '" data-solver-mode="custom" role="tab" aria-selected="' + (mode === 'custom') + '">اكتب مسألة من عندك</button>' +
              '</div>'
            : '') +
          hintedBodyHtml +
        '</div>' +

        independentHtml +

        ((lesson.practice || []).length > 0
          ? '<div class="bonus-practice-bar">' +
              '<p>عايز تحدي زيادة؟ جرّب أسئلة الاختيار من متعدد!</p>' +
              '<button type="button" class="btn btn-3d-gold btn-sm" data-go-practice="' + escapeHtml(lesson.id) + '">أسئلة اختيار من متعدد إضافية ←</button>' +
            '</div>'
          : '') +
      '</section>';
  }

  function renderSolverPicker(lesson) {
    var solvedMap = getSolvedProblemIds(lesson.id);
    var hasCustom = !!(lesson.customTemplate && Array.isArray(lesson.customTemplate.fields) && lesson.customTemplate.fields.length > 0);
    var mode = hasCustom ? state.solverMode : 'pick';
    var problems = Array.isArray(lesson.problems) ? lesson.problems : [];

    var bodyHtml = '';
    if (mode === 'pick') {
      bodyHtml =
        '<div class="problems-list">' +
          problems.map(function (prob, idx) {
            var diff = getDifficultyInfo(prob.difficulty);
            var solved = solvedMap[prob.id];
            var solvedBadge = solved
              ? '<span class="badge badge-emerald">' + iconCheckCircle(13) + '<span>' + (solved.solvedAlone ? 'وحدك' : 'تم الحل') + '</span></span>'
              : '<span class="badge badge-purple">خطوة بخطوة</span>';
            return (
              '<button type="button" class="problem-row-card' + (solved ? ' is-solved' : '') + '" data-pick-problem="' + escapeHtml(prob.id) + '">' +
                '<div class="problem-row-start">' +
                  '<span class="number-circle number-circle-code">' + escapeHtml(toArabic(idx + 1)) + '</span>' +
                  '<div class="problem-row-main">' +
                    '<div class="problem-row-badges">' +
                      '<span class="badge ' + diff.cls + '">' + escapeHtml(diff.label) + '</span>' +
                      solvedBadge +
                    '</div>' +
                    '<p class="problem-row-statement">' + formatMathHtml(prob.statement) + '</p>' +
                  '</div>' +
                '</div>' +
                '<span class="problem-row-cta ' + (solved ? 'btn-3d-emerald' : 'btn-3d-violet') + '">' + (solved ? 'أعد الحل ←' : 'ابدأ الحل ←') + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';
    } else {
      var tpl = lesson.customTemplate;
      var savedVals = state.customValuesByLesson[lesson.id] || {};
      var fields = tpl && Array.isArray(tpl.fields) ? tpl.fields : [];
      var errorHtml = state.customError
        ? '<div class="feedback-banner feedback-retry" role="alert"><span class="feedback-icon">!</span><span>' + escapeHtml(state.customError) + '</span></div>'
        : '';

      bodyHtml =
        '<div class="card">' +
          '<h2 class="strip-title">' + escapeHtml(tpl && tpl.label ? tpl.label : 'اكتب مسألة من عندك') + '</h2>' +
          '<p class="page-subtitle" style="margin-bottom:16px;">' + escapeHtml(tpl && tpl.description ? tpl.description : 'أدخل الأرقام وسيصنع لك التطبيق أسئلة إرشادية خطوة بخطوة.') + '</p>' +
          errorHtml +
          '<form id="custom-problem-form" class="custom-form" novalidate>' +
            '<div class="custom-fields-grid">' +
              fields.map(function (f) {
                var val = savedVals[f.name] !== undefined ? savedVals[f.name] : '';
                return (
                  '<div class="field-group">' +
                    '<label class="field-label" for="custom-field-' + escapeHtml(f.name) + '">' + escapeHtml(f.label) + '</label>' +
                    '<input id="custom-field-' + escapeHtml(f.name) + '" name="' + escapeHtml(f.name) + '" type="text" inputmode="numeric" class="text-input text-input-hint" placeholder="' + escapeHtml(f.placeholder || '') + '" value="' + escapeHtml(val) + '" autocomplete="off" dir="ltr">' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
            '<button type="submit" class="btn btn-3d-violet btn-lg btn-block">ابدأ خطوة بخطوة ←</button>' +
          '</form>' +
        '</div>';
    }

    appEl.innerHTML =
      '<section class="screen">' +
        '<div class="back-row">' +
          '<button type="button" class="back-btn-inline btn-3d-copy" data-go-lesson="' + escapeHtml(lesson.id) + '">' + iconArrowBack() + '<span>العودة للدرس: ' + escapeHtml(lesson.title) + '</span></button>' +
        '</div>' +
        '<div class="section-header-row">' +
          '<div style="display:flex;align-items:center;gap:12px;">' +
            (lesson.code ? '<span class="number-circle number-circle-code">' + escapeHtml(lesson.code) + '</span>' : '') +
            '<div>' +
              '<h1 class="page-title">حل المسألة خطوة بخطوة</h1>' +
              '<p class="page-subtitle">' + escapeHtml(lesson.title) + ' — كل مرة يظهر سؤال واحد بسيط يساعدك توصل للحل بنفسك!</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (hasCustom
          ? '<div class="mode-switch" role="tablist">' +
              '<button type="button" class="mode-btn btn-3d-tab' + (mode === 'pick' ? ' is-active active-tab' : '') + '" data-solver-mode="pick" role="tab" aria-selected="' + (mode === 'pick') + '">اختر مسألة</button>' +
              '<button type="button" class="mode-btn btn-3d-tab' + (mode === 'custom' ? ' is-active active-tab' : '') + '" data-solver-mode="custom" role="tab" aria-selected="' + (mode === 'custom') + '">اكتب مسألة من عندك</button>' +
            '</div>'
          : '') +
        bodyHtml +
      '</section>';
  }

  function renderSolverActive(lesson) {
    var session = state.activeSession;
    var problem = state.activeProblem;
    var hints = Array.isArray(problem.hints) ? problem.hints : [];
    var diff = getDifficultyInfo(problem.difficulty);

    var feedbackHtml = '';
    if (state.feedback) {
      var fCls = 'feedback-empty';
      var fIcon = '•';
      if (state.feedback.type === 'correct') { fCls = 'feedback-correct'; fIcon = '✓'; }
      else if (state.feedback.type === 'retry') { fCls = 'feedback-retry'; fIcon = '↺'; }
      else if (state.feedback.type === 'smaller') { fCls = 'feedback-smaller'; fIcon = '★'; }
      feedbackHtml =
        '<div class="feedback-banner ' + fCls + '" role="status">' +
          '<span class="feedback-icon">' + fIcon + '</span>' +
          '<span>' + escapeHtml(state.feedback.message) + '</span>' +
        '</div>';
    }

    var completedAttempts = (session.attempts || []).filter(function (a) { return a && a.correct; });
    var recapHtml = '';
    if (completedAttempts.length > 0) {
      recapHtml =
        '<div class="recap-card">' +
          '<h3 class="recap-title">' + iconCheckCircle(18) + '<span>الخطوات اللي حلّيتها بنجاح</span></h3>' +
          '<ul class="recap-list">' +
            completedAttempts.map(function (a) {
              return (
                '<li class="recap-item">' +
                  '<span class="recap-q"><strong>خطوة ' + escapeHtml(toArabic(a.hintOrder)) + ':</strong> ' + formatMathHtml(a.hintQuestion) + '</span>' +
                  '<span class="recap-a">' + (String(a.answer || '').indexOf('/') !== -1 ? formatMathHtml(a.answer) : formatSymbolDisplay(a.answer)) + '</span>' +
                '</li>'
              );
            }).join('') +
          '</ul>' +
        '</div>';
    }

    if (session.completed) {
      var isAlone = !!session.solvedAlone;
      var msg = isAlone
        ? 'بطل! حللت المسألة وحدك تماماً من أول مرة!'
        : 'أحسنت يا بطل! حللتها بمساعدة خطوات الحل — كمل تدريب وهتحلها وحدك!';

      appEl.innerHTML =
        '<section class="screen">' +
          '<div class="back-row">' +
            '<button type="button" class="back-btn-inline btn-3d-copy" data-back-to-picker>' + iconArrowBack() + '<span>رجوع لكل الأسئلة</span></button>' +
          '</div>' +
          '<div class="problem-statement-card">' +
            '<div class="problem-card-meta">' +
              '<span class="badge badge-emerald">مكتملة</span>' +
              (session.isCustom ? '<span class="badge badge-amber">مسألة من عندك</span>' : '<span class="badge ' + diff.cls + '">' + escapeHtml(diff.label) + '</span>') +
            '</div>' +
            '<p class="problem-statement-text">' + formatMathHtml(problem.statement) + '</p>' +
          '</div>' +
          '<div class="celebration-card' + (isAlone ? '' : ' with-hints') + '">' +
            '<div class="celebration-badge-icon">' + svgTrophy(isAlone) + '</div>' +
            '<h2 class="celebration-title">' + (isAlone ? 'رائع يا بطل!' : 'شغل ممتاز يا نجم!') + '</h2>' +
            '<p class="celebration-message">' + escapeHtml(msg) + '</p>' +
            '<div class="stats-row">' +
              '<div class="stat-pill-box"><div class="stat-pill-num">' + escapeHtml(toArabic(hints.length)) + '</div><div class="stat-pill-label">عدد الخطوات</div></div>' +
              '<div class="stat-pill-box"><div class="stat-pill-num">' + escapeHtml(toArabic(session.hintsUsed || 0)) + '</div><div class="stat-pill-label">خطوات المساعدة</div></div>' +
              '<div class="stat-pill-box"><div class="stat-pill-num">' + escapeHtml(toArabic((session.attempts || []).length)) + '</div><div class="stat-pill-label">عدد المحاولات</div></div>' +
            '</div>' +
            '<div class="actions-row">' +
              '<button type="button" class="btn btn-3d-violet" data-back-to-picker>مسألة تانية</button>' +
              '<button type="button" class="btn btn-3d-gold" data-go-practice="' + escapeHtml(lesson.id) + '">روح للتدريب</button>' +
              '<button type="button" class="btn btn-3d-copy" data-go-lesson="' + escapeHtml(lesson.id) + '">العودة للدرس</button>' +
            '</div>' +
          '</div>' +
          recapHtml +
        '</section>';
      return;
    }

    var hintState = ENGINE.getCurrentHintState(session, problem);
    var hint = hintState.hint;
    var stepNum = (hintState.index || 0) + 1;
    var totalSteps = hintState.total || hints.length || 1;
    var progressPct = Math.max(8, Math.min(100, Math.round(((stepNum - 1) / totalSteps) * 100)));

    var dotsHtml = hints.map(function (h, i) {
      var cls = 'step-dot';
      var content = toArabic(i + 1);
      if (i < hintState.index) { cls += ' is-done'; content = '✓'; }
      else if (i === hintState.index) { cls += ' is-current'; }
      return '<span class="' + cls + '" aria-label="خطوة ' + escapeHtml(toArabic(i + 1)) + '">' + escapeHtml(content) + '</span>';
    }).join('');

    var inputAreaHtml = '';
    if (hint && hint.inputType === 'symbol') {
      inputAreaHtml =
        '<div class="symbol-grid" role="group" aria-label="اختر علامة المقارنة">' +
          '<button type="button" class="symbol-btn btn-3d-violet" data-symbol-answer=">"><span class="symbol-glyph">&gt;</span><span class="symbol-label">أكبر من</span><span class="symbol-sub">الأول أكبر</span></button>' +
          '<button type="button" class="symbol-btn btn-3d-pink" data-symbol-answer="<"><span class="symbol-glyph">&lt;</span><span class="symbol-label">أصغر من</span><span class="symbol-sub">الأول أصغر</span></button>' +
          '<button type="button" class="symbol-btn btn-3d-gold" data-symbol-answer="="><span class="symbol-glyph">=</span><span class="symbol-label">يساوي</span><span class="symbol-sub">العددان متساويان</span></button>' +
        '</div>' +
        '<p class="symbol-note">اختر العلامة المناسبة لمقارنة العدد الأول بالعدد الثاني.</p>';
    } else {
      var isNum = hint && hint.inputType === 'number';
      inputAreaHtml =
        '<form id="hint-answer-form" class="hint-form" novalidate>' +
          '<div class="hint-form-row">' +
            '<label for="hint-answer-input" class="sr-only">إجابتك</label>' +
            '<input id="hint-answer-input" name="answer" type="text" ' + (isNum ? 'inputmode="numeric" dir="ltr" ' : 'dir="auto" ') + 'class="text-input text-input-hint" placeholder="' + (isNum ? 'اكتب الرقم هنا...' : 'اكتب إجابتك هنا...') + '" autocomplete="off">' +
            '<button type="submit" class="btn btn-3d-violet btn-lg">تحقق من إجابتي</button>' +
          '</div>' +
        '</form>';
    }

    var explSteps = Array.isArray(lesson.explanationSteps) ? lesson.explanationSteps : [];
    var matchedStepText = explSteps.length > 0
      ? explSteps[hintState.index < explSteps.length ? hintState.index : 0]
      : '';
    var wrongOnCurrent = Number(session.wrongAttemptsOnCurrent) || 0;
    var clueLevel = wrongOnCurrent > 0 ? Math.min(4, wrongOnCurrent) : 0;
    var clue = (wrongOnCurrent > 0 && ENGINE && typeof ENGINE.getProgressiveClue === 'function')
      ? ENGINE.getProgressiveClue(hintState.hint, problem, lesson, wrongOnCurrent)
      : null;

    var helpLadderHtml = '';
    if (clueLevel >= 1) {
      var helpDots = [1, 2, 3, 4].map(function (lv) {
        var dCls = 'help-dot';
        if (lv < clueLevel) dCls += ' is-filled';
        else if (lv === clueLevel) dCls += ' is-current';
        return '<span class="' + dCls + '">' + escapeHtml(toArabic(lv)) + '</span>';
      }).join('');
      helpLadderHtml =
        '<div class="help-ladder-bar" role="status">' +
          '<span class="help-ladder-label">خطوة مساعدة ' + escapeHtml(toArabic(clueLevel)) + ' من ' + escapeHtml(toArabic(4)) + '</span>' +
          '<div class="help-ladder-dots" aria-hidden="true">' + helpDots + '</div>' +
        '</div>';
    }

    var stepGuidanceHtml = '';
    if (clueLevel === 1) {
      var l1Text = (clue && clue.text) || matchedStepText;
      var l1Title = (clue && clue.title) || 'جرّب هذه الخطوة من الشرح';
      if (l1Text) {
        stepGuidanceHtml =
          '<div class="step-guidance-card" role="note">' +
            '<span class="step-guidance-icon">' + iconLightbulb(20) + '</span>' +
            '<div class="step-guidance-body">' +
              '<p class="step-guidance-label">' + escapeHtml(l1Title) + ':</p>' +
              '<p class="step-guidance-text">' + formatMathHtml(l1Text) + '</p>' +
            '</div>' +
          '</div>';
      }
    } else if (clueLevel === 2 && matchedStepText) {
      stepGuidanceHtml =
        '<div class="step-guidance-card is-compact" role="note">' +
          '<span class="step-guidance-icon">' + iconLightbulb(17) + '</span>' +
          '<div class="step-guidance-body">' +
            '<p class="step-guidance-label">جرّب هذه الخطوة من الشرح:</p>' +
            '<p class="step-guidance-text">' + formatMathHtml(matchedStepText) + '</p>' +
          '</div>' +
        '</div>';
    } else if (clueLevel === 3 && clue) {
      stepGuidanceHtml =
        '<div class="progressive-clue-card is-level-3" role="note">' +
          '<div class="progressive-clue-head">' +
            '<h3 class="progressive-clue-title">' + iconLightbulb(19) + '<span>' + escapeHtml(clue.title || 'إيضاح أكثر يساعدك') + '</span></h3>' +
            '<span class="badge badge-purple">مساعدة 3 من 4</span>' +
          '</div>' +
          '<p class="progressive-clue-text">' + formatMathHtml(clue.text || '') + '</p>' +
        '</div>';
    } else if (clueLevel >= 4 && clue) {
      var exSteps = Array.isArray(clue.exampleWalkthrough) ? clue.exampleWalkthrough : [];
      var exBoxHtml = clue.exampleStatement
        ? '<div class="progressive-example-box">' +
            '<p class="progressive-example-statement">' + formatMathHtml(clue.exampleStatement) + '</p>' +
            (exSteps.length > 0
              ? '<ol class="progressive-example-steps">' +
                  exSteps.map(function (st) { return '<li>' + formatMathHtml(st) + '</li>'; }).join('') +
                '</ol>'
              : '') +
          '</div>'
        : '';
      stepGuidanceHtml =
        '<div class="progressive-clue-card is-level-4" role="note">' +
          '<div class="progressive-clue-head">' +
            '<h3 class="progressive-clue-title">' + iconBook(19) + '<span>' + escapeHtml(clue.title || 'مثال مشابه يوضّح لك الطريقة') + '</span></h3>' +
            '<span class="badge badge-emerald">مساعدة 4 من 4</span>' +
          '</div>' +
          '<p class="progressive-clue-text">' + formatMathHtml(clue.text || '') + '</p>' +
          exBoxHtml +
        '</div>';
    }

    appEl.innerHTML =
      '<section class="screen">' +
        '<div class="back-row">' +
          '<button type="button" class="back-btn-inline btn-3d-copy" data-back-to-picker>' + iconArrowBack() + '<span>رجوع لكل الأسئلة</span></button>' +
        '</div>' +
        '<div class="problem-statement-card">' +
          '<div class="problem-card-meta">' +
            '<span class="badge badge-purple">' + (lesson.code ? codeSpan(lesson.code) + '<span aria-hidden="true"> | </span>' : '') + escapeHtml(lesson.title) + '</span>' +
            (session.isCustom ? '<span class="badge badge-amber">مسألة من عندك</span>' : '<span class="badge ' + diff.cls + '">' + escapeHtml(diff.label) + '</span>') +
          '</div>' +
          '<p class="problem-statement-text">' + escapeHtml(problem.statement) + '</p>' +
        '</div>' +
        '<div class="stepper-wrap">' +
          '<div class="stepper-head"><span>خطوة ' + escapeHtml(toArabic(stepNum)) + ' من ' + escapeHtml(toArabic(totalSteps)) + '</span><span>' + escapeHtml(toArabic(progressPct)) + '%</span></div>' +
          '<div class="stepper-bar"><div class="stepper-bar-fill" style="width:' + progressPct + '%;"></div></div>' +
          '<div class="stepper-dots">' + dotsHtml + '</div>' +
        '</div>' +
        feedbackHtml +
        helpLadderHtml +
        stepGuidanceHtml +
        '<div class="hint-card' + (hintState.isSmallerHint ? ' is-smaller' : '') + '">' +
          '<div class="hint-card-top">' +
            (hintState.isSmallerHint
              ? '<span class="badge badge-amber">سؤال أبسط يساعدك</span>'
              : '<span class="badge badge-purple">سؤال مساعد — خطوة ' + escapeHtml(toArabic(stepNum)) + '</span>') +
            '<span class="badge badge-muted">بدون كشف الإجابة</span>' +
          '</div>' +
          '<h2 class="hint-question">' + formatMathHtml(hintState.text || '') + '</h2>' +
          inputAreaHtml +
        '</div>' +
        recapHtml +
      '</section>';

    var inp = document.getElementById('hint-answer-input');
    if (inp) inp.focus();
  }

  function renderSolver() {
    var lesson = getLessonById(state.lessonId);
    if (!lesson) return renderHome(buildSummaryIndex(getSafeSummary()));
    if (state.activeSession && state.activeProblem) return renderSolverActive(lesson);
    return renderSolverPicker(lesson);
  }

  function renderPractice() {
    var lesson = getLessonById(state.lessonId);
    if (!lesson) return renderHome(buildSummaryIndex(getSafeSummary()));
    if (!state.practice || state.practice.lessonId !== lesson.id) initPractice(lesson);

    var p = state.practice;
    var qs = Array.isArray(lesson.practice) ? lesson.practice : [];
    if (qs.length === 0) {
      appEl.innerHTML =
        '<section class="screen"><div class="empty-state"><h3>لا توجد أسئلة اختيار من متعدد بعد</h3><p>عد إلى الدرس وابدأ أسئلة التدريب خطوة بخطوة.</p>' +
        '<button type="button" class="btn btn-3d-violet" data-go-lesson="' + escapeHtml(lesson.id) + '">العودة للدرس</button></div></section>';
      return;
    }

    if (p.finished) {
      var total = qs.length;
      var pct = total > 0 ? Math.round((p.score / total) * 100) : 0;
      var starsCount = pct >= 90 ? 3 : (pct >= 65 ? 2 : (pct >= 40 ? 1 : 0));
      var starsStr = '';
      for (var si = 0; si < 3; si++) starsStr += si < starsCount ? '★' : '☆';
      var resMsg = pct >= 80
        ? 'ممتاز يا بطل! مستوى رائع وفهم قوي للدرس!'
        : (pct >= 50
            ? 'أحسنت! شوية تدريب كمان وهتجيب الدرجة الكاملة!'
            : 'بداية حلوة! ارجع لخطوات الشرح والتدريب وجرّب تاني!');

      appEl.innerHTML =
        '<section class="screen">' +
          '<div class="back-row"><button type="button" class="back-btn-inline btn-3d-copy" data-go-lesson="' + escapeHtml(lesson.id) + '">' + iconArrowBack() + '<span>العودة للدرس</span></button></div>' +
          '<div class="celebration-card' + (pct >= 80 ? '' : ' with-hints') + '">' +
            '<div class="stars-row" style="color:var(--gold-500);" aria-label="' + escapeHtml(toArabic(starsCount)) + ' من 3 نجوم">' + starsStr + '</div>' +
            '<div class="score-circle"><span class="score-big">' + escapeHtml(toArabic(p.score)) + ' / ' + escapeHtml(toArabic(total)) + '</span><span class="score-pct">' + escapeHtml(toArabic(pct)) + '%</span></div>' +
            '<h2 class="celebration-title">انتهى التدريب!</h2>' +
            '<p class="celebration-message">' + escapeHtml(resMsg) + '</p>' +
            '<div class="actions-row">' +
              '<button type="button" class="btn btn-3d-gold" data-retry-practice>أعد التدريب</button>' +
              '<button type="button" class="btn btn-3d-violet" data-go-solver="' + escapeHtml(lesson.id) + '">حل مسألة خطوة بخطوة</button>' +
              '<button type="button" class="btn btn-3d-copy" data-go-lesson="' + escapeHtml(lesson.id) + '">العودة للدرس</button>' +
            '</div>' +
          '</div>' +
        '</section>';
      return;
    }

    var q = qs[p.index];
    var qNum = p.index + 1;
    var pctBar = Math.round(((qNum - 1) / qs.length) * 100);
    var letters = ['أ', 'ب', 'ج', 'د'];

    var optionsHtml = (q.options || []).map(function (opt, idx) {
      var isWrong = p.triedWrong.indexOf(idx) !== -1;
      var isCorrect = p.answeredCorrect && idx === q.correctIndex;
      var cls = 'option-btn btn-3d-copy';
      if (isCorrect) cls += ' is-correct';
      else if (isWrong) cls += ' is-wrong';
      var disabled = p.answeredCorrect || isWrong;

      return (
        '<button type="button" class="' + cls + '" data-practice-option="' + idx + '"' + (disabled ? ' disabled' : '') + '>' +
          '<span class="option-letter">' + escapeHtml(letters[idx] || toArabic(idx + 1)) + '</span>' +
          '<span>' + formatMathHtml(opt) + '</span>' +
        '</button>'
      );
    }).join('');

    var hintHtml = '';
    if (p.showHint && !p.answeredCorrect) {
      hintHtml =
        '<div class="practice-hint-box" role="status">' +
          '<div style="margin-bottom:4px;">ولا يهمك! فكّر في السؤال المساعد ده وجرّب تاني:</div>' +
          '<div>' + formatMathHtml(q.hint || 'اقرأ السؤال بهدوء وحاول مرة أخرى؟') + '</div>' +
        '</div>';
    }

    var nextHtml = '';
    if (p.answeredCorrect) {
      var wasFirstTry = p.firstTryCorrect[p.index] === true;
      nextHtml =
        '<div class="feedback-banner feedback-correct" style="margin-top:16px;margin-bottom:12px;" role="status">' +
          '<span class="feedback-icon">✓</span>' +
          '<span>' + escapeHtml(wasFirstTry ? 'أحسنت يا بطل! إجابة صحيحة من أول مرة!' : 'ممتاز إنك كمّلت ووصلت للإجابة الصحيحة!') + '</span>' +
        '</div>' +
        '<button type="button" class="btn btn-3d-violet btn-lg btn-block" data-practice-next>' +
          (qNum < qs.length ? 'السؤال التالي ←' : 'عرض النتيجة النهائية') +
        '</button>';
    }

    appEl.innerHTML =
      '<section class="screen">' +
        '<div class="back-row"><button type="button" class="back-btn-inline btn-3d-copy" data-go-lesson="' + escapeHtml(lesson.id) + '">' + iconArrowBack() + '<span>العودة للدرس</span></button></div>' +
        '<div class="stepper-wrap">' +
          '<div class="stepper-head">' +
            '<span>سؤال ' + escapeHtml(toArabic(qNum)) + ' من ' + escapeHtml(toArabic(qs.length)) + '</span>' +
            '<span class="badge badge-amber">' + (lesson.code ? codeSpan(lesson.code) + '<span aria-hidden="true"> | </span>' : '') + escapeHtml(lesson.title) + '</span>' +
          '</div>' +
          '<div class="stepper-bar"><div class="stepper-bar-fill" style="width:' + Math.max(8, pctBar) + '%;"></div></div>' +
        '</div>' +
        '<div class="practice-card">' +
          '<h2 class="practice-question">' + formatMathHtml(q.question) + '</h2>' +
          '<div class="options-grid">' + optionsHtml + '</div>' +
          hintHtml +
          nextHtml +
        '</div>' +
      '</section>';
  }

  function normalizeStudentSearch(val) {
    if (ENGINE && typeof ENGINE.normalizeStudentKey === 'function') {
      return ENGINE.normalizeStudentKey(val);
    }
    return String(val || '')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function getTeacherStudentsList(fallbackSummary) {
    if (ENGINE && typeof ENGINE.getAllStudentsSummaries === 'function') {
      return ENGINE.getAllStudentsSummaries(getLessons());
    }
    return fallbackSummary ? [fallbackSummary] : [];
  }

  function buildTeacherStudentRowsHtml(students, query, selectedKey, detailsOpen) {
    var normQ = normalizeStudentSearch(query);
    var filtered = normQ
      ? students.filter(function (st) {
          return normalizeStudentSearch(st.studentName || '').indexOf(normQ) !== -1;
        })
      : students.slice();

    if (students.length === 0) {
      return {
        filteredCount: 0,
        html:
          '<tr class="sst-empty-row">' +
            '<td colspan="4">لا يوجد طلاب مسجلون حتى الآن. عندما يدخل أي طالب ويكتب اسمه سيظهر هنا تلقائياً.</td>' +
          '</tr>'
      };
    }

    if (filtered.length === 0) {
      return {
        filteredCount: 0,
        html:
          '<tr class="sst-empty-row">' +
            '<td colspan="4">لا يوجد طالب باسم «' + escapeHtml(query) + '» — جرّبي كتابة جزء من الاسم.</td>' +
          '</tr>'
      };
    }

    var rowsHtml = filtered.map(function (st, idx) {
      var ov = st.overall || {};
      var pct = Number(ov.overallSuccessPct) || 0;
      var stHasData = (ov.totalSessions || 0) > 0 || (ov.totalPracticeRuns || 0) > 0 || (ov.independentSolvedTotal || 0) > 0 || (ov.totalWrongAttempts || 0) > 0 || (ov.totalCorrectAttempts || 0) > 0;
      var badgeCls = pct >= 80 ? 'badge-emerald' : (pct >= 50 ? 'badge-amber' : (stHasData ? 'badge-coral' : 'badge-muted'));
      var stKey = st.key || normalizeStudentSearch(st.studentName || '') || ('student-' + idx);
      var stName = st.studentName || 'طالب بدون اسم';
      var isOpen = detailsOpen && selectedKey === stKey;
      return (
        '<tr class="sst-row' + (isOpen ? ' is-selected' : '') + '">' +
          '<td class="sst-name-cell">' +
            '<span class="sst-avatar-svg" aria-hidden="true">' + svgBrandEmblem(40, 'sstEmblemGrad' + idx) + '</span>' +
            '<span class="sst-name">' + escapeHtml(stName) + '</span>' +
          '</td>' +
          '<td><span class="badge ' + badgeCls + ' sst-pct-badge" dir="ltr" style="unicode-bidi:isolate;">' + escapeHtml(toArabic(pct)) + '%</span></td>' +
          '<td><button type="button" class="btn ' + (isOpen ? 'btn-3d-copy' : 'btn-3d-violet') + ' btn-sm sst-details-btn" data-toggle-student-key="' + escapeHtml(stKey) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-controls="student-full-details">' +
            (isOpen ? 'إخفاء التفاصيل ▲' : 'عرض التفاصيل ▼') +
          '</button></td>' +
          '<td class="sst-delete-cell"><button type="button" class="btn btn-soft-danger btn-sm sst-delete-btn" data-delete-student-key="' + escapeHtml(stKey) + '" data-delete-student-name="' + escapeHtml(stName) + '" aria-label="حذف ' + escapeHtml(stName) + '">' +
            '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>' +
            '<span>حذف</span>' +
          '</button></td>' +
        '</tr>'
      );
    }).join('');

    return {
      filteredCount: filtered.length,
      html: rowsHtml
    };
  }

  function formatStudentCountLabel(filteredCount, totalCount, query) {
    var hasQ = !!normalizeStudentSearch(query);
    if (totalCount === 0) return 'إجمالي الطلاب: 0';
    if (hasQ) return 'عرض ' + toArabic(filteredCount) + ' من ' + toArabic(totalCount);
    return 'إجمالي الطلاب: ' + toArabic(totalCount);
  }

  function updateTeacherSearchResults() {
    var tbody = document.getElementById('teacher-students-tbody');
    var countEl = document.getElementById('teacher-student-count');
    var clearBtn = document.getElementById('teacher-search-clear');
    if (clearBtn) clearBtn.classList.toggle('hidden', !state.teacherSearchQuery);
    if (!tbody) return;
    var studentsList = getTeacherStudentsList(getSafeSummary());
    var rowsRes = buildTeacherStudentRowsHtml(studentsList, state.teacherSearchQuery, state.selectedStudentKey, !!state.showStudentDetails);
    tbody.innerHTML = rowsRes.html;
    if (countEl) {
      countEl.textContent = formatStudentCountLabel(rowsRes.filteredCount, studentsList.length, state.teacherSearchQuery);
    }
  }

  function renderTeacher(summary) {
    if (state.userRole !== 'teacher' || !state.teacherUnlocked) {
      navigate('home');
      return;
    }

    var studentsList = getTeacherStudentsList(summary);
    var selectedSummary = null;
    if (state.showStudentDetails && state.selectedStudentKey) {
      for (var si = 0; si < studentsList.length; si++) {
        if (studentsList[si].key === state.selectedStudentKey) {
          selectedSummary = studentsList[si];
          break;
        }
      }
      if (!selectedSummary) {
        state.selectedStudentKey = null;
        state.showStudentDetails = false;
      }
    }

    var activeSummary = selectedSummary || summary || {};
    var overall = activeSummary.overall || {};
    var allByLesson = Array.isArray(activeSummary.byLesson) ? activeSummary.byLesson : [];

    var filter = state.teacherFilter;
    var visibleLessons = allByLesson.filter(function (bl) {
      if (filter === 'all') return true;
      return bl.lessonId === filter;
    });

    var hasAnyData = (overall.totalSessions || 0) > 0 || (overall.totalPracticeRuns || 0) > 0 || (overall.totalAllAttempts || 0) > 0 || (overall.independentSolvedTotal || 0) > 0 || (overall.totalWrongAttempts || 0) > 0 || (overall.totalCorrectAttempts || 0) > 0;
    var studentDisplayName = activeSummary.studentName || 'بطل الرياضيات';
    var overallSuccessPct = Number(overall.overallSuccessPct) || 0;
    var totalCorrect = Number(overall.totalCorrectAttempts) || 0;
    var totalWrong = Number(overall.totalWrongAttempts) || 0;

    var filterOptions =
      '<option value="all"' + (filter === 'all' ? ' selected' : '') + '>كل الدروس</option>' +
      allByLesson.map(function (bl) {
        return '<option value="' + escapeHtml(bl.lessonId) + '"' + (filter === 'all' ? '' : (bl.lessonId === filter ? ' selected' : '')) + '>' + escapeHtml(bl.title) + '</option>';
      }).join('');

    var contentHtml = '';
    if (!hasAnyData) {
      contentHtml =
        '<div class="empty-state">' +
          svgEmptyClipboard() +
          '<h3>لا توجد محاولات مسجلة حتى الآن يا ' + escapeHtml(studentDisplayName) + '</h3>' +
          '<p>ابدأ بحل التدريب أو الاختبار في أي درس، وسيظهر لك هنا ملخص كامل للصح والخطأ ونسبة النجاح ومدى إتقانك لكل درس.</p>' +
          '<button type="button" class="btn btn-3d-violet" data-go-home>الذهاب للرئيسية</button>' +
        '</div>';
    } else {
      contentHtml = visibleLessons.map(function (bl) {
        var masteryLvl = bl.masteryLevel || (bl.mastered ? 'mastered' : 'not_started');
        var masteryLbl = bl.masteryLabel || (bl.mastered ? 'متقن' : 'قيد التدريب');
        var masteryBadge = masteryLvl === 'mastered'
          ? '<span class="badge badge-emerald">' + iconCheckCircle(14) + '<span>' + escapeHtml(masteryLbl) + '</span></span>'
          : (masteryLvl === 'progressing'
              ? '<span class="badge badge-amber">' + escapeHtml(masteryLbl) + '</span>'
              : (masteryLvl === 'needs_review'
                  ? '<span class="badge badge-coral">' + escapeHtml(masteryLbl) + '</span>'
                  : '<span class="badge badge-muted">' + escapeHtml(masteryLbl) + '</span>'));

        var lessonCorrect = Number(bl.correctAttempts) || 0;
        var lessonWrong = Number(bl.wrongAttemptsTotal !== undefined ? bl.wrongAttemptsTotal : bl.wrongAttempts) || 0;
        var lessonSuccessPct = Number(bl.successPct) || 0;

        var wrongSteps = Array.isArray(bl.wrongSteps) ? bl.wrongSteps : [];
        var wrongStepsHtml = wrongSteps.length > 0
          ? '<ul class="wrong-steps-list">' +
              wrongSteps.map(function (ws) {
                var wc = Number(ws.wrongCount) || 0;
                var wcLabel = wc === 1 ? 'خطأ واحد' : (wc === 2 ? 'خطآن' : toArabic(wc) + ' أخطاء');
                return (
                  '<li class="wrong-step-item">' +
                    '<div><strong>' + formatMathHtml(ws.problemStatement || ws.problemId || '') + '</strong>' +
                    '<div style="font-size:0.88rem;color:var(--ink-soft);">خطوة ' + escapeHtml(toArabic(ws.hintOrder)) + ': ' + formatMathHtml(ws.hintQuestion || '') + '</div></div>' +
                    '<span class="badge badge-coral">' + escapeHtml(wcLabel) + '</span>' +
                  '</li>'
                );
              }).join('') +
            '</ul>'
          : '<p class="page-subtitle" style="color:var(--emerald-dark);font-weight:700;">لا توجد خطوات خاطئة مسجلة في هذا الدرس.</p>';

        var sessions = Array.isArray(bl.sessions) ? bl.sessions.slice() : [];
        var sessionsHtml = sessions.length > 0
          ? sessions.map(function (s, sIdx) {
              var attempts = Array.isArray(s.attempts) ? s.attempts : [];
              var statusChip = s.completed
                ? (s.solvedAlone
                    ? '<span class="badge badge-emerald">وحدك</span>'
                    : '<span class="badge badge-amber">بمساعدة خطوات الحل</span>')
                : '<span class="badge badge-muted">غير مكتملة</span>';

              var attemptsTableHtml = attempts.length > 0
                ? '<div class="attempts-table-wrap"><table class="attempts-table"><thead><tr><th>الخطوة</th><th>السؤال المساعد</th><th>إجابة الطالب</th><th>النتيجة</th><th>سؤال أبسط؟</th></tr></thead><tbody>' +
                    attempts.map(function (a) {
                      return (
                        '<tr>' +
                          '<td>' + escapeHtml(toArabic(a.hintOrder)) + '</td>' +
                          '<td>' + formatMathHtml(a.hintQuestion || '') + '</td>' +
                          '<td>' + (String(a.answer || '').indexOf('/') !== -1 ? formatMathHtml(a.answer) : formatSymbolDisplay(a.answer)) + '</td>' +
                          '<td>' + (a.correct ? '<span class="badge badge-emerald">✓ صحيح</span>' : '<span class="badge badge-coral">↺ خطأ</span>') + '</td>' +
                          '<td>' + (a.usedSmallerVersion ? '<span class="badge badge-amber">نعم</span>' : 'لا') + '</td>' +
                        '</tr>'
                      );
                    }).join('') +
                  '</tbody></table></div>'
                : '<p class="page-subtitle">لم يتم تسجيل محاولات في هذه الجلسة.</p>';

              return (
                '<details class="session-log-item"' + (sIdx === 0 ? ' open' : '') + '>' +
                  '<summary class="session-log-summary">' +
                    '<span>' + formatMathHtml(s.problemStatement || s.problemId || 'مسألة') + (s.isCustom ? ' <span class="badge badge-amber">مخصصة</span>' : '') + '</span>' +
                    statusChip +
                  '</summary>' +
                  '<div class="session-log-body">' +
                    '<div class="session-meta-row">' +
                      '<span>' + escapeHtml(formatDateTime(s.completedAt || s.startedAt)) + '</span>' +
                      '<span aria-hidden="true">|</span><span>خطوات المساعدة: <strong>' + escapeHtml(toArabic(s.hintsUsed || 0)) + '</strong></span>' +
                      '<span aria-hidden="true">|</span><span>المحاولات: <strong>' + escapeHtml(toArabic(attempts.length)) + '</strong></span>' +
                    '</div>' +
                    attemptsTableHtml +
                  '</div>' +
                '</details>'
              );
            }).join('')
          : '<p class="page-subtitle">لا توجد جلسات حل مسائل لهذا الدرس بعد.</p>';

        var fullLesson = getLessonById(bl.lessonId);
        var lessonCodeBadge = fullLesson && fullLesson.code
          ? '<span class="number-circle number-circle-sm">' + escapeHtml(fullLesson.code) + '</span>'
          : '';
        var indSolved = Number(bl.independentSolvedCount) || 0;
        var indTotal = Number(bl.independentTotal) || (fullLesson && Array.isArray(fullLesson.independentQuestions) ? fullLesson.independentQuestions.length : 5);
        var indWrongArr = Array.isArray(bl.independentWrong) ? bl.independentWrong : [];
        var indWrongHtml = indWrongArr.length > 0
          ? '<ul class="teacher-ind-wrong-list">' +
              indWrongArr.map(function (iw) {
                var wCount = Number(iw.wrongCount || iw.attemptsCount || 1);
                var wLbl = wCount === 1 ? 'خطأ واحد' : (wCount === 2 ? 'خطآن' : toArabic(wCount) + ' أخطاء');
                return '<li class="teacher-ind-wrong-item"><span>' + formatMathHtml(iw.statement || iw.questionId || '') + '</span><span class="badge badge-coral">' + escapeHtml(wLbl) + '</span></li>';
              }).join('') +
            '</ul>'
          : '';
        var indSectionHtml =
          '<div class="teacher-ind-box">' +
            '<div class="teacher-ind-head">' +
              '<span>الاختبار (تحدّي مستقل)</span>' +
              '<span class="badge badge-pink">' + escapeHtml(toArabic(indSolved)) + ' / ' + escapeHtml(toArabic(indTotal)) + ' محلولة</span>' +
            '</div>' +
            '<div style="font-size:0.88rem;color:var(--ink-soft);font-weight:700;">محاولات: ' + escapeHtml(toArabic(bl.independentAttempts || 0)) + (indWrongArr.length === 0 ? ' — لا توجد أخطاء مسجلة.' : '') + '</div>' +
            indWrongHtml +
          '</div>';
        return (
          '<article class="teacher-lesson-card">' +
            '<div class="teacher-lesson-head">' +
              '<div><h2 class="teacher-lesson-title">' + lessonCodeBadge + '<span>' + escapeHtml(bl.title) + '</span></h2>' +
              '<p class="teacher-lesson-reason">' + escapeHtml(bl.unit || '') + (bl.masteryReason ? ' | ' + escapeHtml(bl.masteryReason) : '') + '</p></div>' +
              masteryBadge +
            '</div>' +
            '<div class="lesson-mastery-bar-wrap">' +
              '<div class="lesson-mastery-meta">' +
                '<span>مدى الإتقان: <strong>' + escapeHtml(masteryLbl) + '</strong></span>' +
                '<span>نسبة النجاح: <strong dir="ltr" style="unicode-bidi:isolate;">' + escapeHtml(toArabic(lessonSuccessPct)) + '%</strong></span>' +
              '</div>' +
              '<div class="stepper-bar"><div class="stepper-bar-fill" style="width:' + Math.max(0, Math.min(100, lessonSuccessPct)) + '%;"></div></div>' +
            '</div>' +
            '<div class="teacher-mini-metrics">' +
              '<div class="t-metric"><div class="t-metric-val" style="color:var(--emerald-600);">' + escapeHtml(toArabic(lessonCorrect)) + '</div><div class="t-metric-lbl">إجابات صحيحة</div></div>' +
              '<div class="t-metric"><div class="t-metric-val" style="color:var(--coral-700);">' + escapeHtml(toArabic(lessonWrong)) + '</div><div class="t-metric-lbl">إجابات خاطئة</div></div>' +
              '<div class="t-metric"><div class="t-metric-val">' + escapeHtml(toArabic(indSolved)) + ' / ' + escapeHtml(toArabic(indTotal)) + '</div><div class="t-metric-lbl">الاختبار (5)</div></div>' +
              '<div class="t-metric"><div class="t-metric-val">' + escapeHtml(toArabic(bl.solvedAloneCount || 0)) + '</div><div class="t-metric-lbl">حلول مستقلة</div></div>' +
            '</div>' +
            indSectionHtml +
            '<h3 class="teacher-subhead">الخطوات التي تكرر فيها الخطأ</h3>' + wrongStepsHtml +
            '<h3 class="teacher-subhead">سجل الجلسات والمحاولات</h3>' + sessionsHtml +
          '</article>'
        );
      }).join('');
    }

    var detailsOpen = !!(state.showStudentDetails && selectedSummary);
    var searchQuery = state.teacherSearchQuery || '';
    var rowsResult = buildTeacherStudentRowsHtml(studentsList, searchQuery, state.selectedStudentKey, detailsOpen);
    var countText = formatStudentCountLabel(rowsResult.filteredCount, studentsList.length, searchQuery);

    var searchToolbarHtml =
      '<div class="teacher-search-bar no-print">' +
        '<div class="teacher-search-input-wrap">' +
          '<svg class="teacher-search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' +
          '<input id="teacher-student-search" type="search" class="text-input teacher-search-input" value="' + escapeHtml(searchQuery) + '" placeholder="ابحثي عن طالب بالاسم..." autocomplete="off" dir="auto" aria-label="البحث عن طالب بالاسم">' +
          '<button type="button" id="teacher-search-clear" class="teacher-search-clear-btn' + (searchQuery ? '' : ' hidden') + '" aria-label="مسح البحث" title="مسح البحث">×</button>' +
        '</div>' +
        '<span id="teacher-student-count" class="badge badge-purple teacher-count-badge">' + escapeHtml(countText) + '</span>' +
      '</div>';

    var summaryTableHtml =
      '<div class="student-summary-table-card">' +
        searchToolbarHtml +
        '<div class="student-summary-table-wrap">' +
          '<table class="student-summary-table">' +
            '<thead><tr><th>اسم الطالب</th><th>نسبة النجاح</th><th>التفاصيل</th><th>حذف</th></tr></thead>' +
            '<tbody id="teacher-students-tbody">' + rowsResult.html + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';

    var fullDetailsHtml = detailsOpen
      ? '<div id="student-full-details" class="student-full-details">' +
          '<div class="student-profile-card">' +
            '<div class="student-profile-main">' +
              '<div class="student-profile-avatar-svg">' + svgBrandEmblem(66, 'profEmblemGrad') + '</div>' +
              '<div>' +
                '<div class="student-profile-kicker">اسم الطالب</div>' +
                '<h2 class="student-profile-name">' + escapeHtml(studentDisplayName) + '</h2>' +
              '</div>' +
            '</div>' +
            '<div class="student-profile-side">' +
              '<div class="success-ring-pill">' +
                '<div class="success-ring-val">' + escapeHtml(toArabic(overallSuccessPct)) + '%</div>' +
                '<div class="success-ring-lbl">نسبة النجاح</div>' +
              '</div>' +
              '<button type="button" class="btn btn-soft-danger btn-sm" data-delete-student-key="' + escapeHtml(selectedSummary.key) + '" data-delete-student-name="' + escapeHtml(studentDisplayName) + '">حذف الطالب</button>' +
            '</div>' +
          '</div>' +
          '<div class="kpi-grid">' +
            '<div class="kpi-card accent-emerald"><div class="kpi-val">' + escapeHtml(toArabic(totalCorrect)) + '</div><div class="kpi-label">إجمالي الإجابات الصحيحة</div></div>' +
            '<div class="kpi-card accent-gold"><div class="kpi-val">' + escapeHtml(toArabic(totalWrong)) + '</div><div class="kpi-label">إجمالي الإجابات الخاطئة</div></div>' +
            '<div class="kpi-card accent-purple"><div class="kpi-val">' + escapeHtml(toArabic(overall.masteredCount || 0)) + ' / ' + escapeHtml(toArabic(overall.totalSeededLessons || 77)) + '</div><div class="kpi-label">الدروس المتقنة</div></div>' +
            '<div class="kpi-card accent-pink"><div class="kpi-val">' + escapeHtml(toArabic(overall.independentSolvedTotal || 0)) + '</div><div class="kpi-label">أسئلة الاختبار المكتملة</div></div>' +
          '</div>' +
          '<div class="teacher-toolbar">' +
            '<div class="teacher-filter-group"><label for="teacher-lesson-filter" style="font-weight:800;">عرض:</label><select id="teacher-lesson-filter" class="teacher-select">' + filterOptions + '</select></div>' +
            '<div class="teacher-actions">' +
              '<button type="button" class="btn btn-3d-emerald btn-sm" id="print-summary-btn">طباعة الملخص</button>' +
              '<button type="button" class="btn btn-soft-danger btn-sm" id="clear-data-btn"' + (!hasAnyData ? ' disabled' : '') + '>مسح البيانات</button>' +
            '</div>' +
          '</div>' +
          contentHtml +
        '</div>'
      : '';

    var cloudConfigured = CLOUD && typeof CLOUD.isConfigured === 'function' && CLOUD.isConfigured();
    var cloudPillHtml = '';
    if (!cloudConfigured) {
      cloudPillHtml =
        '<div class="teacher-cloud-bar is-offline no-print">' +
          '<span><strong>وضع محلي:</strong> المزامنة السحابية غير مفعّلة بعد — تظهر حالياً نتائج هذا الجهاز فقط.</span>' +
        '</div>';
    } else if (state.cloudSyncStatus === 'loading') {
      cloudPillHtml =
        '<div class="teacher-cloud-bar is-loading no-print">' +
          '<span>جاري تحديث قائمة الطلاب من السحابة...</span>' +
        '</div>';
    } else if (state.cloudSyncStatus === 'error') {
      cloudPillHtml =
        '<div class="teacher-cloud-bar is-error no-print">' +
          '<span>' + escapeHtml(state.cloudSyncError || 'تعذّر الاتصال بالسحابة حالياً.') + '</span>' +
          '<button type="button" class="btn btn-3d-copy btn-sm" id="teacher-cloud-refresh-btn">إعادة المحاولة ↻</button>' +
        '</div>';
    } else {
      var syncTime = state.cloudLastSyncAt
        ? formatDateTime(state.cloudLastSyncAt)
        : '';
      cloudPillHtml =
        '<div class="teacher-cloud-bar is-ok no-print">' +
          '<span><strong>متصل بالسحابة</strong> — تظهر نتائج جميع الطلاب من أجهزتهم' + (syncTime ? ' (آخر تحديث: ' + escapeHtml(syncTime) + ')' : '') + '</span>' +
          '<button type="button" class="btn btn-3d-violet btn-sm" id="teacher-cloud-refresh-btn">تحديث القائمة ↻</button>' +
        '</div>';
    }

    appEl.innerHTML =
      '<section class="screen">' +
        '<div class="print-only-header"><h1>ملخص الطلاب — ذاكرتي الرياضية الذكية (SMART MATH MEMORY)</h1><p>اسم الطالب: ' + escapeHtml(studentDisplayName) + ' | تاريخ الطباعة: ' + escapeHtml(formatDateTime(new Date().toISOString())) + ' | حقوق الملكية للمعلمة هناء علي محمود</p></div>' +
        '<div class="teacher-unlocked-topbar no-print">' +
          '<button type="button" class="back-btn-inline btn-3d-copy" data-go-home>' + iconArrowBack() + '<span>العودة للرئيسية</span></button>' +
          '<button type="button" class="btn btn-3d-pink btn-sm" id="lock-teacher-btn">خروج / تبديل المستخدم</button>' +
        '</div>' +
        '<div class="section-header-row"><div><h1 class="page-title">ملخص الطلاب</h1><p class="page-subtitle">ابحثي عن أي طالب بالاسم، اضغطي «عرض التفاصيل» لمشاهدة التقرير الكامل، أو احذفي أي اسم غير مطلوب.</p></div></div>' +
        cloudPillHtml +
        summaryTableHtml +
        fullDetailsHtml +
      '</section>';
  }

  function renderModal() {
    if (!state.modal) {
      modalRootEl.innerHTML = '';
      return;
    }
    if (state.modal.type === 'lightbox') {
      var pages = Array.isArray(state.modal.pages) ? state.modal.pages : [];
      var idx = Math.max(0, Math.min(pages.length - 1, Number(state.modal.index) || 0));
      var cur = pages[idx] || {};
      var caption = cur.caption || ('صفحة ' + toArabic(idx + 1));
      var hasMulti = pages.length > 1;
      modalRootEl.innerHTML =
        '<div class="lightbox-backdrop" role="dialog" aria-modal="true" aria-labelledby="lightbox-title-id" data-modal-backdrop>' +
          '<div class="lightbox-dialog">' +
            '<div class="lightbox-head">' +
              '<div class="lightbox-title-group">' +
                '<h2 id="lightbox-title-id" class="lightbox-title">' + escapeHtml(caption) + '</h2>' +
                '<div class="lightbox-counter">' + escapeHtml(state.modal.lessonTitle || '') + (hasMulti ? ' | صفحة ' + escapeHtml(toArabic(idx + 1)) + ' من ' + escapeHtml(toArabic(pages.length)) : '') + '</div>' +
              '</div>' +
              '<button type="button" class="icon-btn btn-3d-close" id="lightbox-close-btn" aria-label="إغلاق الصورة">' +
                '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18"></path><path d="M6 6l12 12"></path></svg>' +
              '</button>' +
            '</div>' +
            '<div class="lightbox-img-wrap">' +
              '<img src="' + escapeHtml(cur.src || '') + '" alt="' + escapeHtml(caption) + '" class="lightbox-img">' +
            '</div>' +
            (hasMulti
              ? '<div class="lightbox-footer">' +
                  '<button type="button" class="btn btn-3d-violet btn-sm" data-lightbox-prev' + (idx === 0 ? ' disabled' : '') + '>→ الصفحة السابقة</button>' +
                  '<button type="button" class="btn btn-3d-violet btn-sm" data-lightbox-next' + (idx >= pages.length - 1 ? ' disabled' : '') + '>الصفحة التالية ←</button>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>';
      var lbClose = document.getElementById('lightbox-close-btn');
      if (lbClose) lbClose.focus();
      return;
    }
    if (state.modal.type === 'confirm-delete-student') {
      modalRootEl.innerHTML =
        '<div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title-id" data-modal-backdrop>' +
          '<div class="modal-card">' +
            '<h2 id="modal-title-id" class="modal-title">تأكيد حذف الطالب</h2>' +
            '<p class="modal-body">هل أنتِ متأكدة من حذف الطالب <strong>«' + escapeHtml(state.modal.studentName || '') + '»</strong> وجميع محاولاته ونتائجه نهائياً من هذا الجهاز؟</p>' +
            '<div class="actions-row">' +
              '<button type="button" class="btn btn-soft-danger" id="confirm-delete-student-yes">نعم، احذف الطالب</button>' +
              '<button type="button" class="btn btn-3d-copy" id="confirm-delete-student-no">إلغاء</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      var cancelDelBtn = document.getElementById('confirm-delete-student-no');
      if (cancelDelBtn) cancelDelBtn.focus();
      return;
    }
    if (state.modal.type === 'confirm-clear') {
      var targetLabel = state.selectedStudentKey ? 'هذا الطالب' : 'هذا الجهاز';
      modalRootEl.innerHTML =
        '<div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title-id" data-modal-backdrop>' +
          '<div class="modal-card">' +
            '<h2 id="modal-title-id" class="modal-title">تأكيد مسح البيانات</h2>' +
            '<p class="modal-body">هل أنتِ متأكدة من مسح جميع الجلسات ونتائج التدريب والاختبار الخاصة بـ ' + targetLabel + '؟ سيبقى اسم الطالب محفوظاً.</p>' +
            '<div class="actions-row">' +
              '<button type="button" class="btn btn-soft-danger" id="confirm-clear-yes">نعم، امسح البيانات</button>' +
              '<button type="button" class="btn btn-3d-copy" id="confirm-clear-no">إلغاء</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      var cancelBtn = document.getElementById('confirm-clear-no');
      if (cancelBtn) cancelBtn.focus();
    }
  }

  function render() {
    if (!DATA || !ENGINE) {
      renderLoadError();
      return;
    }
    syncHeaderUI();
    syncSfxButtonUI();
    renderStudentBar();
    var summary = getSafeSummary();
    var summaryIndex = buildSummaryIndex(summary);
    renderSidebar(summaryIndex);

    if (state.screen === 'home') renderHome(summaryIndex);
    else if (state.screen === 'term') renderTermOverview(summaryIndex);
    else if (state.screen === 'unit') renderUnitOverview(summaryIndex);
    else if (state.screen === 'lesson') renderLesson(summaryIndex);
    else if (state.screen === 'solver') renderSolver();
    else if (state.screen === 'practice') renderPractice();
    else if (state.screen === 'teacher') renderTeacher(summary);
    else renderHome(summaryIndex);

    if (state.screen === 'lesson') {
      bindLessonAudioPlayer();
    }
    renderModal();
  }

  /* -------------------- Actions -------------------- */

  function startProblem(lesson, problem, isCustom) {
    state.activeProblem = problem;
    state.activeSession = ENGINE.createSession(lesson.id, problem, { isCustom: !!isCustom });
    state.feedback = null;
    saveCurrentSession();
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function submitAnswer(rawAnswer) {
    var lesson = getLessonById(state.lessonId);
    if (!lesson || !state.activeSession || !state.activeProblem) return;

    var res = ENGINE.submitHintAnswer(state.activeSession, state.activeProblem, rawAnswer);
    if (res.emptyInput) {
      state.feedback = { type: 'empty', message: res.message || 'اكتب إجابتك الأول يا بطل قبل ما نكمّل' };
      render();
      return;
    }

    state.activeSession = res.session || state.activeSession;
    saveCurrentSession();

    if (res.correct) state.feedback = { type: 'correct', message: res.message || 'أحسنت يا بطل!' };
    else if (res.showSmallerHint || res.isSmallerHint) state.feedback = { type: 'smaller', message: res.message || 'جرب السؤال الأبسط ده!' };
    else state.feedback = { type: 'retry', message: res.message || 'محاولة جميلة! جرّب مرة تانية بهدوء.' };

    render();

    if (SFX) {
      if (res.finished) {
        if (SFX.playComplete) SFX.playComplete();
        var celebEl = document.querySelector('.celebration-card');
        if (SFX.burstConfetti) SFX.burstConfetti(celebEl || appEl);
        if (celebEl && SFX.pulseSuccess) SFX.pulseSuccess(celebEl);
      } else if (res.correct) {
        if (SFX.playCorrect) SFX.playCorrect();
        var fbOk = document.querySelector('.feedback-banner');
        var hcOk = document.querySelector('.hint-card');
        if (SFX.burstConfetti) SFX.burstConfetti(hcOk || fbOk || appEl);
        if (fbOk && SFX.pulseSuccess) SFX.pulseSuccess(fbOk);
      } else {
        if (SFX.playWrong) SFX.playWrong();
        var hcErr = document.querySelector('.hint-card');
        if (hcErr && SFX.shakeWrong) SFX.shakeWrong(hcErr);
        var clueEl = document.querySelector('.progressive-clue-card, .step-guidance-card');
        if (clueEl && SFX.pulseHint) SFX.pulseHint(clueEl);
        if (SFX.playHint) setTimeout(function () { SFX.playHint(); }, 190);
      }
    }
  }

  function handleCustomSubmit(formEl) {
    var lesson = getLessonById(state.lessonId);
    if (!lesson || !lesson.customTemplate) return;

    var rawParams = {};
    var fields = lesson.customTemplate.fields || [];
    for (var i = 0; i < fields.length; i++) {
      var name = fields[i].name;
      var inputEl = formEl.elements[name];
      rawParams[name] = inputEl ? inputEl.value : '';
    }
    state.customValuesByLesson[lesson.id] = rawParams;

    var built = ENGINE.buildCustomProblem(lesson.customTemplate.type, rawParams);
    if (!built || built.error) {
      state.customError = (built && built.error) || 'من فضلك تأكد من صحة الأرقام المدخلة.';
      render();
      return;
    }

    state.customError = null;
    startProblem(lesson, built, true);
  }

  function handlePracticeOption(idx) {
    var lesson = getLessonById(state.lessonId);
    var p = state.practice;
    if (!lesson || !p || p.finished || p.answeredCorrect) return;
    var q = lesson.practice[p.index];
    if (!q) return;

    var wasCorrect = idx === q.correctIndex;
    if (wasCorrect) {
      if (p.firstTryCorrect[p.index] === null) {
        p.firstTryCorrect[p.index] = true;
        p.firstSelectedIndices[p.index] = idx;
      }
      p.answeredCorrect = true;
      p.selectedCorrectIndex = idx;
      p.showHint = false;
    } else {
      if (p.firstTryCorrect[p.index] === null) {
        p.firstTryCorrect[p.index] = false;
        p.firstSelectedIndices[p.index] = idx;
      }
      if (p.triedWrong.indexOf(idx) === -1) p.triedWrong.push(idx);
      p.showHint = true;
    }
    render();
    if (SFX) {
      if (wasCorrect) {
        if (SFX.playCorrect) SFX.playCorrect();
        var pOkEl = document.querySelector('.option-btn.is-correct');
        if (SFX.burstConfetti) SFX.burstConfetti(pOkEl || appEl);
        if (pOkEl && SFX.pulseSuccess) SFX.pulseSuccess(pOkEl);
      } else {
        if (SFX.playWrong) SFX.playWrong();
        var pCard = document.querySelector('.practice-card');
        if (pCard && SFX.shakeWrong) SFX.shakeWrong(pCard);
        if (SFX.playHint) setTimeout(function () { SFX.playHint(); }, 190);
      }
    }
  }

  /* -------------------- Event Listeners -------------------- */

  headerBackBtn.addEventListener('click', handleBackAction);
  headerBrandBtn.addEventListener('click', function () { navigate('home', null, { closeDrawer: true }); });
  headerHomeBtn.addEventListener('click', function () { navigate('home', null, { closeDrawer: true }); });
  headerTeacherBtn.addEventListener('click', function () { navigate('teacher', null, { closeDrawer: true }); });
  if (sidebarTeacherBtn) sidebarTeacherBtn.addEventListener('click', function () { navigate('teacher', null, { closeDrawer: true }); });
  if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', function () { setSidebarOpen(!state.sidebarOpen); });
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', function () { setSidebarOpen(false); });
  if (sidebarBackdropEl) sidebarBackdropEl.addEventListener('click', function () { setSidebarOpen(false); });
  var sfxToggleBtn = document.getElementById('sfx-toggle-btn');
  if (sfxToggleBtn) {
    sfxToggleBtn.addEventListener('click', function () {
      if (SFX && typeof SFX.toggleMute === 'function') {
        SFX.toggleMute();
      }
      syncSfxButtonUI();
    });
  }

  if (sidebarTreeEl) {
    sidebarTreeEl.addEventListener('click', function (e) {
      var target = e.target;

      if (target.closest('[data-sidebar-home]')) {
        navigate('home', null, { closeDrawer: true });
        return;
      }

      var termBtn = target.closest('[data-sidebar-term]');
      if (termBtn) {
        var term = Number(termBtn.getAttribute('data-sidebar-term')) === 2 ? 2 : 1;
        var isAlreadyTermView = state.screen === 'term' && Number(state.activeTerm) === term;
        if (state.expandedTerms[term] && isAlreadyTermView) {
          state.expandedTerms[term] = false;
          renderSidebar(buildSummaryIndex(getSafeSummary()));
        } else {
          state.expandedTerms[term] = true;
          navigate('term', null, { term: term });
        }
        return;
      }

      var unitBtn = target.closest('[data-sidebar-unit]');
      if (unitBtn) {
        var unitId = unitBtn.getAttribute('data-sidebar-unit');
        var isAlreadyUnitView = state.screen === 'unit' && state.activeUnitId === unitId;
        if (state.expandedUnits[unitId] && isAlreadyUnitView) {
          state.expandedUnits[unitId] = false;
          renderSidebar(buildSummaryIndex(getSafeSummary()));
        } else {
          state.expandedUnits[unitId] = true;
          navigate('unit', null, { unitId: unitId });
        }
        return;
      }

      var lessonBtn = target.closest('[data-sidebar-lesson]');
      if (lessonBtn) {
        navigate('lesson', lessonBtn.getAttribute('data-sidebar-lesson'), { closeDrawer: true });
      }
    });
  }

  appEl.addEventListener('click', function (e) {
    var target = e.target;

    var openTermBtn = target.closest('[data-open-term]');
    if (openTermBtn) {
      navigate('term', null, { term: Number(openTermBtn.getAttribute('data-open-term')) });
      return;
    }

    var openUnitBtn = target.closest('[data-open-unit]');
    if (openUnitBtn) {
      navigate('unit', null, { unitId: openUnitBtn.getAttribute('data-open-unit') });
      return;
    }

    var openLessonBtn = target.closest('[data-open-lesson]');
    if (openLessonBtn) {
      navigate('lesson', openLessonBtn.getAttribute('data-open-lesson'));
      return;
    }

    if (target.closest('[data-go-home]')) {
      navigate('home');
      return;
    }

    var goLessonBtn = target.closest('[data-go-lesson]');
    if (goLessonBtn) {
      navigate('lesson', goLessonBtn.getAttribute('data-go-lesson'));
      return;
    }

    var goSolverBtn = target.closest('[data-go-solver]');
    if (goSolverBtn) {
      navigate('solver', goSolverBtn.getAttribute('data-go-solver'));
      return;
    }

    var goPracticeBtn = target.closest('[data-go-practice]');
    if (goPracticeBtn) {
      navigate('practice', goPracticeBtn.getAttribute('data-go-practice'), { restart: true });
      return;
    }

    var modeBtn = target.closest('[data-solver-mode]');
    if (modeBtn) {
      state.solverMode = modeBtn.getAttribute('data-solver-mode');
      state.customError = null;
      render();
      return;
    }

    var pickProbBtn = target.closest('[data-pick-problem]');
    if (pickProbBtn) {
      var lesson = getLessonById(state.lessonId);
      if (lesson && Array.isArray(lesson.problems)) {
        var pid = pickProbBtn.getAttribute('data-pick-problem');
        for (var i = 0; i < lesson.problems.length; i++) {
          if (lesson.problems[i].id === pid) {
            startProblem(lesson, lesson.problems[i], false);
            return;
          }
        }
      }
      return;
    }

    if (target.closest('[data-back-to-picker]')) {
      state.activeProblem = null;
      state.activeSession = null;
      state.feedback = null;
      render();
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    var symBtn = target.closest('[data-symbol-answer]');
    if (symBtn) {
      submitAnswer(symBtn.getAttribute('data-symbol-answer'));
      return;
    }

    var lbBtn = target.closest('[data-open-lightbox]');
    if (lbBtn) {
      var lbLesson = getLessonById(state.lessonId);
      var lbPages = getLessonBookPages(lbLesson);
      if (lbPages.length > 0) {
        state.modal = {
          type: 'lightbox',
          pages: lbPages,
          index: Number(lbBtn.getAttribute('data-open-lightbox')) || 0,
          lessonTitle: lbLesson ? lbLesson.title : ''
        };
        renderModal();
      }
      return;
    }

    var indSymBtn = target.closest('[data-ind-symbol]');
    if (indSymBtn) {
      submitIndependentAnswer(indSymBtn.getAttribute('data-ind-qid'), indSymBtn.getAttribute('data-ind-symbol'));
      return;
    }

    var optBtn = target.closest('[data-practice-option]');
    if (optBtn) {
      handlePracticeOption(Number(optBtn.getAttribute('data-practice-option')));
      return;
    }

    if (target.closest('[data-practice-next]')) {
      var pLesson = getLessonById(state.lessonId);
      var p = state.practice;
      if (pLesson && p) {
        if (p.index + 1 < (pLesson.practice || []).length) {
          p.index++;
          p.triedWrong = [];
          p.showHint = false;
          p.answeredCorrect = false;
          p.selectedCorrectIndex = null;
        } else {
          finishPractice(pLesson);
        }
        render();
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    if (target.closest('[data-retry-practice]')) {
      var rLesson = getLessonById(state.lessonId);
      if (rLesson) {
        initPractice(rLesson);
        render();
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    var toggleStudentBtn = target.closest('[data-toggle-student-key]');
    if (toggleStudentBtn) {
      var clickedKey = toggleStudentBtn.getAttribute('data-toggle-student-key');
      if (state.showStudentDetails && state.selectedStudentKey === clickedKey) {
        state.showStudentDetails = false;
        state.selectedStudentKey = null;
      } else {
        state.selectedStudentKey = clickedKey;
        state.showStudentDetails = true;
        state.teacherFilter = 'all';
      }
      render();
      if (state.showStudentDetails) {
        var detailsEl = document.getElementById('student-full-details');
        if (detailsEl && detailsEl.scrollIntoView) {
          detailsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      return;
    }

    var deleteStudentBtn = target.closest('[data-delete-student-key]');
    if (deleteStudentBtn) {
      state.modal = {
        type: 'confirm-delete-student',
        studentKey: deleteStudentBtn.getAttribute('data-delete-student-key'),
        studentName: deleteStudentBtn.getAttribute('data-delete-student-name') || ''
      };
      renderModal();
      return;
    }

    if (target.closest('#teacher-search-clear')) {
      state.teacherSearchQuery = '';
      var searchEl = document.getElementById('teacher-student-search');
      if (searchEl) {
        searchEl.value = '';
        searchEl.focus();
      }
      updateTeacherSearchResults();
      return;
    }

    if (target.closest('#print-summary-btn')) {
      window.print();
      return;
    }

    if (target.closest('[data-change-student-name]')) {
      setSidebarOpen(false);
      openStudentGate(getSavedStudentName(), 'student');
      return;
    }

    if (target.closest('#teacher-cloud-refresh-btn')) {
      syncCloudStudentsForTeacher(true);
      return;
    }

    if (target.closest('[data-open-teacher-summary]')) {
      navigate('teacher', null, { closeDrawer: true });
      return;
    }

    if (target.closest('[data-switch-role]') || target.closest('#lock-teacher-btn')) {
      setSidebarOpen(false);
      state.userRole = null;
      state.teacherUnlocked = false;
      state.showStudentDetails = false;
      syncRoleUI();
      openStudentGate('', 'choose');
      return;
    }

    if (target.closest('#clear-data-btn')) {
      state.modal = { type: 'confirm-clear' };
      renderModal();
    }
  });

  function submitIndependentAnswer(qid, rawAnswer) {
    var lesson = getLessonById(state.lessonId);
    if (!lesson || !Array.isArray(lesson.independentQuestions)) return;
    var q = null;
    for (var i = 0; i < lesson.independentQuestions.length; i++) {
      if (lesson.independentQuestions[i].id === qid) { q = lesson.independentQuestions[i]; break; }
    }
    if (!q) return;

    var trimmed = String(rawAnswer === null || rawAnswer === undefined ? '' : rawAnswer).trim();
    if (!trimmed) {
      state.independentFeedback[qid] = { ok: false, message: 'اكتب إجابتك الأول يا بطل قبل التحقق!' };
      render();
      return;
    }

    var ok = typeof ENGINE.checkIndependentAnswer === 'function'
      ? !!ENGINE.checkIndependentAnswer(q, trimmed)
      : (ENGINE.checkAnswer ? !!ENGINE.checkAnswer(q, trimmed) : false);

    if (typeof ENGINE.saveIndependentAttempt === 'function') {
      try {
        ENGINE.saveIndependentAttempt(lesson.id, q, trimmed, ok);
        pushActiveStudentToCloud(true);
      } catch (e) { /* ignore */ }
    }

    state.independentFeedback[qid] = ok
      ? { ok: true, message: 'أحسنت يا بطل! حللت السؤال بنفسك بنجاح!' }
      : { ok: false, message: 'حاول مرة تانية يا بطل — راجع خطوات الشرح بالأعلى وجرّب!' };

    render();

    if (SFX) {
      var indCard = document.querySelector('[data-ind-form="' + qid + '"]') || document.querySelector('[data-ind-qid="' + qid + '"]');
      var indHost = indCard ? (indCard.closest ? indCard.closest('.independent-card') : indCard) : null;
      if (ok) {
        if (SFX.playCorrect) SFX.playCorrect();
        if (SFX.burstConfetti) SFX.burstConfetti(indHost || appEl);
        if (indHost && SFX.pulseSuccess) SFX.pulseSuccess(indHost);
      } else {
        if (SFX.playWrong) SFX.playWrong();
        if (indHost && SFX.shakeWrong) SFX.shakeWrong(indHost);
      }
    }
  }

  appEl.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'hint-answer-form') {
      e.preventDefault();
      var input = document.getElementById('hint-answer-input');
      submitAnswer(input ? input.value : '');
      return;
    }
    if (e.target && e.target.classList && e.target.classList.contains('ind-answer-form')) {
      e.preventDefault();
      var qid = e.target.getAttribute('data-ind-form');
      var indInput = e.target.elements && e.target.elements.answer;
      submitIndependentAnswer(qid, indInput ? indInput.value : '');
      return;
    }
    if (e.target && e.target.id === 'custom-problem-form') {
      e.preventDefault();
      handleCustomSubmit(e.target);
    }
  });

  appEl.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'teacher-student-search') {
      state.teacherSearchQuery = e.target.value || '';
      updateTeacherSearchResults();
    }
  });

  appEl.addEventListener('search', function (e) {
    if (e.target && e.target.id === 'teacher-student-search') {
      state.teacherSearchQuery = e.target.value || '';
      updateTeacherSearchResults();
    }
  });

  appEl.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'teacher-student-search') {
      state.teacherSearchQuery = e.target.value || '';
      updateTeacherSearchResults();
      return;
    }
    if (e.target && e.target.id === 'teacher-lesson-filter') {
      state.teacherFilter = e.target.value;
      render();
    }
  });

  modalRootEl.addEventListener('click', function (e) {
    if (e.target.closest('#lightbox-close-btn') || e.target.closest('#confirm-clear-no') || e.target.closest('#confirm-delete-student-no') || e.target.hasAttribute('data-modal-backdrop')) {
      state.modal = null;
      renderModal();
      return;
    }
    if (state.modal && state.modal.type === 'confirm-delete-student' && e.target.closest('#confirm-delete-student-yes')) {
      var delKey = state.modal.studentKey;
      try {
        if (ENGINE && typeof ENGINE.deleteStudent === 'function') {
          ENGINE.deleteStudent(delKey);
        }
        if (CLOUD && typeof CLOUD.deleteStudentRemote === 'function') {
          CLOUD.deleteStudentRemote(delKey);
        }
      } catch (err) { /* ignore */ }
      if (state.selectedStudentKey === delKey) {
        state.selectedStudentKey = null;
        state.showStudentDetails = false;
      }
      state.modal = null;
      if (SFX && SFX.playNav) SFX.playNav();
      render();
      return;
    }
    if (state.modal && state.modal.type === 'lightbox') {
      if (e.target.closest('[data-lightbox-prev]') && state.modal.index > 0) {
        state.modal.index--;
        renderModal();
        return;
      }
      if (e.target.closest('[data-lightbox-next]') && state.modal.index < state.modal.pages.length - 1) {
        state.modal.index++;
        renderModal();
        return;
      }
    }
    if (e.target.closest('#confirm-clear-yes')) {
      try {
        if (state.selectedStudentKey && ENGINE && typeof ENGINE.clearStudentData === 'function') {
          ENGINE.clearStudentData(state.selectedStudentKey);
          if (CLOUD && typeof CLOUD.isConfigured === 'function' && CLOUD.isConfigured() && typeof ENGINE.getStudentSnapshotByKey === 'function') {
            var clearedSnap = ENGINE.getStudentSnapshotByKey(state.selectedStudentKey);
            if (clearedSnap) CLOUD.pushStudentRecord(clearedSnap);
          }
        } else {
          ENGINE.clearAllData({ keepStudent: true });
        }
      } catch (err) { /* ignore */ }
      state.independentFeedback = {};
      state.modal = null;
      render();
    }
  });

  if (sidebarStudentBarEl) {
    sidebarStudentBarEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-change-student-name]')) {
        setSidebarOpen(false);
        openStudentGate(getSavedStudentName(), 'student');
      } else if (e.target.closest('[data-switch-role]')) {
        setSidebarOpen(false);
        state.userRole = null;
        state.teacherUnlocked = false;
        state.showStudentDetails = false;
        syncRoleUI();
        openStudentGate('', 'choose');
      }
    });
  }

  if (gateChooseStudentBtn) {
    gateChooseStudentBtn.addEventListener('click', function () {
      if (SFX && SFX.playNav) SFX.playNav();
      if (studentNameInputEl) studentNameInputEl.value = '';
      setGateStep('student');
    });
  }

  if (gateChooseTeacherBtn) {
    gateChooseTeacherBtn.addEventListener('click', function () {
      if (SFX && SFX.playNav) SFX.playNav();
      if (gateTeacherPwInputEl) gateTeacherPwInputEl.value = '';
      setGateStep('teacher');
    });
  }

  if (studentGateEl) {
    studentGateEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-gate-back]')) {
        if (SFX && SFX.playNav) SFX.playNav();
        setGateStep('choose');
      }
    });
  }

  if (gateTogglePassBtn && gateTeacherPwInputEl) {
    gateTogglePassBtn.addEventListener('click', function () {
      var willShow = gateTeacherPwInputEl.type === 'password';
      gateTeacherPwInputEl.type = willShow ? 'text' : 'password';
      if (gateEyeShowEl) gateEyeShowEl.classList.toggle('hidden', willShow);
      if (gateEyeHideEl) gateEyeHideEl.classList.toggle('hidden', !willShow);
      gateTogglePassBtn.setAttribute('aria-label', willShow ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور');
      gateTeacherPwInputEl.focus();
    });
  }

  if (gatePastePassBtn && gateTeacherPwInputEl) {
    gatePastePassBtn.addEventListener('click', function () {
      if (gateTeacherErrorEl) {
        gateTeacherErrorEl.textContent = '';
        gateTeacherErrorEl.classList.add('hidden');
      }
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        navigator.clipboard.readText().then(function (txt) {
          if (txt) {
            gateTeacherPwInputEl.value = txt;
            gateTeacherPwInputEl.focus();
          } else if (gateTeacherErrorEl) {
            gateTeacherErrorEl.textContent = 'الحافظة فارغة — انسخي كلمة المرور ثم اضغطي لصق.';
            gateTeacherErrorEl.classList.remove('hidden');
          }
        }).catch(function () {
          gateTeacherPwInputEl.focus();
          if (gateTeacherErrorEl) {
            gateTeacherErrorEl.textContent = 'اضغطي مطوّلاً داخل الخانة (أو Ctrl+V) للصق كلمة المرور.';
            gateTeacherErrorEl.classList.remove('hidden');
          }
        });
      } else {
        gateTeacherPwInputEl.focus();
        if (gateTeacherErrorEl) {
          gateTeacherErrorEl.textContent = 'اضغطي مطوّلاً داخل الخانة (أو Ctrl+V) للصق كلمة المرور.';
          gateTeacherErrorEl.classList.remove('hidden');
        }
      }
    });
  }

  if (studentGateFormEl) {
    studentGateFormEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = studentNameInputEl ? studentNameInputEl.value : '';
      var trimmed = String(raw || '').replace(/\s+/g, ' ').trim();
      if (!trimmed) {
        if (studentGateErrorEl) {
          studentGateErrorEl.textContent = 'اكتب اسمك الأول يا بطل!';
          studentGateErrorEl.classList.remove('hidden');
        }
        if (studentNameInputEl) studentNameInputEl.focus();
        return;
      }
      if (ENGINE && typeof ENGINE.setStudentName === 'function') {
        ENGINE.setStudentName(trimmed);
        pushActiveStudentToCloud(true);
      }
      state.userRole = 'student';
      state.teacherUnlocked = false;
      syncRoleUI();
      closeStudentGate();
      if (SFX && SFX.playCorrect) SFX.playCorrect();
      navigate('home');
    });
  }

  if (gateTeacherFormEl) {
    gateTeacherFormEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var rawPw = gateTeacherPwInputEl ? gateTeacherPwInputEl.value : '';
      if (verifyTeacherCode(rawPw)) {
        state.userRole = 'teacher';
        state.teacherUnlocked = true;
        if (gateTeacherErrorEl) {
          gateTeacherErrorEl.textContent = '';
          gateTeacherErrorEl.classList.add('hidden');
        }
        if (gateTeacherPwInputEl) gateTeacherPwInputEl.value = '';
        syncRoleUI();
        closeStudentGate();
        if (SFX && SFX.playCorrect) SFX.playCorrect();
        navigate('home');
      } else {
        if (gateTeacherErrorEl) {
          gateTeacherErrorEl.textContent = 'كلمة المرور غير صحيحة — حاولي مرة أخرى.';
          gateTeacherErrorEl.classList.remove('hidden');
        }
        if (SFX && SFX.playWrong) SFX.playWrong();
        if (gateTeacherPwInputEl) gateTeacherPwInputEl.focus();
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (state.modal) {
        state.modal = null;
        renderModal();
      } else if (state.sidebarOpen) {
        setSidebarOpen(false);
      }
      return;
    }
    if (state.modal && state.modal.type === 'lightbox' && Array.isArray(state.modal.pages) && state.modal.pages.length > 1) {
      if (e.key === 'ArrowLeft' && state.modal.index < state.modal.pages.length - 1) {
        state.modal.index++;
        renderModal();
      } else if (e.key === 'ArrowRight' && state.modal.index > 0) {
        state.modal.index--;
        renderModal();
      }
    }
  });

  window.addEventListener('hashchange', applyHashRoute);

  var printClosedDetails = [];
  window.addEventListener('beforeprint', function () {
    printClosedDetails = [];
    var items = document.querySelectorAll('details.session-log-item');
    for (var i = 0; i < items.length; i++) {
      if (!items[i].open) {
        items[i].open = true;
        printClosedDetails.push(items[i]);
      }
    }
  });
  window.addEventListener('afterprint', function () {
    for (var i = 0; i < printClosedDetails.length; i++) {
      printClosedDetails[i].open = false;
    }
    printClosedDetails = [];
  });

  /* -------------------- Boot -------------------- */
  syncRoleUI();
  applyHashRoute();
  openStudentGate('', 'choose');
})();
