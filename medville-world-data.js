// MedVille World 2.0 — Unified World, NPC Profiles, Missions, Inventory, Bulletin & i18n Data
// Layered cleanly on top of MEDVERSE_DATA so all content shares consistent IDs.

window.MEDVILLE_WORLD = {
  i18n: {
    zh: {
      brandSub: '医学英语虚拟世界',
      navWorld: '世界',
      navLearn: '课程',
      navPractice: '练习',
      navLibrary: '词库',
      navProgress: '进度',
      welcomeKicker: '新班次 · 沉浸式医学世界',
      welcomeTitle: '欢迎来到默医镇 MedVille',
      welcomeDesc: '新手 3 步：① 点击任意 3D 建筑进入科室（先去急诊科领工牌、看患者 Mr. Chen）→ ② 点设备或医生听地道发音并收藏生词 → ③ 去「练习 / 进度」巩固复习。',
      enterWorld: '进入 MedVille →',
      continueTask: '继续上次任务',
      openBulletin: '今日医学公告',
      shiftLabel: '今日值班',
      storylineLabel: '主线病例',
      sideLabel: '支线科室',
      dailyLabel: '每日活动',
      inventoryLabel: '随身物品',
      mapLabel: '园区地图',
      modeImmersion: '全英沉浸',
      modeGuided: '引导模式',
      modeBilingual: '双语对照',
      labelsShow: '标签: 常显',
      labelsHover: '标签: 悬停',
      labelsHide: '标签: 隐藏',
      collapseLeft: '收起',
      expandLeft: '地图/任务',
      collapseRight: '收起',
      expandRight: '卡片',
      plaza: '← 广场',
      non3d: '2D 列表',
      view3d: '3D 视图',
      day: '晴昼',
      sunset: '黄昏',
      night: '夜班',
      orbit: '自由',
      top: '俯视',
      follow: '跟随',
      clickTip: '点击物品或人物学习 · 拖动旋转 · 滚轮缩放 · 点击句子里的任意单词查词',
      interactionTitle: '点击场景中的物品或人物',
      interactionDesc: '开启四层学习卡片（识别 → 理解 → 应用 → 练习），或点击对话中的任意单词/医学短语。',
      listen: '朗读',
      slow: '0.75× 慢速',
      fast: '1.15× 较快',
      repeat: '重播',
      hideSub: '隐藏字幕',
      showSub: '显示字幕',
      showZh: '显示中文',
      hideZh: '隐藏中文',
      save: '加入复习',
      saved: '已收藏',
      learnSubAcademy: '课程单元 (18)',
      learnSubAnatomy: '3D 解剖实验室',
      practiceGuided: '引导式病例练习',
      practiceVoice: '语音与口语表达',
      practiceNote: '说明：Guided Practice 为固定病例脚本训练；Voice Practice 支持浏览器实时语音识别（SpeechRecognition）与概念核对，不会伪造 AI 六维评分。',
      onboardingTitle: '欢迎来到 MedVille 医学英语世界',
      onboardingSub: '请选择界面语言与学习辅助模式（可随时在顶部切换）',
      roleLabel: '你的医疗背景',
      levelLabel: '当前英语水平',
      langModeLabel: '学习辅助模式',
      uiLangLabel: '界面语言',
      startShift: '开始值班 →',
      skip: '跳过直接进入',
      disclaimer: '教学声明：本平台所有病例、检验值与公告示例均为虚拟教学内容，仅用于医学英语学习，不构成临床诊疗或用药建议。',
      progressEmpty: '暂无记录 — 先去 3D 医院完成你的第一次探索或病例练习吧！',
      realStudyTime: '真实活跃时长',
      todaysGoal: '今日目标',
      unassessed: '未测定',
      learningCardKicker: '学习卡片'
    },
    en: {
      brandSub: 'Medical English World',
      navWorld: 'World',
      navLearn: 'Learn',
      navPractice: 'Practice',
      navLibrary: 'Library',
      navProgress: 'Progress',
      welcomeKicker: 'NEW SHIFT · IMMERSIVE WORLD',
      welcomeTitle: 'Welcome to MedVille',
      welcomeDesc: 'Your hospital shift is about to begin. Collect your badge and meet your first patient, Mr. Chen, in the Emergency Department.',
      enterWorld: 'Enter MedVille →',
      continueTask: 'Continue Shift',
      openBulletin: 'Daily Bulletin',
      shiftLabel: "Today's Shift",
      storylineLabel: 'Main Storyline',
      sideLabel: 'Side Missions',
      dailyLabel: 'Daily Activities',
      inventoryLabel: 'Inventory',
      mapLabel: 'Campus Map',
      modeImmersion: 'Immersion',
      modeGuided: 'Guided',
      modeBilingual: 'Bilingual',
      labelsShow: 'Labels: On',
      labelsHover: 'Labels: Hover',
      labelsHide: 'Labels: Off',
      collapseLeft: 'Hide',
      expandLeft: 'Map/Tasks',
      collapseRight: 'Hide',
      expandRight: 'Card',
      plaza: '← Plaza',
      non3d: '2D List',
      view3d: '3D View',
      day: 'Day',
      sunset: 'Sunset',
      night: 'Night',
      orbit: 'Orbit',
      top: 'Top',
      follow: 'Follow',
      clickTip: 'Click objects or NPCs to learn · Drag to orbit · Scroll to zoom · Click any word inside dialogue',
      interactionTitle: 'Click any item or person',
      interactionDesc: 'Open a 4-layer learning card (Recognition → Understanding → Application → Practice), or tap any word/phrase inside dialogue.',
      listen: 'Listen',
      slow: '0.75× Slow',
      fast: '1.15× Fast',
      repeat: 'Repeat',
      hideSub: 'Hide Subtitles',
      showSub: 'Show Subtitles',
      showZh: 'Show 中文',
      hideZh: 'Hide 中文',
      save: 'Add to Review',
      saved: 'Saved',
      learnSubAcademy: 'Academy Units (12)',
      learnSubAnatomy: '3D Anatomy Lab',
      practiceGuided: 'Guided Clinical Practice',
      practiceVoice: 'Voice & Speech Practice',
      practiceNote: 'Note: Guided Practice uses fixed clinical scripts for transparent checklist feedback. Voice Practice uses real browser SpeechRecognition (where supported) without fabricated AI sub-scores.',
      onboardingTitle: 'Welcome to MedVille',
      onboardingSub: 'Choose your UI language and learning support mode (adjustable anytime in the top bar).',
      roleLabel: 'Medical Background',
      levelLabel: 'English Level',
      langModeLabel: 'Learning Support Mode',
      uiLangLabel: 'Interface Language',
      startShift: 'Start Shift →',
      skip: 'Skip for now',
      disclaimer: 'Educational notice: All cases, lab values, and bulletins are synthetic educational content for medical English learning only—not for clinical diagnosis or treatment.',
      progressEmpty: 'No records yet — explore the 3D hospital or complete a guided practice to start tracking.',
      realStudyTime: 'Active Study Time',
      todaysGoal: "Today's Goal",
      unassessed: 'Unassessed'
    }
  },

  // Multi-word medical phrases & key terms for the Clickable Word Interaction Engine
  phraseLexicon: {
    'severe chest pain': { pos: 'medical phrase', zh: '剧烈胸痛', def: 'Intense discomfort or pressure in the chest — always screen for cardiac red flags.', rel: ['chest tightness', 'substernal pain', 'angina'] },
    'chest pain': { pos: 'medical phrase', zh: '胸痛', def: 'Pain or discomfort located in the anterior thorax.', rel: ['chest tightness', 'dyspnea', 'diaphoresis'] },
    'chest discomfort': { pos: 'medical phrase', zh: '胸部不适', def: 'Broad patient description covering pain, pressure, squeezing, or fullness.', rel: ['chest pain', 'pressure'] },
    'short of breath': { pos: 'clinical expression', zh: '气短、喘不上气', def: 'Plain-language phrasing for dyspnea.', rel: ['dyspnea', 'breathlessness'] },
    'shortness of breath': { pos: 'clinical expression', zh: '呼吸困难 / 气短', def: 'Subjective sensation of uncomfortable or labored breathing.', rel: ['dyspnea', 'orthopnea'] },
    'left arm': { pos: 'anatomy phrase', zh: '左臂 / 左上肢', def: 'Classic site of radiation in acute coronary syndrome.', rel: ['radiation', 'jaw'] },
    'heavy pressure': { pos: 'symptom phrase', zh: '沉重压榨感', def: 'Classic visceral quality of myocardial ischemia.', rel: ['tightness', 'squeezing'] },
    'blood pressure': { pos: 'vital sign', zh: '血压 (BP)', def: 'Force of blood against arterial walls (systolic/diastolic mmHg).', rel: ['hypertension', 'hypotension'] },
    'critical value': { pos: 'safety term', zh: '危急值', def: 'Abnormal lab result indicating life-threatening risk requiring urgent read-back.', rel: ['read-back', 'troponin'] },
    'read back': { pos: 'safety action', zh: '口头复述确认', def: 'Closed-loop safety step: repeat exact patient ID and value aloud.', rel: ['critical value', 'handover'] },
    'read-back': { pos: 'safety action', zh: '口头复述确认', def: 'Closed-loop safety step: repeat exact patient ID and value aloud.', rel: ['critical value', 'handover'] },
    'penicillin allergy': { pos: 'safety phrase', zh: '青霉素过敏', def: 'Always clarify the exact reaction (hives, rash, airway swelling).', rel: ['hives', 'urticaria'] },
    'extra pillows': { pos: 'clinical clue', zh: '额外的枕头', def: 'Patient-friendly way to ask about orthopnea.', rel: ['orthopnea', 'heart failure'] },
    'water pill': { pos: 'plain term', zh: '利尿药（通俗）', def: 'Patient-friendly term for diuretic.', rel: ['diuretic', 'edema'] },
    'blood thinner': { pos: 'plain term', zh: '抗凝药（通俗）', def: 'Patient-friendly term for anticoagulant.', rel: ['anticoagulant', 'INR'] },
    'time out': { pos: 'safety protocol', zh: '术前安全核查暂停', def: 'WHO mandatory pause before incision to verify identity, site, and allergies.', rel: ['surgical timeout', 'informed consent'] },
    'time-out': { pos: 'safety protocol', zh: '术前安全核查暂停', def: 'WHO mandatory pause before incision to verify identity, site, and allergies.', rel: ['surgical timeout', 'informed consent'] },
    'ear infection': { pos: 'plain term', zh: '中耳炎（通俗）', def: 'Plain-language term for otitis media.', rel: ['otitis media', 'otoscope'] },
    'water broke': { pos: 'plain term', zh: '破水（通俗）', def: 'Plain-language phrasing for rupture of membranes (ROM).', rel: ['rupture of membranes', 'contractions'] },
    'sample size': { pos: 'research term', zh: '样本量', def: 'Number of participants included in a clinical study.', rel: ['multicenter', 'generalizability'] },
    'reference range': { pos: 'lab term', zh: '参考范围', def: 'Expected normal interval for a laboratory measurement.', rel: ['elevated', 'within normal limits'] },
    'initial assessment': { pos: 'clinical phrase', zh: '初步评估', def: 'First structured evaluation of a patient upon arrival.', rel: ['triage', 'vital signs'] },
    'swap shifts': { pos: 'campus life', zh: '换班', def: 'Arrange to trade scheduled hospital duties with a colleague.', rel: ['on call', 'long shift'] },
    'on call': { pos: 'campus life', zh: '值班 / 备班', def: 'Assigned to be available for urgent hospital duties.', rel: ['swap shifts', 'handover'] },
    'troponin': { pos: 'biomarker', zh: '肌钙蛋白', def: 'Cardiac-specific protein released during myocardial injury.', rel: ['critical value', 'myocardial infarction'] },
    'elevated': { pos: 'lab adj', zh: '升高 / 偏高', def: 'Higher than the upper limit of the reference range.', rel: ['reference range', 'abnormal'] },
    'sweating': { pos: 'symptom', zh: '出汗 / 冷汗', def: 'Plain term for diaphoresis.', rel: ['diaphoresis', 'chest pain'] },
    'hives': { pos: 'symptom', zh: '风团 / 荨麻疹', def: 'Plain term for urticaria, common in allergic reactions.', rel: ['urticaria', 'allergy'] },
    'penicillin': { pos: 'drug', zh: '青霉素', def: 'Beta-lactam antibiotic; always verify allergy reaction type.', rel: ['allergy', 'hives'] },
    'contractions': { pos: 'obstetrics', zh: '宫缩', def: 'Rhythmic tightening of the uterus during labor.', rel: ['fetal heart', 'water broke'] },
    'fever': { pos: 'symptom', zh: '发烧', def: 'Elevated body temperature (pyrexia).', rel: ['ibuprofen', 'red flags'] },
    'ibuprofen': { pos: 'drug', zh: '布洛芬', def: 'NSAID analgesic/antipyretic; dose pediatrics strictly by weight.', rel: ['weight', 'analgesic'] },
    'weight': { pos: 'clinical term', zh: '体重', def: 'Essential for safe pediatric dosing (mg/kg) and heart failure monitoring.', rel: ['daily weight', 'diuretic'] },
    'pillows': { pos: 'clue', zh: '枕头', def: 'Used to quantify orthopnea severity at night.', rel: ['orthopnea', 'dyspnea'] },
    'bed': { pos: 'hospital noun', zh: '病床', def: 'Hospital bed / bay number used to identify patient location.', rel: ['bay 3', 'ward'] },
    'morning': { pos: 'time', zh: '早上 / 今晨', def: 'Common onset reference in history taking.', rel: ['onset', 'duration'] },
    'pain': { pos: 'symptom', zh: '疼痛', def: 'Ask location, onset, character, radiation, severity (0–10).', rel: ['OPQRST', 'analgesic'] },
    'doctor': { pos: 'role', zh: '医生', def: 'Licensed physician responsible for assessment and care.', rel: ['clinician', 'nurse'] },
    'ecg': { pos: 'test', zh: '心电图', def: 'Electrocardiogram recording electrical activity of the heart.', rel: ['troponin', 'chest pain'] },
    'breathless': { pos: 'symptom', zh: '气促 / 喘', def: 'Patient description meaning short of breath.', rel: ['dyspnea', 'oxygen'] },
    'allergies': { pos: 'safety', zh: '过敏史', def: 'Known drug, contrast, or food allergies (NKDA if none).', rel: ['wristband', 'hives'] },
    'modest': { pos: 'academic adj', zh: '有限的、适中的', def: 'Polite scholarly adjective describing a relatively small sample.', rel: ['sample size', 'warranted'] },
    'warranted': { pos: 'academic adj', zh: '有必要的', def: 'Justified or called for (e.g., “Further trials are warranted.”).', rel: ['multicenter', 'future'] },
    'respiratory distress': { pos: 'medical phrase', zh: '呼吸窘迫', def: 'Visible difficulty breathing requiring urgent airway and oxygenation assessment.', rel: ['dyspnea', 'tachypnea', 'hypoxia'], register: 'clinical' },
    'systolic': { pos: 'physiology adj', zh: '收缩压（高压）', def: 'Peak arterial pressure when the heart ventricles contract.', rel: ['diastolic', 'blood pressure'], register: 'clinical' },
    'diastolic': { pos: 'physiology adj', zh: '舒张压（低压）', def: 'Baseline arterial pressure while the heart relaxes between beats.', rel: ['systolic', 'blood pressure'], register: 'clinical' },
    'tachycardia': { pos: 'medical term', zh: '心动过速', def: 'Resting adult heart rate above 100 beats per minute.', rel: ['tachypnea', 'ECG'], register: 'clinical' },
    'tachypnea': { pos: 'medical term', zh: '呼吸急促', def: 'Abnormally rapid breathing (> 20 breaths/min in resting adults).', rel: ['dyspnea', 'tachycardia'], register: 'clinical' },
    'acute': { pos: 'clinical adj', zh: '急性的', def: 'Sudden onset or short, severe course (contrast with chronic).', rel: ['chronic', 'onset'], register: 'clinical' },
    'chronic': { pos: 'clinical adj', zh: '慢性的', def: 'Developing slowly or lasting for months or longer.', rel: ['acute', 'history'], register: 'clinical' },
    'vital signs': { pos: 'medical phrase', zh: '生命体征', def: 'Core measurements: BP, HR, RR, temperature, and SpO₂.', rel: ['blood pressure', 'monitor'], register: 'clinical' }
  },

  // Emergency Department Flagship Object Tiers & Interactive Micro-Actions (World 2.1)
  erObjectActions: {
    'er-badge': {
      tier: 'MISSION',
      actionLabel: 'Check In on Shift',
      actionResult: 'Badge active — Emergency Physician role confirmed. Greet Mr. Chen in Bay 3!',
      producePrompt: 'Say how you introduce yourself to a patient:',
      produceModel: 'Good morning. My name is Dr. Lin, and I will be looking after you today.',
      produceKeywords: ['morning', 'name', 'dr', 'doctor', 'look after', 'help']
    },
    'er-patient': {
      tier: 'MISSION',
      actionLabel: 'Ask Focused HPI Question',
      actionResult: 'Mr. Chen: “It started 30 minutes ago while walking, and feels like heavy pressure going down my left arm.”',
      producePrompt: 'Ask about onset or radiation in plain English:',
      produceModel: 'When did the pain start, and does it spread to your arm or jaw?',
      produceKeywords: ['when', 'start', 'spread', 'radiate', 'arm', 'jaw', 'where']
    },
    'er-monitor': {
      tier: 'INTERACTIVE',
      actionLabel: 'Start Simulated ECG',
      actionResult: 'Simulated Teaching Reading: HR 98 bpm · BP 148/92 mmHg · SpO₂ 94% on room air (synthetic educational values only).',
      producePrompt: 'Report one vital sign clearly in English:',
      produceModel: 'Heart rate is 98, blood pressure is 148 over 92, and oxygen saturation is 94 percent.',
      produceKeywords: ['heart', 'blood pressure', 'oxygen', '98', '148', '94']
    },
    'er-allergy': {
      tier: 'MISSION',
      actionLabel: 'Confirm Penicillin Allergy Band',
      actionResult: 'Verified: Patient reports hives (urticaria) after penicillin. Red alert band confirmed.',
      producePrompt: 'Ask about the specific reaction to penicillin:',
      produceModel: 'What kind of reaction do you get when you take penicillin?',
      produceKeywords: ['reaction', 'hives', 'rash', 'penicillin', 'allerg']
    },
    'er-oxygen': {
      tier: 'INTERACTIVE',
      actionLabel: 'Review O₂ Therapy Instruction',
      actionResult: 'Patient-friendly phrasing: “This mask gives you extra oxygen to make breathing easier.”',
      producePrompt: 'Explain the oxygen mask gently:',
      produceModel: 'This mask will give you extra oxygen to help you breathe more comfortably.',
      produceKeywords: ['oxygen', 'mask', 'breath', 'help', 'comfort']
    },
    'er-steth': {
      tier: 'INTERACTIVE',
      actionLabel: 'Run Auscultation Prompt',
      actionResult: 'Remember to warm the diaphragm and explain before placing it on the chest.',
      producePrompt: 'Ask the patient to breathe during auscultation:',
      produceModel: 'I am going to listen to your chest. Please take a deep breath in and let it out slowly.',
      produceKeywords: ['listen', 'chest', 'deep breath', 'slowly']
    }
  },

  // Emergency Department Flagship 5-Stage Clinical Encounter (Phase 4: Mr. Chen)
  erEncounter: {
    npcId: 'er-patient',
    title: 'Mr. Chen · ER Shift Encounter',
    titleZh: 'Mr. Chen · 急诊连续接诊全流程',
    subtitle: 'Complete 5 authentic clinical stages from greeting to SBAR handover.',
    stages: [
      {
        id: 'enc_intro',
        step: 1,
        label: 'Greeting & ID Check',
        labelZh: '问候与身份核对',
        patientLine: 'Hello… thank you for coming quickly. I am Robert Chen, born May 14th, 1964.',
        prompt: 'How do you open the consultation and build rapport?',
        options: [
          {
            text: 'Good morning, Mr. Chen. I am Dr. Lin. Thank you for confirming your date of birth—can you tell me in your own words what brought you in?',
            ok: true,
            fb: 'Strong opening: polite introduction, identity check, and an open-ended question.'
          },
          {
            text: 'State your chief complaint immediately so we can rule out acute coronary syndrome.',
            ok: false,
            fb: 'Too abrupt and uses medical jargon ("acute coronary syndrome") that may alarm an anxious patient.'
          },
          {
            text: 'Sit back and wait—we will call you once the lab technician arrives.',
            ok: false,
            fb: 'Unsafe for chest pain—delayed initial assessment misses time-critical red flags.'
          }
        ]
      },
      {
        id: 'enc_opqrst',
        step: 2,
        label: 'OPQRST Chest Pain Inquiry',
        labelZh: 'OPQRST 胸痛问诊',
        patientLine: 'It started about thirty minutes ago while walking. It feels like heavy pressure right here, spreading down my left arm, and I broke out in a cold sweat.',
        prompt: 'What should you clarify next about his symptoms?',
        options: [
          {
            text: 'That sounds very uncomfortable. On a scale from 0 to 10, how severe is the pressure right now, and do you also feel short of breath or nauseous?',
            ok: true,
            fb: 'Empathy plus focused OPQRST severity (0–10) and key associated red-flag symptoms.'
          },
          {
            text: 'Did you eat anything spicy for breakfast today?',
            ok: false,
            fb: 'Prematurely anchors on benign reflux without assessing cardiac severity or dyspnea.'
          },
          {
            text: 'Ignore the arm pain; tell me if your knees hurt too.',
            ok: false,
            fb: 'Radiation to the left arm is a classic ACS warning sign and must not be dismissed.'
          }
        ]
      },
      {
        id: 'enc_allergy',
        step: 3,
        label: 'Allergy & Meds Check',
        labelZh: '过敏史与用药核查',
        patientLine: 'I take blood pressure pills every morning. Oh, and I had a bad reaction to penicillin years ago.',
        prompt: 'How do you safely verify his penicillin allergy?',
        options: [
          {
            text: 'Thank you for telling me. What exact reaction did you get after taking penicillin—for example, a rash, hives, or trouble breathing?',
            ok: true,
            fb: 'Best practice: always clarify the specific reaction type before documenting allergy alerts.'
          },
          {
            text: 'Okay, I will skip asking details and just note "no allergies."',
            ok: false,
            fb: 'Dangerous documentation error—never ignore or overwrite a reported drug allergy.'
          },
          {
            text: 'Do you remember the chemical half-life of your antihypertensive?',
            ok: false,
            fb: 'Unnecessary jargon—patients should be asked the plain name and schedule of pills.'
          }
        ]
      },
      {
        id: 'enc_explain',
        step: 4,
        label: 'Explain Next Steps',
        labelZh: '通俗解释检查与吸氧',
        patientLine: 'Wait—are you going to run tests on me? What is that mask for?',
        prompt: 'Explain the ECG, troponin blood test, and oxygen mask in plain language:',
        options: [
          {
            text: 'We are going to do a quick heart tracing called an ECG and a blood test to check your heart muscle. This mask gives you extra oxygen to help you breathe comfortably.',
            ok: true,
            fb: 'Clear plain language that reduces anxiety and explains every immediate action.'
          },
          {
            text: 'We need urgent serial high-sensitivity troponin assays and 12-lead ST-segment monitoring.',
            ok: false,
            fb: 'Accurate medically, but heavy jargon creates fear instead of reassurance.'
          },
          {
            text: 'Just put the mask on and stop asking questions for now.',
            ok: false,
            fb: 'Dismissive—always explain procedures calmly so the patient consents and feels safe.'
          }
        ]
      },
      {
        id: 'enc_sbar',
        step: 5,
        label: 'SBAR Handover',
        labelZh: 'SBAR 结构化交班',
        patientLine: 'Nurse Miller joins Bay 3: “Doctor, could you give me a quick handover so I can coordinate with Lab and Cardiology?”',
        prompt: 'Choose the clearest SBAR summary for the care team:',
        options: [
          {
            text: 'Mr. Chen, 62, Bay 3, has 30 minutes of heavy substernal pressure radiating to his left arm with diaphoresis. BP 148/92, HR 98, SpO₂ 94%; penicillin allergy causing hives. Please confirm the urgent troponin callback with Dr. Wu.',
            ok: true,
            fb: 'Crisp SBAR: Situation, Background/vitals, Allergy safety, and a specific Action/Request.'
          },
          {
            text: 'He looks kind of stressed and has been here for a little while. Maybe check his blood sometime.',
            ok: false,
            fb: 'Vague and omits patient ID, vital signs, allergy safety, and clear urgency.'
          },
          {
            text: 'I will tell you everything about his engineering career before mentioning his chest pain.',
            ok: false,
            fb: 'Leads with non-essential details instead of urgent clinical facts first.'
          }
        ]
      }
    ]
  },

  // Multi-Department Flagship Clinical Encounters (Phase 4B: Lab, Pharmacy & Pediatrics)
  npcEncounters: {
    'lab-drwu': {
      npcId: 'lab-drwu',
      title: 'Dr. Wu · Critical Lab Value Callback',
      titleZh: 'Dr. Wu · 检验危急值复述与排查流程',
      subtitle: 'Complete 4 safety-critical stages from answering the lab call to imaging plan.',
      nextRoom: 'ward',
      nextLabel: '→ Cardiology Ward (SBAR)',
      stages: [
        {
          id: 'lab_enc_1', step: 1,
          label: 'Receive Critical Callback', labelZh: '接听危急值电话',
          patientLine: 'Hello, this is Dr. David Wu in Radiology and Lab. I have a critical value for Mr. Robert Chen in ER Bay 3.',
          prompt: 'How do you respond professionally to initiate a safe callback?',
          options: [
            { text: 'Speaking—thank you for calling, Dr. Wu. I am ready to write down and read back the result for Mr. Chen in Bay 3.', ok: true, fb: 'Excellent safety habit: confirm patient identity and prepare for closed-loop read-back.' },
            { text: 'Just text me the number later when I am less busy.', ok: false, fb: 'Unsafe—critical values require immediate live verbal confirmation and read-back.' },
            { text: 'Tell the nurse instead; I do not take lab calls.', ok: false, fb: 'Delays urgent action on potentially life-threatening results.' }
          ]
        },
        {
          id: 'lab_enc_2', step: 2,
          label: 'Closed-Loop Read-Back', labelZh: '闭环复述核对',
          patientLine: 'High-sensitivity troponin I is critically elevated at 412 nanograms per liter. Please repeat the exact value back.',
          prompt: 'Choose the safest closed-loop read-back:',
          options: [
            { text: 'Read-back: Mr. Robert Chen, Bay 3—high-sensitivity troponin I is 412 nanograms per liter. Please confirm.', ok: true, fb: 'Exact read-back including patient name, bed, test name, value, and units.' },
            { text: 'Got it, troponin is high. Bye.', ok: false, fb: 'Missing exact number, units, and patient ID—fails read-back safety standards.' },
            { text: 'Okay, roughly four hundred something.', ok: false, fb: 'Never approximate a critical laboratory value.' }
          ]
        },
        {
          id: 'lab_enc_3', step: 3,
          label: 'Check Reference Range & Trend', labelZh: '核对参考范围与动态趋势',
          patientLine: 'Confirmed. Our upper reference limit is 14 nanograms per liter. Will you order a repeat trend?',
          prompt: 'How do you interpret this finding and plan follow-up?',
          options: [
            { text: 'Yes—this is markedly above the reference range. We will order a serial troponin and repeat ECG while consulting Cardiology.', ok: true, fb: 'Correct clinical phrasing: compares against reference range and orders serial monitoring.' },
            { text: 'No need, one high number means we should discharge him.', ok: false, fb: 'Dangerous—an acutely elevated troponin requires urgent evaluation, never discharge.' },
            { text: 'That looks totally normal to me.', ok: false, fb: '412 ng/L is nearly thirty times the upper reference limit of 14 ng/L.' }
          ]
        },
        {
          id: 'lab_enc_4', step: 4,
          label: 'Verify Renal Function for Contrast', labelZh: '造影前核查肾功能',
          patientLine: 'If you plan a CT angiography next, please check his kidney function and contrast allergy history first.',
          prompt: 'Choose the safest imaging-prep statement:',
          options: [
            { text: 'Good reminder—I will verify his latest eGFR, creatinine, and prior contrast reactions before scheduling CT angiography.', ok: true, fb: 'Best practice: always screen renal function and contrast allergies prior to IV contrast.' },
            { text: 'Skip the labs and send him straight into the scanner.', ok: false, fb: 'Risks contrast-associated acute kidney injury or severe allergic reaction.' },
            { text: 'Penicillin allergy definitely means we never check kidney tests.', ok: false, fb: 'Confuses separate safety checks—renal clearance must still be verified.' }
          ]
        }
      ]
    },
    'ph-pharmacist': {
      npcId: 'ph-pharmacist',
      title: 'Dr. Park · Medication Safety & Discharge Rx',
      titleZh: 'Dr. Park · 用药安全与出院处方核对',
      subtitle: 'Complete 4 medication-safety stages preventing dosing errors and clarifying allergies.',
      nextRoom: 'peds',
      nextLabel: '→ Pediatrics Clinic',
      stages: [
        {
          id: 'ph_enc_1', step: 1,
          label: 'Spot Unsafe Abbreviations', labelZh: '识别禁用危险缩写',
          patientLine: 'Hi, I am Dr. Hannah Park. This draft note reads “6 U insulin QD.” Why should we rewrite it?',
          prompt: 'Pick the clearest, safest rewritten order:',
          options: [
            { text: 'Write “6 units of insulin daily” in full so “U” is never misread as a zero and “QD” is never misread as four times daily.', ok: true, fb: 'Follows ISMP safety standards preventing tenfold insulin overdoses.' },
            { text: 'Change it to “6 IU q.d.” so it looks more academic.', ok: false, fb: '“IU” can be misread as “IV” and “q.d.” remains error-prone.' },
            { text: 'Leave it as written—everyone knows what it means.', ok: false, fb: 'Unsafe assumption that repeatedly causes serious hospital medication errors.' }
          ]
        },
        {
          id: 'ph_enc_2', step: 2,
          label: 'Clarify Penicillin Allergy', labelZh: '核实青霉素过敏反应',
          patientLine: 'The patient’s chart lists a penicillin allergy. Before approving antibiotics, what should we confirm?',
          prompt: 'Choose the best safety question for Dr. Park and the patient:',
          options: [
            { text: 'Ask what specific reaction occurred, how soon after taking it, and confirm whether any hives or airway swelling developed.', ok: true, fb: 'Accurate allergy phenotyping protects safety while avoiding unnecessary broad-spectrum drugs.' },
            { text: 'Ignore the red wristband and approve amoxicillin immediately.', ok: false, fb: 'Unacceptable risk of severe allergic reaction or anaphylaxis.' },
            { text: 'Ask if his neighbor is also allergic to penicillin.', ok: false, fb: 'Irrelevant—verify the patient’s own documented reaction history.' }
          ]
        },
        {
          id: 'ph_enc_3', step: 3,
          label: 'Weight & Renal Dose Check', labelZh: '核对肾功能与高警示药剂量',
          patientLine: 'His eGFR dropped slightly overnight. Should we double-check any high-alert medications?',
          prompt: 'Select the safest collaborative pharmacy response:',
          options: [
            { text: 'Yes—let us complete an independent double-check and adjust renally cleared doses based on his updated eGFR.', ok: true, fb: 'Strong interdisciplinary teamwork: protects patients receiving high-alert medications.' },
            { text: 'Double every dose so it works faster.', ok: false, fb: 'Dangerous—reduced renal clearance causes drug accumulation and toxicity.' },
            { text: 'Skip the check to save five minutes.', ok: false, fb: 'High-alert drugs always require careful verification.' }
          ]
        },
        {
          id: 'ph_enc_4', step: 4,
          label: 'Discharge Counseling & Teach-Back', labelZh: '出院用药宣教与回授法',
          patientLine: 'Mr. Chen is ready for home medications. How will you confirm he understands his new prescription?',
          prompt: 'Choose the clearest teach-back instruction:',
          options: [
            { text: 'Take one tablet daily after food. Could you tell me in your own words when you will take it and which side effects mean you should call us?', ok: true, fb: 'Plain language paired with teach-back confirms real understanding before going home.' },
            { text: 'Sign here and read the tiny leaflet on the bus.', ok: false, fb: 'Passive handoff misses dosing misunderstandings and lowers adherence.' },
            { text: 'Just stop taking it whenever you feel tired of pills.', ok: false, fb: 'Never advise stopping essential cardiac or blood-pressure therapy without review.' }
          ]
        }
      ]
    },
    'pd-drmaya': {
      npcId: 'pd-drmaya',
      title: 'Dr. Patel · Pediatric Fever Consultation',
      titleZh: 'Dr. Patel · 儿科发热与家长安抚接诊',
      subtitle: 'Practice 4 warm, parent-centered British English stages covering dosing and red flags.',
      nextRoom: 'obgyn',
      nextLabel: '→ OB/GYN Suite',
      stages: [
        {
          id: 'pd_enc_1', step: 1,
          label: 'Reassure an Anxious Parent', labelZh: '安抚焦虑家长',
          patientLine: 'Hello, I am Dr. Maya Patel. Little Leo’s mother is very worried because he woke up with a fever of 38.6 degrees.',
          prompt: 'How do you greet and reassure the parent first?',
          options: [
            { text: 'I can see how worried you are—you did the right thing bringing him in. Let us take a gentle look at Leo together.', ok: true, fb: 'Warm empathy builds immediate trust with both the worried parent and young child.' },
            { text: 'Relax, fevers happen all the time. Stop panicking.', ok: false, fb: 'Dismissive language invalidates the parent’s genuine concern.' },
            { text: 'We will check him only if he stops crying.', ok: false, fb: 'Unhelpful—a calm approach and sitting on a parent’s lap eases distress.' }
          ]
        },
        {
          id: 'pd_enc_2', step: 2,
          label: 'Hydration & Wet Diapers', labelZh: '评估饮水与尿量',
          patientLine: 'When parents worry about fever, I always ask a very practical question about fluids. What should we ask?',
          prompt: 'Choose the clearest parent-friendly hydration question:',
          options: [
            { text: 'Has Leo been drinking fluids well, and how many wet diapers has he had compared with a normal day?', ok: true, fb: 'Wet diaper count is a clear, reliable indicator of infant and toddler hydration.' },
            { text: 'Estimate his serum osmolality and renal clearance for me.', ok: false, fb: 'Technical jargon parents cannot answer.' },
            { text: 'Never mind his fluids—just check his shoe size.', ok: false, fb: 'Misses a key pediatric safety assessment.' }
          ]
        },
        {
          id: 'pd_enc_3', step: 3,
          label: 'Weight-Based Dosing Safety', labelZh: '按体重安全给药',
          patientLine: 'Mum asks if she can give Leo half a teaspoon from an adult ibuprofen bottle.',
          prompt: 'Give the safest pediatric dosing guidance:',
          options: [
            { text: 'Always calculate liquid doses using Leo’s exact weight in kilograms, and measure carefully with an oral syringe rather than a kitchen spoon.', ok: true, fb: 'Prevents dangerous pediatric under- or overdosing errors.' },
            { text: 'A kitchen teaspoon is close enough for children.', ok: false, fb: 'Household spoons vary widely and cause frequent liquid dosing errors.' },
            { text: 'Just guess based on how tall he looks.', ok: false, fb: 'Pediatric dosing must always be weight-based, never estimated by appearance.' }
          ]
        },
        {
          id: 'pd_enc_4', step: 4,
          label: 'Fever Red Flags & Safety-Netting', labelZh: '发热红旗征交代',
          patientLine: 'Lovely! Before they head home, let us give mum clear red-flag return precautions.',
          prompt: 'Pick the clearest safety-netting advice:',
          options: [
            { text: 'Please return right away if Leo is unusually drowsy, has trouble breathing, fewer wet diapers, or a rash that does not fade when pressed.', ok: true, fb: 'Covers concrete, actionable pediatric red flags in plain English.' },
            { text: 'Come back only next year for his routine checkup.', ok: false, fb: 'Provides zero urgent return precautions.' },
            { text: 'If he gets worse, try giving double medicine first.', ok: false, fb: 'Unsafe advice—never double pediatric fever medication.' }
          ]
        }
      ]
    },
    'wd-nurse': {
      npcId: 'wd-nurse',
      title: 'Sarah Miller · Cardiology Ward Rounds',
      titleZh: 'Sarah Miller · 心内科病房查房与交班',
      subtitle: 'Complete 4 inpatient nursing stages covering orthopnea, fluid balance, and SBAR.',
      nextRoom: 'or',
      nextLabel: '→ Operating Theatre',
      stages: [
        {
          id: 'wd_enc_1', step: 1,
          label: 'Assess Orthopnea & Pillows', labelZh: '评估端坐呼吸与枕头数量',
          patientLine: 'Good morning, doctor. Bed three needed three extra pillows last night to breathe comfortably.',
          prompt: 'Choose the clearest bedside question for the patient:',
          options: [
            { text: 'How many pillows did you need to sleep comfortably last night, and did you wake up suddenly feeling short of breath?', ok: true, fb: 'Plain-language phrasing accurately quantifies orthopnea and PND.' },
            { text: 'Did you experience paroxysmal nocturnal dyspnea secondary to congestion?', ok: false, fb: 'Too much jargon for a tired inpatient.' },
            { text: 'Just sleep flat without any pillows tonight.', ok: false, fb: 'Worsens breathing distress in fluid-overloaded patients.' }
          ]
        },
        {
          id: 'wd_enc_2', step: 2,
          label: 'Check Edema & Daily Weight', labelZh: '检查下肢水肿与每日体重',
          patientLine: 'I weighed him this morning—he is up two kilograms since admission, and both ankles show swelling.',
          prompt: 'What is the best clinical interpretation and action?',
          options: [
            { text: 'A rapid two-kilogram gain with ankle swelling suggests fluid retention; let us review his intake and output and diuretic dose on rounds.', ok: true, fb: 'Connects daily weight trends directly to fluid balance and therapy review.' },
            { text: 'Weight never matters in cardiology wards.', ok: false, fb: 'Daily weight is one of the most reliable bedside indicators of fluid status.' },
            { text: 'Give him extra salty soup to fix it.', ok: false, fb: 'High sodium intake worsens fluid overload.' }
          ]
        },
        {
          id: 'wd_enc_3', step: 3,
          label: 'Fall Precautions & Bedside Safety', labelZh: '防跌倒措施与床旁安全',
          patientLine: 'He wants to walk to the restroom by himself right after his water pill.',
          prompt: 'Select the safest plain-language nursing instruction:',
          options: [
            { text: 'Please press the call bell before getting out of bed so we can walk with you safely—this medicine can make you feel dizzy.', ok: true, fb: 'Explains why assistance matters while promoting fall precautions warmly.' },
            { text: 'Run down the hallway quickly so you do not miss it.', ok: false, fb: 'High risk for inpatient falls and orthostatic syncope.' },
            { text: 'Stay quiet and avoid calling the nurse.', ok: false, fb: 'Discourages appropriate safety requests.' }
          ]
        },
        {
          id: 'wd_enc_4', step: 4,
          label: 'Concise Morning Handover', labelZh: '晨间 SBAR 交班总结',
          patientLine: 'Ready to hand over Bed three to the oncoming team?',
          prompt: 'Pick the clearest handover statement:',
          options: [
            { text: 'Bed three has worsening orthopnea, two-kilogram weight gain, and bilateral ankle edema. Please monitor strict intake/output and confirm morning electrolyte results.', ok: true, fb: 'Concise, actionable, and safety-focused inpatient handover.' },
            { text: 'He seemed okay earlier; nothing important changed.', ok: false, fb: 'Misses significant fluid-overload deterioration.' },
            { text: 'Check his chart whenever you feel like it.', ok: false, fb: 'Lacks structure and clear next actions.' }
          ]
        }
      ]
    },
    'or-drpark': {
      npcId: 'or-drpark',
      title: 'Dr. Min Park · WHO Surgical Time-Out',
      titleZh: 'Dr. Min Park · 手术室术前安全核查',
      subtitle: 'Complete 4 critical perioperative safety checks before incision.',
      nextRoom: 'obgyn',
      nextLabel: '→ OB/GYN Suite',
      stages: [
        {
          id: 'or_enc_1', step: 1,
          label: 'Confirm Identity & Procedure', labelZh: '核对患者身份与手术名称',
          patientLine: 'Team, please pause for our surgical time-out before induction. Confirm patient identity and planned procedure first.',
          prompt: 'Choose the safest verbal confirmation:',
          options: [
            { text: 'Patient matches two identifiers on the wristband and consent form; planned procedure and correct marked site are confirmed.', ok: true, fb: 'Follows WHO Surgical Safety Checklist preventing wrong-site surgery.' },
            { text: 'He looks like the person we saw yesterday, let us start.', ok: false, fb: 'Never rely on memory or appearance alone.' },
            { text: 'Skip reading the consent form to stay on schedule.', ok: false, fb: 'Unacceptable breach of perioperative patient safety.' }
          ]
        },
        {
          id: 'or_enc_2', step: 2,
          label: 'Airway & Allergy Review', labelZh: '气道与过敏风险核查',
          patientLine: 'Next—are there any known drug allergies or anticipated difficult airway concerns?',
          prompt: 'Pick the clearest anesthesia safety report:',
          options: [
            { text: 'Penicillin allergy causing hives is flagged on the red wristband; airway exam shows good mouth opening and backup equipment is ready.', ok: true, fb: 'Alerts the whole OR team proactively about allergy and airway readiness.' },
            { text: 'Allergies do not matter under general anesthesia.', ok: false, fb: 'Perioperative anaphylaxis is a life-threatening emergency.' },
            { text: 'We will check if the patient has allergies after incision.', ok: false, fb: 'Far too late—allergies must be confirmed before prophylactic antibiotics.' }
          ]
        },
        {
          id: 'or_enc_3', step: 3,
          label: 'Antibiotic Prophylaxis Timing', labelZh: '预防性抗生素时机核查',
          patientLine: 'Has prophylactic antibiotic been administered within the last sixty minutes?',
          prompt: 'Choose the best closed-loop confirmation:',
          options: [
            { text: 'Yes—an allergy-safe alternative antibiotic infusion finished twenty minutes ago and is documented on the chart.', ok: true, fb: 'Confirms both allergy safety and optimal surgical-site infection prevention timing.' },
            { text: 'We plan to give it sometime next week.', ok: false, fb: 'Completely misses the perioperative prophylaxis window.' },
            { text: 'Just give penicillin anyway.', ok: false, fb: 'Ignores a documented allergic reaction.' }
          ]
        },
        {
          id: 'or_enc_4', step: 4,
          label: 'Imaging & Team Readiness', labelZh: '影像展示与团队确认',
          patientLine: 'Essential imaging is displayed. Are nursing, surgery, and anesthesia all ready to proceed?',
          prompt: 'Select the clearest team go-ahead:',
          options: [
            { text: 'Confirmed—nursing count initialized, sterile field intact, imaging displayed, and all roles aligned. Safe to proceed.', ok: true, fb: 'Complete closed-loop sign-off ensuring shared situational awareness.' },
            { text: 'Nobody needs to speak up during surgery.', ok: false, fb: 'Undermines psychological safety and team error catching.' },
            { text: 'Start cutting while we look for the scans.', ok: false, fb: 'Essential imaging must be visible beforehand.' }
          ]
        }
      ]
    },
    'ob-elena': {
      npcId: 'ob-elena',
      title: 'Elena Brooks · Prenatal & Labor Assessment',
      titleZh: 'Elena Brooks · 产科宫缩与胎心评估',
      subtitle: 'Practice 4 gentle, reassuring British English stages during labor triage.',
      nextRoom: 'academic',
      nextLabel: '→ Academic Hall',
      stages: [
        {
          id: 'ob_enc_1', step: 1,
          label: 'Contraction Timing', labelZh: '询问宫缩间隔与持续时间',
          patientLine: 'Hello! Our expectant mother says her tummy keeps tightening. What should we ask first?',
          prompt: 'Choose the clearest plain-language question:',
          options: [
            { text: 'How often are the contractions coming, how long does each one last, and when did they start?', ok: true, fb: 'Establishes frequency, duration, and onset clearly without jargon.' },
            { text: 'Tell me the exact amplitude of your intrauterine pressure waveform.', ok: false, fb: 'Unnecessarily technical jargon.' },
            { text: 'Ignore the timing and go back home.', ok: false, fb: 'Unsafe without proper labor assessment.' }
          ]
        },
        {
          id: 'ob_enc_2', step: 2,
          label: 'Rupture of Membranes', labelZh: '核实是否破水与羊水性状',
          patientLine: 'Good. Next we must check whether her membranes have ruptured.',
          prompt: 'Pick the clearest way to ask a mother in plain English:',
          options: [
            { text: 'Have you noticed your waters breaking or any leaking fluid—and if so, what time did it happen and what colour was it?', ok: true, fb: 'Asks clearly about rupture of membranes, exact time, and fluid color.' },
            { text: 'Has spontaneous amniorrhexis occurred?', ok: false, fb: 'Very few patients know this technical term.' },
            { text: 'Never ask about fluid during labor.', ok: false, fb: 'Rupture of membranes changes infection and cord-prolapse assessment.' }
          ]
        },
        {
          id: 'ob_enc_3', step: 3,
          label: 'Fetal Movement & Monitoring', labelZh: '胎动与胎心监护解释',
          patientLine: 'She asks why we are placing these soft belts across her bump.',
          prompt: 'Explain continuous fetal heart monitoring gently:',
          options: [
            { text: 'These belts safely listen to your baby’s heartbeat and track your contractions so we know you and your baby are both doing well.', ok: true, fb: 'Warm, reassuring, and easy to visualize.' },
            { text: 'It is mandatory cardiotocography telemetry.', ok: false, fb: 'Accurate jargon, but misses emotional reassurance.' },
            { text: 'Do not worry about what the monitor does.', ok: false, fb: 'Fails to keep the patient informed and involved.' }
          ]
        },
        {
          id: 'ob_enc_4', step: 4,
          label: 'Urgent Obstetric Red Flags', labelZh: '产科红旗警示交代',
          patientLine: 'Before finishing triage, remind her which symptoms need urgent help straight away.',
          prompt: 'Choose the clearest red-flag guidance:',
          options: [
            { text: 'Please alert us immediately if you notice heavy bleeding, sudden severe headache, blurred vision, or fewer baby movements.', ok: true, fb: 'Highlights essential obstetric safety-netting clearly.' },
            { text: 'Wait until morning even if you feel heavy bleeding.', ok: false, fb: 'Heavy vaginal bleeding in pregnancy requires immediate assessment.' },
            { text: 'Stop monitoring fetal movements altogether.', ok: false, fb: 'Reduced fetal movement is a key warning sign.' }
          ]
        }
      ]
    },
    'ac-reviewer': {
      npcId: 'ac-reviewer',
      title: 'Prof. Adams · Academic Q&A Defense',
      titleZh: 'Prof. Adams · 国际会议答辩与审稿回应',
      subtitle: 'Practice 4 formal British academic English stages defending study design.',
      nextRoom: 'town',
      nextLabel: '← Back to Campus Plaza',
      stages: [
        {
          id: 'ac_enc_1', step: 1,
          label: 'Address Modest Sample Size', labelZh: '礼貌回应样本量局限性',
          patientLine: 'Thank you for your presentation. Your sample size appears rather modest. How do you defend your findings?',
          prompt: 'Choose the most balanced, scholarly response:',
          options: [
            { text: 'Thank you for that thoughtful point. We acknowledge the modest sample size as a limitation, and larger multicenter trials are warranted to confirm generalizability.', ok: true, fb: 'Exemplary academic tone: polite, transparent, and avoids overclaiming.' },
            { text: 'You are completely wrong—small studies always prove everything.', ok: false, fb: 'Defensive and scientifically inaccurate.' },
            { text: 'I did not check how many patients we enrolled.', ok: false, fb: 'Shows poor preparation during Q&A.' }
          ]
        },
        {
          id: 'ac_enc_2', step: 2,
          label: 'Explain Residual Confounding', labelZh: '说明混杂因素校正',
          patientLine: 'Could unmeasured confounding variables explain the observed association in your cohort?',
          prompt: 'Select the strongest methodological reply:',
          options: [
            { text: 'We adjusted for key baseline covariates using multivariable regression, though residual confounding cannot be entirely excluded in an observational design.', ok: true, fb: 'Demonstrates rigorous understanding of observational study limitations.' },
            { text: 'Observational studies never have confounding.', ok: false, fb: 'Factually incorrect—confounding is a central limitation of observational research.' },
            { text: 'Let us ignore covariates to make the p-value look smaller.', ok: false, fb: 'Poor statistical practice introducing bias.' }
          ]
        },
        {
          id: 'ac_enc_3', step: 3,
          label: 'Clinical vs. Statistical Significance', labelZh: '区分统计学意义与临床意义',
          patientLine: 'Your p-value is 0.02, yet the absolute difference is small. Is this clinically meaningful?',
          prompt: 'Pick the clearest evidence-based interpretation:',
          options: [
            { text: 'Indeed—a statistically significant p-value alone does not confirm clinical impact. We therefore report the 95% confidence interval and number needed to treat alongside it.', ok: true, fb: 'Sophisticated EBM response focusing on effect size, precision, and patient benefit.' },
            { text: 'If p is below 0.05, nothing else matters at all.', ok: false, fb: 'Over-relies on arbitrary p-value thresholds.' },
            { text: 'Hide the absolute risk reduction from the paper.', ok: false, fb: 'Violates transparent reporting standards.' }
          ]
        },
        {
          id: 'ac_enc_4', step: 4,
          label: 'Close Q&A & Next Steps', labelZh: '专业致谢并展望未来研究',
          patientLine: 'Fair answer. What will your research group prioritize next?',
          prompt: 'Choose the strongest closing statement:',
          options: [
            { text: 'Thank you for your constructive feedback. Next, we plan a preregistered randomized trial with patient-centered endpoints to test these findings prospectively.', ok: true, fb: 'Confident, humble, and scientifically rigorous conference close.' },
            { text: 'Nothing else—we are done looking at data forever.', ok: false, fb: 'Dismissive close missing the chance to build scholarly credibility.' },
            { text: 'Skip peer review next time because it takes too long.', ok: false, fb: 'Undermines scientific integrity.' }
          ]
        }
      ]
    },
    'cf-barista': {
      npcId: 'cf-barista',
      title: 'Leo Navarro · Shift Chat & Coffee Break',
      titleZh: 'Leo Navarro · 医生咖啡厅职场寒暄',
      subtitle: 'Practice 4 natural, everyday hospital workplace English moments between shifts.',
      nextRoom: 'er',
      nextLabel: '→ Back to Emergency Dept.',
      stages: [
        {
          id: 'cf_enc_1', step: 1,
          label: 'Order Coffee Naturally', labelZh: '自然地点一杯咖啡',
          patientLine: 'Hey! Rough morning on the wards? What can I get started for you today?',
          prompt: 'Pick the most natural, polite cafe response:',
          options: [
            { text: 'Morning, Leo! Busy night—could I grab a medium iced latte with oat milk, please?', ok: true, fb: 'Friendly, natural everyday English for a hospital coffee break.' },
            { text: 'Administer one unit of caffeinated beverage STAT.', ok: false, fb: 'Funny inside joke, though overly clinical for casual conversation.' },
            { text: 'Coffee. Now.', ok: false, fb: 'Too abrupt—polite phrasing keeps campus relationships warm.' }
          ]
        },
        {
          id: 'cf_enc_2', step: 2,
          label: 'Talk About Shift Schedules', labelZh: '聊值班表与换班',
          patientLine: 'Coming right up! Are you on call again tonight, or did you manage to swap shifts?',
          prompt: 'Choose the clearest workplace English reply:',
          options: [
            { text: 'Thankfully I managed to swap shifts with Dr. Lin, so I am off duty tonight and back on Monday morning.', ok: true, fb: 'Uses authentic hospital life idioms: “swap shifts” and “off duty.”' },
            { text: 'I am permanently attached to Bed three forever.', ok: false, fb: 'Exaggerated—misses clear schedule phrasing.' },
            { text: 'What does on call mean?', ok: false, fb: 'Try practicing the real workplace schedule phrase instead.' }
          ]
        },
        {
          id: 'cf_enc_3', step: 3,
          label: 'Check In on Colleague Well-Being', labelZh: '关心同事状态与减压',
          patientLine: 'Glad you get some rest! The ER looked packed when I walked past.',
          prompt: 'Select the most supportive response:',
          options: [
            { text: 'It really was busy—the whole team worked well together, and taking a short breather helps everyone stay sharp.', ok: true, fb: 'Positive team mindset and natural reflection on pacing during long shifts.' },
            { text: 'Nobody should ever take breaks during a shift.', ok: false, fb: 'Fatigue increases clinical errors—short breaks support patient safety.' },
            { text: 'I never talk to coworkers.', ok: false, fb: 'Strong team rapport improves communication under pressure.' }
          ]
        },
        {
          id: 'cf_enc_4', step: 4,
          label: 'Wrap Up & Head Back', labelZh: '礼貌告别返回科室',
          patientLine: 'Here is your iced latte—hope the rest of your shift goes smoothly!',
          prompt: 'Choose a warm closing line:',
          options: [
            { text: 'Thanks so much, Leo! Have a great afternoon—I will catch you tomorrow morning.', ok: true, fb: 'Natural, warm workplace sign-off.' },
            { text: 'Handover complete. End of interaction.', ok: false, fb: 'Too robotic for everyday social English.' },
            { text: 'Walk away without saying anything.', ok: false, fb: 'A quick thank-you builds friendly campus community.' }
          ]
        }
      ]
    },
    'an-drliu': {
      npcId: 'an-drliu',
      title: 'Dr. Liu · Pre-Induction & Airway Safety',
      titleZh: 'Dr. Liu · 麻醉诱导与困难气道评估',
      subtitle: 'Complete 4 critical anesthesia-suite safety checks before rolling into the OR.',
      nextRoom: 'or',
      nextLabel: '→ Operating Theatre',
      stages: [
        {
          id: 'an_enc_1', step: 1,
          label: 'NPO Fasting & Aspiration Check', labelZh: '禁食核查与防误吸',
          patientLine: 'Welcome to the Anesthesia Suite! Before we pre-oxygenate our patient, what key safety history must we verify first?',
          prompt: 'Choose the safest pre-induction screening question:',
          options: [
            { text: 'When was the last time you had anything to eat or drink, and do you have any history of reflux or prior anesthesia reactions?', ok: true, fb: 'Covers NPO fasting status, aspiration risk, and prior anesthesia complications cleanly.' },
            { text: 'Do you prefer apple or orange juice right before induction?', ok: false, fb: 'Never offer drinks immediately before general anesthesia.' },
            { text: 'Skip the fasting history to save time.', ok: false, fb: 'Fasting verification prevents life-threatening perioperative aspiration.' }
          ]
        },
        {
          id: 'an_enc_2', step: 2,
          label: 'Anesthesia Machine & Vaporizer Check', labelZh: '麻醉机与挥发罐自检',
          patientLine: 'Good. Now check our anesthesia machine and vaporizers on the left before we connect the circuit.',
          prompt: 'Select the clearest machine-check confirmation:',
          options: [
            { text: 'Leak test passed, oxygen supply and backup cylinder verified, sevoflurane vaporizer level checked, and suction tested.', ok: true, fb: 'Crisp closed-loop machine check following anesthesia safety standards.' },
            { text: 'It looks plugged in, so everything is probably fine.', ok: false, fb: 'Visual checks alone never replace functional leak and oxygen tests.' },
            { text: 'Disconnect the oxygen tank to make more space.', ok: false, fb: 'Backup oxygen must always remain available and verified.' }
          ]
        },
        {
          id: 'an_enc_3', step: 3,
          label: 'Airway Assessment & Backup Plan', labelZh: '气道分级与困难气道预案',
          patientLine: 'I see a limited mouth opening on exam. What should we prepare before giving induction drugs?',
          prompt: 'Pick the safest difficult-airway plan:',
          options: [
            { text: 'Keep the airway cart at the bedside with video laryngoscope, supraglottic airway, and bag-valve-mask ready, and call for backup help early.', ok: true, fb: 'Proactive preparation ensures immediate rescue options for a difficult airway.' },
            { text: 'Give high-dose paralytics immediately and improvise later.', ok: false, fb: 'Dangerous—never remove spontaneous breathing without a backup airway plan.' },
            { text: 'Move the airway cart down the hall.', ok: false, fb: 'Rescue equipment must stay immediately reachable.' }
          ]
        },
        {
          id: 'an_enc_4', step: 4,
          label: 'Capnography Confirmation', labelZh: '呼气末 CO₂ 确认插管位置',
          patientLine: 'Intubation is complete. How do we confirm correct endotracheal tube placement objectively?',
          prompt: 'Choose the gold-standard confirmation statement:',
          options: [
            { text: 'We have sustained waveform capnography along with bilateral chest rise and equal breath sounds—tube position is confirmed.', ok: true, fb: 'Waveform capnography is the gold-standard objective confirmation.' },
            { text: 'No waveform needed; just tape the tube and walk out.', ok: false, fb: 'Unsafe—unrecognized esophageal intubation is catastrophic.' },
            { text: 'Check the clock instead of the monitor.', ok: false, fb: 'Does not assess ventilation or tube placement.' }
          ]
        }
      ]
    }
  },

  // Ambient Overheard Corridor Dialogues (Murmur Falls style!)
  ambientDialogues: [
    {
      id: 'amb_ed_1',
      loc: 'ER Corridor · Overheard',
      speakers: ['Nurse Sarah', 'Dr. David Wu'],
      lines: [
        { sp: 'Nurse Sarah', text: 'Have you reviewed the latest blood results for bed three?' },
        { sp: 'Dr. David Wu', text: 'Yes. The troponin level is elevated — we need a read-back confirmation.' }
      ]
    },
    {
      id: 'amb_ward_1',
      loc: 'Ward Hallway · Overheard',
      speakers: ['Nurse Sarah', 'Resident'],
      lines: [
        { sp: 'Nurse Sarah', text: 'Mr. Chen needed extra pillows last night to breathe comfortably.' },
        { sp: 'Resident', text: 'Let us check his daily weight and review his water pill dose on rounds.' }
      ]
    },
    {
      id: 'amb_apt_1',
      loc: 'Student Apartment · 室友对话',
      speakers: ['Roommate Mia', 'Medical Student'],
      lines: [
        { sp: 'Roommate Mia', text: 'Are you on the early shift tomorrow morning? Should I set the alarm for six?' },
        { sp: 'Medical Student', text: 'Yes, thanks. I also need to call the clinic to confirm a follow-up appointment.' }
      ]
    }
  ],

  // Rich Recurring NPC Character Profiles
  npcProfiles: {
    'er-patient': {
      name: 'Mr. Robert Chen', role: 'Patient · ER Bay 3', dept: 'Emergency Department',
      age: 62, accent: 'en-US', personality: 'Anxious, cooperative, plain-language speaker',
      bg: 'A retired engineer who suddenly developed heavy chest pressure while walking this morning. He does not use medical jargon.',
      ambient: '“Excuse me… is it normal to feel this pressure down my left arm?”',
      voiceStyle: 'Older male · moderate-slow pace'
    },
    'wd-nurse': {
      name: 'Sarah Miller', role: 'Charge Nurse', dept: 'Cardiology Ward',
      age: 32, accent: 'en-US', personality: 'Patient, organized, direct',
      bg: 'Leads morning ward rounds and nursing handovers. Values clear, concise SBAR communication.',
      ambient: '“Bed three is waiting for an initial assessment—let’s check his daily weight chart.”',
      voiceStyle: 'Female professional · clear, moderate'
    },
    'lab-drwu': {
      name: 'Dr. David Wu', role: 'Laboratory Physician', dept: 'Radiology & Lab',
      age: 41, accent: 'en-US', personality: 'Calm, rigorous, safety-focused',
      bg: 'Oversees critical lab callbacks and always enforces closed-loop read-back confirmation.',
      ambient: '“High-sensitivity troponin is elevated—please read back the exact number.”',
      voiceStyle: 'Male calm · crisp pace'
    },
    'ph-pharmacist': {
      name: 'Dr. Hannah Park', role: 'Clinical Pharmacist', dept: 'Hospital Pharmacy',
      age: 35, accent: 'en-US', personality: 'Detail-oriented, supportive',
      bg: 'Prevents tenfold dosing errors and coaches clinicians away from unsafe abbreviations.',
      ambient: '“Always write units and daily in full—never U or QD.”',
      voiceStyle: 'Female clear · steady'
    },
    'or-drpark': {
      name: 'Dr. Min Park', role: 'Anesthesiologist', dept: 'Operating Theatre',
      age: 44, accent: 'en-US', personality: 'Focused, methodical',
      bg: 'Leads the WHO Surgical Safety Time-out before every incision.',
      ambient: '“Team, please pause—let’s confirm identity, site, and allergies.”',
      voiceStyle: 'Male calm · measured'
    },
    'pd-drmaya': {
      name: 'Dr. Maya Patel', role: 'Pediatrician', dept: 'Pediatrics Clinic',
      age: 34, accent: 'en-GB', personality: 'Warm, reassuring, parent-centered',
      bg: 'Specializes in explaining fever red flags and weight-based dosing in calm, simple language.',
      ambient: '“Parents always feel calmer when we calculate the exact dose by weight.”',
      voiceStyle: 'Female warm · British English'
    },
    'ob-elena': {
      name: 'Elena Brooks', role: 'Senior Midwife', dept: 'OB/GYN Suite',
      age: 38, accent: 'en-GB', personality: 'Gentle, attentive, composed',
      bg: 'Guides expectant mothers through contractions and fetal heart monitoring.',
      ambient: '“Start by asking how far apart the contractions are and whether her water broke.”',
      voiceStyle: 'Female gentle · clear'
    },
    'cf-barista': {
      name: 'Leo Navarro', role: 'Lounge Barista', dept: 'Clinician Lounge',
      age: 28, accent: 'en-US', personality: 'Friendly, upbeat, conversational',
      bg: 'Knows every resident’s shift schedule and coffee order—great for everyday workplace English.',
      ambient: '“Rough morning? Are you on call again tonight, or did you swap shifts?”',
      voiceStyle: 'Male upbeat · casual American'
    },
    'ac-reviewer': {
      name: 'Prof. Martin Adams', role: 'Peer Reviewer & Chair', dept: 'Academic Hall',
      age: 58, accent: 'en-GB', personality: 'Formal, exacting, fair',
      bg: 'Asks sharp methodological questions during conference Q&A and manuscript defense.',
      ambient: '“Your sample size seems modest. Are further multicenter trials warranted?”',
      voiceStyle: 'Male formal · British academic'
    },
    'an-drliu': {
      name: 'Dr. Kevin Liu', role: 'Lead Anesthesiologist', dept: 'Anesthesia Suite',
      age: 39, accent: 'en-US', personality: 'Calm, meticulous, airway-safety focused',
      bg: 'Oversees pre-induction machine checks, airway assessments, and smooth handovers to the operating room.',
      ambient: '“Always confirm fasting status and backup oxygen before touching induction medications.”',
      voiceStyle: 'Male calm · clear American'
    }
  },

  // Coherent Storyline (Mr. Chen's Patient Journey — NOT mixed with unrelated departments!)
  mainStoryline: {
    title: 'A Day in the ED — Mr. Chen’s Journey',
    titleZh: '急诊一日主线 — Mr. Chen 就诊全流程',
    steps: [
      { id: 'ms1', room: 'er', target: 'er-badge', title: 'Check in & wear your ID badge', zh: '领取并佩戴急诊值班胸牌', giveItem: 'item_badge', hint: 'Click the clinician badge in the ER.' },
      { id: 'ms2', room: 'er', target: 'er-patient', title: 'Meet Mr. Chen in Bay 3', zh: '询问患者主诉与胸痛特征', giveItem: 'item_note', hint: 'Click Mr. Chen on the ER bed.' },
      { id: 'ms3', room: 'er', target: 'er-monitor', title: 'Check vital signs on monitor', zh: '查看心电监护与生命体征', giveItem: 'item_ecg', hint: 'Click the cardiac monitor above the bed.' },
      { id: 'ms4', room: 'er', target: 'er-allergy', title: 'Verify penicillin allergy band', zh: '核查红色过敏腕带', hint: 'Click the allergy wristband on the table.' },
      { id: 'ms5', room: 'lab', target: 'lab-drwu', title: 'Confirm critical troponin value', zh: '在检验科复述危急值 (Read-back)', giveItem: 'item_lab', hint: 'Go to Radiology & Lab and speak with Dr. Wu.' },
      { id: 'ms6', room: 'ward', target: 'wd-sbar', title: 'Handover patient with SBAR', zh: '前往心内科病房完成 SBAR 交班', hint: 'Click the SBAR handover board in the Ward.' },
      { id: 'ms7', room: 'pharmacy', target: 'ph-poster', title: 'Check safe discharge abbreviations', zh: '前往药房核对用药安全与禁用缩写', giveItem: 'item_rx', hint: 'Click the high-alert abbreviations poster in Pharmacy.' }
    ]
  },

  // Independent Side Missions (separate departmental stories!)
  sideMissions: [
    { id: 'sm_peds', dept: 'Pediatrics', room: 'peds', target: 'pd-drmaya', title: 'An Anxious Parent', zh: '儿科发热红旗征与体重给药解释' },
    { id: 'sm_or', dept: 'Operating Theatre', room: 'or', target: 'or-drpark', title: 'WHO Surgical Time-out', zh: '手术切皮前全员安全核查' },
    { id: 'sm_ob', dept: 'OB/GYN', room: 'obgyn', target: 'ob-elena', title: 'Prenatal Assessment', zh: '宫缩间隔、破水与胎心监测' },
    { id: 'sm_acad', dept: 'Academic Hall', room: 'academic', target: 'ac-reviewer', title: 'Defending Sample Size', zh: '国际会议 Q&A 与审稿意见礼貌回应' }
  ],

  // Bite-sized Daily Activities
  dailyActivities: [
    { id: 'da_explore', title: 'Discover 3 objects in 3D Hospital', zh: '在 3D 医院探索 3 件物品', goal: 3, kind: 'objects' },
    { id: 'da_bulletin', title: 'Read today’s MedVille Daily Bulletin', zh: '阅读今日医学公告', goal: 1, kind: 'bulletin' },
    { id: 'da_coffee', title: 'Have a shift chat in Clinician Lounge', zh: '在医生咖啡厅完成一次职场寒暄', goal: 1, kind: 'room_cafe' },
    { id: 'da_review', title: 'Review 2 saved vocabulary cards', zh: '复习 2 张已收藏医学词卡', goal: 2, kind: 'srs' }
  ],

  // Collectible Medical Inventory
  inventoryDefs: {
    item_badge: { icon: '🪪', name: 'ID Badge', zh: '值班胸牌', desc: 'Confirms your role as Emergency Physician on shift.' },
    item_note: { icon: '📋', name: 'Patient Note', zh: '胸痛问诊便签', desc: 'Heavy substernal pressure radiating to left arm, onset 30 min ago.' },
    item_ecg: { icon: '📈', name: 'ECG Strip', zh: '心电图记录', desc: 'Monitor captured — ready for clinician interpretation.' },
    item_lab: { icon: '🧪', name: 'Lab Report', zh: '危急值检验单', desc: 'High-sensitivity troponin I elevated at 412 ng/L (read-back confirmed).' },
    item_rx: { icon: '💊', name: 'Safe Rx Checklist', zh: '用药安全核查表', desc: 'Write “units” and “daily” in full; verify penicillin allergy before orders.' }
  },

  // MedVille Daily Bulletin (3 Reading Levels)
  bulletin: {
    date: 'Edition · Vol. 12',
    topic: 'The Role of ECG in Initial Chest Pain Assessment',
    topicZh: '心电图在胸痛初始评估中的作用',
    notice: 'Educational sample edition — curated for medical English reading practice.',
    levels: {
      beginner: 'When a patient arrives with chest pain, the care team checks vital signs and performs an ECG quickly. An ECG records the electrical signals of the heart. It helps doctors see urgent changes and plan the next safe steps.',
      intermediate: 'In the emergency department, rapid acquisition of a 12-lead ECG is a standard initial step for patients presenting with acute chest discomfort. Alongside focused history taking and serial blood tests such as high-sensitivity troponin, the ECG provides essential time-sensitive information for the clinical team.',
      advanced: 'Prompt 12-lead electrocardiography remains a cornerstone of early risk stratification in acute chest pain pathways. When integrated with structured symptom assessment (onset, character, radiation, diaphoresis) and serial high-sensitivity cardiac troponin assays, clinicians can distinguish urgent ischemic presentations from lower-risk etiologies and initiate timely care.'
    }
  }
};
