// MedVille World 3.0 — Phase 3 Task 4: 12 Graded Medical Reading Passages
// 4 Beginner + 4 Intermediate + 4 Advanced (preserves existing 3 readings in medverse-data.js)
// Content labeled honestly as educational drafts pending formal medical & language review.

window.MEDVILLE_READINGS = [
  // === BEGINNER (4) ===
  {
    id: 'rd-beg-01', level: 'beginner', minutes: 2,
    title: 'The Human Body', zh: '人体基本结构',
    text: 'The human body is made of many systems that work together every day. The brain controls thought and movement. The heart pumps blood through arteries and veins. The lungs bring fresh oxygen into the body and remove carbon dioxide.',
    translation: '人体由许多每天协同工作的系统组成。大脑控制思维与运动，心脏通过动脉和静脉泵血，双肺将新鲜氧气吸入体内并排出二氧化碳。',
    keyVocabIds: ['med-aorta', 'med-respiration', 'med-oxygen-saturation'],
    sentenceNote: 'Present Simple (“controls”, “pumps”, “bring”) is used for universal physiological facts.',
    background: 'Organ systems interact continuously to maintain internal balance (homeostasis).',
    q: 'Which organ brings fresh oxygen into the body?',
    opts: ['The lungs', 'The sternum', 'The liver'], ans: 0,
    exp: 'The lungs take in oxygen and release carbon dioxide during breathing.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-beg-02', level: 'beginner', minutes: 2,
    title: 'Inside a Hospital', zh: '医院环境与科室',
    text: 'A modern hospital has different departments for different needs. Patients with sudden chest pain or heavy bleeding go to the emergency department. Pharmacists prepare safe prescriptions in the pharmacy, while laboratories check blood samples.',
    translation: '现代医院针对不同需求设有多个科室。突发胸痛或大量出血的患者前往急诊科；药师在药房调配安全处方，检验科负责检测血液样本。',
    keyVocabIds: ['med-triage', 'med-prescription', 'med-chest-pain'],
    sentenceNote: 'Simple department vocabulary helps beginners navigate hospital signs and patient directions.',
    background: 'Emergency triage ensures the most urgent cases are assessed first.',
    q: 'Where do pharmacists prepare prescriptions?',
    opts: ['In the pharmacy', 'In the operating theatre', 'In the cafeteria'], ans: 0,
    exp: 'Pharmacists verify allergies and dispense medications safely in the pharmacy.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-beg-03', level: 'beginner', minutes: 2,
    title: 'Common Symptoms', zh: '常见症状表达',
    text: 'Patients visit doctors when they notice new symptoms. Common complaints include fever, nausea, dizziness, and fatigue. Asking clear, simple questions helps the care team understand when symptoms started and how severe they feel.',
    translation: '当患者察觉新发症状时会就医。常见主诉包括发热、恶心、头晕和乏力。用清晰简单的问题沟通有助于医疗团队了解症状起始时间和严重程度。',
    keyVocabIds: ['med-fever', 'med-nausea', 'med-dizziness', 'med-fatigue'],
    sentenceNote: '“Common complaints include...” is a classic pattern for listing patient symptoms.',
    background: 'Distinguishing symptoms (patient-reported) from signs (clinician-observed) is foundational.',
    q: 'Which of the following is mentioned as a common complaint?',
    opts: ['Fever', 'Fracture', 'Surgery'], ans: 0,
    exp: 'Fever, nausea, dizziness, and fatigue are listed as common complaints.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-beg-04', level: 'beginner', minutes: 2,
    title: 'The Human Heart', zh: '心脏及其基本功能',
    text: 'The heart is a strong muscle located slightly left of the center of the chest. It beats about sixty to one hundred times each minute in a resting adult. Its four chambers keep blood moving in one steady direction.',
    translation: '心脏是一块位于胸腔中央偏左的强健肌肉。安静成年人的心脏每分钟跳动约 60 至 100 次。它的四个心腔使血液沿单一稳定方向循环流动。',
    keyVocabIds: ['med-left-ventricle', 'med-right-atrium', 'med-myocardium'],
    sentenceNote: 'Note the plain definition pattern: “The heart is a [type] located [place].”',
    background: 'Atria receive incoming blood; ventricles pump blood out of the heart.',
    q: 'How many chambers does the human heart have?',
    opts: ['Four', 'Two', 'Six'], ans: 0,
    exp: 'The heart has two upper atria and two lower ventricles.',
    source: 'MedVille Educational Draft (pending review)'
  },

  // === INTERMEDIATE (4) ===
  {
    id: 'rd-int-01', level: 'intermediate', minutes: 4,
    title: 'Understanding Hypertension', zh: '认识高血压',
    text: 'Hypertension occurs when systemic arterial blood pressure remains persistently elevated over time. Because early high blood pressure rarely causes noticeable symptoms, many patients discover it during routine clinic visits. Long-term control helps reduce risks of myocardial infarction, heart failure, and stroke.',
    translation: '当体循环动脉血压长期持续升高时即发生高血压。由于早期高血压很少引起明显症状，许多患者是在常规体检中发现的。长期规范控制有助于降低心肌梗死、心力衰竭和脑卒中风险。',
    keyVocabIds: ['med-hypertension', 'med-blood-pressure', 'med-myocardial-infarction'],
    sentenceNote: '“Because early high blood pressure rarely causes...” explains clinical cause and consequence clearly.',
    background: 'Blood pressure readings record systolic over diastolic pressure in mmHg.',
    q: 'Why do many patients discover hypertension during routine visits?',
    opts: ['It rarely causes noticeable early symptoms', 'It always causes high fever', 'It only happens during surgery'], ans: 0,
    exp: 'Hypertension is often silent in its early stages.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-int-02', level: 'intermediate', minutes: 4,
    title: 'The Respiratory System', zh: '呼吸系统与气体交换',
    text: 'During inspiration, the diaphragm contracts and air travels through the trachea and bronchi into millions of microscopic alveoli. Oxygen diffuses into surrounding capillaries while carbon dioxide moves out to be exhaled. Airway narrowing can produce wheezing, whereas fluid in the alveoli may appear as consolidation on imaging.',
    translation: '吸气时膈肌收缩，空气经气管与支气管进入数以百万计的微小肺泡。氧气扩散入毛细血管，二氧化碳则排出体外。气道狭窄可产生哮鸣音，而肺泡内积液在影像上可表现为肺实变。',
    keyVocabIds: ['med-diaphragm', 'med-trachea', 'med-alveolus', 'med-gas-exchange', 'med-wheezing'],
    sentenceNote: 'Contrast marker “whereas” cleanly pairs two distinct respiratory findings.',
    background: 'Gas exchange depends on intact alveolar membranes and adequate capillary perfusion.',
    q: 'What may appear on imaging when fluid fills the alveoli?',
    opts: ['Consolidation', 'Urticaria', 'Syncope'], ans: 0,
    exp: 'Fluid or cells inside alveolar spaces create opacity known as consolidation.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-int-03', level: 'intermediate', minutes: 4,
    title: 'Diabetes Mellitus', zh: '糖尿病基础与安全用药',
    text: 'Diabetes mellitus is characterized by persistent hyperglycemia due to impaired insulin production or resistance. Patient education focuses on safe dosage, regular monitoring, and recognizing early signs of low blood sugar such as sweating or dizziness. When documenting insulin orders, clinicians must write “units” in full to prevent tenfold dosing errors.',
    translation: '糖尿病以胰岛素分泌不足或抵抗导致的持续性高血糖为特征。患者教育重点在于安全剂量、规律监测以及识别出汗、头晕等低血糖早期表现。记录胰岛素医嘱时必须完整书写“units”以防十倍剂量差错。',
    keyVocabIds: ['med-dosage', 'med-diaphoresis', 'med-dizziness', 'med-adverse-effect'],
    sentenceNote: 'Notice “must write ... in full” — strong modal verb for patient-safety rules.',
    background: 'ISMP advises against abbreviating “units” as “U” because it may be misread as zero.',
    q: 'Why must clinicians write “units” in full for insulin orders?',
    opts: ['To prevent tenfold dosing errors', 'To save space', 'To look more formal'], ans: 0,
    exp: 'The unsafe abbreviation “U” can easily be misread as “0”.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-int-04', level: 'intermediate', minutes: 4,
    title: 'Taking a Patient History', zh: '规范采集患者病史',
    text: 'A structured history begins with greeting the patient warmly and identifying the chief complaint. Clinicians then explore onset, duration, location, quality, radiation, and severity before screening for allergies and current medications. Demonstrating empathy throughout the interview encourages patients to share crucial details safely.',
    translation: '结构化病史采集始于温暖问候并明确主诉。随后依次询问起病、持续时间、部位、性质、放射和严重程度，再筛查过敏史与当前用药。全程展现共情能让患者更安心地提供关键信息。',
    keyVocabIds: ['med-chief-complaint', 'med-empathy', 'med-read-back'],
    sentenceNote: 'Use sequencing markers (“begins with... then... before...”) to describe clinical workflows.',
    background: 'Open-ended questions early in the interview reduce premature anchoring.',
    q: 'Which safety item should clinicians screen alongside current medications?',
    opts: ['Allergies', 'Favorite color', 'Parking ticket'], ans: 0,
    exp: 'Allergy history (and reaction type) prevents life-threatening adverse drug events.',
    source: 'MedVille Educational Draft (pending review)'
  },

  // === ADVANCED (4) ===
  {
    id: 'rd-adv-01', level: 'advanced', minutes: 6,
    title: 'Pathophysiology of Heart Failure', zh: '心力衰竭病理生理机制',
    text: 'Heart failure develops when structural or functional impairment reduces cardiac output or elevates filling pressures. In patients with reduced left ventricular ejection fraction, neurohormonal activation initially compensates for poor perfusion but progressively promotes myocardial remodeling, pulmonary congestion, orthopnea, and bilateral pitting edema.',
    translation: '当心脏结构或功能受损导致心输出量下降或充盈压升高时即发生心力衰竭。在左室射血分数降低的患者中，神经内分泌激活最初代偿灌注不足，但会逐渐促进心肌重塑、肺淤血、端坐呼吸及双下肢凹陷性水肿。',
    keyVocabIds: ['med-cardiac-output', 'med-ejection-fraction', 'med-perfusion', 'med-orthopnea', 'med-edema'],
    sentenceNote: 'Notice “initially compensates... but progressively promotes...” — high-frequency academic contrast.',
    background: 'Daily weight tracking helps detect early fluid retention before severe decompensation.',
    q: 'What long-term consequence does sustained neurohormonal activation promote?',
    opts: ['Myocardial remodeling and congestion', 'Immediate bone fracture', 'Acute otitis media'], ans: 0,
    exp: 'Chronic activation drives maladaptive remodeling and fluid overload.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-adv-02', level: 'advanced', minutes: 6,
    title: 'Antimicrobial Resistance', zh: '抗微生物药物耐药性',
    text: 'Antimicrobial resistance threatens the reliable treatment of severe infections, including sepsis. Inappropriate broad-spectrum antibiotic exposure accelerates the selection of resistant organisms. Antimicrobial stewardship programs emphasize targeted therapy, appropriate dosage, timely de-escalation, and clear patient counseling on completing prescribed courses.',
    translation: '抗微生物药物耐药性威胁着包括脓毒症在内的严重感染的可靠治疗。不合理的广谱抗生素暴露会加速耐药菌株筛选。抗菌药物管理项目强调靶向治疗、恰当剂量、及时降阶梯以及清晰的规范用药宣教。',
    keyVocabIds: ['med-antibiotic', 'med-sepsis', 'med-dosage', 'med-adverse-effect'],
    sentenceNote: 'Nominalization (“inappropriate broad-spectrum antibiotic exposure”) is common in scientific writing.',
    background: 'Stewardship balances urgent infection control against long-term resistance prevention.',
    q: 'What does inappropriate broad-spectrum antibiotic use accelerate?',
    opts: ['Selection of resistant organisms', 'Normal gas exchange', 'Iron absorption'], ans: 0,
    exp: 'Unnecessary exposure applies selective pressure favoring resistant bacteria.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-adv-03', level: 'advanced', minutes: 6,
    title: 'Clinical Trial Design', zh: '临床试验设计基础',
    text: 'Randomized controlled trials reduce selection bias by assigning participants to intervention or control arms by chance. Investigators pre-specify primary endpoints, sample size calculations, and adverse effect monitoring protocols. Transparent reporting of limitations allows reviewers to evaluate generalizability rigorously.',
    translation: '随机对照试验通过随机分配受试者至干预组或对照组来降低选择偏倚。研究者会预先规定主要终点、样本量计算及不良反应监测方案。透明报告研究局限性有助于审稿人严谨评估结果的外推性。',
    keyVocabIds: ['med-adverse-effect', 'med-informed-consent'],
    sentenceNote: 'Academic collocations: “reduce selection bias”, “pre-specify primary endpoints”, “evaluate generalizability”.',
    background: 'Informed consent and ethical oversight are mandatory before participant enrollment.',
    q: 'Why do randomized controlled trials assign participants by chance?',
    opts: ['To reduce selection bias', 'To increase hospital cost', 'To skip informed consent'], ans: 0,
    exp: 'Randomization balances known and unknown confounders across groups.',
    source: 'MedVille Educational Draft (pending review)'
  },
  {
    id: 'rd-adv-04', level: 'advanced', minutes: 6,
    title: 'Evidence-Based Medicine', zh: '循证医学核心原则',
    text: 'Evidence-based medicine integrates three essential pillars: the best available clinical research evidence, individual clinician expertise, and patient values and preferences. Rather than replacing clinical judgment, critical appraisal equips healthcare teams to discuss diagnostic uncertainty, risks, and alternatives clearly during shared decision-making.',
    translation: '循证医学整合三大核心支柱：当前最佳临床研究证据、医生个人临床经验以及患者的价值观与偏好。批判性评价并非取代临床判断，而是帮助医疗团队在共同决策中清晰沟通诊断不确定性、风险与替代方案。',
    keyVocabIds: ['med-informed-consent', 'med-empathy', 'med-chief-complaint'],
    sentenceNote: '“Rather than replacing..., [X] equips [Y] to...” is a strong scholarly framing pattern.',
    background: 'Shared decision-making aligns evidence-informed options with patient goals.',
    q: 'Which three pillars does evidence-based medicine integrate?',
    opts: ['Best evidence, clinician expertise, and patient values', 'Speed, cost, and advertising', 'Memory alone, guesses, and tradition'], ans: 0,
    exp: 'EBM balances research evidence with expertise and patient preferences.',
    source: 'MedVille Educational Draft (pending review)'
  }
];
