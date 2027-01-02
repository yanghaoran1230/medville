// MedVille Beginner Support: Basic Everyday & Clinical-Dialogue Lexicon (330+ high-frequency words)
// Eliminates the "unlisted word" frustration for A2-B1 medical English beginners!
(function (global) {
  const BASIC_WORDS = {
    // Pronouns & determiners & auxiliaries
    i: '我', me: '我（宾格）', my: '我的', mine: '我的', myself: '我自己',
    you: '你/您', your: '你的/您的', yourself: '你自己', we: '我们', us: '我们（宾格）', our: '我们的',
    he: '他', him: '他（宾格）', his: '他的', she: '她', her: '她的/她', it: '它', its: '它的',
    they: '他们', them: '他们（宾格）', their: '他们的', this: '这/这个', that: '那/那个', these: '这些', those: '那些',
    a: '一个', an: '一个', the: '这/那（特指）', some: '一些', any: '任何', all: '全部', every: '每一个', each: '每个',
    no: '没有/不', not: '不', none: '没有', both: '两者都', other: '其他', another: '另一个', such: '这样的',
    am: '是', is: '是', are: '是', was: '是（过去）', were: '是（过去）', be: '是/成为', been: '已经/曾是', being: '正在/存在',
    do: '做（助动词）', does: '做（三单）', did: '做（过去）', have: '有/经历', has: '有（三单）', had: '有（过去）',
    will: '将会', would: '会/想要', can: '能够', could: '可以/能否（礼貌）', may: '可能/可以', might: '也许',
    should: '应该', must: '必须', need: '需要', want: '想要',
    // Prepositions & conjunctions & adverbs
    in: '在……里', on: '在……上', at: '在（时间/地点）', to: '到/向', for: '为了/持续', of: '……的', with: '伴随/用',
    without: '没有', from: '来自/从', by: '通过/由', about: '关于/大约', over: '超过/在上方', under: '在……下',
    into: '进入', out: '向外', up: '向上', down: '向下', off: '离开/关闭', back: '背部/返回', away: '远离',
    through: '穿过/通过', during: '在……期间', before: '在……之前', after: '在……之后', since: '自从', until: '直到',
    while: '当……时', when: '什么时候/当', where: '哪里', why: '为什么', what: '什么', which: '哪一个', who: '谁', how: '如何/怎样',
    and: '和', or: '或', but: '但是', so: '所以/如此', because: '因为', if: '如果/是否', whether: '是否', than: '比',
    very: '非常', really: '真的', too: '也/太', also: '也', just: '刚才/只是', only: '仅仅', even: '甚至',
    already: '已经', yet: '还/尚未', still: '仍然', now: '现在', then: '然后', today: '今天', tomorrow: '明天', yesterday: '昨天',
    tonight: '今晚', morning: '早上', afternoon: '下午', evening: '傍晚', night: '夜晚', week: '周/星期', day: '天',
    hour: '小时', minute: '分钟', second: '秒', time: '时间', year: '年', month: '月', always: '总是', usually: '通常',
    often: '经常', sometimes: '有时', never: '从不', soon: '很快', immediately: '立即', quickly: '快速地', slowly: '慢慢地',
    carefully: '小心地', clearly: '清楚地', well: '好/健康', better: '更好', best: '最好', worse: '更糟', worst: '最糟',
    more: '更多', most: '最多', less: '更少', few: '很少', little: '一点/小的', many: '许多', much: '许多（不可数）',
    here: '这里', there: '那里', right: '右边/正确的', left: '左边', yes: '是', please: '请', thank: '感谢', sorry: '抱歉',
    hello: '你好', hi: '嗨', good: '好的', okay: '好的', ok: '好的', excuse: '打扰一下',
    // High-frequency verbs in clinical dialogues
    feel: '感觉', feel_like: '感觉像', pain: '疼痛', hurt: '疼/受伤', ache: '酸痛', burn: '灼痛', spread: '扩散/放射',
    start: '开始', begin: '开始', stop: '停止', continue: '继续', last: '持续', happen: '发生', come: '来', go: '去',
    walk: '走路', sit: '坐', stand: '站', lie: '躺', sleep: '睡觉', wake: '醒来', eat: '吃', drink: '喝',
    breathe: '呼吸', breath: '呼吸/气息', cough: '咳嗽', sweat: '出汗', bleed: '出血', swell: '肿胀', shake: '发抖',
    take: '服用/测量/带', give: '给予', bring: '带来', check: '检查', test: '测试/化验', look: '看', see: '看见',
    watch: '观察', listen: '听', hear: '听到', tell: '告诉', ask: '询问', answer: '回答', explain: '解释', understand: '理解',
    know: '知道', think: '认为/想', remember: '记住', forget: '忘记', confirm: '确认', confirmation: '确认', result: '结果', verify: '核实', repeat: '重复',
    read: '读/阅读', write: '写', show: '显示/展示', point: '指/指向', hold: '握住/保持', press: '按压', open: '打开',
    close: '关闭', turn: '转/变成', keep: '保持', help: '帮助', save: '保存/挽救', protect: '保护', prevent: '预防',
    treat: '治疗', diagnose: '诊断', prescribe: '开处方', order: '开医嘱', review: '复查/复习', report: '报告',
    call: '呼叫/打电话', wait: '等待', stay: '停留', return: '返回', leave: '离开', rest: '休息', relax: '放松',
    worry: '担心', calm: '冷静/安抚', mean: '意味着', use: '使用', try: '尝试', make: '使/做', get: '得到/变得',
    put: '放', move: '移动', change: '改变', increase: '增加', decrease: '减少', drop: '下降', rise: '上升',
    measure: '测量', calculate: '计算', weigh: '称重', wear: '佩戴/穿', wash: '洗', clean: '清洁', prepare: '准备',
    // Adjectives & clinical descriptors
    severe: '严重的/剧烈的', mild: '轻度的', moderate: '中度的', acute: '急性的', chronic: '慢性的',
    sudden: '突然的', gradual: '逐渐的', constant: '持续的', intermittent: '间歇性的', regular: '规律的',
    heavy: '沉重的/压榨的', sharp: '尖锐的/刺痛的', dull: '钝的/闷痛的', tight: '紧绷的', burning: '烧灼的',
    normal: '正常的', abnormal: '异常的', high: '高的', low: '低的', fast: '快的', slow: '慢的',
    elevated: '升高的', reduced: '降低的', stable: '稳定的', critical: '危急的', urgent: '紧急的', emergent: '急诊的',
    safe: '安全的', unsafe: '不安全的', dangerous: '危险的', sterile: '无菌的', dirty: '脏的',
    warm: '温暖的', cold: '冷的', hot: '热的', dry: '干的', wet: '湿的', pale: '苍白的', red: '红色的',
    weak: '虚弱的', strong: '强的', tired: '疲倦的', dizzy: '头晕的', nauseous: '恶心的', anxious: '焦虑的',
    worried: '担心的', comfortable: '舒适的', painful: '疼痛的', swollen: '肿胀的', itchy: '发痒的',
    heavy_pressure: '沉重压迫感', short: '短的/缺', full: '完整的/满的', empty: '空的', clear: '清楚的',
    important: '重要的', quick: '快速的', simple: '简单的', common: '常见的', exact: '准确的', correct: '正确的',
    wrong: '错误的', ready: '准备好的', possible: '可能的', pregnant: '怀孕的', modest: '有限的/适度的',
    // Body parts & common symptoms
    head: '头', eye: '眼睛', ear: '耳朵', nose: '鼻子', mouth: '嘴', throat: '喉咙', neck: '脖子',
    chest: '胸部', arm: '手臂', hand: '手', finger: '手指', shoulder: '肩膀', stomach: '胃/肚子',
    belly: '肚子（口语）', abdomen: '腹部（医学）', waist: '腰', hip: '臀/髋', leg: '腿', knee: '膝盖',
    ankle: '脚踝', foot: '脚', skin: '皮肤', heart: '心脏', lung: '肺', blood: '血液', bone: '骨头',
    jaw: '下颌', fever: '发烧', chill: '寒战', rash: '皮疹', hive: '荨麻疹', allergy: '过敏',
    weight: '体重', age: '年龄', patient: '患者', doctor: '医生', nurse: '护士', child: '儿童',
    baby: '宝宝', mother: '母亲', parent: '家长', family: '家人', room: '房间', bed: '床',
    hospital: '医院', clinic: '诊所', medicine: '药物', pill: '药片', dose: '剂量', food: '食物',
    water: '水', pressure: '压力/血压', rate: '速率', level: '水平', sign: '体征/标志', test_result: '检查结果',
    note: '记录/病历', chart: '病历表', value: '数值', scale: '量表', reaction: '反应', symptom: '症状',
    // Numbers
    zero: '0（零）', one: '1（一）', two: '2（二）', three: '3（三）', four: '4（四）', five: '5（五）',
    six: '6（六）', seven: '7（七）', eight: '8（八）', nine: '9（九）', ten: '10（十）',
    twenty: '20', thirty: '30', forty: '40', fifty: '50', hundred: '百',
    first: '第一', second_ord: '第二', third: '第三',
    // High-frequency everyday, clinical, abbreviation & name words (from full-repo audit)
    dr: '医生（Dr. 缩写）', mr: '先生（Mr. 缩写）', mrs: '女士', ms: '女士', prof: '教授（Prof. 缩写）',
    chen: '陈（姓氏）', lin: '林（姓氏）', wu: '吴（姓氏）', leo: '里奥（人名）', sarah: '莎拉（人名）',
    park: '朴/帕克（姓氏）', robert: '罗伯特（人名）', liu: '刘（姓氏）', elena: '埃琳娜（人名）',
    adams: '亚当斯（姓氏）', david: '大卫（人名）', hannah: '汉娜（人名）', maya: '玛雅（人名）',
    medville: '默医镇', british: '英式的', english: '英语',
    let: '让/让我们', daily: '每日的', name: '姓名', next: '下一个', like: '像/喜欢', as: '作为/当',
    going: '将要/去', plan: '计划', draft: '草稿', pending: '待处理', choose: '选择', pick: '挑选',
    select: '选择', click: '点击', skip: '跳过', pause: '暂停', backup: '备份', item: '物品',
    list: '列表', kind: '类型/友善的', sure: '确定', bit: '一点', far: '远/到目前', own: '自己的',
    rather: '宁愿/相当', together: '一起', instead: '替代/而不是', ago: '……以前', long: '长的/很久',
    everything: '一切', step: '步骤', words: '单词', using: '使用', run: '运行/检查', says: '说',
    goes: '去/进行', great: '太棒了', gentle: '轻柔的', gently: '轻柔地', polite: '礼貌的',
    politely: '礼貌地', natural: '自然的', thoughtful: '体贴的', reassuring: '令人安心的',
    concise: '简明的', focused: '专注的', clearest: '最清晰的', safest: '最安全的',
    essential: '必要的', specific: '具体的', immediate: '立即的', accurate: '准确的',
    everyday: '日常的', comfortable: '舒适的', comfortably: '舒适地', home: '家', coffee: '咖啡',
    break: '休息', trouble: '困难/麻烦', notice: '注意', acknowledge: '致谢/确认',
    avoid: '避免', ignore: '忽略', reduce: '减少', reduces: '减少', clarify: '澄清',
    details: '细节', concerns: '顾虑', action: '行动', instructions: '说明/医嘱',
    identity: '身份', greeting: '问候', phrasing: '措辞', findings: '检查发现',
    schedule: '排班/时间表', table: '表格/手术台', machine: '机器', tablet: '药片',
    badge: '胸牌', wristband: '腕带', key: '关键', past: '过去的', stages: '阶段',
    adult: '成人', male: '男性', female: '女性', birth: '出生', muscle: '肌肉',
    beats: '心跳/次', liter: '升', nanograms: '纳克', units: '单位', tenfold: '十倍',
    misread: '误读', callback: '回电', situation: '情况（SBAR 中的 S）',
    // Clinical specialties, departments & terms
    er: '急诊科（ER）', hr: '心率/风险比（HR）', id: '身份标识（ID）', qd: '每日一次（高危缩写，勿用）',
    iu: '国际单位（高危缩写，勿用）', ng: '纳克（ng）', spo: '血氧饱和度（SpO₂）',
    ismp: '安全用药实践研究所', opqrst: '疼痛问诊六步法', imrad: '医学论文四段式',
    lab: '检验/影像科', bay: '抢救床位/隔间', emergency: '急诊/紧急', surgery: '手术',
    operating: '手术的', perioperative: '围手术期的', procedure: '操作/手术', timeout: '术前核查暂停',
    checklist: '核查表', suite: '科室/套间', pharmacy: '药房', cardiology: '心内科',
    pediatric: '儿科的', clinician: '临床医护人员', clinicians: '临床医护人员',
    academic: '学术的', workplace: '职场', educational: '教学用的',
    allergic: '过敏的', radiation: '放射痛/辐射', bilateral: '双侧的', pitting: '凹陷性的',
    capnography: '呼气末二氧化碳监测', confounding: '混杂因素', multicenter: '多中心的',
    prior: '之前的', 'follow-up': '随访', 'red-flag': '红旗征/警示征象', 'closed-loop': '闭环沟通',
    'high-sensitivity': '高敏的', 'high-alert': '高危警示的', 'teach-back': '回授法确认',
    'weight-based': '按体重计算的', 'plain-language': '通俗易懂语言', abbreviations: '缩写',
    'en-us': '美式英语'
  };

  const ROOT_HINTS = [
    ['hyper', '前缀 hyper- 表示「过高 / 过度」'],
    ['hypo', '前缀 hypo- 表示「过低 / 不足」'],
    ['brady', '前缀 brady- 表示「缓慢」'],
    ['tachy', '前缀 tachy- 表示「快速」'],
    ['dys', '前缀 dys- 表示「困难 / 异常」'],
    ['cardio', '词根 cardio- 与「心脏」有关'],
    ['cardi', '词根 cardi- 与「心脏」有关'],
    ['nephr', '词根 nephr- 与「肾脏」有关'],
    ['hepat', '词根 hepat- 与「肝脏」有关'],
    ['pneum', '词根 pneum- 与「肺 / 呼吸」有关'],
    ['neuro', '词根 neuro- 与「神经」有关'],
    ['itis', '后缀 -itis 表示「炎症」'],
    ['ectomy', '后缀 -ectomy 表示「切除术」'],
    ['ology', '后缀 -logy 表示「学科」'],
    ['logy', '后缀 -logy 表示「学科」'],
    ['pathy', '后缀 -pathy 表示「病变」'],
    ['algia', '后缀 -algia 表示「疼痛」'],
    ['pnea', '后缀 -pnea 表示「呼吸」'],
    ['emia', '后缀 -emia 表示「血液状态」'],
    ['osis', '后缀 -osis 表示「异常状态/增多」']
  ];

  function lemmatize(raw) {
    const cleanRaw = String(raw || '').toLowerCase().replace(/[’]/g, "'");
    const CONTRACTIONS = {
      "i'm": 'i', "i've": 'have', "i'll": 'will', "i'd": 'would',
      "don't": 'do', "doesn't": 'does', "didn't": 'did', "can't": 'can',
      "won't": 'will', "it's": 'it', "that's": 'that', "there's": 'there',
      "we're": 'we', "you're": 'you', "they're": 'they', "isn't": 'is',
      "aren't": 'are', "wasn't": 'was', "weren't": 'were', "haven't": 'have',
      "hasn't": 'has', "hadn't": 'had', "let's": 'let'
    };
    const w = cleanRaw.replace(/[^a-z-]/g, '');
    if (!w) return [];
    const cands = [w];
    if (CONTRACTIONS[cleanRaw]) cands.unshift(CONTRACTIONS[cleanRaw]);
    if (w.endsWith('ies') && w.length > 4) cands.push(w.slice(0, -3) + 'y');
    if (w.endsWith('ied') && w.length > 4) cands.push(w.slice(0, -3) + 'y');
    if (w.endsWith('ing') && w.length > 5) {
      cands.push(w.slice(0, -3));
      cands.push(w.slice(0, -3) + 'e');
    }
    if (w.endsWith('ed') && w.length > 4) {
      cands.push(w.slice(0, -2));
      cands.push(w.slice(0, -1));
    }
    if (w.endsWith('es') && w.length > 4) cands.push(w.slice(0, -2));
    if (w.endsWith('s') && w.length > 3) cands.push(w.slice(0, -1));
    if (w.endsWith('ly') && w.length > 4) cands.push(w.slice(0, -2));
    return Array.from(new Set(cands));
  }

  function lookup(raw) {
    const cands = lemmatize(raw);
    for (let i = 0; i < cands.length; i++) {
      const k = cands[i];
      if (BASIC_WORDS[k]) return { word: raw, base: k, zh: BASIC_WORDS[k], source: 'basic' };
    }
    return null;
  }

  function guessRoot(raw) {
    const w = String(raw || '').toLowerCase();
    for (let i = 0; i < ROOT_HINTS.length; i++) {
      const [affix, hint] = ROOT_HINTS[i];
      if (w.includes(affix) && w.length >= affix.length + 2) return hint;
    }
    return null;
  }

  global.MEDVILLE_BASIC_LEXICON = {
    lookup,
    guessRoot,
    lemmatize,
    count: () => Object.keys(BASIC_WORDS).length
  };
})(window);
