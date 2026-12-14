import { ClinicalCase, QuadrantId, VascularSiteId } from '../types/clinical';

export interface ArabicCaseOverlay {
  title: string;
  patientName: string;
  chiefComplaint: string;
  clinicalHistory: string;
  inspectionFindings: {
    contour: string;
    symmetry: string;
    skinAndScars: string;
    umbilicus: string;
    pulsationsAndPeristalsis: string;
    clinicalNote: string;
  };
  quadrants: Record<
    QuadrantId,
    {
      bowelSummary: string;
      percussionSummary: string;
      palpationSummary: string;
      patientVoiceLine: string | null;
    }
  >;
  vascularSounds: Record<VascularSiteId, string>;
  specialTests: {
    liverSpanFinding: string;
    shiftingDullnessFinding: string;
    fluidWaveFinding: string;
    cvaFinding: string;
    murphyFinding: string;
    mcBurneyFinding: string;
    reboundFinding: string;
  };
  safetyReason?: string;
  clinicalSummary: string;
  keyFindingsList: string[];
  jarvisBatesPearls: string[];
}

export const ARABIC_CASES: Record<string, ArabicCaseOverlay> = {
  normal: {
    title: 'فحص بطن طبيعي',
    patientName: 'مايا لين',
    chiefComplaint: 'فحص وقائي سنوي دوري؛ لا توجد شكاوى بطنية.',
    clinicalHistory: 'بالغة بصحة جيدة، حركة أمعاء منتظمة، لا غثيان أو قيء أو ألم بطني. أفرغت المثانة قبل 45 دقيقة.',
    inspectionFindings: {
      contour: 'بطن مسطح وأملس من الحافة الضلعية حتى الارتفاق العاني.',
      symmetry: 'متناظر ثنائياً؛ لا توجد بروزات موضعية أو عدم تناظر.',
      skinAndScars: 'لون جلد متجانس وسليم، لا توجد آفات أو تشققات أو أوردة متوسعة.',
      umbilicus: 'في الخط الناصف ومقلوبة للداخل دون احمرار أو إفرازات أو فتق.',
      pulsationsAndPeristalsis: 'لا توجد نبضات غير طبيعية أو تمعجات معوية مرئية.',
      clinicalNote: 'نتائج نظرية طبيعية تتوافق مع بطن سليم غير منتفخ.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء نشطة طبيعياً (14/دقيقة)، قرقرة ناعمة عالية النبرة.',
        percussionSummary: 'طبلة (Tympany) سائدة مع أصمية متوقعة عند الحد العلوي للكبد.',
        palpationSummary: 'بطن لين غير مؤلم، لا دفاع عضلي أو كتل؛ حافة الكبد ملساء إن جُست.',
        patientVoiceLine: null,
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية النشاط (12/دقيقة).',
        percussionSummary: 'طبلة فوق الفقاعة المعدية والزاوية الطحالية.',
        palpationSummary: 'لين وغير مؤلم؛ الطحال غير مجسوس.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية النشاط (16/دقيقة)، قرقرة واضحة في اللفائفي الأعوري.',
        percussionSummary: 'طبلة في كامل الربع السفلي الأيمن.',
        palpationSummary: 'لين، غير مؤلم، لا ارتداد أو كتل.',
        patientVoiceLine: null,
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية النشاط (11/دقيقة).',
        percussionSummary: 'طبلة مع أصمية خفيفة متوقعة فوق القولون السيني.',
        palpationSummary: 'لين وغير مؤلم؛ قد يُحس القولون السيني الأنبوبي دون إيلام.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط أبهري؛ تدفق دم صفائحي منتظم.',
      R_RENAL: 'لا يوجد لغط في الشريان الكلوي الأيمن.',
      L_RENAL: 'لا يوجد لغط في الشريان الكلوي الأيسر.',
      R_ILIAC_VASC: 'لا يوجد لغط في الشريان الحرقفي الأيمن.',
      L_ILIAC_VASC: 'لا يوجد لغط في الشريان الحرقفي الأيسر.',
      R_FEMORAL: 'لا يوجد لغط في الشريان الفخذي الأيمن.',
      L_FEMORAL: 'لا يوجد لغط في الشريان الفخذي الأيسر.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبدي طبيعي يبلغ 8.5 سم عند الخط الناصف للترقوة اليمنى (الطبيعي 6–12 سم).',
      shiftingDullnessFinding: 'سالب للأصمية المتنقلة؛ تبقى الطبلة ثابتة عند تغيير الوضعية.',
      fluidWaveFinding: 'اختبار موجة السوائل سالب؛ لا توجد موجة منتقلة عبر البطن.',
      cvaFinding: 'لا يوجد إيلام عند قرع الزاوية الضلعية الفقارية ثنائياً.',
      murphyFinding: 'علامة مورفي سلبية؛ شهيق عميق سلس دون توقف أو ألم.',
      mcBurneyFinding: 'لا يوجد إيلام في نقطة ماكبيرني.',
      reboundFinding: 'الإيلام الارتدادي سالب؛ لا ألم عند الرفع السريع.',
    },
    clinicalSummary: 'تؤكد مراحل الفحص الأربع بطناً طبيعياً سليماً مع حركة أمعاء نشطة، طبلة طبيعية، وامتداد كبد 8.5 سم دون كتل أو إيلام.',
    keyFindingsList: [
      'بطن مسطح ومتناظر مع سرة في الخط الناصف مقلوبة للداخل',
      'أصوات أمعاء طبيعية في الأرباع الأربعة دون لغط وعائي',
      'طبلة سائدة على القرع مع امتداد كبد 8.5 سم',
      'بطن لين غير مؤلم دون دفاع عضلي أو كتل',
    ],
    jarvisBatesPearls: [
      'التزم دائماً بتسلسل: الفحص بالنظر ← التسمّع ← القرع ← الجس حتى لا يغير القرع أو الجس حركة الأمعاء.',
      'اطلب من المريض إفراغ المثانة قبل الفحص وثني الركبتين قليلاً لإرخاء عضلات البطن.',
    ],
  },
  appendicitis: {
    title: 'التهاب الزائدة الدودية الحاد',
    patientName: 'إيثان بروكس',
    chiefComplaint: 'ألم بدأ حول السرة منذ 18 ساعة ثم انتقل إلى الربع السفلي الأيمن مع فقدان شهية وحمى خفيفة.',
    clinicalHistory: 'بدأ الألم كمغص مركزي مبهم مساء أمس وأصبح حاداً وموضعياً في الربع السفلي الأيمن مع غثيان وقيء لمرة واحدة. يفضل الاستلقاء ساكناً مع ثني الركبة اليمنى.',
    inspectionFindings: {
      contour: 'بطن مسطح؛ يحمي المريض بطنه ويقلل من حركة الحجاب الحاجز التنفسية.',
      symmetry: 'متناظر بصرياً مع تثبيت واضح للجانب السفلي الأيمن.',
      skinAndScars: 'لا توجد ندبات جراحية أو طفح أو تشققات.',
      umbilicus: 'في الخط الناصف ومقلوبة للداخل.',
      pulsationsAndPeristalsis: 'لا توجد نبضات أو تمعجات غير طبيعية.',
      clinicalNote: 'يستلقي المريض بثبات مع ثني الركبتين لتخفيف شد العضلة القطنية.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء منخفضة النشاط (4/دقيقة) بسبب التهيج الصفاقي الموضعي.',
        percussionSummary: 'طبلة طبيعية في الربع العلوي الأيمن.',
        palpationSummary: 'لين وغير مؤلم في الربع العلوي الأيمن.',
        patientVoiceLine: null,
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء منخفضة النشاط (4/دقيقة).',
        percussionSummary: 'طبلة في الربع العلوي الأيسر.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'انخفاض ملحوظ في أصوات الأمعاء (2/دقيقة) في الربع السفلي الأيمن.',
        percussionSummary: 'إيلام وأصمية موضعية عند القرع في الربع السفلي الأيمن.',
        palpationSummary: 'إيلام حاد في الربع السفلي الأيمن، دفاع عضلي لاإرادي وصلابة فوق نقطة ماكبيرني.',
        patientVoiceLine: 'آي! هذا يؤلمني جداً هنا في أسفل الجهة اليمنى!',
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء منخفضة النشاط (4/دقيقة).',
        percussionSummary: 'طبلة في الربع السفلي الأيسر.',
        palpationSummary: 'الضغط العميق في اليسار يثير ألماً محالاً في الربع السفلي الأيمن (علامة روفسينغ الإيجابية).',
        patientVoiceLine: 'انتظر—عندما تضغط على الجهة اليسرى أشعر بوخزة حادة في الجهة اليمنى!',
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط أبهري.',
      R_RENAL: 'لا يوجد لغط كلوي.',
      L_RENAL: 'لا يوجد لغط كلوي.',
      R_ILIAC_VASC: 'لا يوجد لغط حرقفي.',
      L_ILIAC_VASC: 'لا يوجد لغط حرقفي.',
      R_FEMORAL: 'لا يوجد لغط فخذي.',
      L_FEMORAL: 'لا يوجد لغط فخذي.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبد طبيعي (9.0 سم).',
      shiftingDullnessFinding: 'سالب للأصمية المتنقلة.',
      fluidWaveFinding: 'موجة السوائل سالبة.',
      cvaFinding: 'لا يوجد إيلام في الزاوية الضلعية الفقارية.',
      murphyFinding: 'علامة مورفي سلبية.',
      mcBurneyFinding: 'إيجابية بقوة: إيلام حاد عند نقطة ماكبيرني مع دفاع عضلي لاإرادي.',
      reboundFinding: 'إيجابية الإيلام الارتدادي (علامة بلومبرغ) في الربع السفلي الأيمن مع تكشيرة ألم حادة.',
    },
    clinicalSummary: 'صورة سريرية كلاسيكية لالتهاب الزائدة الدودية الحاد: ألم مهاجر للربع السفلي الأيمن، حرارة خفيفة، أصوات أمعاء منخفضة، إيجابية ماكبيرني والارتداد.',
    keyFindingsList: [
      'أصوات أمعاء منخفضة النشاط في الأرباع',
      'إيلام شديد في نقطة ماكبيرني مع دفاع لاإرادي',
      'إيلام ارتدادي إيجابي (تهيج صفاقي)',
      'جس الربع السفلي الأيمن في النهاية لتجنب تعميم الدفاع العضلي',
    ],
    jarvisBatesPearls: [
      'قم دائماً بجس المنطقة المؤلمة في النهاية؛ فبدء الجس بها يسبب تشنجاً عضلياً يخفي بقية الفحص.',
      'يمكن لإيلام القرع اللطيف إظهار التهيج الصفاقي بلطف أكبر من تكرار الارتداد القاسي.',
    ],
  },
  ascites: {
    title: 'الاستسقاء البطني (Ascites)',
    patientName: 'آرثر دلغادو',
    chiefComplaint: 'تورم وشد تدريجي في البطن خلال 3 أسابيع مع زيادة 6 كغم في الوزن.',
    clinicalHistory: 'تاريخ مرضي لمرض كبدي مزمن، شبع مبكر وضيق نفس خفيف عند الاستلقاء مع امتلاء واضح بالخاصرتين.',
    inspectionFindings: {
      contour: 'بطن بارز بشدة مع انتفاخ الخاصرتين عند الاستلقاء.',
      symmetry: 'انتفاخ جانبي متناظر في الخاصرتين.',
      skinAndScars: 'جلد مشدود ولامع مع يرقان خفيف وتشققات فضية وتوسع أوردة حول السرة (رأس ميدوزا).',
      umbilicus: 'سرة بارزة للخارج (Everted) بسبب ارتفاع الضغط داخل البطن.',
      pulsationsAndPeristalsis: 'لا توجد تمعجات أو نبضات مرئية.',
      clinicalNote: 'الثلاثي الكلاسيكي للسائل الحر: انتفاخ الخاصرتين، جلد مشدود، وسرة بارزة للخارج.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء خافتة وبعيدة (5/دقيقة) مكتومة بسبب السوائل.',
        percussionSummary: 'أصمية في الخاصرة الجانبية مع طبلة مركزية حول السرة.',
        palpationSummary: 'بطن متوتر وممتلئ بالسائل؛ يصعب جس حافة الكبد.',
        patientVoiceLine: 'بطني مشدود وممتلئ جداً.',
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء منخفضة النشاط ومكتومة (5/دقيقة).',
        percussionSummary: 'أصمية بالخاصرة اليسرى تتحول لطبلة في الوسط.',
        palpationSummary: 'جدار بطن متوتر مع إحساس بتحرك السوائل.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء مكتومة ومنخفضة (5/دقيقة).',
        percussionSummary: 'أصمية في الخاصرة اليمنى المنخفضة.',
        palpationSummary: 'شد وانزعاج خفيف بسبب التمدد.',
        patientVoiceLine: null,
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء خافتة ومنخفضة (4/دقيقة).',
        percussionSummary: 'أصمية في الخاصرة اليسرى المعتمدة على الجاذبية.',
        palpationSummary: 'امتلاء سائل متوتر.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط أبهري.',
      R_RENAL: 'لا يوجد لغط كلوي.',
      L_RENAL: 'لا يوجد لغط كلوي.',
      R_ILIAC_VASC: 'لا يوجد لغط حرقفي.',
      L_ILIAC_VASC: 'لا يوجد لغط حرقفي.',
      R_FEMORAL: 'لا يوجد لغط فخذي.',
      L_FEMORAL: 'لا يوجد لغط فخذي.',
    },
    specialTests: {
      liverSpanFinding: 'الحد العلوي عند الفراغ الوربي الخامس؛ الحد السفلي محجوب بأصمية الاستسقاء.',
      shiftingDullnessFinding: 'إيجابي: تنتقل الأصمية إلى الجانب السفلي عند استلقاء المريض على جنبه مما يؤكد وجود سائل حر.',
      fluidWaveFinding: 'إيجابي: تُحس نبضة موجة السائل بوضوح في الخاصرة المقابلة عند النقر.',
      cvaFinding: 'لا يوجد إيلام في الزاوية الضلعية الفقارية.',
      murphyFinding: 'علامة مورفي سلبية.',
      mcBurneyFinding: 'سلبية.',
      reboundFinding: 'لا يوجد إيلام ارتدادي.',
    },
    clinicalSummary: 'استسقاء بطني مؤكد بانتفاخ الخاصرتين وبروز السرة للخارج، أصمية الخاصرتين مع طبلة مركزية، وإيجابية الأصمية المتنقلة وموجة السوائل.',
    keyFindingsList: [
      'بطن بارز مع انتفاخ الخاصرتين وسرة بارزة للخارج',
      'توسع أوردة حول السرة (رأس ميدوزا) ويرقان خفيف',
      'إيجابية الأصمية المتنقلة وموجة السوائل',
      'أصمية في الخاصرتين وطبلة مركزية',
    ],
    jarvisBatesPearls: [
      'في الاستسقاء تطفو الأمعاء المملوءة بالغاز للأعلى (طبلة مركزية) بينما يتركز السائل في الخاصرتين (أصمية).',
      'ضع يد المساعد عمودياً على خط المنتصف أثناء اختبار موجة السوائل لمنع انتقال اهتزازات الدهون تحت الجلد.',
    ],
  },
  hepatomegaly: {
    title: 'تضخم الكبد (Hepatomegaly)',
    patientName: 'غلوريا فانس',
    chiefComplaint: 'ثقل وألم مبهم خفيف في الربع العلوي الأيمن منذ شهرين.',
    clinicalHistory: 'تشعر بإرهاق ونقص شهية وانزعاج عند الانحناء للأمام دون ألم قولنجي حاد أو حمى.',
    inspectionFindings: {
      contour: 'عدم تناظر طفيف مع امتلاء تحت الحافة الضلعية اليمنى.',
      symmetry: 'عدم تناظر في أعلى البطن (امتلاء الربع العلوي الأيمن).',
      skinAndScars: 'مسحة صفراء خفيفة بالجلد؛ لا توجد ندبات.',
      umbilicus: 'في الخط الناصف ومقلوبة.',
      pulsationsAndPeristalsis: 'لا توجد نبضات أو تمعجات غير طبيعية.',
      clinicalNote: 'امتلاء تحت الأضلاع اليمنى يظهر بوضوح مع الإضاءة المماسية.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية النشاط (12/دقيقة).',
        percussionSummary: 'أصمية ممتدة لمسافة 5 سم تحت الحافة الضلعية اليمنى.',
        palpationSummary: 'حافة كبد صلبة وملساء مجسوسة على بعد 5 سم أسفل الحافة الضلعية اليمنى أثناء الشهيق.',
        patientVoiceLine: 'أشعر بضغط مبهم عندما تضغط تحت أضلاعي اليمنى.',
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (11/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم؛ الطحال غير مجسوس.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (14/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (12/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط أبهري.',
      R_RENAL: 'لا يوجد لغط كلوي.',
      L_RENAL: 'لا يوجد لغط كلوي.',
      R_ILIAC_VASC: 'لا يوجد لغط حرقفي.',
      L_ILIAC_VASC: 'لا يوجد لغط حرقفي.',
      R_FEMORAL: 'لا يوجد لغط فخذي.',
      L_FEMORAL: 'لا يوجد لغط فخذي.',
    },
    specialTests: {
      liverSpanFinding: 'غير طبيعي: يبلغ امتداد الكبد 16.5 سم عند الخط الناصف للترقوة اليمنى (الطبيعي 6–12 سم) مما يؤكد تضخم الكبد.',
      shiftingDullnessFinding: 'سالب للأصمية المتنقلة.',
      fluidWaveFinding: 'موجة السوائل سالبة.',
      cvaFinding: 'لا يوجد إيلام في الزاوية الضلعية الفقارية.',
      murphyFinding: 'علامة مورفي سلبية.',
      mcBurneyFinding: 'سلبية.',
      reboundFinding: 'سالب.',
    },
    clinicalSummary: 'تضخم كبد مؤكد بقياس امتداد الكبد العمودي (16.5 سم) وجس حافة كبد صلبة تنزل 5 سم أسفل الحافة الضلعية اليمنى.',
    keyFindingsList: [
      'امتلاء تحت الضلوع اليمنى عند الفحص بالنظر',
      'امتداد كبدي متضخم يبلغ 16.5 سم',
      'حافة كبد مجسوسة 5 سم أسفل الحافة الضلعية اليمنى',
    ],
    jarvisBatesPearls: [
      'ابدأ قرع الحد السفلي للكبد من الربع السفلي الأيمن (طبلة) متجهاً للأعلى حتى لا يفوتك الكبد المتضخم بشدة.',
      'ارفع الظهر باليد اليسرى عند الضلعين 11–12 أثناء الجس العميق باليد اليمنى عند الشهيق.',
    ],
  },
  splenomegaly: {
    title: 'تضخم الطحال (Splenomegaly)',
    patientName: 'نادية أوكافور',
    chiefComplaint: 'ثقل في الربع العلوي الأيسر وشبع مبكر بعد وجبات صغيرة منذ 10 أيام.',
    clinicalHistory: 'تعافٍ حديث من كثرة الوحيدات العدوائية. تشعر بثقل تحت الأضلاع اليسرى دون تاريخ رضوض.',
    inspectionFindings: {
      contour: 'امتلاء غير متناظر في الربع العلوي الأيسر يمتد مائلاً نحو السرة.',
      symmetry: 'بروز في الربع العلوي الأيسر.',
      skinAndScars: 'جلد سليم دون احمرار أو ندبات.',
      umbilicus: 'في الخط الناصف ومقلوبة.',
      pulsationsAndPeristalsis: 'لا توجد نبضات أو تمعجات غير طبيعية.',
      clinicalNote: 'امتلاء واضح تحت الأضلاع اليسرى عند النظر الجانبي.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (13/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم؛ الكبد طبيعي.',
        patientVoiceLine: null,
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (11/دقيقة).',
        percussionSummary: 'أصمية في حيز تراوب (Traube) تحل محل الطبلة المعدية الطبيعية.',
        palpationSummary: 'جس طرف طحال صلب مع ثلمة أنسية مميزة ينزل 4 سم تحت الحافة الضلعية اليسرى.',
        patientVoiceLine: 'تمهل من فضلك—أشعر بشد وألم تحت أضلاعي اليسرى.',
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (14/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (12/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط.',
      R_RENAL: 'لا يوجد لغط.',
      L_RENAL: 'لا يوجد لغط.',
      R_ILIAC_VASC: 'لا يوجد لغط.',
      L_ILIAC_VASC: 'لا يوجد لغط.',
      R_FEMORAL: 'لا يوجد لغط.',
      L_FEMORAL: 'لا يوجد لغط.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبد طبيعي (8.5 سم).',
      shiftingDullnessFinding: 'سالب.',
      fluidWaveFinding: 'سالب.',
      cvaFinding: 'لا يوجد إيلام.',
      murphyFinding: 'سالب.',
      mcBurneyFinding: 'سالب.',
      reboundFinding: 'سالب.',
    },
    clinicalSummary: 'تضخم طحال يظهر بامتلاء الربع العلوي الأيسر، أصمية في حيز تراوب، وجس طرف الطحال 4 سم أسفل الحافة الضلعية اليسرى.',
    keyFindingsList: [
      'امتلاء الربع العلوي الأيسر عند الفحص بالنظر',
      'أصمية القرع في حيز تراوب / الخط الإبطي الأمامي الأيسر',
      'جس طرف الطحال 4 سم تحت الحافة الضلعية اليسرى بلطف',
    ],
    jarvisBatesPearls: [
      'الطحال الطبيعي غير مجسوس. عند تضخمه، اجسس بلطف من الربع السفلي الأيمن باتجاه الربع العلوي الأيسر لتجنب تمزق الطحال.',
    ],
  },
  cholecystitis: {
    title: 'التهاب المرارة الحاد',
    patientName: 'كارمن رييس',
    chiefComplaint: 'ألم مستمر شديد في الربع العلوي الأيمن يمتد إلى لوح الكتف الأيمن بعد وجبة دهنية مع غثيان.',
    clinicalHistory: 'ألم متزايد منذ 6 ساعات مع حرارة وقيء صفراوي.',
    inspectionFindings: {
      contour: 'استدارة خفيفة؛ أنفاس المريضة سطحية لتجنب ألم تحت الأضلاع اليمنى.',
      symmetry: 'متناظر بصرياً مع تقييد حركة أعلى البطن الأيمن.',
      skinAndScars: 'دفء جلدي خفيف؛ لا توجد ندبات.',
      umbilicus: 'في الخط الناصف ومقلوبة.',
      pulsationsAndPeristalsis: 'لا توجد نبضات أو تمعجات.',
      clinicalNote: 'تتألم المريضة أثناء الشهيق العميق حتى قبل الجس.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء منخفضة النشاط (5/دقيقة) في الربع العلوي الأيمن.',
        percussionSummary: 'إيلام عند القرع أسفل الحافة الضلعية اليمنى.',
        palpationSummary: 'إيلام واضح ودفاع عضلي تحت الحافة الضلعية اليمنى.',
        patientVoiceLine: 'آه! توقف من فضلك—لا أستطيع أخذ نفس عميق عندما تضغط هنا!',
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (10/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (11/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (10/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط.',
      R_RENAL: 'لا يوجد لغط.',
      L_RENAL: 'لا يوجد لغط.',
      R_ILIAC_VASC: 'لا يوجد لغط.',
      L_ILIAC_VASC: 'لا يوجد لغط.',
      R_FEMORAL: 'لا يوجد لغط.',
      L_FEMORAL: 'لا يوجد لغط.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبد طبيعي (10.5 سم) لكن قرع الربع العلوي الأيمن يسبب إيلاماً.',
      shiftingDullnessFinding: 'سالب.',
      fluidWaveFinding: 'سالب.',
      cvaFinding: 'لا يوجد إيلام في الزاوية الضلعية الفقارية (يميزها عن التهاب الحويضة والكلية).',
      murphyFinding: 'علامة مورفي إيجابية: توقف مفاجئ للشهيق مع ألم حاد عند ملامسة المرارة الملتهبة لأصابع الفاحص.',
      mcBurneyFinding: 'سالب.',
      reboundFinding: 'لا يوجد إيلام ارتدادي معمم.',
    },
    clinicalSummary: 'التهاب المرارة الحاد المؤكد بألم الربع العلوي الأيمن والحمى وعلامة مورفي الإيجابية مع توقف الشهيق الحاد.',
    keyFindingsList: [
      'إيلام ودفاع عضلي في الربع العلوي الأيمن',
      'علامة مورفي إيجابية (توقف الشهيق أثناء الجس تحت الضلوع)',
      'سلبية إيلام الزاوية الضلعية الفقارية ونقطة ماكبيرني',
    ],
    jarvisBatesPearls: [
      'تُجرى علامة مورفي بتقويس الأصابع تحت الحافة الضلعية اليمنى أثناء الشهيق العميق للمريض.',
      'افحص الأرباع غير المؤلمة أولاً قبل اختبار إيلام الربع العلوي الأيمن.',
    ],
  },
  obstruction: {
    title: 'انسداد الأمعاء (Intestinal Obstruction)',
    patientName: 'ليونارد تشو',
    chiefComplaint: 'مغص متقطع حول السرة، انتفاخ متزايد، قيء صفراوي، وانحباس البراز والغازات منذ 24 ساعة.',
    clinicalHistory: 'عملية فتح بطن سابقة قبل 8 سنوات (احتمال التصاقات). لم يخرج ريحاً أو برازاً منذ الأمس.',
    inspectionFindings: {
      contour: 'بطن منتفخ ومشدود بدرجة متوسطة.',
      symmetry: 'انتفاخ مركزي متناظر.',
      skinAndScars: 'ندبة جراحية قديمة ملتئمة في الخط الناصف للبطن.',
      umbilicus: 'في الخط الناصف ومسطحة بسبب الانتفاخ.',
      pulsationsAndPeristalsis: 'غير طبيعي: موجات تمعج مرئية تتحرك عبر منتصف البطن.',
      clinicalNote: 'وجود ندبة جراحية + تمعج مرئي + انتفاخ يشير بقوة لانسداد معوي ميكانيكي.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء مفرطة النشاط وعالية النبرة "رنين معدني" (38/دقيقة) على شكل دفعات.',
        percussionSummary: 'فرط رنين فوق عرى الأمعاء المنتفخة بالغاز.',
        palpationSummary: 'منتفخ ومؤلم باعتدال مع دفاع عضلي إرادي.',
        patientVoiceLine: 'التقلصات تأتي على شكل موجات قوية!',
      },
      LUQ: {
        bowelSummary: 'اندفاعات معدنية عالية النبرة وقرقرة قوية (40/دقيقة).',
        percussionSummary: 'فرط رنين معمم.',
        palpationSummary: 'منتفخ ومؤلم قليلاً.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'رنين معدني مفرط النشاط (34/دقيقة).',
        percussionSummary: 'فرط رنين عند القرع.',
        palpationSummary: 'منتفخ ومؤلم بشكل منتشر دون صلابة موضعية.',
        patientVoiceLine: null,
      },
      LLQ: {
        bowelSummary: 'انخفاض أصوات الأمعاء البعيدة (3/دقيقة) أسفل نقطة الانسداد.',
        percussionSummary: 'طبلة إلى أصمية خفيفة.',
        palpationSummary: 'انتفاخ وإيلام خفيف.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط.',
      R_RENAL: 'لا يوجد لغط.',
      L_RENAL: 'لا يوجد لغط.',
      R_ILIAC_VASC: 'لا يوجد لغط.',
      L_ILIAC_VASC: 'لا يوجد لغط.',
      R_FEMORAL: 'لا يوجد لغط.',
      L_FEMORAL: 'لا يوجد لغط.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبد طبيعي (9.0 سم).',
      shiftingDullnessFinding: 'سالب.',
      fluidWaveFinding: 'سالب.',
      cvaFinding: 'سالب.',
      murphyFinding: 'سالب.',
      mcBurneyFinding: 'سالب.',
      reboundFinding: 'لا يوجد إيلام ارتدادي حالياً (تجب المراقبة لنفي الاختناق).',
    },
    clinicalSummary: 'انسداد معوي ميكانيكي (على الأرجح بسبب التصاقات): انتفاخ، ندبة خط ناصف، تمعج مرئي، أصوات رنين معدني مفرطة، وفرط رنين عام.',
    keyFindingsList: [
      'ندبة جراحية بالخط الناصف + انتفاخ + تمعج مرئي',
      'أصوات أمعاء مفرطة النشاط ذات رنين معدني عالي النبرة',
      'فرط رنين عام عند القرع',
    ],
    jarvisBatesPearls: [
      'الانسداد الميكانيكي المبكر ينتج أصوات "رنين معدني" عالية النبرة؛ أما الانسداد المتأخر فيؤدي إلى غياب الأصوات.',
      'افحص دائماً وجود الندبات الجراحية وفتحات الفتق في حالات الاشتباه بالانسداد.',
    ],
  },
  distension: {
    title: 'انتفاخ البطن الغازي',
    patientName: 'بياتريس هولم',
    chiefComplaint: 'انتفاخ معمم وضيق في الخصر مع عدم التبرز منذ 3 أيام بعد جراحة عظام.',
    clinicalHistory: 'تلقت مسكنات أفيونية بعد جراحة الورك. غثيان خفيف دون ألم حاد أو حمى.',
    inspectionFindings: {
      contour: 'انتفاخ منتظم ومستدير دون بروز الخاصرتين.',
      symmetry: 'انتفاخ متناظر يشبه القبة.',
      skinAndScars: 'جلد مشدود أملس دون ندبات بطنية.',
      umbilicus: 'في الخط الناصف ومسطحة.',
      pulsationsAndPeristalsis: 'لا يوجد تمعج أو نبضات مرئية.',
      clinicalNote: 'انتفاخ القبة المتناظر مميز للغازات المحتبسة / العلوص الشللي أكثر من السوائل.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء منخفضة النشاط ومتباعدة (3/دقيقة).',
        percussionSummary: 'طبلة عالية / فرط رنين في كامل الربع.',
        palpationSummary: 'منتفخ ومرن يشبه الطبل مع انزعاج خفيف من التمدد دون صلابة.',
        patientVoiceLine: 'أشعر بامتلاء وانتفاخ شديدين.',
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء منخفضة (2/دقيقة).',
        percussionSummary: 'فرط رنين غازي.',
        palpationSummary: 'إيلام خفيف من شد الغازات، لين.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء منخفضة (3/دقيقة).',
        percussionSummary: 'فرط رنين.',
        palpationSummary: 'لا يوجد إيلام بؤري أو كتل.',
        patientVoiceLine: null,
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء منخفضة (2/دقيقة).',
        percussionSummary: 'فرط رنين مع أصمية سينية خفيفة.',
        palpationSummary: 'براز لين مجسوس بالقولون السيني دون صلابة.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط.',
      R_RENAL: 'لا يوجد لغط.',
      L_RENAL: 'لا يوجد لغط.',
      R_ILIAC_VASC: 'لا يوجد لغط.',
      L_ILIAC_VASC: 'لا يوجد لغط.',
      R_FEMORAL: 'لا يوجد لغط.',
      L_FEMORAL: 'لا يوجد لغط.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبد طبيعي (8.5 سم).',
      shiftingDullnessFinding: 'سالب للأصمية المتنقلة (ينفي الاستسقاء كسبب للانتفاخ).',
      fluidWaveFinding: 'سالب.',
      cvaFinding: 'سالب.',
      murphyFinding: 'سالب.',
      mcBurneyFinding: 'سالب.',
      reboundFinding: 'سالب.',
    },
    clinicalSummary: 'انتفاخ بطني غازي / علوص منخفض النشاط بعد الجراحة: انتفاخ قبة متناظر، أصوات أمعاء منخفضة، فرط رنين عام، وسلبية اختبارات السوائل.',
    keyFindingsList: [
      'انتفاخ قبة متناظر بالغازات',
      'أصوات أمعاء منخفضة النشاط في جميع الأرباع',
      'فرط رنين عام مع سلبية الأصمية المتنقلة',
    ],
    jarvisBatesPearls: [
      'ميّز الانتفاخ الغازي عن الاستسقاء بالقرع: الغاز يعطي فرط رنين عاماً وأصمية متنقلة سلبية، بينما الاستسقاء يعطي أصمية بالخاصرتين.',
    ],
  },
  tenderness: {
    title: 'إيلام البطن المعمم (التهاب الصفاق)',
    patientName: 'صموئيل أورتيز',
    chiefComplaint: 'ألم بطني شديد ومنتشر يزداد مع السعال أو أي حركة أو اهتزاز بالسرير.',
    clinicalHistory: 'تفاقم مفاجئ لألم قرحة معدية سابق وتحوله لألم معمم خلال 8 ساعات. يبدو مريضاً بشدة ويلتزم السكون التام.',
    inspectionFindings: {
      contour: 'بطن مسطح وثابت مع انعدام شبه تام لحركة التنفس البطنية.',
      symmetry: 'متناظر لكنه متصلب ("يشبه اللوح الخشبي").',
      skinAndScars: 'جلد شاحب متعرق؛ لا توجد ندبات.',
      umbilicus: 'في الخط الناصف ومقلوبة.',
      pulsationsAndPeristalsis: 'غياب حركة جدار البطن.',
      clinicalNote: 'تقييد واضح للتنفس البطني؛ يحمي المريض بطنه من أي لمس.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'غياب أصوات الأمعاء بعد مدة استماع كاملة (علوص شللي).',
        percussionSummary: 'إيلام شديد عند القرع؛ طبلي.',
        palpationSummary: 'إيلام معمم شديد، دفاع لاإرادي وصلابة لوحية.',
        patientVoiceLine: 'من فضلك لا تضغط بقوة—كل بطني يؤلمني!',
      },
      LUQ: {
        bowelSummary: 'غياب أصوات الأمعاء بعد فترة التسمّع الكاملة.',
        percussionSummary: 'القرع يثير ألماً حاداً.',
        palpationSummary: 'صلابة لوحية وإيلام شديد.',
        patientVoiceLine: 'آي! حتى اللمس الخفيف يؤلمني في كل مكان.',
      },
      RLQ: {
        bowelSummary: 'غياب أصوات الأمعاء بعد فترة التسمّع الكاملة.',
        percussionSummary: 'إيلام شديد عند القرع.',
        palpationSummary: 'إيلام شديد وصلابة لاإرادية.',
        patientVoiceLine: 'توقف من فضلك، بطني كله متشنج!',
      },
      LLQ: {
        bowelSummary: 'غياب أصوات الأمعاء بعد فترة التسمّع الكاملة.',
        percussionSummary: 'إيلام شديد عند القرع.',
        palpationSummary: 'صلابة لاإرادية وإيلام شديد في كل الربع.',
        patientVoiceLine: 'آخ! كن لطيفاً من فضلك.',
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط.',
      R_RENAL: 'لا يوجد لغط.',
      L_RENAL: 'لا يوجد لغط.',
      R_ILIAC_VASC: 'لا يوجد لغط.',
      L_ILIAC_VASC: 'لا يوجد لغط.',
      R_FEMORAL: 'لا يوجد لغط.',
      L_FEMORAL: 'لا يوجد لغط.',
    },
    specialTests: {
      liverSpanFinding: 'تأجل القرع الدقيق بسبب الألم الصفاقي الشديد؛ التقدير طبيعي.',
      shiftingDullnessFinding: 'يتعذر قلب المريض بسبب الألم الشديد.',
      fluidWaveFinding: 'سالب.',
      cvaFinding: 'لا يوجد إيلام معزول بالخاصرة.',
      murphyFinding: 'الألم المعمم يمنع عزل علامة مورفي.',
      mcBurneyFinding: 'إيلام معمم غير محصور.',
      reboundFinding: 'إيجابي بشدة وبشكل معمم: تهيج صفاقي شديد مع صلابة لوحية.',
    },
    safetyReason: 'يظهر المريض تهيّجاً صفاقياً شديداً وصلابة لاإرادية عند الجس السطحي؛ تكرار الجس العميق يسبب ألماً شديداً غير مبرر.',
    clinicalSummary: 'تهيج صفاقي معمم حاد: جدار بطن ثابت، غياب أصوات الأمعاء، صلابة لوحية لاإرادية، وإيلام ارتدادي معمم.',
    keyFindingsList: [
      'غياب أصوات الأمعاء في الأرباع الأربعة بعد مدة الاستماع الكاملة',
      'إيلام شديد عند الجس السطحي مع صلابة لوحية',
      'إيلام ارتدادي / قرعي إيجابي معمم',
    ],
    jarvisBatesPearls: [
      'لا تصف أصوات الأمعاء بأنها غائبة دون إكمال فترة الاستماع المطلوبة.',
      'عند وجود صلابة لوحية على الجس السطحي، تجنب الجس العميق القاسي وأبلغ الفريق الطبي فوراً.',
    ],
  },
  aaa: {
    title: 'اشتباه تمدد الشريان الأبهر البطني (AAA)',
    patientName: 'والتر هاريسون',
    chiefComplaint: 'إحساس بنبض واضح في منتصف البطن مع ألم جديد بالظهر.',
    clinicalHistory: 'تاريخ تدخين طويل وارتفاع ضغط الدم والكوليسترول. لاحظ كتلة نابضة فوق السرة.',
    inspectionFindings: {
      contour: 'بطن مسطح مع بروز واضح في الخط الناصف الشرسوفي.',
      symmetry: 'الخاصرتان متناظرتان مع بروز مركزي.',
      skinAndScars: 'جلد سليم دون ندبات.',
      umbilicus: 'في الخط الناصف ومقلوبة.',
      pulsationsAndPeristalsis: 'غير طبيعي: نبض شرسوفي واسع ومنتظم متزامن مع نبض القلب.',
      clinicalNote: 'تنبيه سريري: النبض الظاهر في منتصف البطن يرفع الاشتباه بتمدد الأبهر البطني (AAA).',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (12/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين جانبياً؛ تجنب الضغط العميق الأنسى.',
        patientVoiceLine: null,
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (11/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'فحص سطحي لطيف يكشف حافة جانبية لكتلة نابضة عريضة (>4.5 سم).',
        patientVoiceLine: 'المنطقة الوسطى حساسة جداً—انتبه من فضلك!',
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (13/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (11/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'غير طبيعي: لغط أبهري حاد ومضطرب فوق الخط الناصف الشرسوفي.',
      R_RENAL: 'صوت خافت منقول؛ لا لغط كلوي أولي.',
      L_RENAL: 'لا لغط كلوي أولي.',
      R_ILIAC_VASC: 'لغط انقباضي خفيف منقول فوق الحرقفي الأيمن.',
      L_ILIAC_VASC: 'لغط انقباضي خفيف منقول فوق الحرقفي الأيسر.',
      R_FEMORAL: 'نبض فخذي ضعيف دون لغط.',
      L_FEMORAL: 'نبض فخذي ضعيف دون لغط.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبد طبيعي (9.0 سم).',
      shiftingDullnessFinding: 'سالب.',
      fluidWaveFinding: 'سالب.',
      cvaFinding: 'لا إيلام في الزاوية الضلعية الفقارية.',
      murphyFinding: 'سالب.',
      mcBurneyFinding: 'سالب.',
      reboundFinding: 'يُمنع إجراء الارتداد القوي فوق كتلة نابضة في الخط الناصف.',
    },
    safetyReason: 'مخالفة سلامة خطيرة: الجس العميق أو الضغط المتكرر فوق اشتباه تمدد الأبهر البطني قد يؤدي إلى تمزق التمدد الوعائي!',
    clinicalSummary: 'اشتباه تمدد الشريان الأبهر البطني: نبض شرسوفي ظاهر، لغط أبهري واضح، ومنع تام للجس العميق لتجنب خطر التمزق.',
    keyFindingsList: [
      'نبض شرسوفي/حول السرة مرئي بوضوح',
      'لغط أبهري حاد عند التسمّع بجرس السماعة',
      'تجنب الجس العميق واختبارات الضغط القوية حفاظاً على سلامة المريض',
    ],
    jarvisBatesPearls: [
      'قاعدة سلامة حرجة: إذا شاهدت كتلة نابضة في الخط الناصف أو سمعت لغطاً أبهرية، أوقف الجس العميق فوراً.',
      'استخدم جرس السماعة بلطف فوق الشرايين البطنية لسماع اللغط منخفض النبرة.',
    ],
  },
  bladder_distension: {
    title: 'احتباس البول وتمدد المثانة',
    patientName: 'هارولد ميرسر',
    chiefComplaint: 'ضغط وامتلاء أسفل البطن فوق العانة مع عدم القدرة على التبول منذ 14 ساعة.',
    clinicalHistory: 'تاريخ تضخم البروستاتا الحميد وتناول دواء مزيل احتقان مساء أمس.',
    inspectionFindings: {
      contour: 'انتفاخ أملس مستدير في الخط الناصف فوق العانة يمتد نحو السرة.',
      symmetry: 'تورم متناظر أسفل البطن.',
      skinAndScars: 'جلد سليم دون ندبات.',
      umbilicus: 'في الخط الناصف ومقلوبة.',
      pulsationsAndPeristalsis: 'لا توجد نبضات أو تمعجات.',
      clinicalNote: 'بروز قبة ملساء فوق العانة مميز لامتلاء المثانة البولية.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (12/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (11/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (13/دقيقة).',
        percussionSummary: 'أصمية أنسية فوق القبة فوق العانة وطبلة جانبية.',
        palpationSummary: 'كتلة ملساء مشدودة ومستديرة في الخط الناصف؛ الضغط يثير رغبة ملحة بالتبول.',
        patientVoiceLine: 'آه—الضغط هنا يجعلني أشعر برغبة شديدة في التبول!',
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (12/دقيقة).',
        percussionSummary: 'أصمية أنسية وطبلة جانبية.',
        palpationSummary: 'امتلاء أملس متناظر مع انزعاج ورغبة بالتبول.',
        patientVoiceLine: 'هذا الضغط فوق الحوض مزعج جداً.',
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط.',
      R_RENAL: 'لا يوجد لغط.',
      L_RENAL: 'لا يوجد لغط.',
      R_ILIAC_VASC: 'لا يوجد لغط.',
      L_ILIAC_VASC: 'لا يوجد لغط.',
      R_FEMORAL: 'لا يوجد لغط.',
      L_FEMORAL: 'لا يوجد لغط.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبد طبيعي (8.5 سم).',
      shiftingDullnessFinding: 'سالب (الأصمية ثابتة فوق العانة).',
      fluidWaveFinding: 'سالب.',
      cvaFinding: 'لا إيلام.',
      murphyFinding: 'سالب.',
      mcBurneyFinding: 'سالب.',
      reboundFinding: 'سالب.',
    },
    clinicalSummary: 'احتباس بولي وتمدد مثانة: بروز أملس فوق العانة، أصمية موضعية عند القرع، وكتلة ملساء تثير الإلحاح البولي عند الجس اللطيف.',
    keyFindingsList: [
      'بروز مرئي أملس في المنطقة فوق العانة',
      'أصمية موضعية عند القرع فوق العانة',
      'كتلة صلبة ملساء تثير الرغبة بالتبول عند الجس',
    ],
    jarvisBatesPearls: [
      'المثانة الفارغة تقع خلف الارتفاق العاني ولا يمكن قرعها أو جسها.',
      'تجنب الضغط العميق القوي فوق المثانة المتمددة لتفادي الألم الشديد.',
    ],
  },
  hernia: {
    title: 'الفتق البطني (فتق سري)',
    patientName: 'ماركوس فانس',
    chiefComplaint: 'بروز لين عند السرة يكبر مع السعال أو رفع الأحمال الثقيلة.',
    clinicalHistory: 'يعمل في مستودع. لاحظ البروز منذ 4 أشهر؛ مؤلم بشكل خفيف اليوم لكنه قابل للرد جزئياً.',
    inspectionFindings: {
      contour: 'بطن مسطح عموماً مع بروز سري مستدير بحجم 4 سم.',
      symmetry: 'بروز مركزي مع تناظر الخاصرتين.',
      skinAndScars: 'الجلد المغطي سليم دون احمرار أو ازرقاق.',
      umbilicus: 'كيس فتق سري بارز يزداد وضوحاً عند رفع الرأس.',
      pulsationsAndPeristalsis: 'لا توجد نبضات أو تمعجات.',
      clinicalNote: 'بروز سري لين واضح يزداد مع مناورة فالسالفا.',
    },
    quadrants: {
      RUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (13/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      LUQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (12/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
      RLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (14/دقيقة)؛ قرقرة مسموعة قرب كيس الفتق.',
        percussionSummary: 'طبلة فوق كيس الفتق المحتوي على أمعاء.',
        palpationSummary: 'حلقة لفافية سرية بحجم 4 سم لينة ومؤلمة قليلاً دون علامات اختناق.',
        patientVoiceLine: 'يؤلمني قليلاً حول سرتي عندما تضغط عليها.',
      },
      LLQ: {
        bowelSummary: 'أصوات أمعاء طبيعية (12/دقيقة).',
        percussionSummary: 'طبلة طبيعية.',
        palpationSummary: 'لين وغير مؤلم.',
        patientVoiceLine: null,
      },
    },
    vascularSounds: {
      AORTIC: 'لا يوجد لغط.',
      R_RENAL: 'لا يوجد لغط.',
      L_RENAL: 'لا يوجد لغط.',
      R_ILIAC_VASC: 'لا يوجد لغط.',
      L_ILIAC_VASC: 'لا يوجد لغط.',
      R_FEMORAL: 'لا يوجد لغط.',
      L_FEMORAL: 'لا يوجد لغط.',
    },
    specialTests: {
      liverSpanFinding: 'امتداد كبد طبيعي (8.5 سم).',
      shiftingDullnessFinding: 'سالب.',
      fluidWaveFinding: 'سالب.',
      cvaFinding: 'لا إيلام.',
      murphyFinding: 'سالب.',
      mcBurneyFinding: 'سالب.',
      reboundFinding: 'لا يوجد إيلام ارتدادي (لا علامات اختناق).',
    },
    clinicalSummary: 'فتق سري بطني: بروز سري بحجم 4 سم مع جلد سليم، أصوات أمعاء طبيعية، طبلة فوق الكيس، وحلقة لفافية مجسوسة دون علامات اختناق.',
    keyFindingsList: [
      'بروز سري بحجم 4 سم عند الفحص بالنظر',
      'أصوات أمعاء طبيعية دون انسداد',
      'عيْب حلقة سريّة لين ومؤلم بشكل طفيف دون اختناق',
    ],
    jarvisBatesPearls: [
      'اطلب من المريض رفع رأسه عن الوسادة لشد عضلات البطن: الكتلة داخل البطن تختفي بينما يبرز فتق جدار البطن أكثر.',
      'تحقق دائماً من لون الجلد وغياب الألم الشديد أو غياب أصوات الأمعاء لاستبعاد الفتق المختنق.',
    ],
  },
};

export function localizeCase(c: ClinicalCase, lang: 'en' | 'ar'): ClinicalCase {
  if (lang === 'en') return c;
  const ar = ARABIC_CASES[c.id];
  if (!ar) return c;

  return {
    ...c,
    title: ar.title,
    patientName: ar.patientName,
    chiefComplaint: ar.chiefComplaint,
    clinicalHistory: ar.clinicalHistory,
    inspectionFindings: {
      ...c.inspectionFindings,
      ...ar.inspectionFindings,
    },
    quadrants: {
      RUQ: { ...c.quadrants.RUQ, ...ar.quadrants.RUQ },
      LUQ: { ...c.quadrants.LUQ, ...ar.quadrants.LUQ },
      RLQ: { ...c.quadrants.RLQ, ...ar.quadrants.RLQ },
      LLQ: { ...c.quadrants.LLQ, ...ar.quadrants.LLQ },
    },
    vascularSounds: {
      AORTIC: { ...c.vascularSounds.AORTIC, description: ar.vascularSounds.AORTIC },
      R_RENAL: { ...c.vascularSounds.R_RENAL, description: ar.vascularSounds.R_RENAL },
      L_RENAL: { ...c.vascularSounds.L_RENAL, description: ar.vascularSounds.L_RENAL },
      R_ILIAC_VASC: { ...c.vascularSounds.R_ILIAC_VASC, description: ar.vascularSounds.R_ILIAC_VASC },
      L_ILIAC_VASC: { ...c.vascularSounds.L_ILIAC_VASC, description: ar.vascularSounds.L_ILIAC_VASC },
      R_FEMORAL: { ...c.vascularSounds.R_FEMORAL, description: ar.vascularSounds.R_FEMORAL },
      L_FEMORAL: { ...c.vascularSounds.L_FEMORAL, description: ar.vascularSounds.L_FEMORAL },
    },
    specialTests: {
      ...c.specialTests,
      ...ar.specialTests,
    },
    safetyRules: {
      ...c.safetyRules,
      avoidDeepPalpationReason: ar.safetyReason ?? c.safetyRules.avoidDeepPalpationReason,
    },
    expectedDocumentation: {
      ...c.expectedDocumentation,
      keyFindingsList: ar.keyFindingsList,
    },
    clinicalSummary: ar.clinicalSummary,
    jarvisBatesPearls: ar.jarvisBatesPearls,
  };
}
