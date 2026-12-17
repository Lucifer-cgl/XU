# 墟 · XU 开源知识库

> 知识有所归，也由此再出发。

[在线访问](https://xu.lucifer-cgl.workers.dev/) · [国内入口](https://lucifer.gicp.fun/) · [提交问题或建议](https://github.com/Lucifer-cgl/XU/issues) · [墟 · AI Assistant](https://github.com/Lucifer-cgl/XU-AI-Assistant)

“墟”取意于“归墟”。这个项目希望让分散的课程笔记有一处稳定归档，也让知识在记录、分享、修订和再次阅读中持续流转。

XU 以 GitHub 为内容仓库、Cloudflare Workers Static Assets 为主发布平台：`NOTE` 分享课程笔记，`RESOURCE` 按原有文件夹层级整理附件。资料库目前更聚焦管理学院课程，分类相对细，但不追求覆盖所有学院；跨学科或更全面的课程资料，推荐互补使用 [鹭岛书阁](https://xmu.vintces.icu/)（[开源仓库](https://github.com/vintcessun/XMUHub)）。较大的 PDF、DOCX、XLSX 等资料放在 GitHub Release，不进入网页仓库历史。

当前有两个访问入口：

- Cloudflare 主站：<https://xu.lucifer-cgl.workers.dev/>，随 GitHub 更新自动构建，更新最快；
- 国内入口：<https://lucifer.gicp.fun/>，通过花生壳/贝锐静态托管提供国内直连访问，适合不方便使用网络代理的访客；由于该平台需要手动上传 `dist/` 产物，内容可能比主站滞后，通常按维护者节奏同步。

页面右上角会用同一份 1 像素静态探针实测两个入口。Cloudflare 主站可用时保持直连，不会把开着代理的访客绕到国内线路；从国内入口访问且主站在限定时间内可达时，会保留当前页面路径并转到主站。用户也可以手动固定线路。该能力只能在至少一个入口已经打开后工作，不能替代 DNS 调度或独立启动页。

## 它解决什么问题

- 课程资料散落在 Word、PDF、截图和聊天记录里，难以统一维护。
- Markdown 公式、表格和长文章在不同平台上的排版不稳定。
- 每次新增课程都手工修改导航，容易遗漏。
- 服务端数据库、账号和评论系统会增加费用与维护负担。
- 批量生成 PDF 或 ZIP 会把计算和存储压力留在服务器。

XU 的策略是：**内容进入 Git，索引在构建时生成，阅读与下载在浏览器完成，静态文件由 Cloudflare 分发。**

## 当前能力

- 自动扫描任意层级的课程目录。
- 同时支持 Markdown 和完整 HTML。
- Markdown 按需转换为安全 HTML。
- KaTeX 数学公式与 MathML 输出。
- 所有 Markdown 表格统一显示为三线表。
- 文章目录、锚点跳转、面包屑和前后篇导航。
- 构建阶段生成轻量静态全文搜索索引。
- 单篇原文件下载与原文复制。
- 课程级原文件批量下载，浏览器本地分批、限并发、流式写盘。
- 浏览器原生 A4 打印与 PDF 保存。
- 多文档标签会分别记住阅读位置；切回已有标签时直接恢复原位置，不播放从文章开头向下滚动的动画。
- 明暗主题、桌面与移动端响应式布局。
- DOMPurify 清理、CSP 和基础安全响应头。
- GitHub Actions 内容检查与 Cloudflare Git 自动部署。
- 无后端、无数据库、无用户账户、无服务端 ZIP/PDF 任务。
- Release 附件清单：扫描本地 `release-staging/` 后生成树形目录、大小和 SHA-256，不把大资料提交进 Git 历史；发布按内容哈希增量上传，只传新增或改动的文件。
- 公共附件按需打开：附件仍只发布到 GitHub Release；浏览器会检测 GitHub 直连能力并实测可达的加速线路。GitHub 可直连时，原文件下载直接走 GitHub；无法直连时才选择加速线路。页面内预览失败时依次切换，最终回退到 Cloudflare 同源入口。
- PDF/TXT 在页面内绘制或显示；超过 80 MB 的 PDF 提供原文件下载，DOCX/XLSX 等保留在线预览或下载入口。
- 首页是独立导航入口，只提供 `NOTE` 与 `RESOURCE` 两个大选项：NOTE 保留左右目录阅读，RESOURCE 使用无侧栏的文件资料库界面。
- 入口和资料库的主题切换使用同场景的 `public/static/xu-night-forest-v2.png`（夜景，山体原有暖光局部提亮）与 `public/static/xu-day-forest.png`（日景）；原始夜景保留在 `public/static/xu-night-forest.jfif` 便于对照。光影和卡片颜色随主题变化，偏好保存在浏览器本地。

## 墟 · AI Assistant

XU 提供可选的浏览器配套工具 [XU-AI-Assistant](https://github.com/Lucifer-cgl/XU-AI-Assistant)。它不是新的 AI 模型，也不是共享账号，而是在阅读 XU 时使用访客自己配置的 OpenAI 兼容文本模型和本机 Kokoro 的旁白工具。

- 在 XU 笔记页打开侧栏，自动识别当前课程、笔记和小节；
- 检索本课程的其他 Markdown 笔记，回答带可点击引用和 KaTeX 公式；
- 支持历史问答、回答缓存、阶段耗时显示，以及“仅当前笔记/整个课程”两种检索范围；
- 回答下方可以生成 3～5 个镜头的代码模板微动画，涉及坐标图的回答会优先画曲线和交点；支持本机 Kokoro 旁白、进度条、同步悬浮小窗和直接导出 MP4；
- 安装一次自动启动组件后，打开 XU 侧栏会在后台隐藏启动本地服务（不显示控制台），关闭 XU 页面或浏览器时自动停止；
- 文本模型可以保存多个并在任务分配里切换；文本模型需要访客自己的 API Key；语音合成默认使用本机 Kokoro，不需要 API Key，不可用时尝试文本模型的音频接口；
- 侧栏有独立的浅色/夜间配色，不跟随浏览器主题；
- 本地 Node 服务只监听本机，API Key、记录和缓存保存在访客自己的数据目录；XU 不增加后端、数据库或持续计算任务。

安装、更新、数据保存位置及常见问题见 XU 站内文章《墟 · AI Assistant：安装与使用》，源文件位于 [`content/自我介绍/墟-AI Assistant：安装与使用.md`](content/自我介绍/墟-AI%20Assistant：安装与使用.md)。最新发布包在 [GitHub Releases](https://github.com/Lucifer-cgl/XU-AI-Assistant/releases/latest) 的附件中。

## XU 本地文档工作台

XU 可以连接独立下载的 `XU-Office-Editor` 目录，把其中约 250 MiB 的 LibreOffice WebAssembly 运行组件作为本地文档引擎使用。大型组件不会进入 XU 仓库，也不会随公共知识库首屏加载。

- XU 继续负责公共资源、“我的资源”、公共/本地混合标签、右侧目录和书签；
- 用户选择文件夹时只建立目录索引，点击具体文件后才读取内容；
- PDF、Markdown、Word、Excel 和 PowerPoint 在 XU 中间区域使用无外壳工作台打开；
- 运行组件由用户下载一次并放在固定目录，后续由 XU 通过授权的本地目录句柄读取；
- 文档内容和运行组件都不会上传到 XU。

当前本地联调或正式使用时，在“我的资源”底部选择 `XU-Office-Editor/dist/` 运行目录即可，不要选择仓库根目录。正式下载说明同步写入站内文章《XU 本地文档工作台：安装与使用》。

## 本地预览

双击仓库根目录下的 `preview-local.cmd`，或运行 `npm run preview:local`，即可先生成与线上一致的 `dist`，再启动只供本机访问的静态预览页并自动打开浏览器。如果 `dist` 已经是最新产物、只想直接查看而不重新打包，双击 `preview-dist.cmd`（或运行 `npm run preview:dist`）即可直接预览现有 `dist`；缺少 `dist` 时会提示先用 `build-dist.cmd` 构建。`dist` 和临时内容目录都被 `.gitignore` 忽略，不会推送或发布到网页仓库；Office 编辑器运行包仍然保持在独立仓库中。

## 两块内容区域

XU 入口页明确分成两块：

- `NOTE` 对应 `content/`。Markdown 与 HTML 进入带左右目录的文章阅读器，参与全文搜索、文章目录和前后篇导航。
- `RESOURCE` 对应 `release-staging/`。PDF、TXT、Word、Excel、PowerPoint 等文件保留原文件夹层级，采用无左右侧栏的资料库界面，聚焦在线预览和单文件下载。XU 主要细分管理学院课程；需要跨学院资料时可前往 [鹭岛书阁](https://xmu.vintces.icu/) 补充查找。

两块区域只共享站点外壳，不混用展示逻辑，也不会为了打开笔记而下载 Release 大文件。

GitHub Release 的 PDF/TXT 附件默认可能强制下载。页面先读取 `public/release-mirrors.json`：其中 `bootstrap` 是随站点维护的基础线路，`sources` 是会持续更新的候选名单。候选地址只允许无账号、无端口的公网 HTTPS 地址；浏览器再用清单中固定的小型附件检测 GitHub 原地址是否可达，并测速候选线路。镜像只有在文件大小与 SHA-256 都正确时才会加入本机排序，结果缓存 30 分钟。开着代理、GitHub 可直连的访客会直接使用 GitHub，不会被强制绕到镜像；无法直连的访客才会自动选择可用加速线路。由于 GitHub 对浏览器跨域读取有限制，未经完整校验的直连可达结果只在当前页面使用，不写入长期缓存。实时名单不可用时仍可使用基础线路或上次七天内的成功结果，不会把名单中的地址直接当成可信下载源。

当前在线候选源使用 [weekoo2025/Ghproxy](https://github.com/weekoo2025/Ghproxy) 的每日更新名单，并同时提供 jsDelivr 与 GitHub Raw 两个读取入口。它只负责提供候选项，不能绕过上述本机实测与文件校验。增删来源或调整探测附件时，只需修改 `public/release-mirrors.json`，无需重新上传 Release 附件。

PDF/TXT 预览会按测速顺序逐条尝试，全部失败后再通过 `worker/index.js` 的受限同源入口读取；页面用 PDF.js 绘制 PDF（滚动时按需绘制后续页面），TXT 则解码为纯文本显示。PDF.js Worker 由 Vite 构建成普通 `.js`，避免部分国内静态托管把 `.mjs` 错误返回为二进制类型。超过 80 MB 的 PDF 不在浏览器内加载，可下载原文件；本地 Vite 预览使用相同逻辑。它不提供账号、数据库或通用文件代理。浏览资料库后点进文件，再返回资料库，会保留搜索词、展开的目录和滚动位置。

### Markdown

`.md` 文件由浏览器按需读取，经过 Marked 与 marked-katex-extension 一次解析，再由 DOMPurify 清理。统一主题负责中文排版、公式、三线表、代码块、图片和打印样式，并支持 Obsidian 风格提示框、`==重点高亮==`、任务清单以及由图片标题生成的图注。在线 NOTE 与“我的资源”中的本地 Markdown 共用这套渲染器。

适合需要持续维护、搜索和统一排版的课程笔记。本文目录按标题层级显示为可折叠树，支持目录内筛选，并会随阅读位置高亮当前章节；窄屏仍在左侧同一区域通过“笔记目录 / 本文目录”标签切换。

### 完整 HTML

`.html` 或 `.htm` 文件作为作者已经排版完成的独立页面直接发布，不强制套用 Markdown 阅读模板。

适合特殊可视化、独立专题页或已有完整设计的内容。构建阶段会拒绝危险脚本、内联事件、表单和不受控嵌入。

## 工作流程

```text
content/ 原始课程文件
        │
        ▼
scripts/build-content.mjs
├── 校验 Markdown 与 HTML
├── 复制原始内容到 public/content
├── 生成 catalog.json
├── 生成 search-index.json
└── 生成 downloads.json
        +
release-staging/ 原始文件夹层级
        │
        ▼
scripts/build-release-manifest.mjs
├── 计算 SHA-256 与扁平附件名
├── 生成树形 release-resources.json
└── Release 只上传各个独立文件
        │
        ▼
Vite 打包站点外壳、样式与自托管依赖
        │
        ▼
dist/ 静态产物
        │
        ▼
Cloudflare Workers Static Assets
        │
        ▼
访客浏览器按需阅读、搜索、打印与下载
```

## 仓库结构

```text
XU/
├── content/                     # 唯一的课程内容入口
│   ├── 某个分类/
│   │   └── 某门课程/
│   │       ├── course.json      # 可选：名称、说明、顺序
│   │       ├── 01-章节.md
│   │       ├── 02-专题.html
│   │       └── assets/          # 课程图片和附件
│   └── 自我介绍/
│       └── 知识库平台_PRD.md
├── 支持/                         # 首页品牌与支持素材
├── src/
│   ├── main.js                  # 路由、目录、搜索与阅读器
│   ├── download.js              # 浏览器端课程下载
│   ├── page.js                  # 按需触发浏览器打印
│   ├── styles.css               # 阅读主题、首页与三线表
│   └── print.css                # A4 打印规则
├── scripts/
│   ├── build-content.mjs        # 内容校验与清单生成
│   ├── build-release-manifest.mjs # Release 附件扫描、哈希与树形清单
├── release-staging/             # 本地暂存大文件，已忽略，不提交到仓库
├── release-resources.json       # 已发布附件的树形目录、地址与 SHA-256（需要提交）
├── release-archive.json         # 本地已下架附件索引，找回时按附件名定位（不提交）
├── release-hashes.json          # 本地哈希缓存，跳过未改动文件（不提交）
├── public/
│   ├── _headers                 # 缓存与安全响应头
│   ├── release-mirrors.json     # 基础镜像与在线候选名单来源
│   └── static/html-tools.js     # 独立 HTML 可使用的受控工具
├── .github/workflows/quality.yml
├── index.html
├── vite.config.js
├── wrangler.jsonc
└── package.json
```

`public/content/`、`public/generated/` 和 `dist/` 都是构建产物，已被 Git 忽略，不应手工编辑。`release-staging/` 也不会进入仓库；它只供发布脚本读取。

## 大文件 Release 发布

大文件不要直接放进 Git 仓库。把 PDF、DOCX、XLSX、PPTX 或 `XU-Office-DIST.zip` 按希望展示的文件夹层级放入本地 `release-staging/`，再由维护者在本机上传到长期固定的 `resources` Release。`push-release.cmd` 和 `scripts/publish-release.ps1` 是本地维护工具，不随仓库提交；访客和部署环境都不需要它们。

脚本会先扫描目录、计算 SHA-256、生成需要提交的 `release-resources.json`，再创建或更新 Release。Release 本身没有文件夹：新附件使用 `xu-路径哈希前16位-内容哈希前16位.扩展名`，仅含小写英文字母、数字、连字符和一个扩展名点；原始中文文件名和文件夹层级只保存在 JSON 中，供网页展示。已发布的旧附件继续沿用 GitHub 实际保存的名字，不会为了改名重新上传。

例如本地结构：

```text
release-staging/高数/试卷/高数期末.pdf
```

会得到：

```text
网页目录：高数 / 试卷 / 高数期末.pdf
Release：xu-0123456789abcdef-a1b2c3d4e5f67890.pdf（示意）
```

发布是可续传的：`release-resources.json` 中每条文件记录的 `uploaded` 就是发布标记。脚本先按内容哈希核对 GitHub 已有附件，上传成功并校验后立即保存标记和实际下载地址；中途失败后重跑，只处理未标记或内容已变化的文件。移动文件会更新逻辑路径，相同内容可复用远端附件；删除本地文件后重新扫描，其目录条目和标记会一起消失，但不会自动删除 Release 中的旧附件，避免断开历史链接。0 字节文件、非法扩展名和新附件名冲突会在上传前报错。

新增或修改几个文件时，脚本只上传这几个：先按内容 SHA-256 与 Release 已有附件比对，命中就直接复用远端地址，不会重传全部资料。扫描默认按“路径 + 大小 + 修改时间”复用本地的 `release-hashes.json`，只有新增或改动过的文件才重新计算哈希；需要强制全量重算时加 `-NoCache` 或设置 `XU_RELEASE_NO_CACHE=1`。

删除本地文件或替换内容属于“软下架”：清单不再引用该附件，但 Release 里的原文件保留，脚本把它的原始路径、附件名、SHA-256、大小和原因（`deleted` 或 `replaced`）写进本地的 `release-archive.json`。这份索引已忽略、不进入仓库，只在本机用于将来找回——需要某份下架资料时按 `assetName` 直接下载即可，不必把 Release 里的全部附件重新下载比对；因为名单不公开，也不会把已下架的资料清单暴露出去。若确实要让附件本体失效，仍要手工执行 `gh release delete-asset`。

为防止误操作，`release-staging/` 意外为空而已提交清单里仍有条目时，生成步骤会直接报错并保留原清单；确认要清空必须显式设置 `XU_ALLOW_EMPTY=1`（或加 `-AllowEmpty`）。发布目标 Tag 变化时同样会先提示确认——换 Tag 等于换下载地址，清单里所有附件都会失去发布标记并整套重传，确认继续时加 `-AllowRetag`。

GitHub 的 Release 页面还会把自动生成的 `Source code (zip)` 和 `Source code (tar.gz)` 算进页面显示的总数；它们不是 `release-staging/` 上传的资料。实际资料数量以 `release-resources.json` 和 Release API 的附件列表为准。

网页构建时会把已提交清单复制到静态产物；部署机没有 `release-staging/` 时沿用已提交清单，本地目录存在但为空而已提交清单仍有条目时则拒绝覆盖，避免误清空资料库。访客不需要安装 Git、Node 或 GitHub CLI，网页首屏只加载索引，不下载全部资料。

如果希望一键完成“上传 Release → 更新目录 → 提交并推送”，在仓库根目录运行 `push-release.cmd`。它会先执行 Release 发布脚本，再提交 `release-resources.json`、界面和发布逻辑相关变化。该脚本是本地维护工具，不进入仓库。

如果暂时只想本地检查目录，不上传 Release，可运行：

```bash
npm run release:manifest
```

未标记为已上传的文件即使设置了 `XU_RELEASE_BASE_URL`，下载地址仍留空，网页显示“等待发布”；成功发布后才写入真实地址。后续本地扫描会保留内容未变化且发布目标相同的标记，移除已删除文件的记录，并把被移除的附件写入本地下架索引 `release-archive.json`。

想先确认这次会传哪些文件、又不想改动任何东西，可运行演练模式：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\publish-release.ps1 -DryRun
```

它会完成扫描、读取 Release 附件列表并列出待上传清单，然后直接退出，既不修改 `release-resources.json`，也不上传任何文件。

## 添加一门课程

1. 在 `content/` 下创建有意义的目录层级。
2. 放入 Markdown、HTML、图片或其他需要随课程下载的原始附件。
3. 可选创建 `course.json`：

```json
{
  "name": "财务管理 A",
  "description": "课程复习笔记与例题",
  "order": 10
}
```

4. 运行 `npm run build`。
5. 检查阅读、公式、表格、搜索和打印效果。
6. 提交并推送；Cloudflare 会自动重新构建。

不需要手工修改首页课程卡片、左侧目录或搜索索引。

## 内容规范

### Markdown

- AI 从课件、PDF、Word 或扫描资料整理课程笔记前，必须先阅读 [`content/课件与PDF笔记提炼规范.md`](content/课件与PDF笔记提炼规范.md)，再读取目标课程的现有笔记。
- 主要供 AI 执行任务的说明文档可使用头信息 `audience: ai`。位于 `content/` 根目录的这类文件会作为独立文章直接显示，不会被伪装成“未分类”文件夹。
- 每篇文章必须且只能有一个一级标题。
- 标题层级不得跳级。
- 行内公式使用 `$...$`，独立公式使用 `$$...$$`。
- 表格使用标准 Markdown 表格语法，网页统一渲染为三线表。
- 提示框使用 `> [!important] 标题` 等 Obsidian 风格语法；重点可用 `==内容==`，但应克制使用。
- 图片标题会显示为图注，例如 `![替代文字](https://example.com/image.webp "图 1｜来源与许可")`。
- 图片必须提供替代文本，并遵守自我介绍中的外链图片、来源和版权规则。
- 外部链接使用 HTTPS。
- 文件名前可使用两位或三位数字控制自然排序。
- 公式、普通段落和数据表不要用截图替代。

### HTML

- HTML 会作为独立页面发布。
- 不允许自定义脚本、内联事件属性、`javascript:` 链接、表单、iframe、object 或 embed。
- 如确需脚本，只能引用仓库提供的 `/static/html-tools.js`。
- 不要依赖运行时第三方 CDN，以免外部服务失效导致页面不可用。

## 本地开发

需要 Node.js 22 或兼容版本。

```bash
npm ci
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

常用命令：

| 命令 | 用途 |
|---|---|
| `npm run content:build` | 校验内容并生成四份静态清单 |
| `npm run release:manifest` | 扫描 `release-staging/` 并生成 Release 附件清单 |
| `npm run dev` | 生成内容后启动本地开发服务器 |
| `npm run build` | 生成 `dist/` 正式静态站点 |
| `npm run preview` | 本地预览正式构建结果 |
| `npm run preview:dist` | 不重新打包，直接本地预览现有 `dist/` |

正式构建不输出 source map；它们不参与线上运行，关闭后可减小 `dist/` 和静态托管上传体积。开发时仍可使用 Vite 开发服务器定位源码问题。

## 为什么足够轻量

| 策略 | 结果 |
|---|---|
| 原生 JavaScript + Vite | 没有 React、Vue 等运行时框架 |
| 文章按需请求 | 首页不会下载所有课程正文 |
| 搜索索引构建时生成 | 浏览器不遍历远程仓库 |
| 公式单次解析 | 不进行“保护公式—解析正文—再次解析公式”的重复流程 |
| 打印使用浏览器原生能力 | 没有 Paged.js，也没有服务端 PDF |
| 批量下载由浏览器完成 | 没有 JSZip、服务端压缩包或临时文件 |
| 指纹静态资源长期缓存 | 重复访问减少传输 |
| 核心依赖随站点发布 | 不依赖运行时第三方 CDN |

运行时依赖只有：

- `marked`：Markdown 解析；
- `marked-katex-extension`：在同一次 Markdown 解析中识别公式；
- `katex`：公式排版；
- `dompurify`：HTML 安全清理。

构建工具只有 Vite 与 Wrangler。

## 下载策略

## 本地 Office 文档工作台

XU 的“我的资源”支持连接独立的本地 Office 编辑器仓库：

- Office 运行包目录：[XU-Office-Editor/dist](https://github.com/Lucifer-cgl/XU-Office-Editor/tree/main/dist)
- 下载发行包：[下载 XU-Office-Editor](https://github.com/Lucifer-cgl/XU-Office-Editor/archive/refs/heads/main.zip)（解压后只使用其中的 `dist/` 文件夹）
- XU 在线入口：[xu.lucifer-cgl.workers.dev](https://xu.lucifer-cgl.workers.dev/)
- Office 独立打开：下载并解压后，进入 `dist/`，双击其中的 `start.cmd`，即可不经过 XU 单独打开文档工作台。

下载并解压 `XU-Office-Editor` 后，只需在 XU 左侧“我的资源”底部选择解压出来的 `dist/` 文件夹，不要选择仓库根目录。首次连接需要授权该文件夹；以后 XU 会从本地 `dist/` 文件夹加载 Office 运行组件，不需要每次重新下载，也不会把 Office 大型运行文件打包进 XU 仓库。国内镜像发布后会在此处补充 Gitee 下载链接。

课程下载入口位于左侧目录每门课程右侧的“⋯”。

- 下载的是仓库中原始文件，不是转化后的 HTML 或 PDF。
- 清单只保存路径、大小和课程归属，不保存压缩包。
- 默认每批最多 50 个文件、100 MiB。
- 能完整放入批次的课程不会被拆散；只有单门课程自身超限时才拆分。
- 桌面端最多并发 3 个文件，移动端最多并发 2 个文件。
- 文件通过响应流直接写入访客选择的目录，并保留原层级。
- Chrome 和 Edge 可选择目录批量保存；不支持目录 API 的浏览器会显示原文件下载链接。

## 打印与 PDF

点击文章中的“A4 / PDF”后，站点才按需加载打印样式并调用浏览器打印对话框。

- 默认 A4；
- 每页顶部重复显示“墟 · XU 开源知识库 / 首页 / 课程路径 / 文档标题”；
- 页码由 CSS 页边距规则生成；
- 公式、图片、引用和代码块尽量避免跨页；
- 表格允许分页并重复表头；
- 导航、按钮和无障碍跳转入口不会进入打印内容。

不同浏览器和字体环境可能造成少量分页差异，推荐使用最新版 Edge 或 Chrome。

## 部署

- Worker 名称：`xu`
- 生产分支：`main`
- 构建命令：`npm run build`
- 部署命令：`npx wrangler deploy`
- 静态目录：`dist/`
- Cloudflare 主站：<https://xu.lucifer-cgl.workers.dev/>
- 国内入口：<https://lucifer.gicp.fun/>

GitHub Actions 会在 push 和 pull request 时执行 `npm ci` 与 `npm run build`。Cloudflare 的 Git 集成会在 `main` 推送后自动构建并部署。

国内入口使用花生壳/贝锐静态托管，优点是中国大陆直连更友好、不要求访客配置网络代理；缺点是目前不具备与 GitHub 的自动部署链路，需要维护者本地生成 `dist/` 后手动上传，因此可能存在数小时到数天的内容滞后。AI Assistant 已同时支持两个入口，功能使用方式一致。

## 参与协作

### 只贡献课程内容

1. Fork 仓库并创建分支。
2. 只修改 `content/` 下的课程文件。
3. 本地运行 `npm ci` 和 `npm run build`。
4. 确认构建没有内容校验错误。
5. 提交 Pull Request，并说明课程来源、主要变化和图片版权情况。

### 修改平台功能

除上述步骤外，请说明：

- 修改解决了什么问题；
- 是否改变内容格式或目录规则；
- 是否增加新的运行时依赖；
- 对桌面端、移动端、打印和下载的影响；
- 如何回归验证。

交流与缺陷统一放在 [GitHub Issues](https://github.com/Lucifer-cgl/XU/issues)，避免为了评论功能引入后端。

课程投稿、来源声明、默认非商业共享与 Fork 复用的具体约定，见 [开放投稿、版权与复用说明](content/自我介绍/开放投稿、版权与复用说明.md)。

## 边界

- 不提供账号、在线编辑、服务端评论、支付或数据库。
- 不提供服务端 PDF、Word 或 ZIP 生成。
- 不承诺所有浏览器的 PDF 分页完全一致。
- Git 历史仍会保留已提交的大文件，应控制图片体积并避免上传临时文件。
- 公开仓库不应包含密钥、个人隐私或无权分发的资料。

更完整的产品、架构和验收说明见 [知识库平台 PRD](content/自我介绍/知识库平台_PRD.md)。
