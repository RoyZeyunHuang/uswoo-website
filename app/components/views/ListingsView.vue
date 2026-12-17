<template>
  <div class="pg pg-listings">
    <SiteHeader active="listings" scrolled />

    <main id="top">
      <!-- 首屏只保留大标题：不放小标题、说明文字和城市筛选 -->
      <section v-if="on('hero')" class="ls-hero">
        <div class="wrap">
          <!-- 大标题：CMS 的 hero.titleLead，填了 titleAccent 时后半句粉色；各地区可以单独设置 -->
          <h1>
            {{ c("hero.titleLead") }}<template v-if="c('hero.titleAccent')"><template v-if="!isZh">{{ " " }}</template><span class="pink">{{ c("hero.titleAccent") }}</span></template>
          </h1>
          <!-- 城市筛选：每个城市是自己的地区页（有独立网址，可收录）；高亮当前所在地区 -->
          <div class="ls-filter-tree">
          <!-- 第一行：筛选按钮在最左，后面是城市标签 -->
          <div class="ls-citybar">
          <!-- 筛选按钮：点开筛选面板（城市、街区、价格区间、房间、设施，参考 Airbnb）；桌面和手机都有，和街区分段切换同一行，靠右 -->
          <div v-if="regions.length" class="ls-mfilter">
            <button type="button" class="ls-filter-open" :aria-expanded="filterOpen" @click="filterOpen = !filterOpen">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
                <circle cx="16" cy="7" r="2" />
                <circle cx="8" cy="17" r="2" />
              </svg>
              <span class="ls-fl-m">{{ tx("Cities & filters") }}</span><span class="ls-fl-d">{{ tx("Filters") }}</span><span v-if="activeCount" class="ls-filter-count">{{ activeCount }}</span>
            </button>
            <!-- 筛选弹窗：居中的卡片，背后是半透明遮罩，点遮罩或 × 关闭 -->
            <div class="ls-modal" :class="{ open: filterOpen }" @click.self="filterOpen = false">
            <div class="ls-fpanel" role="dialog" aria-modal="true" :aria-label="tx('Filters')">
              <div class="ls-fhead">
                <button type="button" class="ls-fx" :aria-label="tx('Close')" @click="filterOpen = false">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
                <span>{{ tx("Filters") }}</span>
              </div>
              <div class="ls-fbody">
              <p class="ls-flabel">{{ tx("City") }}</p>
              <div class="ls-fgrid">
                <!-- 城市只是先选中，点下面的按钮才真正切换（关闭面板则放弃），避免一点就跳走 -->
                <button v-for="item in cityOptions" :key="item.slug" type="button" class="ls-fopt" :class="{ on: pendingRegion === item.slug }" @click="pendingRegion = item.slug">{{ bi(item.name) }}</button>
              </div>
              <!-- 手机上的街区筛选（纽约、洛杉矶）：桌面是城市下面的分段切换，手机收进这个面板 -->
              <template v-if="areaOptions.length">
                <p class="ls-flabel">{{ tx("Area") }}</p>
                <div class="ls-fgrid">
                  <button type="button" class="ls-fopt" :class="{ on: !area }" @click="area = ''">{{ tx("All areas") }}</button>
                  <button v-for="opt in areaOptions" :key="opt" type="button" class="ls-fopt" :class="{ on: area === opt }" @click="area = area === opt ? '' : opt">{{ opt }}</button>
                </div>
              </template>
              <!-- 价格区间：柱状图显示各价位的楼盘数，下面一根双滑块，再下面是可直接输入的最低 / 最高价 -->
              <div class="ls-fsec">
                <p class="ls-flabel">{{ tx("Price range") }}</p>
                <p class="ls-fhint">{{ tx("Monthly rent, starting price") }}</p>
                <div class="ls-hist" aria-hidden="true">
                  <span v-for="(bar, index) in histogram" :key="index" :class="{ out: !bar.inRange }" :style="{ height: `${bar.height ? Math.max(bar.height, 14) : 0}%` }" />
                </div>
                <div class="ls-slider">
                  <div class="ls-slider-fill" :style="{ left: `${sliderPct(priceMin)}%`, right: `${100 - sliderPct(priceMax)}%` }" />
                  <input type="range" :min="priceBounds[0]" :max="priceBounds[1]" step="50" :value="priceMin" :aria-label="tx('Minimum')" @input="setMin(Number(($event.target as HTMLInputElement).value))" />
                  <input type="range" :min="priceBounds[0]" :max="priceBounds[1]" step="50" :value="priceMax" :aria-label="tx('Maximum')" @input="setMax(Number(($event.target as HTMLInputElement).value))" />
                </div>
                <div class="ls-pricebox">
                  <label><span>{{ tx("Minimum") }}</span><input type="text" inputmode="numeric" :value="fmt(priceMin)" @change="setMin(parsePrice($event))" /></label>
                  <label><span>{{ tx("Maximum") }}</span><input type="text" inputmode="numeric" :value="fmt(priceMax) + (priceMax >= priceBounds[1] ? '+' : '')" @change="setMax(parsePrice($event))" /></label>
                </div>
              </div>

              <!-- 房间：卧室、卫生间各一个 −/+ 步进器，0 是「不限」，选 N 表示至少 N -->
              <div class="ls-fsec">
                <p class="ls-flabel">{{ tx("Rooms") }}</p>
                <!-- 桌面：每行一排分段按钮（Any / 1+ / 2+ …）；手机用下面的步进器 -->
                <div v-for="row in ROOM_ROWS" :key="`seg-${row.key}`" class="ls-rseg">
                  <p>{{ tx(row.label) }}</p>
                  <div role="group" :aria-label="tx(row.label)">
                    <button type="button" :class="{ on: !rooms[row.key] }" @click="rooms[row.key] = 0">{{ tx("Any") }}</button>
                    <button v-for="n in Math.min(row.max, 5)" :key="n" type="button" :class="{ on: rooms[row.key] === n }" @click="rooms[row.key] = n">{{ n }}+</button>
                  </div>
                </div>
                <div v-for="row in ROOM_ROWS" :key="row.key" class="ls-step">
                  <span>{{ tx(row.label) }}</span>
                  <div class="ls-step-ctl">
                    <button type="button" :disabled="rooms[row.key] === 0" :aria-label="tx('Decrease')" @click="rooms[row.key]--">−</button>
                    <b>{{ rooms[row.key] ? `${rooms[row.key]}+` : tx("Any") }}</b>
                    <button type="button" :disabled="rooms[row.key] >= row.max" :aria-label="tx('Increase')" @click="rooms[row.key]++">+</button>
                  </div>
                </div>
              </div>

              <!-- 设施：多选，选中的设施楼盘都要有 -->
              <div class="ls-fsec">
                <p class="ls-flabel">{{ tx("Amenities") }}</p>
                <div class="ls-chips">
                  <button v-for="item in AMENITY_OPTIONS" :key="item.label" type="button" class="ls-fchip" :class="{ on: amenities.includes(item.label) }" :aria-pressed="amenities.includes(item.label)" @click="toggleAmenity(item.label)">
                    <AmenityIcon :label="item.label" />{{ tx(item.label) }}
                  </button>
                </div>
              </div>

              </div>
              <div class="ls-ffoot">
                <button type="button" class="ls-freset" :disabled="!activeCount" @click="resetFilters">{{ tx("Clear all") }}<svg class="ls-ficon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14-4M4 5v4h4M4 13a8 8 0 0 0 14 4M20 19v-4h-4" /></svg></button>
                <button type="button" class="ls-fshow" @click="applyFilters">{{ regionChanged ? tx("Apply") : tx("Show {n} buildings").replace("{n}", String(shownTotal)) }}<svg class="ls-ficon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg></button>
              </div>
            </div>
            </div>
          </div>
          <nav v-if="regions.length" class="ls-filters" :aria-label="tx('Filter by city')">
            <NuxtLink v-for="item in cityOptions" :key="item.slug" class="ls-chip" :class="{ on: props.region === item.slug }" :to="localePath(regionPath('listings', item.slug))">{{ bi(item.name) }}</NuxtLink>
          </nav>
          <!-- 列表 / 地图切换：地图模式记在网址的 ?view=map 里，可分享 -->
          <div class="ls-viewswitch" role="group" :aria-label="tx('View')">
            <button type="button" :class="{ on: mode === 'list' }" :aria-pressed="mode === 'list'" @click="setMode('list')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></svg>{{ tx("List") }}
            </button>
            <button type="button" :class="{ on: mode === 'map' }" :aria-pressed="mode === 'map'" @click="setMode('map')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" /></svg>{{ tx("Map") }}
            </button>
          </div>
          </div>
          <!-- 城市下面的二级筛选：街区列表在该地区的 CMS 设置 filters.areaOrder 里（目前纽约、洛杉矶有）；选中的是粉色滑块（再点已选中的取消）。街区多（波士顿三十个）一行放不下时，右边的按钮往下展开成多行 -->
          <div v-if="areaOptions.length" ref="segEl" class="ls-seg" :class="{ open: segOpen }" role="group" :aria-label="tx('Filter by area')">
            <div id="ls-areas" ref="segTrack" class="ls-seg-track" :style="segOpen ? { maxHeight: `${segHeight}px` } : undefined" @focusin="onSegFocus">
              <button type="button" :class="{ on: !area }" @click="area = ''">{{ tx("All areas") }}</button>
              <button v-for="opt in segOptions" :key="opt" type="button" :data-area="opt" :class="{ on: area === opt, split: areaSplit.includes(opt) && opt !== segPinned }" @click="area = area === opt ? '' : opt">{{ opt }}</button>
            </div>
            <button v-if="segOverflow" type="button" class="ls-seg-more" aria-controls="ls-areas" :aria-expanded="segOpen" @click="segOpen = !segOpen">
              {{ segOpen ? tx("Show less") : tx("More areas") }}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </div>
          </div>
        </div>
      </section>

      <!-- 地图模式：只画当前视野里的楼盘，筛选条件与列表相同 -->
      <section v-if="mode === 'map'" class="ls-map-sec">
        <div class="wrap">
          <ClientOnly>
            <BuildingsMap :key="props.region ?? ''" :region="props.region" :filters="mapFilters" />
            <template #fallback><div class="ls-map-ph" /></template>
          </ClientOnly>
          <p class="ls-note">{{ c("disclaimer") }}</p>
        </div>
      </section>

      <section v-else class="ls-grid-sec">
        <div class="wrap">
          <!-- 独家楼盘：内容在 CMS 的 buildings 里；「全部」页显示所有，地区页只显示该地区的 -->
          <div v-for="group in groups" :key="group.key" class="ls-dev" :class="[`ls-dev-${group.key}`, { 'ls-loading': loading }]" :aria-busy="loading">
            <p class="eyebrow">{{ group.title }}</p>
            <div v-if="group.soon" class="ls-dev-grid">
              <div v-for="n in 3" :key="n" class="ls-dev-card ls-dev-soon" aria-hidden="true">
                <div class="ls-dev-media"><span class="ls-dev-ph">{{ regionLabel(props.region!) }}</span></div>
                <div class="ls-dev-body">
                  <div><h3>{{ c("buildings.comingSoon") }}</h3><p>{{ regionLabel(props.region!) }}</p></div>
                </div>
              </div>
            </div>
            <div v-else class="ls-dev-grid">
              <NuxtLink v-for="item in group.items" :key="item.slug" class="ls-dev-card" :to="localePath(`/listings/building/${item.slug}`)">
                <div class="ls-dev-media">
                  <video v-if="modelRoomVideo(item)" :src="modelRoomVideo(item)" :poster="thumbUrl(cover(item), 960)" autoplay muted loop playsinline preload="metadata" />
                  <ProgressiveImage v-else-if="cover(item)" :src="cover(item)" :alt="text(item, 'name')" :max-width="960" :object-position="item.position" loading="lazy" />
                  <span v-else class="ls-dev-ph" aria-hidden="true">{{ text(item, "name") }}</span>
                  <span v-if="group.key === 'popular'" class="ls-tag">#{{ group.items.indexOf(item) + 1 }}</span>
                  <span v-else-if="text(item, 'tag')" class="ls-tag">{{ text(item, "tag") }}</span>
                </div>
                <div class="ls-dev-body">
                  <div>
                    <h3>{{ text(item, "name") }}</h3>
                    <p>{{ item.area || text(item, "state") || regionLabel(item.region) }}</p>
                  </div>
                  <span class="ls-dev-cta">{{ c("buildings.cardCta") }} <span aria-hidden="true">→</span></span>
                </div>
              </NuxtLink>
            </div>
            <!-- 公寓合集楼盘多（波士顿近九百栋），由后端分页，一次只取一页；页码在网址 ?page= 里，可分享、可收录 -->
            <nav v-if="group.key === 'collection' && pageCount > 1" class="ls-pager" :aria-label="tx('Pagination')">
              <button type="button" class="ls-pg" :disabled="page <= 1" :aria-label="tx('Previous page')" @click="goPage(page - 1)">‹</button>
              <template v-for="(n, slot) in pageWindow" :key="`${slot}-${n}`">
                <span v-if="n === 0" class="ls-pg-gap" aria-hidden="true">…</span>
                <button v-else type="button" class="ls-pg" :class="{ on: n === page }" :aria-current="n === page ? 'page' : undefined" @click="goPage(n)">{{ n }}</button>
              </template>
              <button type="button" class="ls-pg" :disabled="page >= pageCount" :aria-label="tx('Next page')" @click="goPage(page + 1)">›</button>
            </nav>
            <p v-if="!group.items.length && groups.length === 1" class="ls-empty" style="display: block">{{ tx("No buildings match these filters.") }}</p>
          </div>

          <!-- 这个地区还没有楼盘时的「即将上线」占位卡片 -->
          <div v-if="placeholders && hasExclusive" class="ls-dev">
            <div class="ls-dev-grid">
              <div v-for="n in 3" :key="n" class="ls-dev-card ls-dev-soon" aria-hidden="true">
                <div class="ls-dev-media"><span class="ls-dev-ph">{{ regionLabel(props.region!) }}</span></div>
                <div class="ls-dev-body">
                  <div><h3>{{ c("buildings.comingSoon") }}</h3><p>{{ regionLabel(props.region!) }}</p></div>
                </div>
              </div>
            </div>
          </div>

          <!-- 列表页只展示合作的大楼 / 开发商；具体房源在点进楼盘之后 -->
          <p v-if="!total && !placeholders" id="lsEmpty" class="ls-empty" style="display: block">{{ c("empty") }}</p>
          <p class="ls-note">{{ c("disclaimer") }}</p>
        </div>
      </section>

      <section v-if="on('cta')" class="band-raised cta-band">
        <div class="wrap">
          <p class="eyebrow"><span class="idx">{{ no("cta") }}</span> {{ c("cta.eyebrow") }}</p>
          <h2>{{ c("cta.title") }}</h2>
          <p class="lede">
            {{ c("cta.lede") }}
          </p>
          <div class="btn-row">
            <NuxtLink class="btn btn-pink" :to="localePath(regionPath('contact', props.region))">{{ c("cta.button") }}</NuxtLink>
          </div>
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import "~/assets/css/pages/listings.css";
import "~/assets/css/pages/listings.extra.css";
import type { BuildingBrowse } from "~~/shared/types/api";
import type { BuildingCardRef } from "~/composables/useBuildings";

