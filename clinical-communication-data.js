// MedVille World 3.0 — Phase 3 Task 5: Clinical Communication Database (8 Core Scenarios)
// Reuses existing NPC IDs (data.js) and links directly to MEDVILLE_VOCAB_DB terms.

window.MEDVILLE_COMM_SCENARIOS = [
  {
    id: 'comm-greeting', title: 'Greeting', zh: '医患问候与身份确认',
    scene: 'er', npcId: 'er-patient',
    goal: 'Introduce yourself warmly, confirm patient identity, and set a calm tone.',
    keyVocabIds: ['med-chief-complaint', 'med-empathy'],
    dialogue: [
      { sp: 'Doctor', en: 'Good morning. My name is Dr. Lin. Could you please confirm your full name and date of birth?', zh: '早上好，我是林医生。请您确认一下姓名和出生日期好吗？' },
      { sp: 'Patient', en: 'Good morning, doctor. I’m Robert Chen, born May 12, 1964.', zh: '早上好，医生。我叫陈罗伯特，1964 年 5 月 12 日出生。' }
    ],
    roleplay: {
      npcPrompt: 'Hello… is it my turn? I am a bit nervous about what is going on.',
      task: 'Introduce yourself politely, confirm his name/date of birth, and invite him to share his concern.',
      modelReply: 'Good morning, Mr. Chen. My name is Dr. Lin, and I will look after you today. Could you confirm your date of birth and tell me what brought you in?',
      keywords: ['name', 'dr', 'doctor', 'birth', 'confirm', 'morning', 'bring', 'help'],
      npcFollowup: 'Thank you, Dr. Lin—that puts me at ease. I am Robert Chen, born May 12th, 1964.'
    },
    practice: {
      prompt: 'Patient looks nervous entering Bay 3. Choose the warmest, clearest opening:',
      opts: [
        'Good morning. I’m Dr. Lin, and I’ll be looking after you today. What brings you in?',
        'Sit down and tell me fast.',
        'Next patient, chart please.'
      ],
      ans: 0,
      exp: 'A warm introduction paired with an open-ended question immediately builds trust.'
    }
  },
  {
    id: 'comm-patient-history', title: 'Patient History', zh: '病史采集与过敏筛查',
    scene: 'er', npcId: 'er-patient',
    goal: 'Ask focused questions about past medical history, medications, and allergies.',
    keyVocabIds: ['med-hypertension', 'med-prescription', 'med-adverse-effect'],
    dialogue: [
      { sp: 'Doctor', en: 'Do you take any regular medications, and are you allergic to any drugs?', zh: '您平时规律服药吗？对任何药物过敏吗？' },
      { sp: 'Patient', en: 'I take a blood pressure pill daily, and penicillin gives me hives.', zh: '我每天吃降压药，青霉素会让我起风团。' }
    ],
    roleplay: {
      npcPrompt: 'I take a little pill for blood pressure, and I think penicillin bothers me.',
      task: 'Ask about his daily medications and clarify the exact allergic reaction to penicillin.',
      modelReply: 'Thank you for letting me know. What kind of reaction do you get with penicillin—for example, a rash, hives, or trouble breathing?',
      keywords: ['reaction', 'hives', 'rash', 'breath', 'allerg', 'penicillin', 'med'],
      npcFollowup: 'I got itchy red hives all over my arms a few years ago—no trouble breathing.'
    },
    practice: {
      prompt: 'The patient says “I’m allergic to penicillin.” What follow-up is safest?',
      opts: [
        'What kind of reaction do you get when you take penicillin?',
        'Are you sure?',
        'Okay, I will prescribe penicillin anyway.'
      ],
      ans: 0,
      exp: 'Clarifying the exact reaction (rash, hives, airway swelling) is essential for medication safety.'
    }
  },
  {
    id: 'comm-symptom-inquiry', title: 'Symptom Inquiry', zh: '症状询问（部位/性质/放射）',
    scene: 'er', npcId: 'er-patient',
    goal: 'Clarify location, onset, character, radiation, and severity of symptoms.',
    keyVocabIds: ['med-chest-pain', 'med-diaphoresis', 'med-dyspnea'],
    dialogue: [
      { sp: 'Doctor', en: 'Where exactly do you feel the pain, and does it spread anywhere else?', zh: '您具体在哪里感到疼痛？会放射到其他地方吗？' },
      { sp: 'Patient', en: 'It feels like heavy pressure right here in my chest, going down my left arm.', zh: '胸口正中像压着重物一样闷痛，还向左臂放射。' }
    ],
    roleplay: {
      npcPrompt: 'My chest just feels awful… I cannot really describe it well.',
      task: 'Ask about onset, character/severity (0–10), and whether the pain spreads.',
      modelReply: 'When did the chest pain start, how severe is it from 0 to 10, and does it spread to your arm or jaw?',
      keywords: ['when', 'start', 'spread', 'radiate', 'arm', 'jaw', '10', 'severe', 'feel'],
      npcFollowup: 'It started 30 minutes ago while walking. About a 7 out of 10, spreading down my left arm.'
    },
    practice: {
      prompt: 'Patient says “My stomach hurts.” Which question clarifies the exact site?',
      opts: [
        'Can you point to where the pain hurts most, and when did it start?',
        'Do you have stomach ache?',
        'Please wait until tomorrow.'
      ],
      ans: 0,
      exp: 'Asking the patient to point locates the exact quadrant while clarifying onset.'
    }
  },
  {
    id: 'comm-physical-exam', title: 'Physical Examination', zh: '体格检查口令与配合',
    scene: 'ward', npcId: 'wd-nurse',
    goal: 'Explain each examination step briefly before touching the patient.',
    keyVocabIds: ['med-stethoscope', 'med-auscultation', 'med-respiration'],
    dialogue: [
      { sp: 'Doctor', en: 'I’m going to listen to your chest now. Please take a deep breath in and let it out slowly.', zh: '我现在要听诊您的胸部，请深吸一口气，再慢慢呼出。' },
      { sp: 'Patient', en: 'Okay, doctor. Should I breathe through my mouth?', zh: '好的医生，要用嘴呼吸吗？' }
    ],
    roleplay: {
      npcPrompt: 'We are ready at the bedside—please explain before examining the patient.',
      task: 'Tell the patient clearly that you will listen to their chest and coach them how to breathe.',
      modelReply: 'I am going to listen to your chest now. Please take a deep breath in through your mouth and let it out slowly.',
      keywords: ['listen', 'chest', 'deep', 'breath', 'slow', 'mouth'],
      npcFollowup: 'Great coaching—the patient relaxed immediately and followed the breathing cues cleanly.'
    },
    practice: {
      prompt: 'How do you politely prepare a patient before checking blood pressure?',
      opts: [
        'Please rest your arm on the table; this cuff will squeeze gently for a moment.',
        'Arm out now.',
        'Don’t talk or move.'
      ],
      ans: 0,
      exp: 'Warning about gentle squeezing reduces surprise and supports an accurate reading.'
    }
  },
  {
    id: 'comm-diagnostic-explanation', title: 'Diagnostic Explanation', zh: '解释检查项目与流程',
    scene: 'lab', npcId: 'lab-drwu',
    goal: 'Explain ECG, blood tests, and imaging in calm, plain language.',
    keyVocabIds: ['med-troponin', 'med-venipuncture', 'med-oxygen-saturation'],
    dialogue: [
      { sp: 'Doctor', en: 'We’d like to do an ECG and a quick blood test to check your heart safely.', zh: '我们想为您做心电图和一次快速抽血检查，确认心脏情况。' },
      { sp: 'Patient', en: 'Will the blood test hurt?', zh: '抽血会疼吗？' }
    ],
    roleplay: {
      npcPrompt: 'Dr. Wu here—the patient asked why we need another blood test today.',
      task: 'Explain in plain English that the blood test checks heart-muscle strain (no heavy jargon).',
      modelReply: 'This quick blood test checks for proteins that tell us if your heart muscle has been under extra stress.',
      keywords: ['blood', 'heart', 'muscle', 'protein', 'stress', 'check', 'quick'],
      npcFollowup: 'Clear explanation! The patient thanked us and consented calmly to the venipuncture.'
    },
    practice: {
      prompt: 'Patient asks “Why do I need a blood test?” Choose the clearest plain-language answer:',
      opts: [
        'It checks for proteins that tell us if your heart muscle has been under stress.',
        'To measure acute myocardial infarction biomarkers STAT.',
        'Hospital rule.'
      ],
      ans: 0,
      exp: 'Translating “troponin” into plain language reduces anxiety and improves understanding.'
    }
  },
  {
    id: 'comm-medication-instructions', title: 'Medication Instructions', zh: '用药指导与安全核对',
    scene: 'pharmacy', npcId: 'ph-pharmacist',
    goal: 'Explain dose, frequency, route, and safety precautions clearly.',
    keyVocabIds: ['med-dosage', 'med-prescription', 'med-adverse-effect'],
    dialogue: [
      { sp: 'Pharmacist', en: 'Take one tablet twice daily after meals, and do not exceed the recommended dose.', zh: '每日两次，每次一片，饭后服用，请勿超过推荐剂量。' },
      { sp: 'Patient', en: 'What should I do if I notice a rash?', zh: '如果我起了皮疹怎么办？' }
    ],
    roleplay: {
      npcPrompt: 'Hi! Could you counsel this patient clearly on how to take their new tablet safely?',
      task: 'State the dose, frequency, timing with meals, and what warning sign warrants stopping/calling.',
      modelReply: 'Take one tablet twice daily after meals. Stop and call us right away if you notice a rash or swelling.',
      keywords: ['one', 'tablet', 'twice', 'daily', 'meal', 'food', 'rash', 'call', 'stop'],
      npcFollowup: 'Dr. Park nods: “Spot-on counseling—clear, safe, and free of confusing abbreviations.”'
    },
    practice: {
      prompt: 'Which handwritten order is safest according to ISMP guidelines?',
      opts: [
        '6 units of insulin daily',
        '6 U of insulin QD',
        '6 IU insulin q.d.'
      ],
      ans: 0,
      exp: 'Always write “units” and “daily” in full to prevent tenfold dosing errors.'
    }
  },
  {
    id: 'comm-discharge-instructions', title: 'Discharge Instructions', zh: '出院指导与红旗征',
    scene: 'ward', npcId: 'wd-nurse',
    goal: 'Outline home recovery, red-flag return signs, and follow-up clearly.',
    keyVocabIds: ['med-discharge', 'med-empathy', 'med-fever'],
    dialogue: [
      { sp: 'Nurse', en: 'Please come back right away if your breathing gets harder or your fever returns.', zh: '如果呼吸困难加重或再次发热，请立刻返院就诊。' },
      { sp: 'Patient', en: 'Thank you, I’ll keep the discharge sheet on my fridge.', zh: '谢谢，我会把出院指导贴在冰箱上。' }
    ],
    roleplay: {
      npcPrompt: 'Before the patient leaves, let us confirm they know when to return urgently.',
      task: 'Give at least two red-flag symptoms and use teach-back to check understanding.',
      modelReply: 'Please come back immediately if your breathing gets harder or your fever returns. Could you repeat those warning signs in your own words?',
      keywords: ['return', 'come back', 'breath', 'fever', 'warning', 'own words', 'repeat'],
      npcFollowup: 'The patient repeats both red flags accurately—safe discharge complete!'
    },
    practice: {
      prompt: 'Best way to confirm a patient understood discharge instructions?',
      opts: [
        'Could you tell me in your own words which warning signs mean you should return?',
        'Any questions? Okay bye.',
        'Read page 12 at home.'
      ],
      ans: 0,
      exp: 'Teach-back checks real comprehension rather than assuming a “yes”.'
    }
  },
  {
    id: 'comm-emergency-comm', title: 'Emergency Communication', zh: '急诊抢救与 SBAR 交接',
    scene: 'er', npcId: 'lab-drwu',
    goal: 'Communicate urgent findings concisely using SBAR and closed-loop read-back.',
    keyVocabIds: ['med-read-back', 'med-triage', 'med-crash-cart'],
    dialogue: [
      { sp: 'Doctor', en: 'Read-back: Mr. Chen, Bay 3, high-sensitivity troponin I is elevated at 412 ng/L.', zh: '复述确认：3 号床陈先生，高敏肌钙蛋白 I 升高至 412 ng/L。' },
      { sp: 'Lab Physician', en: 'Confirmed. Thank you for reading back promptly.', zh: '确认无误，感谢您及时复述。' }
    ],
    roleplay: {
      npcPrompt: 'Critical value callback from Lab: Mr. Chen in Bay 3 has a troponin I of 412 ng/L.',
      task: 'Perform a closed-loop read-back repeating patient name, bed, test name, and exact number.',
      modelReply: 'Read-back: Mr. Chen in Bay 3, high-sensitivity troponin I is 412 ng/L. Please confirm.',
      keywords: ['read', 'chen', 'bay 3', 'troponin', '412', 'confirm'],
      npcFollowup: 'Dr. David Wu: “Confirmed! Exact value read back clearly—great patient safety habit.”'
    },
    practice: {
      prompt: 'Which element comes FIRST in a concise SBAR handover?',
      opts: [
        'Situation — patient name, bed number, and urgent problem right now',
        'Long childhood story',
        'Billing code'
      ],
      ans: 0,
      exp: 'Leading with Situation alerts the receiving clinician immediately.'
    }
  }
];
