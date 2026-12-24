# GitHub 风格 Hexo 主题（hexo-theme-github）

把站点 [a.432600.xyz](https://a.432600.xyz)（原 Halo 主题 `halo-theme-github` 的静态化版本）的界面与功能，移植成可独立使用的 **Hexo 主题**。

界面、配色、图标、贡献图、标签云、角色墙、页脚顺序等与静态站点保持一致；所有依赖后端的数据，改成由主题在构建时生成的静态 JSON 提供，因此**不需要任何后端服务**。

> 本仓库只有主题本体，与站点仓库 / Hugo 版主题各自独立：
> - 站点（Halo 静态化版，a.432600.xyz 的源码）：[`blog`](https://github.com/xgnw/blog)
> - Hugo 版主题：[`hugo-theme-github`](https://github.com/xgnw/hugo-theme-github)

## 安装到 Hexo 主题目录

```bash
# 方式一：git clone 到站点 themes 目录
git clone https://github.com/xgnw/hexo-theme-github themes/hexo-theme-github

# 方式二：submodule
git submodule add https://github.com/xgnw/hexo-theme-github themes/hexo-theme-github
```

也可以直接下载本仓库的 zip，解压后把目录改名为 `themes/hexo-theme-github`。

## 配套图形客户端（推荐）

不想敲命令的话，可以配一个桌面客户端来写文章、改配置、一键构建发布：

- **[HexoHub](https://github.com/forever218/HexoHub)** —— 开源的 Hexo 桌面管理端，Tauri 框架发行版安装包只有几 MB，安装后二十来兆。文章增删改、主题配置、构建与部署都能在界面里完成，适合日常写作。
- 本站另有一个自用的 Tauri 客户端 **星阁 / Xignew**（源码在 [`blog`](https://github.com/xgnw/blog) 仓库的 `desktop-tauri/`），只针对本站的 `content/` 数据结构，不通用，仅供参考。

> 主题本身不依赖任何客户端，命令行 `hexo generate` 一样能出站。


## 特点

- GitHub 风格的三栏布局：顶栏 + 左侧个人信息栏 + 右侧内容区
- 顶栏菜单、图标、文章计数、站点搜索、时钟 / 天气、亮暗主题切换
- 首页：最新文章卡片 + 过去一年贡献图 + 站点动态时间线
- 归档页：关键词搜索 + 分类 / 标签 / 排序筛选 + 分页
- 标签页 / 分类页 / 标签与分类的详情列表页
- 文章页：封面头图、目录式排版、标签、上下篇、右侧浮动操作按钮
- 角色墙页面（数据放在 `source/characters/data.json`）
- 页脚组件可按配置调整先后顺序，支持备案号、云服务商、建站时长计时
- 404 页面居中版式
- 构建时自动生成 `/data/content.json` 与 `/data/search-index.json` 两个静态数据接口

## 安装

主题目录放到 Hexo 站点根目录的 `themes/hexo-theme-github`，然后编辑站点 `_config.yml`：

```yaml
theme: hexo-theme-github
```

站点根目录 `_config.yml` 里还需要注意：

```yaml
# 主题的静态数据接口用的是 /data/ 目录，别被文章永久链接占用
permalink: :slug.html   # 推荐：/xxx.html，和静态站的文件结构一致
```

安装依赖（如果还没装）：

```bash
npm install hexo hexo-renderer-ejs hexo-renderer-marked
```

> EJS 渲染器是**必需**的（主题模板全部是 `.ejs`）。

## 站点 `_config.yml` 需要配合的两项

| 配置 | 值 | 原因 |
| --- | --- | --- |
| `highlight.enable` | `false` | 主题 CSS 按 GitHub 风格处理裸 `<pre><code>`；开启 Hexo 高亮会多出 `table.gutter` 行号列，代码块会显示成两格错位 |
| `permalink` | `:slug.html` | 生成 `/xxx.html`；目录式 `posts/:slug/` 也兼容，主题按 Hexo 实际路径出链接 |

主题自带 `scripts/compat.js`，会在启动时尝试把 `highlight.enable` 关掉、`syntax_highlighter` 置空；如果你的站点其它地方依赖高亮，请在站点配置里显式关掉它。另外主题附带的 `source/css/extra.css` 也把 `figure.highlight` 压平成单块代码样式，双保险。

## 主题配置

所有可调项都在 `themes/hexo-theme-github/_config.yml` 里，注释齐全。常用的几组：

### 导航菜单

```yaml
menu:
  - name: 首页
    path: /
  - name: 文章
    path: /archives/
  - name: 标签
    path: /tags/
  - name: 分类
    path: /categories/
  - name: 角色
    path: /characters/
    icon: octicon:people-16   # 留空则按 path 自动匹配默认图标
  - name: 关于
    path: /about/
```

- 图标用 [Iconify](https://iconify.design/) 名称（`octicon:*`、`solar:*`、`lucide:*` 等），`local-icons.js` 已内置一份离线图标集，无需联网。
- `menu_show_post_count: true` 时「文章」菜单右侧显示文章数。
- `icons.custom` 可以按 path 精确覆盖图标：

```yaml
icons:
  custom:
    - path: /characters
      icon: octicon:people-16
```

### 页脚顺序

```yaml
footer:
  order: [copyright, halo, records, provider, runtime]
```

可选值：`copyright`（版权）、`halo`（由 XXX 驱动）、`records`（ICP / 公安备案）、`provider`（云服务商）、`runtime`（已运行时长）。数组顺序就是页面从左到右的顺序，删掉某项即不显示。

`site_start_time` 填 `2024-01-01T00:00:00+08:00` 这类时间，页脚会实时计算「已运行 x 天 x 时 x 分 x 秒」。

> 注意：如果换了顺序但页面没变化，请确认没被浏览器缓存，或 `hexo clean && hexo generate` 重新生成。

### 侧边栏

```yaml
sidebar:
  show_tags: true
  tag_animation: globe     # globe（3D 球）| cloud | none
  tag_limit: 40
  show_categories: true
  category_limit: 20
  love:
    enabled: true
    start_date: 2020-01-01
    person_one_name: 我
    person_one_avatar: /images/me.jpg
    person_two_name: 你
    person_two_avatar: /images/you.jpg
```

### 站点路牌（左侧栏）

侧栏「更多信息」区第一块是站点路牌：蓝色牌头 + 西 / 东 箭头循环切换站点，样式与「恩爱计时 / 站点标签 / 站点分类」同一套分区块。数据在 `_config.yml` 里改：

```yaml
sidebar:
  signpost:
    enabled: true
    locations:
      - text: 我在武汉很想你        # 牌头大字
        name: 爸比娃娃的自留地      # 站点名
        sub: 主站 · 记录生活灵感    # 副标题，留空不显示
        url: https://888333.xyz/    # 留空则整条不可点
        avatar: ''                  # 小头像，留空不显示
```

列表第一项是默认显示的站点，点「东」按列表顺序往后切。

### 侧栏社交图标

头像名字下方是一排 28×28 的社交图标（`.profile-social`），悬停显示名称、变主题蓝并带浅灰底。配置在 `_config.yml` 的 `profile.social`：

```yaml
profile:
  social:
    - { icon: octicon:mark-github-16, label: GitHub, url: 'https://github.com/xgnw' }
    - { icon: octicon:mail-16, label: 邮箱, url: 'mailto:you@example.com' }
    - { icon: octicon:rss-16, label: RSS, url: '/atom.xml' }
```

`icon` 必须是离线图标包内已有的名字，`http(s)` 链接会新窗口打开。原来是 `profile.meta` 文字行，现已由社交图标行取代。
### 评论

默认关闭。内置两种接法：

```yaml
comments:
  enabled: true
  provider: giscus          # giscus | builtin
  repo: 用户名/仓库
  repo_id: R_xxx
  category: Announcements
  category_id: DIC_xxx
  mapping: pathname
  lang: zh-CN
```

- `giscus`：纯前端、免费，按 GitHub Discussions 存评论。
- `builtin`：原站点用 Cloudflare Functions 的 `/api/comments`，Hexo 是纯静态，**没有这个后端**，选它只会显示提示文案。

### 角色墙

在站点 `source/characters/data.json` 放数据（主题自带一份空数组占位）：

```json
[
  { "name": "C.C.", "from": "CODE GEASS", "avatar": "/characters/avatars/cc.png" }
]
```

头像文件放 `source/characters/avatars/`。`wiki` 字段可选，不填则按 `characters.wiki_base + 名字` 生成萌娘百科链接。

## 静态数据接口（重要）

原站点的前端是纯静态 JS，它把所有 `/apis/...` 请求拦截并转发到两个 JSON。主题用自带的 generator 在构建时生成它们：

| 文件 | 内容 |
| --- | --- |
| `/data/content.json` | `site`、`posts`、`tags`、`categories`、`moments`、`photos`、`singlePages` |
| `/data/search-index.json` | 搜索索引：`title` / `permalink` / `description` / `content` / `categories` / `tags` |

贡献图、标签云、分类列表、站点动态、站内搜索都读这两个文件。**不要**把 `source/data/` 目录占用来放别的东西，否则会冲突。

想补充「瞬间」「图库」，在站点 `source/_data/moments.yml`、`source/_data/photos.yml` 按下面结构写（对应 `content.json` 的 `moments` / `photos`）：

```yaml
# moments.yml
- id: m1
  date: 2026-12-18T09:00:00+08:00
  content: 看人之短，天下无一可交之人。
  upvote: 0

# photos.yml
- name: 相册一
  slug: album-1
  date: 2026-12-01T00:00:00+08:00
  photos:
    - url: /images/a.jpg
      name: 第一张
      description: 说明
```

## 页面与目录约定

主题带了自己的 generator，**不需要** `hexo-generator-index / archive / tag / category` 插件：

| 路径 | 说明 |
| --- | --- |
| `/` | 首页（最新文章 + 贡献图 + 站点动态） |
| `/archives/`、`/archives/page/2/` | 归档列表（自带筛选、搜索、分页） |
| `/tags/`、`/categories/` | 标签 / 分类总览 |
| `/tags/xxx/`、`/categories/xxx/` | 标签 / 分类详情 |
| `/characters/` | 角色墙 |
| `/404.html` | 404 页面 |
| `/data/*.json` | 静态数据接口 |

「关于」页就是普通的 Hexo page：`hexo new page about`，正文写自我介绍即可；若想套用原站点的 about 版式，在页面 front-matter 里写 `layout: about`。

## 与 Halo 版的差异

| 项目 | Halo 静态站 | 本 Hexo 主题 |
| --- | --- | --- |
| 数据来源 | 构建期从 Halo API 拉取后写 JSON | Hexo generator 从本地文章生成 JSON |
| 评论 | Cloudflare Functions `/api/comments` | giscus，或关闭 |
| 浏览量 | Cloudflare Functions `/api/visit` | 占位 0（纯静态无计数后端） |
| 文章摘要 | 构建脚本截取 120 字 | `gh_excerpt` 助手截取，规则一致 |
| 页脚顺序 | `site.yaml` 的 `footer.order` | `_config.yml` 的 `footer.order` |
| 代码高亮 | 构建期 marked + 自定义样式 | 建议关闭 Hexo 高亮，主题 CSS 已被 `extra.css` 兜底 |

## 目录结构

```
hexo-theme-github/
├── _config.yml          主题配置
├── package.json         仅声明 commonjs，避免被上层 "type": "module" 影响
├── layout/
│   ├── layout.ejs       全局外壳
│   ├── index.ejs        首页
│   ├── post.ejs         文章页
│   ├── page.ejs         普通页面
│   ├── archives.ejs     归档
│   ├── tags.ejs / tag.ejs
│   ├── categories.ejs / category.ejs
│   ├── characters.ejs   角色墙
│   ├── 404.ejs
│   └── partials/        head / header / sidebar / footer / post-card / comments
├── scripts/
│   ├── helpers.js       gh_menu / gh_excerpt / gh_date / gh_footer 等助手
│   ├── generators.js    列表页、角色墙、404、/data/*.json
│   ├── compat.js        关闭 Hexo 自带代码高亮
│   └── lib/utils.js     纯函数
└── source/
    ├── css/main.css     站点样式（与原站一致）
    ├── css/extra.css    Hexo 适配样式
    ├── js/*.js          前端脚本（含 chunks、local-icons.js）
    ├── characters/      角色墙脚本 + data.json 占位
    └── avatar.svg       默认头像
```

## 常见问题

**页面没有样式 / 图标变成空方块**：静态资源没生成，确认 `hexo generate` 输出里有 `css/main.css` 与 `js/main.js`。

**贡献图一直显示「正在加载贡献图…」**：说明 `/data/content.json` 没请求到，检查 `public/data/content.json` 是否存在、有没有被部署平台的 SPA 重写规则吃掉。

**「关于」页显示成文章样式**：页面 front-matter 加 `layout: about`。

**代码块还是两列**：站点 `_config.yml` 里 `highlight.enable: false`，再 `hexo clean`。

**图标是离线包**：`local-icons.js` 里内置了一份固定图标集（octicon / solar / lucide / mingcute / lineicons / ri / tabler / material-symbols 等共 14 个集合）。菜单、侧栏、页脚能引用的图标必须在这份集合里，写一个不存在的名字会显示成空白（例如 `octicon:file-directory-16` 原先就不在包里，已补上）。要用新图标，把它的 body path 追加进 `local-icons.js` 里 `DATA.<集合>.icons` 即可，不需要联网。