/** 房源列表：/listings（全部地区）与 /{region}/listings（单个地区）共用。 */
const props = defineProps<{ region?: string }>();

const { region, regions } = await useRegion(props.region);
const { tx, bi, isZh } = useTx();
const localePath = useLocalePath();
const absoluteUrl = useAbsoluteUrl();
const api = useApi();
const route = useRoute();
const router = useRouter();
// 页面上的固定文案：地区页用该地区的版本（没有单独配置的部分沿用全站默认）
const { c, on } = await usePageContent("listings", props.region);
const { text, cover } = await useBuildingFields();
const no = useBlockNumbers(["cta"] as const, on);

// 楼盘由后端筛选、分组、分页（GET /buildings?view=browse），这里一次只拿一页卡片和筛选面板要的统计。
// 「全部」页显示所有楼盘（含标了 regionOnly 的，让三类都有示意房源），地区页只显示该地区的。
const PAGE_SIZE = 24;
const pageFromRoute = () => Math.max(1, Math.floor(Number(route.query.page)) || 1);
const page = ref(pageFromRoute());
// 首次渲染（服务端）不带筛选条件。数据的键里带页码：页面数据包按路径缓存、不分 ?page=，键对不上时浏览器会自己重新取
const first = await useAsyncData(`building-browse:${props.region ?? ""}:${page.value}`, () => fetchBuildingBrowse(api, { region: props.region, page: page.value, pageSize: PAGE_SIZE }));
// 取不到时不渲染一个没有楼盘的空页面
if (first.error.value || !first.data.value) throw createError({ statusCode: 503, statusMessage: "Content unavailable", fatal: true });
const result = shallowRef<BuildingBrowse>(first.data.value);
const loading = ref(false);
const filterAreas = await useFilterAreas(props.region);
const filterAmenities = await useFilterAmenities();
// 独家楼盘可以在 CMS 里整体隐藏（buildings.show）
const facets = computed(() => result.value.facets);
/** 这个页面（筛选前）一共有多少栋楼 */
const total = computed(() => (on("buildings") ? facets.value.total : 0));
const placeholders = computed(() => Boolean(props.region) && on("buildings") && !total.value);
// 手机上的筛选面板：价格区间、户型在当前列表里再筛一遍（城市是各自的网址）
const filterOpen = ref(false);
// 面板里选的城市先放在这里，点「应用」才跳转
const pendingRegion = ref(props.region ?? "");
const regionChanged = computed(() => pendingRegion.value !== (props.region ?? ""));
const applyFilters = () => {
  filterOpen.value = false;
  if (regionChanged.value) navigateTo(localePath(regionPath("listings", pendingRegion.value)));
};
// 城市选项的顺序：全站统一（useRegions 已按 NY → BOS → LA → PHI → DC → CHI 排好）
const cityOptions = computed(() => regions.value);
// 弹窗打开时锁住页面滚动
watch(filterOpen, (open) => {
  if (open) pendingRegion.value = props.region ?? "";
  if (import.meta.client) document.body.style.overflow = open ? "hidden" : "";
});
onBeforeUnmount(() => {
  if (import.meta.client) document.body.style.overflow = "";
});
const fmt = (n: number) => `$${n.toLocaleString("en-US")}`;

