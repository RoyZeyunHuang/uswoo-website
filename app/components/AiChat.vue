<template>
  <div v-if="on('aiChat')" class="ai-chat" :class="{ open, 'fab-off': mounted && fabHidden }">
    <section v-show="open" id="ai-chat-panel" class="ai-panel" :class="{ expanded }" role="dialog" :aria-label="c('aiChat.title')" @keydown.esc="closePanel">
      <header class="ai-head">
        <span class="ai-avatar" aria-hidden="true">AI</span>
        <div class="ai-head-text">
          <strong>{{ c("aiChat.title") }}</strong>
          <small>{{ c("aiChat.subtitle") }}</small>
        </div>
        <button type="button" class="ai-icon-btn" :aria-label="tx('Start over')" :title="tx('Start over')" @click="reset">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg>
        </button>
        <button type="button" class="ai-icon-btn ai-expand" :aria-label="expanded ? tx('Shrink') : tx('Enlarge')" :title="expanded ? tx('Shrink') : tx('Enlarge')" :aria-pressed="expanded" @click="expanded = !expanded">
          <svg v-if="!expanded" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 10l7-7M21 8V3h-5M10 14l-7 7M3 16v5h5" /></svg>
        </button>
        <button type="button" class="ai-close" :aria-label="tx('Close')" @click="closePanel">×</button>
      </header>

      <div v-if="tags.length" class="ai-applied" role="group" :aria-label="tx('What I have noted')">
        <span v-for="tag in tags" :key="tag.key" class="ai-tag">
          {{ tag.label }}
          <button type="button" :aria-label="`${tx('Remove')}: ${tag.label}`" @click="tag.remove()">×</button>
        </span>
      </div>

      <div ref="bodyEl" class="ai-body" aria-live="polite">
        <div class="ai-msg bot"><p>{{ c("aiChat.greeting") }}</p></div>
        <small class="ai-who">{{ c("aiChat.assistant") }}</small>
        <div v-if="!messages.length && list('aiChat.examples').length" class="ai-quick" role="group" :aria-label="tx('Example questions')">
          <button v-for="i in list('aiChat.examples')" :key="i" type="button" @click="sendExample(i)">{{ c(`aiChat.examples.${i}`) }}</button>
        </div>
        <template v-for="(m, i) in messages" :key="i">
          <!-- 卡片资料是收到标识后才取的：取到之前这一块先不画 -->
          <div v-if="m.kind === 'cards'" v-show="cardsFor(m.slugs).length" class="ai-cards">
            <div class="ai-cards-head">
              <strong>{{ cardsFor(m.slugs).length === 1 ? tx("1 building") : fill(tx("{n} buildings"), { n: String(cardsFor(m.slugs).length) }) }}</strong>
              <span v-if="cardsFor(m.slugs).length > 1">
                <button type="button" class="ai-arrow prev" :aria-label="tx('Previous')" @click="slide(-1, $event)">‹</button>
                <button type="button" class="ai-arrow next" :aria-label="tx('Next')" @click="slide(1, $event)">›</button>
              </span>
            </div>
            <ul class="ai-rail">
              <li v-for="card in cardsFor(m.slugs)" :key="card.slug">
                <NuxtLink class="ai-card" :to="card.to">
                  <span class="ai-card-img"><ProgressiveImage v-if="card.image" :src="card.image" :max-width="640" :alt="card.name" loading="lazy" /></span>
                  <span class="ai-card-body">
                    <strong v-if="card.price">${{ money(card.price) }}+</strong>
                    <span class="ai-card-name">{{ card.name }}</span>
                    <span v-if="card.sub" class="ai-card-sub">{{ card.sub }}</span>
                  </span>
                </NuxtLink>
              </li>
            </ul>
          </div>
          <AiChatContact v-else-if="m.kind === 'contact'" :region="m.region" :reason="m.reason" :title="c('aiChat.contactTitle')" :cta="c('aiChat.contactCta')" :subject="subject" :context="leadContext" />
          <div v-else-if="m.kind === 'fallback'" class="ai-msg bot"><p>{{ m.reason === "rate" ? tx("You're sending messages too quickly. Please wait a moment and try again.") : m.reason === "session_limit" ? tx("This conversation has gotten long. Start a new one, or leave your details and an advisor will follow up.") : c("aiChat.reply") }}</p></div>
          <div v-else-if="m.text" class="ai-msg" :class="m.role"><p v-for="(blk, bi2) in blocks(m.text, m.pending)" :key="bi2" :class="{ li: blk.li }"><template v-for="(sg, si) in blk.segs" :key="si"><NuxtLink v-if="sg.to" :to="localePath(sg.to)">{{ sg.s }}</NuxtLink><strong v-else-if="sg.b">{{ sg.s }}</strong><template v-else>{{ sg.s }}</template></template></p></div>
          <div v-else-if="m.pending" class="ai-msg bot ai-typing" role="status" :aria-label="tx('The assistant is typing')"><span /><span /><span /></div>
        </template>
      </div>

      <form class="ai-form" @submit.prevent="send(draft)">
        <input ref="inputEl" v-model="draft" type="text" maxlength="500" :placeholder="tx('Ask a question…')" :aria-label="tx('Ask a question…')" autocomplete="off" />
        <button type="submit" :aria-label="tx('Send')" :disabled="!draft.trim() || busy">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </button>
      </form>
      <p class="ai-note">{{ c("aiChat.note") }}</p>
    </section>

    <button ref="fabEl" type="button" class="ai-fab" :aria-expanded="open" aria-controls="ai-chat-panel" :aria-label="c('aiChat.button')" @click="openPanel">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
      </svg>
      <span>{{ c("aiChat.button") }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import "~/assets/css/ai-chat.css";
import type { ChatCriteria } from "~~/shared/types/api";

/**
 * 右下角 AI 助手悬浮窗：访客直接提问，回答由 Vectra 后端的对话接口（POST /chat，流式）给出。
 * 模型、提示词、密钥都在后端，这里只负责显示：正文逐段出现，后端随回答下发记下的找房条件（显示成条件标签，
 * 点 × 去掉一项）、要展示的楼盘（按 slug 用现有楼盘数据画卡片）和联系卡（当地顾问的联系方式加留资表单）。
 * 这一轮答不了时（当天用量到上限、同时对话太多、接口不可用）显示 CMS 里的固定回复（aiChat.reply）并给出联系卡，不报错。
 * 标题、按钮、开场白、示例问题、助手名称、底部提示、联系卡标题与按钮都在 CMS「全站通用」的 aiChat 里，
 * 可以在那里整体隐藏（aiChat.show）。对话只在浏览器里发起，不影响整页缓存和服务端渲染。
 * 模板里不写 HTML 注释：开发模式会保留注释节点，导致水合不一致。
 */
const { tx, bi } = useTx();
const ask = useChatStream();
const { c, on, list, raw } = await useSite({ global: true });
const regions = await useRegions();
const route = useRoute();
const localePath = useLocalePath();

// 楼盘页上正在看的楼（由 BuildingView 写入）；访客点掉标签后这一栋不再带给助手
const viewing = useState<{ slug: string; name: string } | null>("ai-chat-viewing", () => null);
const viewingOn = ref(true);
watch(viewing, () => (viewingOn.value = true));
// 浮窗在 app.vue 里先于页面渲染：服务端渲染它的时候，页面还没写入"正在看的楼盘"和"隐藏右下角按钮"，
// 浏览器接手时这两个状态已经有了。所以它们只在挂载之后才影响界面，避免水合不一致
const mounted = ref(false);
onMounted(() => (mounted.value = true));

const money = (n: number) => n.toLocaleString("en-US");
const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
const cityName = (slug: string) => bi(regions.value.find(item => item.slug === slug)?.name) || slug;
const bedLabel = (b: NonNullable<ChatCriteria["beds"]>) => (b === "studio" ? tx("Studio") : b === "1" ? tx("1 bedroom") : b === "2" ? tx("2 bedrooms") : tx("3+ bedrooms"));

// ——— 楼盘卡片：后端只给 slug，名称、图片、起租价在对话里出现时才按标识去取（浮窗在每个页面上，不能预先带着全部楼盘） ———
const { text: buildingText, cover, price: buildingPrice, amenityNames } = await useBuildingFields();
const chatApi = useApi();
const known = reactive(new Map<string, BuildingCardRef>());
const asked = new Set<string>();
async function loadBuildings(slugs: string[]) {
  const missing = slugs.filter(slug => slug && !asked.has(slug));
  if (!missing.length) return;
  missing.forEach(slug => asked.add(slug));
  try {
    for (const item of await fetchBuildingCards(chatApi, missing)) known.set(item.slug, item);
    scrollDown();
  } catch {
    // 取不到时这几栋楼不画卡片；下次再提到时重试
    missing.forEach(slug => asked.delete(slug));
  }
}
const buildingName = (slug: string) => {
  const item = known.get(slug);
  return item ? buildingText(item, "name") : "";
};
function cardsFor(slugs: string[]) {
  return slugs
    .map(slug => known.get(slug))
    .filter((item): item is NonNullable<typeof item> => !!item)
    .map(item => ({
      slug: item.slug,
      name: buildingText(item, "name"),
      price: buildingPrice(item),
      image: cover(item),
      sub: [...new Set(amenityNames(item).filter(Boolean))].slice(0, 3).join(" • ") || buildingText(item, "address") || cityName(item.region),
      to: localePath(`/listings/building/${item.slug}`)
    }));
}
/** 卡片列表在 v-for 里（可能不止一处），所以从点到的按钮往上找它自己那一排 */
function slide(dir: number, e: Event) {
  (e.currentTarget as HTMLElement).closest(".ai-cards")?.querySelector<HTMLElement>(".ai-rail")?.scrollBy({ left: dir * 224, behavior: "smooth" });
}

// ——— 记下的条件：由后端维护，这里只显示；点 × 去掉的项随下一次提问告诉后端 ———
const criteria = ref<ChatCriteria>({});
const dropped = ref<(keyof ChatCriteria)[]>([]);
function drop(key: keyof ChatCriteria) {
  const next = { ...criteria.value };
  delete next[key];
  criteria.value = next;
  if (!dropped.value.includes(key)) dropped.value.push(key);
}
interface Tag { key: string; label: string; remove: () => void }
const tags = computed<Tag[]>(() => {
  const f = criteria.value;
  const out: Tag[] = [];
  if (mounted.value && viewing.value && viewingOn.value && f.building !== viewing.value.slug) out.push({ key: "viewing", label: fill(tx("Viewing: {name}"), { name: viewing.value.name }), remove: () => (viewingOn.value = false) });
  if (f.region) out.push({ key: "region", label: cityName(f.region), remove: () => drop("region") });
  if (f.area) out.push({ key: "area", label: f.area, remove: () => drop("area") });
  if (f.building) out.push({ key: "building", label: buildingName(f.building) || f.building, remove: () => drop("building") });
  if (f.beds) out.push({ key: "beds", label: bedLabel(f.beds), remove: () => drop("beds") });
  if (f.budgetMax) out.push({ key: "budgetMax", label: fill(tx("Under ${amount}/mo"), { amount: money(f.budgetMax) }), remove: () => drop("budgetMax") });
  if (f.moveIn) out.push({ key: "moveIn", label: fill(tx("Move-in: {date}"), { date: f.moveIn }), remove: () => drop("moveIn") });
  return out;
});
/** 留资时关联的楼盘：正在聊的那一栋，没有就是正在看的楼盘页 */
const subject = computed<LeadRef | null>(() => {
  const slug = criteria.value.building || (viewingOn.value ? viewing.value?.slug : "") || "";
  const name = slug ? buildingName(slug) || (viewing.value?.slug === slug ? viewing.value.name : "") : "";
  return slug ? { refType: "building", refKey: slug, refLabel: name || slug } : null;
});
/** 留资时带上的对话条件，顾问在 CMS 的咨询里能看到 */
const leadContext = computed<Record<string, unknown>>(() => ({ ...criteria.value }));

/**
 * 回答里的简单标记：**加粗**、[文字](站内路径) 链接、以"- "开头的行是列表项；不用 v-html，避免把内容当 HTML 输出。
 * 回答还在写的时候，末尾没写完的链接或加粗先不显示，免得闪出半截标记。
 */
interface Seg { s: string; b?: boolean; to?: string }
function blocks(text: string, pending = false): { li: boolean; segs: Seg[] }[] {
  const source = pending ? text.replace(/\[[^\]\n]*(\]\([^)\n]*)?$/, "").replace(/\*\*[^*\n]*$/, "") : text;
  return source.split("\n").filter(line => line.trim()).map(line => {
    const trimmed = line.trim().replace(/^#{1,6}\s+/, "");
    const li = /^[-*•]\s+/.test(trimmed);
    const body = li ? trimmed.replace(/^[-*•]\s+/, "") : trimmed;
    const segs: Seg[] = [];
    let last = 0;
    for (const m of body.matchAll(/\*\*(.+?)\*\*|\[(.+?)\]\((\/[^)\s]*)\)/g)) {
      if (m.index > last) segs.push({ s: body.slice(last, m.index) });
      segs.push(m[1] ? { s: m[1], b: true } : { s: m[2]!, to: m[3] });
      last = m.index + m[0].length;
    }
    if (last < body.length) segs.push({ s: body.slice(last) });
    return { li, segs };
  });
}

