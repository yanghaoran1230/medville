# MedVille World 3.0 — 第一阶段项目审计报告 (`PROJECT_AUDIT.md`)

**审计时间**：2027-01-01  
**审计基线提交**：`3d23d29`（`main` 分支）  
**部署地址**：https://yanghaoran1230.github.io/medville/ （GitHub Pages，`branch: main`, `path: /`, `.nojekyll` 启用）  
**审计范围**：纯只读审计，**未修改任何核心代码文件**。

---

## 1. 仓库文件结构

| 路径 | 大小 | 当前状态 | 职责 |
|---|---:|---|---|
| `index.html` | 10,065 B | 核心·已加载 | SPA 外壳、5 栏导航、World 三栏舞台、公告与引导弹窗 |
| `styles.css` | 20,860 B | 核心·已加载 | MEDVERSE 设计系统与响应式样式 |
| `vendor/three.min.js` | 651,651 B | 核心·已加载 | 本地 Three.js 渲染库（`r158`） |
| `vendor/GLTFLoader.js` | 103,311 B | 核心·已加载 | 本地 glTF/GLB 加载器 |
| `audioManifest.js` | 9,590 B | 核心·已加载 | 137 条本地微软神经语音 MP3 映射表 |
| `data.js` | 44,056 B | 兼容·已加载 | 9 大 3D 房间物体坐标、物品对话、海报、旧版任务 |
| `scene3d.js` | 82,576 B | 核心·已加载 | Three.js 园区与 9 间剖面室内引擎 |
| `medverse-data.js` | 71,816 B | 核心·已加载 | 医学词典、词根、课程、解剖、病例、阅读、成就 |
| `medville-world-data.js` | 27,795 B | 核心·已加载 | UI i18n、短语词库、NPC 档案、主线/支线/每日、背包、公告 |
| `anatomy3d.js` | 14,444 B | 核心·已加载 | Three.js 分层人体解剖模型（7 系统 / 7 器官） |
| `medverse-app.js` | 77,916 B | 核心·已加载 | 路由、状态、SRS、词句点读、五大模块渲染 |
| `app.js` | 49,078 B | **遗留·未加载** | 旧版单页 MedVille 控制器（保留备份，未在 `index.html` 引入） |
| `assets/audio/*.mp3` | 2,463.6 KB | 资源·完整 | **137 个 MP3 文件，0 缺失** |
| `assets/models/` | 1,221 B | 占位·空 | 仅含 `README.md`，**0 个 `.glb`/`.gltf` 模型文件** |
| `DEPLOY_GITHUB_PAGES.md` | 1,935 B | 文档 | GitHub Pages 部署说明 |
| `.nojekyll` | 0 B | 部署 | 禁用 Jekyll 处理 |

---

## 2. 核心脚本加载顺序（`index.html`）

1. `vendor/three.min.js` → 暴露全局 `THREE`
2. `vendor/GLTFLoader.js` → 挂载 `THREE.GLTFLoader`
3. `audioManifest.js` → 声明 `MEDVILLE_AUDIO`（全局常量）
4. `data.js` → 声明 `MEDVILLE_DATA`（全局常量）
5. `scene3d.js` → 挂载 `window.MedVille3D`
6. `medverse-data.js` → 挂载 `window.MEDVERSE_DATA`
7. `medville-world-data.js` → 挂载 `window.MEDVILLE_WORLD`
8. `anatomy3d.js` → 挂载 `window.Anatomy3D`
9. `medverse-app.js` → 立即执行 IIFE，读取上述全局并绑定 `DOMContentLoaded`

> **依赖风险**：`scene3d.js` 在初始化与 `buildTown`/`buildRoom` 时直接依赖全局 `MEDVILLE_DATA`；`medverse-app.js` 同时依赖 `MEDVERSE_DATA`、`MEDVILLE_WORLD`、`MEDVILLE_DATA` 与 `MEDVILLE_AUDIO` 四份数据入口。

---

## 3. 五大模块与资产实盘统计

- **3D 园区与房间**：`campusLocations` 12 处（`town` + 9 个可进入 3D 室内 + 2 个跨模块入口 `anatomy`/`library`）；`MEDVILLE_DATA.rooms` 共 **9 间 / 46 个交互对象**：
  - `er`: 9、`lab`: 5、`pharmacy`: 6、`ward`: 6、`or`: 5、`peds`: 4、`obgyn`: 3、`cafe`: 4、`academic`: 4
- **医学内容**：
  - `vocabulary`: 24 词条（含完整 IPA/定义/词根/搭配/例句/关联词，部分含一词多义）
  - `wordParts`: 10 组词根/前后缀
  - `ukUsDiffs`: 10 组英美医学拼写/用语对照
  - `abbreviations`: 12 条（含高危禁用缩写提示）
  - `expressions`: 6 大功能类别 / 19 条表达
  - `grammar`: 6 个临床语法点
  - `courses`: **12 个课程单元**（完整保留）
  - `cases`: 10 个病例摘要
  - `readings`: 3 篇分级阅读（含理解测验）
  - `simulations`: 3 例固定病例标准化患者