// 价格区间：范围取当前列表里楼盘起租价的最低到最高（向外取整到 500），滑块和柱状图都用它；没有楼盘标价时不显示柱子
const HIST_BARS = 24;
const prices = computed(() => (on("buildings") ? facets.value.prices : []));
const priceBounds = computed<[number, number]>(() => {
  if (!prices.value.length) return [0, 500];
  const lo = Math.floor(Math.min(...prices.value) / 500) * 500;
  const hi = Math.ceil(Math.max(...prices.value) / 500) * 500;
  return [lo, hi > lo ? hi : lo + 500];
});
const priceMin = ref(priceBounds.value[0]);
const priceMax = ref(priceBounds.value[1]);
// 价格范围变了（楼盘有增减）时跟着重置；每次取数都会得到一份新的统计，数值没变就不动访客选好的区间
watch(priceBounds, ([lo, hi], [oldLo, oldHi]) => {
  if (lo === oldLo && hi === oldHi) return;
  priceMin.value = lo;
  priceMax.value = hi;
});
const setMin = (value: number) => (priceMin.value = Math.min(Math.max(value || priceBounds.value[0], priceBounds.value[0]), priceMax.value));
const setMax = (value: number) => (priceMax.value = Math.max(Math.min(value || priceBounds.value[1], priceBounds.value[1]), priceMin.value));
const parsePrice = (event: Event) => Number((event.target as HTMLInputElement).value.replace(/[^\d]/g, ""));
const sliderPct = (value: number) => ((value - priceBounds.value[0]) / (priceBounds.value[1] - priceBounds.value[0])) * 100;
// 柱状图：把价格范围分成 24 格，每格数有几栋楼（最高的一格为满高）；选中范围外的柱子变灰
const histogram = computed(() => {
  const [lo, hi] = priceBounds.value;
  const step = (hi - lo) / HIST_BARS;
  const counts = Array.from({ length: HIST_BARS }, () => 0);
  for (const value of prices.value) counts[Math.min(HIST_BARS - 1, Math.floor((value - lo) / step))]!++;
  const top = Math.max(1, ...counts);
  return counts.map((count, index) => ({ height: (count / top) * 100, inRange: lo + step * (index + 1) > priceMin.value && lo + step * index < priceMax.value }));
});

