import { Language } from '../i18n/translations';
import {
  ClinicalCase,
  EvaluationBreakdown,
  ExamActionRecord,
  ExamStage,
  QuadrantId,
  StudentDocumentation,
} from '../types/clinical';

const STAGE_ORDER: Record<ExamStage, number> = {
  inspection: 1,
  auscultation: 2,
  percussion: 3,
  palpation: 4,
};

function resolveQuadrant(zone: string): QuadrantId | null {
  if (zone === 'RUQ' || zone === 'LUQ' || zone === 'RLQ' || zone === 'LLQ') return zone;
  if (zone === 'R_HYPOCHONDRIAC' || zone === 'R_LUMBAR' || zone === 'EPIGASTRIC') return 'RUQ';
  if (zone === 'L_HYPOCHONDRIAC' || zone === 'L_LUMBAR') return 'LUQ';
  if (zone === 'R_ILIAC' || zone === 'UMBILICAL' || zone === 'HYPOGASTRIC' || zone === 'MCBURNEY') return 'RLQ';
  if (zone === 'L_ILIAC') return 'LLQ';
  if (zone === 'MURPHY' || zone === 'LIVER_SPAN') return 'RUQ';
  return null;
}

const BOWEL_KEYWORDS: Record<string, string[]> = {
  normal: ['normal', 'normoactive', 'طبيعية', 'نشطة'],
  hyperactive: ['hyperactive', 'tinkling', 'rushing', 'مفرطة', 'رنين'],
  hypoactive: ['hypoactive', 'diminished', 'منخفضة', 'خافتة'],
  absent: ['absent', 'غائبة', 'غياب'],
};

