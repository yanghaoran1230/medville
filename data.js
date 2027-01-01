// 默医镇 · MedVille 3D — 医院大世界数据库（9 大 3D 场景 · 45+ 器械与 NPC · 主动聊天 · 听写与拼句小游戏）

const MEDVILLE_DATA = {
  avatarOptions: {
    scrubs: [
      { id: 'teal', name: '手术松绿', hex: 0x1e5b5b },
      { id: 'navy', name: '海军深蓝', hex: 0x2c4866 },
      { id: 'sage', name: '鼠尾草绿', hex: 0x4f7c6b },
      { id: 'plum', name: '沉静梅紫', hex: 0x6b4d63 },
      { id: 'coral', name: '儿科暖珊瑚', hex: 0xc46b5e }
    ],
    coats: [
      { id: 'white', name: '白大褂', hex: 0xffffff },
      { id: 'cream', name: '米白长袍', hex: 0xf6f1e6 },
      { id: 'blue', name: '浅蓝刷手衣', hex: 0x5c8fa1 }
    ],
    hair: [
      { id: 'dark', name: '深栗黑', hex: 0x2e231d },
      { id: 'brown', name: '暖棕色', hex: 0x5e402a },
      { id: 'gray', name: '银灰', hex: 0x7e8282 },
      { id: 'amber', name: '浅金棕', hex: 0x9c7248 }
    ]
  },

  lexicon: {
    'critical value': { zh: '危急值', plain: 'urgent lab result', clinical: 'critical value', ipa: '/ˈkrɪtɪkəl ˈvæljuː/', note: '化验室发现危急值必须电话即刻回报并 read-back 复述。' },
    'short of breath': { zh: '气短、呼吸困难', plain: 'short of breath', clinical: 'dyspnea', ipa: '/ʃɔːt əv brɛθ/', note: '面诊时替代生硬的 dyspnea。' },
    'left arm': { zh: '左臂 / 左上肢', plain: 'left arm', clinical: 'left upper extremity', ipa: '/lɛft ɑːrm/', note: '胸痛向左臂放射是心梗典型红旗征。' },
    'allergic to': { zh: '对……过敏', plain: 'allergic to', clinical: 'hypersensitive to', ipa: '/əˈlɜːrdʒɪk tuː/', note: '接诊必问：Are you allergic to any medications?' },
    'extra pillows': { zh: '额外的枕头', plain: 'extra pillows', clinical: 'orthopnea', ipa: '/ˈɛkstrə ˈpɪloʊz/', note: '用于评估端坐呼吸。' },
    'blood thinner': { zh: '抗凝药（通俗）', plain: 'blood thinner', clinical: 'anticoagulant', ipa: '/blʌd ˈθɪnər/', note: '给患者宣教时用 blood thinner 更直观。' },
    'water pill': { zh: '利尿药（通俗）', plain: 'water pill', clinical: 'diuretic', ipa: '/ˈwɔːtər pɪl/', note: '帮助心衰/高血压患者理解。' },
    'pain killer': { zh: '止痛药（通俗）', plain: 'pain killer', clinical: 'analgesic', ipa: '/peɪn ˈkɪlər/', note: '日常门诊常用。' },
    'sample size': { zh: '样本量', plain: 'number of patients', clinical: 'sample size', ipa: '/ˈsæmpəl saɪz/', note: '审稿高频质疑点。' },
    'right away': { zh: '立刻、马上', plain: 'right away', clinical: 'immediately / STAT', ipa: '/raɪt əˈweɪ/', note: 'We will check you right away.' },
    'contrast dye': { zh: '造影剂', plain: 'contrast dye', clinical: 'iodinated contrast', ipa: '/ˈkɒntræst daɪ/', note: '增强 CT 前核查过敏与肾功能。' },
    'swap shifts': { zh: '换班', plain: 'swap shifts', clinical: 'cover a shift', ipa: '/swɒp ʃɪfts/', note: 'Could we swap shifts this Friday?' },
    'read back': { zh: '口头复述确认', plain: 'repeat to confirm', clinical: 'read-back protocol', ipa: '/riːd bæk/', note: '接听危急值与口头医嘱标准动作。' },
    'time out': { zh: '术前安全核查暂停', plain: 'final safety check', clinical: 'WHO surgical timeout', ipa: '/taɪm aʊt/', note: '切皮前全员核对姓名、手术部位与过敏。' },
    'anesthesia': { zh: '麻醉', plain: 'sleep medicine', clinical: 'anesthesia', ipa: '/ˌænɪsˈθiːʒə/', note: 'general anesthesia 全麻 / local 局麻。' },
    'ear infection': { zh: '中耳炎（通俗）', plain: 'ear infection', clinical: 'otitis media', ipa: '/ɪər ɪnˈfɛkʃən/', note: '儿科门诊极高频诊断。' },
    'contractions': { zh: '宫缩', plain: 'labor squeezes', clinical: 'uterine contractions', ipa: '/kənˈtrækʃənz/', note: '产科常问：How far apart are your contractions?' },
    'water broke': { zh: '破水（通俗）', plain: 'water broke', clinical: 'rupture of membranes', ipa: '/ˈwɔːtər broʊk/', note: 'ROM = rupture of membranes。' },
    'fetal heart': { zh: '胎心', plain: 'baby heartbeat', clinical: 'fetal heart rate', ipa: '/ˈfiːtəl hɑːrt/', note: 'FHR 正常基线 110–160 bpm。' },
    'on call': { zh: '值班 / 备班', plain: 'on duty tonight', clinical: 'on call', ipa: '/ɒn kɔːl/', note: 'I am on call tonight.' },
    'long shift': { zh: '大夜班', plain: 'long day at work', clinical: 'extended shift', ipa: '/lɒŋ ʃɪft/', note: '同事寒暄高频词。' },
    'take care of': { zh: '照顾、处理', plain: 'take care of', clinical: 'manage', ipa: '/teɪk kɛər əv/', note: 'We will take good care of you.' },
    'swelling': { zh: '肿胀 / 水肿', plain: 'swelling', clinical: 'edema', ipa: '/ˈswɛlɪŋ/', note: '双下肢水肿 = leg swelling。' },
    'sweating': { zh: '出汗 / 出冷汗', plain: 'sweating', clinical: 'diaphoresis', ipa: '/ˈswɛtɪŋ/', note: '冷汗伴胸痛需警惕 ACS。' },
    'hives': { zh: '风团 / 荨麻疹', plain: 'hives', clinical: 'urticaria', ipa: '/haɪvz/', note: '青霉素过敏常见皮肤表现。' },
    'chest': { zh: '胸口 / 胸部', plain: 'chest', clinical: 'thorax', ipa: '/tʃɛst/', note: 'chest pain = 胸痛。' },
    'pressure': { zh: '压榨感 / 闷压感', plain: 'heavy pressure', clinical: 'substernal pressure', ipa: '/ˈprɛʃər/', note: 'ACS 典型疼痛性质。' },
    'penicillin': { zh: '青霉素', plain: 'penicillin', clinical: 'penicillin', ipa: '/ˌpɛnɪˈsɪlɪn/', note: '问过敏还要问具体反应。' },
    'troponin': { zh: '肌钙蛋白', plain: 'heart injury marker', clinical: 'high-sensitivity troponin', ipa: '/trəˈpoʊnɪn/', note: '心肌损伤特异性标志物。' },
    'elevated': { zh: '升高 / 偏高', plain: 'higher than normal', clinical: 'elevated', ipa: '/ˈɛlɪveɪtɪd/', note: 'Troponin is markedly elevated.' },
    'allergies': { zh: '过敏史', plain: 'allergies', clinical: 'known drug allergies', ipa: '/ˈælərdʒiz/', note: 'NKDA = No Known Drug Allergies。' },
    'acknowledge': { zh: '坦诚承认', plain: 'admit politely', clinical: 'acknowledge', ipa: '/əkˈnɒlɪdʒ/', note: 'SCI 返修礼貌高频动词。' },
    'modest': { zh: '有限的、适中的', plain: 'small', clinical: 'modest', ipa: '/ˈmɒdɪst/', note: 'modest sample size。' },
    'warranted': { zh: '有必要的', plain: 'needed', clinical: 'warranted', ipa: '/ˈwɒrəntɪd/', note: 'Further trials are warranted.' },
    'consolidation': { zh: '肺实变', plain: 'shadow in lung', clinical: 'consolidation', ipa: '/kənˌsɒlɪˈdeɪʃən/', note: '肺炎胸片典型描述。' },
    'handover': { zh: '交接班', plain: 'shift update', clinical: 'clinical handover', ipa: '/ˈhændoʊvər/', note: '常用 SBAR 框架完成。' },
    'fever': { zh: '发烧', plain: 'high temperature', clinical: 'pyrexia', ipa: '/ˈfiːvər/', note: '儿科务必问持续天数和最高体温。' },
    'weight': { zh: '体重', plain: 'weight', clinical: 'body weight', ipa: '/weɪt/', note: '儿科用药剂量按体重 mg/kg 计算。' }
  },

  // 15 步医院大世界连续剧主线（贯穿 9 大科室！）
  quests: [
    { step: 1, room: 'er', target: 'er-badge', title: 'Wear your clinician badge', zh: '在急诊室左侧更衣柜戴上值班胸牌。', hint: '点击急诊室左上金色箭头处的更衣柜。' },
    { step: 2, room: 'er', target: 'er-patient', title: 'Listen to Mr. Chen in ER Bay 3', zh: '点击病床上的患者 Mr. Chen，拿到「胸痛便签」。', hint: '点击病床中央呼吸起伏的患者。' },
    { step: 3, room: 'er', target: 'er-monitor', title: 'Check the cardiac monitor', zh: '点击动态跳动的监护仪，记录生命体征。', hint: '在病床右上方。' },
    { step: 4, room: 'er', target: 'er-allergy', title: 'Verify the allergy wristband', zh: '点击红色过敏腕带，确认青霉素过敏。', hint: '在病床左前方小桌上。' },
    { step: 5, room: 'lab', target: 'lab-drwu', title: 'Confirm critical troponin in Lab', zh: '前往「检验与影像室」，复述回报肌钙蛋白危急值！', hint: '点击 Dr. Wu 接听危急值。' },
    { step: 6, room: 'pharmacy', target: 'ph-poster', title: 'Check ISMP safe abbreviations', zh: '前往「分诊与药房」，核对红色高危禁用缩写墙贴。', hint: '看药房后墙海报。' },
    { step: 7, room: 'ward', target: 'wd-sbar', title: 'Complete the SBAR handover board', zh: '前往「心内科病房」，点击后墙 SBAR 看板完成交班。', hint: '病房后墙深绿看板。' },
    { step: 8, room: 'or', target: 'or-drpark', title: 'Join the WHO surgical timeout', zh: '前往「手术室」，配合麻醉师 Dr. Park 完成术前核查！', hint: '点击手术室里的 Dr. Park。' },
    { step: 9, room: 'peds', target: 'pd-drmaya', title: 'Reassure a parent in Pediatrics', zh: '前往「儿科诊室」，向焦虑家长解释发热红旗征。', hint: '点击儿科诊室的 Dr. Maya。' },
    { step: 10, room: 'obgyn', target: 'ob-elena', title: 'Check contractions in OB/GYN', zh: '前往「妇产科」，与助产士 Elena 核对胎心与宫缩。', hint: '点击妇产科的 Elena。' },
    { step: 11, room: 'cafe', target: 'cf-barista', title: 'Take a coffee break in the Lounge', zh: '去「医生咖啡厅」歇一会，和 Leo 聊句换班寒暄。', hint: '点击吧台后的 Leo。' },
    { step: 12, room: 'academic', target: 'ac-reviewer', title: 'Reply politely to Reviewer #2', zh: '前往「学术会议厅」，礼貌回应审稿人对样本量的质疑！', hint: '点击 Prof. Adams。' }
  ],

  // 拼句与听写小游戏题库
  miniGames: {
    builder: [
      { label: '急诊共情', zh: '“我理解这很让人害怕，我们马上为您检查。”', tiles: ['We will', 'check', 'your heart', 'right away.'], distractors: ['tomorrow', 'quietly'], answer: 'We will check your heart right away.' },
      { label: '危急值复述', zh: '“复述确认：肌钙蛋白 I 为 412 ng/L。”', tiles: ['Read-back:', 'troponin I is', '412 nanograms', 'per liter.'], distractors: ['maybe', 'yesterday'], answer: 'Read-back: troponin I is 412 nanograms per liter.' },
      { label: '术前核查', zh: '“在切皮前，让我们先进行术前安全核查。”', tiles: ['Let us', 'do a quick', 'surgical', 'time-out.'], distractors: ['lunch', 'invoice'], answer: 'Let us do a quick surgical time-out.' },
      { label: '儿科用药', zh: '“我们按孩子体重计算精准剂量。”', tiles: ['We calculate', 'the exact dose', 'by your child’s', 'weight.'], distractors: ['height', 'name'], answer: 'We calculate the exact dose by your child’s weight.' },
      { label: '产科询问', zh: '“您的宫缩间隔现在多久一次？”', tiles: ['How far', 'apart are', 'your', 'contractions?'], distractors: ['pillows', 'glasses'], answer: 'How far apart are your contractions?' },
      { label: 'SCI 返修', zh: '“我们坦诚承认本研究样本量有限。”', tiles: ['We acknowledge', 'the modest', 'sample', 'size.'], distractors: ['wrong', 'giant'], answer: 'We acknowledge the modest sample size.' },
      { label: '过敏核查', zh: '“您对任何药物或造影剂过敏吗？”', tiles: ['Are you', 'allergic to', 'any medicines', 'or contrast dye?'], distractors: ['pillows', 'coffee'], answer: 'Are you allergic to any medicines or contrast dye?' },
      { label: '端坐呼吸', zh: '“您晚上需要多垫枕头才能呼吸顺畅吗？”', tiles: ['Do you need', 'extra pillows', 'to breathe', 'at night?'], distractors: ['shoes', 'morning'], answer: 'Do you need extra pillows to breathe at night?' },
      { label: '出院红旗', zh: '“如果再次发烧或气短加重请立刻回来。”', tiles: ['Come back', 'right away if', 'breathing', 'gets harder.'], distractors: ['quietly', 'never'], answer: 'Come back right away if breathing gets harder.' },
      { label: '学术缓冲', zh: '“这是一个非常深刻且有见地的问题。”', tiles: ['That is', 'a very', 'thoughtful', 'question.'], distractors: ['simple', 'wrong'], answer: 'That is a very thoughtful question.' }
    ],
    dictation: [
      { label: '急诊问诊', text: 'Are you allergic to any medicines?', hint: '询问药物过敏史' },
      { label: '心衰查房', text: 'Do you need extra pillows to sleep?', hint: '评估端坐呼吸' },
      { label: '药学安全', text: 'Write units and daily in full.', hint: '避免 U / QD 高危缩写' },
      { label: '手术室', text: 'Please state your name and surgery site.', hint: 'WHO 术前核查' },
      { label: '学术汇报', text: 'That is a very thoughtful question.', hint: 'Q&A 缓冲金句' }
    ],
    match: [
      { clinical: 'dyspnea', plain: 'shortness of breath', zh: '呼吸困难' },
      { clinical: 'diaphoresis', plain: 'sweating', zh: '大汗淋漓' },
      { clinical: 'orthopnea', plain: 'extra pillows to breathe', zh: '端坐呼吸' },
      { clinical: 'anticoagulant', plain: 'blood thinner', zh: '抗凝药' },
      { clinical: 'diuretic', plain: 'water pill', zh: '利尿药' },
      { clinical: 'urticaria', plain: 'hives', zh: '荨麻疹' },
      { clinical: 'syncope', plain: 'fainting', zh: '晕厥' },
      { clinical: 'otitis media', plain: 'ear infection', zh: '中耳炎' },
      { clinical: 'rupture of membranes', plain: 'water broke', zh: '破水' },
      { clinical: 'hematuria', plain: 'blood in the urine', zh: '血尿' },
      { clinical: 'melena', plain: 'black, tarry stools', zh: '黑便（柏油样便）' },
      { clinical: 'pruritus', plain: 'itching', zh: '皮肤瘙痒' },
      { clinical: 'edema', plain: 'swelling', zh: '水肿' },
      { clinical: 'myocardial infarction', plain: 'heart attack', zh: '心肌梗死' },
      { clinical: 'hypotension', plain: 'low blood pressure', zh: '低血压' },
      { clinical: 'dysphagia', plain: 'trouble swallowing', zh: '吞咽困难' },
      { clinical: 'analgesic', plain: 'pain killer', zh: '止痛药' }
    ],
    ismpQuiz: [
      { order: 'Insulin 6 U SC QD', safe: false, fix: 'Insulin 6 units subcutaneously daily', why: 'U 易误读为 0（6U→60），QD 易与 QOD（隔日）混淆！' },
      { order: 'Atorvastatin 20 mg PO daily', safe: true, fix: '规范安全处方', why: '剂量、途径、频次均拼写清晰，无高危缩写。' },
      { order: 'MS 4 mg IV PRN pain', safe: false, fix: 'Morphine sulfate 4 mg IV as needed for pain', why: 'MS 可指吗啡或硫酸镁，属高危致死性混淆缩写！' },
      { order: 'Warfarin 1.0 mg PO daily', safe: false, fix: 'Warfarin 1 mg PO daily', why: '尾随小数点 1.0 漏看会放大十倍成 10 mg！' },
      { order: 'Amoxicillin 500 mg PO TID × 7 days', safe: true, fix: '规范安全处方', why: '清楚明确（需另行核查青霉素过敏史）。' },
      { order: 'Vitamin D 1000 IU daily', safe: false, fix: 'Vitamin D 1000 units daily', why: 'IU 容易被误读为 IV（静脉注射），必须写全 units。' }
    ]
  },

  // 主动聊天快速建议芯片
  quickChatChips: [
    'Can you repeat that slowly?',
    'Are there any allergies?',
    'Explain in plain English please.',
    'What is the next step?',
    'How are you feeling?'
  ],

  rooms: {
    er: {
      id: 'er', name: '急诊抢救室', en: 'ER Resus Bay 3',
      subtitle: '主诉采集 · 动态 ECG · 过敏核查',
      summary: '58 岁男性胸痛 40 分钟就诊。',
      items: [
        { id: 'er-badge', kind: 'prop', icon: '🪪', label: '值班胸牌', en: 'clinician badge', ipa: '/klɪˈnɪʃən bædʒ/', plain: 'ID badge', zh: '医护胸牌', root: 'clinic + -ian', example: 'Hello, I am Dr. Lin. You can see my name on my badge.', exampleZh: '您好，我是林医生。', giveItem: { id: 'inv-badge', icon: '🪪', name: '主治值班胸牌', text: 'On-duty: ER Bay 3', en: 'Role confirmed: Clinician on duty.' } },
        { id: 'er-painchart', kind: 'poster', icon: '📊', label: '疼痛量表墙贴', en: '0–10 pain scale', ipa: '/peɪn skeɪl/', plain: 'how bad is the pain', zh: '数字疼痛评分量表', root: 'scale (等级)', example: 'On a scale of 0 to 10, how severe is your chest pain?', exampleZh: '0 到 10 分，胸痛几分？', posterType: 'pain' },
        { id: 'er-clock', kind: 'prop', icon: '🕒', label: '急诊挂钟', en: 'onset time', ipa: '/ˈɒnsɛt taɪm/', plain: 'when it started', zh: '发病时间', root: 'on- + set', example: 'The exact onset time is critical for therapy.', exampleZh: '精确发病时间很关键。' },
        {
          id: 'er-patient', kind: 'npc', icon: '🧑‍🦳', label: '患者 Mr. Chen', en: 'acute chest pain', ipa: '/əˈkjuːt tʃɛst peɪn/', plain: 'heavy pressure in chest', zh: '急性胸痛患者', root: 'acute vs chronic', example: 'My chest feels tight and the pain goes down my left arm.', exampleZh: '胸口发紧痛到左臂。',
          giveItem: { id: 'inv-note', icon: '📝', name: '胸痛主诉便签', text: 'Chest pressure × 40m', en: 'Heavy pressure in the chest radiating to the left arm.' },
          dialogue: {
            speaker: 'Mr. Chen（急诊患者）', vitals: 'HR 104 · SpO₂ 94% · BP 152/94',
            line: 'It feels like heavy pressure on my chest, and it goes down my left arm. I am sweating and short of breath.',
            zh: '“胸口像压着重物，痛到左胳膊，出冷汗、气短。”',
            choices: [
              { text: '“I know this feels scary. We will take care of you right away. Are you allergic to any medicines?”', ok: true, reply: '“Thank you, Doctor… yes, penicillin gives me hives.”', tip: '满分！先共情安抚，同时核查过敏史。' },
              { text: '“Sorry, could you say that slower? Where does it hurt exactly?”', ok: true, reply: '“Right here in my chest, spreading to my left arm.”', tip: '非常实用的修复句！' },
              { text: '“Are you experiencing concomitant diaphoresis or syncope?”', ok: false, reply: '“Sorry… I do not understand those big words.”', tip: '术语留给同事交班。' }
            ]
          }
        },
        { id: 'er-monitor', kind: 'prop', icon: '📈', label: '心电监护仪', en: 'cardiac monitor', ipa: '/ˈkɑːrdiæk ˈmɒnɪtər/', plain: 'heart monitor', zh: '心电监护仪', root: 'cardi- + -ac', example: 'The cardiac monitor shows tachycardia at 104 bpm.', exampleZh: '心率 104 次/分。', giveItem: { id: 'inv-vitals', icon: '📈', name: '生命体征记录条', text: 'HR 104 · SpO₂ 94%', en: 'BP 152/94, HR 104, SpO₂ 94%.' } },
        { id: 'er-oxygen', kind: 'prop', icon: '🫁', label: '氧气面罩', en: 'oxygen mask', ipa: '/ˈɒksɪdʒən mæsk/', plain: 'breathing mask', zh: '吸氧面罩', root: 'oxy- + -gen', example: 'We will place an oxygen mask gently.', exampleZh: '为您轻戴吸氧面罩。' },
        { id: 'er-allergy', kind: 'prop', icon: '🔴', label: '过敏腕带', en: 'allergy wristband', ipa: '/ˈælərdʒi ˈrɪstbænd/', plain: 'red allergy band', zh: '红色过敏腕带', root: 'allerg- + -y', example: 'Always verify the allergy wristband before penicillin.', exampleZh: '开药前务必核对过敏腕带。', giveItem: { id: 'inv-allergy', icon: '🔴', name: '过敏警示卡', text: 'Allergy: Penicillin', en: 'Patient is allergic to penicillin.' } },
        { id: 'er-steth', kind: 'prop', icon: '🩺', label: '听诊器', en: 'stethoscope', ipa: '/ˈstɛθəskoʊp/', plain: 'listening scope', zh: '听诊器', root: 'stetho- + -scope', example: 'Let me listen to your heart and lungs.', exampleZh: '让我听一下心肺。' },
        { id: 'er-iv', kind: 'prop', icon: '💧', label: '静脉输液架', en: 'IV stand', ipa: '/aɪ viː stænd/', plain: 'drip pole', zh: '输液架', root: 'intravenous', example: 'We need to start an IV line right away.', exampleZh: '马上建立静脉通路。' }
      ]
    },

    lab: {
      id: 'lab', name: '检验与影像室', en: 'Lab & Imaging',
      subtitle: '危急值复述 · 肌钙蛋白 · CT / 胸片',
      summary: '接听危急值并完成 Read-back。',
      items: [
        { id: 'lab-poster', kind: 'poster', icon: '🧪', label: '危急值海报', en: 'critical lab values', ipa: '/ˈkrɪtɪkəl læb ˈvæljuːz/', plain: 'urgent blood results', zh: '危急值回报标准', root: 'critical', example: 'Always read back the exact numeric value.', exampleZh: '务必复述准确数值。', posterType: 'labs' },
        {
          id: 'lab-drwu', kind: 'npc', icon: '🧑‍🔬', label: '检验师 Dr. Wu', en: 'critical value', ipa: '/ˈkrɪtɪkəl ˈvæljuː/', plain: 'urgent lab result', zh: '危急值通报', root: 'read-back', example: 'Troponin I is critically elevated at 412 ng/L.', exampleZh: '肌钙蛋白危急升高。',
          giveItem: { id: 'inv-trop', icon: '🧪', name: '肌钙蛋白单', text: 'hs-TnI 412 ng/L', en: 'Critical value verified: troponin I 412 ng/L.' },
          dialogue: {
            speaker: 'Dr. Wu（检验科）', vitals: 'Critical Value · STAT',
            line: 'Calling with a critical value for Mr. Chen: high-sensitivity troponin is elevated at 412 nanograms per liter. Please read back.',
            zh: '“危急值回报：肌钙蛋白升高至 412 ng/L，请复述。”',
            choices: [
              { text: '“Read back: Mr. Chen, Bay 3, troponin 412 ng/L. We will act right away.”', ok: true, reply: '“Confirmed. Thank you for reading back.”', tip: '教科书级复述！' },
              { text: '“Okay, got it, thanks!”', ok: false, reply: '“Please repeat the exact number back for safety.”', tip: '危急值必须完整复述。' }
            ]
          }
        },
        { id: 'lab-ct', kind: 'prop', icon: '⭕', label: 'CT 扫描仪', en: 'CT scanner', ipa: '/siː tiː ˈskænər/', plain: 'body scan tunnel', zh: 'CT 扫描仪', root: 'computed tomography', example: 'Do you have any allergy to contrast dye?', exampleZh: '您对造影剂过敏吗？' },
        { id: 'lab-xray', kind: 'prop', icon: '🩻', label: '胸片观片灯', en: 'consolidation', ipa: '/kənˌsɒlɪˈdeɪʃən/', plain: 'shadow in the lung', zh: '肺实变影', root: 'con- + solid', example: 'Right lower lobe consolidation on chest X-ray.', exampleZh: '右下肺实变影。' },
        { id: 'lab-tubes', kind: 'prop', icon: '🩸', label: '采血管架', en: 'blood draw tubes', ipa: '/blʌd drɔː tjuːbz/', plain: 'sample tubes', zh: '采血管', root: 'CBC', example: 'Label every blood tube at the bedside.', exampleZh: '床旁立即贴标。' }
      ]
    },

    pharmacy: {
      id: 'pharmacy', name: '分诊与药房', en: 'Triage & Pharmacy',
      subtitle: '用药核查 · ISMP 禁用缩写',
      summary: '核对墙面安全缩写表，交代抗凝药与利尿药。',
      items: [
        { id: 'ph-poster', kind: 'poster', icon: '⚠️', label: 'ISMP 安全墙贴', en: 'high-alert abbreviations', ipa: '/əˌbriːviˈeɪʃənz/', plain: 'confusing short forms', zh: '高危禁用缩写表', root: 'ab- + brev', example: 'Never write U or QD; write units and daily.', exampleZh: '严禁缩写 U / QD。', posterType: 'ismp', giveItem: { id: 'inv-safe', icon: '✅', name: '安全核查印章', text: 'ISMP Checked', en: 'Safe order confirmed: 6 units daily.' } },
        {
          id: 'ph-pharmacist', kind: 'npc', icon: '👩‍⚕️', label: '药师 Hannah', en: 'clinical pharmacist', ipa: '/ˈfɑːrməsɪst/', plain: 'medicine specialist', zh: '临床药师', root: 'pharmac- + -ist', example: 'Double-check every dose before discharge.', exampleZh: '出院前双人核对剂量。',
          dialogue: {
            speaker: 'Hannah（药房）', vitals: '6 U insulin QD',
            line: 'This handover note says 6 U of insulin QD. How should we clarify it?',
            zh: '“交班单写 6 U insulin QD，怎么改写防差错？”',
            choices: [
              { text: '“Write it out in full: 6 units of insulin daily.”', ok: true, reply: '“Spot on! That prevents tenfold errors.”', tip: '完全正确！' },
              { text: '“Change it to 6 IU q.d. instead.”', ok: false, reply: '“IU is also unsafe because it looks like IV.”', tip: 'IU 同样禁用。' }
            ]
          }
        },
        { id: 'ph-thin', kind: 'prop', icon: '💊', label: '抗凝药盒', en: 'anticoagulant', ipa: '/ˌæntikoʊˈæɡjʊlənt/', plain: 'blood thinner', zh: '抗凝药', root: 'anti- + coagul', example: 'Watch for unusual bruising on your blood thinner.', exampleZh: '留意异常淤青。' },
        { id: 'ph-insulin', kind: 'prop', icon: '💉', label: '胰岛素笔', en: 'insulin pen', ipa: '/ˈɪnsəlɪn pɛn/', plain: 'sugar shot pen', zh: '胰岛素笔', root: 'insul- + -in', example: 'Rotate injection sites and measure units safely.', exampleZh: '轮换注射部位。' },
        { id: 'ph-diuretic', kind: 'prop', icon: '🫧', label: '利尿药', en: 'diuretic', ipa: '/ˌdaɪjʊˈrɛtɪk/', plain: 'water pill', zh: '利尿药', root: 'di- + uret', example: 'Take this water pill in the morning.', exampleZh: '早上吃避免起夜。' },
        { id: 'ph-cuff', kind: 'prop', icon: '🩹', label: '血压袖带', en: 'blood pressure cuff', ipa: '/ˈprɛʃər kʌf/', plain: 'arm cuff', zh: '血压袖带', root: 'cuff', example: 'This arm cuff will squeeze gently.', exampleZh: '袖带会轻轻收紧。' }
      ]
    },

    ward: {
      id: 'ward', name: '心内科病房', en: 'Cardiology Ward',
      subtitle: '晨间查房 · SBAR 交接班',
      summary: '结合枕头数量与脚踝水肿完成交班。',
      items: [
        { id: 'wd-sbar', kind: 'poster', icon: '📋', label: 'SBAR 看板', en: 'SBAR handover board', ipa: '/ˈhændoʊvər bɔːrd/', plain: 'shift update board', zh: 'SBAR 交接模板', root: 'S · B · A · R', example: 'Keep urgent calls under 60 seconds.', exampleZh: '紧急交接控制在 60 秒内。', posterType: 'sbar', giveItem: { id: 'inv-sbar', icon: '📋', name: 'SBAR 交班卡', text: 'Handover complete', en: 'SBAR delivered to Cardiology.' } },
        {
          id: 'wd-nurse', kind: 'npc', icon: '👩‍⚕️', label: '护士 Sarah', en: 'charge nurse', ipa: '/tʃɑːrdʒ nɜːrs/', plain: 'lead nurse', zh: '主管护士', root: 'handover', example: 'Give me a quick SBAR update on Bed 4.', exampleZh: '快速按 SBAR 汇报 4 床。',
          dialogue: {
            speaker: 'Sarah（心内科）', vitals: '出入量 +800 mL · 3 pillows',
            line: 'Mr. Li needed extra pillows last night and both ankles show swelling. Ready for your handover?',
            zh: '“李先生昨晚多垫了枕头，双踝水肿，准备好交班了吗？”',
            choices: [
              { text: '“Yes. He shows worsening orthopnea and bilateral pitting edema.”', ok: true, reply: '“Clear and concise. Daily weight chart is ready.”', tip: '简练精准！' },
              { text: '“He slept on three pillows because he was short of breath.”', ok: true, reply: '“Let us review his water pill dose on rounds.”', tip: '自然清楚！注意 because 后接完整句子 he was short of breath。' }
            ]
          }
        },
        { id: 'wd-pillows', kind: 'prop', icon: '🛏', label: '三个枕头', en: 'orthopnea', ipa: '/ɔːrˈθɒpniə/', plain: 'needing extra pillows', zh: '端坐呼吸', root: 'ortho- + -pnea', example: 'Do you need extra pillows to breathe comfortably at night?', exampleZh: '晚上需要多垫枕头才能喘过气吗？' },
        { id: 'wd-ankles', kind: 'prop', icon: '🦶', label: '脚踝水肿', en: 'pitting edema', ipa: '/ˈpɪtɪŋ ɪˈdiːmə/', plain: 'ankle swelling', zh: '凹陷性水肿', root: 'pit + edema', example: 'Check for bilateral pitting edema.', exampleZh: '检查双下肢水肿。' },
        { id: 'wd-echo', kind: 'prop', icon: '🖥', label: '超声心动图', en: 'ejection fraction', ipa: '/ɪˈdʒɛkʃən ˈfrækʃən/', plain: 'heart pumping strength', zh: '射血分数 (EF)', root: 'e- + ject', example: 'Your heart pumping strength is slightly reduced.', exampleZh: '泵血力量轻度下降。' },
        { id: 'wd-scale', kind: 'prop', icon: '⚖️', label: '体重秤', en: 'daily weight', ipa: '/ˈdeɪli weɪt/', plain: 'weigh every morning', zh: '每日体重监测', root: 'fluid balance', example: 'Sudden weight gain signals fluid retention.', exampleZh: '体重骤升提示水肿。' }
      ]
    },

    or: {
      id: 'or', name: '手术室', en: 'Operating Room',
      subtitle: 'WHO 术前暂停核查 · 麻醉诱导',
      summary: '体验国际标准 Surgical Time Out 与麻醉沟通用语。',
      items: [
        { id: 'or-poster', kind: 'poster', icon: '✅', label: 'WHO 核查墙贴', en: 'surgical timeout', ipa: '/ˈsɜːrdʒɪkəl taɪm aʊt/', plain: 'final safety check', zh: 'WHO 术前安全核查', root: 'Sign In · Time Out · Sign Out', example: 'Before incision, let us complete our time out.', exampleZh: '切皮前完成安全暂停核查。', posterType: 'timeout' },
        {
          id: 'or-drpark', kind: 'npc', icon: '🧑‍⚕️', label: '麻醉师 Dr. Park', en: 'anesthesiologist', ipa: '/ˌænɪsˌθiːziˈɒlədʒɪst/', plain: 'sleep doctor', zh: '麻醉科医师', root: 'an- (无) + esthesia (感觉)', example: 'Do you have any history of anesthesia complications?', exampleZh: '既往有没有麻醉不良反应？',
          dialogue: {
            speaker: 'Dr. Park（麻醉科）', vitals: 'OR 2 · Ready for Time Out',
            line: 'Team, please pause for our surgical time out. Confirmed patient name, procedure, and allergies?',
            zh: '“请暂停做术前安全核查：姓名、手术部位和过敏史确认了吗？”',
            choices: [
              { text: '“Confirmed: correct patient, laparoscopic cholecystectomy, penicillin allergy noted.”', ok: true, reply: '“Thank you. Safe to proceed with induction.”', tip: '标准、沉稳、零遗漏的 Time Out 回答！' },
              { text: '“Everything looks fine, let us just start.”', ok: false, reply: '“We must verbally confirm all three items before incision.”', tip: '严禁跳过口头核查。' }
            ]
          }
        },
        { id: 'or-table', kind: 'prop', icon: '🛋', label: '手术台', en: 'operating table', ipa: '/ˈɒpəreɪtɪŋ ˈteɪbəl/', plain: 'procedure table', zh: '手术台', root: 'operate', example: 'Please slide over onto the operating table carefully.', exampleZh: '请小心移到手术台上。' },
        { id: 'or-lamp', kind: 'prop', icon: '💡', label: '无影灯', en: 'surgical lamp', ipa: '/ˈsɜːrdʒɪkəl læmp/', plain: 'bright ceiling light', zh: '手术无影灯', root: 'shadowless', example: 'Adjust the surgical lamp over the abdomen.', exampleZh: '调整无影灯照向腹部。' },
        { id: 'or-tray', kind: 'prop', icon: '🔪', label: '无菌器械盘', en: 'sterile tray', ipa: '/ˈstɛraɪl treɪ/', plain: 'clean tool tray', zh: '无菌器械台', root: 'sterile (无菌)', example: 'Keep hands above the waist near the sterile tray.', exampleZh: '无菌台旁双手保持在腰部以上。' }
      ]
    },

    anesthesia: {
      id: 'anesthesia', name: '麻醉室', en: 'Anesthesia Suite',
      subtitle: '麻醉机自检 · 气道评估 · 挥发罐与监测',
      summary: '掌握术前气道评估、麻醉诱导与困难气道应急沟通表达。',
      items: [
        { id: 'an-poster', kind: 'poster', icon: '🫁', label: '气道安全清单', en: 'airway checklist', ipa: '/ˈɛərweɪ ˈtʃɛklɪst/', plain: 'breathing safety check', zh: '困难气道安全核查表', root: 'air + way', example: 'Complete the airway checklist prior to induction.', exampleZh: '麻醉诱导前完成气道安全核查。', posterType: 'timeout' },
        {
          id: 'an-drliu', kind: 'npc', icon: '🧑‍⚕️', label: '麻醉师 Dr. Liu', en: 'anesthesiologist', ipa: '/ˌænɪsˌθiːziˈɒlədʒɪst/', plain: 'anesthesia doctor', zh: '麻醉科主治医师', root: 'an- (无) + esthesia (感觉)', example: 'Please open your mouth wide so I can check your airway.', exampleZh: '请张大嘴让我评估您的气道情况。',
          dialogue: {
            speaker: 'Dr. Liu（麻醉室）', vitals: 'Anesthesia Bay 1 · Pre-Induction',
            line: 'Before induction, let us confirm fasting status, airway grade, and backup oxygen.',
            zh: '“诱导前请确认禁食时间、气道分级以及备用供氧是否就绪。”',
            choices: [
              { text: '“NPO for 8 hours, Mallampati class II, backup bag-valve-mask and oxygen verified.”', ok: true, reply: '“Excellent—safe to proceed with pre-oxygenation.”', tip: '完整、清晰的麻醉诱导前核查！' },
              { text: '“Skip fasting check, we are in a rush.”', ok: false, reply: '“Never skip aspiration risk screening before induction.”', tip: '禁食核查是预防误吸的关键底线。' }
            ]
          }
        },
        { id: 'an-machine', kind: 'prop', icon: '🫁', label: '麻醉机', en: 'anesthesia machine', ipa: '/ˌænɪsˈθiːʒə məˈʃiːn/', plain: 'breathing & sleep machine', zh: '麻醉工作站', root: 'vaporizer + ventilator', example: 'Verify oxygen flow and vaporizer levels on the anesthesia machine.', exampleZh: '核查麻醉机氧流量与挥发罐药液余量。' },
        { id: 'an-airway', kind: 'prop', icon: '🧰', label: '气道车', en: 'airway cart', ipa: '/ˈɛərweɪ kɑːrt/', plain: 'breathing rescue cart', zh: '困难气道车', root: 'laryngoscope + BVM', example: 'Keep the airway cart stocked and immediately reachable.', exampleZh: '保持困难气道车物资齐全并触手可及。' },
        { id: 'an-capno', kind: 'prop', icon: '📈', label: '呼气末 CO₂', en: 'capnography', ipa: '/kæpˈnɒɡrəfi/', plain: 'breath carbon dioxide check', zh: '呼气末二氧化碳监测', root: 'capno- (CO₂) + -graphy', example: 'Continuous capnography confirms endotracheal tube placement.', exampleZh: '持续呼气末二氧化碳监测可确认气管插管位置正确。' }
      ]
    },

    peds: {
      id: 'peds', name: '儿科诊室', en: 'Pediatrics Clinic',
      subtitle: '家长安抚 · 按体重算剂量 · 发热红旗',
      summary: '学会用温暖通俗的英文安抚焦急家长并解释儿科发热指征。',
      items: [
        { id: 'pd-poster', kind: 'poster', icon: '🧒', label: '儿科发热指南墙', en: 'fever red flags', ipa: '/ˈfiːvər rɛd flæɡz/', plain: 'warning signs for fever', zh: '儿童发热就医红旗征', root: 'weight-based dosing', example: 'Return immediately for poor drinking or hard breathing.', exampleZh: '饮水差或喘憋立即复诊。', posterType: 'peds' },
        {
          id: 'pd-drmaya', kind: 'npc', icon: '👩‍⚕️', label: '儿科 Dr. Maya', en: 'pediatrician', ipa: '/ˌpiːdiəˈtrɪʃən/', plain: 'kids doctor', zh: '儿科医师', root: 'ped- (儿童) + -iatric', example: 'We calculate every child’s medicine dose by exact weight.', exampleZh: '儿童用药严格按体重计算。',
          dialogue: {
            speaker: 'Dr. Maya（儿科）', vitals: '4岁 · 体重 16 kg · T 38.9°C',
            line: 'The mom is worried about the fever and ear infection. How do we dose ibuprofen safely?',
            zh: '“妈妈很担心孩子发烧和中耳炎，怎么安全向她解释退烧药剂量？”',
            choices: [
              { text: '“We calculate the exact dose by your child’s weight, so it is safe and gentle.”', ok: true, reply: '“Parents always feel calmer when you explain weight-based dosing clearly.”', tip: '用体重而非年龄给药是儿科沟通核心信任点！' },
              { text: '“Just give half an adult tablet.”', ok: false, reply: '“Never advise guessing with adult tablets for young kids.”', tip: '存在严重过量风险！' }
            ]
          }
        },
        { id: 'pd-bear', kind: 'prop', icon: '🧸', label: '安抚小熊', en: 'comfort toy', ipa: '/ˈkʌmfərt tɔɪ/', plain: 'teddy bear', zh: '儿童安抚玩具', root: 'rapport (建立信任)', example: 'Should I check your teddy bear’s ears first?', exampleZh: '我先给小熊检查耳朵好不好？' },
        { id: 'pd-oto', kind: 'prop', icon: '🔦', label: '耳镜', en: 'otoscope', ipa: '/ˈoʊtəskoʊp/', plain: 'ear light', zh: '耳镜', root: 'oto- (耳) + -scope', example: 'This tiny ear light tickles a little bit.', exampleZh: '这个小耳灯有点痒哦。' }
      ]
    },

    obgyn: {
      id: 'obgyn', name: '妇产科', en: 'OB/GYN Suite',
      subtitle: '产前检查 · 胎心监护 · 宫缩询问',
      summary: '掌握胎心、宫缩与破水等产科高频双语表达。',
      items: [
        { id: 'ob-poster', kind: 'poster', icon: '🤰', label: '产科警示墙贴', en: 'obstetric warnings', ipa: '/əbˈstɛtrɪk/', plain: 'when to come in', zh: '孕晚期即刻就诊指征', root: 'ROM · bleeding · contractions', example: 'Please come in right away if your water breaks.', exampleZh: '破水请立即来院。', posterType: 'ob' },
        {
          id: 'ob-elena', kind: 'npc', icon: '👩‍⚕️', label: '助产士 Elena', en: 'midwife', ipa: '/ˈmɪdwaɪf/', plain: 'birth nurse', zh: '助产士', root: 'mid + wife (陪伴者)', example: 'Let us listen to the fetal heart rate together.', exampleZh: '我们一起听一下胎心吧。',
          dialogue: {
            speaker: 'Elena（妇产科）', vitals: '38w · FHR 142 bpm',
            line: 'She is 38 weeks pregnant. What two key questions should we ask first about labor?',
            zh: '“孕 38 周来诊，关于临产我们先问哪两个关键问题？”',
            choices: [
              { text: '“How far apart are your contractions, and did your water break?”', ok: true, reply: '“Perfect! Timing contractions and checking rupture of membranes come first.”', tip: '产科急诊最核心两问！' },
              { text: '“Could we check on the baby? How are her vitals?”', ok: false, reply: '“Better to start with contractions and fluid leakage first.”', tip: '先抓危急产科指征。' }
            ]
          }
        },
        { id: 'ob-ctg', kind: 'prop', icon: '💓', label: '胎心监护仪', en: 'fetal heart monitor', ipa: '/ˈfiːtəl hɑːrt/', plain: 'baby heartbeat monitor', zh: '胎心宫缩监护仪 (CTG)', root: 'fetal (胎儿的)', example: 'The fetal heart rate sounds strong and steady at 142.', exampleZh: '胎心强而规律，142 次/分。' }
      ]
    },

    cafe: {
      id: 'cafe', name: '医生咖啡厅', en: 'Clinician Lounge',
      subtitle: '同事寒暄 · 换班沟通 · SPIKES 指南',
      summary: '下夜班来杯咖啡，练最真实的同事英文交流！',
      items: [
        { id: 'cf-spikes', kind: 'poster', icon: '💬', label: 'SPIKES 告知指南', en: 'SPIKES protocol', ipa: '/spaɪks/', plain: 'breaking hard news guide', zh: '坏消息告知六步法', root: 'S·P·I·K·E·S', example: 'Pause often and check feelings.', exampleZh: '常停顿并共情情绪。', posterType: 'spikes' },
        {
          id: 'cf-barista', kind: 'npc', icon: '🧑‍🍳', label: '咖啡师 Leo', en: 'long shift chat', ipa: '/lɒŋ ʃɪft/', plain: 'coffee small talk', zh: '休息区同事日常对话', root: 'swap shifts', example: 'I just came off a long shift.', exampleZh: '我刚下大夜班。',
          dialogue: {
            speaker: 'Leo（医生咖啡厅）', vitals: '☕ Break Room',
            line: 'Rough morning? You look exhausted! Are you on call again tonight, or did you swap shifts?',
            zh: '“早班够呛吧！今晚还值班还是换班了？”',
            choices: [
              { text: '“It was a long shift, but thankfully I managed to swap shifts for tonight.”', ok: true, reply: '“Good for you! Get some real rest after rounds.”', tip: '极其地道！' },
              { text: '“Yes, we had a really busy night in the ER.”', ok: true, reply: '“Hang in there! An extra shot on the house.”', tip: '真实自然！' }
            ]
          }
        },
        { id: 'cf-espresso', kind: 'prop', icon: '☕', label: '意式咖啡机', en: 'caffeine break', ipa: '/kæˈfiːn breɪk/', plain: 'coffee break', zh: '茶歇时间', root: 'coffee', example: 'Let us grab a coffee after morning rounds.', exampleZh: '查房后去喝杯咖啡吧。' },
        { id: 'cf-board', kind: 'prop', icon: '📌', label: '换班公告栏', en: 'shift swap board', ipa: '/ʃɪft swɒp/', plain: 'schedule board', zh: '排班/换班栏', root: 'swap', example: 'Could anyone swap shifts with me this Saturday?', exampleZh: '有人这周六能和我换班吗？' }
      ]
    },

    academic: {
      id: 'academic', name: '学术会议厅', en: 'Academic Hall',
      subtitle: 'IMRaD 摘要 · Poster 演讲 · 审稿回复',
      summary: '优雅回应审稿人质疑，练就国际会议自信表达。',
      items: [
        { id: 'ac-imrad', kind: 'poster', icon: '📑', label: 'IMRaD 模板墙', en: 'IMRaD structure', ipa: '/ˈɪmræd/', plain: 'paper outline', zh: '医学论文四段式骨架', root: 'I · M · R · D', example: 'Use past tense in Methods and Results.', exampleZh: '方法结果多用过去时。', posterType: 'imrad' },
        {
          id: 'ac-reviewer', kind: 'npc', icon: '👨‍🏫', label: '审稿人 Prof. Adams', en: 'peer reviewer', ipa: '/pɪr rɪˈvjuːər/', plain: 'expert reader', zh: '同行评议审稿专家', root: 'peer + review', example: 'Value honesty about limitations.', exampleZh: '坦诚局限最重要。',
          dialogue: {
            speaker: 'Prof. Adams（Reviewer #2）', vitals: 'Major Revision',
            line: 'Your sample size seems modest. Are further multicenter trials warranted?',
            zh: '“样本量显得有限，是否需要多中心试验？”',
            choices: [
              { text: '“We appreciate this insightful comment and acknowledge the modest sample size. Further trials are warranted.”', ok: true, reply: '“Very well addressed. Balanced and rigorous.”', tip: '满分学术礼仪！' },
              { text: '“Sorry, it is really hard to recruit patients.”', ok: false, reply: '“Avoid apologies; use data.”', tip: '用客观证据代替道歉。' }
            ]
          }
        },
        { id: 'ac-mic', kind: 'prop', icon: '🎙', label: 'Q&A 麦克风', en: 'thoughtful question', ipa: '/ˈθɔːtfəl/', plain: 'great question', zh: '问答缓冲句', root: 'thought + -ful', example: 'That is a very thoughtful question.', exampleZh: '这是一个很深刻的问题。' },
        { id: 'ac-poster', kind: 'prop', icon: '🪧', label: 'Poster 展板', en: 'hazard ratio', ipa: '/ˈhæzərd ˈreɪʃioʊ/', plain: 'relative risk speed', zh: '风险比 (HR)', root: 'HR < 1', example: 'Primary outcome favored therapy with HR 0.66.', exampleZh: 'HR 为 0.66。' }
      ]
    },

    apartment: {
      id: 'apartment', name: '学生公寓', en: 'Student Apartment',
      subtitle: '晨起日常 · 单词复习 · 电话预约 · 急救箱',
      summary: '像 Murmur Falls 一样从温馨的日常生活空间出发，再走进医学小镇开启值班。',
      items: [
        { id: 'apt-bed', kind: 'prop', icon: '🛏️', label: '床铺与闹钟', en: 'bedside alarm', ipa: '/ˈbɛdsaɪd əˈlɑːrm/', plain: 'morning wake-up clock', zh: '床头闹钟与作息', root: 'alarm + routine', example: "Good morning! My hospital shift starts at eight o'clock today.", exampleZh: '早上好！我今天八点开始医院值班。' },
        { id: 'apt-desk', kind: 'prop', icon: '💻', label: '书桌与复习', en: 'study desk', ipa: '/ˈstʌdi dɛsk/', plain: 'desk for reviewing notes', zh: '医学复习书桌', root: 'flashcard + review', example: 'I review ten medical flashcards at my desk every morning.', exampleZh: '我每天早上在书桌前复习十张医学单词卡。' },
        { id: 'apt-phone', kind: 'prop', icon: '📞', label: '电话预约', en: 'appointment call', ipa: '/əˈpɔɪntmənt kɔːl/', plain: 'calling the clinic to book', zh: '电话预约挂号', root: 'follow-up', example: 'Hello, I would like to book a follow-up appointment for Friday morning.', exampleZh: '您好，我想预约周五早上的复诊。' },
        { id: 'apt-kit', kind: 'prop', icon: '🧰', label: '家用急救箱', en: 'first-aid kit', ipa: '/ˌfɜːrst ˈeɪd kɪt/', plain: 'home emergency box', zh: '家庭常备急救箱', root: 'antiseptic + bandage', example: 'Always keep clean bandages, antiseptic wipes, and a thermometer in your kit.', exampleZh: '急救箱里要常备无菌敷料、消毒湿巾和体温计。' }
      ]
    }
  },

  posters: {
    pain: { title: '0–10 数字疼痛评分量表 (NRS)', sub: '点击朗读', rows: [{ k: '0', label: 'No pain', zh: '无痛' }, { k: '1–3', label: 'Mild pain', zh: '轻度' }, { k: '4–6', label: 'Moderate pain', zh: '中度' }, { k: '7–10', label: 'Severe pain', zh: '重度剧痛', danger: true }], sample: 'On a scale of 0 to 10, how severe is your pain?' },
    labs: { title: '危急值回报标准 (Read-back)', sub: '务必复述姓名+指标+数值', rows: [{ k: 'hs-TnI', label: '> 14 ng/L', zh: '警惕心肌损伤', danger: true }, { k: 'K+', label: '< 2.8 or > 6.0 mmol/L', zh: '致死性心律失常风险', danger: true }, { k: 'Glucose', label: '< 2.8 mmol/L', zh: '重度低血糖', danger: true }], sample: 'Read back: Mr. Chen, Bay 3, troponin is 412 nanograms per liter.' },
    ismp: { title: 'ISMP 高危禁用缩写表', sub: '红色严禁使用', rows: [{ k: 'U / IU', label: 'Write: unit(s)', zh: '严禁！易误读为 0/IV', danger: true }, { k: 'QD / QOD', label: 'Write: daily / every other day', zh: '严禁！极易混淆', danger: true }, { k: 'MS', label: 'Write: morphine / magnesium sulfate', zh: '严禁！两种高危药', danger: true }], sample: 'Write units and daily in full.' },
    sbar: { title: 'SBAR 60 秒交接班框架', sub: '晨会/急呼通用', rows: [{ k: 'S', label: 'Situation', zh: '床号与此刻紧急状况' }, { k: 'B', label: 'Background', zh: '既往史、用药与过敏' }, { k: 'A', label: 'Assessment', zh: '生命体征与异常判断' }, { k: 'R', label: 'Recommendation', zh: '明确下一步请求' }], sample: 'S: Bed 3 chest pain. B: Penicillin allergy. A: ST elevation. R: Emergent consult.' },
    timeout: { title: 'WHO 术前安全核查 (Time Out)', sub: '切皮前全员口头确认', rows: [{ k: '1', label: 'Patient Identity', zh: '核对姓名与出生日期' }, { k: '2', label: 'Procedure & Site', zh: '确认手术方式与标记侧别' }, { k: '3', label: 'Allergies & Antibiotics', zh: '确认过敏与预防性抗菌药' }], sample: 'Let us perform the surgical time out before incision.' },
    peds: { title: '儿童发热红旗征', sub: '告知家长何时立即回诊', rows: [{ k: 'Fluid', label: 'Poor drinking / few wet diapers', zh: '脱水警示', danger: true }, { k: 'Breath', label: 'Fast or labored breathing', zh: '呼吸急促或费力', danger: true }, { k: 'Alert', label: 'Hard to wake / stiff neck', zh: '精神差或颈强直', danger: true }], sample: 'Please come back right away if your child has trouble breathing or refuses fluids.' },
    ob: { title: '孕晚期即刻就诊指征', sub: 'OB/GYN 宣教', rows: [{ k: 'ROM', label: 'Water broke (fluid leak)', zh: '破水', danger: true }, { k: 'Pain', label: 'Regular painful contractions', zh: '规律宫缩', danger: true }, { k: 'Bleed', label: 'Vaginal bleeding / less movement', zh: '出血或胎动减少', danger: true }], sample: 'How far apart are your contractions, and did your water break?' },
    spikes: { title: 'SPIKES 坏消息告知', sub: '共情沟通', rows: [{ k: 'S·P·I', label: 'Setting · Perception · Invitation', zh: '环境·理解·知情意愿' }, { k: 'K·E·S', label: 'Knowledge · Emotions · Strategy', zh: '通俗告知·共情·下一步' }], sample: 'Let us pause and talk through these results together.' },
    imrad: { title: 'IMRaD 与返修礼仪', sub: 'SCI 写作骨架', rows: [{ k: 'I·M', label: 'Background · Methods (Past)', zh: '研究缺口与过去时方法' }, { k: 'R·D', label: 'Results · Discussion', zh: '量化结果与坦诚局限' }], sample: 'We acknowledge the modest sample size.' }
  }
};