- **World 2.x 扩展数据**：
  - `phraseLexicon`: 51 条短语/词汇
  - `npcProfiles`: 9 个 NPC 档案（⚠️ **`ph-pharm` ID 不匹配，见 `KNOWN_ISSUES.md`**）
  - `mainStoryline.steps`: 7 步（Mr. Chen 急诊主线，ID 全部校验通过）
  - `sideMissions`: 4 项支线（ID 全部校验通过）
  - `dailyActivities`: 4 项每日活动
  - `inventoryDefs`: 5 件可收集道具（ID 全部校验通过）
  - `erObjectActions`: 6 个急诊标杆节点（ID 全部校验通过）
  - `ambientDialogues`: 2 段走廊环境对话
- **解剖实验室**：
  - `anatomySystems`: **7 个系统**（`body`, `skeletal`, `cardiovascular`, `respiratory`, `nervous`, `digestive`, `urinary`）
  - `organs`: **7 个器官**（`heart`, `lungs`, `brain`, `liver`, `stomach`, `kidneys`, `ribcage`）
  - `anatomyQuiz`: **4 道测验题**（⚠️ **当前未接入 `Learn → 3D 解剖实验室` UI**）
- **音频与模型**：
  - 预录音频：**137/137 存在，0 缺失**（2.41 MB）
  - GLB/GLTF 模型：**0 个**（当前 100% 为程序化 Three.js 几何体）

---

## 4. `localStorage` 数据结构审计

当前存储键：`medville_world_v2`（**无 `schemaVersion` 字段，无从 `medverse_state_v1` 自动迁移逻辑**）。

关键字段：
- 语言与偏好：`onboarded`, `uiLang`, `langMode`, `accent`, `labelMode`, `role`
- 导航与界面：`activeRoute`, `learnSubTab`, `practiceSubTab`, `libraryTab`, `vhRoom`, `vhLeftTab`, `leftCollapsed`, `rightCollapsed`, `welcomeDismissed`, `bulletinLevel`
- 进度与记录：`vhFoundIds`, `completedStorySteps`, `completedSideMissions`, `inventory`, `xp`, `activeSeconds`, `sessionSeconds`, `savedVocab`, `learnedVocab`, `practicedVocab`, `retainedVocab`, `erActionsDone`, `unitQuizPassed`, `unitDrafts`, `srsData`, `completedUnits`, `organsVisited`, `practiceHistory`, `readingsDone`, `srsReviewedToday`, `roomsVisited`
- 练习状态：`simCaseId`, `simStageIdx`, `simTranscript`, `simChecklist`, `simDone`

---

## 5. 音频与语音识别审计

- **播放优先级**：`audioManifest.js` 中命中且非 `UK` 口音 → 播放本地 MP3（`audio.playbackRate = rate`）；否则回退至浏览器 `window.speechSynthesis`。
- **隐患**：无显式音频加载中/失败 UI 状态提示（仅 fallback 或 toast）；英式口音 `UK` 完全依赖用户本地浏览器是否有 `en-GB` 系统语音包。
- **语音识别**：`Practice → Voice & Speech Practice` 使用 `window.SpeechRecognition || window.webkitSpeechRecognition`，**仅做语音转文字 + 关键词概念核对**，未伪装成发音评分；但在不支持该 API 的浏览器（如部分 Firefox / 移动浏览器）下仅弹 toast 降级为文字输入。

---

## 6. 结论与建议的第二阶段实施顺序

现有架构**健康、无需推倒重建**，且核心 3D、137 个神经语音 MP3 与 12 个课程单元均完好。建议进入第二阶段（基础修复）时，严格按以下低风险顺序逐项推进：

1. **修复 `ph-pharm` → `ph-pharmacist` ID 不匹配**（`medville-world-data.js`）
2. **修复 `achievements` 引用已废弃字段 `s.simReports`**（改为 `s.practiceHistory` 并接入 `Progress` 页展示）
3. **修复 `SRS` 复习队列仅轮转 `Due` 到期卡片**（并支持无到期卡片的空状态与提前复习切换）
4. **修复 `SRS` 中 `Again` 按钮间隔字段一致性**（`intervalDays` 不应设为 `1` 同时 `nextDue` 设为 `10m`）
5. **增加 `localStorage` `schemaVersion` + 平滑迁移 + JSON 导入/恢复功能**（保护用户已有记录）
6. **在 `Learn → 3D Anatomy Lab` 重新接入现有 `anatomyQuiz`（4 题）**，并修正“系统数量”说明（当前为 7 个概念分层系统，非 12 个）
7. **增强音频错误/播放状态提示与移动端 3D 舞台触控细节**
