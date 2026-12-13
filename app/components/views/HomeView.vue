<template>
  <div ref="root" class="pg pg-home">
    <SiteHeader ref="header" :scrolled="navScrolled || !on('hero')" />

    <main id="top">
      <section v-if="on('hero')" id="heroSection" ref="hero" class="hero on-hero" :class="`hero--${heroLayout}`">
        <div class="hero-bg" aria-hidden="true">
          <HomeHeroHarbor v-if="heroLayout === 'harbor'" :image="img('hero.harbor.image')" :placeholder="img('hero.harbor.placeholder')" />
          <div v-else class="hero-frame">
            <video ref="heroVideo" autoplay muted loop playsinline preload="auto" :poster="img('hero.poster')">
              <source :src="raw<string>('hero.video')" type="video/mp4" />
            </video>
            <svg class="hero-type" viewBox="0 0 1280 720" preserveAspectRatio="none" focusable="false">
              <g>
                <text x="139.8" y="296">U</text>
                <text x="317.7" y="296">S</text>
                <text x="472.3" y="296">W</text>
                <text x="722.9" y="296">O</text>
                <text x="938.0" y="296">O</text>
              </g>
            </svg>
            <img class="hero-city" :src="img('hero.cityLayer')" alt="" decoding="async" />
          </div>
        </div>
        <div class="hero-scrim" aria-hidden="true" />
        <HomeHeroCredit
          v-if="heroLayout === 'harbor' && c('hero.credit.short')"
          :short="c('hero.credit.short')"
          :author="c('hero.credit.author')"
          :title="c('hero.credit.title')"
          :note="c('hero.credit.note')"
          :license="c('hero.credit.license')"
          :source-url="raw<string>('hero.credit.sourceUrl')"
          :license-url="raw<string>('hero.credit.licenseUrl')"
        />
        <div class="wrap">
          <!-- 标题里的城市（CMS 里 hero.cityTitle 的 {city}）：地区首页是地区名，全站首页是 hero.cityAll（如「the City」），下面一排城市按钮 -->
          <h1 v-if="cityTitle" class="city-title">
            <span v-html="cityTitle[0]" /><template v-if="regionName">{{ regionName }}</template><button v-else-if="showCities" type="button" class="city-word" :class="{ open: citiesOpen }" aria-controls="heroCities" :aria-expanded="citiesOpen" @click="citiesOpen = !citiesOpen">{{ c("hero.cityAll") }}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button><template v-else>{{ c("hero.cityAll") }}</template><span v-html="cityTitle[1]" />
          </h1>
          <h1 v-else v-html="ch('hero.title')" />
          <!-- 城市按钮默认收起，点「the City」从标题下方展开；链接一直在服务端输出里，搜索引擎能找到各地区首页 -->
          <div v-if="showCities" class="hero-cities-fold" :class="{ open: citiesOpen }">
            <nav id="heroCities" class="hero-cities" :aria-label="tx('Choose your city')" :inert="!citiesOpen">
              <NuxtLink v-for="region in regions" :key="region.slug" class="hero-city-btn" :to="localePath(regionPath('home', region.slug))" @click="saveRegion(region.slug)">
                {{ bi(region.name) }}
              </NuxtLink>
            </nav>
          </div>
          <p class="sub">{{ c("hero.sub") }}</p>
          <!-- 首屏底部的 AI 入口：点开右下角同一个对话窗；离开首屏后才出现右下角悬浮按钮。文字与悬浮按钮共用 CMS「全站通用」的 aiChat.button -->
          <button v-if="siteOn('aiChat')" type="button" class="hero-ask" @click="aiOpenRequest++">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
            <span>{{ site("aiChat.button") }}</span>
          </button>
        </div>
      </section>

      <section v-if="on('about')" id="about" :class="band('about')">
        <div class="wrap">
          <div class="about-split">
            <div class="about-copy">
              <div class="section-head">
                <p class="eyebrow"><span class="idx">{{ no("about") }}</span> {{ c("about.eyebrow") }}</p>
                <h2 v-html="ch('about.title')" />
                <p class="lede"><span v-if="c('about.tag')" class="about-tag">{{ c("about.tag") }}</span> {{ c("about.lede") }}</p>
              </div>
              <NuxtLink class="btn btn-outline on-paper m-hide" :to="localePath(regionPath('about', props.region))">{{ c("about.cta") }}</NuxtLink>
            </div>
            <div ref="statGrid" class="stat-grid2">
              <div v-for="index in list('about.stats')" :key="index" class="stat-item">
                <div class="num" style="color: #000000">
                  <span class="accent" style="color: #000000">{{ shown[index] }}</span><span style="color: #000000">+</span>
                </div>
                <div class="pill">{{ c(`about.stats.${index}.label`) }}</div>
                <p class="desc">{{ c(`about.stats.${index}.desc`) }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section v-if="on('listings') && buildings.length" id="listings" :class="band('listings')">
        <div class="wrap">
          <div class="section-head centered">
            <p class="eyebrow"><span class="idx">{{ no("listings") }}</span> {{ c("listings.eyebrow") }}</p>
            <h2 v-html="ch('listings.title')" />
            <p class="lede">{{ c("listings.lede") }}</p>
          </div>
          <!-- 独家楼盘：内容来自楼盘实体（CMS「新官网楼盘」） -->
          <div class="ls-grid ls-grid-bd">
            <NuxtLink v-for="item in buildings" :key="item.slug" class="ls-card" :to="localePath(`/listings/building/${item.slug}`)">
              <div class="ls-media">
                <img :src="cover(item)" :alt="item.name.en" :style="item.position ? { objectPosition: item.position } : undefined" loading="lazy" />
                <span v-if="bi(item.tag)" class="ls-tag">{{ bi(item.tag) }}</span>
              </div>
              <div class="ls-body">
                <div v-if="item.startingPrice" class="ls-price">
                  <small class="ls-from">{{ lc("building.startingAt") }}</small> ${{ item.startingPrice.toLocaleString("en-US") }}<small>{{ lc("detail.perMonth") }}</small>
                </div>
                <h3><template v-for="(part, i) in addrParts(item.address || bi(item.name))" :key="i"><span v-if="part.zip" class="ls-zip">{{ part.t }}</span><template v-else>{{ part.t }}</template></template></h3>
                <div class="ls-meta">{{ item.summary.map(bi).join(" · ") }}</div>
              </div>
            </NuxtLink>
          </div>
          <div class="ls-more">
            <NuxtLink class="btn btn-outline on-paper" :to="localePath(regionPath('listings', props.region))">{{ c("listings.cta") }}</NuxtLink>
          </div>
        </div>
      </section>

      <section v-if="on('help')" id="help" :class="band('help')">
        <div class="wrap">
          <div class="section-head centered">
            <p class="eyebrow"><span class="idx">{{ no("help") }}</span> {{ c("help.eyebrow") }}</p>
            <h2 v-html="ch('help.title')" />
            <p class="lede">
              {{ c("help.lede") }}
            </p>
          </div>

          <div class="flow" :class="`flow--${helpLayout}`">
            <div v-for="index in list('help.cards')" :key="index" class="media-card flow-step">
              <div v-if="helpLayout !== 'text'" class="media-card-media">
                <SlotImage :src="img(`help.cards.${index}.image`)" :radius="8" :alt="c(`help.cards.${index}.title`)" />
              </div>
              <span v-if="helpLayout !== 'image'" class="flow-no" aria-hidden="true">{{ String(index + 1).padStart(2, "0") }}</span>
              <div class="media-card-body">
                <h3>{{ c(`help.cards.${index}.title`) }}</h3>
                <p>{{ c(`help.cards.${index}.text`) }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section v-if="on('locations')" id="locations" :class="band('locations')">
        <div class="wrap">
          <div class="section-head centered">
            <p class="eyebrow"><span class="idx">{{ no("locations") }}</span> {{ c("locations.eyebrow") }}</p>
            <h2>{{ c("locations.title") }}</h2>
            <p class="lede">
              {{ c("locations.lede") }}
            </p>
          </div>
        </div>
        <div class="wrap">
          <div class="locations-pin-wrap">
            <div ref="locationsRow" class="locations-row">
              <NuxtLink v-for="region in locationCards" :key="region.slug" class="location-card" :to="localePath(`/${region.slug}/city-guide`)">
                <div class="location-media"><SlotImage :src="region.image" :radius="14" :alt="region.name" /></div>
                <div class="location-dark-overlay" />
                <div class="location-label">
                  <span>{{ region.name }}</span>
                </div>
                <div class="location-code">{{ region.shortCode }}</div>
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>

      <section v-if="on('cta')" id="cta" class="cta-band" :class="band('cta')">
        <div class="wrap">
          <p class="eyebrow"><span class="idx">{{ no("cta") }}</span> {{ c("cta.eyebrow") }}</p>
          <h2 v-html="ch('cta.title')" />
          <p class="lede">{{ c("cta.lede") }}</p>
          <div class="btn-row">
            <NuxtLink class="btn btn-pink" :to="localePath(regionPath('contact', props.region))">{{ c("cta.primary") }}</NuxtLink>
            <NuxtLink class="btn btn-outline on-paper" :to="localePath(regionPath('contact', props.region))">{{ c("cta.secondary") }}</NuxtLink>
          </div>
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import "~/assets/css/pages/home.css";
import "~/assets/css/pages/home.extra.css";
import type { Region } from "~~/shared/types/api";

const { bi, tx } = useTx();
const localePath = useLocalePath();
/**
 * 首页。不带地区是全站首页（/），带地区是该地区的首页（/{region}）。
 * 内容来自 CMS 的 home 页面：地区可以只改其中几个区块或隐藏某个区块，其余沿用全站默认。
 */
const props = defineProps<{ region?: string }>();
await useRegion(props.region);
const { c, ch, img, raw, list, on, page } = await usePageContent("home", props.region);
const { c: site, on: siteOn } = await useSite();

// ---- 内容 ----

/** 首屏之后的区块，按页面上的先后顺序；没有楼盘时该区块不展示 */
const BLOCKS = ["about", "listings", "help", "locations", "cta"] as const;
type Block = (typeof BLOCKS)[number];
const blockShown = (key: Block) => on(key) && (key !== "listings" || buildings.value.length > 0);
/** 区块序号：按实际展示的区块从 01 起编号，隐藏的不占号 */
const no = useBlockNumbers(BLOCKS, blockShown);
/** 区块底色：按实际展示的区块白底、浅灰底交替，隐藏某个区块后不会出现两个同色的区块挨在一起 */
const shownBlocks = computed(() => BLOCKS.filter(blockShown));
const band = (key: Block) => (shownBlocks.value.indexOf(key) % 2 === 1 ? "band-raised" : "band-paper");

/**
 * 「我们如何帮你」的版式，各地区在 CMS 里选（help.layout）：
 * image 大图卡片（默认）、text 无图、compact 小图加文字。没填或填了别的值按大图处理。
 */
const HELP_LAYOUTS = ["image", "text", "compact"] as const;
const helpLayout = computed(() => HELP_LAYOUTS.find(layout => layout === raw<string>("help.layout")) ?? "image");

/**
 * 首屏的版式，各地区在 CMS 里选（hero.layout）：
 * video 视频背景加天际线抠图（默认，纽约等地区）、harbor 隔港天际线加实时海面（波士顿）。没填或填了别的值按 video 处理。
 * harbor 版式不输出视频，也就不会下载视频。
 */
const HERO_LAYOUTS = ["video", "harbor"] as const;
const heroLayout = computed(() => HERO_LAYOUTS.find(layout => layout === raw<string>("hero.layout")) ?? "video");

/** 统计数字的数值，顺序与 CMS 里 about.stats 列表一致 */
const statValues = computed(() => list("about.stats").map(index => Number(raw(`about.stats.${index}.value`)) || 0));

const regions = await useRegions();

/**
 * 首屏标题：CMS 里 hero.cityTitle 带一个 {city}（例如「Find Your Place in {city}.」）时，
 * 全站首页把 {city} 换成 hero.cityAll（如「the City」）并在标题下面列出各城市的按钮，地区首页换成地区名。
 * 没填 cityTitle 或写法不对时用原来的 hero.title。
 */
const regionName = computed(() => {
  const region = props.region ? regions.value?.find(item => item.slug === props.region) : undefined;
  return region ? bi(region.name) : "";
});
const cityTitle = computed(() => {
  const parts = ch("hero.cityTitle").split("{city}");
  return parts.length === 2 && (regionName.value || c("hero.cityAll")) ? (parts as [string, string]) : null;
});
const showCities = computed(() => Boolean(cityTitle.value && !regionName.value && regions.value?.length));
/** 标题里的「the City」展开 / 收起下面的城市按钮；按 Esc 收起 */
const citiesOpen = ref(false);
function onCitiesKey(event: KeyboardEvent) {
  if (event.key === "Escape") citiesOpen.value = false;
}
watch(citiesOpen, open => {
  if (!import.meta.client) return;
  if (open) document.addEventListener("keydown", onCitiesKey);
  else document.removeEventListener("keydown", onCitiesKey);
});
onBeforeUnmount(() => document.removeEventListener("keydown", onCitiesKey));
// 精选区展示独家楼盘（楼盘实体）；地区首页只展示本地区的，最多三栋
const { c: lc, on: lOn } = await usePageContent("listings", props.region);
const topBuildings = await useBuildingCards({ region: props.region, limit: 3 });
const { cover } = await useBuildingFields();
// 把地址末尾的邮编单独包出来，手机版用样式隐藏（邮编前的逗号、空格一起隐藏）；CMS 文字末尾的隐藏标记留在最后一段里
const addrParts = (text: string) => {
  const m = text.match(/^(.*?)(,?\s*\d{5}(?:-\d{4})?)(.*)$/s);
  if (!m) return [{ t: text, zip: false }];
  return [{ t: m[1] ?? "", zip: false }, { t: m[2] ?? "", zip: true }, { t: m[3] ?? "", zip: false }];
};
const buildings = computed(() => (lOn("buildings") ? topBuildings.value : []));

/** 地区卡片：顺序和卡片图都以 CMS 的地区设置为准，没配卡片图的地区不出卡片 */
const locationCards = computed(() =>
  (regions.value ?? [])
    .map(region => ({ slug: region.slug, name: bi(region.name), shortCode: region.shortCode, image: region.cover?.url }))
    .filter(region => region.image)
);

/*
 * 地区卡片上的城市全名用打字机字体：英文 Courier Prime，中文站酷小薇（复古印刷宋体），都是 OFL 可商用。
 * 只用在这几个城市名上，所以用 Google Fonts 的 text= 只取用到的字（城市名来自 CMS，新增城市自动带上），中文字体也只有几 KB。
 */
const typewriterFontHref = computed(() => {
  const names = (regions.value ?? []).flatMap(region => [region.name.en, region.name.en.toUpperCase(), region.name.zh ?? ""]);
  const text = [...new Set(names.join(""))].sort().join("");
  return text ? `https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&family=ZCOOL+XiaoWei&display=swap&text=${encodeURIComponent(text)}` : "";
});
useHead(() => ({ link: typewriterFontHref.value ? [{ rel: "stylesheet", href: typewriterFontHref.value }] : [] }));

const absoluteUrl = useAbsoluteUrl();
usePageSeo(() => ({
  title: c("seo.title"),
  description: c("seo.description"),
  keywords: c("seo.keywords"),
  // 地区没有单独配置内容时，地区首页与全站首页相同：canonical 指向全站首页
  canonicalPath: props.region && page.value.resolvedFrom === "global" ? "/" : undefined,
  jsonLd: [
    { "@type": "Organization", name: site("brand.wordmark"), url: absoluteUrl("/"), logo: absoluteUrl(img("seo.logo")) },
    { "@type": "WebSite", name: site("brand.wordmark"), url: absoluteUrl("/") }
  ]
}));

// ---- 交互（移植自原页面脚本，行为保持一致）----

const header = ref<{ el: HTMLElement | null } | null>(null);
const hero = ref<HTMLElement | null>(null);
const heroVideo = ref<HTMLVideoElement | null>(null);
const locationsRow = ref<HTMLElement | null>(null);
const statGrid = ref<HTMLElement | null>(null);
const navScrolled = ref(false);
/** 右下角 AI 按钮：首屏还在视口里时隐藏（SSR 也先隐藏，避免闪一下）；点首屏的入口会让对话窗打开 */
const aiFabHidden = useState("ai-fab-hidden", () => false);
const aiOpenRequest = useState("ai-open-request", () => 0);
aiFabHidden.value = on("hero");
/** 统计数字：服务端直接输出最终值；桌面端滚动到位后从 0 数上来 */
const shown = ref(statValues.value.map(value => value.toLocaleString("en-US")));

const cleanups: (() => void)[] = [];

onMounted(() => {
  const video = heroVideo.value;
  if (video) {
    video.muted = true;
    video.loop = true;
    const tryPlay = () => void video.play()?.catch(() => {});
    tryPlay();
    video.addEventListener("canplay", tryPlay);
    cleanups.push(() => video.removeEventListener("canplay", tryPlay));
  }

  // 首屏滚出视口后导航变成实底
  if (hero.value) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
        navScrolled.value = !entry.isIntersecting;
        aiFabHidden.value = entry.isIntersecting;
      }), { threshold: 0, rootMargin: "-72px 0px 0px 0px" });
    io.observe(hero.value);
    cleanups.push(() => io.disconnect());
  }

  const helpSection = document.getElementById("help");
  const locationsSection = document.getElementById("locations");
  // 手机：每张卡片滚入时各自出现，而不是整段一起
  const phoneReveal = window.matchMedia("(max-width:760px)").matches;
  const revealEach = (elements: Element[]) => {
    const io = new IntersectionObserver(
      entries =>
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("m-in");
            io.unobserve(entry.target);
          }
        }),
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
    );
    elements.forEach(element => io.observe(element));
    cleanups.push(() => io.disconnect());
  };
  const revealOnce = (target: Element | null, section: Element | null) => {
    if (!target || !section) return;
    const io = new IntersectionObserver(
      (entries, observer) =>
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            section.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.2 }
    );
    io.observe(target);
    cleanups.push(() => io.disconnect());
  };

  if (phoneReveal) {
    document.documentElement.classList.add("m-reveal");
    cleanups.push(() => document.documentElement.classList.remove("m-reveal"));
    if (helpSection) revealEach(Array.from(helpSection.querySelectorAll(".flow-step")));
    if (locationsSection) revealEach(Array.from(locationsSection.querySelectorAll(".section-head, .location-card")));
  } else {
    revealOnce(helpSection, helpSection);
    // 观察固定高度的卡片行而不是整段：整段很高，按比例的阈值几乎不会触发
    revealOnce(locationsRow.value, locationsSection);
  }

  // 城市卡片在窄屏上先保持暗色，滚轮逐个点亮；宽屏直接全部显示
  let citiesRevealed = window.innerWidth > 860;
  let startStats: (() => void) | null = null;
  const row = locationsRow.value;
  if (row && window.innerWidth <= 860) {
    const cards = Array.from(row.querySelectorAll(".location-card"));
    const STEP = 240;
    const COOLDOWN = 450;
    let activeIndex = -1;
    let accumulated = 0;
    let steppedAt = 0;
    const paint = () => cards.forEach((card, index) => card.classList.toggle("active", index === activeIndex));
    const onWheel = (event: WheelEvent) => {
      const rect = row.getBoundingClientRect();
      const offset = Math.abs(rect.top + rect.height / 2 - window.innerHeight / 2);
      if (offset > Math.max(140, rect.height / 3)) return;
      const down = event.deltaY > 0;
      if (activeIndex === -1) {
        if (!down) return;
        event.preventDefault();
        activeIndex = 0;
        accumulated = 0;
        steppedAt = Date.now();
        paint();
        return;
      }
      if (down && activeIndex === cards.length - 1) return;
      if (!down && activeIndex === 0) {
        activeIndex = -1;
        accumulated = 0;
        steppedAt = Date.now();
        paint();
        return;
      }
      event.preventDefault();
      const now = Date.now();
      if (now - steppedAt < COOLDOWN) {
        accumulated = 0;
        return;
      }
      accumulated += event.deltaY;
      if (accumulated >= STEP && activeIndex < cards.length - 1) activeIndex += 1;
      else if (accumulated <= -STEP && activeIndex > 0) activeIndex -= 1;
      else return;
      accumulated = 0;
      steppedAt = now;
      paint();
      if (activeIndex === cards.length - 1) {
        citiesRevealed = true;
        startStats?.();
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    cleanups.push(() => window.removeEventListener("wheel", onWheel));
  }

  // 统计数字：手机直接显示最终值；其余设备等城市卡片都亮过、数字进入视口后从 0 数上来
  const grid = statGrid.value;
  if (grid && window.innerWidth > 560) {
    let started = false;
    const targets = statValues.value;
    const countUp = () => {
      const startedAt = performance.now();
      const duration = 1200;
      const step = (now: number) => {
        const t = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        shown.value = targets.map(target => Math.round(target * eased).toLocaleString("en-US"));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const citiesCleared = () => citiesRevealed || window.innerWidth <= 860 || !row || row.getBoundingClientRect().bottom < 0;
    startStats = () => {
      if (started) return;
      const rect = grid.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 0;
      if (!inView || !citiesCleared()) return;
      started = true;
      window.removeEventListener("scroll", startStats!);
      countUp();
    };
    // 还没滚到的时候先归零，等进入视口再数；已经在视口里的直接开始
    const rect = grid.getBoundingClientRect();
    if (rect.top >= window.innerHeight * 0.85 || !citiesCleared()) shown.value = targets.map(() => "0");
    window.addEventListener("scroll", startStats, { passive: true });
    cleanups.push(() => startStats && window.removeEventListener("scroll", startStats));
    startStats();
  }
});

// 整屏吸附 + 平滑滚动：CMS 里按地区开关（home → settings.fullpageSnap）。编辑预览时不启用，免得妨碍点选
const root = ref<HTMLElement | null>(null);
const { active: editing } = useCmsEdit();
let unmounted = false;
onMounted(() => {
  if (raw<boolean>("settings.fullpageSnap") !== true || editing.value || !root.value) return;
  void startFullpageSnap(root.value).then(stop => {
    // 库是按需加载的：加载完成时页面可能已经离开了
    if (unmounted) stop();
    else cleanups.push(stop);
  });
});

onBeforeUnmount(() => {
  aiFabHidden.value = false;
  unmounted = true;
  cleanups.splice(0).forEach(cleanup => cleanup());
});
</script>