// 房间：0 = 不限，N = 至少 N；上限取当前列表里最大的值
const ROOM_ROWS = computed(() => [
  { key: "beds" as const, label: "Bedrooms", max: Math.max(1, Math.floor(facets.value.maxBeds)) },
  { key: "baths" as const, label: "Bathrooms", max: Math.max(1, Math.floor(facets.value.maxBaths)) }
]);
const rooms = reactive({ beds: 0, baths: 0 });

// 设施筛选项：来自设施字典里勾了“用作筛选项”的设施（key 匹配楼盘的 amenityKeys）。
// 老站按设施名关键词匹配，范围比单个 key 宽，这里用别名补回：屋顶露台含屋顶泳池露台，宠物友好含遛狗区，门卫含 24 小时礼宾，室外泳池含屋顶泳池露台。
const AMENITY_ALIASES: Record<string, string[]> = {
  "rooftop-terrace": ["rooftop-pool-terrace"],
  "pet-friendly": ["dog-run"],
  doorman: ["24-hour-concierge"],
  "outdoor-pool": ["rooftop-pool-terrace"]
};
const AMENITY_OPTIONS = computed(() => filterAmenities.value.map(item => ({ label: item.name.en || item.name.zh, keys: [item.key, ...(AMENITY_ALIASES[item.key] ?? [])] })));
const amenities = ref<string[]>([]);
const toggleAmenity = (label: string) => (amenities.value = amenities.value.includes(label) ? amenities.value.filter(item => item !== label) : [...amenities.value, label]);

