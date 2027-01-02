# MedVille 照片级 3D 渲染与资产生产标准 (`MEDVILLE_PHOTOREAL_PRODUCTION_STANDARD.md`)

**状态**：Active Production Standard（自 commit `932e985` 起生效）  
**定位**：在保留现有 [MEDVILLE_3D_ART_BIBLE.md](./MEDVILLE_3D_ART_BIBLE.md) 米制尺寸、坐标与交互兼容规范的前提下，将最终视觉标准升级为 **`Photorealistic Clinical Environment`（照片级真实临床环境）**，并固化可重复、可审查的场景级生产线。

> **重要边界**：Murmur Falls 仅用于借鉴世界布局、空间探索与学习交互，**不再作为视觉风格参考**。卡通、低多边形、玩具化医院效果明确列为禁止模仿的反面教材。

---

## 1. 仓库与本地工作区审计基线（2027-01-02 实测）

| 审计项 | 实测结果 | 备注 |
| :--- | :--- | :--- |
| **GLB 模型数量** | **`42`** 个文件（`42` 条 Manifest 登记） | 总体积 **`4.74 MB`**（含 7 个新 R1/R2 资产） |
| **7 个 R1/R2 新资产** | `er_stretcher_r2` (124 KB)、`er_monitor_r2` (61 KB)、`er_cart_r2` (31 KB)、`nurse_station_r2` (589 KB)、`pharmacy_island_r2` (304 KB)、`or_table_r1` (71 KB)、`apt_sofa_r1` (311 KB) | ER R2 仍停留在 **Photorealism `62/100` / Arch `70/100`**，未达 `85` 分门槛 |
| **本机 Blender 版本（主）** | **`Blender 5.3.1`** (`E:\blender-5.3.1-windows-x64\blender.exe`) | Build `2026-12-08`；**新场景与新资产统一标准** |
| **本机 Blender 版本（旧）** | **`Blender 4.2.9 LTS`** (`F:\tools\blender-4.2.9-windows-x64\blender.exe`) | 仅保留用于历史脚本复现与旧资产兼容 |
| **外部 `.blend` 工作区** | `F:\MedVille-Art\blender\scenes\` (**13** 个场景文件)<br>`F:\MedVille-3D\blender\` (**35** 个单资产文件，含骨骼绑定医生/护士) | **严禁**将大型 `.blend` 源文件放入 GitHub Pages 公开目录 |
| **Three.js 渲染器** | `Three.js r158` + `GLTFLoader.js` (`ACESFilmicToneMapping`, `PCFSoftShadowMap`, `PMREMGenerator`) | `scene3d.js` 当前**未显式声明** `renderer.outputColorSpace = THREE.SRGBColorSpace`（待 Three.js 验收阶段显式补齐） |
| **动态保留机制** | `userData.keepOnGlbReplace = true` | 保护 Mr. Chen 头部/被子、实时 ECG 屏幕、无影灯光锥与局部灯光 |

---

## 2. 双渲染体系分工（Cycles 视觉上限 vs Three.js 实时交付）

| 维度 | 离线制作：`Blender 5.3.1 + Cycles` | 线上运行：`Three.js r158 + WebGL` |
| :--- | :--- | :--- |
| **核心职责** | 建筑与设备建模、PBR 材质、真实光照、多机位评审 | 自由探索、物体点击、词汇触发、NPC 动画、流畅帧率 |
| **色彩管理** | `AgX` + `Medium High Contrast` | `ACESFilmicToneMapping` + 显式 `THREE.SRGBColorSpace` |
| **产物** | 多机位 PNG 渲染图、PBR 贴图、glTF 2.0 `.glb` | GitHub Pages 实时可交互 3D 世界 |
| **硬性纪律** | **不得把 Cycles 渲染图冒充网页最终效果** | **不得把 AI 写实参考图冒充 Blender 真实模型** |

---

## 3. 米制单位、命名与标准 Collection 层级

- **单位**：`1 unit = 1 meter`（保留 `MEDVILLE_3D_ART_BIBLE.md` 既有标准：层高 `3.2–3.6 m`、门洞 `1.0 × 2.2 m`、走廊净宽 `2.4–2.8 m`、病床 `~2.1 × 1.0 × 1.0 m`、成人角色 `~1.7 m`）。
- **命名规则**：
  - 建筑：`BLD_` / `ARCH_`
  - 独立医疗设备与道具：`PROP_`
  - 患者与角色：`CHR_`
  - 细节线缆/螺丝/贴纸：`DETAIL_`
  - 导出 `.glb`：`snake_case.glb`（Manifest ID：`mdl-kebab-case`）
- **每个场景必须包含的标准 Collection 层级**：
  ```text
  <SCENE>_MASTER
  ├── 00_REFERENCE          (REF_ROOM, REF_BED, REF_MONITOR, REF_LIGHTING)
  ├── 01_ARCHITECTURE       (ARCH_FLOOR, ARCH_WALLS, ARCH_CEILING, ARCH_DOORS, ARCH_WINDOWS, ARCH_MEDICAL_WALL_SYSTEM)
  ├── 02_MEDICAL_EQUIPMENT  (PROP_STRETCHER, PROP_MONITOR, PROP_TREATMENT_CART, PROP_IV_STAND, PROP_OXYGEN)
  ├── 03_PATIENT            (CHR_MR_CHEN, PROP_PILLOW, PROP_BLANKET, PROP_BEDDING)
  ├── 04_DETAILS            (DETAIL_CABLES, DETAIL_SCREWS, DETAIL_LABELS, DETAIL_DECALS)
  ├── 05_LIGHTING           (LIGHT_CEILING, LIGHT_WINDOW, LIGHT_FILL, LIGHT_ENVIRONMENT)
  ├── 06_CAMERA_RIG         (固定机位，禁止评审中随意改坐标/焦距)
  └── 07_RENDER_HELPERS
  ```

---

## 4. PBR 材质、贴图分级与颜色空间

全部导出材质必须使用 **`Principled BSDF`**（glTF 2.0 金属度—粗糙度工作流）。

| 贴图类型 | 颜色空间（必须严格区分） | 推荐分辨率 |
| :--- | :---: | :--- |
| `Base Color` / `Albedo` / `Emission` | **`sRGB`** | 主设备与近景 **`2K`**，次要家具 **`1K`**，仅极近特写可用 `4K` |
| `Roughness` / `Metallic` / `Normal` / `AO` | **`Non-Color`** | 与对应 `Base Color` 匹配；静态小件共用图集 |

**材质质感要求**：
- **不锈钢**：细拉丝方向、`Metallic 0.88–0.98`、`Roughness 0.22–0.34`
- **医疗塑料外壳**：微弱粗糙度变化（`Roughness 0.36–0.48`）、模具分模线、无玩具高光
- **墙面乳胶漆**：微颗粒法线、`Roughness 0.82–0.92`
- **医用地板（水磨石 / PVC 卷材）**：轻微拼接与克制反光（`Roughness 0.28–0.45`）
- **织物 / 隔帘 / 刷手服**：`Roughness 0.86–0.96`、`Sheen Weight 0.35–0.55`
- **橡胶脚轮**：哑光（`Roughness 0.65–0.80`）

---

## 5. Cycles 渲染参数标准

| 参数 | 快速预览（Preview） | 正式渲染（Final） |
| :--- | :---: | :---: |
| **Engine** | `CYCLES` | `CYCLES` |
| **Resolution** | `1280 × 720` | `1920 × 1080`（通过后再评估 `2560 × 1440`） |
| **Samples** | `32 – 64` | `128 – 256` |
| **Adaptive Sampling** | `True` | `True` |
| **Noise Threshold** | `0.01` | `0.005` |
| **Denoising** | `True` (`OPENIMAGEDENOISE` / `OPTIX`) | `True` (`OPENIMAGEDENOISE` / `OPTIX`) |
| **View Transform** | `AgX` (`Medium High Contrast`) | `AgX` (`Medium High Contrast`) |

> **硬件说明**：渲染前先探测 CUDA/OptiX/HIP 是否可用；无独立 GPU 可用时使用 CPU + OpenImageDenoise + Adaptive Sampling，不盲目拉高采样。

---

## 6. 固定多机位与多通道评审标准（ER Bay 3 试点）

每个重要场景使用 **8 个固定机位**（参数锁定在 `tools/blender/er_bay_03_cameras.json`）：

- `ERB3_CAM_00_MASTER`（35mm，主视角全貌）
- `ERB3_CAM_01_BED_3Q`（50mm，床头斜前方 3/4）
- `ERB3_CAM_02_MONITOR`（85mm，监护仪特写）
- `ERB3_CAM_03_WALL_SYSTEM`（50mm，医用气体与设备带）
- `ERB3_CAM_04_CART`（50mm，急救/治疗车特写）
- `ERB3_CAM_05_CEILING`（35mm，吊顶/灯具/隔帘轨）
- `ERB3_CAM_06_TOP`（正交俯视，通道与布局校验）
- `ERB3_CAM_07_INTERACTION`（35mm，床旁临床交互视角）

**支持的评审通道**：`Beauty`、`Clay`、`Normal`、`Depth`、`ObjectID`（由 `tools/blender/render_review.py` 统一输出）。

---

## 7. 双代理只读评审与 100 分验收门槛

- **Subagent 01 — `Clinical Architecture Auditor`（只读）**：审查临床流程、空间通道、医用气体/供电/线缆、设备比例与医学结构，输出 `clinical_review.md`。
- **Subagent 02 — `Photorealism Auditor`（只读）**：审查低多边形痕迹、塑料感、金属反射、织物、阴影接地、灯光层次、纹理重复与摄影构图，输出 `photorealism_review.md`。
- **主代理（唯一写入者）**：合并问题 → 标 P0/P1/P2 → 修改真实 `.blend` → 同机位重渲 → 记录轮次。

| 评分项 | 权重 |
| :--- | :---: |
| 几何结构和比例 | `20` |
| 医疗设备真实性 | `20` |
| 材质和纹理 | `20` |
| 光照与阴影 | `15` |
| 空间细节与环境 | `15` |
| 摄影构图和整体质感 | `10` |
| **合计** | **`100`** |

**验收门槛**：
- `< 70`：必须大幅修改（当前 ER Bay 3 R2 为 `62 / 70`，**未达最终标准**）
- `70 – 84`：结构成型，**不可进入最终展示**
- **`85 – 89`**：第一阶段合格
- **`≥ 90`**：照片级展示场景
- **一票否决硬门槛**：存在严重医学结构错误、明显比例错误、位置错误、材质错误或用 AI 图掩盖 Blender 缺陷时，**直接不予通过**。

---

## 8. GLB 拆分导出与 Three.js r158 验收规范

**禁止**把整个房间合并成一个不可交互的大 GLB！必须拆分为：
1. **静态环境模型**：地面、墙面、吊顶、固定门窗与设备带（可按模块合并以控制 Draw Calls）。
2. **独立互动模型**：病床、监护仪、治疗车、输液架、氧气设备等（保留 `MEDVILLE_MODEL_REGISTRY` 的 ID 与点击映射）。
3. **动态覆盖对象**：严格保留 `keepOnGlbReplace`（Mr. Chen 头部/被子/呼吸动画、实时 ECG Canvas 屏幕等）。

**导出标准**：
- `export_format='GLB'`、`export_yup=True`、`export_apply=True`、`export_texcoords=True`、`export_normals=True`、`export_materials='EXPORT'`。
- 不使用 Draco/KTX2（当前 `vendor/` 未内置解码器）。
- **Three.js 验收清单**：`0` 控制台报错、`0` HTTP 4xx/5xx、材质/颜色空间正确、比例准确、无浮空/穿模、Mr. Chen 动态与监护仪互动正常、桌面与移动端流畅。
