# MedVille Medical Content & Audio Audit (Phase 4.6 — Task 3)

> **Honesty Statement:** Automated structural validation (`node content-validator.js`) checks IDs, links, and MP3 file existence (`Structural Errors: 0`). It does **NOT** constitute clinical or linguistic approval. All **1,074** terms remain honestly marked `reviewStatus: 'draft'` until formally reviewed by a qualified clinician/educator with verified primary sources (MedlinePlus, NHS, NCBI, WHO, CDC, ISMP).

## Summary Statistics (Baseline `c4132bb`)
- **Total unified vocabulary terms:** 1,074 (`vocabulary-data.js` + `vocabulary-batch-01.js` .. `vocabulary-batch-11.js`)
- **Review status distribution:** `draft: 1074` | `language_reviewed: 0` | `medical_reviewed: 0` | `approved: 0`
- **Local neural MP3 mappings:** 1,237 files (`12.95 MB`, `0` missing, `0` shared)
- **Vocabulary direct MP3 coverage (en-US):** 1,074 / 1,074 (100.0%)
- **Dedicated en-GB (UK) vocabulary MP3s:** 0 / 1,074 (UK mode honestly falls back to browser `speechSynthesis` `en-GB` — US audio is **never** masqueraded as UK audio!)

## Review Workflow Standard
`Draft` → `Language Reviewed` → `Medical Reviewed` → `Approved`

Each verified source must follow:
```json
{
  "institution": "NHS | MedlinePlus | NCBI | WHO | CDC | ISMP",
  "title": "Exact page or guideline title",
  "url": "https://verified-primary-source-url",
  "verifiedAt": "YYYY-MM-DD"
}
```

## Priority Batch 1 — Top 150 High-Yield / High-Risk Terms
Focus: Emergency symptoms, cardiovascular/respiratory red flags, pharmacology & medication safety, lab critical values, clinical communication & abbreviations.

