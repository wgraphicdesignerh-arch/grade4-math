import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

let passed = 0;
let failed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed += 1;
    const msg = err && err.message ? err.message : String(err);
    failures.push({ name, msg });
    console.log(`FAIL  ${name}\n      -> ${msg}`);
  }
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function toWestern(str) {
  return String(str).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (ch) => {
    const c = ch.charCodeAt(0);
    return c >= 0x0660 && c <= 0x0669 ? String(c - 0x0660) : String(c - 0x06f0);
  });
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsStandaloneNumber(text, numStr) {
  const norm = toWestern(text).replace(/[,\u066C]/g, '');
  const re = new RegExp(`(?<!\\d)${escapeRegExp(numStr)}(?!\\d)`);
  return re.test(norm);
}

function endsWithQuestionMark(text) {
  const t = String(text || '').trim();
  return t.endsWith('؟') || t.endsWith('?');
}

function makeMockLocalStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, val) {
      store.set(String(key), String(val));
    },
    removeItem(key) {
      store.delete(String(key));
    },
    clear() {
      store.clear();
    },
    get size() {
      return store.size;
    }
  };
}

function checkNoExternalUrls(content, label) {
  const matches = content.match(/https?:\/\/[^\s"'<>)]+|\/\/[a-z0-9.-]+\.[a-z]{2,}/gi) || [];
  const allowed = matches.filter((m) => !/^http:\/\/www\.w3\.org\/2000\/svg/i.test(m));
  assert.equal(allowed.length, 0, `${label} contains external URL(s): ${allowed.join(', ')}`);
}

/* ============================ Exact Printed PDF TOC (14 Units, 88 Lessons) ============================ */

const EXPECTED_UNITS = [
  {
    id: 'unit-1', term: 1, number: 1, title: 'تعميم فهم القيمة المنزلية',
    lessons: [
      { code: '1-1', id: 'u1-l1', title: 'الأعداد حتى المليون' },
      { code: '1-2', id: 'u1-l2', title: 'العلاقات بين القيم المنزلية' },
      { code: '1-3', id: 'compare-numbers', title: 'مقارنة الأعداد الكلية' },
      { code: '1-4', id: 'u1-l4', title: 'تقريب الأعداد الكلية' },
      { code: '1-5', id: 'u1-l5', title: 'بناء الحجج الرياضية' }
    ]
  },
  {
    id: 'unit-2', term: 1, number: 2, title: 'الطلاقة في جمع وطرح الأعداد الكلية المتعددة الأرقام',
    lessons: [
      { code: '2-1', id: 'u2-l1', title: 'الحساب الذهني: إيجاد نواتج الجمع والطرح' },
      { code: '2-2', id: 'u2-l2', title: 'الحساب الذهني: تقدير نواتج الجمع والطرح' },
      { code: '2-3', id: 'u2-l3', title: 'جمع الأعداد الكلية' },
      { code: '2-4', id: 'u2-l4', title: 'طرح الأعداد الكلية' },
      { code: '2-5', id: 'u2-l5', title: 'التبرير المنطقي' }
    ]
  },
  {
    id: 'unit-3', term: 1, number: 3, title: 'استعمال الخصائص وطرائق متنوعة للضرب في عدد من رقم واحد',
    lessons: [
      { code: '3-1', id: 'multiply-multiples-of-10', title: 'الحساب الذهني: الضرب في مضاعفات 10 و 100 و 1000' },
      { code: '3-2', id: 'u3-l2', title: 'الحساب الذهني: التقريب لتقدير نواتج الضرب' },
      { code: '3-3', id: 'u3-l3', title: 'خاصية التوزيع' },
      { code: '3-4', id: 'u3-l4', title: 'طرائق الحساب الذهني للضرب' },
      { code: '3-5', id: 'u3-l5', title: 'الشبكات ونواتج الضرب الجزئية' },
      { code: '3-6', id: 'u3-l6', title: 'ضرب أعداد من رقمين ومن ثلاثة أرقام في أعداد من رقم واحد' },
      { code: '3-7', id: 'u3-l7', title: 'الضرب في عدد من رقم واحد' },
      { code: '3-8', id: 'u3-l8', title: 'النمذجة في الرياضيات' }
    ]
  },
  {
    id: 'unit-4', term: 1, number: 4, title: 'استعمال الطرائق والخواص للضرب في عدد من رقمين',
    lessons: [
      { code: '4-1', id: 'u4-l1', title: 'الحساب الذهني: الضرب في مضاعفات العدد 10' },
      { code: '4-2', id: 'u4-l2', title: 'استعمال النماذج لضرب عدد من رقمين في مضاعفات العدد 10' },
      { code: '4-3', id: 'u4-l3', title: 'التقدير: استعمال التقريب' },
      { code: '4-4', id: 'u4-l4', title: 'التقدير: استعمال الأعداد المتناغمة' },
      { code: '4-5', id: 'u4-l5', title: 'الشبكات ونواتج الضرب الجزئية' },
      { code: '4-6', id: 'u4-l6', title: 'الضرب باستعمال خاصية التوزيع' },
      { code: '4-7', id: 'u4-l7', title: 'استعمال نواتج الضرب الجزئية للضرب في عدد من رقمين' },
      { code: '4-8', id: 'u4-l8', title: 'ضرب عدد من رقمين في مضاعفات العدد 10' },
      { code: '4-9', id: 'u4-l9', title: 'ضرب عدد من رقمين في عدد من رقمين' },
      { code: '4-10', id: 'u4-l10', title: 'متابعة الضرب في عدد من رقمين' },
      { code: '4-11', id: 'u4-l11', title: 'فهم المسألة والمثابرة في حلها' }
    ]
  },
  {
    id: 'unit-5', term: 1, number: 5, title: 'استعمال الطرائق والخواص للقسمة على عدد من رقم واحد',
    lessons: [
      { code: '5-1', id: 'u5-l1', title: 'الحساب الذهني: إيجاد ناتج القسمة' },
      { code: '5-2', id: 'u5-l2', title: 'الحساب الذهني: تقدير ناتج القسمة' },
      { code: '5-3', id: 'u5-l3', title: 'الحساب الذهني: تقدير ناتج قسمة أعداد كبيرة' },
      { code: '5-4', id: 'u5-l4', title: 'تفسير باقي القسمة' },
      { code: '5-5', id: 'u5-l5', title: 'القسمة كمشاركة' },
      { code: '5-6', id: 'u5-l6', title: 'استعمال نواتج القسمة الجزئية في القسمة' },
      { code: '5-7', id: 'u5-l7', title: 'استعمال نواتج القسمة الجزئية لقسمة الأعداد الكبيرة' },
      { code: '5-8', id: 'u5-l8', title: 'القسمة على عدد من رقم واحد' },
      { code: '5-9', id: 'u5-l9', title: 'متابعة القسمة على عدد من رقم واحد' },
      { code: '5-10', id: 'u5-l10', title: 'النمذجة في الرياضيات' }
    ]
  },
  {
    id: 'unit-6', term: 2, number: 6, title: 'العوامل والمضاعفات',
    lessons: [
      { code: '6-1', id: 'u6-l1', title: 'فهم العوامل' },
      { code: '6-2', id: 'u6-l2', title: 'العوامل' },
      { code: '6-3', id: 'u6-l3', title: 'التبرير باستعمال تكرار العمليات' },
      { code: '6-4', id: 'u6-l4', title: 'الأعداد الأولية وغير الأولية' },
      { code: '6-5', id: 'u6-l5', title: 'المضاعفات' }
    ]
  },
  {
    id: 'unit-7', term: 2, number: 7, title: 'توسيع فهم تكافؤ الكسور وترتيبها',
    lessons: [
      { code: '7-1', id: 'u7-l1', title: 'الكسور المتكافئة: نماذج المساحة' },
      { code: '7-2', id: 'u7-l2', title: 'الكسور المتكافئة: خطوط الأعداد' },
      { code: '7-3', id: 'u7-l3', title: 'إنشاء كسور متكافئة: الضرب' },
      { code: '7-4', id: 'u7-l4', title: 'إنشاء كسور متكافئة: القسمة' },
      { code: '7-5', id: 'u7-l5', title: 'استعمال الكسور المرجعية لمقارنة الكسور' },
      { code: '7-6', id: 'u7-l6', title: 'مقارنة الكسور' },
      { code: '7-7', id: 'u7-l7', title: 'بناء الحجج الرياضية' }
    ]
  },
  {
    id: 'unit-8', term: 2, number: 8, title: 'فهم جمع وطرح الكسور',
    lessons: [
      { code: '8-1', id: 'u8-l1', title: 'نمذجة جمع الكسور' },
      { code: '8-2', id: 'u8-l2', title: 'تجزئة الكسور' },
      { code: '8-3', id: 'u8-l3', title: 'جمع الكسور ذات المقامات المتشابهة' },
      { code: '8-4', id: 'u8-l4', title: 'نمذجة طرح الكسور' },
      { code: '8-5', id: 'u8-l5', title: 'طرح الكسور ذات المقامات المتشابهة' },
      { code: '8-6', id: 'u8-l6', title: 'جمع وطرح الكسور ذات المقامات المتشابهة' },
      { code: '8-7', id: 'u8-l7', title: 'نمذجة جمع وطرح الأعداد الكسرية' },
      { code: '8-8', id: 'u8-l8', title: 'جمع الأعداد الكسرية' },
      { code: '8-9', id: 'u8-l9', title: 'طرح الأعداد الكسرية' },
      { code: '8-10', id: 'u8-l10', title: 'النمذجة في الرياضيات' }
    ]
  },
  {
    id: 'unit-9', term: 2, number: 9, title: 'التوسع في مفهوم ضرب الكسور',
    lessons: [
      { code: '9-1', id: 'u9-l1', title: 'الكسور كمضاعفات كسور الوحدة: استعمال النماذج' },
      { code: '9-2', id: 'u9-l2', title: 'ضرب كسر في عدد كلي: استعمال النماذج' },
      { code: '9-3', id: 'u9-l3', title: 'ضرب كسر في عدد كلي: استعمال الرموز' },
      { code: '9-4', id: 'u9-l4', title: 'ضرب عدد كلي في عدد كسري' },
      { code: '9-5', id: 'u9-l5', title: 'النمذجة في الرياضيات' }
    ]
  },
  {
    id: 'unit-10', term: 2, number: 10, title: 'تمثيل وتفسير البيانات بالنقاط',
    lessons: [
      { code: '10-1', id: 'u10-l1', title: 'قراءة التمثيل بالنقاط' },
      { code: '10-2', id: 'u10-l2', title: 'إنشاء تمثيل بالنقاط' },
      { code: '10-3', id: 'u10-l3', title: 'استعمال التمثيل بالنقاط لحل المسائل' },
      { code: '10-4', id: 'u10-l4', title: 'التبرير المنطقي' }
    ]
  },
  {
    id: 'unit-11', term: 2, number: 11, title: 'فهم ومقارنة الكسور العشرية',
    lessons: [
      { code: '11-1', id: 'u11-l1', title: 'الكسور الاعتيادية والكسور العشرية' },
      { code: '11-2', id: 'u11-l2', title: 'الكسور الاعتيادية والكسور العشرية على خط الأعداد' },
      { code: '11-3', id: 'u11-l3', title: 'مقارنة الكسور العشرية' },
      { code: '11-4', id: 'u11-l4', title: 'حل مسائل لفظية تتضمن النقود' },
      { code: '11-5', id: 'u11-l5', title: 'البحث عن البنية واستعمالها في الحل' }
    ]
  },
  {
    id: 'unit-12', term: 2, number: 12, title: 'القياس: إيجاد التكافؤ في وحدات القياس',
    lessons: [
      { code: '12-1', id: 'u12-l1', title: 'التكافؤ بين وحدات الطول المترية' },
      { code: '12-2', id: 'u12-l2', title: 'تكافؤ الوحدات المترية للسعة والكتلة' },
      { code: '12-3', id: 'u12-l3', title: 'حل مسائل المحيط والمساحة' },
      { code: '12-4', id: 'u12-l4', title: 'الدقة' }
    ]
  },
  {
    id: 'unit-13', term: 2, number: 13, title: 'في الجبر: إنشاء ووصف الأنماط',
    lessons: [
      { code: '13-1', id: 'u13-l1', title: 'المتتاليات العددية' },
      { code: '13-2', id: 'u13-l2', title: 'الأنماط: قواعد الأعداد' },
      { code: '13-3', id: 'u13-l3', title: 'الأنماط: تكرار الأشكال' },
      { code: '13-4', id: 'u13-l4', title: 'البحث عن البنية واستعمالها في الحل' }
    ]
  },
  {
    id: 'unit-14', term: 2, number: 14, title: 'القياسات الهندسية: مفهوم الزوايا وقياساتها',
    lessons: [
      { code: '14-1', id: 'u14-l1', title: 'المستقيمات والأشعة والزوايا' },
      { code: '14-2', id: 'u14-l2', title: 'فهم الزوايا وزوايا الوحدة' },
      { code: '14-3', id: 'u14-l3', title: 'القياس بزوايا الوحدة' },
      { code: '14-4', id: 'u14-l4', title: 'قياس ورسم الزوايا' },
      { code: '14-5', id: 'u14-l5', title: 'استعمال الأدوات المناسبة' }
    ]
  }
];

const EXTRA_DATA_MODULES = [
  'js/data-term1-units1-3.js',
  'js/data-term1-unit4.js',
  'js/data-term1-5-term2-9-10.js',
  'js/data-term2-units6-8.js',
  'js/data-term2-units11-14.js'
];

const ALL_JS_FILES = [
  'js/data-lessons.js',
  ...EXTRA_DATA_MODULES,
  'js/hint-engine.js',
  'js/app.js'
];

/* ============================ 1. File Load & Syntax ============================ */

let GRADE4_DATA;
let HintEngine;

test('Files exist in expected structure (no old hero-logo.jpg)', () => {
  const expectedFiles = [
    'index.html',
    'css/styles.css',
    ...ALL_JS_FILES,
    'README.md',
    'tests/verify.mjs'
  ];
  for (const rel of expectedFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing file: ${rel}`);
  }
  assert.ok(!fs.existsSync(path.join(ROOT, 'assets/hero-logo.jpg')), 'Old assets/hero-logo.jpg should be removed');
});

test('js/data-lessons.js + all 5 extra data modules load cleanly in Node and register all 88 lessons', () => {
  GRADE4_DATA = require(path.join(ROOT, 'js/data-lessons.js'));
  assert.ok(GRADE4_DATA && typeof GRADE4_DATA === 'object');
  assert.equal(GRADE4_DATA.lessons.length, 2, 'Base data-lessons.js must keep its 2 flagship lessons');
  for (const rel of EXTRA_DATA_MODULES) {
    const mod = require(path.join(ROOT, rel));
    assert.ok(mod && Array.isArray(mod.lessons) && mod.lessons.length > 0, `${rel} must export { lessons[] }`);
    assert.equal(typeof mod.register, 'function', `${rel} must export register(target)`);
    mod.register(GRADE4_DATA);
  }
  assert.equal(GRADE4_DATA.lessons.length, 88, `Expected 88 total registered lessons, got ${GRADE4_DATA.lessons.length}`);
});

test('js/hint-engine.js loads cleanly in Node and exports HintEngine', () => {
  HintEngine = require(path.join(ROOT, 'js/hint-engine.js'));
  assert.ok(HintEngine && typeof HintEngine === 'object');
});

test('All data modules and js/hint-engine.js register browser window globals (88 seeded)', () => {
  const sandbox = { window: {}, console };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const rel of ['js/data-lessons.js', ...EXTRA_DATA_MODULES, 'js/hint-engine.js']) {
    vm.runInContext(readText(rel), sandbox, { filename: path.basename(rel) });
  }
  assert.ok(sandbox.window.GRADE4_DATA, 'window.GRADE4_DATA missing');
  assert.ok(sandbox.window.HintEngine, 'window.HintEngine missing');
  assert.equal(sandbox.window.GRADE4_DATA.lessons.length, 88);
  const unseeded = sandbox.window.GRADE4_DATA.units.flatMap((u) => u.lessons.filter((l) => !l.seeded));
  assert.equal(unseeded.length, 0, `Unseeded lessons remaining in browser mode: ${unseeded.map((l) => l.id).join(', ')}`);
});

test('node --check passes for all 6 JS files', () => {
  for (const rel of ALL_JS_FILES) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'pipe' });
  }
});

/* ============================ 2. Exact PDF TOC & Schema ============================ */

test('GRADE4_DATA.meta has all required fields and no stale "المنهج المصري"', () => {
  assert.ok(GRADE4_DATA.meta);
  for (const key of ['title', 'subtitle', 'grade', 'curriculum', 'version']) {
    assert.equal(typeof GRADE4_DATA.meta[key], 'string', `meta.${key} must be string`);
    assert.ok(GRADE4_DATA.meta[key].trim().length > 0, `meta.${key} empty`);
  }
  assert.ok(!GRADE4_DATA.meta.curriculum.includes('المنهج المصري'), 'meta.curriculum still says المنهج المصري');
});

test('GRADE4_DATA.units matches exact printed PDF TOC (14 units, 88 lessons, code, title, term, order, seeded)', () => {
  assert.equal(GRADE4_DATA.units.length, EXPECTED_UNITS.length, 'Expected 14 units');

  const unitNumbers = GRADE4_DATA.units.map((u) => u.number).sort((a, b) => a - b);
  assert.deepEqual(unitNumbers, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);

  const mathDir = path.resolve(ROOT, '..', 'math');
  if (fs.existsSync(mathDir)) {
    const pdfs = [
      ...fs.readdirSync(mathDir).filter((f) => f.endsWith('.pdf')),
      ...(fs.existsSync(path.join(mathDir, 'New folder'))
        ? fs.readdirSync(path.join(mathDir, 'New folder')).filter((f) => f.endsWith('.pdf'))
        : []),
      ...(fs.existsSync(path.join(mathDir, 'New folder (2)'))
        ? fs.readdirSync(path.join(mathDir, 'New folder (2)')).filter((f) => f.endsWith('.pdf'))
        : [])
    ];
    const pdfUnits = pdfs
      .map((f) => {
        const m = f.match(/وحدة(\d+)/);
        return m ? Number(m[1]) : null;
      })
      .filter((n) => n !== null)
      .sort((a, b) => a - b);
    assert.deepEqual(unitNumbers, pdfUnits, 'Units must match PDFs in D:\\appp\\math (incl. New folders)');
  }

  const issues = [];
  EXPECTED_UNITS.forEach((expU, ui) => {
    const actU = GRADE4_DATA.units[ui];
    if (!actU) {
      issues.push(`Missing unit index ${ui} (${expU.id})`);
      return;
    }
    if (actU.id !== expU.id) issues.push(`Unit[${ui}].id "${actU.id}" !== "${expU.id}"`);
    if (actU.term !== expU.term) issues.push(`${expU.id}.term ${actU.term} !== ${expU.term}`);
    if (actU.number !== expU.number) issues.push(`${expU.id}.number ${actU.number} !== ${expU.number}`);
    if (actU.title !== expU.title) issues.push(`${expU.id}.title "${actU.title}" !== "${expU.title}"`);
    if (!Array.isArray(actU.lessons) || actU.lessons.length !== expU.lessons.length) {
      issues.push(`${expU.id}.lessons length ${actU.lessons ? actU.lessons.length : 0} !== ${expU.lessons.length}`);
      return;
    }
    expU.lessons.forEach((expL, li) => {
      const actL = actU.lessons[li];
      if (actL.id !== expL.id) issues.push(`${expU.id}[${li}].id "${actL.id}" !== "${expL.id}"`);
      if (actL.code !== expL.code) issues.push(`${expL.id}.code "${actL.code}" !== "${expL.code}"`);
      if (actL.title !== expL.title) issues.push(`${expL.id}.title "${actL.title}" !== "${expL.title}"`);
      if (actL.seeded !== true) issues.push(`${expL.id}.seeded !== true`);

      const full = GRADE4_DATA.lessons.find((l) => l.id === expL.id);
      if (!full) {
        issues.push(`Lesson object missing for ${expL.id}`);
      } else {
        if (full.code !== expL.code) issues.push(`lessons.${expL.id}.code "${full.code}" !== "${expL.code}"`);
        if (full.title !== expL.title) issues.push(`lessons.${expL.id}.title "${full.title}" !== "${expL.title}"`);
        if (full.unitId !== expU.id) issues.push(`lessons.${expL.id}.unitId "${full.unitId}" !== "${expU.id}"`);
        if (full.term !== expU.term) issues.push(`lessons.${expL.id}.term ${full.term} !== ${expU.term}`);
        const expectedUnitLabel = `الوحدة ${expU.number}: ${expU.title}`;
        if (full.unit !== expectedUnitLabel) {
          issues.push(`lessons.${expL.id}.unit "${full.unit}" !== "${expectedUnitLabel}"`);
        }
      }
    });
  });

  assert.equal(issues.length, 0, `${issues.length} TOC mismatch(es):\n  - ${issues.slice(0, 30).join('\n  - ')}`);
});

test('All 88 lessons have rich explanation (>=60, steps>=3, walkthrough>=2), EXACTLY 10 problems, EXACTLY 5 independentQuestions, >=5 practice items, unique IDs', () => {
  const seenIds = new Set();
  const issues = [];
  const trackId = (id, label) => {
    if (typeof id !== 'string' || id.trim().length === 0) {
      issues.push(`Missing id at ${label}`);
      return;
    }
    if (seenIds.has(id)) {
      issues.push(`Duplicate id "${id}" at ${label}`);
      return;
    }
    seenIds.add(id);
  };

  for (const lesson of GRADE4_DATA.lessons) {
    trackId(lesson.id, 'lesson');
    for (const key of ['code', 'title', 'unit', 'unitId', 'explanation']) {
      if (typeof lesson[key] !== 'string' || lesson[key].trim().length === 0) {
        issues.push(`${lesson.id}.${key} missing/empty`);
      }
    }
    if (typeof lesson.explanation === 'string' && lesson.explanation.trim().length < 60) {
      issues.push(`${lesson.id}.explanation length ${lesson.explanation.trim().length} < 60`);
    }
    if (!Array.isArray(lesson.explanationSteps) || lesson.explanationSteps.length < 3) {
      issues.push(`${lesson.id}.explanationSteps must have >= 3 items (got ${lesson.explanationSteps ? lesson.explanationSteps.length : 0})`);
    }
    if (
      !lesson.example ||
      typeof lesson.example.statement !== 'string' ||
      !Array.isArray(lesson.example.walkthrough) ||
      lesson.example.walkthrough.length < 2
    ) {
      issues.push(`${lesson.id}.example.walkthrough must have >= 2 steps`);
    }
    if (lesson.customTemplate !== undefined && lesson.customTemplate !== null) {
      if (
        lesson.customTemplate.type !== lesson.id ||
        !Array.isArray(lesson.customTemplate.fields) ||
        lesson.customTemplate.fields.length !== 2
      ) {
        issues.push(`${lesson.id}.customTemplate invalid`);
      }
    }

    if (!Array.isArray(lesson.problems) || lesson.problems.length !== 10) {
      issues.push(`${lesson.id} problems count: ${lesson.problems ? lesson.problems.length : 0} (expected EXACTLY 10)`);
    } else {
      for (const p of lesson.problems) {
        trackId(p.id, `problem in ${lesson.id}`);
        if (typeof p.statement !== 'string' || p.statement.trim().length === 0) {
          issues.push(`${p.id}.statement empty`);
        }
        if (!['easy', 'medium', 'hard'].includes(p.difficulty)) {
          issues.push(`${p.id}.difficulty invalid: ${p.difficulty}`);
        }
        if (!Array.isArray(p.hints) || p.hints.length < 2 || p.hints.length > 4) {
          issues.push(`${p.id} hints count: ${p.hints ? p.hints.length : 0} (expected 2–4)`);
          continue;
        }

        p.hints.forEach((h, idx) => {
          trackId(h.id, `hint in ${p.id}`);
          if (h.order !== idx + 1) issues.push(`${h.id} order ${h.order} !== ${idx + 1}`);
          if (typeof h.question !== 'string' || h.question.trim().length === 0) issues.push(`${h.id}.question empty`);
          if (typeof h.smallerVersion !== 'string' || h.smallerVersion.trim().length === 0) issues.push(`${h.id}.smallerVersion empty`);
          if (typeof h.expectedAnswer !== 'string' || h.expectedAnswer.trim().length === 0) issues.push(`${h.id}.expectedAnswer empty`);
          if (!Array.isArray(h.acceptVariants)) issues.push(`${h.id}.acceptVariants must be array`);
          else {
            for (const v of h.acceptVariants) {
              if (/^\d+,\d+$/.test(String(v).trim()) && /\./.test(String(h.expectedAnswer))) {
                issues.push(`${h.id}.acceptVariants contains European comma decimal "${v}"`);
              }
            }
          }
          if (!['number', 'symbol', 'text'].includes(h.inputType)) issues.push(`${h.id}.inputType invalid: ${h.inputType}`);
          if (!HintEngine.checkAnswer(h, h.expectedAnswer)) {
            issues.push(`${h.id} fails HintEngine.checkAnswer self-check for "${h.expectedAnswer}"`);
          }
          if (h.inputType === 'number' && !HintEngine.checkAnswer(h, HintEngine.toArabicDigits(h.expectedAnswer))) {
            issues.push(`${h.id} fails Arabic-digit self-check for "${h.expectedAnswer}"`);
          }
        });
      }
    }

    if (!Array.isArray(lesson.independentQuestions) || lesson.independentQuestions.length !== 5) {
      issues.push(`${lesson.id} independentQuestions count: ${lesson.independentQuestions ? lesson.independentQuestions.length : 0} (expected EXACTLY 5)`);
    } else {
      for (const iq of lesson.independentQuestions) {
        trackId(iq.id, `independentQuestion in ${lesson.id}`);
        if (typeof iq.statement !== 'string' || iq.statement.trim().length === 0) issues.push(`${iq.id}.statement empty`);
        if (typeof iq.expectedAnswer !== 'string' || iq.expectedAnswer.trim().length === 0) issues.push(`${iq.id}.expectedAnswer empty`);
        if (!Array.isArray(iq.acceptVariants)) issues.push(`${iq.id}.acceptVariants must be array`);
        else {
          for (const v of iq.acceptVariants) {
            if (/^\d+,\d+$/.test(String(v).trim()) && /\./.test(String(iq.expectedAnswer))) {
              issues.push(`${iq.id}.acceptVariants contains European comma decimal "${v}"`);
            }
          }
        }
        if (!['number', 'symbol', 'text'].includes(iq.inputType)) issues.push(`${iq.id}.inputType invalid: ${iq.inputType}`);
        if (Object.prototype.hasOwnProperty.call(iq, 'hints')) issues.push(`${iq.id} must NOT have hints property`);
        if (Object.prototype.hasOwnProperty.call(iq, 'smallerVersion')) issues.push(`${iq.id} must NOT have smallerVersion property`);
        if (typeof HintEngine.checkIndependentAnswer === 'function') {
          if (!HintEngine.checkIndependentAnswer(iq, iq.expectedAnswer)) {
            issues.push(`${iq.id} fails checkIndependentAnswer for "${iq.expectedAnswer}"`);
          }
          if (Array.isArray(iq.acceptVariants)) {
            for (const v of iq.acceptVariants) {
              if (!HintEngine.checkIndependentAnswer(iq, v)) {
                issues.push(`${iq.id} fails checkIndependentAnswer for acceptVariant "${v}"`);
              }
            }
          }
        }
      }
    }

    if (!Array.isArray(lesson.practice) || lesson.practice.length < 5) {
      issues.push(`${lesson.id} practice count: ${lesson.practice ? lesson.practice.length : 0} (expected >= 5)`);
      continue;
    }
    for (const q of lesson.practice) {
      trackId(q.id, `practice in ${lesson.id}`);
      if (typeof q.question !== 'string' || q.question.trim().length === 0) issues.push(`${q.id}.question empty`);
      if (!Array.isArray(q.options) || q.options.length !== 4) issues.push(`${q.id}.options must have 4 items`);
      if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= 4) issues.push(`${q.id}.correctIndex invalid: ${q.correctIndex}`);
      if (typeof q.hint !== 'string' || q.hint.trim().length === 0) issues.push(`${q.id}.hint empty`);
      else if (!endsWithQuestionMark(q.hint)) issues.push(`${q.id}.hint missing ؟: ${q.hint}`);
    }
  }

  assert.equal(issues.length, 0, `${issues.length} schema issue(s):\n  - ${issues.slice(0, 40).join('\n  - ')}`);
});

/* ============================ 3. Pedagogical Anti-Spoiler Audit ============================ */

test('All 88 lessons: hint questions and smallerVersions end with ؟ and avoid direct answer leaks', () => {
  const issues = [];
  for (const lesson of GRADE4_DATA.lessons) {
    for (const p of lesson.problems) {
      const finalHint = p.hints[p.hints.length - 1];
      const finalAns = String(finalHint.expectedAnswer).trim();
      const stmtNums = (toWestern(p.statement).replace(/[,\u066C]/g, '').match(/\d+(?:\.\d+)?/g) || []);
      const stripNums = (txt) => {
        let out = toWestern(txt).replace(/[,\u066C]/g, '');
        for (const n of stmtNums) {
          out = out.replace(new RegExp(`(?<!\\d)${escapeRegExp(n)}(?!\\d)`, 'g'), ' ');
        }
        return out;
      };

      for (const h of p.hints) {
        if (!endsWithQuestionMark(h.question)) {
          issues.push(`${lesson.id}/${h.id}.question missing ؟: ${h.question}`);
        }
        if (!endsWithQuestionMark(h.smallerVersion)) {
          issues.push(`${lesson.id}/${h.id}.smallerVersion missing ؟: ${h.smallerVersion}`);
        }

        if (lesson.id === 'multiply-multiples-of-10') {
          const [factor, multiple] = p.params;
          const productStr = String(factor * multiple);
          if (containsStandaloneNumber(h.question, productStr)) {
            issues.push(`${h.id}.question leaks final product ${productStr}: ${h.question}`);
          }
          if (containsStandaloneNumber(h.smallerVersion, productStr)) {
            issues.push(`${h.id}.smallerVersion leaks final product ${productStr}: ${h.smallerVersion}`);
          }
          if (h.inputType === 'number') {
            const stripped = h.smallerVersion
              .replace(new RegExp(escapeRegExp(String(factor)), 'g'), ' ')
              .replace(new RegExp(escapeRegExp(String(multiple)), 'g'), ' ');
            const basicStr = String(factor * Number(String(multiple).replace(/0+$/, '')));
            if (h.expectedAnswer === productStr || (h.order === 2 && !h.question.includes('قسّم') && h.expectedAnswer === basicStr)) {
              if (containsStandaloneNumber(stripped, h.expectedAnswer)) {
                issues.push(`${h.id}.smallerVersion leaks expectedAnswer ${h.expectedAnswer}: ${h.smallerVersion}`);
              }
            }
          }
        } else if (lesson.id === 'compare-numbers') {
          if (h.inputType === 'symbol') {
            if (h.question.includes(` ${finalAns} `) || h.question.includes(`(${finalAns})`)) {
              issues.push(`${h.id}.question leaks symbol ${finalAns}: ${h.question}`);
            }
            if (h.smallerVersion.includes(`(${finalAns})`)) {
              issues.push(`${h.id}.smallerVersion leaks symbol ${finalAns}: ${h.smallerVersion}`);
            }
            const checkDeclarative = (txt, field) => {
              if (/أم/.test(txt)) return;
              const declarativeLeak =
                finalAns === '>'
                  ? /الأول أكبر من الثاني|هو الأكبر\s*$/
                  : finalAns === '<'
                    ? /الأول أصغر من الثاني|هو الأصغر\s*$/
                    : /العددان متساويان\s*\.?$/;
              if (declarativeLeak.test(txt)) issues.push(`${h.id}.${field} declaratively leaks answer: ${txt}`);
            };
            checkDeclarative(h.question, 'question');
            checkDeclarative(h.smallerVersion, 'smallerVersion');
          } else {
            const stripped = h.smallerVersion
              .replace(new RegExp(escapeRegExp(String(p.params[0])), 'g'), ' ')
              .replace(new RegExp(escapeRegExp(String(p.params[1])), 'g'), ' ');
            if (containsStandaloneNumber(stripped, h.expectedAnswer)) {
              issues.push(`${h.id}.smallerVersion leaks expectedAnswer "${h.expectedAnswer}": ${h.smallerVersion}`);
            }
          }
        } else {
          const exp = toWestern(h.expectedAnswer).replace(/[,\u066C]/g, '').trim();
          const svRaw = h.smallerVersion;
          const svStripped = stripNums(svRaw);
          if (h.inputType === 'number' && /^\d+(?:\.\d+)?$/.test(exp)) {
            const isSmallGiven = stmtNums.includes(exp);
            if (!isSmallGiven && containsStandaloneNumber(svStripped, exp)) {
              if (exp.length >= 2) {
                issues.push(`${lesson.id}/${h.id}.smallerVersion leaks "${h.expectedAnswer}": ${svRaw}`);
              } else if (
                !/أم|أو/.test(svRaw) &&
                !new RegExp(`(?:رقم|خطوة|خانة|مرة|مرات)\\s*${escapeRegExp(exp)}|${escapeRegExp(exp)}\\s*(?:أصفار|مرات|خطوات|أجزاء)`).test(svStripped)
              ) {
                issues.push(`${lesson.id}/${h.id}.smallerVersion leaks "${h.expectedAnswer}": ${svRaw}`);
              }
            }
          } else if (h.inputType === 'symbol') {
            if (!/أم|أو/.test(svRaw) && svRaw.includes(`(${finalAns})`)) {
              issues.push(`${lesson.id}/${h.id}.smallerVersion leaks symbol "${finalAns}": ${svRaw}`);
            }
          } else if (h.inputType === 'text' && /^\d+\/\d+$/.test(exp)) {
            if (!/أم|أو/.test(svRaw) && svStripped.includes(exp)) {
              issues.push(`${lesson.id}/${h.id}.smallerVersion leaks fraction "${exp}": ${svRaw}`);
            }
          }
        }
      }
    }
  }
  assert.equal(issues.length, 0, `${issues.length} pedagogical/anti-spoiler issue(s):\n  - ${issues.slice(0, 40).join('\n  - ')}`);
});

/* ============================ 4. Flagship Math Correctness Audit ============================ */

test('Mathematical correctness of ALL multiply-multiples-of-10 (3-1) problems & hints', () => {
  const lesson = GRADE4_DATA.lessons.find((l) => l.id === 'multiply-multiples-of-10');
  for (const p of lesson.problems) {
    const [factor, multiple] = p.params;
    assert.equal(multiple % 10, 0, `${p.id}: ${multiple} is not multiple of 10`);
    const multStr = String(multiple);
    const trimmed = multStr.replace(/0+$/, '');
    const zeroCount = multStr.length - trimmed.length;
    const base = Number(trimmed);
    const basicFact = factor * base;
    const product = factor * multiple;

    const h1 = p.hints[0];
    const hLast = p.hints[p.hints.length - 1];
    assert.equal(h1.expectedAnswer, String(zeroCount), `${p.id} h1 zeroCount wrong`);
    assert.equal(hLast.expectedAnswer, String(product), `${p.id} final product wrong`);

    if (p.hints.length === 3) {
      assert.equal(p.hints[1].expectedAnswer, String(basicFact), `${p.id} h2 basicFact wrong`);
    } else if (p.id === 'mm10-p9') {
      assert.equal(p.hints[1].expectedAnswer, '30');
      assert.equal(p.hints[2].expectedAnswer, '36');
      assert.equal(p.hints[3].expectedAnswer, '360');
    }

    for (const h of p.hints) {
      assert.equal(HintEngine.checkAnswer(h, h.expectedAnswer), true, `${h.id} fails self-check`);
      assert.equal(HintEngine.checkAnswer(h, HintEngine.toArabicDigits(h.expectedAnswer)), true, `${h.id} fails Arabic-digit self-check`);
    }
  }
});

test('Mathematical correctness of ALL compare-numbers (1-3) problems & hints', () => {
  const lesson = GRADE4_DATA.lessons.find((l) => l.id === 'compare-numbers');
  for (const p of lesson.problems) {
    const [a, b] = p.params;
    const strA = String(a);
    const strB = String(b);
    const expectedSym = a > b ? '>' : a < b ? '<' : '=';
    const hLast = p.hints[p.hints.length - 1];
    assert.equal(hLast.inputType, 'symbol', `${p.id} last hint must be symbol`);
    assert.equal(hLast.expectedAnswer, expectedSym, `${p.id} symbol mismatch`);

    if (strA.length !== strB.length) {
      assert.equal(p.hints[0].expectedAnswer, String(strA.length), `${p.id} h1 lenA wrong`);
      assert.equal(p.hints[1].expectedAnswer, String(strB.length), `${p.id} h2 lenB wrong`);
    } else if (a !== b) {
      assert.equal(p.hints[0].expectedAnswer, String(strA.length), `${p.id} h1 len wrong`);
      let diffIdx = 0;
      while (strA[diffIdx] === strB[diffIdx]) diffIdx++;
      assert.equal(p.hints[1].expectedAnswer, strA[diffIdx], `${p.id} h2 diff digit A wrong`);
      if (p.hints.length === 4) {
        assert.equal(p.hints[2].expectedAnswer, strB[diffIdx], `${p.id} h3 diff digit B wrong`);
      }
    } else {
      assert.equal(p.hints[0].expectedAnswer, String(strA.length), `${p.id} h1 len wrong`);
      assert.equal(p.hints[1].expectedAnswer, strA[0], `${p.id} h2 leading digit wrong`);
    }

    for (const h of p.hints) {
      assert.equal(HintEngine.checkAnswer(h, h.expectedAnswer), true, `${h.id} fails self-check`);
    }
    if (expectedSym === '>') {
      assert.equal(HintEngine.checkAnswer(hLast, 'أكبر'), true);
      assert.equal(HintEngine.checkAnswer(hLast, 'اكبر من'), true);
    } else if (expectedSym === '<') {
      assert.equal(HintEngine.checkAnswer(hLast, 'أصغر'), true);
      assert.equal(HintEngine.checkAnswer(hLast, 'اصغر من'), true);
    } else {
      assert.equal(HintEngine.checkAnswer(hLast, 'يساوي'), true);
      assert.equal(HintEngine.checkAnswer(hLast, 'متساويان'), true);
    }
  }
});

test('Mathematical correctness of flagship practice[] questions', () => {
  const mmExpected = {
    'mm10-q1': '120',
    'mm10-q2': '300',
    'mm10-q3': '1,400',
    'mm10-q4': '120 جنيهاً',
    'mm10-q5': '450',
    'mm10-q6': '4,800'
  };
  const mm = GRADE4_DATA.lessons.find((l) => l.id === 'multiply-multiples-of-10');
  for (const q of mm.practice) {
    assert.equal(q.options[q.correctIndex], mmExpected[q.id], `${q.id} wrong correctIndex`);
  }

  const cmpExpected = {
    'cmp-q1': '< (أصغر من)',
    'cmp-q2': '54300',
    'cmp-q3': '= (يساوي)',
    'cmp-q4': 'فبراير',
    'cmp-q5': 'نعدّ عدد الأرقام في كل عدد',
    'cmp-q6': '608020'
  };
  const cmp = GRADE4_DATA.lessons.find((l) => l.id === 'compare-numbers');
  for (const q of cmp.practice) {
    assert.equal(q.options[q.correctIndex], cmpExpected[q.id], `${q.id} wrong correctIndex`);
  }
});

/* ============================ 5. HintEngine Thorough Tests ============================ */

test('HintEngine digit converters & normalizeAnswer edge cases', () => {
  assert.equal(HintEngine.toWesternDigits('٠١٢٣٤٥٦٧٨٩'), '0123456789');
  assert.equal(HintEngine.toWesternDigits('۰۱۲۳۴۵۶۷۸۹'), '0123456789');
  assert.equal(HintEngine.toArabicDigits('0123456789'), '٠١٢٣٤٥٦٧٨٩');

  assert.equal(HintEngine.normalizeAnswer('  ١٬٢٠٠  ', 'number'), '1200');
  assert.equal(HintEngine.normalizeAnswer('1,200', 'number'), '1200');
  assert.equal(HintEngine.normalizeAnswer('1 200', 'number'), '1200');
  assert.equal(HintEngine.normalizeAnswer('04', 'number'), '4');
  assert.equal(HintEngine.normalizeAnswer('٠٠٠', 'number'), '0');
  assert.equal(HintEngine.normalizeAnswer('٣٫٥', 'number'), '3.5');

  assert.equal(HintEngine.normalizeAnswer('أكبر', 'symbol'), '>');
  assert.equal(HintEngine.normalizeAnswer('اكبر من', 'symbol'), '>');
  assert.equal(HintEngine.normalizeAnswer('أَصْغَرُ من', 'symbol'), '<');
  assert.equal(HintEngine.normalizeAnswer('اصغر', 'symbol'), '<');
  assert.equal(HintEngine.normalizeAnswer('يساوي', 'symbol'), '=');
  assert.equal(HintEngine.normalizeAnswer('متساويان', 'symbol'), '=');

  assert.equal(HintEngine.normalizeAnswer('أَرْبَعَةٌ', 'text'), 'اربعه');
  assert.equal(HintEngine.normalizeAnswer('إِلَىٰ', 'text'), 'الي');
  assert.equal(HintEngine.normalizeAnswer('آحــاد', 'text'), 'احاد');
});

test('HintEngine one-hint-at-a-time progression & solvedAlone === true path', () => {
  const lesson = GRADE4_DATA.lessons.find((l) => l.id === 'multiply-multiples-of-10');
  const problem = lesson.problems[0];
  let sess = HintEngine.createSession(lesson.id, problem);

  assert.equal(sess.currentHintIndex, 0);
  assert.equal(sess.solvedAlone, true);
  assert.equal(sess.completed, false);

  const emptyRes = HintEngine.submitHintAnswer(sess, problem, '   ');
  assert.equal(emptyRes.emptyInput, true);
  assert.equal(emptyRes.session.wrongAttemptsTotal, 0);
  assert.equal(emptyRes.session.solvedAlone, true);

  const r1 = HintEngine.submitHintAnswer(emptyRes.session, problem, '١');
  assert.equal(r1.correct, true);
  assert.equal(r1.movedToNext, true);
  assert.ok(r1.message.includes('أحسنت يا بطل'));
  assert.equal(sess.currentHintIndex, 0);

  const r2 = HintEngine.submitHintAnswer(r1.session, problem, '6');
  assert.equal(r2.correct, true);
  const r3 = HintEngine.submitHintAnswer(r2.session, problem, '٦٠');
  assert.equal(r3.finished, true);
  assert.equal(r3.solvedAlone, true);
  assert.equal(r3.session.hintsUsed, 0);
});

test('HintEngine 2 wrong -> smallerVersion, 3rd+ wrong stays on smallerVersion, never reveals answer', () => {
  const lesson = GRADE4_DATA.lessons.find((l) => l.id === 'multiply-multiples-of-10');
  const problem = lesson.problems[1];
  let sess = HintEngine.createSession(lesson.id, problem);
  sess = HintEngine.submitHintAnswer(sess, problem, '1').session;
  sess = HintEngine.submitHintAnswer(sess, problem, '15').session;

  const w1 = HintEngine.submitHintAnswer(sess, problem, '999');
  assert.equal(w1.isSmallerHint, false);
  assert.equal(w1.solvedAlone, false);
  assert.ok(!w1.message.includes('150'));

  const w2 = HintEngine.submitHintAnswer(w1.session, problem, '888');
  assert.equal(w2.isSmallerHint, true);
  assert.equal(w2.hintText, problem.hints[2].smallerVersion);
  assert.equal(w2.session.hintsUsed, 1);
  assert.ok(!w2.message.includes('150'));

  const w3 = HintEngine.submitHintAnswer(w2.session, problem, '777');
  assert.equal(w3.isSmallerHint, true);
  assert.equal(w3.session.hintsUsed, 1);
  assert.ok(!w3.message.includes('150'));

  const ok = HintEngine.submitHintAnswer(w3.session, problem, '150');
  assert.equal(ok.finished, true);
  assert.equal(ok.solvedAlone, false);
});

test('HintEngine buildCustomProblem for multiply-multiples-of-10 & compare-numbers', () => {
  assert.ok(HintEngine.buildCustomProblem('multiply-multiples-of-10', { factor: 6, multiple: 45 }).error);
  const mmProb = HintEngine.buildCustomProblem('multiply-multiples-of-10', { factor: '٧', multiple: '٣٠٠' });
  assert.ok(!mmProb.error);
  let s = HintEngine.createSession('multiply-multiples-of-10', mmProb, { isCustom: true });
  for (const ans of ['2', '21', '2100']) {
    const r = HintEngine.submitHintAnswer(s, mmProb, ans);
    assert.equal(r.correct, true);
    s = r.session;
  }
  assert.equal(s.completed, true);

  assert.ok(HintEngine.buildCustomProblem('compare-numbers', { a: -5, b: 10 }).error);
  const cmpProb = HintEngine.buildCustomProblem('compare-numbers', { a: 45810, b: 45320 });
  assert.ok(!cmpProb.error);
  let sc = HintEngine.createSession('compare-numbers', cmpProb, { isCustom: true });
  for (const ans of ['5', '8', '3', '>']) {
    const r = HintEngine.submitHintAnswer(sc, cmpProb, ans);
    assert.equal(r.correct, true);
    sc = r.session;
  }
  assert.equal(sc.completed, true);
});

test('HintEngine storage + getTeacherSummary mastery, wrongSteps, hintsUsed, solvedAloneCount', () => {
  const mockStorage = makeMockLocalStorage();
  globalThis.localStorage = mockStorage;
  try {
    HintEngine.clearAllData();
    const mm = GRADE4_DATA.lessons.find((l) => l.id === 'multiply-multiples-of-10');
    const cmp = GRADE4_DATA.lessons.find((l) => l.id === 'compare-numbers');

    let s1 = HintEngine.createSession(mm.id, mm.problems[0], { startedAt: '2026-01-01T10:00:00.000Z' });
    for (const ans of ['1', '6', '60']) s1 = HintEngine.submitHintAnswer(s1, mm.problems[0], ans).session;
    HintEngine.saveSession(s1);

    let s2 = HintEngine.createSession(cmp.id, cmp.problems[0], { startedAt: '2026-01-01T11:00:00.000Z' });
    for (const ans of ['3', '4', '>', '=', '<']) s2 = HintEngine.submitHintAnswer(s2, cmp.problems[0], ans).session;
    HintEngine.saveSession(s2);

    const summary = HintEngine.getTeacherSummary(GRADE4_DATA.lessons);
    assert.equal(summary.overall.totalSeededLessons, 88);
    assert.equal(summary.overall.completedSessions, 2);
    assert.equal(summary.overall.solvedAloneCount, 1);
    assert.equal(summary.overall.masteredCount, 1);
    assert.equal(summary.byLesson.find((b) => b.lessonId === cmp.id).wrongSteps[0].wrongCount, 2);

    assert.equal(HintEngine.clearAllData(), true);
    assert.equal(HintEngine.loadSessions().length, 0);
  } finally {
    delete globalThis.localStorage;
  }
});

test('HintEngine independent questions API + Teacher Summary + clearAllData', () => {
  assert.equal(HintEngine.STORAGE_KEYS.independent, 'g4_math_hints_independent_v1');
  for (const fn of ['checkIndependentAnswer', 'loadIndependentResults', 'saveIndependentAttempt', 'getIndependentByLesson']) {
    assert.equal(typeof HintEngine[fn], 'function', `Missing HintEngine.${fn}`);
  }

  const mockStorage = makeMockLocalStorage();
  globalThis.localStorage = mockStorage;
  try {
    HintEngine.clearAllData();
    const mm = GRADE4_DATA.lessons.find((l) => l.id === 'multiply-multiples-of-10');
    const q1 = mm.independentQuestions[0];
    const q2 = mm.independentQuestions[1];

    assert.equal(HintEngine.checkIndependentAnswer(q1, q1.expectedAnswer), true);
    assert.equal(HintEngine.checkIndependentAnswer(q1, 'WRONG_VALUE_XYZ'), false);

    // Wrong attempt then right attempt on q1
    HintEngine.saveIndependentAttempt(mm.id, q1, 'WRONG_VALUE_XYZ', false);
    HintEngine.saveIndependentAttempt(mm.id, q1, q1.expectedAnswer, true);
    // Wrong attempt only on q2
    HintEngine.saveIndependentAttempt(mm.id, q2, 'WRONG_VALUE_XYZ', false);

    const byLesson = HintEngine.getIndependentByLesson(mm.id);
    assert.ok(byLesson && Object.keys(byLesson).length >= 2);

    const summary = HintEngine.getTeacherSummary(GRADE4_DATA.lessons);
    assert.equal(summary.overall.independentSolvedTotal, 1);
    const mmSum = summary.byLesson.find((b) => b.lessonId === mm.id);
    assert.equal(mmSum.independentSolvedCount, 1);
    assert.equal(mmSum.independentTotal, 5);
    assert.equal(mmSum.independentAttempts, 3);
    assert.ok(Array.isArray(mmSum.independentWrong) && mmSum.independentWrong.length >= 1);

    assert.equal(HintEngine.clearAllData(), true);
    assert.equal(Object.keys(HintEngine.loadIndependentResults()).length, 0);
  } finally {
    delete globalThis.localStorage;
  }
});

test('HintEngine getProgressiveClue (Levels 0..4, no leaks) & rotating retry messages', () => {
  assert.equal(typeof HintEngine.getProgressiveClue, 'function', 'Missing HintEngine.getProgressiveClue');
  const mm = GRADE4_DATA.lessons.find((l) => l.id === 'multiply-multiples-of-10');
  const problem = mm.problems[1]; // 5 * 30 -> hints: 1, 15, 150

  // Level 0 -> null
  assert.equal(HintEngine.getProgressiveClue(problem.hints[2], problem, mm, 0), null);

  // Level 1 -> explanation step
  const c1 = HintEngine.getProgressiveClue(problem.hints[2], problem, mm, 1);
  assert.equal(c1.level, 1);
  assert.equal(c1.title, 'جرّب هذه الخطوة من الشرح');
  assert.ok(typeof c1.text === 'string' && c1.text.length > 0);

  // Level 2 -> smallerVersion
  const c2 = HintEngine.getProgressiveClue(problem.hints[2], problem, mm, 2);
  assert.equal(c2.level, 2);
  assert.equal(c2.text, problem.hints[2].smallerVersion);

  // Level 3 -> multi-digit number, symbol, fraction, decimal, single-digit — ZERO expectedAnswer leaks
  const c3Num = HintEngine.getProgressiveClue({ order: 3, expectedAnswer: '150', inputType: 'number', smallerVersion: 'س؟' }, problem, mm, 3);
  assert.equal(c3Num.level, 3);
  assert.ok(!c3Num.text.includes('150'), 'Level 3 number clue leaked 150');

  const c3Sym = HintEngine.getProgressiveClue({ order: 3, expectedAnswer: '>', inputType: 'symbol', smallerVersion: 'س؟' }, problem, mm, 3);
  assert.equal(c3Sym.level, 3);
  assert.ok(c3Sym.text.includes('>') && c3Sym.text.includes('<') && c3Sym.text.includes('='));

  const c3Frac = HintEngine.getProgressiveClue({ order: 2, expectedAnswer: '3/5', inputType: 'text', smallerVersion: 'س؟' }, problem, mm, 3);
  assert.equal(c3Frac.level, 3);
  assert.ok(!c3Frac.text.includes('3/5'), 'Level 3 fraction clue leaked 3/5');

  const c3Dec = HintEngine.getProgressiveClue({ order: 2, expectedAnswer: '0.7', inputType: 'number', smallerVersion: 'س؟' }, problem, mm, 3);
  assert.equal(c3Dec.level, 3);
  assert.ok(!c3Dec.text.includes('0.7'), 'Level 3 decimal clue leaked 0.7');

  const c3Single = HintEngine.getProgressiveClue({ order: 1, expectedAnswer: '4', inputType: 'number', smallerVersion: 'س؟' }, problem, mm, 3);
  assert.equal(c3Single.level, 3);
  assert.ok(!c3Single.text.includes('4'), 'Level 3 single-digit clue leaked 4');

  // Level 4 -> similar worked lesson.example (distinct from current problem)
  const c4 = HintEngine.getProgressiveClue(problem.hints[2], problem, mm, 4);
  assert.equal(c4.level, 4);
  assert.equal(c4.exampleStatement, mm.example.statement);
  assert.ok(Array.isArray(c4.exampleWalkthrough) && c4.exampleWalkthrough.length >= 2);

  // Level 4 fallback when example.statement === problem.statement
  const c4Fallback = HintEngine.getProgressiveClue(
    problem.hints[2],
    { statement: mm.example.statement },
    mm,
    4
  );
  assert.equal(c4Fallback.level, 4);
  assert.equal(c4Fallback.exampleStatement, undefined);
  assert.ok(c4Fallback.text.length > 0);

  // Consecutive wrongs 1 -> 2 -> 3 -> 4 produce guidanceLevel 1 -> 2 -> 3 -> 4 & 4 distinct messages
  let s = HintEngine.createSession(mm.id, problem);
  s = HintEngine.submitHintAnswer(s, problem, '1').session;
  s = HintEngine.submitHintAnswer(s, problem, '15').session;

  const msgs = new Set();
  for (let lv = 1; lv <= 4; lv++) {
    const r = HintEngine.submitHintAnswer(s, problem, String(900 + lv));
    assert.equal(r.correct, false);
    assert.equal(r.guidanceLevel, lv, `Expected guidanceLevel ${lv}`);
    assert.ok(!r.message.includes('150'), `Retry msg level ${lv} leaked 150`);
    msgs.add(r.message);
    if (lv >= 2) {
      assert.equal(r.isSmallerHint, true);
      assert.equal(r.hintText, problem.hints[2].smallerVersion);
    }
    s = r.session;
  }
  assert.equal(msgs.size, 4, `Expected 4 distinct retry messages, got ${msgs.size}`);
});

/* ============================ 6. Static Offline, Theme & Security Audit ============================ */

test('index.html has dir="rtl", lang="ar", exact script order, new SMART MATH MEMORY brand, and zero external URLs', () => {
  const html = readText('index.html');
  assert.match(html, /<html[^>]*\blang="ar"[^>]*\bdir="rtl"|<html[^>]*\bdir="rtl"[^>]*\blang="ar"/i);
  checkNoExternalUrls(html, 'index.html');
  assert.ok(!html.includes('hero-logo.jpg'), 'index.html must not reference old hero-logo.jpg');
  assert.ok(!html.includes('حصة مبهرة'), 'index.html must not contain old brand حصة مبهرة');
  assert.ok(html.includes('ذاكرتي الرياضية الذكية'), 'index.html missing new Arabic brand name');
  assert.ok(html.includes('SMART MATH MEMORY'), 'index.html missing SMART MATH MEMORY');
  assert.ok(html.includes('المعلمة هناء علي محمود'), 'index.html missing teacher name');
  assert.ok(html.includes('حقوق الملكية للمعلمة هناء علي محمود'), 'index.html missing updated copyright line');
  assert.ok(!html.includes('للأستاذة'), 'index.html must not contain old للأستاذة wording');

  const iData = html.search(/src="js\/data-lessons\.js(?:\?[^"]*)?"/);
  const iExtra = EXTRA_DATA_MODULES.map((rel) => html.search(new RegExp(`src="${escapeRegExp(rel)}(?:\\?[^"]*)?"`)));
  const iEngine = html.search(/src="js\/hint-engine\.js(?:\?[^"]*)?"/);
  const iApp = html.search(/src="js\/app\.js(?:\?[^"]*)?"/);
  assert.ok(iData !== -1 && iEngine !== -1 && iApp !== -1, 'Missing required script tags');
  iExtra.forEach((idx, k) => {
    assert.ok(idx !== -1, `Missing script tag for ${EXTRA_DATA_MODULES[k]}`);
    assert.ok(iData < idx && idx < iEngine, `${EXTRA_DATA_MODULES[k]} must load after data-lessons.js and before hint-engine.js`);
  });
  assert.ok(iData < iEngine && iEngine < iApp);
});

