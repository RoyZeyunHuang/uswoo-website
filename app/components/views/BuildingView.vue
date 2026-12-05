<template>
  <div class="pg pg-listings pg-listing-detail pg-building">
    <SiteHeader active="listings" scrolled />

    <main id="top">
      <section class="ld-main">
        <div class="wrap">
          <!-- 面包屑：房源 › 楼盘名（对应参考页顶部的路径） -->
          <nav class="bd-crumbs" :aria-label="tx('Breadcrumb')">
            <NuxtLink :to="localePath('/listings')">{{ c("name") }}</NuxtLink>
            <span aria-hidden="true">›</span>
            <template v-if="regionName">
              <NuxtLink :to="localePath(regionPath('listings', building.region))">{{ regionName }}</NuxtLink>
              <span aria-hidden="true">›</span>
            </template>
            <span aria-current="page">{{ name }}</span>
          </nav>

          <!-- 相册：一张大图加最多四张小图，点任意一张打开全屏查看（版式与房源详情页一致） -->
          <div v-if="photos.length" class="ld-mosaic" :class="{ single: photos.length === 1 }" :data-count="Math.min(photos.length, 5)" role="group" :aria-label="name">
            <button v-for="(photo, index) in shown" :key="photo" type="button" class="ld-tile" :class="{ main: index === 0 }" :aria-label="tx('Show photo {n}').replace('{n}', String(index + 1))" @click="openViewer(index)">
              <img :src="photo" :alt="`${name} ${index + 1}`" :loading="index === 0 ? 'eager' : 'lazy'" decoding="async" />
              <span v-if="index === 0 && tag" class="ls-tag">{{ tag }}</span>
              <!-- 手机上只显示一张大图，用这个按钮提示可以点开看全部照片（桌面上隐藏） -->
              <span v-if="index === 0 && photos.length > 1" class="bd-photos-btn">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                {{ c("detail.allPhotos") }} ({{ photos.length }})
              </span>
              <span v-if="index === shown.length - 1 && photos.length > 1" class="ld-allphotos">{{ c("detail.allPhotos") }} <span aria-hidden="true">›</span></span>
            </button>
          </div>

          <!-- 手机版相册：所有照片横向排开，左右滑动切换（桌面隐藏，见 listings.extra.css）；点一张打开全屏查看 -->
          <div v-if="photos.length" class="bd-swipe-wrap">
            <div class="bd-swipe" role="group" :aria-label="name" @scroll.passive="onSwipe">
              <button v-for="(photo, index) in photos" :key="photo" type="button" class="bd-swipe-slide" :aria-label="tx('Show photo {n}').replace('{n}', String(index + 1))" @click="openViewer(index)">
                <img :src="photo" :alt="`${name} ${index + 1}`" :loading="index === 0 ? 'eager' : 'lazy'" decoding="async" draggable="false" />
              </button>
            </div>
            <span v-if="tag" class="ls-tag">{{ tag }}</span>
            <span v-if="photos.length > 1" class="bd-swipe-count" aria-live="polite">{{ swipeIndex + 1 }} / {{ photos.length }}</span>
          </div>

          <div class="ld-head">
            <div class="ld-head-main">
              <p v-if="tag" class="eyebrow">{{ mk(tag, "tag") }}</p>
              <!-- 名称和起租价同一行，地址与户型合并成一行小字 -->
              <div class="bd-titlerow">
                <h1>{{ mk(name, "name") }}</h1>
                <div v-if="startingPrice" class="ld-price">
                  <small class="bd-from">{{ c("building.startingAt") }}</small> ${{ startingPrice.toLocaleString("en-US") }}<small>{{ c("detail.perMonth") }}</small>
                </div>
              </div>
              <div class="ld-summary bd-meta">
                <span class="bd-addr">{{ mk(text(building, "address") || regionName, "address") }}</span>
                <span v-for="(item, i) in building.summary" :key="i">{{ mk(bi(item), `summary.${i}`) }}</span>
              </div>
            </div>
          </div>

          <!-- 户型与价格：一种户型一行（户型、面积、租金、户型图按钮），数据来自楼盘实体的户型 -->
          <section v-if="allPlans.length" class="bd-prices-sec">
          <h2>{{ c("building.plansTitle") }}</h2>
          <div class="bd-prices">
            <div class="bd-pr-head" aria-hidden="true"><span>{{ tx("Layout") }}</span><span>{{ tx("Size") }}</span><span>{{ tx("Base rent") }}</span><span /></div>
            <ul>
              <li v-for="(plan, planIndex) in visiblePlans" :key="planIndex">
                <span class="bd-pr-room"><b>{{ mk(bi(plan.type), `plans.${planIndex}`) }}</b><small v-if="plan.room">{{ tx("Room") }} {{ plan.room }}</small></span>
                <span class="bd-pr-size"><template v-if="rangeText(plan.sqftMin, plan.sqftMax)">{{ rangeText(plan.sqftMin, plan.sqftMax) }} {{ tx("sq.ft.") }}</template></span>
                <span class="bd-pr-rent"><template v-if="rangeText(plan.priceMin, plan.priceMax, '$')">{{ rangeText(plan.priceMin, plan.priceMax, "$") }}<small>{{ c("detail.perMonth") }}</small></template></span>
                <button type="button" class="bd-pl-btn" @click="plan_ = plan">{{ tx("Floor plan") }}</button>
              </li>
            </ul>
            <!-- 默认只显示前 3 间，其余折叠 -->
            <button v-if="allPlans.length > PLANS_SHOWN" type="button" class="bd-pr-more" :aria-expanded="showAllPlans" @click="showAllPlans = !showAllPlans">
              {{ showAllPlans ? tx("Show fewer") : tx("Show all {n} rooms").replace("{n}", String(allPlans.length)) }}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" :style="{ transform: showAllPlans ? 'rotate(180deg)' : undefined }"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </div>
          </section>

          <!-- Hi City 入住服务：楼盘在 CMS 里打开 hiCity 才展示；标题、说明和服务列表在 CMS 房源页的 building.hiCity 里 -->
          <section v-if="building.hiCity && on('building.hiCity')" class="bd-hicity">
            <h2>{{ c("building.hiCity.title") }}</h2>
            <p class="bd-hicity-lede">{{ c("building.hiCity.lede") }}</p>
            <dl class="bd-hicity-list">
              <div v-for="index in list('building.hiCity.items')" :key="index">
                <!-- eslint-disable-next-line vue/no-v-html -- 图标是写在代码里的固定 SVG，按位置对应 -->
                <span class="bd-hicity-icon" aria-hidden="true" v-html="HI_CITY_ICONS[index] ?? HI_CITY_ICONS[0]" />
                <div class="bd-hicity-text">
                  <dt>{{ c(`building.hiCity.items.${index}.title`) }}</dt>
                  <dd>{{ c(`building.hiCity.items.${index}.text`) }}</dd>
                </div>
              </div>
            </dl>
          </section>

          <!-- 吸顶的分区导航 + 咨询按钮；手机上只留按钮 -->
          <div class="bd-subnav">
            <nav class="bd-subnav-links" :aria-label="tx('On this page')">
              <a href="#bd-overview" :class="{ on: activeSection === 'bd-overview' }">{{ c("detail.overview") }}</a>
              <a v-if="amenityGroups.length" href="#bd-amenities" :class="{ on: activeSection === 'bd-amenities' }">{{ c("building.amenitiesTitle") }}</a>
              <a v-if="others.length" href="#bd-more" :class="{ on: activeSection === 'bd-more' }">{{ c("building.moreTitle") }}</a>
            </nav>
            <div class="bd-subnav-cta">
              <button type="button" class="btn btn-outline on-paper" @click="panel = 'qr'">{{ c("building.contact") }}</button>
              <button type="button" class="btn btn-pink" @click="panel = 'call'">{{ c("building.tour") }}</button>
            </div>
          </div>

          <!-- Get in touch：两个二维码；Schedule a tour：电话 + 邮箱（会议纪要 11.25） -->
          <div v-if="panel" class="bd-pop" @click.self="panel = null">
            <div class="bd-pop-card" role="dialog" aria-modal="true">
              <button type="button" class="bd-pop-x" :aria-label="tx('Close')" @click="panel = null">×</button>
              <template v-if="panel === 'qr'">
                <h3>{{ c("building.contact") }}</h3>
                <ContactQr />
              </template>
              <template v-else>
                <h3>{{ c("building.tour") }}</h3>
                <p v-if="contact.phone.value"><small>{{ tx("Phone") }}</small><a :href="contact.tel.value">{{ contact.phone.value }}</a></p>
                <p v-if="contact.email.value"><small>{{ tx("Email") }}</small><a :href="contact.mailto.value">{{ contact.email.value }}</a></p>
              </template>
            </div>
          </div>

          <!-- 户型图弹窗：没有户型图时显示占位 -->
          <div v-if="plan_" class="bd-pop" @click.self="plan_ = null">
            <div class="bd-pop-card bd-plan-card" role="dialog" aria-modal="true">
              <button type="button" class="bd-pop-x" :aria-label="tx('Close')" @click="plan_ = null">×</button>
              <h3>{{ bi(plan_.type) }}<template v-if="plan_.room"> · {{ tx("Room") }} {{ plan_.room }}</template></h3>
              <img v-if="plan_.image?.url" class="bd-plan-img" :src="plan_.image.url" :alt="bi(plan_.type)" />
              <div v-else class="bd-plan-img" aria-hidden="true">{{ tx("Floor plan coming soon") }}</div>
              <p class="bd-plan-meta"><template v-if="rangeText(plan_.sqftMin, plan_.sqftMax)">{{ rangeText(plan_.sqftMin, plan_.sqftMax) }} {{ tx("sq.ft.") }}</template><template v-if="rangeText(plan_.sqftMin, plan_.sqftMax) && rangeText(plan_.priceMin, plan_.priceMax)"> · </template><template v-if="rangeText(plan_.priceMin, plan_.priceMax)">{{ rangeText(plan_.priceMin, plan_.priceMax, "$") }}{{ c("detail.perMonth") }}</template></p>
            </div>
          </div>

          <div id="bd-overview" class="ld-overview bd-section">
            <h2>{{ c("detail.overview") }}</h2>
            <dl>
              <div v-for="row in overview" :key="row.key">
                <dt>{{ row.label }}</dt>
                <dd>{{ row.value }}</dd>
              </div>
            </dl>

            <!-- 楼盘介绍（左）+ 联系方式（右）：二维码、电话、邮箱直接展示（试排版） -->
            <div class="bd-about-row">
              <div v-if="paragraphs.length" class="bd-about">
                <h3>{{ c("building.descriptionTitle") }}</h3>
                <div class="bd-prose" :class="{ clamped: longText && !expanded }">
                  <p v-for="(text, index) in paragraphs" :key="index">{{ mk(text, "description") }}</p>
                </div>
                <button v-if="longText" type="button" class="bd-more-btn" :aria-expanded="expanded" @click="expanded = !expanded">{{ expanded ? tx("Show less") : tx("Read more") }}</button>
              </div>
              <aside class="bd-contact-side">
                <h3>{{ c("building.contact") }}</h3>
                <ContactQr />
                <h3>{{ c("building.tour") }}</h3>
                <p v-if="contact.phone.value"><small>{{ tx("Phone") }}</small><a :href="contact.tel.value">{{ contact.phone.value }}</a></p>
                <p v-if="contact.email.value"><small>{{ tx("Email") }}</small><a :href="contact.mailto.value">{{ contact.email.value }}</a></p>
              </aside>
            </div>
          </div>

          <!-- 设施与服务：楼盘的设施按分组展示，每组一个小标题加若干条 -->
          <div v-if="amenityGroups.length" id="bd-amenities" class="bd-section bd-amenities">
            <h2>{{ c("building.amenitiesTitle") }}</h2>
            <div class="bd-amenity-grid">
              <div v-for="(group, groupIndex) in amenityGroups" :key="groupIndex">
                <h3>{{ mk(bi(group.title), "amenities") }}</h3>
                <ul>
                  <li v-for="(item, itemIndex) in group.items" :key="itemIndex">
                    <span class="bd-amenity-ico"><AmenityIcon :label="item.icon" /></span>
                    <span>{{ mk(bi(item.name), "amenities") }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- 其他楼盘（同一地区里除了本栋以外的） -->
          <div v-if="others.length" id="bd-more" class="bd-section bd-others">
            <h2>{{ c("building.moreTitle") }}</h2>
            <div class="ls-dev-grid">
              <NuxtLink v-for="item in others" :key="item.slug" class="ls-dev-card" :to="localePath(`/listings/building/${item.slug}`)">
                <div class="ls-dev-media">
                  <img v-if="cover(item)" :src="cover(item)" :alt="text(item, 'name')" :style="item.position ? { objectPosition: item.position } : undefined" loading="lazy" />
                  <span v-if="text(item, 'tag')" class="ls-tag">{{ text(item, "tag") }}</span>
                </div>
                <div class="ls-dev-body">
                  <div>
                    <h3>{{ text(item, "name") }}</h3>
                    <p>{{ text(item, "state") }}</p>
                  </div>
                  <span class="ls-dev-cta">{{ c("buildings.cardCta") }} <span aria-hidden="true">→</span></span>
                </div>
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- 全屏查看：键盘 ← → 切换，Esc 关闭 -->
    <div v-if="viewer !== null" class="ld-viewer" role="dialog" aria-modal="true" :aria-label="name" @click.self="closeViewer">
      <button type="button" class="ld-viewer-close" :aria-label="tx('Close')" @click="closeViewer">×</button>
      <button v-if="photos.length > 1" type="button" class="ld-arrow prev" :aria-label="tx('Previous photo')" @click="step(-1)">‹</button>
      <img :src="photos[viewer]" :alt="name" />
      <button v-if="photos.length > 1" type="button" class="ld-arrow next" :aria-label="tx('Next photo')" @click="step(1)">›</button>
      <span class="ld-count" aria-live="polite">{{ viewer + 1 }} / {{ photos.length }}</span>
    </div>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import "~/assets/css/pages/listings.css";
import "~/assets/css/pages/listing-detail.css";
import "~/assets/css/pages/listings.extra.css";
import type { BuildingPlan } from "~~/shared/types/api";

/** 楼盘页：介绍这栋楼，版式与房源详情页一致（相册、标题、概览表）。楼盘内容来自楼盘实体（CMS「新官网楼盘」）。 */
const props = defineProps<{ building: BuildingRef }>();
const { tx, bi } = useTx();
const { c, list, on } = await usePageContent("listings");
const contact = await useContactInfo();

const { text, cover } = await useBuildingFields();
const name = computed(() => text(props.building, "name"));
const tag = computed(() => text(props.building, "tag"));
const startingPrice = computed(() => props.building.startingPrice ?? 0);
const yearBuilt = computed(() => props.building.yearBuilt ?? 0);
const localePath = useLocalePath();
const regions = await useRegions();
const site = await useSite();
// 告诉右下角的 AI 浮窗当前在看哪栋楼（浮窗里显示"正在看：xxx"标签）
const viewing = useState<{ slug: string; name: string } | null>("ai-chat-viewing", () => null);
viewing.value = { slug: props.building.slug, name: props.building.name.en || props.building.name.zh };
onBeforeUnmount(() => (viewing.value = null));

// 楼盘介绍：description 按换行分段
const paragraphs = computed(() =>
  bi(props.building.description)
    .split(/\n+/)
    .map(text => text.trim())
    .filter(Boolean)
);
const expanded = ref(false);
const longText = computed(() => paragraphs.value.join("").length > 420);

// 设施与服务：按分组展示；图标按设施的中英文原文挑
const amenityGroups = computed(() =>
  props.building.amenities
    .map(group => ({ title: group.title, items: group.items.filter(leaf => bi(leaf)).map(leaf => ({ name: leaf, icon: `${leaf.en ?? ""} ${leaf.zh ?? ""}`.trim() })) }))
    .filter(group => group.items.length)
);

// 其他楼盘
const allBuildings = await useBuildings();
const others = computed(() => allBuildings.value.filter(item => item.slug !== props.building.slug && item.region === props.building.region).slice(0, 4));

const regionName = computed(() => {
  const item = regions.value.find(entry => entry.slug === props.building.region);
  return item ? bi(item.name) : "";
});

// ---- 相册（逻辑与房源详情页相同） ----
// CMS 预览里给图片地址带上字段标记（点图片定位到“图片”页签），访客看到的地址不变
const edit = useCmsEdit();
const mk = (text: string, path: string) => (edit.active.value && text ? text + cmsMark(`building:${path}`) : text);
const photos = computed(() =>
  [cover(props.building) ? cover(props.building) + (edit.active.value ? cmsImageMark("building:cover") : "") : "", ...props.building.gallery.map((item, index) => item.url + (edit.active.value ? cmsImageMark(`building:gallery.${index}`) : ""))].filter(Boolean)
);
const shown = computed(() => photos.value.slice(0, 5));
const viewer = ref<number | null>(null);
// 手机相册：滑到第几张（按滚动位置换算）
const swipeIndex = ref(0);
function onSwipe(event: Event) {
  const el = event.currentTarget as HTMLElement;
  swipeIndex.value = Math.round(el.scrollLeft / (el.clientWidth || 1));
}
const openViewer = (index: number) => (viewer.value = index);
const closeViewer = () => (viewer.value = null);
function step(delta: number) {
  const count = photos.value.length;
  if (count > 1 && viewer.value !== null) viewer.value = (viewer.value + delta + count) % count;
}
function onKey(event: KeyboardEvent) {
  if (viewer.value === null) return;
  if (event.key === "Escape") closeViewer();
  else if (event.key === "ArrowLeft") step(-1);
  else if (event.key === "ArrowRight") step(1);
}
watch(viewer, (value) => {
  if (import.meta.client) document.body.style.overflow = value === null ? "" : "hidden";
});
// 吸顶导航高亮当前读到的分区：哪个分区的顶部最后越过屏幕上方三分之一处，就高亮哪个
const activeSection = ref("bd-overview");
function updateActive() {
  const line = window.innerHeight * 0.33;
  let current = "bd-overview";
  for (const id of ["bd-overview", "bd-amenities", "bd-more"]) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) current = id;
  }
  activeSection.value = current;
}
onMounted(() => {
  window.addEventListener("keydown", onKey);
  window.addEventListener("scroll", updateActive, { passive: true });
  updateActive();
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  window.removeEventListener("scroll", updateActive);
  document.body.style.overflow = "";
});

