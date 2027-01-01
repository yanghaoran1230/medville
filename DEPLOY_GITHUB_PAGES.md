# 将「默医镇 · MedVille 3D」发布到 GitHub Pages（免费 · 全世界可访问 · 无需公司与备案）

你的网页版完整目录是 `f:\小程序2\medville\`，**所有路径均为相对路径且内置 `.nojekyll`**，可直接部署到 GitHub Pages。

## 方法一：网页拖拽上传（最简单，不用装 Git）

1. 登录 [GitHub](https://github.com/) → 点击右上角 **`+` → `New repository`**。
2. 仓库名填 `medville`，选择 **`Public`（公开）**，点击 **`Create repository`**。
3. 在新建仓库页面点击 **`uploading an existing file`**。
4. 打开本机文件夹 `f:\小程序2\medville\`，**全选里面的所有文件与子文件夹**（`index.html`、`styles.css`、`app.js`、`data.js`、`scene3d.js`、`audioManifest.js`、`.nojekyll`、`vendor/`、`assets/`），拖入网页上传并点击 **`Commit changes`**。
5. 进入仓库 **`Settings` → 左侧 `Pages`** → 在 `Build and deployment` 下选择 **`Deploy from a branch`** → 分支选 **`main`**、目录选 **`/(root)`** → 点击 **`Save`**。
6. 等待约 1 分钟刷新页面，即可获得公开网址：
   ```
   https://你的GitHub用户名.github.io/medville/
   ```
   发给任何人手机、平板、电脑打开都能直接进入 3D 医院大世界！

## 方法二：后续用 Git 命令行自动更新

安装 Git 后，在 `f:\小程序2\medville` 目录执行：
```bash
git init
git add .
git commit -m "Release MedVille 3D"
git branch -M main
git remote add origin https://github.com/你的用户名/medville.git
git push -u origin main
```

## 关于备案与公司
- **GitHub Pages / Cloudflare Pages / Vercel**：免费、全球可访问，**不需要公司、不需要 ICP 备案**。
- **国内服务器 + 自定义域名**：个人即可免费办 **ICP 备案**（不需要公司）；如需接入**付费订阅收款或用户发帖社区**，再办理个体户/公司营业执照。