test('css/styles.css has handbook purple/pink/gold theme, 3D buttons, number-circle, print, reduced-motion, zero external URLs', () => {
  const css = readText('css/styles.css');
  checkNoExternalUrls(css, 'css/styles.css');
  assert.ok(!/@import\s+/i.test(css), 'css/styles.css must not use @import');
  assert.ok(/@media\s+print/i.test(css), 'Missing @media print');
  assert.ok(/prefers-reduced-motion/i.test(css), 'Missing prefers-reduced-motion');

  for (const token of [
    "'Dubai'",
    '#3b0764',
    '#500724',
    '#fbbf24',
    '#ec4899',
    '#9333ea',
    '.btn-3d-violet',
    '.btn-3d-pink',
    '.btn-3d-gold',
    '.btn-3d-emerald',
    '.btn-3d-tab',
    '.number-circle',
    '.hero-mascot-frame',
    '.student-gate',
    '.student-profile-card'
  ]) {
    assert.ok(css.includes(token), `css/styles.css missing handbook theme token "${token}"`);
  }
});

test('HintEngine student name helpers, clearAllData({ keepStudent }), and enhanced summary metrics', () => {
  assert.equal(HintEngine.STORAGE_KEYS.student, 'g4_math_hints_student_v1');
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => { mem.set(k, String(v)); },
    removeItem: (k) => { mem.delete(k); },
    clear: () => { mem.clear(); }
  };
  try {
    HintEngine.clearAllData();
    assert.equal(HintEngine.getStudentName(), '');
    assert.equal(HintEngine.setStudentName('   أحمد    محمد   '), 'أحمد محمد');
    assert.equal(HintEngine.getStudentName(), 'أحمد محمد');

    const lesson = GRADE4_DATA.lessons.find((l) => l.id === 'compare-numbers');
    let s = HintEngine.createSession(lesson.id, lesson.problems[0]);
    s = HintEngine.submitHintAnswer(s, lesson.problems[0], '999').session; // wrong 1
    for (const h of lesson.problems[0].hints) {
      s = HintEngine.submitHintAnswer(s, lesson.problems[0], h.expectedAnswer).session;
    }
    HintEngine.saveSession(s);
    HintEngine.saveIndependentAttempt(lesson.id, lesson.independentQuestions[0], lesson.independentQuestions[0].expectedAnswer, true);

    const summary = HintEngine.getTeacherSummary(GRADE4_DATA.lessons);
    assert.equal(summary.studentName, 'أحمد محمد');
    assert.equal(typeof summary.overall.totalCorrectAttempts, 'number');
    assert.equal(typeof summary.overall.totalWrongAttempts, 'number');
    assert.equal(typeof summary.overall.overallSuccessPct, 'number');
    assert.ok(summary.overall.totalCorrectAttempts >= 1 && summary.overall.totalWrongAttempts >= 1);
    assert.ok(summary.overall.overallSuccessPct > 0 && summary.overall.overallSuccessPct < 100);

    const cmpRow = summary.byLesson.find((bl) => bl.lessonId === 'compare-numbers');
    assert.ok(cmpRow);
    assert.ok(cmpRow.correctAttempts >= 1);
    assert.ok(cmpRow.wrongAttemptsTotal >= 1);
    assert.ok(cmpRow.successPct > 0 && cmpRow.successPct < 100);
    assert.ok(['mastered', 'progressing', 'needs_review', 'not_started'].includes(cmpRow.masteryLevel));
    assert.ok(['متقن', 'في تقدم', 'يحتاج مراجعة', 'لم يبدأ بعد'].includes(cmpRow.masteryLabel));

    HintEngine.clearAllData({ keepStudent: true });
    assert.equal(HintEngine.getStudentName(), 'أحمد محمد', 'keepStudent should preserve student name');
    assert.equal(HintEngine.loadSessions().length, 0);

    HintEngine.clearStudentName();
    assert.equal(HintEngine.getStudentName(), '');
    HintEngine.clearAllData();
  } finally {
    delete globalThis.localStorage;
  }
});