/** 户型与价格：一项是一种户型（同步户型是价格、面积区间，手工户型带房号）；默认只显示前 3 项，其余折叠 */
const PLANS_SHOWN = 3;
const showAllPlans = ref(false);
const allPlans = computed(() => props.building.plans);
/** 区间显示：只有一个值或两端相同就显示一个数，否则“低–高” */
const rangeText = (lo: number | null, hi: number | null, prefix = "") => {
  const a = lo || hi || 0;
  const b = hi || lo || 0;
  if (!a) return "";
  const fmt = (n: number) => `${prefix}${n.toLocaleString("en-US")}`;
  return a === b ? fmt(a) : `${fmt(a)}–${fmt(b)}`;
};
const visiblePlans = computed(() => (showAllPlans.value ? allPlans.value : allPlans.value.slice(0, PLANS_SHOWN)));
/** 咨询弹窗：二维码 / 电话 + 邮箱 */
const panel = ref<"qr" | "call" | null>(null);
/** 当前打开的户型图弹窗 */
const plan_ = ref<BuildingPlan | null>(null);

/** Hi City 服务的图标：固定的 SVG，按 CMS 里 building.hiCity.items 的位置对应（服务名称和说明在 CMS 里） */
const hiIcon = (paths: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const HI_CITY_ICONS = [
  hiIcon('<path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/>'),
  hiIcon('<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2"/>'),
  hiIcon('<path d="M3 9a14 14 0 0 1 18 0M6 12.5a9 9 0 0 1 12 0M9 16a4 4 0 0 1 6 0"/><circle cx="12" cy="19" r="1"/>'),
  hiIcon('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  hiIcon('<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>'),
  hiIcon('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10l1.5 1.5L13 9M9 16h6"/>'),
  hiIcon('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  hiIcon('<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19c0 1.5-2 2-5 2"/>')
];

// 概览：四张要点卡片（起租价、位置、建成年份、合作方式），没填的不显示。楼盘名已经是页面标题，不再重复
const overview = computed(() =>
  [
    { key: "price", label: c("building.startingAt"), value: startingPrice.value ? `$${startingPrice.value.toLocaleString("en-US")}${c("detail.perMonth")}` : "" },
    { key: "location", label: c("building.facts.location"), value: text(props.building, "state") || regionName.value },
    { key: "year", label: c("building.facts.yearBuilt"), value: yearBuilt.value ? String(yearBuilt.value) : "" },
    { key: "partnership", label: c("building.facts.partnership"), value: tag.value }
  ].filter(row => row.value)
);

// 楼盘的价格、户型等目前还是占位资料，先不让搜索引擎收录
usePageSeo(() => ({
  title: bi(props.building.seo.title) || `${name.value} | ${site.c("brand.wordmark")}`,
  description: bi(props.building.seo.description) || undefined,
  // 示例楼盘照常展示，但不让搜索引擎收录
  noindex: props.building.isSample
}));
</script>