// ——— 对话 ———
type Msg =
  | { kind: "text"; role: "bot" | "user"; text: string; pending?: boolean }
  | { kind: "cards"; slugs: string[] }
  | { kind: "contact"; region: string; reason: string }
  | { kind: "fallback"; reason: string };
const open = ref(false);
/** 放大模式：桌面上居中显示、约占画面 60%（手机本来就是全屏，不显示这个按钮） */
const expanded = ref(false);
const draft = ref("");
const bodyEl = ref<HTMLElement>();
const inputEl = ref<HTMLInputElement>();
const fabEl = ref<HTMLButtonElement>();
const messages = ref<Msg[]>([]);
/** 正在等这一轮的回答 */
const busy = ref(false);
/** 会话标识由后端签发，只留在内存里：刷新页面就是一段新对话 */
let sessionId = "";
let abort: AbortController | null = null;

const pageRegion = () => (typeof route.params.region === "string" ? route.params.region : "");
/** 联系卡用哪个地区的联系方式：后端给的优先，其次是记下的城市、当前页面的地区 */
const contactRegion = (given = "") => given || criteria.value.region || pageRegion();

/** 示例问题是双语的：按当前语言发出去（取原始值，c() 的返回值在 CMS 预览里带标记，不能当提问内容） */
const sendExample = (index: number) => send(bi(raw<{ en?: string; zh?: string }>(`aiChat.examples.${index}`)));

