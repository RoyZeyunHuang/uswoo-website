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
- **楼盘和成条的记录是实体，不在页面 JSON 里**：楼盘、街区、设施、楼盘分组、开发商、办公室在 CMS 里各有自己的管理页（「新官网楼盘」以及同组的几个页面），逐条新建、编辑、发布，官网读它们各自的公开接口，返回类型在 `shared/types/api.ts`：
  - 楼盘（`app/composables/useBuildings.ts`）：楼盘有九百多栋，**每个页面只取自己要展示的，不要取全部楼盘**。房源页用 `fetchBuildingBrowse()`（`/buildings?view=browse`），筛选、分组（独家 / 本季热门 / 公寓合集）和翻页都由后端做，一次只拿一页卡片；首页精选、详情页的“更多楼盘”用 `useBuildingCards({ region, limit, exclude })`；AI 助手用 `fetchBuildingCards()` 按标识取；楼盘详情页单独取这一栋的完整资料（`/buildings/{slug}`）。卡片用的值用 `useBuildingFields()`。户型、起租价、最多卧室和卫浴由后端按户型算好，户型可以跟随内部房源自动更新；独家、Hi City、街区、设施、SEO 都是楼盘自己的字段。示例楼盘（`isSample`）照常展示但不被收录。改过网址的楼盘，旧网址由接口给出 `redirect`，页面 301 过去。房源页要新增筛选条件时，把需求提给后端同事。
  - 其他实体在 `app/composables/useEntities.ts`：房源页街区筛选 `useFilterAreas(地区)`（`/areas`），设施筛选 `useFilterAmenities()`（`/amenities`，按楼盘的 `amenityKeys` 匹配），分组 `useCollections(地区?)`（`/collections`），Partners 页 logo 墙 `useDevelopers()`（`/developers`），页脚办公室 `useFooterOffices()`（`/offices`）。城市指南的片区卡片也读 `/areas`。
  - 这些内容不要再写回页面 JSON 或代码里的列表；新增楼盘直接在 CMS 里录，也可以按上面的分工先把资料写在代码里，由负责人这边录入。需要实体增加字段时，把需求提给后端同事。
  - CMS 里的楼盘编辑抽屉有实时预览，用的是 `app/pages/cms-preview.vue`（只渲染编辑器送来的草稿，不读接口，不收录）；`BuildingView` 在编辑状态下给楼盘字段带标记，改楼盘页时保留这些标记。
- **按地区不同的内容不用在代码里写判断**（例如「纽约以外的城市标题换一个说法」）：九个页面都能按地区配置，给该地区单独设置对应字段即可。顺序这类设置也在 CMS 里：城市顺序是 CMS「地区」里的排序，`useRegions()` 按接口返回的顺序给出；街区筛选的街区和顺序在「街区」管理页里设置（勾选是否出现在楼盘筛选、是否另起一组）。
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
| `careers` | 加入我们（`/careers` 与 `/{region}/careers`）；职位与部门不在页面 JSON 里，读公开接口 `/careers`（旧官网的职位表，纽约、波士顿页只有本城市），申请先传简历（`/careers/resume`）再提交（`/careers/apply`），进 CMS「招聘 → 入职申请」 |
| `site` | 全站通用：站点名称、logo、favicon、导航、页脚、默认分享图 |

十个页面都有一份全站默认，并且**都可以按地区配置**：`usePageContent("home", region)`，接口把该地区的内容盖在全站默认之上返回（`page.resolvedFrom` 为 `"region"` 或 `"global"`）。地区页一律把地区传进去，不带地区的页面和详情页用全站默认。`useSite()` 在带地区的网址上自动取该地区的版本；站点名称、favicon、默认分享图固定用全站默认（`useSite({ global: true })`）。

## 其他约定

