/**
 * مؤثرات صوتية وبصرية — تعمل أوفلاين 100% بدون أي ملفات خارجية (Web Audio API + CSS Animations)
 * Exports: window.SoundFX
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'g4_math_hints_sfx_v1';
  var ctx = null;
  var muted = false;

  try {
    if (root && root.localStorage) {
      muted = root.localStorage.getItem(STORAGE_KEY) === 'muted';
    }
  } catch (e) { /* ignore */ }

  function prefersReducedMotion() {
    try {
      return !!(root && root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function getContext() {
    if (!root) return null;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try { ctx.resume(); } catch (e) { /* ignore */ }
    }
    return ctx;
  }

  function playTone(freqStart, freqEnd, duration, type, volume, delay) {
    if (muted) return;
    var ac = getContext();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume || 0.14, t0 + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function playNav() {
    playTone(540, 720, 0.075, 'triangle', 0.065, 0);
  }

  function playCorrect() {
    playTone(523.25, 523.25, 0.14, 'triangle', 0.13, 0);      // C5
    playTone(659.25, 659.25, 0.16, 'triangle', 0.13, 0.08);   // E5
    playTone(783.99, 783.99, 0.18, 'triangle', 0.14, 0.16);   // G5
    playTone(1046.5, 1046.5, 0.34, 'sine', 0.14, 0.24);       // C6
  }

  function playComplete() {
    playTone(523.25, 523.25, 0.15, 'triangle', 0.13, 0);      // C5
    playTone(659.25, 659.25, 0.15, 'triangle', 0.13, 0.09);   // E5
    playTone(783.99, 783.99, 0.15, 'triangle', 0.13, 0.18);   // G5
    playTone(987.77, 987.77, 0.18, 'sine', 0.11, 0.27);       // B5
    playTone(1046.5, 1046.5, 0.45, 'triangle', 0.15, 0.36);   // C6
    playTone(1318.5, 1318.5, 0.4, 'sine', 0.09, 0.38);        // E6 sparkle
  }

  function playWrong() {
    // Gentle warm boop — never harsh or scary
    playTone(290, 220, 0.18, 'triangle', 0.11, 0);
    playTone(230, 185, 0.22, 'sine', 0.09, 0.13);
  }

  function playHint() {
    // Soft lightbulb sparkle ping
    playTone(659.25, 659.25, 0.15, 'sine', 0.09, 0);          // E5
    playTone(880, 932, 0.26, 'sine', 0.1, 0.09);              // A5 sparkle
  }

  function isMuted() {
    return muted;
  }

  function setMuted(val) {
    muted = !!val;
    try {
      if (root && root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, muted ? 'muted' : 'on');
      }
    } catch (e) { /* ignore */ }
    return muted;
  }

  function toggleMute() {
    var next = setMuted(!muted);
    if (!next) playNav();
    return next;
  }

  /* -------------------- Visual FX -------------------- */

  var CONFETTI_COLORS = ['#fbbf24', '#ec4899', '#9333ea', '#10b981', '#38bdf8', '#ff2a8d', '#fde047'];
  var CONFETTI_SHAPES = ['circle', 'square', 'star'];

  function burstConfetti(anchorEl) {
    if (!root || !root.document || prefersReducedMotion()) return;
    var doc = root.document;
    var layer = doc.createElement('div');
    layer.className = 'fx-confetti-layer';
    layer.setAttribute('aria-hidden', 'true');

    var ox = root.innerWidth * 0.5;
    var oy = Math.min(260, root.innerHeight * 0.34);
    if (anchorEl && typeof anchorEl.getBoundingClientRect === 'function') {
      var rect = anchorEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        ox = rect.left + rect.width / 2;
        oy = Math.max(80, Math.min(root.innerHeight - 100, rect.top + rect.height / 2));
      }
    }

    var count = 24;
    for (var i = 0; i < count; i++) {
      var piece = doc.createElement('span');
      var shape = CONFETTI_SHAPES[i % CONFETTI_SHAPES.length];
      piece.className = 'fx-confetti fx-' + shape;
      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      var dist = 90 + Math.random() * 170;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - 60;
      var rot = (Math.random() - 0.5) * 540;
      var color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      piece.style.left = ox + 'px';
      piece.style.top = oy + 'px';
      piece.style.background = shape === 'star' ? 'transparent' : color;
      piece.style.color = color;
      if (shape === 'star') piece.textContent = '★';
      piece.style.setProperty('--fx-dx', dx.toFixed(1) + 'px');
      piece.style.setProperty('--fx-dy', dy.toFixed(1) + 'px');
      piece.style.setProperty('--fx-rot', rot.toFixed(0) + 'deg');
      piece.style.animationDelay = (Math.random() * 0.08).toFixed(2) + 's';
      layer.appendChild(piece);
    }

    doc.body.appendChild(layer);
    root.setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 1150);
  }

  function flashClass(el, className, ms) {
    if (!el || !el.classList || prefersReducedMotion()) return;
    el.classList.remove(className);
    // Force reflow so repeated triggers replay cleanly
    void el.offsetWidth;
    el.classList.add(className);
    root.setTimeout(function () {
      el.classList.remove(className);
    }, ms || 650);
  }

  function shakeWrong(el) {
    flashClass(el, 'fx-shake-wrong', 560);
  }

  function pulseSuccess(el) {
    flashClass(el, 'fx-pulse-success', 680);
  }

  function pulseHint(el) {
    flashClass(el, 'fx-pulse-hint', 760);
  }

  var SoundFX = {
    STORAGE_KEY: STORAGE_KEY,
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute,
    playNav: playNav,
    playCorrect: playCorrect,
    playComplete: playComplete,
    playWrong: playWrong,
    playHint: playHint,
    burstConfetti: burstConfetti,
    shakeWrong: shakeWrong,
    pulseSuccess: pulseSuccess,
    pulseHint: pulseHint
  };

  if (root) {
    root.SoundFX = SoundFX;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SoundFX;
  }
})(typeof window !== 'undefined' ? window : null);
