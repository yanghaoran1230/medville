# MedVille 模块与数据依赖图 (`DEPENDENCY_MAP.md`)

## 1. 脚本加载与全局符号映射

```mermaid
flowchart TD
  T["vendor/three.min.js (THREE)"] --> G["vendor/GLTFLoader.js (THREE.GLTFLoader)"]
  G --> S["scene3d.js (window.MedVille3D)"]
  G --> A["anatomy3d.js (window.Anatomy3D)"]
  D0["data.js (MEDVILLE_DATA)"] --> S
  AM["audioManifest.js (MEDVILLE_AUDIO)"] --> APP["medverse-app.js (IIFE)"]
  D0 --> APP
  D1["medverse-data.js (window.MEDVERSE_DATA)"] --> APP
  D2["medville-world-data.js (window.MEDVILLE_WORLD)"] --> APP
  S --> APP
  A --> APP
```

> 注：`app.js` 位于仓库根目录，但**未被 `index.html` 引用**，仅作历史版本留存。

---

## 2. 全局变量清单

| 全局符号 | 定义文件 | 主要消费者 | 说明 |
|---|---|---|---|
| `THREE` | `vendor/three.min.js` | `GLTFLoader.js`, `scene3d.js`, `anatomy3d.js` | WebGL 引擎 |
| `MEDVILLE_AUDIO` | `audioManifest.js` | `medverse-app.js` | 137 条本地 MP3 映射 |
| `MEDVILLE_DATA` | `data.js` | `scene3d.js`, `medverse-app.js` | 旧版 9 间 3D 房间与 46 对象定义（底层场景源） |
| `window.MedVille3D` | `scene3d.js` | `medverse-app.js` | 导出 `init`, `setView`, `refreshState`, `toggleCameraMode`, `updateAvatar`, `updatePharmacyTray`, `setTimeOfDay`, `tryLoadGlb`, `setLangMode`, `focusItem`, `resize`, `getCurrentMode` |
| `window.MEDVERSE_DATA` | `medverse-data.js` | `medverse-app.js` | 词典、课程、解剖、病例、阅读、成就 |
| `window.MEDVILLE_WORLD` | `medville-world-data.js` | `medverse-app.js` | i18n、短语库、NPC 档案、主线/支线/每日、背包、公告、急诊动作、环境对话 |
| `window.Anatomy3D` | `anatomy3d.js` | `medverse-app.js` | 导出 `init`, `setLayerVisible`, `focusOrgan`, `resetCamera`, `resize` |

---

## 3. 核心交叉引用关系与现状

1. **`mainStoryline.steps[*].target` → `MEDVILLE_DATA.rooms[*].items[*].id`**：7/7 全部匹配 ✅
2. **`mainStoryline.steps[*].giveItem` → `MEDVILLE_WORLD.inventoryDefs`**：5/5 全部匹配 ✅
3. **`sideMissions[*].target` → `MEDVILLE_DATA.rooms[*].items[*].id`**：4/4 全部匹配 ✅
4. **`erObjectActions` → `MEDVILLE_DATA.rooms.er.items[*].id`**：6/6 全部匹配 ✅
5. **`npcProfiles` → `MEDVILLE_DATA.rooms[*].items[*].id`**：8/9 匹配，**1 处不匹配（`ph-pharm` vs `ph-pharmacist`）** ⚠️
6. **`achievements[*].req(state)` → `medverse-app.js` `state`**：`first_sim` 读取 `s.simReports`，实际字段已改为 `state.practiceHistory` ⚠️
7. **`audioManifest.js` → `assets/audio/*.mp3`**：137/137 文件存在，0 缺失 ✅
8. **`medverse-data.js:organs[*].linkedCourse` → `courses[*].id`**：已定义（`u3`–`u8`），但在当前 `Learn → Anatomy` 简版详情卡中尚未重新渲染跳转按钮 🚧