| # | Term ID | English | 中文 | Categories | Language Review | Medical Review | Source | Audit Notes / Issues |
| :-: | :--- | :--- | :--- | :--- | :-: | :-: | :--- | :--- |
| 1 | `med-dyspnea` | Dyspnea | 呼吸困难，主观感觉呼吸不适或呼吸费力。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 2 | `med-discharge` | Discharge | 出院；分泌物；放电（随语境变化）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 3 | `med-myocardial-infarction` | Myocardial Infarction | 心肌梗死（俗称心脏病发作）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 4 | `med-orthopnea` | Orthopnea | 端坐呼吸（平卧时呼吸困难，坐起后缓解）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 5 | `med-diaphoresis` | Diaphoresis | 大汗淋漓、出冷汗。 | emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 6 | `med-troponin` | Troponin | 肌钙蛋白（心肌损伤特异性生物标志物）。 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 7 | `med-anticoagulant` | Anticoagulant | 抗凝药（俗称血液稀释剂）。 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 8 | `med-diuretic` | Diuretic | 利尿剂（通俗称“排水药/水丸”）。 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 9 | `med-edema` | Edema | 水肿（组织间隙液体积聚）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 10 | `med-consolidation` | Consolidation | 肺实变（影像学术语）。 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 11 | `med-ejection-fraction` | Ejection Fraction | 射血分数（评估心室泵血功能的关键指标）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 12 | `med-urticaria` | Urticaria | 荨麻疹（风团）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 13 | `med-syncope` | Syncope | 晕厥（一过性意识丧失）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 14 | `med-hemoglobin` | Hemoglobin | 血红蛋白。 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 15 | `med-otitis-media` | Otitis Media | 中耳炎。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 16 | `med-rupture-of-membranes` | Rupture of Membranes | 胎膜破裂（破水）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 17 | `med-informed-consent` | Informed Consent | 知情同意。 | clinical-communication | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 18 | `med-hypotension` | Hypotension | 低血压。 | emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 19 | `med-hematuria` | Hematuria | 血尿。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 20 | `med-tachypnea` | Tachypnea | 呼吸急促（呼吸频率增快）。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 21 | `med-analgesic` | Analgesic | 镇痛药（通俗称止痛药）。 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 22 | `med-pruritus` | Pruritus | 皮肤瘙痒。 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 23 | `med-chest-pain` | Chest Pain | 胸痛 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 24 | `med-palpitations` | Palpitations | 心悸 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 25 | `med-nausea` | Nausea | 恶心 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 26 | `med-vomiting` | Vomiting | 呕吐 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 27 | `med-dizziness` | Dizziness | 头晕 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 28 | `med-vertigo` | Vertigo | 眩晕 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 29 | `med-wheezing` | Wheezing | 哮鸣音 / 喘鸣 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 30 | `med-cyanosis` | Cyanosis | 发绀 / 紫绀 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 31 | `med-fever` | Fever | 发热 / 发烧 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 32 | `med-chills` | Chills | 寒战 / 发冷 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 33 | `med-abdominal-pain` | Abdominal Pain | 腹痛 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 34 | `med-fatigue` | Fatigue | 乏力 / 疲劳 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 35 | `med-oxygen-saturation` | Oxygen Saturation | 血氧饱和度 (SpO₂) | physiology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 36 | `med-hypoxia` | Hypoxia | 低氧血症 / 缺氧 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 37 | `med-tachycardia` | Tachycardia | 心动过速 | pathology, clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 38 | `med-antibiotic` | Antibiotic | 抗生素 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 39 | `med-antipyretic` | Antipyretic | 退热药 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 40 | `med-adverse-effect` | Adverse Effect | 不良反应 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 41 | `med-dosage` | Dosage | 剂量 / 给药方案 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 42 | `med-prescription` | Prescription | 处方 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 43 | `med-triage` | Triage | 分诊 / 检伤分类 | emergency-medicine, nursing | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 44 | `med-defibrillator` | Defibrillator | 除颤仪 | emergency-medicine, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 45 | `med-sepsis` | Sepsis | 脓毒症 | emergency-medicine, pathology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 46 | `med-crash-cart` | Crash Cart | 急救车 / 抢救车 | emergency-medicine, nursing | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 47 | `med-cardiopulmonary-resuscitation` | CPR | 心肺复苏 | emergency-medicine, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 48 | `med-pulse-oximeter` | Pulse Oximeter | 脉搏血氧仪 | clinical-procedures, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 49 | `med-chief-complaint` | Chief Complaint | 主诉 | clinical-communication | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 50 | `med-empathy` | Empathy | 共情 / 同理心 | clinical-communication | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 51 | `med-read-back` | Read-back | 复述确认 | clinical-communication, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 52 | `med-angina` | Angina | 心绞痛 | pathology, clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 53 | `med-bradycardia` | Bradycardia | 心动过缓 | pathology, clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 54 | `med-heart-murmur` | Heart Murmur | 心脏杂音 | clinical-symptoms, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 55 | `med-cardiomegaly` | Cardiomegaly | 心脏扩大 | pathology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 56 | `med-embolism` | Embolism | 栓塞 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 57 | `med-pulse` | Pulse | 脉搏 | physiology, clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 58 | `med-ecg` | Electrocardiogram | 心电图 (ECG/EKG) | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 59 | `med-echocardiogram` | Echocardiogram | 超声心动图 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 60 | `med-angiography` | Angiography | 血管造影 | medical-diagnostics, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 61 | `med-nitrate` | Nitroglycerin | 硝酸甘油 | pharmacology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 62 | `med-beta-blocker` | Beta-blocker | β受体阻滞剂 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 63 | `med-ace-inhibitor` | ACE Inhibitor | 血管紧张素转换酶抑制剂 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 64 | `med-statin` | Statin | 他汀类药物 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 65 | `med-antiplatelet` | Antiplatelet | 抗血小板药 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 66 | `med-vasopressor` | Vasopressor | 血管加压药 | pharmacology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 67 | `med-shock` | Shock | 休克 | emergency-medicine, pathology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 68 | `med-cardiac-arrest` | Cardiac Arrest | 心脏骤停 | emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 69 | `med-edema-pulmonary` | Pulmonary Edema | 肺水肿 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; check_uk_spelling; us_mp3_ok_uk_tts_fallback |
| 70 | `med-auscultation-s1s2` | Heart Sounds | 心音 (S1/S2) | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 71 | `med-hematocrit` | Hematocrit | 红细胞压积 (Hct) | medical-diagnostics | draft | draft | pending verified URL | source_pending; check_uk_spelling; us_mp3_ok_uk_tts_fallback |
| 72 | `med-platelet` | Platelet | 血小板 | anatomy, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 73 | `med-ischemic-stroke` | Stroke | 脑卒中 (中风) | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 74 | `med-tia` | TIA | 短暂性脑缺血发作 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 75 | `med-cyanotic` | Pallor | 面色苍白 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 76 | `med-arterial-line` | Arterial Line | 动脉导管 | clinical-procedures, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 77 | `med-cough` | Cough | 咳嗽 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 78 | `med-sputum` | Sputum | 痰液 | clinical-symptoms, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 79 | `med-hemoptysis` | Hemoptysis | 咯血 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 80 | `med-crackles` | Crackles | 湿啰音 / 爆裂音 | clinical-symptoms, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 81 | `med-stridor` | Stridor | 喉鸣 / 吸气性喘鸣 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 82 | `med-apnea` | Apnea | 呼吸暂停 | clinical-symptoms, pathology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 83 | `med-bradypnea` | Bradypnea | 呼吸过缓 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 84 | `med-pneumothorax` | Pneumothorax | 气胸 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 85 | `med-pleural-effusion` | Pleural Effusion | 胸腔积液 | pathology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 86 | `med-hypoxemia` | Hypoxemia | 低氧血症 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 87 | `med-respiratory-failure` | Respiratory Failure | 呼吸衰竭 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 88 | `med-epistaxis` | Epistaxis | 鼻出血 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 89 | `med-dysphonia` | Hoarseness | 声音嘶哑 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 90 | `med-chest-xray` | Chest X-ray | 胸部 X 线 (胸片) | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 91 | `med-spirometry` | Spirometry | 肺功能检查 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 92 | `med-abg` | Arterial Blood Gas | 动脉血气分析 (ABG) | medical-diagnostics, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 93 | `med-inhaler` | Inhaler | 吸入器 | pharmacology, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 94 | `med-bronchodilator` | Bronchodilator | 支气管舒张剂 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 95 | `med-corticosteroid` | Corticosteroid | 糖皮质激素 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 96 | `med-ventilator` | Ventilator | 呼吸机 | emergency-medicine, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 97 | `med-intubation` | Intubation | 气管插管 | emergency-medicine, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 98 | `med-oxygen-mask` | Oxygen Mask | 氧气面罩 | emergency-medicine, nursing | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 99 | `med-bronchoscopy` | Bronchoscopy | 支气管镜检查 | medical-diagnostics, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 100 | `med-chest-tube` | Chest Tube | 胸腔闭式引流管 | clinical-procedures, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 101 | `med-peak-flow` | Peak Flow | 呼气峰流速 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 102 | `med-hyperventilation` | Hyperventilation | 过度通气 | pathology, clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 103 | `med-expectorant` | Expectorant | 祛痰药 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 104 | `med-antitussive` | Antitussive | 镇咳药 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 105 | `med-ct-chest` | CT Scan | 计算机断层扫描 (CT) | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 106 | `med-oximetry` | Oximetry | 血氧监测 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 107 | `med-dysphagia` | Dysphagia | 吞咽困难 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 108 | `med-dyspepsia` | Dyspepsia | 消化不良 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 109 | `med-heartburn` | Heartburn | 烧心 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 110 | `med-diarrhea` | Diarrhea | 腹泻 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 111 | `med-constipation` | Constipation | 便秘 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 112 | `med-melena` | Melena | 黑便 / 柏油样便 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 113 | `med-hematemesis` | Hematemesis | 呕血 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 114 | `med-jaundice` | Jaundice | 黄疸 | clinical-symptoms, pathology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 115 | `med-ascites` | Ascites | 腹水 | pathology, clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 116 | `med-anorexia` | Loss of Appetite | 食欲减退 / 纳差 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 117 | `med-appendicitis` | Appendicitis | 阑尾炎 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 118 | `med-pancreatitis` | Pancreatitis | 胰腺炎 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 119 | `med-bowel-obstruction` | Bowel Obstruction | 肠梗阻 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 120 | `med-endoscopy` | Endoscopy | 内镜检查 | medical-diagnostics, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 121 | `med-colonoscopy` | Colonoscopy | 结肠镜检查 | medical-diagnostics, clinical-procedures | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 122 | `med-bilirubin` | Bilirubin | 胆红素 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 123 | `med-albumin` | Albumin | 白蛋白 | medical-diagnostics, physiology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 124 | `med-ppi` | Proton Pump Inhibitor | 质子泵抑制剂 (PPI) | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 125 | `med-antiemetic` | Antiemetic | 止吐药 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 126 | `med-laxative` | Laxative | 泻药 / 通便药 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 127 | `med-antacid` | Antacid | 抗酸药 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 128 | `med-bowel-sounds` | Bowel Sounds | 肠鸣音 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 129 | `med-insulin` | Insulin | 胰岛素 | pharmacology, physiology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 130 | `med-glucose` | Glucose | 葡萄糖 / 血糖 | physiology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 131 | `med-hyperglycemia` | Hyperglycemia | 高血糖 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 132 | `med-hypoglycemia` | Hypoglycemia | 低血糖 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 133 | `med-hba1c` | HbA1c | 糖化血红蛋白 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 134 | `med-dka` | Ketoacidosis | 酮症酸中毒 | emergency-medicine, pathology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 135 | `med-cholesterol` | Cholesterol | 胆固醇 | physiology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 136 | `med-bmi` | BMI | 体质指数 (体重指数) | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 137 | `med-electrolyte` | Electrolyte | 电解质 | physiology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 138 | `med-sodium` | Sodium | 钠 (Na⁺) | physiology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 139 | `med-potassium` | Potassium | 钾 (K⁺) | physiology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 140 | `med-hyperkalemia` | Hyperkalemia | 高钾血症 | emergency-medicine, pathology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 141 | `med-metformin` | Metformin | 二甲双胍 | pharmacology | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 142 | `med-lipase` | Lipase | 脂肪酶 | medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 143 | `med-ketone` | Ketone | 酮体 | physiology, medical-diagnostics | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 144 | `med-acidosis` | Acidosis | 酸中毒 | pathology, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 145 | `med-dysuria` | Dysuria | 排尿痛 / 尿痛 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 146 | `med-polyuria` | Polyuria | 多尿 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 147 | `med-oliguria` | Oliguria | 少尿 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 148 | `med-anuria` | Anuria | 无尿 | clinical-symptoms, emergency-medicine | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 149 | `med-nocturia` | Nocturia | 夜尿增多 | clinical-symptoms | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |
| 150 | `med-incontinence` | Incontinence | 失禁 | clinical-symptoms, nursing | draft | draft | pending verified URL | source_pending; us_mp3_ok_uk_tts_fallback |

## Batch Plan for Remaining 924 Terms
- **Priority Batch 2 (next ~300 terms):** Intermediate clinical specialties (Cardiology, Pulmonology, GI, Renal, Neurology, Pediatrics, OB/GYN).
- **Priority Batch 3 (remaining ~624 terms):** Upper-intermediate & advanced diagnostics, histopathology, biostatistics, and academic writing terms.

## Unified Audio Contract (Task 3)
- Lookup entry point: `resolveAudioSource(text, accent)` in `medverse-app.js`.
- When `accent === 'US'`: plays verified local neural MP3 from `window.MEDVILLE_AUDIO[key]`, falling back to browser `en-US` TTS only if absent or playback fails.
- When `accent === 'UK'`: uses browser `en-GB` TTS honestly (never silently plays an `en-US` MP3 disguised as British English) until genuine `en-GB` MP3 assets are recorded.
- Playback errors surface visible user feedback instead of silent failure.
