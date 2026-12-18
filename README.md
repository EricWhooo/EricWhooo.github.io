# Liuyang Bai — personal site

纯 HTML / CSS / JS 写成，不需要安装依赖，也没有构建步骤，可以直接部署到 GitHub Pages。

```
index.html               主页
photography/index.html   摄影页
assets/css/style.css     所有样式（颜色、字体变量都在文件最上面的 :root 里）
assets/js/photos.js      ← 照片清单（增删照片只需改这个文件）
assets/js/main.js        Selected/All 筛选、主页照片条、照片说明
assets/js/gallery.js     摄影页照片网格和大图浏览
assets/img/              头像 portrait-web.jpg、论文配图 pubs/、网站图标
assets/bib/              论文的 BibTeX 文件
tools/web_photos.py      把原图转成网页用的尺寸
assets/photos/           原图（只留在本地）；web/ 里是网页用的版本
assets/fonts/            字体文件（放在本地，国内也能正常显示）
```

## 1. 本地测试

在终端里进入这个文件夹，启动一个本地服务器：

```bash
cd ~/Documents/eric/website
python3 -m http.server 8000
```

然后在浏览器打开 <http://localhost:8000>。改完文件后刷新页面就能看到变化。测试完在终端按 `Ctrl + C` 停止服务器。

（直接双击 `index.html` 也能打开，但用本地服务器看到的效果和线上完全一致。）

## 2. 修改内容

所有文字都在 `index.html` 里，用 VS Code 之类的编辑器打开直接改。常改的地方：

| 要改的 | 在哪里 |
|---|---|
| 简介和 MS/PhD 那段 | `class="intro"` 那一节 |
| 导师、实验室、Scholar、GitHub 链接 | 修改对应的 `href` |
| News | `<ul class="news">`，每条是一个 `<li>`，新的放在最上面 |
| 头像 | `assets/img/portrait-web.jpg`（800×1000）。换头像时替换这个文件 |
| 论文配图 | 放在 `assets/img/pubs/`，保留原比例。同步修改 `.pub-thumb` 的链接、图片地址、宽高和说明 |
| 摄影页简介 | `photography/index.html` 里 `gallery-head` 下的那段话 |

### 论文

每篇论文是 `<ol class="pubs" id="papers">` 里的一个 `<li class="pub">`，按接收时间从新到旧排列。预印本按首次公开时间排列，标注为 `Preprint`。

- `data-selected="true"`：Selected 和 All 两种视图都显示
- `data-selected="false"`：只在切换到 All 时显示（目前是 FinTrust）

新增论文时，复制一整个 `<li class="pub" …> … </li>` 块再修改内容即可，只保留实际可用的链接。

## 3. 添加照片

原图直接放进 `assets/photos/`（文件名随意，比如 `Kyoto_Japan_2026.jpg`），然后运行：

```bash
pip3 install pillow          # 只需第一次
python3 tools/web_photos.py
```

脚本会在 `assets/photos/web/` 生成长边 2000px 的网页版，在 `web/thumb/` 生成缩略图。它会把照片转正，保留色彩，并**去掉 EXIF（包括 GPS 位置）**。原图不会被修改，也不会上传到 GitHub（见 `.gitignore`）。

然后在 `assets/js/photos.js` 里加一行（脚本会打印出要填的 `file` 名），照片会按列表顺序显示：

```js
{ file: "kyoto-japan-2026.jpg", place: "Kyoto, Japan", year: "2026", featured: false, alt: "A short description of the photo" },
```

`featured: true` 的前 4 张会出现在主页，预览统一裁成 5:4。摄影页的每张照片都在等大的白色方框内按原比例居中展示。横幅、竖幅和全景都只占一格，新增照片无需填写尺寸或调整布局。

## 4. 上传到 GitHub 并上线

### 第一次

1. 在 GitHub 新建一个 **Public** 仓库，名字必须是 **`你的用户名.github.io`**。创建时**不要**勾选 "Add a README"。
2. 在终端里运行（把 `USERNAME` 换成你的 GitHub 用户名）：

```bash
cd ~/Documents/eric/website
git init
git add .
git commit -m "First version of personal site"
git branch -M main
git remote add origin https://github.com/USERNAME/USERNAME.github.io.git
git push -u origin main
```

   如果 push 时要求登录：密码处要填 GitHub 的 Personal Access Token，而不是账号密码。也可以安装 [GitHub Desktop](https://desktop.github.com/)，用图形界面完成上面的步骤。

3. 打开仓库页面 → **Settings → Pages** → Source 选 "Deploy from a branch"，Branch 选 `main` 和 `/ (root)`，点 Save。
4. 等 1–2 分钟，打开 `https://USERNAME.github.io` 就能看到网站。

### 以后每次修改

```bash
cd ~/Documents/eric/website
git add .
git commit -m "Update news"
git push
```

一两分钟后网站会自动更新。

### 可选：自定义域名

可以在 Cloudflare、Namecheap 或阿里云等平台买一个域名（约 $10–15/年），然后在 Settings → Pages → Custom domain 里填写，并按 GitHub 的提示设置 DNS。`github.io` 在国内有时访问较慢，如果需要更稳定，可以把仓库连接到 Cloudflare Pages 或 Vercel，并绑定自己的域名。

## 5. 修改配色或字体

`assets/css/style.css` 的 `:root` 定义了配色和字体。主色 `--accent` 是克莱因蓝，实验室和导师链接使用 NYU 紫罗兰色。英文标题和正文共用本地 Figtree 可变字体。浏览器图标在 `assets/img/favicon.svg`。

---
Designed & built with Claude & Codex
