// MedVille World 3.0 — Phase 4.6 Task 4: Clinical Rotation Learning Paths (6 Rotations)
// Reuses ONLY existing verified IDs across Courses, Readings, Vocab DB, Comm Scenarios, 3D Scenes & NPC Encounters.
// All patient journeys are synthetic educational simulations—not real hospital records.

window.MEDVILLE_ROTATIONS = [
  {
    id: 'rotation-emergency-cardiovascular',
    code: 'ROTATION A',
    title: 'Emergency & Cardiovascular',
    zh: '急诊与心血管临床轮转',
    flagship: true,
    notice: 'Synthetic educational pathway linking ER, Radiology & Lab, and Cardiology Ward.',
    objectives: [
      'Open an urgent chest-pain interview and gather OPQRST details calmly.',
      'Execute closed-loop read-back for elevated high-sensitivity troponin.',
      'Deliver a concise SBAR handover addressing orthopnea, fluid balance, and allergies.'
    ],
    vocabIds: ['med-chest-pain', 'med-dyspnea', 'med-diaphoresis', 'med-troponin', 'med-ecg', 'med-read-back'],
    courseIds: ['u1', 'u2', 'u3'],
    readingIds: ['rd-beg-01', 'rd-int-01'],
    commIds: ['comm-greeting', 'comm-symptom-inquiry', 'comm-emergency-comm'],
    scenes: ['er', 'lab', 'ward'],
    encounterNpcIds: ['er-patient', 'lab-drwu', 'wd-nurse'],
    debrief: 'Verify plain-language explanations, allergy reactions, exact critical numbers, and structured SBAR urgency.'
  },
  {
    id: 'rotation-medication-safety',
    code: 'ROTATION B',
    title: 'Medication Safety',
    zh: '用药安全与处方核对轮转',
    flagship: false,
    notice: 'Synthetic pharmacy workflow emphasizing ISMP error prevention.',
    objectives: [
      'Spot unsafe handwritten abbreviations (U, QD, IU) and rewrite orders in full.',
      'Clarify specific drug allergy reactions before dispensing antibiotics.',
      'Use the teach-back method for safe discharge medication counseling.'
    ],
    vocabIds: ['med-dosage', 'med-prescription', 'med-adverse-effect', 'med-polypharmacy', 'med-high-alert-medication'],
    courseIds: ['u4', 'u5'],
    readingIds: ['rd-int-02'],
    commIds: ['comm-patient-history', 'comm-medication-instructions', 'comm-discharge-instructions'],
    scenes: ['pharmacy', 'ward'],
    encounterNpcIds: ['ph-pharmacist'],
    debrief: 'Double-check renal dosing, high-alert medications, and patient comprehension before discharge.'
  },
  {
    id: 'rotation-pediatrics',
    code: 'ROTATION C',
    title: 'Pediatrics',
    zh: '儿科问诊与家长沟通轮转',
    flagship: false,
    notice: 'Synthetic parent-centered pediatric fever consultation (British English NPC).',
    objectives: [
      'Empathize with worried parents while gently engaging young children.',
      'Assess hydration practically using wet diaper counts and oral intake.',
      'Explain weight-based liquid dosing and fever red flags in plain English.'
    ],
    vocabIds: ['med-pediatrics', 'med-fever', 'med-dehydration', 'med-ibuprofen', 'med-weight-based'],
    courseIds: ['u6', 'u7'],
    readingIds: ['rd-beg-02'],
    commIds: ['comm-greeting', 'comm-discharge-instructions'],
    scenes: ['peds'],
    encounterNpcIds: ['pd-drmaya'],
    debrief: 'Confirm parents know to use an oral syringe with weight-based doses and return for drowsiness or non-blanching rash.'
  },
  {
    id: 'rotation-perioperative-care',
    code: 'ROTATION D',
    title: 'Perioperative Care',
    zh: '围术期安全与手术核查轮转',
    flagship: false,
    notice: 'Synthetic operating-theatre team checklist inspired by WHO Time-Out.',
    objectives: [
      'Verify two patient identifiers, consent, and marked operative site before induction.',
      'Communicate known drug allergies and airway readiness proactively.',
      'Confirm prophylactic antibiotic timing and team situational awareness.'
    ],
    vocabIds: ['med-anesthesia', 'med-informed-consent-clinical', 'med-aseptic-technique', 'med-antibiotic'],
    courseIds: ['u8', 'u9'],
    readingIds: ['rd-int-03'],
    commIds: ['comm-physical-exam', 'comm-emergency-comm'],
    scenes: ['or'],
    encounterNpcIds: ['or-drpark'],
    debrief: 'Every team member should verbally confirm identity, allergies, imaging, and sterile readiness prior to incision.'
  },
  {
    id: 'rotation-maternal-care',
    code: 'ROTATION E',
    title: 'Maternal Care',
    zh: '产科问诊与产程评估轮转',
    flagship: false,
    notice: 'Synthetic obstetric triage conversation (British English NPC).',
    objectives: [
      'Clarify contraction frequency, duration, and onset without intimidating jargon.',
      'Screen gently for rupture of membranes and fluid color.',
      'Explain fetal heart monitoring and urgent obstetric red flags clearly.'
    ],
    vocabIds: ['med-active-listening', 'med-plain-language', 'med-empathy', 'med-safety-netting'],
    courseIds: ['u10'],
    readingIds: ['rd-beg-03'],
    commIds: ['comm-symptom-inquiry', 'comm-diagnostic-explanation'],
    scenes: ['obgyn'],
    encounterNpcIds: ['ob-elena'],
    debrief: 'Reassure expectant mothers warmly and document contraction timing, fluid status, and fetal movements.'
  },
  {
    id: 'rotation-professional-communication',
    code: 'ROTATION F',
    title: 'Professional Communication',
    zh: '学术答辩与职场沟通轮转',
    flagship: false,
    notice: 'Combines conference Q&A defense with everyday hospital shift conversations.',
    objectives: [
      'Respond politely to reviewer questions about modest sample size and confounding.',
      'Distinguish statistical significance (p-value) from real clinical impact.',
      'Navigate everyday workplace shifts, breaks, and team rapport naturally.'
    ],
    vocabIds: ['med-rct', 'med-p-value', 'med-confidence-interval', 'med-confounder', 'med-on-call'],
    courseIds: ['u11', 'u12'],
    readingIds: ['rd-adv-01', 'rd-adv-02'],
    commIds: ['comm-diagnostic-explanation', 'comm-emergency-comm'],
    scenes: ['academic', 'cafe'],
    encounterNpcIds: ['ac-reviewer', 'cf-barista'],
    debrief: 'Balance scholarly humility in academic settings with warm, supportive collegial phrasing between shifts.'
  }
];
