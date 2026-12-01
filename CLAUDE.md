# USWOO 新官网 — 给 Claude 的项目说明

Nuxt 4 + Vue 3（SSR、TypeScript 严格模式、pnpm、Node 22）。这是**公开仓库**：不要提交服务器地址、内网地址、凭据、未公开的客户信息。

## 你在这个仓库里能做什么

- 改页面的版式、样式、交互（`app/`）。
- 通过 PR 合并到 `main`，自动发布到测试站。**发布步骤见 `.claude/skills/deploy/SKILL.md`，用户说"发布""部署"时按它做。**

不能做、也不要尝试：登录服务器、改接口或后端、发布正式站 uswoo.com（由负责人另外手动发布）。

## 内容与 CMS

访客看到的所有文案、图片、数字、SEO 标题最终都来自 CMS（Vectra →「美窝房产CMS」），这是发布版本的基线。

**分工**：前端同事改版式、加页面时，**可以先把新内容写在代码里并推送到 `main`**（新文案、示例数据、占位图片都可以），不需要等 CMS 里有对应字段。把这些内容迁进 CMS、让代码改读 CMS，由负责人这边根据推送上来的最新代码统一完成，前端同事不用自己做，也不用为此改接口或后端。

为了让后面的迁移好做，先写在代码里的内容请这样放：

- 成组的资料（楼盘、列表、示例数据）放进单独的文件，例如 `app/utils/xxx.ts`，文件开头用注释写明这是临时内容、哪些是占位或未核实的资料。
- 零散文案用 `tx("English")`，中文加到 `app/locales/ui/*.zh.ts`，不要把中英文直接拼在模板里。
- 图片放在 `public/` 下自己的目录里。
- 已经在 CMS 里的内容不要再在代码里另写一份；改这类内容请直接在 CMS 里改。

下面是已经迁进 CMS 的内容的读取方式，也是迁移完成后代码的样子：

```ts
const { c, ch, img, raw, list } = await usePageContent("home"); // 页面键见下表
c("hero.sub")                 // 纯文字（按当前语言）
ch("hero.title")              // 给 v-html 用，只保留少量内联标记
img("hero.poster")            // 图片地址
raw<number>("stats.0.value")  // 数字、链接等
list("help.cards")            // 列表下标，配合 v-for
on("help")                    // 区块是否展示（CMS 里 help.show 不为 false）
```

- **每个区块都要能在 CMS 里隐藏**：页面上的每个 `<section>` 写成 `<section v-if="on('区块键')">`，区块键就是它在 CMS 内容里的顶层字段名。新增区块时照此处理，并保证区块不存在时页面脚本不报错。

- **区块序号不放进 CMS**：标题旁的 01、02…… 用 `useBlockNumbers(区块键列表, on)` 按实际展示的区块自动编号，隐藏区块后不跳号。新增带序号的区块时把它的键加进列表。

- **首页区块底色自动交替**：首屏之后的区块按实际展示的顺序白底（`band-paper`）、浅灰底（`band-raised`）交替，用 `HomeView.vue` 里的 `band(区块键)`，不要给区块写死底色类名。新增区块时把它的键加进 `BLOCKS`。
- **独家楼盘**在 CMS「房源页」（`listings`）的 `buildings.items` 列表里，每一项是一栋楼（网址 `slug`、所属地区 `region`、封面、相册、起租价、介绍 `description`、设施 `amenities` 等）；用 `useBuildings()` 取，用 `buildingsFor(全部楼盘, 地区)` 决定某个页面展示哪些（标了 `regionOnly` 的楼盘只在所属地区的页面出现）。现有楼盘的资料在 CMS 里改；新增楼盘可以直接在 CMS 里录，也可以按上面的分工先写在代码里。
- **按地区不同的内容不用在代码里写判断**（例如「纽约以外的城市标题换一个说法」「某个城市排在前面」）：九个页面都能按地区配置，给该地区单独设置对应字段即可；顺序这类设置放进 CMS（如全站城市顺序在「全站通用」的 `settings.cityOrder`，`useRegions()` 已按它排好；纽约、洛杉矶的街区筛选在各自地区的房源页 `filters.areaOrder`）。
- 图表、统计、分布最终用真实数据计算；为了看版式先放的示意数据请在注释里标明，迁移时会换成真实数据。

