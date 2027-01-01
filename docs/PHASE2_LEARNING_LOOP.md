# MedVille World 3.0 — Phase 2 学习闭环建设 (`PHASE2_LEARNING_LOOP.md`)

**核心目标**：打通 **World / Academy / Clinical Practice / Medical Library / Progress** 五大模块之间的统一学习事件流、词汇掌握状态、真实统计与每日学习计划，不推倒重建现有静态架构。

---

## 本阶段已落地能力

1. **统一学习事件日志（`state.learningEvents`）**
   - 标准化事件结构：`{ eventId, eventType, contentId, module, result, timestamp, duration }`
   - 覆盖核心学习行为：
     - `world_object_discovered`（3D 医院探索）
     - `er_action_completed`（急诊科微交互）
     - `expression_practiced`（急诊表达产出）
     - `vocabulary_saved`（词汇收藏）
     - `vocabulary_reviewed`（SM-2 复习）
     - `course_completed`（Academy 课程单元完成）
     - `anatomy_quiz_completed`（解剖测验完成）
     - `reading_completed`（医学阅读理解完成）
     - `clinical_simulation_completed`（临床对话病例完成）
2. **四级词汇掌握状态（`New` / `Learning` / `Reviewing` / `Mastered`）**
   - 基于真实 `srsData`（`reps` 与 `intervalDays`）计算，明确“收藏 ≠ 掌握”。
3. **Progress 真实数据看板**
   - **学习总览**：真实闲置感知学习时长 + 总停留时长 + 连续学习天数（`streak`）+ 累计事件 + 解剖测验最高分。
   - **7 天真实活跃柱状图**：纯 CSS 渲染，100% 源自 `learningEvents` 时间戳，零模拟数据。
   - **Daily Learning Plan（每日学习计划）**：动态链接到期词汇复习、下一个未完成课程单元与临床病例练习。
   - **Recent Learning Events**：透明展示最近 6 条真实学习事件。
4. **数据兼容性**
   - `schemaVersion: 2` 保持不变，`learningEvents` 已纳入 `validateStateShape` 校验与 JSON 导入/导出备份。

## 后续阶段路线（Phase 3–6）
- **Phase 3**：医学词汇分批扩充至 300–500 个经审核高频词 + 词根拆解练习 + 分级医学阅读与来源标注。
- **Phase 4**：3D 场景学习卡片与 NPC 教学模式深化 + 解剖与 Academy 课程双向跳转。
- **Phase 5**：临床模拟中心扩充（SBAR 交接、患者宣教、规则化写作反馈）。
- **Phase 6**：按需评估服务端 AI 对话、专业发音评估与云端账户同步。
