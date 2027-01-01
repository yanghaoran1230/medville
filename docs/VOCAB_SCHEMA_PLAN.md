# MedVille World 3.0 — Phase 3 Task 1：统一医学词汇数据库设计与实施方案 (`VOCAB_SCHEMA_PLAN.md`)

**阶段性质**：只读分析与架构设计（**未修改任何核心代码，未批量导入新词汇**）。

---

## 一、当前词汇数据架构分析

项目目前并存 **3 套独立词汇数据**：

| 数据源 | 文件 | 条目数 | 当前用途 | 关键现状 |
|---|---|---:|---|---|
| `MEDVERSE_DATA.vocabulary` | `medverse-data.js` | **24** | `Library` 词典、`Progress` 闪卡释义、`Word Popup` | **无 `id` 字段**；17 个分散的 `specialty` 字符串；仅 `word` 作为主键 |
| `MEDVILLE_WORLD.phraseLexicon` | `medville-world-data.js` | **51** | `tokenizeSentence()` 与点击查词弹窗 | 与 `vocabulary` 重叠 2 条（`troponin`, `tachypnea`）；字段精简（无音标/例句/来源） |
| `MEDVILLE_DATA.lexicon` | `data.js` | **38** | 旧版 MedVille 1.0 兼容词表 | 与 `vocabulary` 重叠 2 条（`troponin`, `consolidation`）；新版主流程基本未直接读取 |

### 状态关联现状（`medverse-app.js`）
- `state.savedVocab`：存储展示词字符串（如 `["Dyspnea", "Stethoscope"]`），而非稳定 ID。
- `state.srsData`：以展示词字符串为键（`{ "Dyspnea": { intervalDays, ease, reps, nextDue, lastReviewed } }`）。
- `state.learnedVocab` / `state.practicedVocab` / `state.retainedVocab`：同样以字符串记录。
- `state.learningEvents`：`vocabulary_saved` / `vocabulary_reviewed` 的 `contentId` 为字符串。

### 潜在兼容性风险
1. **拼写/大小写变更会断开旧记录**：若将 `Dyspnea` 直接改成 `dyspnea` 或新 ID，老用户 `savedVocab` 与 `srsData` 会失去关联。
2. **多源重复维护**：`troponin` 同时存在于 3 个文件中，修改释义容易产生不一致。
3. **分类过于碎片化**：24 个词条使用了 17 个 `specialty` 标签，不利于后续按 9 大分类统计与扩充至 500 词。
4. **缺少来源与审核字段**：当前词条缺少 `source`、`reviewedAt`、`reviewStatus`，不利于医学准确性治理。

---

## 二、统一医学词汇 Schema（v1.0）

建议为每条词条采用以下稳定、可扩展的 JSON/JS 对象结构（兼容现有 24 词并支持后续扩充至 500+）：

```js
{
  id: "dyspnea",                        // 稳定唯一小写 slug（绝不随意更改）
  word: "Dyspnea",                      // 标准展示词（US 优先，UK 见 uk/ipa.uk）
  aliases: ["dyspnoea", "breathlessness", "shortness of breath"],
  pos: "noun",
  pronunciation: {
    ipa: { us: "/dɪspˈniːə/", uk: "/dɪspˈniːə/" },
    ukSpelling: "dyspnoea",
    usSpelling: "dyspnea"
  },
  chinese: ["呼吸困难", "气短"],          // 支持多中文释义数组
  definition: "A subjective sensation of breathing discomfort or difficulty.",
  categories: ["Respiratory Medicine", "Emergency Medicine"], // 支持多分类
  difficulty: "B2",                     // A2 | B1 | B2 | C1 | C2
  register: "clinical",                 // clinical | conversational | academic
  wordParts: [
    { part: "dys-", meaning: "difficult / abnormal" },
    { part: "-pnea", meaning: "breathing" }
  ],
  collocations: ["acute dyspnea", "progressive dyspnea", "dyspnea on exertion"],
  examples: [
    { sentence: "The patient presents with acute-onset dyspnea.", translation: "患者因急性起病的呼吸困难就诊。" }
  ],
  relatedWords: ["tachypnea", "orthopnea", "hypoxia"],
  synonyms: ["shortness of breath", "breathlessness"],
  polysemy: null,                       // 如 discharge 保留多语境数组
  links: {
    scenes: ["er"],                     // 关联 3D 科室 ID
    courses: ["u2", "u3"],              // 关联 Academy 单元 ID
    cases: ["c3", "c4"],                // 关联病例 ID
    organs: ["lungs"]                   // 关联解剖器官 ID
  },
  audio: { us: null, uk: null },        // 预留独立音频索引（为空时回退 audioManifest.js）
  source: [],                           // 权威参考来源列表（禁止虚构）
  reviewStatus: "draft",                // draft | language_reviewed | medical_reviewed | approved
  reviewedAt: null
}
```

