# MedVille World 6.0 — 项目基线审计报告 (`PROJECT_AUDIT.md`)

**更新日期**：2027-01-02  
**基线提交**：`00370a4`（`main` 分支）+ Phase 0 自动清点  
**部署地址**：https://yanghaoran1230.github.io/medville/ （GitHub Pages，`branch: main`, `path: /`, `.nojekyll` 启用）  
**唯一数据源**：[PROJECT_INVENTORY.json](PROJECT_INVENTORY.json)（由 `node generate-inventory.js` 自动从磁盘与代码生成）

> **说明**：结构校验通过（`Errors: 0`）**不等于**正式临床医学审校通过；全库 `1,074` 个医学词条当前均诚实标记为 `draft`。

---

## 1. 实盘资产与内容总览（自动生成）

| 维度 | 数量 | 说明 |
|---|---:|---|
| 3D GLB 模型 | **35** | `assets/models/*.glb`，与 `model-manifest.js` 一一对应，总计 **3.23 MB** |
| 本地神经语音 MP3 | **1,313** | `assets/audio/*.mp3`，与 `audioManifest.js` 一一对应，总计 **15.10 MB**，0 缺失 / 0 重复共享 |
| 医学专业词汇 | **1,074** | `vocabulary-data.js` + `vocabulary-batch-01..11.js`（0 缺 MP3；`draft: 1074`） |
| 日常高频基础词 | **420** | `basic-lexicon.js`（合计 **1,494** 可查词条） |
| 室内场景（Rooms） | **11** | 10 个科室 + `apartment` 学生公寓，共 **55** 个交互物品 |
| NPC 档案 | **10** | 全部与 `data.js` 场景物品 ID 匹配 |
| 临床 Encounter | **10** | 共 **41** 个阶段，通过 `content-validator.js` 结构校验 |
| 课程单元 | **18** | `u1–u18`（含 `u13–u18` 基于 Calgary-Cambridge/OET、WHO、I-PASS、SBAR 的框架单元） |
| 阅读材料 | **15** | 12 篇分级阅读 + 3 篇经典阅读 |
| 临床沟通场景 | **8** | 含完整 Role Play 练习与反馈 |
| 临床轮转路径 | **6** | 串联课程、场景、词汇与 NPC |
| 固定病例模拟 | **3** | `simulations` |
| 碰撞覆盖（`world-nav.js`） | **4 / 12** | 已覆盖：`town`, `er`, `ward`, `apartment`；待补齐：`lab`, `pharmacy`, `or`, `anesthesia`, `peds`, `obgyn`, `cafe`, `academic` |
| 传送门（`world-zones.js`） | **9** | 已含 `town → er/pharmacy/cafe/ward`、`er → ward/town`、`ward → town`、`apartment → town`（待补 `town → apartment`） |
| 解剖实验室 | **7 系统 / 7 器官 / 4 测验** | 概念程序化 Three.js 分层人体模型 |

---

## 2. 核心架构文件

- **页面与样式**：`index.html`、`styles.css`
- **3D 引擎与导航**：`vendor/three.min.js`、`vendor/GLTFLoader.js`、`assets/models/model-manifest.js`、`world-nav.js`、`world-zones.js`、`scene3d.js`、`anatomy3d.js`
- **数据层**：`audioManifest.js`、`data.js`、`medverse-data.js`、`medical-taxonomy.js`、`vocabulary-data.js`、`vocabulary-batch-01..11.js`、`basic-lexicon.js`、`medical-roots-data.js`、`medical-reading-data.js`、`clinical-communication-data.js`、`clinical-rotations-data.js`、`medville-world-data.js`、`medville-world-content.js`
- **应用控制器**：`medverse-app.js`
- **校验与清点脚本**：`content-validator.js`、`generate-inventory.js`
- **历史归档（未在 `index.html` 加载）**：`app.js`

---

## 3. 持久化与学习事件

- `localStorage` 版本：`CURRENT_SCHEMA_VERSION = 3`（主存储键 `medville_world_v2`，含备份键 `medville_world_v2_backup` 及旧版 `medverse_state_v1` 兼容迁移）。
- 独立持久化字段：`completedRolePlays`、`completedCommunication`、`completedEncounters`、`xpRewardLedger`，通过 `awardOnce()` 防止重复发放首次完成 XP。

---

## 4. 当前阶段（Phase 0 → Phase 7）演进重点

1. **Phase 0（已完成）**：建立 `generate-inventory.js` 自动清点，统一首页音频计数（`1,313` 动态读取），更新过期审计文档。
2. **Phase 1（下一步）**：补齐剩余 8 个科室的 `world-nav.js` 碰撞体与 `town → apartment` 传送门，收尾剩余 QA 细节，并推进持久场景 `ZoneManager`。
3. **Phase 3–5**：将 `medville-world-content.js` 的模糊子串匹配升级为显式 `objectId → vocabId` 精确映射，扩充 NPC 骨骼动作与状态机。
4. **Phase 6**：循证医学人工审核（未经真实审核前保持 `reviewStatus: 'draft'`）。
5. **Phase 7（暂缓）**：云同步、后端代理 LLM 标准化患者与多人实时在线。
