/**
 * ملفات الصوت الخاصة بشرح الدروس (معلم باللغة العربية الفصحى — ar-SA-HamedNeural)
 * محفوظة محلياً داخل assets/audio/ — تعمل على كل الأجهزة بدون الاعتماد على أصوات الجهاز (أوفلاين 100%)
 *
 * Exports:
 *  - Browser global: window.GRADE4_AUDIO (auto-attaches lesson.audioSrc onto window.GRADE4_DATA.lessons)
 *  - Node CommonJS:  module.exports = { audio, attach }
 */
(function (root) {
  'use strict';

  var LESSON_IDS = [
    'u1-l1', 'u1-l2', 'compare-numbers', 'u1-l4', 'u1-l5',
    'u2-l1', 'u2-l2', 'u2-l3', 'u2-l4', 'u2-l5',
    'multiply-multiples-of-10', 'u3-l2', 'u3-l3', 'u3-l4', 'u3-l5', 'u3-l6', 'u3-l7', 'u3-l8',
    'u4-l1', 'u4-l2', 'u4-l3', 'u4-l4', 'u4-l5', 'u4-l6', 'u4-l7', 'u4-l8', 'u4-l9', 'u4-l10', 'u4-l11',
    'u5-l1', 'u5-l2', 'u5-l3', 'u5-l4', 'u5-l5', 'u5-l6', 'u5-l7', 'u5-l8', 'u5-l9', 'u5-l10',
    'u6-l1', 'u6-l2', 'u6-l3', 'u6-l4', 'u6-l5',
    'u7-l1', 'u7-l2', 'u7-l3', 'u7-l4', 'u7-l5', 'u7-l6', 'u7-l7',
    'u8-l1', 'u8-l2', 'u8-l3', 'u8-l4', 'u8-l5', 'u8-l6', 'u8-l7', 'u8-l8', 'u8-l9', 'u8-l10',
    'u9-l1', 'u9-l2', 'u9-l3', 'u9-l4', 'u9-l5',
    'u10-l1', 'u10-l2', 'u10-l3', 'u10-l4',
    'u11-l1', 'u11-l2', 'u11-l3', 'u11-l4', 'u11-l5',
    'u12-l1', 'u12-l2', 'u12-l3', 'u12-l4',
    'u13-l1', 'u13-l2', 'u13-l3', 'u13-l4',
    'u14-l1', 'u14-l2', 'u14-l3', 'u14-l4', 'u14-l5'
  ];

  var AUDIO_MAP = {};
  for (var i = 0; i < LESSON_IDS.length; i++) {
    AUDIO_MAP[LESSON_IDS[i]] = 'assets/audio/' + LESSON_IDS[i] + '.mp3';
  }

  function attach(data) {
    if (!data || !Array.isArray(data.lessons)) return data;
    for (var j = 0; j < data.lessons.length; j++) {
      var lesson = data.lessons[j];
      if (lesson && Object.prototype.hasOwnProperty.call(AUDIO_MAP, lesson.id)) {
        lesson.audioSrc = AUDIO_MAP[lesson.id];
      }
    }
    return data;
  }

  if (root) {
    root.GRADE4_AUDIO = AUDIO_MAP;
    if (root.GRADE4_DATA) {
      attach(root.GRADE4_DATA);
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { audio: AUDIO_MAP, attach: attach };
  }
})(typeof window !== 'undefined' ? window : null);