- 全站通用内容（站点名称、logo、favicon、导航、页脚、AI 浮窗文案）用 `await useSite()`，用法相同；联系电话、邮箱和二维码在全站通用的 `contact` 里，用 `useContactInfo()` 和 `<ContactQr />`。
- **CMS 里的实时预览依赖这些函数**：编辑器把官网内嵌进去预览时，`c()` / `ch()` 返回的文字末尾带一段看不见的标记、`img()` 的地址带 `#cms=` 片段，点页面上的内容才能定位到字段（见 `app/composables/useCmsEdit.ts`）。所以页面上的文字和图片一定要经过这几个函数直接输出；不要拿它们的返回值做相等比较、当 `key` 或拼进别的地址里——需要原始值时用 `raw()`。
- 不是内容、而是页面行为的开关放在 `settings` 下，例如首页的 `settings.fullpageSnap`（整屏吸附 + 平滑滚动，可按地区开关，实现在 `app/composables/useFullpageSnap.ts`）。
- 同一个区块有几种版式可选时，把选择放在该区块自己的字段里，例如首页的 `help.layout`（`image` 大图卡片、`text` 无图、`compact` 小图加文字，各地区自选）。代码里只认列出的取值，其余按默认版式处理；新增取值时同时告诉后端同事，CMS 编辑器的下拉选项在 Vectra 前端里登记。
- 读取 CMS 字段的代码发布之前，字段要先在 CMS 里填好中英文：字段没填时页面上是空的，不会有兜底。（这一步由负责人这边在迁移时完成。）
- 迁移之后，长期留在代码里的只有功能性的界面文字：表单校验与提交状态、加载状态、无障碍标签、筛选控件、单位与日期格式（`tx("English")`，中文在 `app/locales/ui/*.zh.ts`）。
- `seed/` 是最初导入 CMS 的那份内容，仅作记录，改它不会改变网站。

| CMS 页面键 | 内容 |
|---|---|
| `home`、`services`、`about`、`partners`、`contact` | 首页、Services、About、Partners、Contact（`/{region}/contact` 与 `/contact`） |
| `listings`、`press`、`city-guides` | 这三类页面上的固定文案（列表条目来自各自的内容表） |
| `site` | 全站通用：站点名称、logo、favicon、导航、页脚、默认分享图 |

九个页面都有一份全站默认，并且**都可以按地区配置**：`usePageContent("home", region)`，接口把该地区的内容盖在全站默认之上返回（`page.resolvedFrom` 为 `"region"` 或 `"global"`）。地区页一律把地区传进去，不带地区的页面和详情页用全站默认。`useSite()` 在带地区的网址上自动取该地区的版本；站点名称、favicon、默认分享图固定用全站默认（`useSite({ global: true })`）。

## 其他约定

- **数据只读公开接口** `https://uswoo.com/api/uswoo/public/*`，用 `useApi()`；返回类型在 `shared/types/api.ts`，跟着后端的实际返回走，不要单方面修改。需要接口变化时让用户把需求提给后端同事。
- **路由**：英文无前缀，中文在 `/zh`。分地区的页面在 `app/pages/[region]/`（地区首页是 `/{region}`），与不带地区的页面共用 `app/components/views/` 里的同一个组件。地区列表来自 `useRegions()`，不要在代码里写死地区。
- **样式**：`app/assets/css/pages/<页面>.css` 由设计稿生成（`pnpm extract`），不要手改；补充样式写在同名的 `.extra.css`。所有选择器限定在 `.pg-<页面>` 之下。
- **SEO**：每个页面调用一次 `usePageSeo()`，标题、描述、关键词取自该页面在 CMS 里的 `seo` 字段。
- **服务端渲染**：内容必须在服务端输出；`window`、`document` 只在 `onMounted` 里用。页面输出不能包含访客相关的内容（整页会被缓存）。
- **注释**用简体中文，说明"为什么"。
- 提交前：`pnpm typecheck` 和 `pnpm build` 都要通过。

## 本地开发

```bash
pnpm install
```

```bash
pnpm dev
```

本地直接读线上的公开接口（只读），不需要任何凭证。联系表单在本地提交会真的写入一条标记为"测试"的咨询记录，测试时请写明是测试。

更多背景见 `README.md` 与 `docs/refactor-plan.md`。
