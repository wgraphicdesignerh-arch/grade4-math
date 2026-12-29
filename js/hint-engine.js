/**
 * Grade 4 Egyptian Math Hints Engine (محرك تلميحات رياضيات رابعة ابتدائي)
 * Pure, deterministic, zero-dependency engine usable in browser (window.HintEngine)
 * and Node.js (module.exports).
 *
 * Pedagogical guarantees:
 * 1. Never reveals any final answer or hint.expectedAnswer in feedback messages.
 * 2. One hint at a time, advancing with warm encouraging Arabic on correct answers.
 * 3. Switches to hint.smallerVersion after 2 wrong attempts on the same hint.
 * 4. Tracks solvedAlone (true iff 0 wrong attempts AND 0 smaller hints triggered).
 * 5. Tracks hintsUsed as the number of smaller-hint rescues triggered (1 per hint
 *    that reaches 2+ wrong attempts). solvedAlone becomes false on the 1st wrong attempt.
 */
(function (root, factory) {
  'use strict';
  var engine = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = engine;
  }
  if (typeof window !== 'undefined') {
    window.HintEngine = engine;
  } else if (root && typeof root === 'object') {
    root.HintEngine = engine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STORAGE_KEYS = {
    sessions: 'g4_math_hints_sessions_v1',
    practice: 'g4_math_hints_practice_v1',
    independent: 'g4_math_hints_independent_v1',
    student: 'g4_math_hints_student_v1',
    students: 'g4_math_hints_students_v1'
  };

  var ARABIC_INDIC_ZERO = 0x0660; // '٠'
  var EASTERN_PERSIAN_ZERO = 0x06F0; // '۰'
  var ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  var PLACE_NAMES = [
    'الآحاد',
    'العشرات',
    'المئات',
    'الألوف',
    'عشرات الألوف',
    'مئات الألوف',
    'الملايين',
    'عشرات الملايين',
    'مئات الملايين'
  ];

  var CORRECT_MESSAGES = [
    'أحسنت يا بطل! 🎉',
    'ممتاز يا نجم! 🌟',
    'شاطر جدًا! يلا للخطوة الجاية 👏',
    'برافو عليك! إجابة رائعة 💪',
    'هايل يا بطل! مكملين بنفس الشطارة ✨'
  ];

  var RETRY_MESSAGES = [
    'محاولة حلوة يا بطل! فكّر في السؤال تاني وجرّب مرة أخرى 💡',
    'قرّبت جدًا! راجع السؤال بهدوء وحاول تاني 😊',
    'ولا يهمك، كلنا بنتعلم بالمحاولة! جرّب إجابة تانية 🌟'
  ];

  var SMALLER_RETRY_MESSAGES = [
    'خذ وقتك خالص يا بطل! اقرأ السؤال المبسّط ده بالراحة وحاول تاني 🌟',
    'مفيش استعجال خالص! فكّر في السؤال الصغير خطوة خطوة وجرّب مرة تانية 💪',
    'أنت تقدر يا بطل! ركّز في السؤال المبسّط ده وجرّب كمان مرة 💡'
  ];

  var SMALLER_TRIGGER_MESSAGE =
    'ولا يهمك يا بطل! جبتلك سؤال أصغر وأسهل يساعدك توصل للخطوة دي بنفسك 💡';

  var LEVEL4_TRIGGER_MESSAGE =
    'ممتاز إنك مستمر في المحاولة! شوف المثال المشابه بالأسفل وطبّق نفس خطواته على سؤالك ✨';

  var EMPTY_INPUT_MESSAGE =
    'اكتب إجابتك الأول يا بطل قبل ما نكمّل 😊';

  var SOLVED_ALONE_MESSAGE =
    '🏆 بطل! حللت المسألة وحدك تمامًا من أول مرة بدون أي مساعدة إضافية! أحسنت يا بطل! 🎉';

  var SOLVED_WITH_HINTS_MESSAGE =
    '⭐ أحسنت يا بطل! حللتها بمساعدة خطوات الحل — كمل تدريب وهتحلها وحدك المرة الجاية!';

  var ALREADY_COMPLETED_MESSAGE =
    'المسألة مكتملة بالفعل يا بطل! تقدر تختار مسألة تانية.';

  var sessionCounter = 0;

  var SYMBOL_MAP = {
    '>': '>',
    '＞': '>',
    'اكبر': '>',
    'اكبر من': '>',
    'اكبرمن': '>',
    'greater': '>',
    'greater than': '>',
    'gt': '>',
    '<': '<',
    '＜': '<',
    'اصغر': '<',
    'اصغر من': '<',
    'اصغرمن': '<',
    'اقل': '<',
    'اقل من': '<',
    'اقلمن': '<',
    'less': '<',
    'less than': '<',
    'smaller': '<',
    'smaller than': '<',
    'lt': '<',
    '=': '=',
    '＝': '=',
    'يساوي': '=',
    'يساويان': '=',
    'متساوي': '=',
    'متساويان': '=',
    'متساوين': '=',
    'قد بعض': '=',
    'قدبعض': '=',
    'equal': '=',
    'equals': '=',
    'eq': '='
  };

  /**
   * Convert Arabic-Indic (٠-٩) and Eastern Persian (۰-۹) digits to Western (0-9).
   */
  function toWesternDigits(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (ch) {
      var code = ch.charCodeAt(0);
      if (code >= ARABIC_INDIC_ZERO && code <= ARABIC_INDIC_ZERO + 9) {
        return String(code - ARABIC_INDIC_ZERO);
      }
      return String(code - EASTERN_PERSIAN_ZERO);
    });
  }

  /**
   * Convert Western digits (0-9) to Arabic-Indic digits (٠-٩).
   */
  function toArabicDigits(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[0-9]/g, function (d) {
      return ARABIC_DIGITS[Number(d)];
    });
  }

  function stripArabicMarks(str) {
    return str
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '');
  }

  function normalizeArabicLetters(str) {
    return str
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي');
  }

  function normalizeNumericString(raw) {
    var cleaned = raw
      .replace(/[\s,_'\u066C]/g, '')
      .replace(/\u066B/g, '.');

    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(cleaned)) {
      return null;
    }

    var sign = '';
    if (cleaned[0] === '-') {
      sign = '-';
      cleaned = cleaned.slice(1);
    } else if (cleaned[0] === '+') {
      cleaned = cleaned.slice(1);
    }

    var parts = cleaned.split('.');
    var intPart = (parts[0] || '0').replace(/^0+/, '') || '0';
    var fracPart = parts.length > 1 ? parts[1].replace(/0+$/, '') : '';

    if (intPart === '0' && fracPart === '') {
      return '0';
    }
    return fracPart ? sign + intPart + '.' + fracPart : sign + intPart;
  }

  /**
   * Normalize a student answer for deterministic comparison.
   *
   * - Trims, converts digits to western
   * - Strips Arabic diacritics, tatweel, directional/zero-width marks
   * - Normalizes hamza (أإآٱ -> ا), ة -> ه, ى -> ي
   * - For symbol inputType (or symbol phrases), maps Arabic comparison phrases to >, <, =
   * - For number inputType (or numeric strings), strips spaces/commas/Arabic thousands
   *   separator (٬), converts Arabic decimal separator (٫) to '.', and normalizes leading
   *   and trailing zeros (e.g. "04" -> "4", "1 200" -> "1200").
   */
  function normalizeAnswer(val, inputType) {
    if (val === null || val === undefined) return '';
    var s = String(val);
    s = toWesternDigits(s);
    s = stripArabicMarks(s);
    s = normalizeArabicLetters(s);
    s = s.replace(/\s+/g, ' ').trim();
    if (!s) return '';

    var lower = s.toLowerCase();

    if (inputType === 'symbol') {
      var symKey = lower.replace(/[.،,!؟?()[\]{}"'`]+/g, '').trim();
      if (Object.prototype.hasOwnProperty.call(SYMBOL_MAP, symKey)) {
        return SYMBOL_MAP[symKey];
      }
      var symCompact = symKey.replace(/\s+/g, '');
      if (Object.prototype.hasOwnProperty.call(SYMBOL_MAP, symCompact)) {
        return SYMBOL_MAP[symCompact];
      }
      return symKey;
    }

    if (inputType === 'number') {
      var numNorm = normalizeNumericString(s);
      if (numNorm !== null) return numNorm;
      return s.replace(/[\s,_'\u066C]/g, '').replace(/\u066B/g, '.');
    }

    // Auto-handle symbol phrases or pure numbers when inputType is omitted or 'text'
    if (inputType !== 'text') {
      var autoSymKey = lower.replace(/[.،,!؟?()[\]{}"'`]+/g, '').trim();
      if (Object.prototype.hasOwnProperty.call(SYMBOL_MAP, autoSymKey)) {
        return SYMBOL_MAP[autoSymKey];
      }
    }

    var maybeNum = normalizeNumericString(s);
    if (maybeNum !== null) {
      return maybeNum;
    }

    return lower.replace(/[،,!؟?]+$/g, '').trim();
  }

  /**
   * Check whether userAnswer matches hint.expectedAnswer or any hint.acceptVariants.
   */
  function checkAnswer(hint, userAnswer) {
    if (!hint || userAnswer === null || userAnswer === undefined) {
      return false;
    }
    var inputType = hint.inputType || 'text';
    var normalizedUser = normalizeAnswer(userAnswer, inputType);
    if (normalizedUser === '') {
      return false;
    }

    var candidates = [hint.expectedAnswer];
    if (Array.isArray(hint.acceptVariants)) {
      for (var i = 0; i < hint.acceptVariants.length; i++) {
        candidates.push(hint.acceptVariants[i]);
      }
    }

    for (var j = 0; j < candidates.length; j++) {
      var candidate = candidates[j];
      if (candidate === null || candidate === undefined) continue;
      if (normalizeAnswer(candidate, inputType) === normalizedUser) {
        return true;
      }
    }
    return false;
  }

  function parseCleanNonNegInteger(raw) {
    if (raw === null || raw === undefined) return null;
    var s = toWesternDigits(String(raw));
    s = stripArabicMarks(s).replace(/[\s,_\u066C]/g, '').trim();
    if (!/^\d+$/.test(s)) return null;
    var n = Number(s);
    if (!Number.isSafeInteger(n) || n < 0) return null;
    return n;
  }

  function symbolVariants(sym) {
    if (sym === '>') {
      return ['أكبر', 'اكبر', 'أكبر من', 'اكبر من'];
    }
    if (sym === '<') {
      return ['أصغر', 'اصغر', 'أصغر من', 'اصغر من', 'أقل', 'اقل', 'أقل من', 'اقل من'];
    }
    return ['يساوي', 'متساوي', 'متساويان', 'قد بعض'];
  }

  function zeroCountVariants(count) {
    var variants = [toArabicDigits(count)];
    var words = {
      1: ['صفر واحد', 'واحد', 'صفر'],
      2: ['صفرين', 'صفران', 'اثنين', 'اثنان'],
      3: ['ثلاثه اصفار', 'ثلاثة أصفار', 'ثلاثه'],
      4: ['اربعه اصفار', 'أربعة أصفار', 'اربعه'],
      5: ['خمسه اصفار', 'خمسة أصفار', 'خمسه']
    };
    if (words[count]) {
      for (var i = 0; i < words[count].length; i++) {
        variants.push(words[count][i]);
      }
    }
    return variants;
  }

  function buildCompareProblem(rawParams) {
    var aRaw;
    var bRaw;
    if (Array.isArray(rawParams)) {
      aRaw = rawParams[0];
      bRaw = rawParams[1];
    } else if (rawParams && typeof rawParams === 'object') {
      aRaw = rawParams.a;
      bRaw = rawParams.b;
    }

    var a = parseCleanNonNegInteger(aRaw);
    var b = parseCleanNonNegInteger(bRaw);

    if (a === null || b === null) {
      return {
        error: 'من فضلك اكتب عددين صحيحين موجبين أو صفر (بدون كسور أو حروف) للمقارنة بينهما.'
      };
    }

    if (a > 999999999 || b > 999999999) {
      return {
        error: 'من فضلك اكتب عددين يتكون كل منهما من 9 أرقام على الأكثر.'
      };
    }

    var strA = String(a);
    var strB = String(b);
    var lenA = strA.length;
    var lenB = strB.length;
    var idPrefix = 'custom-cmp-' + a + '-' + b;
    var hints = [];

    if (lenA !== lenB) {
      var symDiffLen = a > b ? '>' : '<';
      hints.push({
        id: idPrefix + '-h1',
        order: 1,
        question: 'كم عدد الأرقام (الخانات) في العدد الأول ' + strA + '؟',
        expectedAnswer: String(lenA),
        acceptVariants: [toArabicDigits(lenA)],
        smallerVersion: 'امشِ بإصبعك على العدد ' + strA + ' وعد كل رقم واحدًا تلو الآخر. كم رقمًا وجدت؟',
        inputType: 'number'
      });
      hints.push({
        id: idPrefix + '-h2',
        order: 2,
        question: 'وكم عدد الأرقام (الخانات) في العدد الثاني ' + strB + '؟',
        expectedAnswer: String(lenB),
        acceptVariants: [toArabicDigits(lenB)],
        smallerVersion: 'عد خانات العدد ' + strB + ' من اليمين إلى اليسار واحدة واحدة. كم خانة؟',
        inputType: 'number'
      });
      hints.push({
        id: idPrefix + '-h3',
        order: 3,
        question: 'العدد الذي لديه خانات أكثر هو الأكبر! ما العلامة المناسبة لمقارنة ' + strA + ' (الأول) بالعدد ' + strB + ' (الثاني)؟',
        expectedAnswer: symDiffLen,
        acceptVariants: symbolVariants(symDiffLen),
        smallerVersion: 'قارن عدد الخانات في ' + strA + ' وعدد الخانات في ' + strB + '؛ لو الأول أكثر اختر (>)، ولو أقل اختر (<)، ولو متساويين اختر (=). ما العلامة؟',
        inputType: 'symbol'
      });
    } else if (a !== b) {
      var diffIdx = 0;
      while (diffIdx < lenA && strA[diffIdx] === strB[diffIdx]) {
        diffIdx++;
      }
      var placePower = lenA - 1 - diffIdx;
      var placeName = PLACE_NAMES[placePower] || 'المختلفة';
      var digitA = strA[diffIdx];
      var digitB = strB[diffIdx];
      var symSameLen = a > b ? '>' : '<';
      var posDescA = diffIdx === 0
        ? 'انظر إلى أول رقم فقط من جهة اليسار'
        : 'ابدأ من اليسار وعد حتى تصل إلى الرقم رقم ' + (diffIdx + 1);
      var posDescB = diffIdx === 0
        ? 'انظر إلى أول رقم من جهة اليسار'
        : 'في العدد الثاني، انتقل إلى الرقم رقم ' + (diffIdx + 1) + ' من جهة اليسار';

      hints.push({
        id: idPrefix + '-h1',
        order: 1,
        question: 'العددان ' + strA + ' و ' + strB + ' لهما نفس عدد الخانات. كم خانة في كل عدد منهما؟',
        expectedAnswer: String(lenA),
        acceptVariants: [toArabicDigits(lenA)],
        smallerVersion: 'عد أرقام العدد ' + strA + ' من اليمين إلى اليسار رقمًا رقمًا. كم رقمًا؟',
        inputType: 'number'
      });
      hints.push({
        id: idPrefix + '-h2',
        order: 2,
        question: 'نبدأ من اليسار حتى نجد أول خانة مختلفة وهي خانة ' + placeName + '. ما الرقم الموجود في خانة ' + placeName + ' في العدد الأول ' + strA + '؟',
        expectedAnswer: digitA,
        acceptVariants: [toArabicDigits(digitA)],
        smallerVersion: posDescA + ' في العدد ' + strA + '. ما هذا الرقم؟',
        inputType: 'number'
      });
      hints.push({
        id: idPrefix + '-h3',
        order: 3,
        question: 'وما الرقم الموجود في نفس الخانة (' + placeName + ') في العدد الثاني ' + strB + '؟',
        expectedAnswer: digitB,
        acceptVariants: [toArabicDigits(digitB)],
        smallerVersion: posDescB + ' في العدد ' + strB + '. ما هو؟',
        inputType: 'number'
      });
      hints.push({
        id: idPrefix + '-h4',
        order: 4,
        question: 'الآن قارن الرقمين في خانة ' + placeName + '! ما العلامة المناسبة لمقارنة ' + strA + ' (الأول) بالعدد ' + strB + ' (الثاني)؟',
        expectedAnswer: symSameLen,
        acceptVariants: symbolVariants(symSameLen),
        smallerVersion: 'قارن رقم خانة ' + placeName + ' في الأول برقمها في الثاني: لو الأول أكبر اختر (>)، ولو أصغر اختر (<)، ولو متساويين اختر (=). ما العلامة؟',
        inputType: 'symbol'
      });
    } else {
      hints.push({
        id: idPrefix + '-h1',
        order: 1,
        question: 'العددان ' + strA + ' و ' + strB + ' لهما نفس عدد الخانات. كم خانة في كل عدد منهما؟',
        expectedAnswer: String(lenA),
        acceptVariants: [toArabicDigits(lenA)],
        smallerVersion: 'عد أرقام العدد ' + strA + ' واحدًا تلو الآخر. كم رقمًا؟',
        inputType: 'number'
      });
      hints.push({
        id: idPrefix + '-h2',
        order: 2,
        question: 'ما أول رقم من جهة اليسار في العدد ' + strA + '؟',
        expectedAnswer: strA[0],
        acceptVariants: [toArabicDigits(strA[0])],
        smallerVersion: 'انظر إلى آخر رقم على جهة اليسار في ' + strA + '. ما هو؟',
        inputType: 'number'
      });
      hints.push({
        id: idPrefix + '-h3',
        order: 3,
        question: 'قارن جميع الخانات من اليسار إلى اليمين بين ' + strA + ' و ' + strB + '؛ ما العلامة المناسبة بينهما؟',
        expectedAnswer: '=',
        acceptVariants: symbolVariants('='),
        smallerVersion: 'إذا كانت كل الأرقام متطابقة في نفس الخانات بين العددين، هل نختار (>) أم (<) أم (=)؟',
        inputType: 'symbol'
      });
    }

    var difficulty = Math.max(lenA, lenB) <= 3 ? 'easy' : (Math.max(lenA, lenB) <= 5 ? 'medium' : 'hard');

    return {
      id: idPrefix,
      templateType: 'compare-numbers',
      isCustom: true,
      statement: 'قارن بين العددين: ' + strA + '  ___  ' + strB,
      params: [a, b],
      difficulty: difficulty,
      hints: hints
    };
  }

  function buildMultiplyMultiplesOf10Problem(rawParams) {
    var factorRaw;
    var multipleRaw;
    if (Array.isArray(rawParams)) {
      factorRaw = rawParams[0];
      multipleRaw = rawParams[1];
    } else if (rawParams && typeof rawParams === 'object') {
      factorRaw = rawParams.factor;
      multipleRaw = rawParams.multiple;
    }

    var factor = parseCleanNonNegInteger(factorRaw);
    var multiple = parseCleanNonNegInteger(multipleRaw);

    if (factor === null || multiple === null) {
      return {
        error: 'من فضلك اكتب عددين صحيحين موجبين (بدون كسور أو حروف) للمسألة.'
      };
    }

    if (factor < 1 || factor > 999) {
      return {
        error: 'من فضلك اكتب العدد الأول بين 1 و 999 حتى تصبح خطوات المساعدة واضحة ومناسبة.'
      };
    }

    if (multiple < 10 || multiple > 1000000) {
      return {
        error: 'من فضلك اكتب مضاعفًا للعشرة بين 10 و 1000000 (مثل: 10، 40، 300، 2000).'
      };
    }

    if (multiple % 10 !== 0) {
      return {
        error: 'العدد ' + multiple + ' ليس مضاعفًا للعشرة لأنه لا ينتهي بصفر. جرّب عددًا ينتهي بصفر مثل 10، 20، 40، 100، 300، أو 2000.'
      };
    }

    var multStr = String(multiple);
    var trimmed = multStr.replace(/0+$/, '');
    var zeroCount = multStr.length - trimmed.length;
    var base = Number(trimmed);
    var basicFact = factor * base;
    var finalProduct = factor * multiple;
    var idPrefix = 'custom-mm10-' + factor + '-' + multiple;

    var basicSmaller;
    if (base === 1 || factor === 1) {
      basicSmaller = 'تذكّر قاعدة الضرب في واحد: أي عدد مضروب في واحد يعطي نفس العدد. كم يكون الناتج؟';
    } else {
      var step = Math.min(factor, base);
      var times = Math.max(factor, base);
      basicSmaller = 'فكّر في العد القفزي بمقدار ' + step + ' عدد ' + times + ' مرات (أو من جدول الضرب). ما الناتج؟';
    }

    var hints = [
      {
        id: idPrefix + '-h1',
        order: 1,
        question: 'كم صفرًا يوجد على يمين العدد ' + multStr + '؟',
        expectedAnswer: String(zeroCount),
        acceptVariants: zeroCountVariants(zeroCount),
        smallerVersion: 'انظر إلى نهاية العدد ' + multStr + ' من جهة اليمين، وعد الأصفار الموجودة هناك واحدًا تلو الآخر. كم صفرًا؟',
        inputType: 'number'
      },
      {
        id: idPrefix + '-h2',
        order: 2,
        question: 'الآن احذف الأصفار مؤقتًا؛ ما ناتج الضرب البسيط: ' + factor + ' × ' + base + '؟',
        expectedAnswer: String(basicFact),
        acceptVariants: [toArabicDigits(basicFact)],
        smallerVersion: basicSmaller,
        inputType: 'number'
      },
      {
        id: idPrefix + '-h3',
        order: 3,
        question: 'رائع! أعد الأصفار التي عددتها إلى يمين ناتج الضرب البسيط؛ كم يكون ناتج ' + factor + ' × ' + multStr + '؟',
        expectedAnswer: String(finalProduct),
        acceptVariants: [toArabicDigits(finalProduct)],
        smallerVersion: 'خذ الناتج الذي توصلت إليه في الخطوة السابقة وضع على يمينه نفس عدد الأصفار الموجودة في ' + multStr + '. ما العدد النهائي؟',
        inputType: 'number'
      }
    ];

    var difficulty = (factor <= 9 && zeroCount === 1)
      ? 'easy'
      : (factor <= 12 && zeroCount <= 2 ? 'medium' : 'hard');

    return {
      id: idPrefix,
      templateType: 'multiply-multiples-of-10',
      isCustom: true,
      statement: 'أوجد ناتج الضرب: ' + factor + ' × ' + multStr,
      params: [factor, multiple],
      difficulty: difficulty,
      hints: hints
    };
  }

  /**
   * Deterministically generate a custom problem and its hint ladder.
   * Supported templateType values: 'compare-numbers', 'multiply-multiples-of-10'.
   * Returns { error: string } when input validation fails.
   */
  function buildCustomProblem(templateType, rawParams) {
    if (templateType === 'compare-numbers') {
      return buildCompareProblem(rawParams);
    }
    if (templateType === 'multiply-multiples-of-10') {
      return buildMultiplyMultiplesOf10Problem(rawParams);
    }
    return {
      error: 'نوع المسألة غير مدعوم حاليًا.'
    };
  }

  function cloneSession(session) {
    return {
      id: session.id,
      lessonId: session.lessonId,
      problemId: session.problemId,
      problemStatement: session.problemStatement,
      isCustom: !!session.isCustom,
      startedAt: session.startedAt,
      completedAt: session.completedAt || null,
      currentHintIndex: session.currentHintIndex || 0,
      wrongAttemptsOnCurrent: session.wrongAttemptsOnCurrent || 0,
      showingSmallerHint: !!session.showingSmallerHint,
      attempts: Array.isArray(session.attempts)
        ? session.attempts.map(function (a) { return Object.assign({}, a); })
        : [],
      hintsUsed: session.hintsUsed || 0,
      smallerHintsTriggered: session.smallerHintsTriggered || 0,
      totalHints: session.totalHints || 0,
      wrongAttemptsTotal: session.wrongAttemptsTotal || 0,
      solvedAlone: !!session.solvedAlone,
      completed: !!session.completed
    };
  }

  /**
   * Create a new problem-solving session for the given lesson and problem.
   */
  function createSession(lessonId, problem, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var hints = problem && Array.isArray(problem.hints) ? problem.hints : [];
    var now = opts.startedAt || new Date().toISOString();
    sessionCounter += 1;
    var problemId = problem && problem.id ? String(problem.id) : 'problem';
    var sessionId = opts.id || ('sess_' + Date.now() + '_' + sessionCounter + '_' + problemId);

    return {
      id: sessionId,
      lessonId: lessonId,
      problemId: problemId,
      problemStatement: problem && problem.statement ? problem.statement : '',
      isCustom: !!opts.isCustom,
      startedAt: now,
      completedAt: null,
      currentHintIndex: 0,
      wrongAttemptsOnCurrent: 0,
      showingSmallerHint: false,
      attempts: [],
      hintsUsed: 0,
      smallerHintsTriggered: 0,
      totalHints: hints.length,
      wrongAttemptsTotal: 0,
      solvedAlone: true,
      completed: false
    };
  }

  /**
   * Return the active hint display state for a session and problem.
   */
  function getCurrentHintState(session, problem) {
    var hints = problem && Array.isArray(problem.hints) ? problem.hints : [];
    var total = hints.length;

    if (!session || session.completed || total === 0 || session.currentHintIndex >= total) {
      return {
        hint: null,
        text: '',
        isSmallerHint: false,
        index: total,
        total: total,
        progressPct: 100
      };
    }

    var index = Math.max(0, Math.min(session.currentHintIndex, total - 1));
    var hint = hints[index];
    var isSmallerHint = !!session.showingSmallerHint && !!hint.smallerVersion;
    var text = isSmallerHint ? hint.smallerVersion : hint.question;
    var progressPct = Math.round((index / total) * 100);

    return {
      hint: hint,
      text: text,
      isSmallerHint: isSmallerHint,
      index: index,
      total: total,
      progressPct: progressPct
    };
  }

  /**
   * Return a progressive, deterministic clue for the current hint based on
   * consecutive wrong attempts on that hint (Levels 1 -> 2 -> 3 -> 4).
   * Never reveals hint.expectedAnswer or the final answer.
   */
  function getProgressiveClue(hint, problem, lesson, wrongAttemptsOnCurrent) {
    var attempts = Number(wrongAttemptsOnCurrent) || 0;
    if (attempts <= 0) {
      return null;
    }

    if (attempts === 1) {
      var steps = lesson && Array.isArray(lesson.explanationSteps) ? lesson.explanationSteps : [];
      var stepIdx = (hint && Number(hint.order) > 0) ? Number(hint.order) - 1 : 0;
      var stepText = steps[stepIdx] || steps[0] ||
        'اقرأ السؤال بهدوء وحدّد المعطيات المطلوبة، ثم نفّذ العملية خطوة بخطوة.';
      return {
        level: 1,
        title: 'جرّب هذه الخطوة من الشرح',
        text: stepText
      };
    }

    if (attempts === 2) {
      var smaller = (hint && hint.smallerVersion)
        ? hint.smallerVersion
        : ((hint && hint.question) ? hint.question : 'ركّز في الخطوة الأساسية وأعد الحساب بهدوء.');
      return {
        level: 2,
        title: 'سؤال أبسط يساعدك',
        text: smaller
      };
    }

    if (attempts === 3) {
      var inputType = (hint && hint.inputType) ? hint.inputType : 'text';
      var expectedRaw = (hint && hint.expectedAnswer !== undefined && hint.expectedAnswer !== null)
        ? toWesternDigits(String(hint.expectedAnswer)).trim()
        : '';
      var expectedCleanNum = expectedRaw.replace(/[\s,_\u066C]/g, '');
      var level3Text;

      if (inputType === 'symbol') {
        level3Text = 'راجع معنى العلامات: (>) تعني أن العدد الأول أكبر، (<) تعني أن العدد الأول أصغر، و(=) تعني أنهما متساويان. قارن من اليسار حتى أول منزلة مختلفة.';
      } else if (expectedRaw.indexOf('/') !== -1) {
        var fracEx = expectedRaw === '3/5' ? '2/7' : '3/5';
        level3Text = 'اكتب الكسر بصيغة البسط/المقام مفصولين بعلامة / (مثل شكل ' + fracEx + '). تحقّق من البسط جيداً وتأكّد أن المقام لم يتغيّر عن المطلوب في السؤال.';
      } else if (expectedRaw.indexOf('.') !== -1 || expectedRaw.indexOf('\u066B') !== -1) {
        var normDec = expectedRaw.replace(/\u066B/g, '.');
        var decEx = normDec === '0.4' ? '0.6' : '0.4';
        level3Text = 'تأكّد من وضع العلامة العشرية (.) في مكانها الصحيح (مثل شكل ' + decEx + ')، وراجع الأرقام على يسار العلامة ويمينها ومنزلة كل رقم.';
      } else if (/^\d{2,}$/.test(expectedCleanNum)) {
        level3Text = 'الإجابة تتكوّن من ' + String(expectedCleanNum.length) +
          ' أرقام — راجع كل منزلة على حدة (الآحاد، العشرات، المئات...)، وهل يوجد صفر حافظ للمنزلة؟';
      } else {
        level3Text = 'جرّب العدّ تصاعدياً أو التحقّق بالعملية العكسية (الجمع بدل الطرح أو الضرب بدل القسمة): هل يتوافق ناتجك مع السؤال؟';
      }

      return {
        level: 3,
        title: 'إيضاح أكثر يساعدك',
        text: level3Text
      };
    }

    // Level 4+ (4 or more consecutive wrong attempts)
    var ex = lesson && lesson.example;
    var pStmt = (problem && problem.statement) ? String(problem.statement).trim() : '';
    if (
      ex &&
      ex.statement &&
      String(ex.statement).trim() !== pStmt &&
      Array.isArray(ex.walkthrough) &&
      ex.walkthrough.length > 0
    ) {
      return {
        level: 4,
        title: 'مثال مشابه يوضّح لك الطريقة',
        text: attempts >= 5
          ? 'لا بأس بالمحاولة الهادئة! راجع خطوات المثال المشابه وطبّق كل خطوة بالترتيب على أرقام سؤالك:'
          : 'طبّق نفس خطوات المثال التالي على أرقام سؤالك:',
        exampleStatement: ex.statement,
        exampleWalkthrough: ex.walkthrough.slice()
      };
    }

    return {
      level: 4,
      title: 'مثال مشابه يوضّح لك الطريقة',
      text: 'راجع سؤالك بهذه الخطوات الثلاث: 1) اكتب الأرقام المعطاة بوضوح. 2) حدّد العملية المطلوبة أو المنزلة التي نقارنها. 3) نفّذ الحساب ببطء ثم راجعه مرة أخرى قبل الإجابة.'
    };
  }

  /**
   * Process a student's answer for the current hint WITHOUT mutating the input session.
   *
   * Counting policy:
   * - Empty input: does not count as wrong, does not affect solvedAlone or hintsUsed.
   * - Wrong attempt #1: solvedAlone becomes false; gentle retry message shown.
   * - Wrong attempt #2: showingSmallerHint becomes true; smallerHintsTriggered and hintsUsed
   *   each increment by 1; hint switches to hint.smallerVersion.
   * - Wrong attempt #3+: remains on hint.smallerVersion with patient encouragement; hintsUsed
   *   is not incremented again for the same hint; expectedAnswer is never revealed.
   * - Correct answer: advances to the next hint with varied warm Arabic encouragement.
   */
  function submitHintAnswer(session, problem, userAnswer) {
    var next = cloneSession(session);
    var hints = problem && Array.isArray(problem.hints) ? problem.hints : [];
    var total = hints.length;
    next.totalHints = total;

    if (next.completed || total === 0 || next.currentHintIndex >= total) {
      next.completed = true;
      return {
        session: next,
        correct: false,
        finished: true,
        movedToNext: false,
        showSmallerHint: false,
        message: ALREADY_COMPLETED_MESSAGE,
        currentHint: null,
        hintText: '',
        isSmallerHint: false,
        solvedAlone: !!next.solvedAlone,
        hintsUsed: next.hintsUsed,
        guidanceLevel: 0,
        emptyInput: false
      };
    }

    var state = getCurrentHintState(next, problem);
    var currentHint = state.hint;
    var rawStr = userAnswer === null || userAnswer === undefined ? '' : String(userAnswer);
    var trimmedInput = rawStr.trim();

    if (trimmedInput === '' || normalizeAnswer(trimmedInput, currentHint.inputType) === '') {
      return {
        session: next,
        correct: false,
        finished: false,
        movedToNext: false,
        showSmallerHint: state.isSmallerHint,
        message: EMPTY_INPUT_MESSAGE,
        currentHint: currentHint,
        hintText: state.text,
        isSmallerHint: state.isSmallerHint,
        solvedAlone: !!next.solvedAlone,
        hintsUsed: next.hintsUsed,
        guidanceLevel: Math.min(next.wrongAttemptsOnCurrent, 4),
        emptyInput: true
      };
    }

    var timestamp = new Date().toISOString();
    var isCorrect = checkAnswer(currentHint, trimmedInput);

    next.attempts.push({
      hintId: currentHint.id,
      hintOrder: currentHint.order,
      hintQuestion: state.text,
      answer: trimmedInput,
      correct: isCorrect,
      usedSmallerVersion: state.isSmallerHint,
      timestamp: timestamp
    });

    if (isCorrect) {
      var msgIdx = (next.currentHintIndex) % CORRECT_MESSAGES.length;
      next.wrongAttemptsOnCurrent = 0;
      next.showingSmallerHint = false;
      next.currentHintIndex += 1;

      if (next.currentHintIndex >= total) {
        next.completed = true;
        next.completedAt = timestamp;
        next.solvedAlone = (next.wrongAttemptsTotal === 0 && next.smallerHintsTriggered === 0);
        return {
          session: next,
          correct: true,
          finished: true,
          movedToNext: false,
          showSmallerHint: false,
          message: next.solvedAlone ? SOLVED_ALONE_MESSAGE : SOLVED_WITH_HINTS_MESSAGE,
          currentHint: null,
          hintText: '',
          isSmallerHint: false,
          solvedAlone: next.solvedAlone,
          hintsUsed: next.hintsUsed,
          guidanceLevel: 0,
          emptyInput: false
        };
      }

      var afterState = getCurrentHintState(next, problem);
      return {
        session: next,
        correct: true,
        finished: false,
        movedToNext: true,
        showSmallerHint: false,
        message: CORRECT_MESSAGES[msgIdx],
        currentHint: afterState.hint,
        hintText: afterState.text,
        isSmallerHint: afterState.isSmallerHint,
        solvedAlone: !!next.solvedAlone,
        hintsUsed: next.hintsUsed,
        guidanceLevel: 0,
        emptyInput: false
      };
    }

    // Wrong answer path
    next.wrongAttemptsOnCurrent += 1;
    next.wrongAttemptsTotal += 1;
    next.solvedAlone = false;

    var message;
    var triggeredSmaller = false;
    var guidanceLevel = Math.min(next.wrongAttemptsOnCurrent, 4);

    if (next.wrongAttemptsOnCurrent === 1) {
      message = RETRY_MESSAGES[0];
    } else if (next.wrongAttemptsOnCurrent === 2) {
      next.showingSmallerHint = true;
      next.smallerHintsTriggered += 1;
      next.hintsUsed += 1;
      triggeredSmaller = true;
      message = SMALLER_TRIGGER_MESSAGE;
    } else if (next.wrongAttemptsOnCurrent === 3) {
      next.showingSmallerHint = true;
      triggeredSmaller = true;
      message = SMALLER_RETRY_MESSAGES[0];
    } else if (next.wrongAttemptsOnCurrent === 4) {
      next.showingSmallerHint = true;
      triggeredSmaller = true;
      message = LEVEL4_TRIGGER_MESSAGE;
    } else {
      next.showingSmallerHint = true;
      triggeredSmaller = true;
      var smallerIdx = (next.wrongAttemptsOnCurrent - 3) % SMALLER_RETRY_MESSAGES.length;
      message = SMALLER_RETRY_MESSAGES[smallerIdx];
    }

    var updatedState = getCurrentHintState(next, problem);
    return {
      session: next,
      correct: false,
      finished: false,
      movedToNext: false,
      showSmallerHint: triggeredSmaller,
      message: message,
      currentHint: updatedState.hint,
      hintText: updatedState.text,
      isSmallerHint: updatedState.isSmallerHint,
      solvedAlone: false,
      hintsUsed: next.hintsUsed,
      guidanceLevel: guidanceLevel,
      emptyInput: false
    };
  }

  /* ============================ Storage Helpers ============================ */

  function getStorage() {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        return globalThis.localStorage;
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
      if (typeof localStorage !== 'undefined' && localStorage) {
        return localStorage;
      }
    } catch (err) {
      return null;
    }
    return null;
  }

  function safeReadJson(key, fallback) {
    var storage = getStorage();
    if (!storage) return fallback;
    try {
      var raw = storage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function safeWriteJson(key, value) {
    var storage = getStorage();
    if (!storage) return false;
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function loadSessions() {
    var data = safeReadJson(STORAGE_KEYS.sessions, []);
    return Array.isArray(data) ? data : [];
  }

  function saveSession(session) {
    if (!session || !session.id) return null;
    var sessions = loadSessions();
    var idx = -1;
    for (var i = 0; i < sessions.length; i++) {
      if (sessions[i] && sessions[i].id === session.id) {
        idx = i;
        break;
      }
    }
    var copy = cloneSession(session);
    if (idx >= 0) {
      sessions[idx] = copy;
    } else {
      sessions.push(copy);
    }
    safeWriteJson(STORAGE_KEYS.sessions, sessions);
    syncActiveStudentToRegistry();
    return copy;
  }

  function getSessionsByLesson(lessonId) {
    var sessions = loadSessions();
    return sessions.filter(function (s) {
      return s && s.lessonId === lessonId;
    });
  }

  function deleteSession(sessionId) {
    var sessions = loadSessions();
    var next = sessions.filter(function (s) {
      return s && s.id !== sessionId;
    });
    if (next.length === sessions.length) return false;
    safeWriteJson(STORAGE_KEYS.sessions, next);
    syncActiveStudentToRegistry();
    return true;
  }

  function loadPracticeResults() {
    var data = safeReadJson(STORAGE_KEYS.practice, {});
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  }

  function savePracticeResult(lessonId, payload) {
    if (!lessonId || !payload) return null;
    var all = loadPracticeResults();
    if (!Array.isArray(all[lessonId])) {
      all[lessonId] = [];
    }
    var total = Number(payload.total) || 0;
    var correct = Number(payload.correct) || 0;
    var pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    var record = {
      id: 'prac_' + Date.now() + '_' + (all[lessonId].length + 1) + '_' + lessonId,
      lessonId: lessonId,
      total: total,
      correct: correct,
      percentage: pct,
      answers: Array.isArray(payload.answers) ? payload.answers.slice() : [],
      completedAt: payload.completedAt || new Date().toISOString()
    };
    all[lessonId].push(record);
    safeWriteJson(STORAGE_KEYS.practice, all);
    syncActiveStudentToRegistry();
    return record;
  }

  function getPracticeResults(lessonId) {
    var all = loadPracticeResults();
    return Array.isArray(all[lessonId]) ? all[lessonId] : [];
  }

  /**
   * Check a no-hint independent question answer using the same normalization
   * rules as checkAnswer (expectedAnswer + acceptVariants).
   */
  function checkIndependentAnswer(question, userAnswer) {
    return checkAnswer(question, userAnswer);
  }

  function loadIndependentResults() {
    var data = safeReadJson(STORAGE_KEYS.independent, {});
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  }

  function saveIndependentAttempt(lessonId, question, userAnswer, correct) {
    if (!lessonId || !question || !question.id) return null;
    var all = loadIndependentResults();
    if (!all[lessonId] || typeof all[lessonId] !== 'object' || Array.isArray(all[lessonId])) {
      all[lessonId] = {};
    }
    var qId = String(question.id);
    var existing = all[lessonId][qId];
    var isCorrect = typeof correct === 'boolean' ? correct : checkIndependentAnswer(question, userAnswer);
    var trimmed = userAnswer === null || userAnswer === undefined ? '' : String(userAnswer).trim();
    var attempts = existing && Array.isArray(existing.attempts) ? existing.attempts.slice() : [];
    attempts.push({
      answer: trimmed,
      correct: isCorrect,
      timestamp: new Date().toISOString()
    });
    var record = {
      lessonId: lessonId,
      questionId: qId,
      statement: question.statement || (existing && existing.statement) || '',
      attempts: attempts,
      solved: (existing && existing.solved) ? true : isCorrect,
      attemptsCount: attempts.length
    };
    all[lessonId][qId] = record;
    safeWriteJson(STORAGE_KEYS.independent, all);
    syncActiveStudentToRegistry();
    return Object.assign({}, record, { attempts: attempts.slice() });
  }

  function getIndependentByLesson(lessonId) {
    var all = loadIndependentResults();
    var map = all[lessonId];
    return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
  }

  function normalizeStudentKey(name) {
    if (name === null || name === undefined) return '';
    return String(name)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function loadStudentsRegistry() {
    var data = safeReadJson(STORAGE_KEYS.students, {});
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  }

  function saveStudentsRegistry(registry) {
    safeWriteJson(STORAGE_KEYS.students, registry && typeof registry === 'object' ? registry : {});
  }

  function syncActiveStudentToRegistry() {
    var activeName = getStudentName();
    if (!activeName) return null;
    var key = normalizeStudentKey(activeName);
    if (!key) return null;
    var reg = loadStudentsRegistry();
    reg[key] = {
      name: activeName,
      sessions: loadSessions(),
      practice: loadPracticeResults(),
      independent: loadIndependentResults(),
      updatedAt: new Date().toISOString()
    };
    saveStudentsRegistry(reg);
    return key;
  }

  function getStudentName() {
    var storage = getStorage();
    if (!storage) return '';
    try {
      var raw = storage.getItem(STORAGE_KEYS.student);
      if (!raw) return '';
      return String(raw).replace(/\s+/g, ' ').trim();
    } catch (err) {
      return '';
    }
  }

  function setStudentName(name) {
    var cleaned = name === null || name === undefined
      ? ''
      : String(name).replace(/\s+/g, ' ').trim();
    if (cleaned.length > 60) {
      cleaned = cleaned.slice(0, 60).trim();
    }
    var storage = getStorage();
    var prevName = getStudentName();
    var prevKey = normalizeStudentKey(prevName);
    var nextKey = normalizeStudentKey(cleaned);

    if (storage) {
      try {
        var reg = loadStudentsRegistry();
        if (prevKey) {
          reg[prevKey] = {
            name: prevName,
            sessions: loadSessions(),
            practice: loadPracticeResults(),
            independent: loadIndependentResults(),
            updatedAt: new Date().toISOString()
          };
        }

        if (cleaned && nextKey) {
          if (nextKey !== prevKey) {
            var existing = reg[nextKey];
            if (existing && typeof existing === 'object') {
              safeWriteJson(STORAGE_KEYS.sessions, Array.isArray(existing.sessions) ? existing.sessions : []);
              safeWriteJson(STORAGE_KEYS.practice, existing.practice && typeof existing.practice === 'object' ? existing.practice : {});
              safeWriteJson(STORAGE_KEYS.independent, existing.independent && typeof existing.independent === 'object' ? existing.independent : {});
              existing.name = cleaned;
              existing.updatedAt = new Date().toISOString();
            } else {
              safeWriteJson(STORAGE_KEYS.sessions, []);
              safeWriteJson(STORAGE_KEYS.practice, {});
              safeWriteJson(STORAGE_KEYS.independent, {});
              reg[nextKey] = {
                name: cleaned,
                sessions: [],
                practice: {},
                independent: {},
                updatedAt: new Date().toISOString()
              };
            }
          } else if (reg[nextKey]) {
            reg[nextKey].name = cleaned;
            reg[nextKey].updatedAt = new Date().toISOString();
          } else {
            reg[nextKey] = {
              name: cleaned,
              sessions: loadSessions(),
              practice: loadPracticeResults(),
              independent: loadIndependentResults(),
              updatedAt: new Date().toISOString()
            };
          }
          storage.setItem(STORAGE_KEYS.student, cleaned);
        } else {
          storage.removeItem(STORAGE_KEYS.student);
        }
        saveStudentsRegistry(reg);
      } catch (err) {
        // ignore storage errors in restricted environments
      }
    }
    return cleaned;
  }

  function clearStudentName() {
    var storage = getStorage();
    if (!storage) return false;
    try {
      storage.removeItem(STORAGE_KEYS.student);
      return true;
    } catch (err) {
      return false;
    }
  }

  function getStudentsList() {
    syncActiveStudentToRegistry();
    var reg = loadStudentsRegistry();
    var keys = Object.keys(reg);
    return keys.map(function (k) {
      var entry = reg[k] || {};
      return {
        key: k,
        name: String(entry.name || k),
        updatedAt: String(entry.updatedAt || '')
      };
    }).sort(function (a, b) {
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
  }

  function deleteStudent(studentKeyOrName) {
    var key = normalizeStudentKey(studentKeyOrName);
    if (!key) return false;
    var reg = loadStudentsRegistry();
    var activeName = getStudentName();
    var activeKey = normalizeStudentKey(activeName);
    var storage = getStorage();
    if (key === '__legacy__') {
      if (storage) {
        try {
          storage.removeItem(STORAGE_KEYS.sessions);
          storage.removeItem(STORAGE_KEYS.practice);
          storage.removeItem(STORAGE_KEYS.independent);
        } catch (err) { /* ignore */ }
      }
      return true;
    }
    var existed = Object.prototype.hasOwnProperty.call(reg, key) || (activeKey && activeKey === key);
    if (!existed) return false;
    delete reg[key];
    saveStudentsRegistry(reg);
    if (activeKey && activeKey === key && storage) {
      try {
        storage.removeItem(STORAGE_KEYS.sessions);
        storage.removeItem(STORAGE_KEYS.practice);
        storage.removeItem(STORAGE_KEYS.independent);
        storage.removeItem(STORAGE_KEYS.student);
      } catch (err) {
        // ignore
      }
    }
    return true;
  }

  function clearStudentData(studentKeyOrName) {
    var key = normalizeStudentKey(studentKeyOrName);
    if (!key) return false;
    if (key === '__legacy__') {
      safeWriteJson(STORAGE_KEYS.sessions, []);
      safeWriteJson(STORAGE_KEYS.practice, {});
      safeWriteJson(STORAGE_KEYS.independent, {});
      return true;
    }
    syncActiveStudentToRegistry();
    var reg = loadStudentsRegistry();
    if (!Object.prototype.hasOwnProperty.call(reg, key)) return false;
    reg[key].sessions = [];
    reg[key].practice = {};
    reg[key].independent = {};
    reg[key].updatedAt = new Date().toISOString();
    saveStudentsRegistry(reg);
    if (normalizeStudentKey(getStudentName()) === key) {
      safeWriteJson(STORAGE_KEYS.sessions, []);
      safeWriteJson(STORAGE_KEYS.practice, {});
      safeWriteJson(STORAGE_KEYS.independent, {});
    }
    return true;
  }

  function clearAllData(options) {
    var storage = getStorage();
    if (!storage) return false;
    var opts = options && typeof options === 'object' ? options : {};
    try {
      storage.removeItem(STORAGE_KEYS.sessions);
      storage.removeItem(STORAGE_KEYS.practice);
      storage.removeItem(STORAGE_KEYS.independent);
      if (opts.keepStudent) {
        var activeName = getStudentName();
        var activeKey = normalizeStudentKey(activeName);
        if (activeKey) {
          var reg = loadStudentsRegistry();
          reg[activeKey] = {
            name: activeName,
            sessions: [],
            practice: {},
            independent: {},
            updatedAt: new Date().toISOString()
          };
          saveStudentsRegistry(reg);
        }
      } else {
        storage.removeItem(STORAGE_KEYS.student);
        storage.removeItem(STORAGE_KEYS.students);
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ============================ Teacher Summary ============================ */

  function buildSummaryFromData(studentName, allSessions, allPractice, allIndependent, lessons, meta) {
    var lessonList = Array.isArray(lessons) ? lessons : [];
    var sessionsArr = Array.isArray(allSessions) ? allSessions : [];
    var practiceMap = allPractice && typeof allPractice === 'object' ? allPractice : {};
    var independentMap = allIndependent && typeof allIndependent === 'object' ? allIndependent : {};
    var extra = meta && typeof meta === 'object' ? meta : {};

    var totalPracticeRuns = 0;
    var practiceKeys = Object.keys(practiceMap);
    for (var pk = 0; pk < practiceKeys.length; pk++) {
      var list = practiceMap[practiceKeys[pk]];
      if (Array.isArray(list)) {
        totalPracticeRuns += list.length;
      }
    }

    var masteredCount = 0;
    var independentSolvedTotal = 0;
    var totalCorrectAttempts = 0;
    var totalWrongAttempts = 0;
    var byLesson = lessonList.map(function (lesson) {
      var lessonId = lesson.id;
      var sessions = sessionsArr
        .filter(function (s) { return s && s.lessonId === lessonId; })
        .slice()
        .sort(function (a, b) {
          return String(b.startedAt || '').localeCompare(String(a.startedAt || ''));
        });

      var completedSessions = 0;
      var solvedAloneCount = 0;
      var totalAttempts = 0;
      var wrongAttempts = 0;
      var hintsUsedTotal = 0;
      var wrongStepMap = {};

      for (var i = 0; i < sessions.length; i++) {
        var s = sessions[i];
        if (s.completed) {
          completedSessions += 1;
          if (s.solvedAlone) {
            solvedAloneCount += 1;
          }
        }
        hintsUsedTotal += Number(s.hintsUsed) || 0;

        if (Array.isArray(s.attempts)) {
          totalAttempts += s.attempts.length;
          for (var j = 0; j < s.attempts.length; j++) {
            var att = s.attempts[j];
            if (!att.correct) {
              wrongAttempts += 1;
              var key = String(s.problemId) + '::' + String(att.hintOrder);
              if (!wrongStepMap[key]) {
                wrongStepMap[key] = {
                  problemId: s.problemId,
                  problemStatement: s.problemStatement || '',
                  hintOrder: att.hintOrder,
                  hintQuestion: att.hintQuestion || '',
                  wrongCount: 0
                };
              }
              wrongStepMap[key].wrongCount += 1;
            }
          }
        } else {
          wrongAttempts += Number(s.wrongAttemptsTotal) || 0;
        }
      }

      var wrongSteps = Object.keys(wrongStepMap)
        .map(function (k) { return wrongStepMap[k]; })
        .sort(function (a, b) {
          if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
          return (Number(a.hintOrder) || 0) - (Number(b.hintOrder) || 0);
        });

      var lessonPractice = Array.isArray(practiceMap[lessonId]) ? practiceMap[lessonId] : [];
      var practiceRuns = lessonPractice.length;
      var bestPracticePct = 0;
      for (var p = 0; p < lessonPractice.length; p++) {
        var rec = lessonPractice[p];
        var pct = typeof rec.percentage === 'number'
          ? rec.percentage
          : (rec.total > 0 ? Math.round((rec.correct / rec.total) * 100) : 0);
        if (pct > bestPracticePct) bestPracticePct = pct;
      }

      var mastered = (completedSessions >= 1 && solvedAloneCount >= 1) ||
        (completedSessions >= 2 && bestPracticePct >= 80);

      if (mastered) masteredCount += 1;

      var masteryReason;
      if (completedSessions >= 1 && solvedAloneCount >= 1) {
        masteryReason = 'أتقن الدرس بحل مسألة كاملة بمفرده بدون مساعدة إضافية';
      } else if (completedSessions >= 2 && bestPracticePct >= 80) {
        masteryReason = 'أتقن الدرس بإكمال جلستين على الأقل والحصول على 80% أو أكثر في التدريب';
      } else if (completedSessions === 0) {
        masteryReason = 'لم يكمل أي مسألة بعد';
      } else {
        masteryReason = 'أكمل ' + completedSessions + ' مسألة؛ يحتاج لحل مسألة بمفرده أو إكمال مسألتين مع نتيجة 80% فأكثر في التدريب';
      }

      var lessonIndMap = (independentMap[lessonId] && typeof independentMap[lessonId] === 'object' && !Array.isArray(independentMap[lessonId]))
        ? independentMap[lessonId]
        : {};
      var independentTotal = Array.isArray(lesson.independentQuestions) ? lesson.independentQuestions.length : 5;
      var independentSolvedCount = 0;
      var independentAttempts = 0;
      var independentWrongTotal = 0;
      var independentCorrectTotal = 0;
      var independentWrong = [];
      var indKeys = Object.keys(lessonIndMap);
      for (var ik = 0; ik < indKeys.length; ik++) {
        var indRec = lessonIndMap[indKeys[ik]];
        if (!indRec) continue;
        if (indRec.solved) independentSolvedCount += 1;
        var indAtts = Array.isArray(indRec.attempts) ? indRec.attempts : [];
        independentAttempts += indAtts.length || (Number(indRec.attemptsCount) || 0);
        var indWrongCount = 0;
        var lastWrongAnswer = '';
        for (var ia = 0; ia < indAtts.length; ia++) {
          if (!indAtts[ia].correct) {
            indWrongCount += 1;
            independentWrongTotal += 1;
            lastWrongAnswer = indAtts[ia].answer;
          } else {
            independentCorrectTotal += 1;
          }
        }
        if (indWrongCount > 0) {
          independentWrong.push({
            questionId: indRec.questionId || indKeys[ik],
            statement: indRec.statement || '',
            wrongCount: indWrongCount,
            lastWrongAnswer: lastWrongAnswer
          });
        }
      }
      independentSolvedTotal += independentSolvedCount;

      var hintedCorrect = Math.max(0, totalAttempts - wrongAttempts);
      var correctAttempts = hintedCorrect + independentCorrectTotal;
      var wrongAttemptsTotal = wrongAttempts + independentWrongTotal;
      var totalAllAttempts = correctAttempts + wrongAttemptsTotal;
      var successPct = totalAllAttempts > 0 ? Math.round((correctAttempts / totalAllAttempts) * 100) : 0;

      totalCorrectAttempts += correctAttempts;
      totalWrongAttempts += wrongAttemptsTotal;

      var masteryLevel;
      var masteryLabel;
      if (mastered) {
        masteryLevel = 'mastered';
        masteryLabel = 'متقن';
      } else if (totalAllAttempts === 0 && sessions.length === 0 && practiceRuns === 0) {
        masteryLevel = 'not_started';
        masteryLabel = 'لم يبدأ بعد';
      } else if (successPct >= 60 || completedSessions >= 1 || independentSolvedCount >= 1) {
        masteryLevel = 'progressing';
        masteryLabel = 'في تقدم';
      } else {
        masteryLevel = 'needs_review';
        masteryLabel = 'يحتاج مراجعة';
      }

      return {
        lessonId: lessonId,
        title: lesson.title || '',
        unit: lesson.unit || '',
        sessions: sessions,
        totalSessions: sessions.length,
        completedSessions: completedSessions,
        totalAttempts: totalAttempts,
        wrongAttempts: wrongAttempts,
        correctAttempts: correctAttempts,
        wrongAttemptsTotal: wrongAttemptsTotal,
        totalAllAttempts: totalAllAttempts,
        successPct: successPct,
        wrongSteps: wrongSteps,
        hintsUsedTotal: hintsUsedTotal,
        solvedAloneCount: solvedAloneCount,
        practiceRuns: practiceRuns,
        bestPracticePct: bestPracticePct,
        independentSolvedCount: independentSolvedCount,
        independentTotal: independentTotal,
        independentAttempts: independentAttempts,
        independentWrong: independentWrong,
        mastered: mastered,
        masteryLevel: masteryLevel,
        masteryLabel: masteryLabel,
        masteryReason: masteryReason
      };
    });

    var overallCompleted = 0;
    var overallSolvedAlone = 0;
    var overallHintsUsed = 0;
    for (var k = 0; k < sessionsArr.length; k++) {
      var sess = sessionsArr[k];
      if (!sess) continue;
      if (sess.completed) {
        overallCompleted += 1;
        if (sess.solvedAlone) overallSolvedAlone += 1;
      }
      overallHintsUsed += Number(sess.hintsUsed) || 0;
    }

    var overallAllAttempts = totalCorrectAttempts + totalWrongAttempts;
    var overallSuccessPct = overallAllAttempts > 0
      ? Math.round((totalCorrectAttempts / overallAllAttempts) * 100)
      : 0;

    return {
      key: extra.key || normalizeStudentKey(studentName),
      studentName: studentName || '',
      updatedAt: extra.updatedAt || '',
      overall: {
        totalSessions: sessionsArr.length,
        completedSessions: overallCompleted,
        solvedAloneCount: overallSolvedAlone,
        totalHintsUsed: overallHintsUsed,
        totalPracticeRuns: totalPracticeRuns,
        independentSolvedTotal: independentSolvedTotal,
        totalCorrectAttempts: totalCorrectAttempts,
        totalWrongAttempts: totalWrongAttempts,
        overallSuccessPct: overallSuccessPct,
        masteredCount: masteredCount,
        totalSeededLessons: lessonList.length
      },
      byLesson: byLesson
    };
  }

  /**
   * Aggregate sessions and practice results into a teacher summary report.
   */
  function getTeacherSummary(lessons) {
    return buildSummaryFromData(
      getStudentName(),
      loadSessions(),
      loadPracticeResults(),
      loadIndependentResults(),
      lessons
    );
  }

  function getStudentSummaryByKey(studentKey, lessons) {
    var key = normalizeStudentKey(studentKey);
    if (!key) return null;
    if (key === '__legacy__') {
      return buildSummaryFromData(
        'طالب غير مسمى',
        loadSessions(),
        loadPracticeResults(),
        loadIndependentResults(),
        lessons,
        { key: '__legacy__', updatedAt: '' }
      );
    }
    syncActiveStudentToRegistry();
    var reg = loadStudentsRegistry();
    var entry = reg[key];
    if (!entry || typeof entry !== 'object') return null;
    return buildSummaryFromData(
      entry.name || key,
      entry.sessions,
      entry.practice,
      entry.independent,
      lessons,
      { key: key, updatedAt: entry.updatedAt || '' }
    );
  }

  function getAllStudentsSummaries(lessons) {
    syncActiveStudentToRegistry();
    var reg = loadStudentsRegistry();
    var keys = Object.keys(reg);
    var out = keys.map(function (k) {
      var entry = reg[k] || {};
      return buildSummaryFromData(
        entry.name || k,
        entry.sessions,
        entry.practice,
        entry.independent,
        lessons,
        { key: k, updatedAt: entry.updatedAt || '' }
      );
    }).sort(function (a, b) {
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });

    if (out.length === 0) {
      var legacySessions = loadSessions();
      var legacyPractice = loadPracticeResults();
      var legacyInd = loadIndependentResults();
      if (legacySessions.length > 0 || Object.keys(legacyPractice).length > 0 || Object.keys(legacyInd).length > 0) {
        out.push(buildSummaryFromData(
          'طالب غير مسمى',
          legacySessions,
          legacyPractice,
          legacyInd,
          lessons,
          { key: '__legacy__', updatedAt: '' }
        ));
      }
    }
    return out;
  }

  function getActiveStudentSnapshot() {
    var activeName = getStudentName();
    if (!activeName) return null;
    var key = normalizeStudentKey(activeName);
    if (!key) return null;
    return {
      key: key,
      name: activeName,
      sessions: loadSessions(),
      practice: loadPracticeResults(),
      independent: loadIndependentResults(),
      updatedAt: new Date().toISOString()
    };
  }

  function getStudentSnapshotByKey(studentKeyOrName) {
    var key = normalizeStudentKey(studentKeyOrName);
    if (!key) return null;
    syncActiveStudentToRegistry();
    var reg = loadStudentsRegistry();
    var entry = reg[key];
    if (!entry || typeof entry !== 'object') return null;
    return {
      key: key,
      name: String(entry.name || key),
      sessions: Array.isArray(entry.sessions) ? entry.sessions : [],
      practice: entry.practice && typeof entry.practice === 'object' ? entry.practice : {},
      independent: entry.independent && typeof entry.independent === 'object' ? entry.independent : {},
      updatedAt: String(entry.updatedAt || new Date().toISOString())
    };
  }

  function mergeCloudStudents(remoteEntries) {
    if (!Array.isArray(remoteEntries) || remoteEntries.length === 0) return 0;
    syncActiveStudentToRegistry();
    var reg = loadStudentsRegistry();
    var mergedCount = 0;
    for (var i = 0; i < remoteEntries.length; i++) {
      var item = remoteEntries[i];
      if (!item || typeof item !== 'object') continue;
      var key = normalizeStudentKey(item.key || item.name);
      var name = String(item.name || '').replace(/\s+/g, ' ').trim();
      if (!key || !name) continue;
      var existing = reg[key];
      var remoteTs = String(item.updatedAt || '');
      var localTs = existing ? String(existing.updatedAt || '') : '';
      if (!existing || remoteTs >= localTs) {
        reg[key] = {
          name: name,
          sessions: Array.isArray(item.sessions) ? item.sessions : [],
          practice: item.practice && typeof item.practice === 'object' ? item.practice : {},
          independent: item.independent && typeof item.independent === 'object' ? item.independent : {},
          updatedAt: remoteTs || new Date().toISOString()
        };
        mergedCount++;
      }
    }
    if (mergedCount > 0) {
      saveStudentsRegistry(reg);
      var activeKey = normalizeStudentKey(getStudentName());
      if (activeKey && reg[activeKey]) {
        safeWriteJson(STORAGE_KEYS.sessions, reg[activeKey].sessions);
        safeWriteJson(STORAGE_KEYS.practice, reg[activeKey].practice);
        safeWriteJson(STORAGE_KEYS.independent, reg[activeKey].independent);
      }
    }
    return mergedCount;
  }

  return {
    STORAGE_KEYS: STORAGE_KEYS,
    toWesternDigits: toWesternDigits,
    toArabicDigits: toArabicDigits,
    normalizeAnswer: normalizeAnswer,
    normalizeStudentKey: normalizeStudentKey,
    checkAnswer: checkAnswer,
    buildCustomProblem: buildCustomProblem,
    createSession: createSession,
    getCurrentHintState: getCurrentHintState,
    getProgressiveClue: getProgressiveClue,
    submitHintAnswer: submitHintAnswer,
    loadSessions: loadSessions,
    saveSession: saveSession,
    getSessionsByLesson: getSessionsByLesson,
    deleteSession: deleteSession,
    loadPracticeResults: loadPracticeResults,
    savePracticeResult: savePracticeResult,
    getPracticeResults: getPracticeResults,
    checkIndependentAnswer: checkIndependentAnswer,
    loadIndependentResults: loadIndependentResults,
    saveIndependentAttempt: saveIndependentAttempt,
    getIndependentByLesson: getIndependentByLesson,
    getStudentName: getStudentName,
    setStudentName: setStudentName,
    clearStudentName: clearStudentName,
    getStudentsList: getStudentsList,
    deleteStudent: deleteStudent,
    clearStudentData: clearStudentData,
    clearAllData: clearAllData,
    getActiveStudentSnapshot: getActiveStudentSnapshot,
    getStudentSnapshotByKey: getStudentSnapshotByKey,
    mergeCloudStudents: mergeCloudStudents,
    getTeacherSummary: getTeacherSummary,
    getStudentSummaryByKey: getStudentSummaryByKey,
    getAllStudentsSummaries: getAllStudentsSummaries
  };
});