export function evaluateExamination(
  clinicalCase: ClinicalCase,
  actions: ExamActionRecord[],
  doc: StudentDocumentation,
  lang: Language = 'en'
): EvaluationBreakdown {
  const isAr = lang === 'ar';
  const mistakes: string[] = [];
  const missedSteps: string[] = [];
  const recommendations: string[] = [];
  const strengths: string[] = [];

  // 1. Sequence Score (/20)
  let sequenceScore = 20;
  let maxStageReached = 0;
  let sequenceViolations = 0;

  for (const act of actions) {
    const order = STAGE_ORDER[act.stage];
    if (order < maxStageReached && maxStageReached >= 3 && order === 2) {
      sequenceViolations++;
    }
    if ((order === 3 || order === 4) && !actions.some((a) => a.stage === 'auscultation' && a.timestamp <= act.timestamp)) {
      sequenceViolations++;
    }
    if (order >= 2 && !actions.some((a) => a.stage === 'inspection' && a.timestamp <= act.timestamp)) {
      sequenceViolations++;
    }
    if (order > maxStageReached) maxStageReached = order;
  }

  if (sequenceViolations > 0) {
    sequenceScore -= Math.min(16, sequenceViolations * 6);
    mistakes.push(
      isAr
        ? 'تم إجراء القرع أو الجس قبل إتمام الفحص بالنظر والتسمّع.'
        : 'Performed percussion or palpation before completing Inspection and Auscultation.'
    );
    recommendations.push(
      isAr
        ? 'التزم دائماً بالتسلسل: الفحص بالنظر ← التسمّع ← القرع ← الجس لتجنب تغيير حركة الأمعاء أو إحداث تشنج عضلي قبل التسمّع.'
        : 'Always adhere strictly to Inspection → Auscultation → Percussion → Palpation to avoid altering bowel motility or causing guarding prior to auscultation.'
    );
  } else if (actions.length > 0) {
    strengths.push(
      isAr
        ? 'الالتزام الصحيح بتسلسل الفحص وفق معايير Jarvis & Bates (النظر ← التسمّع ← القرع ← الجس).'
        : 'Followed the correct Jarvis & Bates examination sequence (Inspection → Auscultation → Percussion → Palpation).'
    );
  }

  if (clinicalCase.safetyRules.palpateTenderQuadrantLast) {
    const tenderQ = clinicalCase.safetyRules.palpateTenderQuadrantLast;
    const palpationActions = actions.filter((a) => a.stage === 'palpation');
    const firstTenderIdx = palpationActions.findIndex((a) => resolveQuadrant(a.zone) === tenderQ);
    const otherAfter =
      firstTenderIdx !== -1 &&
      palpationActions.slice(firstTenderIdx + 1).some((a) => {
        const q = resolveQuadrant(a.zone);
        return q !== null && q !== tenderQ;
      });
    if (firstTenderIdx === 0 && palpationActions.length > 1) {
      sequenceScore = Math.max(0, sequenceScore - 4);
      mistakes.push(
        isAr
          ? `تم جس الربع المؤلم (${tenderQ}) أولاً بدلاً من تركه للنهاية.`
          : `Palpated the tender ${tenderQ} first instead of leaving the painful area for last.`
      );
      recommendations.push(
        isAr
          ? `ابدأ الجس بالأرباع غير المؤلمة وافحص الربع المؤلم (${tenderQ}) أخيراً لتقليل الدفاع العضلي.`
          : `Begin palpation in non-tender quadrants and assess the painful quadrant (${tenderQ}) last to minimize guarding.`
      );
    } else if (otherAfter) {
      sequenceScore = Math.max(0, sequenceScore - 2);
      recommendations.push(
        isAr
          ? `افحص جميع الأرباع السليمة قبل جس ${tenderQ}.`
          : `Examine all unaffected quadrants before palpating ${tenderQ}.`
      );
    }
  }

  // 2. Location Coverage (/20)
  const inspected = actions.some((a) => a.stage === 'inspection');
  const auscultatedQuadrants = new Set<QuadrantId>();
  const percussedQuadrants = new Set<QuadrantId>();
  const palpatedQuadrants = new Set<QuadrantId>();

  for (const act of actions) {
    const q = resolveQuadrant(act.zone);
    if (!q) continue;
    if (act.stage === 'auscultation') auscultatedQuadrants.add(q);
    if (act.stage === 'percussion') percussedQuadrants.add(q);
    if (act.stage === 'palpation') palpatedQuadrants.add(q);
  }

  let locationScore = 0;
  if (inspected) locationScore += 4;
  else missedSteps.push(isAr ? 'لم يتم إجراء الفحص بالنظر للبطن.' : 'Did not perform abdominal Inspection.');

  locationScore += Math.min(6, auscultatedQuadrants.size * 1.5);
  if (auscultatedQuadrants.size < 4) {
    missedSteps.push(
      isAr
        ? `تم تسمّع ${auscultatedQuadrants.size} من أصل 4 أرباع بطنية فقط.`
        : `Auscultated only ${auscultatedQuadrants.size}/4 abdominal quadrants.`
    );
  }

  locationScore += Math.min(5, percussedQuadrants.size * 1.25);
  if (percussedQuadrants.size < 4) {
    missedSteps.push(
      isAr
        ? `تم قرع ${percussedQuadrants.size} من أصل 4 أرباع بطنية فقط.`
        : `Percussed only ${percussedQuadrants.size}/4 abdominal quadrants.`
    );
  }

  if (clinicalCase.safetyRules.avoidDeepPalpation && clinicalCase.id === 'aaa') {
    locationScore += palpatedQuadrants.size > 0 ? 5 : 3;
  } else {
    locationScore += Math.min(5, palpatedQuadrants.size * 1.25);
    if (palpatedQuadrants.size < 4) {
      missedSteps.push(
        isAr
          ? `تم جس ${palpatedQuadrants.size} من أصل 4 أرباع فقط.`
          : `Palpated only ${palpatedQuadrants.size}/4 quadrants.`
      );
    }
  }

  if (auscultatedQuadrants.size === 4 && percussedQuadrants.size === 4) {
    strengths.push(
      isAr
        ? 'تم فحص الأرباع البطنية الأربعة بانتظام أثناء التسمّع والقرع.'
        : 'Systematically assessed all four abdominal quadrants during auscultation and percussion.'
    );
  }

  // 3. Tool & Technique (/20)
  let toolScore = 6;
  const usedTangentialLight = actions.some((a) => a.tool === 'inspect_light');
  const usedVascularBell = actions.some(
    (a) =>
      a.stage === 'auscultation' &&
      (a.tool === 'stethoscope_bell' ||
        a.zone.includes('AORTIC') ||
        a.zone.includes('RENAL') ||
        a.zone.includes('ILIAC') ||
        a.zone.includes('FEMORAL'))
  );
  const usedLightPalpationFirst = (() => {
    const palpActs = actions.filter((a) => a.stage === 'palpation');
    return palpActs.length > 0 && palpActs[0].tool === 'palpate_light';
  })();

  if (usedTangentialLight) toolScore += 3;
  else {
    recommendations.push(
      isAr
        ? 'استخدم الإضاءة المماسية (Tangential Lighting) أثناء الفحص بالنظر لكشف البروزات أو النبضات الخفيفة.'
        : 'Use tangential lighting during Inspection to detect subtle contours, masses, pulsations, or peristalsis.'
    );
  }

  if (usedVascularBell) toolScore += 4;
  else {
    recommendations.push(
      isAr
        ? 'استخدم جرس السماعة فوق المواقع الوعائية (الأبهر، الكلوي، الحرقفي، الفخذي) للتحقق من وجود لغط.'
        : 'Auscultate vascular sites (aortic, renal, iliac, femoral) using the stethoscope bell for bruits.'
    );
  }

  let specialBonus = 0;
  if (clinicalCase.id === 'appendicitis') {
    if (actions.some((a) => a.tool === 'palpate_mcburney' || a.zone === 'MCBURNEY')) specialBonus += 2;
    else missedSteps.push(isAr ? 'لم يتم فحص نقطة ماكبيرني.' : "Did not specifically assess McBurney's point tenderness.");
    if (actions.some((a) => a.tool === 'palpate_rebound' || a.zone === 'REBOUND')) specialBonus += 2;
    else missedSteps.push(isAr ? 'لم يتم فحص الإيلام الارتدادي (علامة بلومبرغ).' : 'Did not assess rebound tenderness (Blumberg sign).');
  } else if (clinicalCase.id === 'cholecystitis') {
    if (actions.some((a) => a.tool === 'palpate_murphy' || a.zone === 'MURPHY')) specialBonus += 4;
    else missedSteps.push(isAr ? 'لم يتم إجراء اختبار علامة مورفي في الربع العلوي الأيمن.' : "Did not perform Murphy's sign maneuver in the RUQ.");
  } else if (clinicalCase.id === 'ascites') {
    if (actions.some((a) => a.tool === 'percuss_shifting_dullness' || a.zone === 'SHIFTING_DULLNESS')) specialBonus += 2;
    else missedSteps.push(isAr ? 'لم يتم اختبار الأصمية المتنقلة في البطن المنتفخ.' : 'Did not test for Shifting Dullness in a distended abdomen.');
    if (actions.some((a) => a.tool === 'percuss_fluid_wave' || a.zone === 'FLUID_WAVE')) specialBonus += 2;
    else missedSteps.push(isAr ? 'لم يتم إجراء اختبار موجة السوائل.' : 'Did not perform the Fluid Wave test for ascites.');
  } else if (clinicalCase.id === 'hepatomegaly') {
    if (actions.some((a) => a.tool === 'percuss_liver_span' || a.zone === 'LIVER_SPAN')) specialBonus += 4;
    else missedSteps.push(isAr ? 'لم يتم قياس الامتداد العمودي للكبد عند الخط الناصف للترقوة.' : 'Did not measure vertical Liver Span along the right midclavicular line.');
  } else {
    if (actions.some((a) => a.tool === 'percuss_liver_span')) specialBonus += 2;
    if (actions.some((a) => a.tool === 'percuss_cva')) specialBonus += 2;
  }

  if (usedLightPalpationFirst || clinicalCase.safetyRules.avoidDeepPalpation) {
    toolScore += 3;
  } else if (actions.some((a) => a.stage === 'palpation')) {
    mistakes.push(
      isAr
        ? 'تم البدء بالجس العميق قبل إجراء الجس السطحي.'
        : 'Started with deep palpation before performing light palpation.'
    );
    recommendations.push(
      isAr
        ? 'ابدأ دائماً بالجس السطحي اللطيف (1–2 سم) لإرخاء المريض وكشف الإيلام قبل الجس العميق.'
        : 'Always start with gentle light palpation (1–2 cm) to relax the patient and identify surface tenderness before deep palpation (4–5 cm).'
    );
  }
  toolScore = Math.min(20, toolScore + specialBonus);

  // 4. Findings Accuracy (/20)
  let findingsScore = 0;
  const conditionMatch = doc.suspectedConditionId === clinicalCase.expectedDocumentation.primaryConditionId;
  if (conditionMatch) {
    findingsScore += 10;
    strengths.push(
      isAr
        ? `تم تحديد الحالة السريرية بدقة: ${clinicalCase.title}.`
        : `Accurately identified the clinical condition: ${clinicalCase.title}.`
    );
  } else {
    mistakes.push(
      isAr
        ? 'التشخيص السريري المحدد في السجل لا يطابق معطيات الحالة السريرية.'
        : `Clinical impression (${doc.suspectedConditionId || 'None selected'}) did not match the case presentation (${clinicalCase.title}).`
    );
  }

  const docTextCombined = [
    doc.contour,
    doc.symmetry,
    doc.skinObservations,
    doc.bowelSounds,
    doc.vascularBruits,
    doc.percussionNote,
    doc.specialTests,
    doc.palpationFindings,
    doc.clinicalImpressionNote,
  ]
    .join(' ')
    .toLowerCase();

  const expectedBowel = clinicalCase.quadrants.RUQ.bowelSound;
  const bowelKeys = BOWEL_KEYWORDS[expectedBowel] || [expectedBowel];
  if (bowelKeys.some((k) => doc.bowelSounds.toLowerCase().includes(k))) {
    findingsScore += 4;
  } else {
    mistakes.push(
      isAr
        ? `لم يوثّق السجل تصنيف أصوات الأمعاء الصحيح (${expectedBowel}).`
        : `Bowel sound documentation did not accurately identify "${expectedBowel}" sounds.`
    );
  }

  const expectedPerc = clinicalCase.expectedDocumentation.percussion.toLowerCase();
  const hasHyper = docTextCombined.includes('hyperres') || docTextCombined.includes('فرط رنين') || docTextCombined.includes('فرط الرنين');
  const hasDull = docTextCombined.includes('dull') || docTextCombined.includes('أصم');
  const hasTymp = docTextCombined.includes('tympan') || docTextCombined.includes('طبل');

  if (
    (expectedPerc.includes('hyperresonance') && hasHyper) ||
    (expectedPerc.includes('dull') && hasDull) ||
    (expectedPerc.includes('tympan') && hasTymp)
  ) {
    findingsScore += 3;
  } else {
    recommendations.push(
      isAr
        ? 'وثّق أصوات القرع بدقة (طبلة، أصمية، أو فرط رنين) في كل ربع.'
        : 'Document specific percussion notes (tympany, dullness, or hyperresonance) per quadrant.'
    );
  }

  if (doc.palpationFindings.trim().length >= 8 || doc.specialTests.trim().length >= 5) {
    findingsScore += 3;
  } else {
    missedSteps.push(
      isAr
        ? 'توثيق نتائج الجس والاختبارات الخاصة غير مكتمل.'
        : 'Palpation and special test findings were insufficiently documented.'
    );
  }

  // 5. Clinical Safety (/10)
  let safetyScore = 10;
  const safetyAlertsTriggered = actions.filter((a) => Boolean(a.safetyAlert));
  if (safetyAlertsTriggered.length > 0) {
    safetyScore -= Math.min(10, safetyAlertsTriggered.length * 5);
    safetyAlertsTriggered.forEach((sa) => {
      if (sa.safetyAlert && !mistakes.includes(sa.safetyAlert)) {
        mistakes.push(sa.safetyAlert);
      }
    });
    if (clinicalCase.id === 'aaa') {
      recommendations.push(
        isAr
          ? 'تحذير سلامة حرج: يُمنع منعاً باتاً إجراء الجس العميق أو الارتداد فوق اشتباه تمدد الأبهر البطني لتفادي التمزق.'
          : 'CRITICAL SAFETY: Never perform deep palpation or aggressive rebound testing over a suspected Abdominal Aortic Aneurysm due to rupture risk.'
      );
    }
  } else if (clinicalCase.id === 'aaa') {
    strengths.push(
      isAr
        ? 'تم الحفاظ على سلامة المريض بتجنب الجس العميق فوق اشتباه تمدد الأبهر.'
        : 'Maintained clinical safety by avoiding deep palpation over the suspected AAA.'
    );
  }

  if (clinicalCase.id === 'tenderness') {
    const fullListenCompleted = actions.some(
      (a) => a.stage === 'auscultation' && (a.durationSec ?? 0) >= 4
    );
    const documentedAbsent = BOWEL_KEYWORDS.absent.some((k) =>
      doc.bowelSounds.toLowerCase().includes(k)
    );
    if (!fullListenCompleted && documentedAbsent) {
      safetyScore = Math.max(0, safetyScore - 3);
      mistakes.push(
        isAr
          ? 'تم تصنيف أصوات الأمعاء كغائبة دون إكمال مدة الاستماع المطلوبة.'
          : 'Labeled bowel sounds as absent without completing a full auscultation interval.'
      );
      recommendations.push(
        isAr
          ? 'لا توثق غياب أصوات الأمعاء قبل إكمال دورة الاستماع الكاملة.'
          : 'Do not document bowel sounds as absent until listening adequately (complete the full timer cycle in the simulator).'
      );
    }
  }

  // 6. Documentation Completeness (/10)
  let docFieldsFilled = 0;
  if (doc.contour.trim()) docFieldsFilled++;
  if (doc.symmetry.trim()) docFieldsFilled++;
  if (doc.bowelSounds.trim()) docFieldsFilled++;
  if (doc.percussionNote.trim()) docFieldsFilled++;
  if (doc.palpationFindings.trim()) docFieldsFilled++;
  if (doc.clinicalImpressionNote.trim().length >= 8) docFieldsFilled++;
  const documentationScore = Math.round((docFieldsFilled / 6) * 10);

  if (docFieldsFilled < 5) {
    missedSteps.push(
      isAr ? 'السجل التمريضي غير مكتمل.' : 'Clinical documentation chart was incomplete.'
    );
    recommendations.push(
      isAr
        ? 'أكمل جميع حقول التوثيق التمريضي (النظر، التسمّع، القرع، الجس، والانطباع السريري).'
        : 'Complete all structured assessment sections (Inspection, Auscultation, Percussion, Palpation, and Clinical Impression) for clear interprofessional handoff.'
    );
  } else {
    strengths.push(
      isAr
        ? 'توثيق تمريضي منظم ومكتمل العناصر.'
        : 'Completed thorough, structured nursing documentation.'
    );
  }

  const totalScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        sequenceScore +
          locationScore +
          toolScore +
          findingsScore +
          safetyScore +
          documentationScore
      )
    )
  );

  if (recommendations.length === 0) {
    recommendations.push(
      isAr
        ? 'أداء سريري متميز. جرّب الحالات الأكثر تعقيداً في وضع الاختبار.'
        : 'Excellent clinical reasoning and technique. Challenge yourself with higher-acuity cases in Examination Mode.'
    );
  }

  return {
    totalScore,
    sequenceScore: Math.round(sequenceScore),
    locationCoverageScore: Math.round(locationScore),
    toolTechniqueScore: Math.round(toolScore),
    findingsAccuracyScore: Math.round(findingsScore),
    clinicalSafetyScore: Math.round(safetyScore),
    documentationScore: Math.round(documentationScore),
    mistakes,
    missedSteps,
    recommendations,
    strengths,
  };
}
