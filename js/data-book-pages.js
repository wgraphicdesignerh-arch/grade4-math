/**
 * صور صفحات الشرح من الكتب المرفقة — جميع الوحدات (1، 2، 3، 5، 9، 10، 11، 12، 13، 14)
 * 55 درساً × صفحتين لكل درس = 110 صور مضغوطة محلية (أوفلاين 100%)
 *
 * Exports:
 *  - Browser global: window.GRADE4_BOOK_PAGES (auto-attaches lesson.bookPages onto window.GRADE4_DATA.lessons)
 *  - Node CommonJS:  module.exports = { pages, attach }
 */
(function (root) {
  'use strict';

  function pair(unitDir, slug, p1, p2) {
    return [
      {
        src: 'assets/pages/' + unitDir + '/' + slug + '-p1.jpg',
        caption: 'حلّ وشارك (صفحة ' + p1 + ')'
      },
      {
        src: 'assets/pages/' + unitDir + '/' + slug + '-p2.jpg',
        caption: 'الشرح المصوّر من الكتاب (صفحة ' + p2 + ')'
      }
    ];
  }

  var BOOK_PAGES = {
    /* -------------------- الوحدة 1 -------------------- */
    'u1-l1': pair('unit-1', 'u1-l1', 7, 8),
    'u1-l2': pair('unit-1', 'u1-l2', 13, 14),
    'compare-numbers': pair('unit-1', 'u1-l3', 19, 20),
    'u1-l4': pair('unit-1', 'u1-l4', 25, 26),
    'u1-l5': pair('unit-1', 'u1-l5', 31, 32),

    /* -------------------- الوحدة 2 -------------------- */
    'u2-l1': pair('unit-2', 'u2-l1', 7, 8),
    'u2-l2': pair('unit-2', 'u2-l2', 13, 14),
    'u2-l3': pair('unit-2', 'u2-l3', 19, 20),
    'u2-l4': pair('unit-2', 'u2-l4', 25, 26),
    'u2-l5': pair('unit-2', 'u2-l5', 31, 32),

    /* -------------------- الوحدة 3 -------------------- */
    'multiply-multiples-of-10': pair('unit-3', 'u3-l1', 7, 8),
    'u3-l2': pair('unit-3', 'u3-l2', 13, 14),
    'u3-l3': pair('unit-3', 'u3-l3', 19, 20),
    'u3-l4': pair('unit-3', 'u3-l4', 25, 26),
    'u3-l5': pair('unit-3', 'u3-l5', 31, 32),
    'u3-l6': pair('unit-3', 'u3-l6', 37, 38),
    'u3-l7': pair('unit-3', 'u3-l7', 43, 44),
    'u3-l8': pair('unit-3', 'u3-l8', 49, 50),

    /* -------------------- الوحدة 4 -------------------- */
    'u4-l1': pair('unit-4', 'u4-l1', 8, 9),
    'u4-l2': pair('unit-4', 'u4-l2', 14, 15),
    'u4-l3': pair('unit-4', 'u4-l3', 20, 21),
    'u4-l4': pair('unit-4', 'u4-l4', 26, 27),
    'u4-l5': pair('unit-4', 'u4-l5', 32, 33),
    'u4-l6': pair('unit-4', 'u4-l6', 38, 39),
    'u4-l7': pair('unit-4', 'u4-l7', 44, 45),
    'u4-l8': pair('unit-4', 'u4-l8', 50, 51),
    'u4-l9': pair('unit-4', 'u4-l9', 56, 57),
    'u4-l10': pair('unit-4', 'u4-l10', 62, 63),
    'u4-l11': pair('unit-4', 'u4-l11', 68, 69),

    /* -------------------- الوحدة 5 -------------------- */
    'u5-l1': pair('unit-5', 'u5-l1', 7, 8),
    'u5-l2': pair('unit-5', 'u5-l2', 13, 14),
    'u5-l3': pair('unit-5', 'u5-l3', 19, 20),
    'u5-l4': pair('unit-5', 'u5-l4', 25, 26),
    'u5-l5': pair('unit-5', 'u5-l5', 31, 32),
    'u5-l6': pair('unit-5', 'u5-l6', 37, 38),
    'u5-l7': pair('unit-5', 'u5-l7', 43, 44),
    'u5-l8': pair('unit-5', 'u5-l8', 49, 50),
    'u5-l9': pair('unit-5', 'u5-l9', 55, 56),
    'u5-l10': pair('unit-5', 'u5-l10', 61, 62),

    /* -------------------- الوحدة 6 -------------------- */
    'u6-l1': pair('unit-6', 'u6-l1', 7, 8),
    'u6-l2': pair('unit-6', 'u6-l2', 13, 14),
    'u6-l3': pair('unit-6', 'u6-l3', 19, 20),
    'u6-l4': pair('unit-6', 'u6-l4', 25, 26),
    'u6-l5': pair('unit-6', 'u6-l5', 31, 32),

    /* -------------------- الوحدة 7 -------------------- */
    'u7-l1': pair('unit-7', 'u7-l1', 7, 8),
    'u7-l2': pair('unit-7', 'u7-l2', 13, 14),
    'u7-l3': pair('unit-7', 'u7-l3', 19, 20),
    'u7-l4': pair('unit-7', 'u7-l4', 25, 26),
    'u7-l5': pair('unit-7', 'u7-l5', 31, 32),
    'u7-l6': pair('unit-7', 'u7-l6', 37, 38),
    'u7-l7': pair('unit-7', 'u7-l7', 43, 44),

    /* -------------------- الوحدة 8 -------------------- */
    'u8-l1': pair('unit-8', 'u8-l1', 7, 8),
    'u8-l2': pair('unit-8', 'u8-l2', 13, 14),
    'u8-l3': pair('unit-8', 'u8-l3', 19, 20),
    'u8-l4': pair('unit-8', 'u8-l4', 25, 26),
    'u8-l5': pair('unit-8', 'u8-l5', 31, 32),
    'u8-l6': pair('unit-8', 'u8-l6', 37, 38),
    'u8-l7': pair('unit-8', 'u8-l7', 43, 44),
    'u8-l8': pair('unit-8', 'u8-l8', 49, 50),
    'u8-l9': pair('unit-8', 'u8-l9', 55, 56),
    'u8-l10': pair('unit-8', 'u8-l10', 61, 62),

    /* -------------------- الوحدة 9 -------------------- */
    'u9-l1': pair('unit-9', 'u9-l1', 7, 8),
    'u9-l2': pair('unit-9', 'u9-l2', 13, 14),
    'u9-l3': pair('unit-9', 'u9-l3', 19, 20),
    'u9-l4': pair('unit-9', 'u9-l4', 25, 26),
    'u9-l5': pair('unit-9', 'u9-l5', 31, 32),

    /* -------------------- الوحدة 10 -------------------- */
    'u10-l1': pair('unit-10', 'u10-l1', 7, 8),
    'u10-l2': pair('unit-10', 'u10-l2', 13, 14),
    'u10-l3': pair('unit-10', 'u10-l3', 19, 20),
    'u10-l4': pair('unit-10', 'u10-l4', 25, 26),

    /* -------------------- الوحدة 11 -------------------- */
    'u11-l1': pair('unit-11', 'u11-l1', 7, 8),
    'u11-l2': pair('unit-11', 'u11-l2', 13, 14),
    'u11-l3': pair('unit-11', 'u11-l3', 19, 20),
    'u11-l4': pair('unit-11', 'u11-l4', 25, 26),
    'u11-l5': pair('unit-11', 'u11-l5', 31, 32),

    /* -------------------- الوحدة 12 -------------------- */
    'u12-l1': pair('unit-12', 'u12-l1', 9, 10),
    'u12-l2': pair('unit-12', 'u12-l2', 15, 16),
    'u12-l3': pair('unit-12', 'u12-l3', 21, 22),
    'u12-l4': pair('unit-12', 'u12-l4', 27, 28),

    /* -------------------- الوحدة 13 -------------------- */
    'u13-l1': pair('unit-13', 'u13-l1', 7, 8),
    'u13-l2': pair('unit-13', 'u13-l2', 13, 14),
    'u13-l3': pair('unit-13', 'u13-l3', 19, 20),
    'u13-l4': pair('unit-13', 'u13-l4', 25, 26),

    /* -------------------- الوحدة 14 -------------------- */
    'u14-l1': pair('unit-14', 'u14-l1', 9, 10),
    'u14-l2': pair('unit-14', 'u14-l2', 15, 16),
    'u14-l3': pair('unit-14', 'u14-l3', 21, 22),
    'u14-l4': pair('unit-14', 'u14-l4', 27, 28),
    'u14-l5': pair('unit-14', 'u14-l5', 33, 34)
  };

  function attach(data) {
    if (!data || !Array.isArray(data.lessons)) return data;
    for (var i = 0; i < data.lessons.length; i++) {
      var lesson = data.lessons[i];
      if (lesson && Object.prototype.hasOwnProperty.call(BOOK_PAGES, lesson.id)) {
        lesson.bookPages = BOOK_PAGES[lesson.id].map(function (pg) {
          return { src: pg.src, caption: pg.caption };
        });
      }
    }
    return data;
  }

  if (root) {
    root.GRADE4_BOOK_PAGES = BOOK_PAGES;
    if (root.GRADE4_DATA) {
      attach(root.GRADE4_DATA);
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { pages: BOOK_PAGES, attach: attach };
  }
})(typeof window !== 'undefined' ? window : null);
