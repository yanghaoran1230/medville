# MedVille 功能清单 (`FEATURE_INVENTORY.md`)

**状态图例**：`✅ 已实现并可用` · `⚠️ 已实现但有已知问题` · `🚧 占位/未接入 UI` · `❌ 尚未开发`

---

## 1. World（3D 医学世界）

| 功能 | 状态 | 位置 / 说明 |
|---|---|---|
| 3D Medical Campus Plaza（9 栋建筑） | ✅ | `scene3d.js` + `data.js` |
| 9 间剖面 3D 室内场景 | ✅ | `er` / `lab` / `pharmacy` / `ward` / `or` / `peds` / `obgyn` / `cafe` / `academic` |
| 昼夜三档光影切换（Day/Sunset/Night） | ✅ | `scene3d.js:setTimeOfDay` |
| 三视角切换（Orbit/Top/Follow） | ✅ | `scene3d.js:toggleCameraMode` |
| 点击地面移动 + WASD + 滚轮/双指缩放 | ✅ | `scene3d.js` |
| 点击物品/NPC 自动平滑聚焦镜头 | ✅ | `scene3d.js:focusItem` |
| 3D 悬浮标签三档控制（On/Hover/Off） | ✅ | `styles.css` + `medverse-app.js` |
| 三种语言模式同步 3D 标签（Immersion 纯英） | ✅ | `scene3d.js:setLangMode` |
| 左右侧栏可折叠（释放 70–80%+ 3D 视口） | ✅ | `medverse-app.js` |
| 2D 无障碍列表备用模式 | ⚠️ | 已有 `#vhFallback`（z-index 已修），切换回 3D 后需继续观测移动端表现 |
| 走廊环境对话（`👂 Ambient`） | ✅ | `medville-world-data.js:ambientDialogues` |
| 今日医学公告（3 档阅读等级） | ✅ | `bulletinModal` |
| Mr. Chen 急诊 7 步主线（含前置校验） | ✅ | `mainStoryline`，ID 全部匹配 |
| 4 个独立支线任务 | ✅ | `sideMissions`，ID 全部匹配 |
| 4 项每日轻量活动 | ✅ | `dailyActivities` |
| 随身物品背包（5 件道具） | ✅ | `inventoryDefs` |
| 急诊标杆 6 节点微交互 + Produce & Feedback | ✅ | `erObjectActions` |
| 药师 Hannah NPC 档案关联 | ⚠️ | `npcProfiles` 使用了 `ph-pharm`，但 `data.js` 中为 `ph-pharmacist` |
| Blender `.glb` 自定义模型资产 | 🚧 | `tryLoadGlb()` 钩子已就绪，`assets/models/` 当前 0 个 GLB |

## 2. Learn / Academy（医学英语学院与解剖实验室）

| 功能 | 状态 | 位置 / 说明 |
|---|---|---|
| 12 个临床沟通课程单元 | ✅ | `medverse-data.js:courses` |
| 单元 6 大技能模块（词/听/说/读/写/测） | ✅ | `renderAcademyInsideLearn` |
| 测验通过后才解锁单元完成 | ✅ | `state.unitQuizPassed` |
| 写作草稿本地保存 | ✅ | `state.unitDrafts` |
| 3D 分层人体解剖（7 系统 / 7 器官） | ✅ | `anatomy3d.js`（概念程序化模型） |
| 心脏跳动 / 肺部呼吸动画 | ✅ | `anatomy3d.js` |
| 器官点击切换、亚结构说明与朗读 | ✅ | `renderOrganDetail` |
| 解剖 4 题测验（`anatomyQuiz`） | 🚧 | 数据存在于 `medverse-data.js`，但当前 UI 未挂载入口 |

## 3. Practice（临床实践中心）

| 功能 | 状态 | 位置 / 说明 |
|---|---|---|
| 3 例固定病例标准化患者（6 阶段） | ✅ | `simulations` |
| Guided Clinical Practice（选项 + 反馈） | ✅ | 无伪造六维 AI 评分 |
| Voice & Speech Practice（浏览器语音转文字） | ✅ | `SpeechRecognition` + 文本回退 |
| 实时 LLM 多轮自由对话患者 | ❌ | 需后端代理（第三/四/五阶段规划） |
| 专业发音/重音/语调评估 | ❌ | 未伪装，诚实标明边界 |

## 4. Library（医学知识中心）

| 功能 | 状态 | 位置 / 说明 |
|---|---|---|
| 医学词典完整字段卡片（24 词） | ✅ | IPA/定义/词根/搭配/例句/关联词/一词多义 |
| 词典多字段搜索（英/中/词根/英美拼写/同义词） | ✅ | `renderLibrary` |
| 英美医学用语对照表（10 组） | ✅ | `ukUsDiffs` |
| 词根词缀网络（10 组） | ✅ | `wordParts` |
| 临床表达手册 Phrasebook（6 类 19 条） | ✅ | `expressions`，支持全文点词 |
| 医学语法（6 点） | ✅ | `grammar` |
| 缩写表（12 条 + 高危禁用筛选） | ✅ | `abbreviations` |
| 病例库（10 例，联动场景与练习） | ✅ | `cases` |
| 阅读室（3 篇 + 理解测验） | ✅ | `readings` |
| 医学词汇点读与简单词形还原 | ✅ | `tokenizeSentence` + `lemmatize` |

## 5. Progress（学习成长中心）

| 功能 | 状态 | 位置 / 说明 |
|---|---|---|
| 真实闲置感知学习时长 + Session 总时长 | ✅ | 60 秒无操作自动暂停 |
| 四阶段掌握度计数 | ✅ | Encountered / Learned / Practiced / Retained |
| SM-2 间隔重复算法 | ⚠️ | 算法已接入，但复习队列未按 `nextDue` 过滤，且 `Again` 间隔字段不一致 |
| 成就系统（6 项） | 🚧 | 定义在 `medverse-data.js`，但 `first_sim` 引用废弃字段 `simReports` 且当前 `Progress` 页未渲染成就列表 |
| 导出 JSON 备份 | ✅ | `btnExport` |
| 导入 / 恢复 JSON 备份 | ❌ | 第二阶段待补齐 |
| `localStorage` 版本迁移机制 | ❌ | 第二阶段待补齐 |
