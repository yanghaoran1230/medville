// MEDVERSE — Unified Medical English Knowledge Database
// Structured for future migration to PostgreSQL / FastAPI CMS
// All clinical cases are synthetic and for medical English education only.

window.MEDVERSE_DATA = {
  brand: {
    name: 'MEDVERSE',
    tagline: 'Learn Medicine. Speak Medicine. Live Medicine.',
    heroTitle: 'Step into Medicine. Speak the Language.',
    heroSubtitle: 'An immersive 3D medical English world integrating virtual hospital exploration, interactive anatomy, standardized AI patients, structured courses, and medical literature.'
  },

  // 12 Planned Campus Locations (9 full 3D interiors + 3 cross-module hubs)
  campusLocations: [
    { id: 'apartment', code: '00', name: 'Student Apartment', zh: '学生公寓', icon: '🏠', type: '3d', desc: 'Cozy daily living space: alarm, study desk, appointment call & first-aid kit.' },
    { id: 'town', code: '00', name: 'Medical Campus Plaza', zh: '医学园区广场', icon: '🏛️', type: '3d', desc: 'Explore the full 3D hospital campus and navigate between departments.' },
    { id: 'er', code: '02', name: 'Emergency Department', zh: '急诊科', icon: '🚑', type: '3d', desc: 'Emergency symptoms, triage, vital signs, and acute history taking.' },
    { id: 'ward', code: '04', name: 'Inpatient Ward', zh: '住院病房', icon: '🛏️', type: '3d', desc: 'Ward rounds, nursing assessment, SBAR handover, and discharge.' },
    { id: 'lab', code: '07–08', name: 'Radiology & Lab', zh: '影像与检验科', icon: '🔬', type: '3d', desc: 'CT/MRI reports, CBC/troponin critical values, and read-back.' },
    { id: 'pharmacy', code: '09', name: 'Hospital Pharmacy', zh: '医院药房', icon: '💊', type: '3d', desc: 'Dosage, administration routes, high-alert abbreviations, allergies.' },
    { id: 'or', code: '06', name: 'Operating Theatre', zh: '手术室', icon: '🩺', type: '3d', desc: 'WHO surgical timeout, sterile technique, and anesthesia communication.' },
    { id: 'peds', code: '13', name: 'Pediatrics Clinic', zh: '儿科诊室', icon: '🧸', type: '3d', desc: 'Parent communication, weight-based dosing, and fever red flags.' },
    { id: 'obgyn', code: '14', name: 'OB/GYN Suite', zh: '妇产科', icon: '🤰', type: '3d', desc: 'Contractions, rupture of membranes, fetal heart rate monitoring.' },
    { id: 'anesthesia', code: '15', name: 'Anesthesia Suite', zh: '麻醉室', icon: '🫁', type: '3d', desc: 'Machine & vaporizer check, airway assessment, capnography.' },
    { id: 'cafe', code: '15', name: 'Clinician Lounge', zh: '医生咖啡厅', icon: '☕', type: '3d', desc: 'Shift swap, collegial small talk, and cross-cultural teamwork.' },
    { id: 'academic', code: '12', name: 'Academic Hall', zh: '学术会议厅', icon: '🎓', type: '3d', desc: 'IMRaD presentations, conference Q&A, and peer-review responses.' },
    { id: 'anatomy', code: '10', name: 'Anatomy Laboratory ↗', zh: '解剖实验室 ↗', icon: '🫀', type: 'route', route: 'anatomy', desc: '3D layered human body, organs, substructures, and audio definitions.' },
    { id: 'library', code: '11', name: 'Medical Library ↗', zh: '医学图书馆 ↗', icon: '📚', type: 'route', route: 'library', desc: 'Medical dictionary, word roots, case library, and IMRaD reading room.' }
  ],

  // Detailed Medical Vocabulary Cards (with polysemy, collocations, roots, scenes)
  vocabulary: [
    {
      word: 'Dyspnea',
      ipa: '/dɪspˈniːə/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Pulmonology',
      scene: 'Emergency Department',
      zh: '呼吸困难，主观感觉呼吸不适或呼吸费力。',
      definition: 'A subjective sensation of breathing discomfort or difficulty.',
      uk: 'dyspnoea',
      us: 'dyspnea',
      root: 'dys- (difficult) + -pnea (breathing)',
      example: 'The patient presents with acute-onset dyspnea.',
      exampleZh: '患者因急性起病的呼吸困难就诊。',
      collocations: ['Acute dyspnea', 'Progressive dyspnea', 'Dyspnea on exertion', 'Shortness of breath'],
      related: ['Tachypnea', 'Orthopnea', 'Respiratory distress', 'Hypoxia'],
      synonyms: ['Shortness of breath', 'Breathlessness']
    },
    {
      word: 'Discharge',
      ipa: '/dɪsˈtʃɑːrdʒ/',
      pos: 'noun / verb',
      level: 'B1',
      specialty: 'General Medicine',
      scene: 'Inpatient Ward',
      zh: '出院；分泌物；放电（随语境变化）。',
      definition: 'To formally release a patient from hospital care; or fluid/matter emitted from the body.',
      uk: 'discharge',
      us: 'discharge',
      root: 'dis- (away) + charge (load)',
      example: 'Please review the discharge instructions with the patient before she leaves.',
      exampleZh: '请在她离开前核对出院指导。',
      collocations: ['Hospital discharge', 'Discharge summary', 'Discharge instructions', 'Vaginal discharge'],
      related: ['Admission', 'Follow-up', 'Red flags', 'Handover'],
      synonyms: ['Release', 'Exudate (fluid context)'],
      polysemy: [
        { ctx: 'Hospital discharge', meaning: '患者出院 — releasing a patient from hospital.' },
        { ctx: 'Discharge instructions', meaning: '出院指导 — written guidance for home recovery.' },
        { ctx: 'Vaginal / purulent discharge', meaning: '分泌物 — fluid emitted from an orifice or wound.' },
        { ctx: 'Cardiac discharge', meaning: '非独立高频临床表达，须结合具体电生理或出院语境判断。' }
      ]
    },
    {
      word: 'Stethoscope',
      ipa: '/ˈstɛθəskoʊp/',
      pos: 'noun',
      level: 'A2',
      specialty: 'Clinical Skills',
      scene: 'Outpatient Clinic',
      zh: '听诊器。',
      definition: 'An acoustic medical device used for auscultating internal sounds such as heartbeats and breath sounds.',
      uk: 'stethoscope',
      us: 'stethoscope',
      root: 'stetho- (chest) + -scope (instrument to view/examine)',
      example: 'Warm the diaphragm of your stethoscope before placing it on the patient’s chest.',
      exampleZh: '将听诊器膜面置于患者胸部前先温热一下。',
      collocations: ['Place the stethoscope', 'Auscultate with a stethoscope', 'Stethoscope diaphragm'],
      related: ['Auscultation', 'Heart murmur', 'Wheezing', 'Crackles'],
      synonyms: ['Phonendoscope (rare)']
    },
    {
      word: 'Myocardial Infarction',
      ipa: '/ˌmaɪəˈkɑːrdiəl ɪnˈfɑːrkʃən/',
      pos: 'noun',
      level: 'C1',
      specialty: 'Cardiology',
      scene: 'Emergency Department',
      zh: '心肌梗死（俗称心脏病发作）。',
      definition: 'Irreversible necrosis of heart muscle secondary to prolonged ischemia from coronary artery occlusion.',
      uk: 'myocardial infarction',
      us: 'myocardial infarction',
      root: 'myo- (muscle) + cardi- (heart) + -al',
      example: 'Acute myocardial infarction requires rapid reperfusion therapy.',
      exampleZh: '急性心肌梗死需要快速再灌注治疗。',
      collocations: ['Acute myocardial infarction', 'ST-elevation MI', 'Silent MI'],
      related: ['Troponin', 'Ischemia', 'Angina', 'Electrocardiogram'],
      synonyms: ['Heart attack (plain)', 'AMI']
    },
    {
      word: 'Orthopnea',
      ipa: '/ɔːrˈθɒpniə/',
      pos: 'noun',
      level: 'C1',
      specialty: 'Cardiology',
      scene: 'Inpatient Ward',
      zh: '端坐呼吸（平卧时呼吸困难，坐起后缓解）。',
      definition: 'Shortness of breath that occurs when lying flat and is relieved by sitting or standing upright.',
      uk: 'orthopnoea',
      us: 'orthopnea',
      root: 'ortho- (straight/upright) + -pnea (breathing)',
      example: 'Ask how many pillows the patient uses at night to screen for orthopnea.',
      exampleZh: '询问患者夜间需垫几个枕头以筛查端坐呼吸。',
      collocations: ['Two-pillow orthopnea', 'Worsening orthopnea', 'Heart failure with orthopnea'],
      related: ['Dyspnea', 'Pitting edema', 'Pulmonary congestion', 'Diuretic'],
      synonyms: ['Extra pillows to breathe (plain)']
    },
    {
      word: 'Diaphoresis',
      ipa: '/ˌdaɪəfəˈriːsɪs/',
      pos: 'noun',
      level: 'C1',
      specialty: 'Emergency Medicine',
      scene: 'Emergency Department',
      zh: '大汗淋漓、出冷汗。',
      definition: 'Profuse, abnormal sweating, often associated with pain, shock, myocardial infarction, or hypoglycemia.',
      uk: 'diaphoresis',
      us: 'diaphoresis',
      root: 'dia- (through) + phorein (to carry)',
      example: 'The patient presented with substernal chest pain and marked diaphoresis.',
      exampleZh: '患者表现为胸骨后疼痛伴明显大汗。',
      collocations: ['Cool diaphoresis', 'Chest pain with diaphoresis', 'Nocturnal diaphoresis'],
      related: ['Hyperhidrosis', 'Syncope', 'Hypoglycemia', 'ACS'],
      synonyms: ['Sweating (plain)', 'Perspiration']
    },
    {
      word: 'Troponin',
      ipa: '/trəˈpoʊnɪn/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Laboratory Medicine',
      scene: 'Clinical Laboratory',
      zh: '肌钙蛋白（心肌损伤特异性生物标志物）。',
      definition: 'A protein complex released into the bloodstream when cardiac muscle is injured.',
      uk: 'troponin',
      us: 'troponin',
      root: 'tropo- (turn/change)',
      example: 'High-sensitivity troponin I is elevated at 412 ng/L; please read back.',
      exampleZh: '高敏肌钙蛋白 I 升高至 412 ng/L，请复述确认。',
      collocations: ['High-sensitivity troponin', 'Serial troponins', 'Elevated troponin'],
      related: ['Critical value', 'Read-back', 'ECG', 'Myocardial infarction'],
      synonyms: ['Cardiac biomarker']
    },
    {
      word: 'Anticoagulant',
      ipa: '/ˌæntikoʊˈæɡjələnt/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Pharmacology',
      scene: 'Hospital Pharmacy',
      zh: '抗凝药（俗称血液稀释剂）。',
      definition: 'A medication that slows or inhibits blood clot formation.',
      uk: 'anticoagulant',
      us: 'anticoagulant',
      root: 'anti- (against) + coagul- (clot)',
      example: 'Explain clearly why the patient must not double-dose an anticoagulant.',
      exampleZh: '向患者清楚解释为何绝不能加倍服用抗凝药。',
      collocations: ['Oral anticoagulant', 'Anticoagulant therapy', 'Bleeding risk'],
      related: ['INR', 'Hemorrhage', 'Thrombosis', 'Warfarin'],
      synonyms: ['Blood thinner (plain)']
    },
    {
      word: 'Diuretic',
      ipa: '/ˌdaɪjʊˈrɛtɪk/',
      pos: 'noun / adj',
      level: 'B2',
      specialty: 'Pharmacology',
      scene: 'Hospital Pharmacy',
      zh: '利尿剂（通俗称“排水药/水丸”）。',
      definition: 'A medication that promotes the excretion of water and electrolytes through the kidneys.',
      uk: 'diuretic',
      us: 'diuretic',
      root: 'di- (through) + uretic (urine)',
      example: 'Let us review his daily weight and diuretic dose on morning rounds.',
      exampleZh: '我们在早查房时复查他的每日体重和利尿剂剂量。',
      collocations: ['Loop diuretic', 'Diuretic dose', 'Daily weight chart'],
      related: ['Edema', 'Heart failure', 'Electrolytes', 'Potassium'],
      synonyms: ['Water pill (plain)']
    },
    {
      word: 'Edema',
      ipa: '/ɪˈdiːmə/',
      pos: 'noun',
      level: 'B1',
      specialty: 'Internal Medicine',
      scene: 'Inpatient Ward',
      zh: '水肿（组织间隙液体积聚）。',
      definition: 'Swelling caused by excess fluid trapped in the body’s tissues.',
      uk: 'oedema',
      us: 'edema',
      root: 'oidema (swelling)',
      example: 'Physical examination revealed bilateral pitting edema of the lower extremities.',
      exampleZh: '体格检查示双下肢凹陷性水肿。',
      collocations: ['Pitting edema', 'Peripheral edema', 'Pulmonary edema', 'Pedal edema'],
      related: ['Orthopnea', 'Heart failure', 'Ascites', 'Diuretic'],
      synonyms: ['Swelling (plain)', 'Fluid retention']
    },
    {
      word: 'Consolidation',
      ipa: '/kənˌsɒlɪˈdeɪʃən/',
      pos: 'noun',
      level: 'C1',
      specialty: 'Radiology',
      scene: 'Radiology Department',
      zh: '肺实变（影像学术语）。',
      definition: 'Filling of alveolar airspaces with fluid, pus, blood, or cells, appearing opaque on imaging.',
      uk: 'consolidation',
      us: 'consolidation',
      root: 'con- (together) + solid (firm)',
      example: 'Chest CT demonstrates right lower lobe consolidation consistent with pneumonia.',
      exampleZh: '胸部 CT 示右肺下叶实变，符合肺炎表现。',
      collocations: ['Evidence of consolidation', 'Lobar consolidation', 'Patchy consolidation'],
      related: ['Pneumonia', 'Chest X-ray', 'Infiltrate', 'Lesion'],
      synonyms: ['Opacity (imaging)', 'Shadow in the lung (plain)']
    },
    {
      word: 'Ejection Fraction',
      ipa: '/ɪˈdʒɛkʃən ˈfrækʃən/',
      pos: 'noun',
      level: 'C1',
      specialty: 'Cardiology',
      scene: 'Inpatient Ward',
      zh: '射血分数（评估心室泵血功能的关键指标）。',
      definition: 'The percentage of blood leaving the left ventricle with each contraction.',
      uk: 'ejection fraction',
      us: 'ejection fraction',
      root: 'eject (push out) + fraction (portion)',
      example: 'Echocardiography showed a reduced left ventricular ejection fraction of 38%.',
      exampleZh: '超声心动图示左心室射血分数降低至 38%。',
      collocations: ['Reduced ejection fraction', 'Preserved EF', 'Echocardiogram'],
      related: ['Heart failure', 'Left ventricle', 'Cardiac output', 'HFrEF'],
      synonyms: ['LVEF']
    },
    {
      word: 'Urticaria',
      ipa: '/ˌɜːrtɪˈkɛəriə/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Allergy / Dermatology',
      scene: 'Emergency Department',
      zh: '荨麻疹（风团）。',
      definition: 'Transient, raised, pruritic wheals on the skin commonly triggered by an allergic reaction.',
      uk: 'urticaria',
      us: 'urticaria',
      root: 'urtica (nettle)',
      example: 'The patient reported generalized urticaria after taking penicillin.',
      exampleZh: '患者自述服用青霉素后出现全身荨麻疹。',
      collocations: ['Acute urticaria', 'Penicillin-induced hives', 'Anaphylaxis screening'],
      related: ['Pruritus', 'Angioedema', 'Allergy wristband', 'Anaphylaxis'],
      synonyms: ['Hives (plain)', 'Wheals']
    },
    {
      word: 'Syncope',
      ipa: '/ˈsɪŋkəpi/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Neurology / Cardiology',
      scene: 'Emergency Department',
      zh: '晕厥（一过性意识丧失）。',
      definition: 'A temporary loss of consciousness caused by a sudden decrease in cerebral blood flow.',
      uk: 'syncope',
      us: 'syncope',
      root: 'syn- (together) + kope (cut short)',
      example: 'Was the syncope preceded by palpitations or lightheadedness?',
      exampleZh: '晕厥前是否有心悸或头晕？',
      collocations: ['Vasovagal syncope', 'Exertional syncope', 'Syncopal episode'],
      related: ['Hypotension', 'Arrhythmia', 'Prodrome', 'Vertigo'],
      synonyms: ['Fainting (plain)', 'Passing out']
    },
    {
      word: 'Hemoglobin',
      ipa: '/ˌhiːməˈɡloʊbɪn/',
      pos: 'noun',
      level: 'B1',
      specialty: 'Laboratory Medicine',
      scene: 'Clinical Laboratory',
      zh: '血红蛋白。',
      definition: 'The iron-containing protein in red blood cells responsible for carrying oxygen.',
      uk: 'haemoglobin',
      us: 'hemoglobin',
      root: 'hemo- (blood) + globin (protein)',
      example: 'The patient’s hemoglobin level is below the reference range.',
      exampleZh: '患者的血红蛋白水平低于参考范围。',
      collocations: ['Low hemoglobin', 'Reference range', 'Complete blood count'],
      related: ['Anemia', 'Hematocrit', 'Red blood cell', 'Platelet'],
      synonyms: ['Hb / Hgb']
    },
    {
      word: 'Otitis Media',
      ipa: '/oʊˈtaɪtɪs ˈmiːdiə/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Pediatrics',
      scene: 'Pediatrics Clinic',
      zh: '中耳炎。',
      definition: 'Inflammation or infection of the middle ear space, very common in young children.',
      uk: 'otitis media',
      us: 'otitis media',
      root: 'ot- (ear) + -itis (inflammation)',
      example: 'Examination with an otoscope confirmed acute otitis media.',
      exampleZh: '耳镜检查确认了急性中耳炎。',
      collocations: ['Acute otitis media', 'Tympanic membrane', 'Weight-based dosing'],
      related: ['Otoscope', 'Fever', 'Analgesic', 'Antibiotic'],
      synonyms: ['Ear infection (plain)']
    },
    {
      word: 'Rupture of Membranes',
      ipa: '/ˈrʌptʃər əv ˈmɛmbreɪnz/',
      pos: 'noun',
      level: 'B2',
      specialty: 'OB/GYN',
      scene: 'OB/GYN Suite',
      zh: '胎膜破裂（破水）。',
      definition: 'Breaking of the amniotic sac prior to or during labor, releasing amniotic fluid.',
      uk: 'rupture of membranes',
      us: 'rupture of membranes',
      root: 'rupt- (break)',
      example: 'Have you noticed any clear fluid leakage suggesting rupture of membranes?',
      exampleZh: '您有没有注意到提示破水的清亮液体流出？',
      collocations: ['Premature rupture of membranes', 'Fluid color', 'Time of rupture'],
      related: ['Contractions', 'Fetal heart rate', 'Preterm labor', 'Amniotic fluid'],
      synonyms: ['Water broke (plain)', 'ROM']
    },
    {
      word: 'Informed Consent',
      ipa: '/ɪnˈfɔːrmd kənˈsɛnt/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Clinical Communication',
      scene: 'Operating Theatre',
      zh: '知情同意。',
      definition: 'Permission granted by a patient after full explanation of risks, benefits, and alternatives.',
      uk: 'informed consent',
      us: 'informed consent',
      root: 'inform + consent (agree together)',
      example: 'We must obtain informed consent before beginning the procedure.',
      exampleZh: '在开始操作前，我们必须获得知情同意。',
      collocations: ['Obtain informed consent', 'Sign a consent form', 'Risks and benefits'],
      related: ['Surgical timeout', 'Autonomy', 'Procedure', 'Complications'],
      synonyms: ['Procedural consent']
    },
    {
      word: 'Hypotension',
      ipa: '/ˌhaɪpoʊˈtɛnʃən/',
      pos: 'noun',
      level: 'B1',
      specialty: 'Critical Care',
      scene: 'Emergency Department',
      zh: '低血压。',
      definition: 'Abnormally low blood pressure that may impair organ perfusion.',
      uk: 'hypotension',
      us: 'hypotension',
      root: 'hypo- (low) + tension (pressure)',
      example: 'Persistent hypotension despite fluid resuscitation warrants urgent evaluation.',
      exampleZh: '液体复苏后仍持续低血压需立即评估。',
      collocations: ['Orthostatic hypotension', 'Systolic BP', 'Hemodynamic instability'],
      related: ['Hypertension', 'Shock', 'Vasopressor', 'Perfusion'],
      synonyms: ['Low blood pressure (plain)']
    },
    {
      word: 'Hematuria',
      ipa: '/ˌhiːməˈtjʊəriə/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Nephrology',
      scene: 'Outpatient Clinic',
      zh: '血尿。',
      definition: 'Presence of red blood cells in the urine, either visible (gross) or microscopic.',
      uk: 'haematuria',
      us: 'hematuria',
      root: 'hema- (blood) + -uria (urine)',
      example: 'Painless gross hematuria requires prompt urologic evaluation.',
      exampleZh: '无痛性肉眼血尿需及时泌尿科评估。',
      collocations: ['Gross hematuria', 'Microscopic hematuria', 'Urinalysis'],
      related: ['Nephrolithiasis', 'Dysuria', 'Cystoscopy', 'Proteinuria'],
      synonyms: ['Blood in the urine (plain)']
    },
    {
      word: 'Tachypnea',
      ipa: '/ˌtækɪpˈniːə/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Pulmonology',
      scene: 'Emergency Department',
      zh: '呼吸急促（呼吸频率增快）。',
      definition: 'Abnormally rapid breathing, typically > 20 breaths per minute in adults at rest.',
      uk: 'tachypnoea',
      us: 'tachypnea',
      root: 'tachy- (fast) + -pnea (breathing)',
      example: 'The nurse noted tachypnea with a respiratory rate of 28 per minute.',
      exampleZh: '护士记录到患者呼吸急促，呼吸频率 28 次/分。',
      collocations: ['Mild tachypnea', 'Respiratory rate', 'Tachypnea and fever'],
      related: ['Dyspnea', 'Tachycardia', 'Oxygen saturation', 'SpO2'],
      synonyms: ['Rapid breathing (plain)']
    },
    {
      word: 'Auscultation',
      ipa: '/ˌɔːskəlˈteɪʃən/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Clinical Skills',
      scene: 'Outpatient Clinic',
      zh: '听诊。',
      definition: 'Listening to internal sounds of the body, usually with a stethoscope.',
      uk: 'auscultation',
      us: 'auscultation',
      root: 'auscultare (to listen)',
      example: 'On lung auscultation, fine crackles were heard at both bases.',
      exampleZh: '肺部听诊于双肺底闻及细湿啰音。',
      collocations: ['Cardiac auscultation', 'Lung auscultation', 'Bowel sounds'],
      related: ['Stethoscope', 'Palpation', 'Percussion', 'Inspection'],
      synonyms: ['Listening to heart/lungs']
    },
    {
      word: 'Analgesic',
      ipa: '/ˌænəlˈdʒiːzɪk/',
      pos: 'noun / adj',
      level: 'B2',
      specialty: 'Pharmacology',
      scene: 'Hospital Pharmacy',
      zh: '镇痛药（通俗称止痛药）。',
      definition: 'A medication used to relieve pain without causing loss of consciousness.',
      uk: 'analgesic',
      us: 'analgesic',
      root: 'an- (without) + -algia (pain)',
      example: 'Paracetamol is a commonly used first-line analgesic for mild pain.',
      exampleZh: '对乙酰氨基酚是轻度疼痛常用的一线镇痛药。',
      collocations: ['Oral analgesic', 'Multimodal analgesia', 'Pain relief'],
      related: ['NSAID', 'Opioid', 'Pain scale', 'Antipyretic'],
      synonyms: ['Painkiller (plain)']
    },
    {
      word: 'Pruritus',
      ipa: '/prʊˈraɪtəs/',
      pos: 'noun',
      level: 'B2',
      specialty: 'Dermatology',
      scene: 'Outpatient Clinic',
      zh: '皮肤瘙痒。',
      definition: 'An uncomfortable, irritating sensation on the skin that provokes the desire to scratch.',
      uk: 'pruritus',
      us: 'pruritus',
      root: 'prurire (to itch)',
      example: 'He reported mild pruritus after starting the new antibiotic.',
      exampleZh: '开始使用新抗生素后他主诉轻度皮肤瘙痒。',
      collocations: ['Generalized pruritus', 'Allergic rash', 'Relieve itching'],
      related: ['Urticaria', 'Erythema', 'Antihistamine', 'Adverse reaction'],
      synonyms: ['Itching (plain)']
    }
  ],

  // Word Roots, Prefixes & Suffixes Network
  wordParts: [
    { part: 'CARDIO-', type: 'Root', meaning: 'Heart · 心脏', color: '#3D9DA5', words: ['Cardiology (心脏病学)', 'Cardiologist (心脏科医生)', 'Cardiomyopathy (心肌病)', 'Cardiomegaly (心脏扩大)', 'Cardiovascular (心血管的)', 'Cardiotoxicity (心脏毒性)'] },
    { part: 'NEURO-', type: 'Root', meaning: 'Nerve / Nervous system · 神经', color: '#17394B', words: ['Neurology (神经病学)', 'Neuropathy (神经病变)', 'Neuralgia (神经痛)', 'Neuroimaging (神经影像)', 'Neurosurgeon (神经外科医生)'] },
    { part: 'HEPATO-', type: 'Root', meaning: 'Liver · 肝脏', color: '#4A7C7E', words: ['Hepatology (肝病学)', 'Hepatitis (肝炎)', 'Hepatomegaly (肝肿大)', 'Hepatotoxicity (肝毒性)', 'Hepatic encephalopathy (肝性脑病)'] },
    { part: 'NEPHRO-', type: 'Root', meaning: 'Kidney · 肾脏', color: '#2F6F7E', words: ['Nephrology (肾脏病学)', 'Nephritis (肾炎)', 'Nephrolithiasis (肾结石)', 'Nephrotoxic (肾毒性的)', 'Nephrectomy (肾切除术)'] },
    { part: '-ITIS', type: 'Suffix', meaning: 'Inflammation · 炎症', color: '#B85C5C', words: ['Gastritis (胃炎)', 'Appendicitis (阑尾炎)', 'Otitis media (中耳炎)', 'Hepatitis (肝炎)', 'Pericarditis (心包炎)'] },
    { part: '-ECTOMY', type: 'Suffix', meaning: 'Surgical removal · 切除术', color: '#5A6E82', words: ['Appendectomy (阑尾切除术)', 'Cholecystectomy (胆囊切除术)', 'Tonsillectomy (扁桃体切除术)', 'Mastectomy (乳腺切除术)'] },
    { part: '-OLOGY', type: 'Suffix', meaning: 'Study of · 学科、研究', color: '#3D9DA5', words: ['Pathology (病理学)', 'Cardiology (心脏病学)', 'Radiology (放射学)', 'Pharmacology (药理学)', 'Immunology (免疫学)'] },
    { part: 'HYPER-', type: 'Prefix', meaning: 'Excessive / High · 过高、过多', color: '#C47D3E', words: ['Hypertension (高血压)', 'Hyperglycemia (高血糖)', 'Hyperthyroidism (甲亢)', 'Hyperkalemia (高钾血症)'] },
    { part: 'HYPO-', type: 'Prefix', meaning: 'Deficient / Low · 偏低、不足', color: '#4E7AA6', words: ['Hypotension (低血压)', 'Hypoglycemia (低血糖)', 'Hypoxia (低氧血症)', 'Hypothermia (低体温)'] },
    { part: '-ALGIA', type: 'Suffix', meaning: 'Pain · 疼痛', color: '#9E5B6B', words: ['Neuralgia (神经痛)', 'Myalgia (肌痛)', 'Arthralgia (关节痛)', 'Cephalalgia (头痛)'] }
  ],

  // BrE vs AmE Reference Table
  ukUsDiffs: [
    { uk: 'A&E (Accident & Emergency)', us: 'ER / ED (Emergency Dept.)', zh: '急诊科' },
    { uk: 'Paracetamol', us: 'Acetaminophen', zh: '对乙酰氨基酚' },
    { uk: 'Adrenaline', us: 'Epinephrine', zh: '肾上腺素' },
    { uk: 'Haemoglobin', us: 'Hemoglobin', zh: '血红蛋白' },
    { uk: 'Oedema', us: 'Edema', zh: '水肿' },
    { uk: 'Anaesthesia', us: 'Anesthesia', zh: '麻醉' },
    { uk: 'Dyspnoea', us: 'Dyspnea', zh: '呼吸困难' },
    { uk: 'Theatre (Operating)', us: 'Operating Room (OR)', zh: '手术室' },
    { uk: 'GP (General Practitioner)', us: 'PCP (Primary Care Physician)', zh: '全科医生' },
    { uk: 'Paediatrics', us: 'Pediatrics', zh: '儿科' }
  ],

  // Medical Abbreviations with Context/Ambiguity Notes
  abbreviations: [
    { abbr: 'BP', full: 'Blood Pressure', zh: '血压', note: 'Always specify systolic/diastolic in mmHg.' },
    { abbr: 'HR', full: 'Heart Rate', zh: '心率', note: 'Measured in beats per minute (bpm).' },
    { abbr: 'RR', full: 'Respiratory Rate', zh: '呼吸频率', note: 'Measured in breaths per minute.' },
    { abbr: 'SpO₂', full: 'Peripheral Oxygen Saturation', zh: '外周血氧饱和度', note: 'Normal typically 95–100% on room air.' },
    { abbr: 'ECG / EKG', full: 'Electrocardiogram', zh: '心电图', note: 'UK commonly uses ECG; US uses both ECG and EKG.' },
    { abbr: 'CBC', full: 'Complete Blood Count', zh: '全血细胞计数', note: 'In UK often called FBC (Full Blood Count).' },
    { abbr: 'MRI', full: 'Magnetic Resonance Imaging', zh: '磁共振成像', note: 'Screen for metallic implants before scan.' },
    { abbr: 'CT', full: 'Computed Tomography', zh: '计算机断层扫描', note: 'Check contrast allergy & renal function if enhanced.' },
    { abbr: 'ICU', full: 'Intensive Care Unit', zh: '重症监护室', note: 'Critical care; UK may also say ITU.' },
    { abbr: 'SBAR', full: 'Situation, Background, Assessment, Recommendation', zh: '结构化交班框架', note: 'WHO-recommended handover structure.' },
    { abbr: 'MS', full: 'Morphine Sulfate / Multiple Sclerosis / Mitral Stenosis', zh: '多义高危缩写', note: '⚠️ Ambiguous! Avoid in medication orders; write in full.' },
    { abbr: 'U / QD', full: 'Units / Once Daily (Unsafe)', zh: '高危禁用缩写', note: '⚠️ ISMP Do-Not-Use! Write “units” and “daily” in full to prevent 10× dosing errors.' }
  ],

  // Clinical Expressions by Function
  expressions: [
    {
      cat: 'Asking Questions · 问诊提问',
      items: [
        { en: 'What brings you in today?', zh: '今天是什么情况让您来看诊？', ctx: 'Chief complaint opener' },
        { en: 'When did the pain start, and was it sudden or gradual?', zh: '疼痛什么时候开始的？是突然还是逐渐加重的？', ctx: 'Onset' },
        { en: 'Does the pain radiate to your arm, back, or jaw?', zh: '疼痛会放射到手臂、背部或下颌吗？', ctx: 'Radiation' },
        { en: 'On a scale of zero to ten, how would you rate your pain?', zh: '0到10分，您的疼痛打几分？', ctx: 'Severity' }
      ]
    },
    {
      cat: 'Describing Symptoms · 描述症状',
      items: [
        { en: 'The patient reports sharp, intermittent chest discomfort.', zh: '患者主诉尖锐、间歇性胸部不适。', ctx: 'Charting' },
        { en: 'It feels like heavy pressure or tightness across my chest.', zh: '感觉胸口像压了重物或发紧。', ctx: 'Patient voice' },
        { en: 'I have been feeling short of breath on exertion.', zh: '我一活动就觉得气短。', ctx: 'Dyspnea' }
      ]
    },
    {
      cat: 'Reassuring Patients · 共情与安抚',
      items: [
        { en: 'I understand this must be worrying for you.', zh: '我理解这肯定让您非常担心。', ctx: 'Empathy' },
        { en: 'We are going to run a few quick tests to keep you safe.', zh: '我们会做几项快速检查来保障您的安全。', ctx: 'Reassurance' },
        { en: 'I will explain every step as we go.', zh: '接下来每一步我都会向您解释清楚。', ctx: 'Transparency' }
      ]
    },
    {
      cat: 'Explaining Procedures · 解释检查与操作',
      items: [
        { en: 'We would like to perform an ECG and some blood tests.', zh: '我们想为您做心电图和一些抽血检查。', ctx: 'Investigations' },
        { en: 'You may feel a brief pinch when I insert the needle.', zh: '扎针时您可能会感到短暂的刺痛。', ctx: 'Blood draw' },
        { en: 'Take a deep breath in and hold it for a second.', zh: '深吸一口气，然后屏住一秒钟。', ctx: 'Exam / CT' }
      ]
    },
    {
      cat: 'Clarifying & Read-back · 确认与复述',
      items: [
        { en: 'Let me make sure I have understood everything correctly.', zh: '让我确认一下是否完全理解了您的意思。', ctx: 'Summary' },
        { en: 'Do you mean you are having difficulty catching your breath?', zh: '您的意思是呼吸有些困难、喘不上气吗？', ctx: 'Plain clarification' },
        { en: 'Read-back: high-sensitivity troponin I is 412 ng/L.', zh: '复述确认：高敏肌钙蛋白 I 为 412 ng/L。', ctx: 'Critical value' }
      ]
    },
    {
      cat: 'Giving Recommendations · 治疗建议与红旗征',
      items: [
        { en: 'Take one tablet twice daily after meals.', zh: '每日两次，每次一片，饭后服用。', ctx: 'Medication' },
        { en: 'Please come back right away if your breathing worsens.', zh: '如果呼吸困难加重，请立即返院。', ctx: 'Red flags' },
        { en: 'Do not exceed the recommended dose.', zh: '请勿超过推荐剂量。', ctx: 'Safety' }
      ]
    }
  ],

  // Medical Grammar in Context
  grammar: [
    { tense: 'Present Simple', use: 'Describing current symptoms & routine', ex: 'The patient reports chest pain radiating to the left arm.', wrong: 'The patient is report chest pain.', tip: 'Third-person singular takes -s (reports, denies, complains of).' },
    { tense: 'Present Perfect', use: 'Duration of ongoing illness / history', ex: 'I have had a fever for three days.', wrong: 'I have a fever since three days.', tip: 'Use “for + duration” or “since + starting point”.' },
    { tense: 'Past Simple', use: 'Completed past surgery or event', ex: 'The patient underwent an appendectomy last year.', wrong: 'The patient has undergone surgery last year.', tip: 'Time markers like “last year / yesterday” require Past Simple.' },
    { tense: 'Passive Voice', use: 'Objective medical records & procedures', ex: 'A blood sample was collected and sent to the laboratory.', wrong: 'A blood sample collected to laboratory.', tip: 'Focuses on the procedure rather than who did it.' },
    { tense: 'Modal Verbs', use: 'Polite advice, necessity & caution', ex: 'You should avoid strenuous exercise until cleared by your doctor.', wrong: 'You must to avoid exercise.', tip: 'Should (advice), may/might (possibility), must not (prohibition).' },
    { tense: 'First Conditional', use: 'Red-flag instructions & risks', ex: 'If the symptoms worsen, seek immediate medical attention.', wrong: 'If the symptoms will worsen, seek care.', tip: 'If-clause uses Present Simple, main clause uses imperative or “will”.' }
  ],

  // 12 Medical Academy Course Units (7-part structure)
  courses: [
    { id: 'u1', code: 'UNIT 01', title: 'Greeting and Introduction', zh: '问候、自我介绍与建立信任', level: 'A2', minutes: 12, scene: 'er', vocab: ['Clinician badge', 'Consent', 'Chief complaint'], listening: 'Good morning, Mr. Chen. I am Dr. Lin, the emergency physician looking after you today.', speaking: 'Good morning. My name is Dr. Lin. I will be looking after you today.', reading: 'Introducing yourself clearly reduces patient anxiety and supports safe, person-centered care.', writing: 'Write a 2-sentence opening greeting including your name, role, and purpose.', quiz: { q: 'Which opening is most natural and professional?', opts: ['What is your problem?', 'Good morning. I am Dr. Lin. How may I help you today?', 'Tell me pain now.'], ans: 1 } },
    { id: 'u2', code: 'UNIT 02', title: 'Chief Complaint', zh: '主诉采集与开放式开场', level: 'A2', minutes: 15, scene: 'er', vocab: ['Chest discomfort', 'Onset', 'Dyspnea'], listening: 'I have been experiencing severe chest pain for the past thirty minutes.', speaking: 'What brings you into the hospital today?', reading: 'Always begin with an open-ended question before narrowing down with focused follow-ups.', writing: 'Summarize a chief complaint in one chart line (e.g., “62yo M presenting with...”).', quiz: { q: 'Best follow-up after “I have chest pain”?', opts: ['When did the pain start?', 'Do you like coffee?', 'Go home now.'], ans: 0 } },
    { id: 'u3', code: 'UNIT 03', title: 'History of Present Illness', zh: '现病史采集（OPQRST 框架）', level: 'B1', minutes: 20, scene: 'er', vocab: ['Onset', 'Radiation', 'Diaphoresis'], listening: 'It feels like heavy pressure on my chest, and it goes down my left arm.', speaking: 'Does the pain spread to your arm, back, or jaw?', reading: 'OPQRST helps structure HPI: Onset, Provocation, Quality, Radiation, Severity, Timing.', writing: 'Draft 3 focused HPI questions for a patient with shortness of breath.', quiz: { q: 'Which question checks “Radiation”?', opts: ['How old are you?', 'Does the pain spread anywhere else?', 'Did you eat breakfast?'], ans: 1 } },
    { id: 'u4', code: 'UNIT 04', title: 'Past Medical History', zh: '既往史与慢性病询问', level: 'B1', minutes: 15, scene: 'ward', vocab: ['Hypertension', 'Diabetes', 'Surgery'], listening: 'Have you ever been diagnosed with high blood pressure or heart disease?', speaking: 'Have you had any major surgeries or hospitalizations in the past?', reading: 'Distinguish active chronic conditions from resolved childhood illnesses when documenting PMH.', writing: 'Convert “He had sugar sickness 10 years” into professional medical English.', quiz: { q: 'Correct tense for a completed surgery in 2019?', opts: ['He has undergone surgery in 2019.', 'He underwent surgery in 2019.', 'He undergo surgery in 2019.'], ans: 1 } },
    { id: 'u5', code: 'UNIT 05', title: 'Medication & Allergy History', zh: '用药史与药物过敏核查', level: 'B1', minutes: 16, scene: 'pharmacy', vocab: ['Anticoagulant', 'Penicillin', 'Urticaria'], listening: 'Are you allergic to any medicines or contrast dye?', speaking: 'What kind of reaction do you get when you take penicillin?', reading: 'Always ask not only what drug caused an allergy, but also the specific reaction (rash, hives, airway swelling).', writing: 'Document “penicillin causes hives” safely in one line.', quiz: { q: 'Why avoid writing “6 U insulin QD”?', opts: ['Too long', '“U” may be misread as “0”, risking 10× error', 'Patients hate abbreviations'], ans: 1 } },
    { id: 'u6', code: 'UNIT 06', title: 'Physical Examination', zh: '体格检查口令与安抚', level: 'B1', minutes: 15, scene: 'ward', vocab: ['Stethoscope', 'Auscultation', 'Edema'], listening: 'Take a deep breath in through your mouth and let it out slowly.', speaking: 'I am going to listen to your heart and lungs now.', reading: 'Explain each examination step briefly before touching the patient to maintain comfort and dignity.', writing: 'Write 2 polite instructions for checking ankle edema.', quiz: { q: 'Plain-language term for “auscultate”?', opts: ['Listen with a stethoscope', 'Take a blood test', 'Order an X-ray'], ans: 0 } },
    { id: 'u7', code: 'UNIT 07', title: 'Explaining Investigations', zh: '解释检查项目与危急值复述', level: 'B2', minutes: 18, scene: 'lab', vocab: ['Troponin', 'Consolidation', 'CT scanner'], listening: 'Calling with a critical value for Mr. Chen: high-sensitivity troponin is elevated at 412 nanograms per liter.', speaking: 'Read-back: troponin I is 412 nanograms per liter.', reading: 'Use closed-loop communication (read-back) when receiving critical lab values by telephone.', writing: 'Write a clear explanation for why an ECG is needed right now.', quiz: { q: 'First safety step when receiving a critical value by phone?', opts: ['Hang up quickly', 'Read back the exact patient ID and value', 'Guess the cause'], ans: 1 } },
    { id: 'u8', code: 'UNIT 08', title: 'Discussing Diagnosis', zh: '解释诊断与通俗化转化', level: 'B2', minutes: 18, scene: 'ward', vocab: ['Myocardial infarction', 'Orthopnea', 'Ejection fraction'], listening: 'Do you need extra pillows to breathe comfortably at night?', speaking: 'Your heart is working a little harder than usual to pump fluid.', reading: 'Avoid unexplained jargon when speaking with patients; pair clinical terms with plain language.', writing: 'Translate “orthopnea and pitting edema” into patient-friendly English.', quiz: { q: 'Patient-friendly equivalent of “diuretic”?', opts: ['Water pill', 'Pain killer', 'Blood thinner'], ans: 0 } },
    { id: 'u9', code: 'UNIT 09', title: 'Explaining Treatment & Consent', zh: '治疗方案与知情同意', level: 'B2', minutes: 20, scene: 'or', vocab: ['Informed consent', 'Surgical timeout', 'Anesthesia'], listening: 'Team, please pause for our surgical time out. Confirmed patient name, procedure, and allergies?', speaking: 'Let us perform the surgical time-out before incision.', reading: 'WHO Surgical Safety Checklist requires verbal confirmation of identity, site, procedure, and allergies.', writing: 'List the 3 key items verified during a surgical time-out.', quiz: { q: 'When does a surgical time-out happen?', opts: ['After discharge', 'Immediately before skin incision', 'Next week'], ans: 1 } },
    { id: 'u10', code: 'UNIT 10', title: 'Breaking Bad News (SPIKES)', zh: '坏消息告知与共情沟通', level: 'C1', minutes: 22, scene: 'obgyn', vocab: ['SPIKES', 'Empathy', 'Clarification'], listening: 'I understand that this must be very worrying for you. Let us go through everything together.', speaking: 'I am sorry to share some difficult news. Is there someone you would like here with you?', reading: 'The SPIKES framework: Setting, Perception, Invitation, Knowledge, Emotions, Strategy & Summary.', writing: 'Write an empathetic response to “Is this something serious?”', quiz: { q: 'What does “E” stand for in SPIKES?', opts: ['Emergency', 'Emotions (empathetic response)', 'Equipment'], ans: 1 } },
    { id: 'u11', code: 'UNIT 11', title: 'Discharge & Red Flags', zh: '出院指导与危险信号', level: 'B2', minutes: 14, scene: 'peds', vocab: ['Discharge', 'Fever red flags', 'Weight-based dose'], listening: 'Please come back right away if your child has trouble breathing or refuses fluids.', speaking: 'We calculate the exact dose by your child’s weight.', reading: 'Effective discharge instructions specify warning signs, exact medication timing, and follow-up plans.', writing: 'Write 2 red-flag return instructions for acute fever in a child.', quiz: { q: 'Safest way to dose pediatric ibuprofen?', opts: ['By weight (mg/kg)', 'Guess with adult tablet', 'By shoe size'], ans: 0 } },
    { id: 'u12', code: 'UNIT 12', title: 'Clinical Handover & Academic Q&A', zh: 'SBAR 交接班与学术答辩', level: 'C1', minutes: 20, scene: 'academic', vocab: ['SBAR', 'IMRaD', 'Sample size'], listening: 'Your sample size seems modest. Are further multicenter trials warranted?', speaking: 'That is a very thoughtful question. We acknowledge the modest sample size.', reading: 'SBAR keeps interprofessional handovers concise and actionable; academic Q&A stays polite and data-driven.', writing: 'Write a 4-line SBAR handover for a chest pain patient.', quiz: { q: 'Best response to a tough reviewer comment?', opts: ['You are wrong.', 'Thank you for this thoughtful point; we acknowledge the modest sample size.', 'Ignore it.'], ans: 1 } },
    { id: 'u13', code: 'UNIT 13', title: 'Calgary-Cambridge: Opening & ICE', zh: '卡尔加里-剑桥问诊框架与 ICE 探询（OET 核心）', level: 'B2', minutes: 18, scene: 'er', vocab: ['Ideas', 'Concerns', 'Expectations'], listening: 'What concerns you most about these symptoms, and what were you hoping we could do for you today?', speaking: 'Is there anything specific worrying you about this pain?', reading: 'Based on the Calgary-Cambridge Guide used in OET Medicine Speaking: explore Ideas, Concerns, and Expectations (ICE) early to build rapport and gather accurate history.', writing: 'Write 3 open questions that uncover a patient’s Ideas, Concerns, and Expectations.', quiz: { q: 'What does “C” stand for in the ICE framework?', opts: ['Consent', 'Concerns (what worries the patient)', 'Diagnosis'], ans: 1 } },
    { id: 'u14', code: 'UNIT 14', title: 'Chunk & Check + Shared Decision-Making', zh: '分段告知与共同决策（OET 高分策略）', level: 'B2', minutes: 18, scene: 'pharmacy', vocab: ['Plain language', 'Shared decision', 'Teach-back'], listening: 'How do you feel about starting this blood pressure medication, and does that make sense so far?', speaking: 'Let me pause there — do you have any questions so far?', reading: 'Instead of overwhelming patients with medical jargon, use Chunk and Check: share one simple piece of information, then check understanding before moving on.', writing: 'Rewrite “We will initiate antihypertensive pharmacotherapy” using Chunk & Check plain English.', quiz: { q: 'What is the core habit of “Chunk and Check”?', opts: ['Read the whole chart fast', 'Give small blocks of plain info and check understanding', 'Use Latin terms'], ans: 1 } },
    { id: 'u15', code: 'UNIT 15', title: 'Safety-Netting & Closing the Session', zh: '安全网交代与结束问诊（Calgary-Cambridge 第5步）', level: 'B2', minutes: 16, scene: 'ward', vocab: ['Safety-netting', 'Red flags', 'Follow-up'], listening: 'If you develop sudden chest pain or shortness of breath, please go straight to the emergency department.', speaking: 'Just to summarize, we will run these blood tests and review everything next week.', reading: 'Effective safety-netting gives clear warning signs, specifies when and where to return, and checks that the patient feels safe leaving the clinic.', writing: 'Write a 2-sentence safety-netting closing for a patient going home with a fever.', quiz: { q: 'What must good safety-netting always include?', opts: ['Specific warning signs and urgent action', 'Only the doctor’s phone brand', 'No follow-up'], ans: 0 } },
    { id: 'u16', code: 'UNIT 16', title: 'WHO Surgical Safety Checklist (Sign In / Out)', zh: 'WHO 手术安全核查全流程（签入/暂停/签出）', level: 'B2', minutes: 20, scene: 'or', vocab: ['Site marking', 'Antibiotic prophylaxis', 'Instrument count'], listening: 'Has prophylactic antibiotic been administered within the last 60 minutes, and is the operative site clearly marked?', speaking: 'Nurse, please verbally confirm the procedure performed and sponge count.', reading: 'The WHO Surgical Safety Checklist has three verbal checkpoints: Sign In (before anesthesia), Time Out (before incision), and Sign Out (before leaving the OR).', writing: 'List 2 items verbally confirmed during WHO Sign Out.', quiz: { q: 'Which phase checks that instrument, sponge, and needle counts are correct?', opts: ['Sign In', 'Sign Out (before leaving OR)', 'In the waiting room'], ans: 1 } },
    { id: 'u17', code: 'UNIT 17', title: 'I-PASS Safe Shift Handoff Bundle', zh: 'I-PASS 安全交接班框架（AHRQ 标准）', level: 'C1', minutes: 20, scene: 'ward', vocab: ['Illness severity', 'Watcher', 'Contingency plan'], listening: 'This patient is a watcher. If systolic blood pressure drops below 90, bolus 500 milliliters of normal saline and call me.', speaking: 'Let me summarize back to confirm our action list for tonight.', reading: 'Developed by AHRQ / I-PASS Institute: Illness severity, Patient summary, Action list, Situation awareness & contingency planning, and Synthesis by receiver.', writing: 'Write one “If... then...” contingency plan for a patient with rising oxygen needs.', quiz: { q: 'In I-PASS, what does “watcher” mean?', opts: ['A TV viewer', 'A patient currently stable who could deteriorate', 'Discharged home'], ans: 1 } },
    { id: 'u18', code: 'UNIT 18', title: 'Escalation Calls & Telephone SBAR', zh: '电话急救升级沟通（NHS SBAR 规范）', level: 'C1', minutes: 18, scene: 'lab', vocab: ['Escalation', 'Oxygen saturation', 'Deteriorating'], listening: 'I am calling about Mr. Chen in Bay 3. His oxygen saturation dropped to 88 percent on room air, and I recommend immediate evaluation.', speaking: 'I am concerned the patient is deteriorating and needs urgent bedside review.', reading: 'When escalating care by phone (NHS England SBAR guide), state the exact room, acute change, key vital signs, and your specific recommendation immediately.', writing: 'Draft a 4-sentence telephone SBAR escalation call for sudden hypoxia.', quiz: { q: 'What comes LAST in an SBAR escalation call?', opts: ['Situation', 'Background', 'Recommendation (what action you request)'], ans: 2 } }
  ],

  // 7 Conceptual Anatomy Systems + Clickable 3D Organs & Sub-structures
  anatomySystems: [
    { id: 'body', name: 'Body Shell', zh: '体表轮廓', color: '#8FB6C4', layer: true },
    { id: 'skeletal', name: 'Skeletal', zh: '骨骼系统', color: '#E2DCC8', layer: true },
    { id: 'cardiovascular', name: 'Cardiovascular', zh: '心血管系统', color: '#C84B4B', layer: true },
    { id: 'respiratory', name: 'Respiratory', zh: '呼吸系统', color: '#6CA6B8', layer: true },
    { id: 'nervous', name: 'Nervous', zh: '神经系统', color: '#D4A857', layer: true },
    { id: 'digestive', name: 'Digestive', zh: '消化系统', color: '#9E6E58', layer: true },
    { id: 'urinary', name: 'Urinary', zh: '泌尿系统', color: '#7A6B9E', layer: true }
  ],
  organs: {
    heart: {
      name: 'Heart',
      zh: '心脏',
      ipa: '/hɑːrt/',
      system: 'cardiovascular',
      definition: 'A muscular four-chambered organ that pumps oxygenated blood to the body and deoxygenated blood to the lungs.',
      physiology: 'Contracts rhythmically ~60–100 bpm; left ventricle ejects blood into the aorta (cardiac output).',
      structures: [
        { name: 'Aorta', zh: '主动脉', note: 'Largest artery carrying oxygenated blood from the left ventricle.' },
        { name: 'Left Ventricle', zh: '左心室', note: 'Thick-walled chamber pumping blood to systemic circulation.' },
        { name: 'Right Atrium', zh: '右心房', note: 'Receives venous blood from superior/inferior vena cava.' },
        { name: 'Coronary Arteries', zh: '冠状动脉', note: 'Supply oxygen directly to the myocardium.' }
      ],
      diseases: ['Acute Myocardial Infarction', 'Heart Failure', 'Arrhythmia'],
      linkedCourse: 'u8',
      linkedScene: 'er'
    },
    lungs: {
      name: 'Lungs',
      zh: '肺（双肺）',
      ipa: '/lʌŋz/',
      system: 'respiratory',
      definition: 'Paired spongy respiratory organs located in the thoracic cavity responsible for gas exchange.',
      physiology: 'Oxygen diffuses across alveoli into capillaries while carbon dioxide is exhaled.',
      structures: [
        { name: 'Trachea', zh: '气管', note: 'Cartilaginous airway connecting larynx to bronchi.' },
        { name: 'Bronchi', zh: '支气管', note: 'Main branches delivering air into each lung.' },
        { name: 'Alveoli', zh: '肺泡', note: 'Microscopic air sacs where O₂/CO₂ exchange occurs.' }
      ],
      diseases: ['Pneumonia', 'Asthma', 'COPD', 'Pneumothorax'],
      linkedCourse: 'u6',
      linkedScene: 'lab'
    },
    brain: {
      name: 'Brain',
      zh: '大脑',
      ipa: '/breɪn/',
      system: 'nervous',
      definition: 'The central organ of the nervous system controlling cognition, movement, sensation, and vital reflexes.',
      physiology: 'Protected by skull and meninges; receives ~15–20% of total cardiac output.',
      structures: [
        { name: 'Cerebral Cortex', zh: '大脑皮层', note: 'Outer layer governing language, memory, and motor control.' },
        { name: 'Cerebellum', zh: '小脑', note: 'Coordinates balance and fine motor movement.' },
        { name: 'Brainstem', zh: '脑干', note: 'Regulates breathing, heart rate, and consciousness.' }
      ],
      diseases: ['Ischemic Stroke', 'Concussion', 'Encephalopathy'],
      linkedCourse: 'u4',
      linkedScene: 'er'
    },
    liver: {
      name: 'Liver',
      zh: '肝脏',
      ipa: '/ˈlɪvər/',
      system: 'digestive',
      definition: 'The largest internal solid organ performing metabolism, detoxification, protein synthesis, and bile production.',
      physiology: 'Processes nutrients from the hepatic portal vein and regulates drug metabolism.',
      structures: [
        { name: 'Right Lobe', zh: '肝右叶', note: 'Larger lobe under the right hemidiaphragm.' },
        { name: 'Left Lobe', zh: '肝左叶', note: 'Extends across midline toward the epigastrium.' },
        { name: 'Portal Vein', zh: '门静脉', note: 'Delivers nutrient-rich blood from the GI tract.' }
      ],
      diseases: ['Hepatitis', 'Cirrhosis', 'Fatty Liver Disease'],
      linkedCourse: 'u5',
      linkedScene: 'lab'
    },
    stomach: {
      name: 'Stomach',
      zh: '胃',
      ipa: '/ˈstʌmək/',
      system: 'digestive',
      definition: 'A J-shaped muscular organ involved in mechanical churning and enzymatic/acid digestion of food.',
      physiology: 'Secretes hydrochloric acid and pepsinogen to break down proteins into chyme.',
      structures: [
        { name: 'Fundus', zh: '胃底', note: 'Upper dome-shaped portion.' },
        { name: 'Body', zh: '胃体', note: 'Main central region storing food.' },
        { name: 'Pylorus', zh: '幽门', note: 'Regulates passage of chyme into duodenum.' }
      ],
      diseases: ['Gastritis', 'Peptic Ulcer Disease', 'GERD'],
      linkedCourse: 'u3',
      linkedScene: 'ward'
    },
    kidneys: {
      name: 'Kidneys',
      zh: '肾脏',
      ipa: '/ˈkɪdniz/',
      system: 'urinary',
      definition: 'Bean-shaped retroperitoneal organs that filter waste products from blood and regulate fluid/electrolyte balance.',
      physiology: 'Maintain blood pressure via RAAS and produce erythropoietin.',
      structures: [
        { name: 'Renal Cortex', zh: '肾皮质', note: 'Contains glomeruli for blood filtration.' },
        { name: 'Renal Medulla', zh: '肾髓质', note: 'Concentrates urine via loop of Henle.' },
        { name: 'Ureter', zh: '输尿管', note: 'Transports urine to the bladder.' }
      ],
      diseases: ['Chronic Kidney Disease', 'Nephrolithiasis', 'Acute Kidney Injury'],
      linkedCourse: 'u7',
      linkedScene: 'lab'
    },
    ribcage: {
      name: 'Ribcage & Spine',
      zh: '胸廓与脊柱',
      ipa: '/ˈrɪbkeɪdʒ/',
      system: 'skeletal',
      definition: 'Bony protective framework shielding the heart, lungs, and spinal cord while supporting respiration.',
      physiology: 'Intercostal muscles and diaphragm expand the thoracic cavity during inspiration.',
      structures: [
        { name: 'Sternum', zh: '胸骨', note: 'Central flat bone; landmark for CPR compressions.' },
        { name: 'Ribs (1–12)', zh: '肋骨', note: 'Curved bones forming the thoracic cage.' },
        { name: 'Vertebral Column', zh: '脊柱', note: 'Protects the spinal cord and bears body weight.' }
      ],
      diseases: ['Rib Fracture', 'Scoliosis', 'Osteoporosis'],
      linkedCourse: 'u6',
      linkedScene: 'or'
    }
  },
  anatomyQuiz: [
    { q: 'Which chamber pumps oxygenated blood directly into the aorta?', opts: ['Right atrium', 'Left ventricle', 'Right ventricle'], ans: 1, exp: 'The thick-walled left ventricle generates high pressure to eject blood into the aorta.' },
    { q: 'Where does gas exchange (O₂ and CO₂) take place in the lungs?', opts: ['Trachea', 'Alveoli', 'Sternum'], ans: 1, exp: 'Microscopic alveoli are wrapped in capillaries for rapid gas diffusion.' },
    { q: 'Which organ receives nutrient-rich blood via the hepatic portal vein?', opts: ['Liver', 'Brain', 'Kidneys'], ans: 0, exp: 'The liver metabolizes nutrients and drugs from the GI tract.' },
    { q: 'What is the medical term for shortness of breath when lying flat?', opts: ['Hematuria', 'Orthopnea', 'Pruritus'], ans: 1, exp: 'Orthopnea (ortho- upright + -pnea breathing) often signals heart failure.' }
  ],

  // AI Clinical Simulation — Fixed-Case Standardized Patients (6-stage flow, 3 levels)
  simStages: [
    { key: 'greeting', label: '1. Greeting', zh: '问候与身份' },
    { key: 'complaint', label: '2. Chief Complaint', zh: '主诉' },
    { key: 'history', label: '3. History Taking', zh: '病史采集' },
    { key: 'clarification', label: '4. Clarification', zh: '信息确认' },
    { key: 'explanation', label: '5. Explanation', zh: '检查解释' },
    { key: 'closing', label: '6. Closing', zh: '总结与安抚' }
  ],
  simulations: [
    {
      id: 'sim_robert',
      code: 'PATIENT 001',
      name: 'Robert Chen',
      age: 62,
      sex: 'Male',
      dept: 'Emergency Department',
      level: 'B1–B2',
      persona: 'Anxious / Plain-language speaker',
      chiefComplaint: 'Chest discomfort since this morning',
      summary: '62-year-old male presenting with substernal chest pressure radiating to left arm, diaphoresis, mild dyspnea, and known penicillin allergy (hives).',
      facts: [
        'Onset: sudden, 30–45 minutes ago while walking.',
        'Quality: heavy pressure/tightness, 7/10 severity.',
        'Radiation: spreads down his left arm.',
        'Associated: sweating and slight shortness of breath.',
        'Allergy: penicillin causes hives.'
      ],
      stages: [
        {
          patient: 'Good morning, doctor. I’ve been having some chest discomfort.',
          prompt: 'Introduce yourself politely and ask how you can help.',
          options: [
            { text: 'Good morning. My name is Dr. Lin. I’ll be looking after you today.', score: 20, tag: 'best', coach: 'Warm, clear clinician introduction builds trust immediately.' },
            { text: 'You have pain in chest? Tell me quick.', score: 8, tag: 'weak', coach: 'Try full, polite phrasing: “Good morning. I’m Dr. Lin. Are you experiencing chest pain?”' },
            { text: 'Did you eat breakfast today?', score: 4, tag: 'off', coach: 'Start by introducing yourself and addressing the patient’s primary concern.' }
          ],
          keywords: ['hello', 'good', 'doctor', 'dr', 'name', 'look after', 'help']
        },
        {
          patient: 'My chest has been hurting since this morning—it feels like heavy pressure.',
          prompt: 'Ask when the pain started or where exactly it hurts.',
          options: [
            { text: 'When did the pain start, and does it spread anywhere like your arm or jaw?', score: 20, tag: 'best', coach: 'Strong OPQRST question covering onset and radiation in plain English.' },
            { text: 'Is it acute myocardial infarction?', score: 6, tag: 'weak', coach: 'Avoid frightening jargon with a lay patient; ask about symptoms instead.' },
            { text: 'Do you take vitamins?', score: 4, tag: 'off', coach: 'Stay focused on acute chest pain red flags first.' }
          ],
          keywords: ['when', 'start', 'where', 'spread', 'radiate', 'arm', 'jaw', 'scale', 'severe']
        },
        {
          patient: 'It started about 30 minutes ago while walking, and it goes down my left arm. I’m sweating a bit too.',
          prompt: 'Screen for associated shortness of breath and drug allergies.',
          options: [
            { text: 'Are you feeling short of breath, and are you allergic to any medications?', score: 20, tag: 'best', coach: 'Covers dyspnea and allergy screening clearly without medical jargon.' },
            { text: 'Any dyspnea or urticaria?', score: 10, tag: 'weak', coach: 'Prefer plain words (“short of breath”, “hives or allergies”) with anxious patients.' },
            { text: 'Okay, please wait outside.', score: 2, tag: 'off', coach: 'Chest pain with radiation and diaphoresis requires urgent monitoring.' }
          ],
          keywords: ['breath', 'short', 'allerg', 'penicillin', 'medicine', 'drug', 'sweat', 'pill']
        },
        {
          patient: 'Yes… I’m feeling a bit breathless. And penicillin gives me hives.',
          prompt: 'Confirm and clarify what you heard using plain language.',
          options: [
            { text: 'Do you mean you’re having difficulty breathing? I’ve also noted your penicillin allergy.', score: 20, tag: 'best', coach: 'Excellent closed-loop clarification and allergy acknowledgment.' },
            { text: 'Fine, noted.', score: 9, tag: 'weak', coach: 'Verbally echoing key safety details reassures the patient.' },
            { text: 'Should I prescribe penicillin?', score: 2, tag: 'off', coach: 'Never propose a drug the patient just reported an allergy to.' }
          ],
          keywords: ['mean', 'difficulty', 'breathing', 'understand', 'note', 'penicillin', 'hives', 'allergy']
        },
        {
          patient: 'I’m really worried, doctor. Is this something serious?',
          prompt: 'Show empathy and explain the immediate next tests.',
          options: [
            { text: 'I understand this must be worrying. We’d like to perform an ECG and some blood tests right away.', score: 20, tag: 'best', coach: 'Balanced empathy paired with clear, calm action plan.' },
            { text: 'Don’t worry, probably nothing.', score: 6, tag: 'weak', coach: 'Avoid false reassurance before evaluation is complete.' },
            { text: 'We will do troponin STAT and catheterization.', score: 10, tag: 'weak', coach: 'Translate “troponin” into “blood tests to check your heart”.' }
          ],
          keywords: ['understand', 'worry', 'worrying', 'ecg', 'blood', 'test', 'check', 'explain', 'safe']
        },
        {
          patient: 'Thank you for explaining everything so clearly, doctor.',
          prompt: 'Close with a concise summary and reassurance.',
          options: [
            { text: 'Let me make sure I’ve understood everything correctly—you’ll stay monitored while I explain each step.', score: 20, tag: 'best', coach: 'Strong summary, safety framing, and reassuring close.' },
            { text: 'Bye, good luck.', score: 6, tag: 'weak', coach: 'Summarize key facts and outline what happens next.' },
            { text: 'Read the leaflet yourself.', score: 3, tag: 'off', coach: 'Always maintain supportive clinician–patient communication.' }
          ],
          keywords: ['summary', 'understood', 'correctly', 'monitor', 'step', 'stay', 'help', 'take care']
        }
      ]
    },
    {
      id: 'sim_mrs_lin',
      code: 'PATIENT 002',
      name: 'Mrs. Mei Lin',
      age: 54,
      sex: 'Female',
      dept: 'Outpatient Clinic',
      level: 'B1',
      persona: 'Calm / Persistent cough',
      chiefComplaint: 'Dry cough for 3 weeks',
      summary: '54-year-old female with a 3-week dry cough, worse at night; recently started an ACE inhibitor for hypertension.',
      facts: ['Duration: 3 weeks, mostly dry.', 'Timing: worse when lying down at night.', 'Medication: started lisinopril 1 month ago.', 'No fever, no weight loss, no hemoptysis.'],
      stages: [
        { patient: 'Hello doctor. I’ve had this annoying cough for three weeks now.', prompt: 'Greet Mrs. Lin and ask whether the cough is dry or productive.', options: [
          { text: 'Hello Mrs. Lin. Are you coughing up any phlegm, or is it a dry cough?', score: 20, tag: 'best', coach: 'Clear, natural symptom question.' },
          { text: 'Sputum present?', score: 9, tag: 'weak', coach: 'Use natural full questions and plain terms like “phlegm”.' },
          { text: 'Take antibiotics.', score: 4, tag: 'off', coach: 'Gather history before suggesting any plan.' }
        ], keywords: ['hello', 'dry', 'phlegm', 'mucus', 'cough', 'long', 'week'] },
        { patient: 'It’s mostly dry, and it gets worse at night.', prompt: 'Screen for red flags (fever, weight loss, coughing up blood).', options: [
          { text: 'Have you had any fever, unexpected weight loss, or coughed up any blood?', score: 20, tag: 'best', coach: 'Concise red-flag screening in patient-friendly language.' },
          { text: 'Any hemoptysis or pyrexia?', score: 11, tag: 'weak', coach: 'Replace jargon with “fever” and “blood”.' },
          { text: 'Sleep less then.', score: 3, tag: 'off', coach: 'Always evaluate red flags systematically.' }
        ], keywords: ['fever', 'blood', 'weight', 'loss', 'breath', 'night'] },
        { patient: 'No fever or blood at all. I just started a new blood pressure pill last month.', prompt: 'Ask for the exact name of the medication.', options: [
          { text: 'Do you happen to know the name of your blood pressure medication?', score: 20, tag: 'best', coach: 'Smart, polite medication-history follow-up.' },
          { text: 'Stop all pills today.', score: 4, tag: 'off', coach: 'Never tell a patient to abruptly stop antihypertensives without review.' },
          { text: 'Okay, next patient.', score: 2, tag: 'off', coach: 'Medication side effects are a key clue here.' }
        ], keywords: ['name', 'medicine', 'medication', 'pill', 'drug', 'dose', 'pressure'] },
        { patient: 'I think it’s called lisinopril. Could that cause a cough?', prompt: 'Clarify the timeline clearly without giving definitive medical advice.', options: [
          { text: 'Thank you for sharing that. We’ll review the timing and discuss safe options with your clinician.', score: 20, tag: 'best', coach: 'Clear, professional, non-alarming wording.' },
          { text: 'Yes, definitely allergic.', score: 6, tag: 'weak', coach: 'Distinguish a common side effect from true allergy.' },
          { text: 'No idea.', score: 4, tag: 'off', coach: 'Maintain confidence and explain the next review step.' }
        ], keywords: ['review', 'side effect', 'timing', 'option', 'discuss', 'doctor', 'check'] },
        { patient: 'What should we do next?', prompt: 'Explain a simple, structured follow-up step.', options: [
          { text: 'We will check your lungs and review whether switching your medication is appropriate.', score: 20, tag: 'best', coach: 'Clear plan using everyday English.' },
          { text: 'Order MRI brain.', score: 4, tag: 'off', coach: 'Keep investigations relevant to the presentation.' },
          { text: 'Wait six months.', score: 6, tag: 'weak', coach: 'Offer a timely review step.' }
        ], keywords: ['listen', 'lung', 'check', 'review', 'follow', 'switch', 'plan'] },
        { patient: 'That makes total sense. Thank you so much!', prompt: 'Close politely with safety netting.', options: [
          { text: 'Please come back sooner if you develop a fever, shortness of breath, or cough up blood.', score: 20, tag: 'best', coach: 'Excellent red-flag safety netting.' },
          { text: 'Goodbye.', score: 9, tag: 'weak', coach: 'Add red-flag return precautions before ending.' },
          { text: 'Don’t come back.', score: 2, tag: 'off', coach: 'Always invite return for worsening symptoms.' }
        ], keywords: ['come back', 'sooner', 'fever', 'breath', 'blood', 'worse', 'thank'] }
      ]
    },
    {
      id: 'sim_sarah',
      code: 'PATIENT 003',
      name: 'Sarah (Mother of Leo, 4yo)',
      age: 32,
      sex: 'Female',
      dept: 'Pediatrics Clinic',
      level: 'B1–B2',
      persona: 'Worried family member',
      chiefComplaint: 'Child fever & ear pulling',
      summary: 'Anxious mother bringing her 4-year-old son with 2 days of fever (38.6°C) and right ear pain.',
      facts: ['Child weight: 16 kg.', 'Temperature: 38.6°C for 2 days.', 'Pulling at right ear, irritable.', 'Still drinking fluids well.'],
      stages: [
        { patient: 'Doctor, Leo has had a fever for two days and keeps pulling his ear!', prompt: 'Reassure Sarah warmly and ask how high the fever has been.', options: [
          { text: 'I’m glad you brought him in. How high has his temperature been, and is he still drinking fluids?', score: 20, tag: 'best', coach: 'Warm, structured pediatric triage question.' },
          { text: 'Weight?', score: 6, tag: 'weak', coach: 'Start with empathy before asking quick numbers.' },
          { text: 'Kids always cry.', score: 2, tag: 'off', coach: 'Never dismiss a parent’s concern.' }
        ], keywords: ['high', 'temperature', 'fever', 'fluid', 'drink', 'glad', 'bring'] },
        { patient: 'It reached 38.6°C last night. He weighs 16 kilograms.', prompt: 'Ask about breathing difficulty or alertness.', options: [
          { text: 'Has he had any trouble breathing, rash, or seemed unusually sleepy?', score: 20, tag: 'best', coach: 'Clear pediatric red-flag screening.' },
          { text: 'Any lethargy or dyspnea?', score: 9, tag: 'weak', coach: 'Use parent-friendly wording like “unusually sleepy” and “trouble breathing”.' },
          { text: 'Okay, give adult aspirin.', score: 1, tag: 'off', coach: 'Aspirin is unsafe in young children with fever!' }
        ], keywords: ['breath', 'rash', 'sleep', 'alert', 'drink', 'eat'] },
        { patient: 'No rash, and he drinks juice well. Can I just break an adult ibuprofen tablet?', prompt: 'Explain weight-based dosing clearly and safely.', options: [
          { text: 'Please don’t break adult tablets. We calculate the exact liquid dose using Leo’s weight.', score: 20, tag: 'best', coach: 'Safe, calm, crystal-clear medication counseling.' },
          { text: 'Sure, half a tablet.', score: 1, tag: 'off', coach: 'Never advise guessing doses with adult tablets.' },
          { text: 'Check the internet.', score: 2, tag: 'off', coach: 'Provide clear clinician-verified guidance.' }
        ], keywords: ['weight', 'liquid', 'adult', 'tablet', 'exact', 'dose', 'don'] },
        { patient: 'Oh thank goodness I asked! How should I measure it?', prompt: 'Confirm the parent understands oral syringe measurement.', options: [
          { text: 'Use the oral syringe provided so you measure the exact milliliters safely.', score: 20, tag: 'best', coach: 'Specific, actionable patient education.' },
          { text: 'A kitchen spoon works.', score: 3, tag: 'off', coach: 'Kitchen spoons are inaccurate for pediatric dosing.' },
          { text: 'Just pour a bit.', score: 2, tag: 'off', coach: 'Always emphasize exact measurement.' }
        ], keywords: ['syringe', 'ml', 'milliliter', 'measure', 'exact', 'safe'] },
        { patient: 'What warning signs should make me come back immediately?', prompt: 'Give clear fever red-flag return instructions.', options: [
          { text: 'Please come back right away if he has trouble breathing, refuses fluids, or gets very sleepy.', score: 20, tag: 'best', coach: 'Clear, memorable triad of pediatric red flags.' },
          { text: 'If you feel like it.', score: 4, tag: 'off', coach: 'State specific, objective red flags.' },
          { text: 'Wait until next month.', score: 3, tag: 'off', coach: 'Provide immediate return criteria.' }
        ], keywords: ['come back', 'right away', 'breath', 'fluid', 'refuse', 'sleep'] },
        { patient: 'Thank you, I feel much calmer now.', prompt: 'Confirm understanding warmly and close.', options: [
          { text: 'Could you quickly repeat the dosing plan back to me so we’re both sure it’s clear?', score: 20, tag: 'best', coach: 'Teach-back is gold-standard safe communication!' },
          { text: 'Bye.', score: 9, tag: 'weak', coach: 'Use teach-back to confirm dosing clarity.' },
          { text: 'No more questions.', score: 4, tag: 'off', coach: 'Always invite final parent questions.' }
        ], keywords: ['repeat', 'teach', 'question', 'clear', 'sure', 'care'] }
      ]
    }
  ],

  // 10 Case Library Entries
  cases: [
    { id: 'c1', title: 'Acute Myocardial Infarction', zh: '急性心肌梗死', dept: 'Emergency Dept.', level: 'B2', scene: 'er', sim: 'sim_robert', complaint: 'Substernal chest pressure radiating to left arm (30 min).', keywords: ['Diaphoresis', 'Troponin', 'ECG', 'Radiation', 'Read-back'] },
    { id: 'c2', title: 'Community-Acquired Pneumonia', zh: '社区获得性肺炎', dept: 'Radiology & Lab', level: 'B2', scene: 'lab', complaint: 'Fever, productive cough, right lower lobe consolidation.', keywords: ['Consolidation', 'Tachypnea', 'SpO₂', 'Antibiotic'] },
    { id: 'c3', title: 'Bronchial Asthma Exacerbation', zh: '支气管哮喘发作', dept: 'Emergency Dept.', level: 'B1', scene: 'er', complaint: 'Wheezing, chest tightness, shortness of breath on exertion.', keywords: ['Dyspnea', 'Wheezing', 'Inhaler', 'Peak flow'] },
    { id: 'c4', title: 'COPD Acute Exacerbation', zh: '慢阻肺急性加重', dept: 'Inpatient Ward', level: 'B2', scene: 'ward', complaint: 'Increased sputum volume and worsening dyspnea.', keywords: ['Chronic', 'Oxygen target', 'Sputum', 'Steroid'] },
    { id: 'c5', title: 'Type 2 Diabetes Mellitus', zh: '2 型糖尿病', dept: 'Hospital Pharmacy', level: 'B1', scene: 'pharmacy', complaint: 'Routine insulin titration and hypoglycemia counseling.', keywords: ['Units (not U)', 'HbA1c', 'Hypoglycemia', 'Diet'] },
    { id: 'c6', title: 'Heart Failure Follow-up', zh: '心力衰竭查房', dept: 'Inpatient Ward', level: 'B2', scene: 'ward', complaint: 'Orthopnea, bilateral ankle edema, daily weight gain.', keywords: ['Orthopnea', 'Pitting edema', 'Diuretic', 'Ejection fraction'] },
    { id: 'c7', title: 'Ischemic Stroke', zh: '缺血性脑卒中', dept: 'Emergency Dept.', level: 'C1', scene: 'er', complaint: 'Sudden facial droop, arm weakness, slurred speech.', keywords: ['FAST', 'CT head', 'Thrombolysis', 'Onset time'] },
    { id: 'c8', title: 'Acute Appendicitis', zh: '急性阑尾炎', dept: 'Operating Theatre', level: 'B2', scene: 'or', complaint: 'Right lower quadrant pain; pre-op surgical time-out.', keywords: ['Surgical timeout', 'Consent', 'RLQ', 'Anesthesia'] },
    { id: 'c9', title: 'Chronic Kidney Disease', zh: '慢性肾脏病', dept: 'Radiology & Lab', level: 'C1', scene: 'lab', complaint: 'Elevated creatinine, proteinuria, contrast precaution.', keywords: ['eGFR', 'Contrast dye', 'Hematuria', 'Electrolytes'] },
    { id: 'c10', title: 'Femoral Neck Fracture', zh: '股骨颈骨折', dept: 'Operating Theatre', level: 'B2', scene: 'or', complaint: 'Elderly fall with hip pain and shortened externally rotated leg.', keywords: ['Fall risk', 'Analgesic', 'Rehab', 'Thromboprophylaxis'] }
  ],

  // Medical Reading Room (IMRaD / Academic Literacy)
  readings: [
    {
      id: 'r1',
      section: 'ABSTRACT · B2',
      title: 'Structured Handover Reduces Critical Communication Errors',
      zh: '结构化交接班（SBAR）可降低关键沟通差错',
      source: 'MedVerse Open Educational Case Note',
      text: 'Background: Incomplete clinical handovers remain a leading source of preventable adverse events. Methods: We implemented a standardized SBAR checklist across three inpatient wards over six months. Results: Omission of critical allergy or pending lab information decreased by 42% (p < 0.01). Conclusion: Brief structured handover training improves team clarity and patient safety.',
      highlights: [
        { term: 'preventable adverse events', zh: '可预防的不良事件' },
        { term: 'inpatient wards', zh: '住院病房' },
        { term: 'omission', zh: '遗漏' },
        { term: 'pending lab information', zh: '待回报检验结果' }
      ],
      sentenceNote: 'Long-sentence tip: “Omission of critical allergy or pending lab information decreased by 42%.” Subject = Omission; core verb = decreased.',
      q: 'What was the main outcome of implementing SBAR?',
      opts: ['Higher drug costs', '42% fewer omissions of critical allergy/lab details', 'Longer shifts'],
      ans: 1
    },
    {
      id: 'r2',
      section: 'IMRaD · RESULTS · C1',
      title: 'Responding Politely to Peer Review on Modest Sample Size',
      zh: '如何礼貌而严谨地回应审稿人对样本量的质疑',
      source: 'Academic English Guide',
      text: 'We thank the reviewer for this thoughtful observation. We acknowledge that the modest sample size limits the generalizability of our subgroup findings. Therefore, we have tempered our conclusions accordingly and noted that larger multicenter randomized trials are warranted to confirm these preliminary results.',
      highlights: [
        { term: 'generalizability', zh: '可推广性 / 外推性' },
        { term: 'tempered our conclusions', zh: '审慎收窄结论措辞' },
        { term: 'multicenter randomized trials', zh: '多中心随机对照试验' },
        { term: 'are warranted', zh: '是有必要的' }
      ],
      sentenceNote: 'High-value pattern: “We acknowledge that [limitation]. Therefore, we have [revision action].” Calm, data-driven, never defensive.',
      q: 'Which verb means “to soften or make conclusions more cautious”?',
      opts: ['Tempered', 'Warranted', 'Omitted'],
      ans: 0
    },
    {
      id: 'r3',
      section: 'PATIENT EDUCATION · A2–B1',
      title: 'Understanding Your Blood Pressure Reading',
      zh: '读懂您的血压数值（通俗患教示例）',
      source: 'MedVerse Plain Language Series',
      text: 'Blood pressure is written as two numbers. The top number (systolic) measures the pressure when your heart beats. The bottom number (diastolic) measures the pressure when your heart rests between beats. Bringing a list of your daily medicines to every visit helps your care team keep your heart healthy.',
      highlights: [
        { term: 'systolic', zh: '收缩压（高压）' },
        { term: 'diastolic', zh: '舒张压（低压）' },
        { term: 'between beats', zh: '两次心跳之间' }
      ],
      sentenceNote: 'Great model for translating clinical concepts into short, plain sentences for patients.',
      q: 'What does the bottom (diastolic) number measure?',
      opts: ['Heart rate per minute', 'Pressure when the heart rests between beats', 'Blood oxygen level'],
      ans: 1
    }
  ],

  // Recommended Learning Path
  learningPath: [
    { step: '01', title: 'Foundation Terms', zh: '基础词汇与词根', desc: 'Explore Virtual Hospital props & Word Roots', route: 'library' },
    { step: '02', title: 'Anatomy & Audio', zh: '3D 解剖与发音', desc: 'Click organs, hear UK/US audio & take the quiz', route: 'anatomy' },
    { step: '03', title: 'Academy Units', zh: '12 单元临床课程', desc: 'Build 4-skill fluency (Listen, Speak, Read, Write)', route: 'academy' },
    { step: '04', title: 'AI Patient Sim', zh: '标准化患者问诊', desc: 'Complete 6-stage consultations & get scored reports', route: 'simulation' }
  ],

  // Achievements
  achievements: [
    { id: 'first_word', icon: '📘', name: 'First Saved Term', zh: '收藏首个医学词汇', req: (s) => s.savedVocab.length >= 1 },
    { id: 'anatomy_exp', icon: '🫀', name: 'Anatomy Explorer', zh: '探索 3 个解剖器官', req: (s) => s.organsVisited.length >= 3 },
    { id: 'first_sim', icon: '🩺', name: 'First Simulation', zh: '完成 1 次临床对话练习', req: (s) => ((s.practiceHistory || s.simReports || []).length) >= 1 },
    { id: 'academy_start', icon: '🎓', name: 'Academy Scholar', zh: '完成 2 个课程单元', req: (s) => s.completedUnits.length >= 2 },
    { id: 'reader', icon: '📰', name: 'Medical Reader', zh: '完成 1 篇文献精读', req: (s) => s.readingsDone.length >= 1 },
    { id: 'streak_xp', icon: '⭐', name: 'Rising Clinician', zh: '累计达到 150 XP', req: (s) => s.xp >= 150 }
  ]
};
