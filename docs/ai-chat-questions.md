# USWOO AI 助手：引导问题与选项（草案）

参考 RentCafe 的 Ren：**一次只问一个问题，每个问题下面给 3～5 个可点的选项；前几轮是固定漏斗，之后选项跟着上一句回答走，最后收到"联系顾问 / 预约看房"。**

说明：
- 「选项」是按钮上的文字（`tx("English")`，中文进 `app/locales/ui/*.zh.ts`）；「用户说」是点击后显示在对话里的那句话。
- 这是临时文案，等 CMS 迁移时再统一处理。
- 凡是现有楼盘/房源数据里**没有**的字段（标「需数据」），先不要给这类选项，或者让 AI 只回答"请联系顾问确认"，不要编。
- 地区用 `useRegions()` 的 slug，不要只靠城市名匹配（RentCafe 把 Troy 解析成了别的州）。

## 一、固定漏斗（前 5 轮）

| 轮 | 助手问 | 选项（点击后用户说） |
|---|---|---|
| 0 开场 | Hi, I'm USWOO's AI assistant. Which city are you looking to live in? | 地区列表来自 `useRegions()`（每个一个按钮）／ Not sure yet（"I'm not sure which city yet."） |
| 1 入住时间 | When do you need to move in? （学生和上班族最在意） | ASAP（"I need to move in as soon as possible."）／ Within 1 month ／ In 1–3 months ／ Just browsing for now |
| 2 谁住 | Who will be living there? | Just me ／ Me + roommates ／ A couple ／ Family with kids |
| 3 房型 | What size are you looking for? （根据上一轮预选：一个人推荐 Studio / 1 居，合租推荐 2、3 居，但全部仍可点） | Studio ／ 1 bedroom ／ 2 bedrooms ／ 3+ bedrooms ／ Any size |
| 4 预算 | What's your monthly budget? 先说一句现状："Rents here range from about $X to $Y."（用真实数据算 X、Y） | 按该地区房源价格分布生成 3 档 ／ No limit ／ Per person, I'm splitting rent（"We're splitting the rent."，需要再问总人数，先不做） |

第 4 轮之后立刻出一排楼盘卡片，并显示数量变化（例如 "38 buildings → 12 buildings"）。

## 二、追问（第 5 轮起，按上一轮回答变化）

每次助手先用一句话讲**为什么问这个**，再问一个问题。

| 轮 | 助手问 | 选项 |
|---|---|---|
| 5 最看重什么 | What matters most to you? | Close to my school or office ／ Lower rent ／ A newer, more modern building ／ Amenities (gym, doorman, laundry) ／ A quiet neighborhood |
| 6a 选了"离学校/公司近" | Where will you be going? | 学校/商圈按 City Guide 的点位生成（`GuidePlace.kind` 为 school / company / commute）／ I'll tell you in my own words |
| 6b 选了"设施" | Which amenities are must-haves? | In-unit laundry ／ Gym ／ Doorman / concierge ／ Pet friendly（需数据，没有就不放）／ Any is fine |
| 6c 选了"更低租金" | Want me to look at a few more neighborhoods with lower rents? | Yes, show me ／ Stay in this neighborhood ／ Remove my budget limit |
| 7 展示结果后 | 点名 2～3 套，各用一句话讲亮点，问：Want me to compare them, or look closer at one? | Compare these two ／ Tell me more about {楼盘名} ／ What's the neighborhood like? ／ Show me others |

## 三、深挖当前楼盘（用户选了某栋楼之后）

| 助手回答的内容 | 下面的选项 |
|---|---|
| 楼盘介绍（起租价、户型、设施，取自楼盘数据） | What's the starting price for each size? ／ What's nearby? ／ What are the amenities? ／ Is it available when I need it?（只能引用 `availableFrom`，没有就说"请顾问确认"） |
| 周边（取自 City Guide） | How is the commute to {学校/公司}? ／ Where can I find Asian groceries and restaurants nearby? ／ Show me other buildings in this area |
| 对比两栋楼 | Which one is better for roommates? ／ Which one is cheaper? ／ Which one is closer to the subway? ／ Book a viewing for one of them |

## 四、收口（转化）

用户出现下面任一信号就收口：点了对比、问了入住时间、点了"预约"，或者问了价格/申请/材料。

助手：I can have a USWOO advisor confirm availability and arrange a viewing. What's easiest for you?

| 选项 | 点击后 |
|---|---|
| Talk to an advisor | 跳到 `/{region}/contact`，带上已选条件（城市、房型、预算、楼盘）填进留言 |
| Leave my WeChat / email | 就地弹出一个小表单（姓名、微信或邮箱、入住时间），走现有 `POST /leads`，类型选 `renter` |
| Book a viewing | 同上，留言里写明想看的楼盘 |
| Keep browsing | 回到第 7 轮 |

## 五、用户常问、但助手只能"转顾问"的问题

下面这些问题可以放进选项里，但**回答不要编**，只说"这取决于具体楼盘和房东，顾问会帮你确认"，并给出"Talk to an advisor"按钮：

- 没有美国信用记录/社安号，能租吗？需要担保人吗？
- 需要准备哪些申请材料？
- 有没有中介费、押金几个月？
- 能不能合租、转租、提前退租？
- 可以养宠物吗？（楼盘数据里有宠物字段时才直接回答）

## 六、免费输入时的兜底

- 输入框始终在，用户可以直接打字（"预算 3000，靠近 NYU"）。解析出城市、房型、预算就直接套用，并在顶部的"已选条件"标签里显示出来，可以逐个删除。
- 没有匹配的楼盘时：I couldn't find a building that matches all of that. 选项：Remove budget limit ／ Try another city ／ Talk to an advisor（这一段现有代码已经有）。
- 底部免责声明沿用现有文案，不要让用户在这里填证件、银行信息。

## 七、和现有 `AiChat.vue` 的差距

现有流程是：城市 → 房型 → 预算 → 出结果 → 联系顾问。要变成上面这样需要加：

1. 入住时间、谁住、最看重什么三轮（只收集，不过滤，不需要新数据）。
2. 出结果后的追问选项（第 7 轮和第三部分），选项跟着上一轮回答生成。
3. 收口时的就地留资表单。
4. 每轮显示"楼盘数量变化"，和加载时的分步状态文字。