test('js/app.js has zero external URLs, no "المنهج المصري", all 5 screens, matching HintEngine API, safe escaping', () => {
  const app = readText('js/app.js');
  checkNoExternalUrls(app, 'js/app.js');
  assert.ok(!app.includes('المنهج المصري'), 'js/app.js still contains stale "المنهج المصري" text');

  for (const fnName of ['renderHome', 'renderLesson', 'renderSolver', 'renderPractice', 'renderTeacher']) {
    assert.ok(app.includes(`function ${fnName}(`), `Missing screen renderer ${fnName}`);
  }
  assert.ok(!app.includes('hero-logo.jpg'), 'js/app.js must not reference old hero-logo.jpg');
  assert.ok(!app.includes('حصة مبهرة'), 'js/app.js must not contain old brand حصة مبهرة');
  assert.ok(app.includes('ذاكرتي الرياضية الذكية') && app.includes('SMART MATH MEMORY'), 'js/app.js missing new brand names');
  assert.ok(app.includes('formatMathHtml') && app.includes('math-frac'), 'js/app.js missing stacked fraction formatter');
  assert.ok(app.includes('teacherUnlocked') && app.includes('verifyTeacherCode'), 'js/app.js missing teacher password lock');
  assert.ok(!app.includes('97450124666'), 'js/app.js should hash password rather than storing plaintext literal');
  assert.ok(app.includes('number-circle'), 'js/app.js should render .number-circle badges');

  const engineCalls = [...app.matchAll(/\bENGINE\.([a-zA-Z0-9_]+)\s*\(/g)].map((m) => m[1]);
  for (const fn of new Set(engineCalls)) {
    assert.equal(typeof HintEngine[fn], 'function', `app.js calls missing ENGINE.${fn}()`);
  }

  assert.ok(!/\b(?:window\.)?(?:confirm|alert|prompt)\s*\(/.test(app), 'Avoid native confirm/alert/prompt');
  assert.ok(app.includes('escapeHtml(val)'));
  assert.ok(app.includes('formatSymbolDisplay(a.answer)'));
  assert.ok(!/bl\.sessions\.slice\(\)\.reverse\(\)/.test(app), 'Do not double-reverse newest-first bl.sessions');

  // Verify sidebar term headers do NOT show lesson count pill next to term name
  const termHeadMatch = app.match(/class="acc-term-btn[^"]*"[\s\S]{0,400}<\/button>/);
  assert.ok(termHeadMatch, 'Could not locate sidebar term header button (acc-term-btn)');
  assert.ok(
    !/termLessons\.length|acc-count|acc-term-count|sb-count/.test(termHeadMatch[0]),
    'Sidebar term button should not render lesson count pill next to term name'
  );

  // Verify lesson view renders Explanation -> الجزء الأول: التدريب -> الجزء الثاني: الاختبار
  const lessonFnStart = app.indexOf('function renderLesson(');
  assert.ok(lessonFnStart !== -1);
  const lessonBody = app.slice(lessonFnStart, app.indexOf('function render', lessonFnStart + 20));
  const iExpl = lessonBody.indexOf('الشرح الوافي للدرس');
  const iQ1 = lessonBody.indexOf('الجزء الأول: التدريب');
  const iQ2 = lessonBody.indexOf('independentHtml +');
  const iIndDef = lessonBody.indexOf('الجزء الثاني: الاختبار');
  assert.ok(iExpl !== -1 && iQ1 !== -1 && iQ2 !== -1 && iIndDef !== -1, 'Lesson view missing explanation / التدريب / الاختبار sections');
  assert.ok(iExpl < iQ1 && iQ1 < iQ2, 'Lesson view order must be Explanation -> التدريب (1–10) -> الاختبار (11–15)');

  // Calm single-column question list classes
  assert.ok(app.includes('problems-list') && app.includes('problem-row-card'), 'js/app.js should use calm single-column .problems-list / .problem-row-card');
  const css = readText('css/styles.css');
  assert.ok(css.includes('.problems-list') && css.includes('.problem-row-card'), 'css/styles.css missing .problems-list / .problem-row-card');

  // Bonus link renamed
  assert.ok(app.includes('أسئلة اختيار من متعدد إضافية'), 'js/app.js missing renamed bonus MCQ button');

  // Placeholder guidance banner removed; real step-specific guidance wired on wrong attempts
  assert.ok(
    !app.includes('إذا تعسّرت في الحل، ستظهر لك خطوات الشرح كإرشاد خطوة بخطوة.'),
    'js/app.js still contains deleted static placeholder banner'
  );
  assert.ok(app.includes('step-guidance-card'), 'js/app.js missing .step-guidance-card');
  assert.ok(app.includes('جرّب هذه الخطوة من الشرح:'), 'js/app.js missing step-specific guidance label');
  assert.ok(app.includes('سؤال أبسط يساعدك'), 'js/app.js missing smallerVersion label');

  // 4-level progressive help ladder wired in app.js & styles.css
  assert.ok(app.includes('getProgressiveClue'), 'js/app.js should call ENGINE.getProgressiveClue');
  assert.ok(app.includes('help-ladder-bar') && app.includes('is-level-3') && app.includes('is-level-4'), 'js/app.js missing progressive help ladder markup');
  assert.ok(css.includes('.help-ladder-bar') && css.includes('.progressive-clue-card'), 'css/styles.css missing progressive help ladder styles');

  // Student name / role welcome gate & ملخص الطلاب labels wired
  const html = readText('index.html');
  assert.ok(html.includes('id="student-gate"') && html.includes('ملخص الطلاب'), 'index.html missing student gate or ملخص الطلاب');
  assert.ok(!html.includes('ملخص المعلم'), 'index.html still contains stale ملخص المعلم');
  assert.ok(app.includes('setStudentName') && app.includes('getStudentName') && app.includes('ملخص الطلاب'), 'js/app.js missing student name gate or ملخص الطلاب');
  assert.ok(!app.includes('ملخص المعلم'), 'js/app.js still contains stale ملخص المعلم');
  assert.ok(app.includes('student-profile-card') && app.includes('نسبة النجاح'), 'js/app.js missing student profile card / نسبة النجاح');
  assert.ok(
    app.includes('student-summary-table') &&
      app.includes('data-toggle-student-key') &&
      app.includes('عرض التفاصيل') &&
      app.includes('student-full-details'),
    'js/app.js missing collapsible student summary overview table'
  );
  assert.ok(css.includes('.student-summary-table'), 'css/styles.css missing .student-summary-table styles');
});

test('Zero low-quality/spelled-out hint prompts ("كم بالأرقام؟" / "اقرأ المعطى في أول المسألة") across all 88 lessons', () => {
  const hits = [];
  for (const lesson of GRADE4_DATA.lessons) {
    for (const p of lesson.problems) {
      for (const h of p.hints) {
        for (const field of ['question', 'smallerVersion']) {
          const txt = h[field] || '';
          if (txt.includes('كم بالأرقام؟') || txt.includes('اقرأ المعطى في أول المسألة')) {
            hits.push(`${lesson.id}/${h.id}.${field}: ${txt}`);
          }
        }
      }
    }
  }
  assert.equal(hits.length, 0, `${hits.length} low-quality hint(s):\n  - ${hits.slice(0, 20).join('\n  - ')}`);
});

test('Zero visible Arabic "تلميح" wording in index.html, GRADE4_DATA.meta, js/app.js, and js/hint-engine.js UI strings', () => {
  const stripHtmlComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');
  const stripJsComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/[^\r\n]*/g, '$1');

  const html = stripHtmlComments(readText('index.html'));
  assert.ok(!/تلميح/.test(html), 'index.html still contains visible "تلميح"');

  for (const key of ['title', 'subtitle', 'grade', 'curriculum']) {
    assert.ok(!/تلميح/.test(GRADE4_DATA.meta[key] || ''), `GRADE4_DATA.meta.${key} still contains "تلميح": ${GRADE4_DATA.meta[key]}`);
  }

  for (const rel of ['js/app.js', 'js/hint-engine.js']) {
    const stripped = stripJsComments(readText(rel));
    const matches = stripped.match(/[^\r\n]{0,30}تلميح[^\r\n]{0,30}/g) || [];
    assert.equal(matches.length, 0, `${rel} still contains visible "تلميح" (${matches.length}):\n  - ${matches.slice(0, 10).join('\n  - ')}`);
  }
});

test('No data module contains stale "المنهج المصري" text', () => {
  for (const rel of ['js/data-lessons.js', ...EXTRA_DATA_MODULES, 'js/data-book-pages.js']) {
    assert.ok(!readText(rel).includes('المنهج المصري'), `${rel} still contains stale "المنهج المصري"`);
  }
});

test('js/data-book-pages.js syntax, attach, all 176 textbook JPEGs (88 lessons) exist & non-empty, exact script order, gallery & lightbox', () => {
  const bookRel = 'js/data-book-pages.js';
  assert.ok(fs.existsSync(path.join(ROOT, bookRel)), 'Missing js/data-book-pages.js');
  execFileSync(process.execPath, ['--check', path.join(ROOT, bookRel)], { stdio: 'pipe' });

  // Node module export + attach across ALL 88 lessons
  const bookMod = require(path.join(ROOT, bookRel));
  assert.ok(bookMod && bookMod.pages && typeof bookMod.attach === 'function');
  const expectedIds = GRADE4_DATA.lessons.map((l) => l.id);
  assert.equal(expectedIds.length, 88, 'Expected 88 lessons');
  assert.equal(Object.keys(bookMod.pages).length, 88, 'Expected 88 entries in bookMod.pages');

  let totalImgs = 0;
  for (const id of expectedIds) {
    assert.ok(Array.isArray(bookMod.pages[id]) && bookMod.pages[id].length === 2, `Expected 2 book pages for ${id}`);
    for (const pg of bookMod.pages[id]) {
      assert.ok(typeof pg.src === 'string' && pg.src.startsWith('assets/pages/unit-') && pg.src.endsWith('.jpg'));
      assert.ok(typeof pg.caption === 'string' && pg.caption.trim().length > 0);
      const fullPath = path.join(ROOT, pg.src);
      assert.ok(fs.existsSync(fullPath), `Missing image file: ${pg.src}`);
      assert.ok(fs.statSync(fullPath).size > 0, `Empty image file: ${pg.src}`);
      totalImgs++;
    }
  }
  assert.equal(totalImgs, 176, 'Expected 176 textbook JPEG pages total');
  bookMod.attach(GRADE4_DATA);
  for (const id of expectedIds) {
    const lesson = GRADE4_DATA.lessons.find((l) => l.id === id);
    assert.ok(lesson && Array.isArray(lesson.bookPages) && lesson.bookPages.length === 2, `lesson.bookPages not attached on ${id}`);
  }

  // Simulated browser global registration
  const sandbox = { window: {}, console };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const rel of ['js/data-lessons.js', ...EXTRA_DATA_MODULES, bookRel]) {
    vm.runInContext(readText(rel), sandbox, { filename: path.basename(rel) });
  }
  assert.ok(sandbox.window.GRADE4_BOOK_PAGES, 'window.GRADE4_BOOK_PAGES missing');
  assert.equal(sandbox.window.GRADE4_DATA.lessons.find((l) => l.id === 'u1-l1').bookPages.length, 2);

  // Script order in index.html
  const html = readText('index.html');
  const iLastExtra = html.indexOf('src="js/data-term2-units11-14.js"');
  const iBook = html.search(/src="js\/data-book-pages\.js(?:\?[^"]*)?"/);
  const iEngine = html.search(/src="js\/hint-engine\.js(?:\?[^"]*)?"/);
  assert.ok(iLastExtra !== -1 && iBook !== -1 && iEngine !== -1);
  assert.ok(iLastExtra < iBook && iBook < iEngine, 'data-book-pages.js must load right after data-term2-units11-14.js and before hint-engine.js');

  // Gallery & Lightbox presence and escaping in js/app.js + css/styles.css
  const app = readText('js/app.js');
  const css = readText('css/styles.css');
  assert.ok(app.includes('صور الشرح من الكتاب'), 'app.js missing gallery heading');
  assert.ok(app.includes('اضغط للتكبير'), 'app.js missing zoom pill label');
  assert.ok(app.includes('GRADE4_BOOK_PAGES'), 'app.js missing GRADE4_BOOK_PAGES fallback');
  assert.ok(app.includes('lightbox-dialog') && app.includes('lightbox-backdrop'), 'app.js missing lightbox modal markup');
  assert.ok(app.includes('Escape'), 'app.js missing Escape key handler for lightbox');
  assert.ok(/escapeHtml\(\s*(?:pg|page|cur|current)\.src\b/.test(app), 'app.js should escape book page src');
  assert.ok(css.includes('.book-pages-grid') && css.includes('.lightbox-dialog'), 'styles.css missing gallery/lightbox styles');
});

