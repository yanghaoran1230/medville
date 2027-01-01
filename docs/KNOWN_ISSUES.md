# MedVille 已知问题清单 (`KNOWN_ISSUES.md`)

**按严重度排序**：`P0`（影响正确性/崩溃/数据）· `P1`（体验/一致性/遗漏）· `P2`（后续演进）

---

## P0 — 第二阶段必须优先修复

### 1. `ph-pharm` NPC ID 不匹配（已通过 Node 脚本证实）
- **位置**：`medville-world-data.js` (`npcProfiles['ph-pharm']`) vs `data.js` (`rooms.pharmacy.items` 中实际 ID 为 `ph-pharmacist`)
- **影响**：在 3D 药房点击药师 Hannah 时，无法命中她的完整 NPC 档案（姓名/年龄/口音/性格/背景）。
- **建议修复**：将 `medville-world-data.js` 的键名统一为 `ph-pharmacist`。

### 2. 成就函数引用已废弃字段 `simReports`（已通过源码阅读证实）
- **位置**：`medverse-data.js` 第 990 行：
  `{ id: 'first_sim', ..., req: (s) => s.simReports.length >= 1 }`
- **影响**：`medverse-app.js` 使用 `state.practiceHistory`，一旦直接调用 `achievements[*].req(state)` 会抛出 `TypeError: Cannot read properties of undefined (reading 'length')`。当前 `Progress` 页尚未渲染成就列表，因此未在运行时报错。
- **建议修复**：改为 `(s) => (s.practiceHistory || s.simReports || []).length >= 1`，并在 `Progress` 页安全渲染成就区。

### 3. SRS 复习队列未按到期时间过滤 + `Again` 间隔不一致
- **位置**：`medverse-app.js` `renderProgress()`
- **问题 A**：卡片切换使用 `state.savedVocab[srsIdx % state.savedVocab.length]`，会循环所有已收藏词，而非优先/仅展示 `nextDue <= Date.now()` 的到期卡片。
- **问题 B**：点击 `Again` 时 `rec.intervalDays = 1` 但 `rec.nextDue = now + 10 * 60 * 1000`（10 分钟后），展示的 `Interval: 1d` 与真实到期时间不一致。
- **建议修复**：建立明确的 `dueWords` 队列（`intervalDays: 0` 表示 10 分钟后重学），无到期词时显示完成状态及可选“提前复习”按钮。

### 4. `localStorage` 缺少版本字段与迁移/恢复机制
- **位置**：`medverse-app.js`（`STORAGE_KEY = 'medville_world_v2'`）
- **影响**：缺少 `schemaVersion`；旧键 `medverse_state_v1` 用户无法无损迁移；`Progress` 页仅有 **Export JSON**，缺少 **Import / Restore JSON**。
- **建议修复**：添加 `schemaVersion: 2`、启动时安全合并旧键数据，并补齐 JSON 导入校验与恢复按钮。

---

## P1 — 体验与一致性问题

### 5. `anatomyQuiz` 数据未挂载到 UI
- **位置**：`medverse-data.js:anatomyQuiz`（4 题）
- **影响**：`Learn → 3D 解剖实验室` 目前无测验按钮，也缺少跳转关联课程/3D 场景的快捷按钮（`linkedCourse` / `linkedScene`）。

### 6. 解剖系统数量注释与实际不一致
- **位置**：`medverse-data.js` 注释写 `12 Anatomy Systems`，实际 `anatomySystems` 为 **7 个**（`body`, `skeletal`, `cardiovascular`, `respiratory`, `nervous`, `digestive`, `urinary`）。
- **影响**：需在 UI 与文档中如实标注为“7 个概念分层系统”。

### 7. `scene3d.js` 2D/3D 无障碍模式与标签交互细节
- **现象**：部分窄视口下边缘 `.label-3d` 标签可能被画布边界裁剪；`canvas` 上的 HTML 标签默认 `pointer-events: none`（必须点击下方 3D 网格才能选中）。
- **建议**：保持标签轻量不遮挡，并评估是否为 `.label-3d` 开启可点击性（需注意避免干扰拖拽旋转）。

### 8. 音频异常与 `UK` 口音依赖系统语音包
- **位置**：`medverse-app.js:speak()`
- **影响**：`audioManifest.js` 中的 137 个 MP3 为美式神经语音；切至 `UK` 时完全依赖用户设备的 `en-GB` 系统 TTS，无播放中/失败视觉状态提示。

### 9. 历史遗留文件 `app.js`
- **位置**：`f:\小程序2\medville\app.js`（49 KB）
- **说明**：`index.html` 已不再加载该文件，建议暂不删除，但在文档中明确标记为“历史归档未加载”。

### 10. 移动端细节
- **说明**：`800px` 以下 `vh-layout` 改为纵向堆叠，可正常浏览，但缺乏专门的底部卡片抽屉与虚拟摇杆，后续阶段可专项打磨。

---

## P2 — 长期演进项

- 真实 `.glb` 医疗设备与人物骨骼模型替换（目前 `assets/models/` 为 0 个 GLB）。
- 服务端 LLM 多轮自由对话标准化患者与专业发音评估（避免在前端暴露 API Key）。
- 用户账户、云端同步（Supabase/PostgreSQL）与医学内容审核后台（CMS）。