---

## 三、文件修改清单（最小改动方案）

1. **新增 `data/vocabulary-db.js`（或根目录 `vocabulary-db.js`，保持扁平与 GitHub Pages 零构建一致）**
   - 存放标准化后的 24 条核心词汇（完整保留原字段值）+ 归一化辅助函数 `window.MEDVILLE_VOCAB_DB`（`byId`, `findByTerm(raw)`, `normalizeLegacy(v)`）。
2. **更新 `index.html`**（仅新增 1 行 `<script src="vocabulary-db.js"></script>`，置于 `medverse-data.js` 之后、`medverse-app.js` 之前）。
3. **最小化适配 `medverse-app.js`**
   - 新增只读查词适配器 `resolveVocabEntry(wordOrId)`：优先查 `MEDVILLE_VOCAB_DB`，未命中再回退 `phraseLexicon` 与 `MEDVERSE_DATA.vocabulary`。
   - **保留现有 `state.savedVocab` / `srsData` 字符串键兼容**，不强制改写老用户 `localStorage`！
4. **暂不删除 `data.js` 与 `medville-world-data.js` 中的旧表**，避免破坏 `scene3d.js` 或现有点击查词。

---

## 四、兼容性方案（零数据丢失）

- **用户数据层**：继续保留 `localStorage` 中 `savedVocab`、`srsData`、`learnedVocab`、`practicedVocab`、`retainedVocab` 与 `learningEvents` 的原有键值。
- **查询兼容层**：`findByTerm(key)` 同时匹配 `id`、`word.toLowerCase()`、`aliases` 与 `ukSpelling/usSpelling`，因此旧收藏 `"Dyspnea"` 与新 ID `"dyspnea"` 无缝互通。
- **JSON 导入/导出**：导出/导入字段不变，`validateStateShape` 无需破坏性变更。
- **回滚方式**：如出现问题，只需移除 `index.html` 中新增的 `<script>` 行即可无损退回基线。

---

## 五、测试与验收方案

1. **自动化 Node 校验**：
   - 确认 24 个现有词汇 100% 保留、**0 重复 `id`**、0 空必填字段。
   - 验证 `findByTerm('Dyspnea')`、`findByTerm('dyspnea')`、`findByTerm('dyspnoea')` 全部命中同一词条。
2. **语法与控制台检查**：`node --check` 全部通过；浏览器实测 **0 新增控制台错误**。
3. **功能回归**：World 词句点读、Library 词典搜索/英美对照、Progress SM-2 闪卡、JSON 导入导出均正常。

---

## 六、风险与说明

- **风险 1（内容准确性）**：现有 24 词的 `source` 与 `reviewedAt` 暂为空/未审核（`reviewStatus: "draft"`），不会虚构权威来源。
- **风险 2（文件体积）**：当前仅迁移 24 词，文件极小；后续扩充至 500 词时可按专科拆分为子文件或按需加载。
- **风险 3（命名不一致）**：短期内 `phraseLexicon` 与 `vocabulary-db.js` 并存 2 个重叠词（`troponin`, `tachypnea`），将在适配器中以 `vocabulary-db.js` 为权威优先。