test('js/data-audio.js, all 88 MP3 teacher voice files, js/sound-fx.js, player, mute toggle & visual FX', () => {
  for (const rel of ['js/data-audio.js', 'js/sound-fx.js']) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing ${rel}`);
    execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'pipe' });
  }

  const audioMod = require(path.join(ROOT, 'js/data-audio.js'));
  assert.ok(audioMod && audioMod.audio && typeof audioMod.attach === 'function');
  assert.equal(Object.keys(audioMod.audio).length, 88, 'Expected 88 lesson audio entries');
  for (const lesson of GRADE4_DATA.lessons) {
    const src = audioMod.audio[lesson.id];
    assert.ok(src && src.endsWith('.mp3'), `Missing audio path for ${lesson.id}`);
    const fullPath = path.join(ROOT, src);
    assert.ok(fs.existsSync(fullPath), `Missing MP3 file: ${src}`);
    assert.ok(fs.statSync(fullPath).size > 2000, `MP3 too small: ${src}`);
  }
  audioMod.attach(GRADE4_DATA);
  assert.ok(GRADE4_DATA.lessons.every((l) => typeof l.audioSrc === 'string' && l.audioSrc.endsWith('.mp3')));

  const html = readText('index.html');
  assert.ok(html.includes('id="sfx-toggle-btn"'), 'index.html missing #sfx-toggle-btn');
  const iBook = html.search(/src="js\/data-book-pages\.js(?:\?[^"]*)?"/);
  const iAudio = html.search(/src="js\/data-audio\.js(?:\?[^"]*)?"/);
  const iSfx = html.indexOf('src="js/sound-fx.js"');
  const iEngine = html.search(/src="js\/hint-engine\.js(?:\?[^"]*)?"/);
  assert.ok(iBook < iAudio && iAudio < iSfx && iSfx < iEngine, 'data-audio.js and sound-fx.js load order invalid');

  const app = readText('js/app.js');
  const css = readText('css/styles.css');
  assert.ok(app.includes('lesson-audio-card') && app.includes('استمع إلى شرح المعلم'), 'app.js missing audio player');
  assert.ok(app.includes('playCorrect') && app.includes('playWrong') && app.includes('playHint') && app.includes('playNav'), 'app.js missing SoundFX hooks');
  assert.ok(app.includes('burstConfetti') && app.includes('shakeWrong') && app.includes('pulseSuccess'), 'app.js missing visual FX hooks');
  assert.ok(css.includes('.lesson-audio-card') && css.includes('.fx-confetti') && css.includes('.fx-shake-wrong') && css.includes('.fx-pulse-success'), 'styles.css missing audio/FX styles');
});

test('Teacher password gate accepts clean, Arabic-Indic, spaced, and bidi-wrapped input while rejecting wrong codes', () => {
  const appSrc = readText('js/app.js');
  const mHash = appSrc.match(/var TEACHER_HASH = [^;]+;/);
  const mEng = appSrc.match(/function toEnglishDigits[\s\S]*?\n  \}/);
  const mVer = appSrc.match(/function verifyTeacherCode[\s\S]*?\n  \}/);
  assert.ok(mHash && mEng && mVer, 'Missing teacher password gate helpers in js/app.js');
  const ctx = { ENGINE: HintEngine, Math, String, Number };
  vm.runInNewContext(`${mHash[0]}\n${mEng[0]}\n${mVer[0]}`, ctx);
  assert.equal(ctx.verifyTeacherCode('97450124666'), true);
  assert.equal(ctx.verifyTeacherCode('97450124666\u2069'), true);
  assert.equal(ctx.verifyTeacherCode('\u206697450124666\u2069'), true);
  assert.equal(ctx.verifyTeacherCode('\u200f97450124666\u200f'), true);
  assert.equal(ctx.verifyTeacherCode('\uFEFF974 5012 4666\u200b'), true);
  assert.equal(ctx.verifyTeacherCode('٩٧٤٥٠١٢٤٦٦٦'), true);
  assert.equal(ctx.verifyTeacherCode('97450124667'), false);
  assert.equal(ctx.verifyTeacherCode(''), false);
  assert.equal(ctx.verifyTeacherCode('97450124666a'), false);
});

test('Welcome gate has طالب & المعلمة buttons, paste support, and no password lock inside ملخص الطلاب', () => {
  const html = readText('index.html');
  const appSrc = readText('js/app.js');
  assert.ok(html.includes('id="gate-choose-student"') && html.includes('>طالب<'), 'Missing طالب button on welcome gate');
  assert.ok(html.includes('id="gate-choose-teacher"') && html.includes('>المعلمة<'), 'Missing المعلمة button on welcome gate');
  assert.ok(html.includes('id="gate-teacher-form"') && html.includes('id="gate-paste-pass-btn"'), 'Missing teacher password form or paste button on welcome gate');
  assert.ok(html.includes('ملخص الطلاب'), 'Missing ملخص الطلاب label');
  assert.ok(!/onpaste\s*=\s*["']?return false/i.test(html), 'Must never block paste');
  assert.ok(!appSrc.includes('function renderTeacherLock'), 'Old renderTeacherLock inside ملخص الطلاب must be removed');
  assert.ok(appSrc.includes("openStudentGate('', 'choose')"), 'Boot must always open the welcome role-choice gate');
  assert.ok(appSrc.includes("state.userRole !== 'teacher'"), 'Teacher summary route must guard by teacher role');
});

test('Multi-student registry supports isolated progress, Arabic search normalization, and deleting individual students', () => {
  const mockStorage = makeMockLocalStorage();
  globalThis.localStorage = mockStorage;
  try {
    HintEngine.clearAllData();
    const mm = GRADE4_DATA.lessons.find((l) => l.id === 'multiply-multiples-of-10');

    // Student 1 solves 1 problem
    HintEngine.setStudentName('أحمد محمد');
    let s1 = HintEngine.createSession(mm.id, mm.problems[0], { startedAt: '2026-01-01T10:00:00.000Z' });
    for (const ans of ['1', '6', '60']) s1 = HintEngine.submitHintAnswer(s1, mm.problems[0], ans).session;
    HintEngine.saveSession(s1);

    // Student 2 solves nothing yet
    HintEngine.setStudentName('سارة علي');
    assert.equal(HintEngine.loadSessions().length, 0, 'New student must start with clean sessions');

    const all = HintEngine.getAllStudentsSummaries(GRADE4_DATA.lessons);
    assert.equal(all.length, 2, 'Expected 2 registered students');
    assert.equal(HintEngine.normalizeStudentKey('احمد محمد'), HintEngine.normalizeStudentKey('أحمد محمد'));

    // Delete Student 2 (active)
    assert.equal(HintEngine.deleteStudent('سارة علي'), true);
    assert.equal(HintEngine.getStudentName(), '', 'Deleting active student clears active student name');
    const after = HintEngine.getAllStudentsSummaries(GRADE4_DATA.lessons);
    assert.equal(after.length, 1, 'Expected 1 student remaining');
    assert.equal(after[0].studentName, 'أحمد محمد');
    assert.equal(after[0].overall.completedSessions, 1, 'Student 1 progress must remain intact');

    // Verify UI hooks in app.js
    const appSrc = readText('js/app.js');
    const cssSrc = readText('css/styles.css');
    assert.ok(appSrc.includes('id="teacher-student-search"'), 'Missing teacher search input');
    assert.ok(appSrc.includes('confirm-delete-student'), 'Missing delete student confirmation modal');
    assert.ok(appSrc.includes('data-delete-student-key'), 'Missing delete student button');
    assert.ok(appSrc.includes('teacher-home-bar') && appSrc.includes('data-open-teacher-summary'), 'Missing prominent teacher home bar');
    assert.ok(cssSrc.includes('.header-actions .nav-pill-teacher:not(.hidden)'), 'Missing mobile/tablet visibility override for teacher summary button');

    HintEngine.clearAllData();
  } finally {
    delete globalThis.localStorage;
  }
});

test('CloudSync module encodes/decodes Firestore docs cleanly and HintEngine.mergeCloudStudents keeps newest student data', () => {
  const cloudPath = path.join(ROOT, 'js/cloud-sync.js');
  const cfgPath = path.join(ROOT, 'js/firebase-config.js');
  assert.ok(fs.existsSync(cloudPath), 'Missing js/cloud-sync.js');
  assert.ok(fs.existsSync(cfgPath), 'Missing js/firebase-config.js');
  execFileSync(process.execPath, ['--check', cloudPath], { stdio: 'pipe' });
  execFileSync(process.execPath, ['--check', cfgPath], { stdio: 'pipe' });

  const CloudSync = require(cloudPath);
  const cfgSandbox = { window: {} };
  vm.runInNewContext(readText('js/firebase-config.js'), cfgSandbox, { filename: 'firebase-config.js' });
  assert.equal(cfgSandbox.window.FIREBASE_CONFIG.enabled, true, 'Firebase config should be enabled');
  assert.equal(cfgSandbox.window.FIREBASE_CONFIG.projectId, 'grade4-math', 'Expected projectId grade4-math');
  assert.ok(String(cfgSandbox.window.FIREBASE_CONFIG.apiKey || '').startsWith('AIza'), 'Expected valid Firebase Web API key');
  assert.equal(CloudSync.isConfigured(), false, 'Without global FIREBASE_CONFIG loaded in Node context, isConfigured() returns false');
  const docId1 = CloudSync.makeDocId('احمد محمد');
  const docId2 = CloudSync.makeDocId('احمد محمد');
  assert.equal(docId1, docId2, 'makeDocId must be deterministic');
  assert.match(docId1, /^st_[0-9a-f]{24}$/, 'makeDocId must be ASCII-safe');

  const futureTs1 = new Date(Date.now() + 60000).toISOString();
  const futureTs2 = new Date(Date.now() + 120000).toISOString();
  const sampleSnap = {
    key: 'احمد محمد',
    name: 'أحمد محمد',
    updatedAt: futureTs1,
    sessions: [{ id: 's1', lessonId: 'u1-l1', completed: true, solvedAlone: true, attempts: [] }],
    practice: { 'u1-l1': [{ correct: 5, total: 5, percentage: 100 }] },
    independent: {}
  };
  const encoded = CloudSync.encodeSnapshotToFirestoreDoc(sampleSnap);
  const decoded = CloudSync.decodeFirestoreDoc(encoded);
  assert.equal(decoded.name, 'أحمد محمد');
  assert.equal(decoded.sessions.length, 1);
  assert.equal(decoded.practice['u1-l1'][0].percentage, 100);

  const mockStorage = makeMockLocalStorage();
  globalThis.localStorage = mockStorage;
  try {
    HintEngine.clearAllData();
    // Local older record for Ahmed
    HintEngine.setStudentName('أحمد محمد');
    // Remote newer record for Ahmed + new remote student Mona
    const merged = HintEngine.mergeCloudStudents([
      decoded,
      {
        key: 'مني حسن',
        name: 'منى حسن',
        updatedAt: futureTs2,
        sessions: [{ id: 's2', lessonId: 'u1-l1', completed: true, solvedAlone: true, attempts: [] }],
        practice: {},
        independent: {}
      }
    ]);
    assert.ok(merged >= 1, 'Expected mergeCloudStudents to merge remote students');
    const all = HintEngine.getAllStudentsSummaries(GRADE4_DATA.lessons);
    assert.equal(all.length, 2, 'Expected both local & remote students after merge');
    assert.ok(all.some((s) => s.studentName === 'منى حسن'), 'Remote student منى حسن missing after merge');
    assert.equal(all.find((s) => s.studentName === 'أحمد محمد').overall.completedSessions, 1);
    HintEngine.clearAllData();
  } finally {
    delete globalThis.localStorage;
  }

  const html = readText('index.html');
  assert.ok(html.includes('js/firebase-config.js') && html.includes('js/cloud-sync.js'), 'index.html missing cloud sync scripts');
  assert.ok(!readText('js/app.js').includes('getAllStudentsSummaries(allLessons)'), 'app.js must call getLessons(), not out-of-scope allLessons');
});

/* ============================ Summary ============================ */

console.log(`\nSummary: ${passed} passed, ${failed} failed (total ${passed + failed})`);
if (failed > 0) {
  process.exit(1);
}
