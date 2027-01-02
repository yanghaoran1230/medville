# MedVille 功能清单 (`FEATURE_INVENTORY.md`)

**更新日期**：2027-01-02（基线 `00370a4` + Phase 0，数据同步自 [PROJECT_INVENTORY.json](PROJECT_INVENTORY.json)）  
**状态图例**：`✅ 已实现并可用` · `⚠️ 部分完成/已知待优化` · `❌ 尚未开发（后续阶段）`

---

## 1. World（3D 医学世界）

| 功能 | 状态 | 说明 |
|---|---|---|
| Medical Campus Plaza + 11 间室内场景 | ✅ | 10 个科室 + `apartment` 学生公寓，共 55 个可交互物体 |
| 35 个 Blender `.glb` 资产（3.23 MB） | ✅ | 100% 登记于 `model-manifest.js`，`scene3d.js` 统一通过 `loadModelById()` 加载 |
| 玩家与 NPC 骨骼动画 | ✅ | `doctor_avatar.glb` / `nurse_avatar.glb`（`Idle` / `Walk` / `Talk` / `Wave`） |
| 昼夜三档光影 + 4 套氛围主题 + 3 档画质 | ✅ | `clinic` / `night` / `library` / `autumn`，`Auto` / `Detailed` / `Light` |
| 轻量 3D 医护工装换色 | ✅ | 刷手服配色、白大褂开关、肤色、发色（`updateAvatar`） |
| 探索 / 寻物（含 `By ear` 纯听音） / 任务 3 模式 | ✅ | `By ear` 自动隐藏 3D 标签，支持 `5 词快速练 / 全部` 与镜头提示 |
| 5 大互动工坊 | ✅ | `Vitals Reader`（联动 3D 心电监护仪）、`OPQRST`、`Safe Dosing`、`Clinical Time & Shift`、`Word Roots Lab` |
| 碰撞导航（`world-nav.js`） | ✅ | 已实现 **12/12** 全区域覆盖（广场 + 10 科室 + 公寓） |
| 传送门（`world-zones.js`） | ✅ | 共 **10** 个传送门（含 `town ↔ apartment`、`er → ward` 等） |
| 2D 无障碍列表（`#vhFallback`） | ✅ | 已绑定当前房间、隐藏底栏，并补齐急诊/儿科 `Snellen 视力表` |
| 持续无缝单场景 `ZoneManager` | ✅ | `scene3d.js` 已实现持久 `zoneCache`（切换房间保留 `THREE.Group`/标签/状态，`O(1)` 复用，暴露 `getZoneCacheReport()`） |
| 3D NPC 动作状态机 | ✅ | 原生 GLB 动作 `Idle/Walk/Talk/Wave` + 姿态层扩展 `Listen/Point/Sit/Examine`（暴露 `setNpcState()` / `getNpcStateReport()`） |
| Phase 6 循证审核队列 | ✅ | `generate-review-queue.js` 生成 `docs/PHASE_6_REVIEW_QUEUE.md`（Top 50 优先词；全库诚实保持 `draft`） |

## 2. Learn / Academy（课程与解剖实验室）

| 功能 | 状态 | 说明 |
|---|---|---|
| 18 个医学英语课程单元 | ✅ | `u1–u18`（含 `u13–u18` 基于真实临床沟通框架） |
| 单元 6 技能模块 + 测验解锁 + 写作草稿 | ✅ | `state.unitQuizPassed`、`state.unitDrafts` |
| 3D 分层人体解剖（7 系统 / 7 器官 / 4 测验） | ✅ | `anatomy3d.js`，动画与测验已接入 |

## 3. Practice（临床实践中心）

| 功能 | 状态 | 说明 |
|---|---|---|
| 3 例固定病例标准化患者（6 阶段） | ✅ | `simulations` |
| 8 个临床沟通场景（含 Role Play） | ✅ | `clinical-communication-data.js` |
| 10 个临床 Encounter（41 阶段） | ✅ | 全量通过 `content-validator.js` 校验 |
| 浏览器语音转文字（`SpeechRecognition`） | ✅ | 附文本输入回退，诚实标明非发音打分 |
| 后端代理 LLM 多轮自由对话患者 | ❌ | Phase 7 规划 |

## 4. Library（医学知识中心与查词）

| 功能 | 状态 | 说明 |
|---|---|---|
| 1,074 个医学词汇 + 420 个日常高频基础词 | ✅ | 0 缺失本地神经 MP3（全库目前 `reviewStatus: draft`） |
| 1,313 条本地微软神经 MP3（15.10 MB） | ✅ | 0 缺失 / 0 重复共享，支持 `US` 本地音频 + `UK` 浏览器回退 |
| 独立悬浮查词窗（`#zhGlossDock`） | ✅ | `MyMemory` 双向翻译 + 在线词典入口，与普通点词弹窗解耦 |
| 15 篇阅读（12 分级 + 3 经典） | ✅ | 含理解测验与词汇联动 |
| 6 条临床轮转路径 | ✅ | `clinical-rotations-data.js` |
| 词根/缩写/英美对照/语法/病例库 | ✅ | 全量可用 |

## 5. Progress（学习成长中心）

| 功能 | 状态 | 说明 |
|---|---|---|
| 真实闲置感知活跃时长 + 标签页级 Session | ✅ | `liveSessionSeconds` |
| SM-2 间隔重复算法 | ✅ | 已按 `nextDue` 筛选到期队列 |
| 医护 8 级晋升阶梯 | ✅ | `Pre-Med → Chief Mentor` |
| 一次性 XP 账本防刷（`xpRewardLedger`） | ✅ | `awardOnce()` + `completedRolePlays` / `completedEncounters` |
| `localStorage` 版本迁移 + JSON 导入/导出 | ✅ | `CURRENT_SCHEMA_VERSION = 3` |
