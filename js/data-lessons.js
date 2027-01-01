/**
 * بيانات منهج الرياضيات للصف الرابع الابتدائي (مطابق لفهرس الوحدات المرفقة في مجلد math/)
 * - الترم الأول: الوحدات 1، 2، 3، 5 (28 درساً)
 * - الترم الثاني: الوحدات 9، 10، 11، 12، 13، 14 (27 درساً)
 *
 * الدروس الأساسية في هذا الملف (seeded: true):
 * 1) 3-1 الحساب الذهني: الضرب في مضاعفات 10 و 100 و 1000 (الوحدة 3)
 * 2) 1-3 مقارنة الأعداد الكلية (الوحدة 1)
 *
 * قواعد تربوية أساسية:
 * - كل سؤال تلميح (question) وكل تلميح أصغر (smallerVersion) ينتهي بعلامة استفهام (؟).
 * - لا يُكشف الناتج النهائي أو الإجابة المتوقعة داخل نص التلميح أو التلميح الأصغر.
 */
(function (root) {
  'use strict';

  var GRADE4_DATA = {
    meta: {
      title: 'ذاكرتي الرياضية الذكية',
      subtitle: 'SMART MATH MEMORY — (أفهم اليوم.. أتذكر غداً.. أحل بمفردي)',
      englishTitle: 'SMART MATH MEMORY',
      tagline: '(أفهم اليوم.. أتذكر غداً.. أحل بمفردي)',
      copyright: 'حقوق الملكية للمعلمة هناء علي محمود',
      grade: 'الصف الرابع الابتدائي',
      curriculum: 'رياضيات الصف الرابع الابتدائي — مطابق للوحدات المرفقة',
      version: '3.0.0'
    },

    units: [
      {
        id: 'unit-1',
        term: 1,
        number: 1,
        title: 'تعميم فهم القيمة المنزلية',
        lessons: [
          { id: 'u1-l1', code: '1-1', title: 'الأعداد حتى المليون', seeded: true },
          { id: 'u1-l2', code: '1-2', title: 'العلاقات بين القيم المنزلية', seeded: true },
          { id: 'compare-numbers', code: '1-3', title: 'مقارنة الأعداد الكلية', seeded: true },
          { id: 'u1-l4', code: '1-4', title: 'تقريب الأعداد الكلية', seeded: true },
          { id: 'u1-l5', code: '1-5', title: 'بناء الحجج الرياضية', seeded: true }
        ]
      },
      {
        id: 'unit-2',
        term: 1,
        number: 2,
        title: 'الطلاقة في جمع وطرح الأعداد الكلية المتعددة الأرقام',
        lessons: [
          { id: 'u2-l1', code: '2-1', title: 'الحساب الذهني: إيجاد نواتج الجمع والطرح', seeded: true },
          { id: 'u2-l2', code: '2-2', title: 'الحساب الذهني: تقدير نواتج الجمع والطرح', seeded: true },
          { id: 'u2-l3', code: '2-3', title: 'جمع الأعداد الكلية', seeded: true },
          { id: 'u2-l4', code: '2-4', title: 'طرح الأعداد الكلية', seeded: true },
          { id: 'u2-l5', code: '2-5', title: 'التبرير المنطقي', seeded: true }
        ]
      },
      {
        id: 'unit-3',
        term: 1,
        number: 3,
        title: 'استعمال الخصائص وطرائق متنوعة للضرب في عدد من رقم واحد',
        lessons: [
          { id: 'multiply-multiples-of-10', code: '3-1', title: 'الحساب الذهني: الضرب في مضاعفات 10 و 100 و 1000', seeded: true },
          { id: 'u3-l2', code: '3-2', title: 'الحساب الذهني: التقريب لتقدير نواتج الضرب', seeded: true },
          { id: 'u3-l3', code: '3-3', title: 'خاصية التوزيع', seeded: true },
          { id: 'u3-l4', code: '3-4', title: 'طرائق الحساب الذهني للضرب', seeded: true },
          { id: 'u3-l5', code: '3-5', title: 'الشبكات ونواتج الضرب الجزئية', seeded: true },
          { id: 'u3-l6', code: '3-6', title: 'ضرب أعداد من رقمين ومن ثلاثة أرقام في أعداد من رقم واحد', seeded: true },
          { id: 'u3-l7', code: '3-7', title: 'الضرب في عدد من رقم واحد', seeded: true },
          { id: 'u3-l8', code: '3-8', title: 'النمذجة في الرياضيات', seeded: true }
        ]
      },
      {
        id: 'unit-4',
        term: 1,
        number: 4,
        title: 'استعمال الطرائق والخواص للضرب في عدد من رقمين',
        lessons: [
          { id: 'u4-l1', code: '4-1', title: 'الحساب الذهني: الضرب في مضاعفات العدد 10', seeded: true },
          { id: 'u4-l2', code: '4-2', title: 'استعمال النماذج لضرب عدد من رقمين في مضاعفات العدد 10', seeded: true },
          { id: 'u4-l3', code: '4-3', title: 'التقدير: استعمال التقريب', seeded: true },
          { id: 'u4-l4', code: '4-4', title: 'التقدير: استعمال الأعداد المتناغمة', seeded: true },
          { id: 'u4-l5', code: '4-5', title: 'الشبكات ونواتج الضرب الجزئية', seeded: true },
          { id: 'u4-l6', code: '4-6', title: 'الضرب باستعمال خاصية التوزيع', seeded: true },
          { id: 'u4-l7', code: '4-7', title: 'استعمال نواتج الضرب الجزئية للضرب في عدد من رقمين', seeded: true },
          { id: 'u4-l8', code: '4-8', title: 'ضرب عدد من رقمين في مضاعفات العدد 10', seeded: true },
          { id: 'u4-l9', code: '4-9', title: 'ضرب عدد من رقمين في عدد من رقمين', seeded: true },
          { id: 'u4-l10', code: '4-10', title: 'متابعة الضرب في عدد من رقمين', seeded: true },
          { id: 'u4-l11', code: '4-11', title: 'فهم المسألة والمثابرة في حلها', seeded: true }
        ]
      },
      {
        id: 'unit-5',
        term: 1,
        number: 5,
        title: 'استعمال الطرائق والخواص للقسمة على عدد من رقم واحد',
        lessons: [
          { id: 'u5-l1', code: '5-1', title: 'الحساب الذهني: إيجاد ناتج القسمة', seeded: true },
          { id: 'u5-l2', code: '5-2', title: 'الحساب الذهني: تقدير ناتج القسمة', seeded: true },
          { id: 'u5-l3', code: '5-3', title: 'الحساب الذهني: تقدير ناتج قسمة أعداد كبيرة', seeded: true },
          { id: 'u5-l4', code: '5-4', title: 'تفسير باقي القسمة', seeded: true },
          { id: 'u5-l5', code: '5-5', title: 'القسمة كمشاركة', seeded: true },
          { id: 'u5-l6', code: '5-6', title: 'استعمال نواتج القسمة الجزئية في القسمة', seeded: true },
          { id: 'u5-l7', code: '5-7', title: 'استعمال نواتج القسمة الجزئية لقسمة الأعداد الكبيرة', seeded: true },
          { id: 'u5-l8', code: '5-8', title: 'القسمة على عدد من رقم واحد', seeded: true },
          { id: 'u5-l9', code: '5-9', title: 'متابعة القسمة على عدد من رقم واحد', seeded: true },
          { id: 'u5-l10', code: '5-10', title: 'النمذجة في الرياضيات', seeded: true }
        ]
      },
      {
        id: 'unit-6',
        term: 2,
        number: 6,
        title: 'العوامل والمضاعفات',
        lessons: [
          { id: 'u6-l1', code: '6-1', title: 'فهم العوامل', seeded: true },
          { id: 'u6-l2', code: '6-2', title: 'العوامل', seeded: true },
          { id: 'u6-l3', code: '6-3', title: 'التبرير باستعمال تكرار العمليات', seeded: true },
          { id: 'u6-l4', code: '6-4', title: 'الأعداد الأولية وغير الأولية', seeded: true },
          { id: 'u6-l5', code: '6-5', title: 'المضاعفات', seeded: true }
        ]
      },
      {
        id: 'unit-7',
        term: 2,
        number: 7,
        title: 'توسيع فهم تكافؤ الكسور وترتيبها',
        lessons: [
          { id: 'u7-l1', code: '7-1', title: 'الكسور المتكافئة: نماذج المساحة', seeded: true },
          { id: 'u7-l2', code: '7-2', title: 'الكسور المتكافئة: خطوط الأعداد', seeded: true },
          { id: 'u7-l3', code: '7-3', title: 'إنشاء كسور متكافئة: الضرب', seeded: true },
          { id: 'u7-l4', code: '7-4', title: 'إنشاء كسور متكافئة: القسمة', seeded: true },
          { id: 'u7-l5', code: '7-5', title: 'استعمال الكسور المرجعية لمقارنة الكسور', seeded: true },
          { id: 'u7-l6', code: '7-6', title: 'مقارنة الكسور', seeded: true },
          { id: 'u7-l7', code: '7-7', title: 'بناء الحجج الرياضية', seeded: true }
        ]
      },
      {
        id: 'unit-8',
        term: 2,
        number: 8,
        title: 'فهم جمع وطرح الكسور',
        lessons: [
          { id: 'u8-l1', code: '8-1', title: 'نمذجة جمع الكسور', seeded: true },
          { id: 'u8-l2', code: '8-2', title: 'تجزئة الكسور', seeded: true },
          { id: 'u8-l3', code: '8-3', title: 'جمع الكسور ذات المقامات المتشابهة', seeded: true },
          { id: 'u8-l4', code: '8-4', title: 'نمذجة طرح الكسور', seeded: true },
          { id: 'u8-l5', code: '8-5', title: 'طرح الكسور ذات المقامات المتشابهة', seeded: true },
          { id: 'u8-l6', code: '8-6', title: 'جمع وطرح الكسور ذات المقامات المتشابهة', seeded: true },
          { id: 'u8-l7', code: '8-7', title: 'نمذجة جمع وطرح الأعداد الكسرية', seeded: true },
          { id: 'u8-l8', code: '8-8', title: 'جمع الأعداد الكسرية', seeded: true },
          { id: 'u8-l9', code: '8-9', title: 'طرح الأعداد الكسرية', seeded: true },
          { id: 'u8-l10', code: '8-10', title: 'النمذجة في الرياضيات', seeded: true }
        ]
      },
      {
        id: 'unit-9',
        term: 2,
        number: 9,
        title: 'التوسع في مفهوم ضرب الكسور',
        lessons: [
          { id: 'u9-l1', code: '9-1', title: 'الكسور كمضاعفات كسور الوحدة: استعمال النماذج', seeded: true },
          { id: 'u9-l2', code: '9-2', title: 'ضرب كسر في عدد كلي: استعمال النماذج', seeded: true },
          { id: 'u9-l3', code: '9-3', title: 'ضرب كسر في عدد كلي: استعمال الرموز', seeded: true },
          { id: 'u9-l4', code: '9-4', title: 'ضرب عدد كلي في عدد كسري', seeded: true },
          { id: 'u9-l5', code: '9-5', title: 'النمذجة في الرياضيات', seeded: true }
        ]
      },
      {
        id: 'unit-10',
        term: 2,
        number: 10,
        title: 'تمثيل وتفسير البيانات بالنقاط',
        lessons: [
          { id: 'u10-l1', code: '10-1', title: 'قراءة التمثيل بالنقاط', seeded: true },
          { id: 'u10-l2', code: '10-2', title: 'إنشاء تمثيل بالنقاط', seeded: true },
          { id: 'u10-l3', code: '10-3', title: 'استعمال التمثيل بالنقاط لحل المسائل', seeded: true },
          { id: 'u10-l4', code: '10-4', title: 'التبرير المنطقي', seeded: true }
        ]
      },
      {
        id: 'unit-11',
        term: 2,
        number: 11,
        title: 'فهم ومقارنة الكسور العشرية',
        lessons: [
          { id: 'u11-l1', code: '11-1', title: 'الكسور الاعتيادية والكسور العشرية', seeded: true },
          { id: 'u11-l2', code: '11-2', title: 'الكسور الاعتيادية والكسور العشرية على خط الأعداد', seeded: true },
          { id: 'u11-l3', code: '11-3', title: 'مقارنة الكسور العشرية', seeded: true },
          { id: 'u11-l4', code: '11-4', title: 'حل مسائل لفظية تتضمن النقود', seeded: true },
          { id: 'u11-l5', code: '11-5', title: 'البحث عن البنية واستعمالها في الحل', seeded: true }
        ]
      },
      {
        id: 'unit-12',
        term: 2,
        number: 12,
        title: 'القياس: إيجاد التكافؤ في وحدات القياس',
        lessons: [
          { id: 'u12-l1', code: '12-1', title: 'التكافؤ بين وحدات الطول المترية', seeded: true },
          { id: 'u12-l2', code: '12-2', title: 'تكافؤ الوحدات المترية للسعة والكتلة', seeded: true },
          { id: 'u12-l3', code: '12-3', title: 'حل مسائل المحيط والمساحة', seeded: true },
          { id: 'u12-l4', code: '12-4', title: 'الدقة', seeded: true }
        ]
      },
      {
        id: 'unit-13',
        term: 2,
        number: 13,
        title: 'في الجبر: إنشاء ووصف الأنماط',
        lessons: [
          { id: 'u13-l1', code: '13-1', title: 'المتتاليات العددية', seeded: true },
          { id: 'u13-l2', code: '13-2', title: 'الأنماط: قواعد الأعداد', seeded: true },
          { id: 'u13-l3', code: '13-3', title: 'الأنماط: تكرار الأشكال', seeded: true },
          { id: 'u13-l4', code: '13-4', title: 'البحث عن البنية واستعمالها في الحل', seeded: true }
        ]
      },
      {
        id: 'unit-14',
        term: 2,
        number: 14,
        title: 'القياسات الهندسية: مفهوم الزوايا وقياساتها',
        lessons: [
          { id: 'u14-l1', code: '14-1', title: 'المستقيمات والأشعة والزوايا', seeded: true },
          { id: 'u14-l2', code: '14-2', title: 'فهم الزوايا وزوايا الوحدة', seeded: true },
          { id: 'u14-l3', code: '14-3', title: 'القياس بزوايا الوحدة', seeded: true },
          { id: 'u14-l4', code: '14-4', title: 'قياس ورسم الزوايا', seeded: true },
          { id: 'u14-l5', code: '14-5', title: 'استعمال الأدوات المناسبة', seeded: true }
        ]
      }
    ],

    lessons: [
      /* =====================================================================
       * الدرس الأول المفعّل: 3-1 الحساب الذهني: الضرب في مضاعفات 10 و 100 و 1000
       * ===================================================================== */
      {
        id: 'multiply-multiples-of-10',
        code: '3-1',
        title: 'الحساب الذهني: الضرب في مضاعفات 10 و 100 و 1000',
        unit: 'الوحدة 3: استعمال الخصائص وطرائق متنوعة للضرب في عدد من رقم واحد',
        unitId: 'unit-3',
        term: 1,
        explanation:
          'لما نضرب أي عدد في مضاعفات 10 أو 100 أو 1000 (مثل 20 أو 300 أو 4000)، الموضوع سهل جداً! نخبّي الأصفار لحظة واحدة، نضرب الحقيقة الأساسية الأول، وبعدين نرجّع نفس عدد الأصفار على يمين الناتج.',
        explanationSteps: [
          'عدّ الأصفار الموجودة في يمين مضاعف 10 أو 100 أو 1000 واحتفظ بها في ذهنك.',
          'اضرب العدد الأول في الرقم الباقي بعد إخفاء الأصفار (حقيقة الضرب الأساسية).',
          'ضع نفس عدد الأصفار التي خبّيتها على يمين ناتج الضرب البسيط لتصل للحل النهائي.'
        ],
        example: {
          statement: 'مثال محلول: احسب ناتج 6 × 40 (وكذلك 6 × 400 و 6 × 4000)',
          walkthrough: [
            'الخطوة الأولى: في العدد 40 يوجد صفر واحد، وفي 400 صفران، وفي 4000 ثلاثة أصفار على اليمين.',
            'الخطوة الثانية: نخبّي الأصفار ونضرب الحقيقة الأساسية: 6 × 4 = 24.',
            'الخطوة الثالثة: نرجّع الأصفار على يمين 24، فيكون الناتج 240 (ومع 400 يصبح 2400، ومع 4000 يصبح 24000).'
          ]
        },
        customTemplate: {
          type: 'multiply-multiples-of-10',
          label: 'اكتب مسألة من عندك',
          description:
            'اكتب عدداً ومضاعفاً للعشرة (ينتهي بصفر مثل 20 أو 50 أو 300) وسأساعدك بتلميحات خطوة بخطوة!',
          fields: [
            { name: 'factor', label: 'العدد الأول', placeholder: 'مثال: 6', min: 2, max: 99 },
            { name: 'multiple', label: 'مضاعف العشرة', placeholder: 'مثال: 40', min: 10, max: 9000 }
          ]
        },

        problems: [
          {
            id: 'mm10-p1',
            statement: 'احسب ناتج: 3 × 20',
            params: [3, 20],
            difficulty: 'easy',
            hints: [
              {
                id: 'mm10-p1-h1',
                order: 1,
                question: 'كم صفراً يوجد على يمين العدد 20؟',
                expectedAnswer: '1',
                acceptVariants: ['1', '١', 'واحد', 'صفر واحد', 'صفر'],
                smallerVersion: 'انظر إلى آخر رقم من جهة اليمين في العدد 20، كم مرة ترى الصفر هناك؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p1-h2',
                order: 2,
                question: 'لو خبّينا الصفر من 20، ما ناتج الضرب البسيط 3 × 2؟',
                expectedAnswer: '6',
                acceptVariants: ['6', '٦', 'ستة', 'سته'],
                smallerVersion: 'كم يساوي جمع العدد ثلاثة مرتين: 3 + 3؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p1-h3',
                order: 3,
                question: 'بعد أن وجدت ناتج الضرب البسيط وأضفت إليه الصفر الذي خبّيناه على اليمين، ما الناتج النهائي؟',
                expectedAnswer: '60',
                acceptVariants: ['60', '٦٠'],
                smallerVersion: 'خذ ناتج الخطوة السابقة واكتب بجانبه من جهة اليمين صفراً واحداً، ما العدد الجديد؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p2',
            statement: 'احسب ناتج: 5 × 30',
            params: [5, 30],
            difficulty: 'easy',
            hints: [
              {
                id: 'mm10-p2-h1',
                order: 1,
                question: 'كم صفراً يوجد على يمين العدد 30؟',
                expectedAnswer: '1',
                acceptVariants: ['1', '١', 'واحد', 'صفر واحد', 'صفر'],
                smallerVersion: 'بُص على خانة الآحاد في العدد 30، هل فيها صفر؟ وكم صفراً يظهر في العدد كله؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p2-h2',
                order: 2,
                question: 'لو خبّينا الصفر، ما ناتج الضرب البسيط 5 × 3؟',
                expectedAnswer: '15',
                acceptVariants: ['15', '١٥'],
                smallerVersion: 'عدّ بالخمسات ثلاث مرات: 5 ثم 10 ثم كم؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p2-h3',
                order: 3,
                question: 'إذا أضفنا الصفر الذي خبّيناه إلى يمين ناتج الخطوة السابقة، كم يصبح الناتج النهائي؟',
                expectedAnswer: '150',
                acceptVariants: ['150', '١٥٠'],
                smallerVersion: 'اكتب ناتج الضرب البسيط أولاً ثم ضع صفراً واحداً عن يمينه، ماذا تقرأ العدد؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p3',
            statement: 'احسب ناتج: 4 × 40',
            params: [4, 40],
            difficulty: 'easy',
            hints: [
              {
                id: 'mm10-p3-h1',
                order: 1,
                question: 'كم صفراً يوجد في العدد 40؟',
                expectedAnswer: '1',
                acceptVariants: ['1', '١', 'واحد', 'صفر واحد', 'صفر'],
                smallerVersion: 'انظر لجهة اليمين من العدد 40، كم صفر تراه مكتوباً؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p3-h2',
                order: 2,
                question: 'ما ناتج حقيقة الضرب البسيطة 4 × 4؟',
                expectedAnswer: '16',
                acceptVariants: ['16', '١٦'],
                smallerVersion: 'احسبها بالجمع: 4 + 4 يساوي 8، كم يساوي 8 + 8؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p3-h3',
                order: 3,
                question: 'الآن أرجع الصفر على يمين ناتج الضرب البسيط، ما الناتج النهائي للمسألة؟',
                expectedAnswer: '160',
                acceptVariants: ['160', '١٦٠'],
                smallerVersion: 'ضع الصفر الواحد يمين الرقمين اللذين حصلت عليهما، كم يكون الناتج؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p4',
            statement: 'اشترت سلمى 6 علب أقلام، في كل علبة 50 قلماً. كم قلماً مع سلمى؟',
            params: [6, 50],
            difficulty: 'medium',
            hints: [
              {
                id: 'mm10-p4-h1',
                order: 1,
                question: 'سنضرب 6 × 50. كم صفراً يوجد في العدد 50؟',
                expectedAnswer: '1',
                acceptVariants: ['1', '١', 'واحد', 'صفر واحد', 'صفر'],
                smallerVersion: 'انظر إلى العدد 50 من اليمين، كم صفراً نخبّيه قبل الضرب؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p4-h2',
                order: 2,
                question: 'بعد إخفاء الصفر، ما ناتج الضرب البسيط 6 × 5؟',
                expectedAnswer: '30',
                acceptVariants: ['30', '٣٠'],
                smallerVersion: 'عدّ بالخمسات ست مرات: 5، 10، 15، 20، 25، ما العدد التالي؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p4-h3',
                order: 3,
                question: 'انتبه يا بطل! ناتج الضرب البسيط فيه صفر أصلاً، فكم يصبح الناتج النهائي بعد إضافة الصفر الذي خبّيناه؟',
                expectedAnswer: '300',
                acceptVariants: ['300', '٣٠٠'],
                smallerVersion: 'خذ العدد الذي نتج من الضرب البسيط وضع صفراً إضافياً جديداً عن يمينه، كم قلماً مع سلمى؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p5',
            statement: 'في رحلة مدرسية إلى الأهرامات، يوجد 7 حافلات وفي كل حافلة 40 تلميذاً. ما إجمالي عدد التلاميذ؟',
            params: [7, 40],
            difficulty: 'medium',
            hints: [
              {
                id: 'mm10-p5-h1',
                order: 1,
                question: 'لإيجاد عدد التلاميذ نضرب 7 × 40. كم صفراً في العدد 40؟',
                expectedAnswer: '1',
                acceptVariants: ['1', '١', 'واحد', 'صفر واحد', 'صفر'],
                smallerVersion: 'كم صفراً يظهر في يمين العدد 40 قبل أن نبدأ الضرب؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p5-h2',
                order: 2,
                question: 'ما ناتج الضرب البسيط 7 × 4؟',
                expectedAnswer: '28',
                acceptVariants: ['28', '٢٨'],
                smallerVersion: 'نحن نعرف أن 7 × 2 = 14، فكم يساوي ضعف الـ 14 (أي 14 + 14)؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p5-h3',
                order: 3,
                question: 'بعد إضافة الصفر الذي خبّيناه على يمين ناتج الخطوة السابقة، كم تلميذاً في الرحلة؟',
                expectedAnswer: '280',
                acceptVariants: ['280', '٢٨٠'],
                smallerVersion: 'اكتب ناتج الضرب البسيط ثم ضع بجانبه من اليمين صفراً واحداً، ما العدد النهائي؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p6',
            statement: 'احسب ناتج: 8 × 200',
            params: [8, 200],
            difficulty: 'medium',
            hints: [
              {
                id: 'mm10-p6-h1',
                order: 1,
                question: 'كم صفراً يوجد على يمين العدد 200؟',
                expectedAnswer: '2',
                acceptVariants: ['2', '٢', 'اثنان', 'صفرين', 'صفران'],
                smallerVersion: 'عدّ الأصفار في خانتي الآحاد والعشرات في العدد 200، كم صفراً تعدّ؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p6-h2',
                order: 2,
                question: 'إذا خبّينا الصفرين، ما ناتج الضرب البسيط 8 × 2؟',
                expectedAnswer: '16',
                acceptVariants: ['16', '١٦'],
                smallerVersion: 'كم يساوي ضعف العدد ثمانية: 8 + 8؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p6-h3',
                order: 3,
                question: 'الآن ضع الصفرين على يمين ناتج الضرب البسيط، ما الناتج النهائي؟',
                expectedAnswer: '1600',
                acceptVariants: ['1600', '١٦٠٠', '1,600', '١٬٦٠٠'],
                smallerVersion: 'اكتب ناتج الخطوة السابقة ثم أضف صفرين عن يمينه، ماذا تقرأ العدد الجديد؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p7',
            statement: 'جمع عم حسن 9 صناديق من مانجو الإسماعيلية، في كل صندوق 300 ثمرة مانجو. كم ثمرة مانجو جمعها؟',
            params: [9, 300],
            difficulty: 'hard',
            hints: [
              {
                id: 'mm10-p7-h1',
                order: 1,
                question: 'لحل المسألة نضرب 9 × 300. كم صفراً يوجد في العدد 300؟',
                expectedAnswer: '2',
                acceptVariants: ['2', '٢', 'اثنان', 'صفرين', 'صفران'],
                smallerVersion: 'انظر لخانتي الآحاد والعشرات في العدد 300، كم صفراً يوجد معاً؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p7-h2',
                order: 2,
                question: 'ما ناتج الضرب البسيط 9 × 3؟',
                expectedAnswer: '27',
                acceptVariants: ['27', '٢٧'],
                smallerVersion: 'نعرف أن 10 × 3 = 30، فإذا نقصنا منها 3 واحدة (30 − 3)، كم يكون الناتج؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p7-h3',
                order: 3,
                question: 'بعد إعادة الصفرين إلى يمين ناتج الخطوة السابقة، كم ثمرة مانجو جمعها عم حسن؟',
                expectedAnswer: '2700',
                acceptVariants: ['2700', '٢٧٠٠', '2,700', '٢٬٧٠٠'],
                smallerVersion: 'ضع صفرين على يمين العدد الذي وجدته في الخطوة السابقة، ما الناتج النهائي؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p8',
            statement: 'يوفّر يوسف 700 جنيه في الشهر لشراء دراجة. كم جنيهاً يوفّر في 4 شهور؟',
            params: [4, 700],
            difficulty: 'hard',
            hints: [
              {
                id: 'mm10-p8-h1',
                order: 1,
                question: 'سنحسب 4 × 700. كم صفراً نخبّيه من العدد 700؟',
                expectedAnswer: '2',
                acceptVariants: ['2', '٢', 'اثنان', 'صفرين', 'صفران'],
                smallerVersion: 'عدّ الأصفار الموجودة عن يمين الرقم سبعة في العدد 700، كم عددها؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p8-h2',
                order: 2,
                question: 'ما ناتج الضرب البسيط 4 × 7؟',
                expectedAnswer: '28',
                acceptVariants: ['28', '٢٨'],
                smallerVersion: 'ضعف السبعة هو 14، فكم يساوي ضعف الأربعة عشر (14 + 14)؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p8-h3',
                order: 3,
                question: 'بعد إضافة الصفرين على يمين ناتج الضرب البسيط، كم جنيهاً يوفّر يوسف؟',
                expectedAnswer: '2800',
                acceptVariants: ['2800', '٢٨٠٠', '2,800', '٢٬٨٠٠'],
                smallerVersion: 'اكتب ناتج الخطوة السابقة وبعده صفران على اليمين، كم يصبح المبلغ الكلي؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p9',
            statement: 'في مكتبة المدرسة 12 رفاً، على كل رف 30 كتاباً. كم كتاباً في المكتبة؟',
            params: [12, 30],
            difficulty: 'hard',
            hints: [
              {
                id: 'mm10-p9-h1',
                order: 1,
                question: 'نريد حساب 12 × 30. كم صفراً يوجد في العدد 30؟',
                expectedAnswer: '1',
                acceptVariants: ['1', '١', 'واحد', 'صفر واحد', 'صفر'],
                smallerVersion: 'بُص على آخر رقم من جهة اليمين في العدد 30، كم صفراً تراه؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p9-h2',
                order: 2,
                question: 'لنسهّل ضرب 12 × 3، قسّم الـ 12 إلى عشرة واثنين: كم يساوي 10 × 3؟',
                expectedAnswer: '30',
                acceptVariants: ['30', '٣٠'],
                smallerVersion: 'ما ناتج ضرب ثلاثة في عشرة (10 + 10 + 10)؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p9-h3',
                order: 3,
                question: 'بقي أن نضرب 2 × 3 = 6 ثم نجمعها على ناتج الخطوة السابقة، فكم يساوي 12 × 3؟',
                expectedAnswer: '36',
                acceptVariants: ['36', '٣٦'],
                smallerVersion: 'اجمع العدد ستة مع ناتج الضرب في عشرة الذي وجدته للتو، كم يصبح المجموع؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p9-h4',
                order: 4,
                question: 'الآن أضف الصفر الذي خبّيناه على يمين ناتج 12 × 3، كم كتاباً في المكتبة؟',
                expectedAnswer: '360',
                acceptVariants: ['360', '٣٦٠'],
                smallerVersion: 'ضع صفراً واحداً عن يمين العدد الذي حصلت عليه في الخطوة السابقة، ما الناتج النهائي؟',
                inputType: 'number'
              }
            ]
          },
          {
            id: 'mm10-p10',
            statement: 'اشترت مكتبة 6 أجهزة حاسوب، ثمن الجهاز الواحد 4000 ريال. ما إجمالي الثمن؟',
            params: [6, 4000],
            difficulty: 'hard',
            hints: [
              {
                id: 'mm10-p10-h1',
                order: 1,
                question: 'لإيجاد الثمن نضرب 6 × 4000. كم صفراً يوجد على يمين العدد 4000؟',
                expectedAnswer: '3',
                acceptVariants: ['3', '٣', 'ثلاثة', 'ثلاثه', 'ثلاثة أصفار', 'ثلاث أصفار'],
                smallerVersion: 'عدّ الأصفار في الآحاد والعشرات والمئات للعدد 4000، كم صفراً تعدّ؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p10-h2',
                order: 2,
                question: 'بعد إخفاء الأصفار، ما ناتج الحقيقة الأساسية 6 × 4؟',
                expectedAnswer: '24',
                acceptVariants: ['24', '٢٤'],
                smallerVersion: 'احسب 6 + 6 = 12، ثم كم يساوي ضعف الاثني عشر (12 + 12)؟',
                inputType: 'number'
              },
              {
                id: 'mm10-p10-h3',
                order: 3,
                question: 'أعد الأصفار التي خبّيتها إلى يمين ناتج الحقيقة الأساسية، ما الثمن الإجمالي؟',
                expectedAnswer: '24000',
                acceptVariants: ['24000', '٢٤٠٠٠', '24,000', '٢٤٬٠٠٠'],
                smallerVersion: 'اكتب ناتج الخطوة السابقة وبعده ثلاثة أصفار على اليمين، ما العدد النهائي؟',
                inputType: 'number'
              }
            ]
          }
        ],

        independentQuestions: [
          {
            id: 'mm10-ind1',
            statement: 'احسب ذهنياً: 4 × 50',
            expectedAnswer: '200',
            acceptVariants: ['200', '٢٠٠'],
            inputType: 'number'
          },
          {
            id: 'mm10-ind2',
            statement: 'احسب ذهنياً: 7 × 300',
            expectedAnswer: '2100',
            acceptVariants: ['2100', '٢١٠٠', '2,100'],
            inputType: 'number'
          },
          {
            id: 'mm10-ind3',
            statement: 'احسب ذهنياً: 5 × 2000',
            expectedAnswer: '10000',
            acceptVariants: ['10000', '١٠٠٠٠', '10,000'],
            inputType: 'number'
          },
          {
            id: 'mm10-ind4',
            statement: 'في 8 صناديق، بكل صندوق 40 كتاباً. كم كتاباً يوجد إجمالاً؟',
            expectedAnswer: '320',
            acceptVariants: ['320', '٣٢٠'],
            inputType: 'number'
          },
          {
            id: 'mm10-ind5',
            statement: 'احسب ذهنياً: 9 × 600',
            expectedAnswer: '5400',
            acceptVariants: ['5400', '٥٤٠٠', '5,400'],
            inputType: 'number'
          }
        ],

        practice: [
          {
            id: 'mm10-q1',
            question: 'ما ناتج: 3 × 40؟',
            options: ['120', '12', '140', '70'],
            correctIndex: 0,
            hint: 'لو خبّيت الصفر، كم يساوي 3 × 4 ثم تضيف صفراً واحداً؟'
          },
          {
            id: 'mm10-q2',
            question: 'ما ناتج: 5 × 60؟',
            options: ['30', '300', '350', '560'],
            correctIndex: 1,
            hint: 'احسب 5 × 6 أولاً، وانتبه أن تضع الصفر الذي خبّيته على اليمين بعدها؟'
          },
          {
            id: 'mm10-q3',
            question: 'ما ناتج: 7 × 200؟',
            options: ['140', '900', '1,400', '14,000'],
            correctIndex: 2,
            hint: 'كم صفراً يوجد في 200، وما ناتج 7 × 2؟'
          },
          {
            id: 'mm10-q4',
            question: 'اشترى عمر 4 كراسات، سعر الكراسة الواحدة 30 جنيهاً. كم يدفع عمر؟',
            options: ['70 جنيهاً', '12 جنيهاً', '120 جنيهاً', '140 جنيهاً'],
            correctIndex: 2,
            hint: 'اضرب عدد الكراسات في سعر الكراسة الواحدة بعد إخفاء الصفر مؤقتاً؟'
          },
          {
            id: 'mm10-q5',
            question: 'ما ناتج: 9 × 50؟',
            options: ['400', '450', '540', '4,500'],
            correctIndex: 1,
            hint: 'ما ناتج 9 × 5 قبل أن ترجّع الصفر الواحد؟'
          },
          {
            id: 'mm10-q6',
            question: 'ما ناتج: 6 × 800؟',
            options: ['480', '1,400', '4,080', '4,800'],
            correctIndex: 3,
            hint: 'كم صفراً نضيفه على يمين ناتج 6 × 8؟'
          }
        ]
      },

      /* =====================================================================
       * الدرس الثاني المفعّل: 1-3 مقارنة الأعداد الكلية
       * ===================================================================== */
      {
        id: 'compare-numbers',
        code: '1-3',
        title: 'مقارنة الأعداد الكلية',
        unit: 'الوحدة 1: تعميم فهم القيمة المنزلية',
        unitId: 'unit-1',
        term: 1,
        explanation:
          'عشان نقارن بين أي عددين بسهولة، لازم نمشي بالترتيب: أولاً نعدّ عدد الأرقام في كل عدد (اللي أرقامه أكتر هو الأكبر دائماً). ولو كان عدد الأرقام متساوي، نبدأ نقارن الرقم بالرقم من ناحية اليسار لحد ما نلاقي أول خانة مختلفة!',
        explanationSteps: [
          'عدّ عدد الأرقام (الخانات) في العدد الأول وفي العدد الثاني.',
          'إذا اختلف عدد الأرقام، فالعدد الذي يحتوي على أرقام أكثر هو الأكبر فوراً.',
          'إذا تساوى عدد الأرقام، قارن الأرقام من اليسار (أكبر خانة) نحو اليمين حتى تجد أول رقمين مختلفين فتحدد الأكبر.',
          'اختر العلامة المناسبة التي تقارن العدد الأول بالعدد الثاني: أكبر من أو أصغر من أو يساوي.'
        ],
        example: {
          statement: 'مثال محلول: قارن بين العدد الأول 45,320 والعدد الثاني 45,810',
          walkthrough: [
            'الخطوة الأولى: نعدّ الأرقام — العدد الأول 5 أرقام والعدد الثاني 5 أرقام (متساويان في عدد الأرقام).',
            'الخطوة الثانية: نقارن من اليسار — عشرات الألوف (4 = 4)، الآلاف (5 = 5).',
            'الخطوة الثالثة: نصل لخانة المئات — في العدد الأول 3 وفي العدد الثاني 8، والعدد 3 أصغر من 8.',
            'النتيجة: العدد الأول أصغر من العدد الثاني، فنكتب: 45,320 < 45,810.'
          ]
        },
        customTemplate: {
          type: 'compare-numbers',
          label: 'اكتب مسألة من عندك',
          description:
            'اكتب أي عددين وسأرشدك خطوة بخطوة للمقارنة بينهما من غير ما أقول لك الإجابة!',
          fields: [
            { name: 'a', label: 'العدد الأول', placeholder: 'مثال: 45320', min: 1, max: 999999999 },
            { name: 'b', label: 'العدد الثاني', placeholder: 'مثال: 45810', min: 1, max: 999999999 }
          ]
        },

        problems: [
          {
            id: 'cmp-p1',
            statement: 'قارن بين العدد الأول 845 والعدد الثاني 1230',
            params: [845, 1230],
            difficulty: 'easy',
            hints: [
              {
                id: 'cmp-p1-h1',
                order: 1,
                question: 'نبدأ بالعدّ! كم رقماً (خانة) يوجد في العدد الأول 845؟',
                expectedAnswer: '3',
                acceptVariants: ['3', '٣', 'ثلاثة', 'ثلاثه', 'ثلاث'],
                smallerVersion: 'عدّ الخانات في 845 واحدة بواحدة: آحاد، عشرات، مئات. كم خانة وجدت؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p1-h2',
                order: 2,
                question: 'وكم رقماً (خانة) يوجد في العدد الثاني 1230؟',
                expectedAnswer: '4',
                acceptVariants: ['4', '٤', 'أربعة', 'اربعة', 'أربع', 'اربع'],
                smallerVersion: 'عدّ الخانات في 1230: آحاد، عشرات، مئات، وألوف. كم خانة وجدت؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p1-h3',
                order: 3,
                question: 'ما العلامة المناسبة لمقارنة العدد الأول (845) بالعدد الثاني (1230)؟ هل العدد الأول أكبر من الثاني أم أصغر منه أم يساويه؟',
                expectedAnswer: '<',
                acceptVariants: ['<', 'أصغر', 'اصغر', 'أصغر من', 'اصغر من', 'أقل', 'اقل', 'أقل من', 'اقل من'],
                smallerVersion: 'العدد الذي فيه خانات أقل هو الأصغر دائماً. فبمقارنة العدد الأول بالثاني، هل نختار أكبر من أم أصغر من أم يساوي؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p2',
            statement: 'قارن بين العدد الأول 5420 والعدد الثاني 980',
            params: [5420, 980],
            difficulty: 'easy',
            hints: [
              {
                id: 'cmp-p2-h1',
                order: 1,
                question: 'كم رقماً (خانة) يوجد في العدد الأول 5420؟',
                expectedAnswer: '4',
                acceptVariants: ['4', '٤', 'أربعة', 'اربعة', 'أربع', 'اربع'],
                smallerVersion: 'انظر إلى خانات العدد 5420: آحاد، عشرات، مئات، ألوف. كم خانة؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p2-h2',
                order: 2,
                question: 'وكم رقماً (خانة) يوجد في العدد الثاني 980؟',
                expectedAnswer: '3',
                acceptVariants: ['3', '٣', 'ثلاثة', 'ثلاثه', 'ثلاث'],
                smallerVersion: 'هل يصل العدد 980 إلى خانة الألوف أم يتوقف عند المئات؟ كم خانة به؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p2-h3',
                order: 3,
                question: 'ما العلامة المناسبة لمقارنة العدد الأول (5420) بالعدد الثاني (980)؟ هل الأول أكبر من الثاني أم أصغر منه أم يساويه؟',
                expectedAnswer: '>',
                acceptVariants: ['>', 'أكبر', 'اكبر', 'أكبر من', 'اكبر من'],
                smallerVersion: 'العدد الذي فيه خانات أكثر يكون هو الأكبر. بمقارنة الأول بالثاني، هل نختار أكبر من أم أصغر من أم يساوي؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p3',
            statement: 'قارن بين العدد الأول 6340 والعدد الثاني 6720',
            params: [6340, 6720],
            difficulty: 'easy',
            hints: [
              {
                id: 'cmp-p3-h1',
                order: 1,
                question: 'العددان لهما نفس عدد الأرقام. كم رقماً في كل عدد؟',
                expectedAnswer: '4',
                acceptVariants: ['4', '٤', 'أربعة', 'اربعة', 'أربع', 'اربع'],
                smallerVersion: 'عدّ خانات 6340 من اليمين إلى اليسار: آحاد، عشرات، مئات، ألوف. كم خانة؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p3-h2',
                order: 2,
                question: 'خانة الألوف متساوية (6 في العددين)، فننتقل لخانة المئات. ما الرقم الموجود في خانة المئات بالعدد الأول 6340؟',
                expectedAnswer: '3',
                acceptVariants: ['3', '٣', 'ثلاثة', 'ثلاثه'],
                smallerVersion: 'انظر للخانة الثانية من جهة اليسار في العدد 6340، ما الرقم المكتوب فيها؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p3-h3',
                order: 3,
                question: 'في خانة المئات، الرقم في العدد الأول أصغر أم أكبر من 7 في العدد الثاني؟ إذن ما العلامة المناسبة لمقارنة 6340 بالعدد 6720؟',
                expectedAnswer: '<',
                acceptVariants: ['<', 'أصغر', 'اصغر', 'أصغر من', 'اصغر من', 'أقل', 'اقل', 'أقل من', 'اقل من'],
                smallerVersion: 'قارن مئات العدد الأول بمئات العدد الثاني، هل الأول أكبر من الثاني أم أصغر منه أم يساويه؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p4',
            statement: 'بلغ عدد زوار معرض الكتاب يوم الجمعة 45810 زائراً (العدد الأول)، ويوم السبت 45390 زائراً (العدد الثاني). قارن بين العدد الأول والعدد الثاني',
            params: [45810, 45390],
            difficulty: 'medium',
            hints: [
              {
                id: 'cmp-p4-h1',
                order: 1,
                question: 'كم رقماً (خانة) يوجد في كل من العددين 45810 و 45390؟',
                expectedAnswer: '5',
                acceptVariants: ['5', '٥', 'خمسة', 'خمسه', 'خمس'],
                smallerVersion: 'عدّ الخانات في 45810: آحاد، عشرات، مئات، ألوف، عشرات الألوف. كم عددها؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p4-h2',
                order: 2,
                question: 'بالمقارنة من اليسار، عشرات الألوف متساوية والألوف متساوية. ما الرقم في خانة المئات بالعدد الأول 45810؟',
                expectedAnswer: '8',
                acceptVariants: ['8', '٨', 'ثمانية', 'ثمانيه'],
                smallerVersion: 'انظر للخانة الثالثة من اليسار (بعد الـ 4 و الـ 5) في العدد 45810، ما هو هذا الرقم؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p4-h3',
                order: 3,
                question: 'الآن قارن مئات العدد الأول بمئات العدد الثاني (3). ما العلامة المناسبة لمقارنة زوار الجمعة (العدد الأول) بزوار السبت (العدد الثاني)؟',
                expectedAnswer: '>',
                acceptVariants: ['>', 'أكبر', 'اكبر', 'أكبر من', 'اكبر من'],
                smallerVersion: 'هل مئات يوم الجمعة أكثر من مئات يوم السبت أم أقل أم متساوية؟ اختر: أكبر من، أو أصغر من، أو يساوي؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p5',
            statement: 'قارن بين العدد الأول 70500 والعدد الثاني 70500',
            params: [70500, 70500],
            difficulty: 'medium',
            hints: [
              {
                id: 'cmp-p5-h1',
                order: 1,
                question: 'كم رقماً (خانة) يوجد في كل من العددين؟',
                expectedAnswer: '5',
                acceptVariants: ['5', '٥', 'خمسة', 'خمسه', 'خمس'],
                smallerVersion: 'عدّ خانات 70500 من اليمين إلى اليسار، كم خانة توجد؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p5-h2',
                order: 2,
                question: 'ما الرقم الموجود في أكبر خانة من اليسار (عشرات الألوف) في العددين؟',
                expectedAnswer: '7',
                acceptVariants: ['7', '٧', 'سبعة', 'سبعه'],
                smallerVersion: 'انظر إلى أول رقم من جهة اليسار في العدد 70500، ما هو؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p5-h3',
                order: 3,
                question: 'عندما نقارن كل الخانات من اليسار لليمين نجدها متطابقة. ما العلامة المناسبة لمقارنة العدد الأول بالعدد الثاني؟',
                expectedAnswer: '=',
                acceptVariants: ['=', 'يساوي', 'تساوي', 'متساوي', 'متساويان', 'قد بعض'],
                smallerVersion: 'هل العدد الأول أكبر من الثاني، أم أصغر منه، أم أن العددين متساويان تماماً؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p6',
            statement: 'بلغت تبرعات مدرسة في القاهرة 129400 جنيه (العدد الأول)، وتبرعات مدرسة أخرى 124900 جنيه (العدد الثاني). قارن بين العدد الأول والعدد الثاني',
            params: [129400, 124900],
            difficulty: 'medium',
            hints: [
              {
                id: 'cmp-p6-h1',
                order: 1,
                question: 'كم رقماً يوجد في كل من العددين 129400 و 124900؟',
                expectedAnswer: '6',
                acceptVariants: ['6', '٦', 'ستة', 'سته', 'ست'],
                smallerVersion: 'العددان فيهما ثلاث خانات للوحدات وثلاث خانات للألوف، كم يكون مجموع الخانات في كل عدد؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p6-h2',
                order: 2,
                question: 'خانتا مئات الألوف (1) وعشرات الألوف (2) متساويتان. ما الرقم في خانة الألوف للعدد الأول 129400؟',
                expectedAnswer: '9',
                acceptVariants: ['9', '٩', 'تسعة', 'تسعه'],
                smallerVersion: 'انظر للخانة الثالثة من جهة اليسار في العدد 129400، ما الرقم فيها؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p6-h3',
                order: 3,
                question: 'وما الرقم في خانة الألوف للعدد الثاني 124900؟',
                expectedAnswer: '4',
                acceptVariants: ['4', '٤', 'أربعة', 'اربعة'],
                smallerVersion: 'انظر للخانة الثالثة من جهة اليسار في العدد 124900، ما الرقم فيها؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p6-h4',
                order: 4,
                question: 'قارن الرقمين في خانة الألوف. ما العلامة المناسبة لمقارنة العدد الأول بالعدد الثاني؟',
                expectedAnswer: '>',
                acceptVariants: ['>', 'أكبر', 'اكبر', 'أكبر من', 'اكبر من'],
                smallerVersion: 'هل العدد الأول أكبر من الثاني أم أصغر منه أم يساويه بناءً على خانة الألوف؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p7',
            statement: 'قارن بين العدد الأول 99999 والعدد الثاني 100000',
            params: [99999, 100000],
            difficulty: 'hard',
            hints: [
              {
                id: 'cmp-p7-h1',
                order: 1,
                question: 'لا تنخدع بكثرة التسعات! كم رقماً (خانة) يوجد في العدد الأول 99999؟',
                expectedAnswer: '5',
                acceptVariants: ['5', '٥', 'خمسة', 'خمسه', 'خمس'],
                smallerVersion: 'عدّ التسعات الموجودة في 99999 واحدة تلو الأخرى، كم تسعة تعدّ؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p7-h2',
                order: 2,
                question: 'وكم رقماً (خانة) يوجد في العدد الثاني 100000؟',
                expectedAnswer: '6',
                acceptVariants: ['6', '٦', 'ستة', 'سته', 'ست'],
                smallerVersion: 'عدّ الأصفار في 100000 ثم أضف إليها خانة الواحد، كم خانة في المجموع؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p7-h3',
                order: 3,
                question: 'ما العلامة المناسبة لمقارنة العدد الأول (99999) بالعدد الثاني (100000)؟',
                expectedAnswer: '<',
                acceptVariants: ['<', 'أصغر', 'اصغر', 'أصغر من', 'اصغر من', 'أقل', 'اقل', 'أقل من', 'اقل من'],
                smallerVersion: 'أي العددين يحتوي على خانات أقل؟ إذن هل الأول أكبر من الثاني أم أصغر منه أم يساويه؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p8',
            statement: 'في إحصاء سياحي، زار مدينة الأقصر 3405600 سائح (العدد الأول)، وزار مدينة أسوان 3450600 سائح (العدد الثاني). قارن بين العدد الأول والعدد الثاني',
            params: [3405600, 3450600],
            difficulty: 'hard',
            hints: [
              {
                id: 'cmp-p8-h1',
                order: 1,
                question: 'كم رقماً (خانة) يوجد في كل عدد من العددين؟',
                expectedAnswer: '7',
                acceptVariants: ['7', '٧', 'سبعة', 'سبعه', 'سبع'],
                smallerVersion: 'كل عدد فيه ثلاث خانات للوحدات وثلاث للألوف وخانة للملايين، كم خانة كلها معاً؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p8-h2',
                order: 2,
                question: 'خانتا الملايين (3) ومئات الألوف (4) متساويتان. ما الرقم في خانة عشرات الألوف بالعدد الأول 3405600؟',
                expectedAnswer: '0',
                acceptVariants: ['0', '٠', 'صفر'],
                smallerVersion: 'انظر للخانة الثالثة من جهة اليسار في العدد 3405600، ما الرقم الذي تراه؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p8-h3',
                order: 3,
                question: 'وما الرقم في خانة عشرات الألوف بالعدد الثاني 3450600؟',
                expectedAnswer: '5',
                acceptVariants: ['5', '٥', 'خمسة', 'خمسه'],
                smallerVersion: 'انظر للخانة الثالثة من جهة اليسار في العدد 3450600، ما الرقم المكتوب هناك؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p8-h4',
                order: 4,
                question: 'قارن الرقمين في خانة عشرات الألوف. ما العلامة المناسبة لمقارنة زوار الأقصر (العدد الأول) بزوار أسوان (العدد الثاني)؟',
                expectedAnswer: '<',
                acceptVariants: ['<', 'أصغر', 'اصغر', 'أصغر من', 'اصغر من', 'أقل', 'اقل', 'أقل من', 'اقل من'],
                smallerVersion: 'بناءً على الرقمين اللذين وجدتهما في عشرات الألوف، هل العدد الأول أكبر من الثاني أم أصغر منه أم يساويه؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p9',
            statement: 'قارن بين العدد الأول 2040300 والعدد الثاني 2040030',
            params: [2040300, 2040030],
            difficulty: 'hard',
            hints: [
              {
                id: 'cmp-p9-h1',
                order: 1,
                question: 'انتبه جيداً للأصفار! كم رقماً (خانة) يوجد في كل عدد؟',
                expectedAnswer: '7',
                acceptVariants: ['7', '٧', 'سبعة', 'سبعه', 'سبع'],
                smallerVersion: 'عدّ جميع الأرقام في 2040300 من اليمين إلى اليسار، كم خانة؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p9-h2',
                order: 2,
                question: 'من اليسار تتطابق الأربع خانات الأولى (2، 0، 4، 0)، فنصل لخانة المئات. ما الرقم في خانة المئات بالعدد الأول 2040300؟',
                expectedAnswer: '3',
                acceptVariants: ['3', '٣', 'ثلاثة', 'ثلاثه'],
                smallerVersion: 'عدّ الخانة الثالثة من جهة اليمين (آحاد، عشرات، مئات) في 2040300، ما الرقم؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p9-h3',
                order: 3,
                question: 'وما الرقم في خانة المئات بالعدد الثاني 2040030؟',
                expectedAnswer: '0',
                acceptVariants: ['0', '٠', 'صفر'],
                smallerVersion: 'انظر للخانة الثالثة من جهة اليمين في العدد 2040030، ما الرقم المكتوب فيها؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p9-h4',
                order: 4,
                question: 'الآن ما العلامة المناسبة لمقارنة العدد الأول (2040300) بالعدد الثاني (2040030)؟',
                expectedAnswer: '>',
                acceptVariants: ['>', 'أكبر', 'اكبر', 'أكبر من', 'اكبر من'],
                smallerVersion: 'العدد الذي مئاته أكبر يكون هو الأكبر. هل العدد الأول أكبر من الثاني أم أصغر منه أم يساويه؟',
                inputType: 'symbol'
              }
            ]
          },
          {
            id: 'cmp-p10',
            statement: 'قارن بين العدد الأول 580400 والعدد الثاني 584000',
            params: [580400, 584000],
            difficulty: 'hard',
            hints: [
              {
                id: 'cmp-p10-h1',
                order: 1,
                question: 'كم رقماً (خانة) يوجد في كل عدد؟',
                expectedAnswer: '6',
                acceptVariants: ['6', '٦', 'ستة', 'سته', 'ست'],
                smallerVersion: 'كل عدد فيه ثلاث خانات وحدات وثلاث خانات ألوف، كم المجموع؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p10-h2',
                order: 2,
                question: 'مئات الألوف وعشرات الألوف متساويتان. ما الرقم في منزلة الألوف بالعدد الأول 580400؟',
                expectedAnswer: '0',
                acceptVariants: ['0', '٠', 'صفر'],
                smallerVersion: 'انظر للخانة الثالثة من جهة اليسار في العدد الأول، ما الرقم المكتوب فيها؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p10-h3',
                order: 3,
                question: 'وما الرقم في منزلة الألوف بالعدد الثاني 584000؟',
                expectedAnswer: '4',
                acceptVariants: ['4', '٤', 'أربعة', 'اربعة'],
                smallerVersion: 'انظر للخانة الثالثة من جهة اليسار في العدد الثاني، ما الرقم المكتوب فيها؟',
                inputType: 'number'
              },
              {
                id: 'cmp-p10-h4',
                order: 4,
                question: 'قارن الرقمين في منزلة الألوف: هل العدد الأول أكبر من الثاني أم أصغر منه أم يساويه؟',
                expectedAnswer: '<',
                acceptVariants: ['<', 'أصغر', 'اصغر', 'أصغر من', 'اصغر من', 'أقل', 'اقل'],
                smallerVersion: 'العدد الذي آلافه أقل يكون هو الأصغر. هل العدد الأول أكبر من الثاني أم أصغر منه أم يساويه؟',
                inputType: 'symbol'
              }
            ]
          }
        ],

        independentQuestions: [
          {
            id: 'cmp-ind1',
            statement: 'قارن العدد الأول (950) بالعدد الثاني (1050). اختر العلامة المناسبة:',
            expectedAnswer: '<',
            acceptVariants: ['<', 'أصغر', 'اصغر', 'أصغر من', 'اصغر من', 'أقل', 'اقل'],
            inputType: 'symbol'
          },
          {
            id: 'cmp-ind2',
            statement: 'قارن العدد الأول (7420) بالعدد الثاني (7240). اختر العلامة المناسبة:',
            expectedAnswer: '>',
            acceptVariants: ['>', 'أكبر', 'اكبر', 'أكبر من', 'اكبر من'],
            inputType: 'symbol'
          },
          {
            id: 'cmp-ind3',
            statement: 'قارن العدد الأول (50600) بالعدد الثاني (50600). اختر العلامة المناسبة:',
            expectedAnswer: '=',
            acceptVariants: ['=', 'يساوي', 'تساوي', 'متساوي', 'متساويان'],
            inputType: 'symbol'
          },
          {
            id: 'cmp-ind4',
            statement: 'قارن العدد الأول (100000) بالعدد الثاني (99999). اختر العلامة المناسبة:',
            expectedAnswer: '>',
            acceptVariants: ['>', 'أكبر', 'اكبر', 'أكبر من', 'اكبر من'],
            inputType: 'symbol'
          },
          {
            id: 'cmp-ind5',
            statement: 'قارن العدد الأول (430500) بالعدد الثاني (435000). اختر العلامة المناسبة:',
            expectedAnswer: '<',
            acceptVariants: ['<', 'أصغر', 'اصغر', 'أصغر من', 'اصغر من', 'أقل', 'اقل'],
            inputType: 'symbol'
          }
        ],

        practice: [
          {
            id: 'cmp-q1',
            question: 'أي العلامات تناسب مقارنة العدد الأول 987 بالعدد الثاني 1020؟',
            options: ['> (أكبر من)', '< (أصغر من)', '= (يساوي)', 'لا يمكن المقارنة'],
            correctIndex: 1,
            hint: 'هل عدد الخانات في 987 أقل من عدد الخانات في 1020 أم أكثر؟'
          },
          {
            id: 'cmp-q2',
            question: 'أي العددين هو الأكبر: 54300 أم 54090؟',
            options: ['54300', '54090', 'متساويان', 'لا يمكن المقارنة'],
            correctIndex: 0,
            hint: 'بعد تساوي خانتي الألوف وعشرات الألوف، أي العددين فيه رقم أكبر في خانة المئات؟'
          },
          {
            id: 'cmp-q3',
            question: 'أي العلامات تناسب مقارنة العدد الأول 30400 بالعدد الثاني 30400؟',
            options: ['> (أكبر من)', '< (أصغر من)', '= (يساوي)', 'لا يمكن المقارنة'],
            correctIndex: 2,
            hint: 'هل توجد أي خانة مختلفة بين العددين من اليسار لليمين؟'
          },
          {
            id: 'cmp-q4',
            question: 'أنتج مصنع مصري 215000 علبة عصير في يناير، و251000 علبة في فبراير. أي شهر أنتج فيه أكثر؟',
            options: ['يناير', 'فبراير', 'نفس العدد في الشهرين', 'لا يمكن المعرفة'],
            correctIndex: 1,
            hint: 'قارن خانة عشرات الألوف في العددين: أي شهر فيه الرقم الأكبر؟'
          },
          {
            id: 'cmp-q5',
            question: 'عند المقارنة بين 9999 و 10000، أي خطوة نقوم بها أولاً؟',
            options: ['ننظر لخانة الآحاد', 'نجمع العددين', 'نعدّ عدد الأرقام في كل عدد', 'نطرح العددين'],
            correctIndex: 2,
            hint: 'ما أول قاعدة نتبعها قبل النظر إلى أي رقم من اليسار؟'
          },
          {
            id: 'cmp-q6',
            question: 'أي العددين هو الأصغر: 608120 أم 608020؟',
            options: ['608120', '608020', 'متساويان', '680020'],
            correctIndex: 1,
            hint: 'الخانات الثلاث الأولى من اليسار متشابهة، فما الفرق في خانة المئات؟'
          }
        ]
      }
    ]
  };

  if (typeof root !== 'undefined') {
    root.GRADE4_DATA = GRADE4_DATA;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = GRADE4_DATA;
  }
})(typeof window !== 'undefined' ? window : globalThis);