const activeCount = computed(
  () => (priceMin.value > priceBounds.value[0] || priceMax.value < priceBounds.value[1] ? 1 : 0) + (rooms.beds ? 1 : 0) + (rooms.baths ? 1 : 0) + (area.value ? 1 : 0) + amenities.value.length
);
const resetFilters = () => {
  priceMin.value = priceBounds.value[0];
  priceMax.value = priceBounds.value[1];
  rooms.beds = 0;
  rooms.baths = 0;
  area.value = "";
  amenities.value = [];
};
// 二级筛选（城市下面的街区）：街区和顺序来自该地区的街区实体（勾了“出现在楼盘筛选”的，楼盘的 area 是其英文名）；
// 标了“前面分组”的街区前面画一条竖线，另起一组（纽约五个街区之后是新泽西）
const areaOptions = computed(() => filterAreas.value.map(item => item.name.en));
const areaSplit = computed(() => filterAreas.value.filter(item => item.groupBreak).map(item => item.name.en));
const area = ref("");

// 街区那一行的展开与收起。能放下几个由浏览器量出来；服务端先按个数估计要不要「更多」按钮，免得挂载后跳一下
const SEG_GUESS = 10;
const segEl = ref<HTMLElement | null>(null);
const segTrack = ref<HTMLElement | null>(null);
const segOpen = ref(false);
const segOverflow = ref(areaOptions.value.length > SEG_GUESS);
const segHeight = ref(0);
/** 收起时第一行放得下的街区数（按原来的顺序） */
const segFit = ref(Infinity);
/** 收起时选中的街区在第一行之外，就把它提到最前面，访客始终看得到自己选了什么 */
const segPinned = computed(() => (!segOpen.value && area.value && areaOptions.value.indexOf(area.value) >= segFit.value ? area.value : ""));
const segOptions = computed(() => (segPinned.value ? [segPinned.value, ...areaOptions.value.filter(opt => opt !== segPinned.value)] : areaOptions.value));
function measureSeg() {
  const track = segTrack.value;
  const room = segEl.value?.parentElement?.clientWidth ?? 0;
  // 手机上这一行不显示，量不到
  if (!track || !room || !track.clientWidth) return;
  const GAP = 2;
  const widths = new Map([...track.querySelectorAll<HTMLElement>("button")].map(el => [el.dataset.area ?? "", el.offsetWidth + (el.dataset.area && areaSplit.value.includes(el.dataset.area) ? 12 : 0) + GAP]));
  const all = [...widths.values()].reduce((sum, width) => sum + width, 0) - GAP;
  segOverflow.value = all > room - 8;
  if (!segOverflow.value) segOpen.value = false;
  nextTick(() => {
    let used = widths.get("") ?? 0;
    let fit = 0;
    for (const opt of areaOptions.value) {
      used += widths.get(opt) ?? 0;
      if (used - GAP > track.clientWidth) break;
      fit++;
    }
    segFit.value = segOverflow.value ? fit : Infinity;
    segHeight.value = track.scrollHeight;
  });
}
// 键盘切换焦点走到收起的街区时自动展开，焦点不会落在看不见的地方
function onSegFocus(event: FocusEvent) {
  const track = segTrack.value;
  if (track && !segOpen.value && (event.target as HTMLElement).offsetTop - track.offsetTop > 10) segOpen.value = true;
}
let segObserver: ResizeObserver | undefined;
onMounted(() => {
  measureSeg();
  // 网页字体到了以后字宽会变
  document.fonts?.ready.then(measureSeg);
  if (segEl.value?.parentElement) {
    segObserver = new ResizeObserver(measureSeg);
    segObserver.observe(segEl.value.parentElement);
  }
});
onBeforeUnmount(() => segObserver?.disconnect());
watch([area, segOpen], () => nextTick(measureSeg));

