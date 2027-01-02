# MedVille — Blender 5.3.1 本机环境与仓库审计报告 (`BLENDER_53_ENVIRONMENT_AUDIT.md`)

**审计时间**：`2027-01-02`  
**仓库基线**：`main` 分支（提交 `1d091e8`）  
**状态**：实机实测（未修改或下载任何本机 Blender 安装）

---

## 1. 本机硬件与 Blender 计算后端实测

| 项目 | 实测结果 | 备注 |
| :--- | :--- | :--- |
| **目标主版本（已安装）** | **`Blender 5.3.1`** (`E:\blender-5.3.1-windows-x64\blender.exe`) | Build `2026-12-08 02:50:58`；新场景与批量渲染统一标准 |
| **历史旧版本（仅留档）** | `Blender 4.2.9 LTS` (`F:\tools\blender-4.2.9-windows-x64\blender.exe`) | Build `2025-04-15`；不用于新批次生产 |
| **glTF 2.0 导出插件** | **`GLTFF_OK: True`** | 原生支持 `.glb` 导出 |
| **CPU** | `12th Gen Intel(R) Core(TM) i7-12700H` | 14 核 / 20 线程 |
| **GPU（独立显卡）** | **`NVIDIA GeForce RTX 3060 Laptop GPU`** | 驱动 `32.0.15.6607`；**`CUDA` 可用且已启用** |
| **GPU（核显）** | `Intel(R) Iris(R) Xe Graphics` | 不用于 Cycles 渲染 |
| **系统内存** | **`15.6 GB`** | 推荐单 GPU 并发 Worker = **`1`** |
| **Cycles 后端实测** | ✅ **`CUDA` (RTX 3060 Laptop GPU)**：可用<br>⚠️ **`OPTIX`**：提示 NVIDIA 驱动过旧初始化失败<br>⚠️ **`HIP`**：无 AMD 库<br>✅ **`CPU` (i7-12700H)**：自动 fallback | **策略：优先 `CUDA` + OpenImageDenoise，失败自动回退 `CPU`** |

---

## 2. 仓库资产与 `.blend` 工作区核实

| 审计项 | 实测数值 | 来源 |
| :--- | :---: | :--- |
| **仓库 GLB 文件数** | **`42`** 个 | `assets/models/*.glb`（`model-manifest.js` 同步 `42` 条） |
| **GLB 总文件体积** | **`4.74 MB`** | 含 7 个新 R1/R2 资产（`validate_glb.py` 全 `[PASS]`） |
| **场景数量** | **`11` 个室内场景 + `1` 个园区广场** | `docs/PROJECT_INVENTORY.json`（55 个可交互物体 / 10 NPC） |
| **音频资源** | **`1,313` 条 MP3（`15.10 MB`）** | `missing: 0` |
| **外部单资产 `.blend`** | **`35` 个** | `F:\MedVille-3D\blender\`（含骨骼绑定医生/护士） |
| **外部场景级 `.blend`** | **`13+` 个** | `F:\MedVille-Art\blender\scenes\`（ER/走廊/手术室/药房/公寓） |
| **Three.js 版本与约束** | `Three.js r158` + `GLTFLoader.js` | `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `PMREMGenerator`；无 Draco/KTX2 解码器；`outputColorSpace` 尚未显式声明 |

---

## 3. 推荐的大规模渲染方式

1. **Worker 并发数**：单张 `RTX 3060 Laptop GPU` + `15.6 GB` 内存 → **固定 `1` 个 Blender Worker 进程**，避免显存爆满或多个进程争抢。
2. **渲染后端**：优先 **`CUDA`**（实测在 Cycles 中较纯 CPU 明显提速），遇驱动或显存异常时自动回退 **`CPU + OpenImageDenoise`**。
3. **任务粒度**：按 **`1 场景 × 1 摄影机 × 1 预设`** 作为独立状态单元写入队列状态 JSON，支持断点续跑、配置签名校验与失败自动重试。
4. **目录隔离**：`.blend`、原始高分辨率渲染、EXR 与日志统一落在 **`F:\MedVille-3D\`** / **`F:\MedVille-Art\`**；仓库仅纳入自动化脚本、JSON 配置、审查报告与轻量 GLB。