async function send(input: string) {
  const value = input.trim().slice(0, 500);
  if (!value || busy.value) return;
  draft.value = "";
  busy.value = true;
  messages.value.push({ kind: "text", role: "user", text: value });
  // 回答先占一个位置，正文到了往里填；用下标取，保证拿到的是响应式对象
  messages.value.push({ kind: "text", role: "bot", text: "", pending: true });
  const answer = messages.value[messages.value.length - 1] as Extract<Msg, { kind: "text" }>;
  const answerIndex = messages.value.length - 1;
  scrollDown();

  /** 这一轮答不了：去掉占位，显示固定回复；除了“提问太频繁”都给出联系卡 */
  const fail = (reason: string) => {
    messages.value.splice(answerIndex, messages.value.length - answerIndex, { kind: "fallback", reason });
    if (reason !== "rate") messages.value.push({ kind: "contact", region: contactRegion(), reason: "" });
  };
  const drops = dropped.value;
  dropped.value = [];
  const controller = new AbortController();
  abort = controller;
  let failed = "";
  try {
    await ask(
      { sessionId, message: value, region: pageRegion(), viewing: viewingOn.value ? (viewing.value?.slug ?? "") : "", drop: drops },
      ev => {
        if (ev.event === "session") sessionId = ev.data.sessionId;
        else if (ev.event === "delta") answer.text += ev.data.text;
        else if (ev.event === "reset") answer.text = "";
        else if (ev.event === "criteria") {
          criteria.value = ev.data.criteria ?? {};
          // 条件里记下的楼盘要显示名称
          if (criteria.value.building) void loadBuildings([criteria.value.building]);
        }
        else if (ev.event === "buildings") {
          // 和上一组卡片一样就不重复画（连着追问同一栋楼时）
          const previous = [...messages.value].reverse().find((m): m is Extract<Msg, { kind: "cards" }> => m.kind === "cards");
          // 正在看的这栋楼不用再画成卡片
          const slugs = ev.data.slugs.filter(slug => !(viewingOn.value && viewing.value?.slug === slug));
          if (slugs.length && previous?.slugs.join() !== slugs.join()) {
            messages.value.push({ kind: "cards", slugs });
            void loadBuildings(slugs);
          }
        } else if (ev.event === "contact") messages.value.push({ kind: "contact", region: contactRegion(ev.data.region), reason: ev.data.reason });
        else if (ev.event === "fallback") failed = ev.data.reason;
        scrollDown();
      },
      controller.signal
    );
    if (failed || !answer.text.trim()) fail(failed || "unavailable");
  } catch (error) {
    // 访客点了“重新开始”或关掉页面：不显示任何东西
    if ((error as Error).name === "AbortError") return;
    if (answer.text.trim()) answer.text = answer.text.trimEnd();
    else fail(error instanceof ChatRateLimited ? "rate" : "unavailable");
  } finally {
    answer.pending = false;
    // 访客中途点了“重新开始”又马上提问时，这里是上一轮在收尾，不能把新一轮的状态改掉
    if (abort === controller) {
      abort = null;
      busy.value = false;
      scrollDown();
    }
  }
}