const priceFiltered = computed(() => priceMin.value > priceBounds.value[0] || priceMax.value < priceBounds.value[1]);
/** 发给后端的筛选条件（不含页码）。起租价没有标价的楼盘不受价格筛选影响，卧室、卫生间是“至少”，设施每一项都要有 */
const filterQuery = computed(() => ({
  region: props.region,
  area: area.value || undefined,
  priceMin: priceMin.value > priceBounds.value[0] ? priceMin.value : undefined,
  priceMax: priceMax.value < priceBounds.value[1] ? priceMax.value : undefined,
  beds: rooms.beds || undefined,
  baths: rooms.baths || undefined,
  amenities: amenities.value.map(label => AMENITY_OPTIONS.value.find(option => option.label === label)?.keys ?? []).filter(keys => keys.length)
}));
// 列表 / 地图：网址带 ?view=map 时是地图模式（地图只在浏览器里画）
// 首次渲染一律是列表（整页会被缓存，不能因网址参数输出不同内容），挂载后再按网址切到地图
const mode = ref<"list" | "map">("list");
onMounted(() => (mode.value = route.query.view === "map" ? "map" : "list"));
watch(() => route.query.view, value => (mode.value = value === "map" ? "map" : "list"));
const setMode = (next: "list" | "map") => {
  if (next === mode.value) return;
  mode.value = next;
  router.replace({ query: { ...route.query, view: next === "map" ? "map" : undefined, page: next === "map" ? undefined : route.query.page } });
};
/** 地图模式的筛选条件（地区单独传给地图） */
const mapFilters = computed(() => {
  const { region: _region, ...rest } = filterQuery.value;
  return rest;
});
// 取数：只保留最后一次请求的结果；取的过程中旧卡片留在原处（变淡），不闪成空白。失败时保持现状
let requestNo = 0;
async function load() {
  const mine = ++requestNo;
  loading.value = true;
  try {
    const next = await fetchBuildingBrowse(api, { ...filterQuery.value, page: page.value, pageSize: PAGE_SIZE });
    if (mine !== requestNo) return;
    result.value = next;
    // 页码超出范围时后端给最后一页
    page.value = next.collection.page;
  } catch {
    // 留着上一次的结果
  } finally {
    if (mine === requestNo) loading.value = false;
  }
}
// 改筛选条件：回到第 1 页；拖动价格滑块时会连续变化，停下来再取
let timer: ReturnType<typeof setTimeout> | undefined;
// 比较的是条件的内容：每次取数后统计会换一份新对象，条件本身没变就不该再取
watch(() => JSON.stringify(filterQuery.value), () => {
  clearTimeout(timer);
  loading.value = true;
  timer = setTimeout(() => {
    if (page.value !== 1) setPageQuery(1);
    page.value = 1;
    load();
  }, 250);
});
onBeforeUnmount(() => clearTimeout(timer));
/** 符合条件的楼盘数（筛选面板按钮上的“显示 N 栋”） */
const shownTotal = computed(() => (on("buildings") ? result.value.total : 0));

