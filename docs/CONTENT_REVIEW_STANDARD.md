# MedVille 医学内容审核规范 (`CONTENT_REVIEW_STANDARD.md`)

**核心原则**：`node content-validator.js` 结构校验通过（`Structural Errors: 0`）**不等于**医学内容已通过正式审核。

## 1. 四级审核状态机
| 状态 | 含义 | 允许操作 |
|---|---|---|
| `draft` | 初稿（默认） | 可在开发与测试环境展示，须明确标注待审核 |
| `language_reviewed` | 英语语言已审核 | 音标、拼写、语法、自然度与例句核验通过 |
| `medical_reviewed` | 医学专业已审核 | 术语定义、临床语境、安全警示与来源核验通过 |
| `approved` | 正式发布 | 须同时完成语言与医学审核并记录 `source` 与 `reviewedAt` |

## 2. 权威来源字段格式
禁止虚构参考文献。每条已审核来源使用以下结构：
```json
{
  "institution": "MedlinePlus / NHS / WHO / CDC / ISMP / NCBI",
  "title": "Exact document or page title",
  "url": "https://...",
  "verifiedAt": "YYYY-MM-DD"
}
```

## 3. 审核检查清单
1. 医学定义是否准确、无歧义或误导？
2. 中文翻译是否符合临床专业习惯？
3. 英文例句是否自然、符合真实医患/同事语境？
4. 美式/英式音标与拼写差异是否准确？
5. 词根词缀拆解是否符合语言学与词源规则？
6. 是否清晰区分教学模拟数据与真实诊疗建议？