function reset() {
  abort?.abort();
  abort = null;
  sessionId = "";
  messages.value = [];
  criteria.value = {};
  dropped.value = [];
  draft.value = "";
  busy.value = false;
  viewingOn.value = true;
}

function scrollDown() {
  nextTick(() => bodyEl.value?.scrollTo({ top: bodyEl.value.scrollHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
}
// 首页首屏底部的入口：点它就打开这个对话窗；首屏还在视口里时隐藏右下角按钮
const fabHidden = useState("ai-fab-hidden", () => false);
const openRequest = useState("ai-open-request", () => 0);
watch(openRequest, () => openPanel());

// 进到房源页（/listings、/{地区}/listings，英文无前缀、中文在 /zh）时自动弹出对话窗：每次打开网站只弹一次，关掉后在站内跳转不会再弹；楼盘详情页不弹
const autoShown = useState("ai-auto-opened", () => false);
const isListingsPage = (path: string) => /^(\/zh)?(\/[a-z-]+)?\/listings\/?$/.test(path);
// 手机上对话窗是全屏的，自动弹出会盖住页面、打断浏览，所以只在桌面自动弹；手机靠右下角按钮手动打开
const isMobile = () => window.matchMedia("(max-width: 768px)").matches;
function autoOpenOnListings() {
  if (autoShown.value || open.value || !isListingsPage(route.path) || isMobile()) return;
  autoShown.value = true;
  window.setTimeout(() => {
    if (!open.value) openPanel();
  }, 900);
}
onMounted(autoOpenOnListings);
watch(() => route.path, autoOpenOnListings);

function openPanel() {
  open.value = true;
  // 手机上不自动聚焦输入框，否则键盘会立刻弹出来
  if (!isMobile()) nextTick(() => inputEl.value?.focus({ preventScroll: true }));
}
function closePanel() {
  open.value = false;
  nextTick(() => fabEl.value?.focus({ preventScroll: true }));
}
</script>