// 房源分三类：独家（楼盘打开 exclusive）/ 本季热门 / 公寓合集，标题在 CMS 的页面文案 collections 里；分组在后端做。
// 当前列表里有独家楼盘才有「独家」这一组；还没有楼盘的城市，另两类下面各放「即将上线」占位卡片（soon）。
interface Group { key: string; title: string; items: BuildingCardRef[]; soon?: boolean }
const hasExclusive = computed(() => on("buildings") && facets.value.hasExclusive);
const refs = (items: BuildingBrowse["exclusive"]): BuildingCardRef[] => items.map(item => ({ ...item, position: item.coverPosition }));
const groups = computed<Group[]>(() => {
  if (placeholders.value && !hasExclusive.value) {
    return [
      { key: "popular", title: c("collections.popular.title"), items: [], soon: true },
      { key: "collection", title: c("collections.collection.title"), items: [], soon: true }
    ];
  }
  if (!total.value) return [];
  const sets: Group[] = [
    ...(hasExclusive.value ? [{ key: "exclusive", title: c("collections.exclusive.title"), items: refs(result.value.exclusive) }] : []),
    { key: "popular", title: c("collections.popular.title"), items: refs(result.value.popular) },
    { key: "collection", title: c("collections.collection.title"), items: refs(result.value.collection.list) }
  ];
  // 没筛选时，空的 Popular / Collection 也保留标题，下面放「即将上线」占位卡片，三类（或两类）结构始终完整
  const filtering = Boolean(area.value) || amenities.value.length > 0 || rooms.beds > 0 || rooms.baths > 0 || priceFiltered.value;
  return sets.filter(set => set.items.length || (!filtering && set.key !== "exclusive")).map(set => (set.items.length ? set : { ...set, soon: true }));
});
// 分页：只给「公寓合集」这一组分页（独家、热门本来就少）
const pageCount = computed(() => Math.max(1, Math.ceil(result.value.collection.total / result.value.collection.pageSize)));
/** 页码条：首页、末页和当前页前后各一页，中间用 0 表示省略号 */
const pageWindow = computed(() => {
  const keep = new Set([1, pageCount.value, page.value - 1, page.value, page.value + 1]);
  const out: number[] = [];
  for (let n = 1; n <= pageCount.value; n++) {
    if (!keep.has(n)) continue;
    if (out.length && n - out[out.length - 1]! > 1) out.push(0);
    out.push(n);
  }
  return out;
});
const setPageQuery = (n: number) => router.replace({ query: { ...route.query, page: n > 1 ? String(n) : undefined } });
async function goPage(n: number) {
  if (n === page.value || n < 1 || n > pageCount.value) return;
  page.value = n;
  setPageQuery(n);
  await load();
  document.querySelector(".ls-dev-collection")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
// 浏览器前进、后退改了网址里的页码时跟着取
watch(() => route.query.page, () => {
  const n = pageFromRoute();
  if (n === page.value) return;
  page.value = n;
  load();
});

/** 独家楼盘卡片的 AI Model Room 视频：楼盘的 video（视频地址），没填就显示封面图 */
const modelRoomVideo = (item: BuildingCardRef) => item.video.trim();
const regionLabel = (slug: string) => {
  const item = regions.value.find(entry => entry.slug === slug);
  return item ? bi(item.name) : "";
};

usePageSeo(() => {
  const name = region.value ? bi(region.value.name) : "";
  const path = regionPath("listings", region.value?.slug);
  const crumbs = [
    { "@type": "ListItem", position: 1, name: tx("Home"), item: absoluteUrl(localePath("/")) },
    { "@type": "ListItem", position: 2, name: c("name"), item: absoluteUrl(localePath("/listings")) }
  ];
  if (region.value) crumbs.push({ "@type": "ListItem", position: 3, name, item: absoluteUrl(localePath(path)) });

  const jsonLd: Record<string, unknown>[] = [{ "@type": "BreadcrumbList", itemListElement: crumbs }];

  return {
    title: region.value ? c("seo.regionTitle").replace("{region}", name) : c("seo.title"),
    description: region.value ? c("seo.regionDescription").replace("{region}", name) : c("seo.description"),
    keywords: c("seo.keywords"),
    // 还没有房源的地区页只有一句占位说明，不让搜索引擎收录
    noindex: Boolean(region.value) && !total.value,
    jsonLd
  };
});
</script>