- **数据只读公开接口** `https://uswoo.com/api/uswoo/public/*`，用 `useApi()`；返回类型在 `shared/types/api.ts`，跟着后端的实际返回走，不要单方面修改。需要接口变化时让用户把需求提给后端同事。
- **留资与联系方式都进线索收集**（CMS「新官网咨询」）：表单提交用 `useLeads().submitLead()`，楼盘页、房源页这类简短留资直接用 `<LeadForm>` / `<LeadDialog>`（带上来源和关联的楼盘、房源）；页面上新增电话、邮箱链接或二维码弹窗时，点击时调 `useLeads().trackContact()` 记一条匿名记录。页脚订阅不进咨询，用 `useLeads().subscribeNewsletter()` 进 Vectra「邮件营销」的受众（波士顿地区的页面进波士顿美窝，其余进纽约美窝，访客要点确认邮件）。不要用 `mailto:` 表单或第三方表单收集访客信息。
- **访问记录**（`app/composables/useVisitLog.ts`，在 `app.vue` 里调用一次）：每次打开页面往 `/visits` 记一条（页面、地区、语言；IP 和设备类型由后端取），访客允许定位后往 `/visit-locations` 记一条约 1 公里精度的位置，供市场分析用，后端保留 24 个月。不写 Cookie、不给访客编号。增加发送的内容前先改《隐私政策》（`app/utils/legalDocs.ts`）。
- **AI 助手浮窗**（`app/components/AiChat.vue`）：回答来自后端的对话接口（`useChatStream()`，流式），模型、提示词、用量上限都在后端和 CMS，不要在这个仓库里写提示词、模型名或密钥，也不要在前端自己拼回答。后端随回答下发记下的找房条件、要展示的楼盘和联系卡；联系卡（`AiChatContact.vue`）里的联系方式取 CMS「全站通用」的 `contact`（可按地区配置），留资用 `<LeadForm source="ai">`。答不了时显示 CMS 的 `aiChat.reply`。需要助手多查一类资料或改回答方式时，把需求提给后端同事。
- **地图**：全站地图（房源页地图模式、楼盘页位置、城市指南）都用 Mapbox：`useMapbox()` 按需从 Mapbox CDN 加载库，公钥由公开接口 `/settings` 的 `map.mapboxToken` 下发，不写进本仓库；底图、加载方式和用到的类型在 `app/utils/mapbox.ts`。房源页地图模式按视野取点位（`/buildings?view=map&bbox=西,南,东,北`，一次最多 100 栋），点开一栋再用 `fetchBuildingCards()` 取卡片。不要再引入其他地图库或免费瓦片源。
- **访客的地区**（`app/composables/useRegionChoice.ts`）：看过或选过的地区记在浏览器里，之后打开不带地区的页面会自动换到该地区的同一类页面，所以导航右上角的地区和页面内容始终一致；选了「全部地区」就不再自动换。新访客会被请求一次浏览器定位，落在某个地区附近就替他选上（坐标暂时写在 `app/utils/regionCenters.ts`，新增地区时补上）。地区判断只在浏览器里做，服务端输出不变；允许定位时另记一条大致位置，见下面的「访问记录」。
- **页面切换**：数据包按页面单独加载，页面之间导航以下的内容淡入淡出，导航本身不动（`nuxt.config.ts` 的 `pageTransition`，样式在 `base.css`），等待时顶部有进度条。只换语言或地区（同一类页面）时不淡入淡出、不回到顶部，新内容到了直接换上（`app/plugins/page-switch.ts`）。导航下划线、联系页城市这类选中项用 `useSlideMark()` 从旧位置滑到新位置；新增这类选中样式时照此处理。页面根元素的第一个子元素是 `<SiteHeader>`。每个页面组件只能有一个根元素，否则过渡失效。链接在鼠标移上去或手指按下时才预取。只改 `?page=` 这类参数不会重新挂载页面，页面要自己监听参数变化。
- **路由**：英文无前缀，中文在 `/zh`。分地区的页面在 `app/pages/[region]/`（地区首页是 `/{region}`），与不带地区的页面共用 `app/components/views/` 里的同一个组件。地区列表来自 `useRegions()`，不要在代码里写死地区。
- **样式**：`app/assets/css/pages/<页面>.css` 由设计稿生成（`pnpm extract`），不要手改；补充样式写在同名的 `.extra.css`。所有选择器限定在 `.pg-<页面>` 之下。
- **图片**：内容图片一律用 `<ProgressiveImage :src :max-width>`，按图片框裁切铺满的用 `<SlotImage>`（内部就是它），出现顺序是加载动画 → 低清图 → 高清图，取的是缩略图而不是原图；`max-width` 填页面上最大显示宽度的两倍。直接输出的 HTML（文章正文、地图卡片）用 `progressiveHtml()` 加 `settleHtmlImages()`。logo、图标、二维码继续用普通 `<img>`。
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
