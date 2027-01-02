# MedVille 已知问题与待办清单 (`KNOWN_ISSUES.md`)

**更新日期**：2027-01-02（基线 `00370a4` + Phase 0）  
**状态说明**：原 Phase 1–2 的 `ph-pharm` ID 不匹配、`simReports` 废弃字段、SRS 到期队列、`localStorage` 迁移/导入、`anatomyQuiz` 未挂载、3D ECG 被遮挡、`Pulmonary Edema` 重复词条、`夜班护站` 暗色顶栏/胶囊对比度、首页 `1,312` 硬编码计数等均**已修复**。以下仅保留**当前真实仍存在**的问题。

---

## P1 — 下一阶段优先处理（Phase 1）

### 1. `world-nav.js` 仅覆盖 4 / 12 个区域
- **已覆盖**：`town`, `er`, `ward`, `apartment`
- **待补齐**：`lab`, `pharmacy`, `or`, `anesthesia`, `peds`, `obgyn`, `cafe`, `academic`
- **影响**：上述 8 个科室目前仅靠矩形边界限制移动，缺少家具/设备 AABB 碰撞体。

### 2. `world-zones.js` 缺少 `town → apartment` 入口传送门
- **现状**：已有 `apartment → town` 出口传送门，但广场侧尚无步行进入学生公寓的触发门（目前通过地图/列表切换进入）。

### 3. 剩余少量 UI 与 QA 收尾项
- **ER `2D 列表`**：急诊 `Snellen 视力表` 尚未列入无障碍列表。
- **病房标签语序**：住院病房部分标签仍为英文在前（如 `orthopnea · 三个枕头`），与急诊/公寓（中文在前）不统一。
- **`1280×800` 顶部导航**：在部分状态下需复核主导航 5 项是否在默认 `A` 字号下始终不折入 `☰`。
- **初学者中文 UI**：`3D 解剖实验室` 控件、引导式病例练习子标签、`词库` 7 个英文 Tab 及部分随身物品说明仍有待进一步汉化。

### 4. `medville-world-content.js` 仍含模糊子串匹配回退
- **位置**：`medville-world-content.js:findVocabIds()`
- **说明**：部分未显式映射的物体通过 `q.includes(w)` 回退查找词汇；Phase 5 应改为显式 `objectId → vocabId` 精确映射表。

---

## P2 — 中长期结构演进（Phase 1–7）

- **持续无缝单场景 `ZoneManager`**：将 `buildTown()` / `buildRoom()` 切换改为真正的持久 `THREE.Scene` 区域加载/卸载，打通 `广场 → 入口 → 大厅 → ER → 走廊 → 病房 → 检验 → 药房`。
- **正式医学内容审核（Phase 6）**：1,074 个医学词条当前全部诚实标记为 `reviewStatus: 'draft'`（`source: []`），需由医学/语言审核人员核验来源 URL 后逐步升级。
- **音频与模型**：目前 1,313 条本地 MP3 为美音神经语音；`UK` 口音仍回退至浏览器系统语音包。
- **历史遗留文件 `app.js`**：49 KB，未在 `index.html` 加载，暂保留作归档。
- **平台能力（Phase 7，暂缓）**：云同步、后端代理 LLM 标准化患者、多人实时在线。
