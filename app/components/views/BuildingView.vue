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
              <ProgressiveImage :src="photo" :max-width="index === 0 ? 1600 : 960" sizes="(max-width: 860px) 100vw, 50vw" :alt="`${name} ${index + 1}`" :loading="index === 0 ? 'eager' : 'lazy'" />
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
                <ProgressiveImage :src="photo" :max-width="1600" :alt="`${name} ${index + 1}`" :loading="index === 0 ? 'eager' : 'lazy'" draggable="false" />
              </button>
            </div>
            <span v-if="tag" class="ls-tag">{{ tag }}</span>
            <span v-if="photos.length > 1" class="bd-swipe-count" aria-live="polite">{{ swipeIndex + 1 }} / {{ photos.length }}</span>
          </div>

          <!-- 视频或虚拟看房：楼盘填了链接才显示，新窗口打开（只认 https 链接） -->
          <a v-if="tourUrl" class="bd-tour-link" :href="tourUrl" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            {{ tx("Video / virtual tour") }}
          </a>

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

          <!-- 联系方式放在户型与价格上面：二维码、电话、邮箱直接展示，电脑版横排 -->
          <aside class="bd-contact-top">
            <div class="bd-ct-info">
              <h3>{{ c("building.tour") }}</h3>
              <p v-if="contact.phone.value"><small>{{ tx("Phone") }}</small><a :href="contact.tel.value" @click="trackContact('tel', subject, building.region)">{{ contact.phone.value }}</a></p>
              <p v-if="contact.email.value"><small>{{ tx("Email") }}</small><a :href="contact.mailto.value" @click="trackContact('email', subject, building.region)">{{ contact.email.value }}</a></p>
            </div>
            <div class="bd-ct-qr">
              <ContactQr :region="building.region" />
            </div>
            <div class="bd-ct-actions">
              <button type="button" class="btn bd-ct-solid" @click="panel = 'call'">{{ c("building.tour") }}</button>
              <button type="button" class="btn bd-ct-ghost" @click="openQr">{{ c("building.contact") }}</button>
              <button type="button" class="bd-ct-link" @click="leadOpen = true">{{ tx("Leave your details") }}</button>
            </div>
          </aside>

          <!-- 户型与价格：一种户型一行（户型、面积、租金、户型图按钮），数据来自楼盘实体的户型 -->
          <section v-if="!showUnits && allPlans.length" class="bd-prices-sec">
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

          <!-- 逐套展示：一套可租单元一行（房号、户型、面积、价格、朝向…加这栋楼自定义的列）；整列都为空的列不显示 -->
          <section v-else-if="unitRows.length" class="bd-prices-sec bd-units-sec">
          <h2>{{ c("building.plansTitle") }}</h2>
          <div class="bd-prices bd-units">
            <div v-if="unitTabs.length > 2" class="bd-un-tabs" role="tablist" :aria-label="tx('Layout')">
              <button v-for="tab in unitTabs" :key="tab.key" type="button" role="tab" class="bd-un-tab" :class="{ on: unitTab === tab.key }" :aria-selected="unitTab === tab.key" @click="selectUnitTab(tab.key)">{{ tab.label }}</button>
            </div>
            <div class="bd-un-table" :style="{ '--bd-un-cols': unitColumns.length }">
              <div class="bd-un-head">
                <span v-for="col in unitColumns" :key="col.key">
                  <button v-if="col.key === 'price'" type="button" class="bd-un-sort" :aria-label="tx('Sort by price')" @click="toggleSort">{{ col.label }}<i aria-hidden="true">{{ sortDir === "asc" ? "↑" : sortDir === "desc" ? "↓" : "↕" }}</i></button>
                  <template v-else>{{ col.label }}</template>
                </span>
                <span />
              </div>
              <ul>
                <li v-for="row in visibleUnits" :key="row.index" class="bd-un-row" :class="{ 'bd-un-dhide': row.desktopHidden, 'bd-un-mhide': row.mobileHidden }">
                  <span v-for="col in unitColumns" :key="col.key" :class="`bd-un-${col.kind}`" :data-label="col.label">{{ col.key === "unit" ? mk(unitCell(row.unit, col), `units.${row.index}`) : unitCell(row.unit, col) }}</span>
                  <button type="button" class="bd-pl-btn" @click="unit_ = row.unit">{{ tx("Floor plan") }}</button>
                </li>
              </ul>
            </div>
            <!-- 桌面超过 12 套、手机任一户型超过 3 套才有这个按钮；只在其中一端需要时，另一端用样式藏起来 -->
            <button v-if="moreOnDesktop || moreOnMobile" type="button" class="bd-pr-more" :class="{ 'bd-un-dhide': !moreOnDesktop, 'bd-un-mhide': !moreOnMobile }" :aria-expanded="showAllUnits" @click="showAllUnits = !showAllUnits">
              {{ showAllUnits ? tx("Show fewer") : tx("Show all {n} units").replace("{n}", String(filteredUnits.length)) }}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" :style="{ transform: showAllUnits ? 'rotate(180deg)' : undefined }"><path d="m6 9 6 6 6-6" /></svg>
            </button>
            <p v-if="building.unitsTotal > (building.units?.length ?? 0)" class="bd-un-note">{{ tx("Showing {n} of {total} units").replace("{n}", String(building.units?.length ?? 0)).replace("{total}", String(building.unitsTotal)) }}</p>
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
              <a v-if="hasLocation" href="#bd-location" :class="{ on: activeSection === 'bd-location' }">{{ tx("Location") }}</a>
              <a v-if="others.length" href="#bd-more" :class="{ on: activeSection === 'bd-more' }">{{ c("building.moreTitle") }}</a>
            </nav>
            <div class="bd-subnav-cta">
              <button type="button" class="btn btn-outline on-paper" @click="openQr">{{ c("building.contact") }}</button>
              <button type="button" class="btn btn-pink" @click="panel = 'call'">{{ c("building.tour") }}</button>
            </div>
          </div>

          <!-- Get in touch：两个二维码；Schedule a tour：电话 + 邮箱（会议纪要 11.25） -->
          <div v-if="panel" class="bd-pop" @click.self="panel = null">
            <div class="bd-pop-card" role="dialog" aria-modal="true">
              <button type="button" class="bd-pop-x" :aria-label="tx('Close')" @click="panel = null">×</button>
              <template v-if="panel === 'qr'">
                <h3>{{ c("building.contact") }}</h3>
                <ContactQr :region="building.region" />
              </template>
              <template v-else>
                <h3>{{ c("building.tour") }}</h3>
                <p v-if="contact.phone.value"><small>{{ tx("Phone") }}</small><a :href="contact.tel.value" @click="trackContact('tel', subject, building.region)">{{ contact.phone.value }}</a></p>
                <p v-if="contact.email.value"><small>{{ tx("Email") }}</small><a :href="contact.mailto.value" @click="trackContact('email', subject, building.region)">{{ contact.email.value }}</a></p>
                <div class="bd-pop-lead">
                  <h4>{{ tx("Or leave your details and we'll reach out") }}</h4>
                  <LeadForm source="building" :region="building.region" :subject="subject" />
                </div>
              </template>
            </div>
          </div>

          <LeadDialog v-model="leadOpen" source="building" :title="tx('Leave your details')" :region="building.region" :subject="subject" />

          <!-- 户型图弹窗：没有户型图时显示占位 -->
          <div v-if="plan_" class="bd-pop" @click.self="plan_ = null">
            <div class="bd-pop-card bd-plan-card" role="dialog" aria-modal="true">
              <button type="button" class="bd-pop-x" :aria-label="tx('Close')" @click="plan_ = null">×</button>
              <h3>{{ bi(plan_.type) }}<template v-if="plan_.room"> · {{ tx("Room") }} {{ plan_.room }}</template></h3>
              <ProgressiveImage v-if="plan_.image?.url" class="bd-plan-img" :src="plan_.image.url" :max-width="1600" fit="contain" :width="plan_.image.width || undefined" :height="plan_.image.height || undefined" :alt="bi(plan_.type)" />
              <div v-else class="bd-plan-img" aria-hidden="true">{{ tx("Floor plan coming soon") }}</div>
              <p class="bd-plan-meta"><template v-if="rangeText(plan_.sqftMin, plan_.sqftMax)">{{ rangeText(plan_.sqftMin, plan_.sqftMax) }} {{ tx("sq.ft.") }}</template><template v-if="rangeText(plan_.sqftMin, plan_.sqftMax) && rangeText(plan_.priceMin, plan_.priceMax)"> · </template><template v-if="rangeText(plan_.priceMin, plan_.priceMax)">{{ rangeText(plan_.priceMin, plan_.priceMax, "$") }}{{ c("detail.perMonth") }}</template></p>
            </div>
          </div>

          <!-- 单元户型图弹窗：标题带房号，没有户型图时显示占位 -->
          <div v-if="unit_" class="bd-pop" @click.self="unit_ = null">
            <div class="bd-pop-card bd-plan-card" role="dialog" aria-modal="true">
              <button type="button" class="bd-pop-x" :aria-label="tx('Close')" @click="unit_ = null">×</button>
              <h3>{{ tx("Apt") }} {{ unit_.unit }} · {{ bi(unit_.type) }}</h3>
              <ProgressiveImage v-if="unit_.image?.url" class="bd-plan-img" :src="unit_.image.url" :max-width="1600" fit="contain" :width="unit_.image.width || undefined" :height="unit_.image.height || undefined" :alt="`${tx('Apt')} ${unit_.unit}`" />
              <div v-else class="bd-plan-img" aria-hidden="true">{{ tx("Floor plan coming soon") }}</div>
              <p class="bd-plan-meta"><template v-if="unit_.sqft">{{ unit_.sqft.toLocaleString("en-US") }} {{ tx("sq.ft.") }}</template><template v-if="unit_.sqft && unit_.price"> · </template><template v-if="unit_.price">${{ unit_.price.toLocaleString("en-US") }}{{ c("detail.perMonth") }}</template></p>
            </div>
          </div>

          <div id="bd-overview" class="ld-overview bd-section">
            <h2>{{ c("detail.overview") }}</h2>
            <dl :style="overviewGrid">
              <div v-for="row in overview" :key="row.key">
                <dt>{{ row.label }}</dt>
                <dd>{{ row.value }}</dd>
              </div>
            </dl>

            <!-- 楼盘介绍（左）+ 联系方式（右）：二维码、电话、邮箱直接展示（试排版） -->
            <div v-if="paragraphs.length" class="bd-about-row bd-about-solo">
              <div v-if="paragraphs.length" class="bd-about">
                <h3>{{ c("building.descriptionTitle") }}</h3>
                <div class="bd-prose" :class="{ clamped: longText && !expanded }">
                  <p v-for="(text, index) in paragraphs" :key="index">{{ mk(text, "description") }}</p>
                </div>
                <button v-if="longText" type="button" class="bd-more-btn" :aria-expanded="expanded" @click="expanded = !expanded">{{ expanded ? tx("Show less") : tx("Read more") }}</button>
              </div>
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

          <!-- 位置：楼盘有坐标才显示；地址没勾选「展示地址」时只有地图，不写门牌 -->
          <div v-if="hasLocation" id="bd-location" class="bd-section bd-location">
            <h2>{{ tx("Location") }}</h2>
            <p v-if="building.address" class="bd-loc-addr">{{ building.address }}<template v-if="building.area"> · {{ building.area }}</template></p>
            <ClientOnly>
              <BuildingLocationMap :lat="building.lat!" :lng="building.lng!" :label="name" />
              <template #fallback><div class="bd-loc-ph" /></template>
            </ClientOnly>
          </div>

          <!-- 其他楼盘（同一地区里除了本栋以外的） -->
          <div v-if="others.length" id="bd-more" class="bd-section bd-others">
            <h2>{{ c("building.moreTitle") }}</h2>
            <div class="ls-dev-grid">
              <NuxtLink v-for="item in others" :key="item.slug" class="ls-dev-card" :to="localePath(`/listings/building/${item.slug}`)">
                <div class="ls-dev-media">
                  <ProgressiveImage v-if="cover(item)" :src="cover(item)" :alt="text(item, 'name')" :max-width="960" :object-position="item.position" loading="lazy" />
                  <span v-if="text(item, 'tag')" class="ls-tag">{{ text(item, "tag") }}</span>
                </div>
                <div class="ls-dev-body">
                  <div>
                    <h3>{{ text(item, "name") }}</h3>
                    <p>{{ item.area || text(item, "state") }}</p>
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
      <ProgressiveImage :src="photos[viewer]" :max-width="2400" fit="contain" :alt="name" :style="viewerSize(viewerMedia)" />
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
import type { BuildingPlan, BuildingUnit, BuildingUnitField } from "~~/shared/types/api";

/** 楼盘页：介绍这栋楼，版式与房源详情页一致（相册、标题、概览表）。楼盘内容来自楼盘实体（CMS「新官网楼盘」）。 */
const props = defineProps<{ building: BuildingRef }>();
const { tx, bi } = useTx();
// 用到 useRoute、useTx，要在第一个 await 之前调用
const { trackContact } = useLeads();
const { c, list, on } = await usePageContent("listings");
// 楼盘页网址不带地区，联系电话、二维码按这栋楼所在的地区取
const contact = await useContactInfo(props.building.region);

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

// 位置地图：有坐标才显示
const hasLocation = computed(() => typeof props.building.lat === "number" && typeof props.building.lng === "number");

// 其他楼盘
// 可视化编辑预览（cms-preview）里的草稿可能还没有标识和地区，这时不取
const others = props.building.slug && props.building.region ? await useBuildingCards({ region: props.building.region, exclude: props.building.slug, limit: 4 }) : computed(() => []);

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
const tourUrl = computed(() => (/^https:\/\//i.test(props.building.video ?? "") ? props.building.video : ""));
const viewer = ref<number | null>(null);
// 手机相册：滑到第几张（按滚动位置换算）
const swipeIndex = ref(0);
function onSwipe(event: Event) {
  const el = event.currentTarget as HTMLElement;
  swipeIndex.value = Math.round(el.scrollLeft / (el.clientWidth || 1));
}
const openViewer = (index: number) => (viewer.value = index);
const closeViewer = () => (viewer.value = null);
/** 全屏查看的这张图的原始尺寸，用来在加载前就占好位置 */
const viewerMedia = computed(() => {
  const url = viewer.value === null ? "" : photos.value[viewer.value]?.split("#")[0];
  return [props.building.cover, ...props.building.gallery].find(media => media?.url === url);
});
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
  for (const id of ["bd-overview", "bd-amenities", "bd-location", "bd-more"]) {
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

// ---- 逐套展示 ----
/** 官网只认 unitDisplay：为 units 且确实有单元时才逐套展示，其余一律按户型合并 */
const showUnits = computed(() => props.building.unitDisplay === "units" && (props.building.units?.length ?? 0) > 0);
const UNITS_SHOWN = 12;
const showAllUnits = ref(false);
const unitTab = ref("all");
const sortDir = ref<"none" | "asc" | "desc">("none");
const indexed = computed(() => (showUnits.value ? (props.building.units ?? []) : []).map((unit, index) => ({ unit, index })));
const unitRows = computed(() => indexed.value);
/** 按户型切换的标签：“全部”加每种户型（按单元里首次出现的顺序） */
const unitTabs = computed(() => {
  const labels: string[] = [];
  for (const { unit } of indexed.value) {
    const label = bi(unit.type);
    if (label && !labels.includes(label)) labels.push(label);
  }
  return [{ key: "all", label: tx("All") }, ...labels.map(label => ({ key: label, label }))];
});
const filteredUnits = computed(() => {
  const rows = unitTab.value === "all" ? indexed.value : indexed.value.filter(row => bi(row.unit.type) === unitTab.value);
  if (sortDir.value === "none") return rows;
  const factor = sortDir.value === "asc" ? 1 : -1;
  // 没有价格的排最后
  return [...rows].sort((a, b) => (a.unit.price === null ? 1 : b.unit.price === null ? -1 : (a.unit.price - b.unit.price) * factor));
});
/** 手机版每种户型先显示前几套，避免一屏全是单元 */
const UNITS_PER_TYPE_MOBILE = 3;
/**
 * 收起时：桌面显示前 12 套，手机每种户型显示前 3 套。
 * 服务端不知道屏幕宽度，所以两端要显示的行都输出，各自多出来的行用样式在对应宽度下隐藏
 */
const unitVisibility = computed(() => {
  const seen = new Map<string, number>();
  return filteredUnits.value.map((row, order) => {
    const type = bi(row.unit.type);
    const n = (seen.get(type) ?? 0) + 1;
    seen.set(type, n);
    return { ...row, desktopHidden: order >= UNITS_SHOWN, mobileHidden: n > UNITS_PER_TYPE_MOBILE };
  });
});
const moreOnDesktop = computed(() => unitVisibility.value.some(row => row.desktopHidden));
const moreOnMobile = computed(() => unitVisibility.value.some(row => row.mobileHidden));
const visibleUnits = computed(() =>
  showAllUnits.value
    ? unitVisibility.value.map(row => ({ ...row, desktopHidden: false, mobileHidden: false }))
    : unitVisibility.value.filter(row => !row.desktopHidden || !row.mobileHidden)
);
function selectUnitTab(key: string) {
  unitTab.value = key;
  showAllUnits.value = false;
}
function toggleSort() {
  sortDir.value = sortDir.value === "none" ? "asc" : sortDir.value === "asc" ? "desc" : "none";
}

const DIRECTIONS: Record<string, () => string> = {
  N: () => tx("North"),
  NE: () => tx("Northeast"),
  E: () => tx("East"),
  SE: () => tx("Southeast"),
  S: () => tx("South"),
  SW: () => tx("Southwest"),
  W: () => tx("West"),
  NW: () => tx("Northwest")
};

interface UnitColumn {
  key: string;
  label: string;
  /** 样式类别 */
  kind: string;
  field?: BuildingUnitField;
}
const isFilled = (value: unknown) => value !== null && value !== undefined && value !== "";
/** 整列都为空的列不显示；房号、户型一定显示 */
const unitColumns = computed<UnitColumn[]>(() => {
  const rows = indexed.value.map(row => row.unit);
  const has = (pick: (unit: BuildingUnit) => unknown) => rows.some(unit => isFilled(pick(unit)));
  const cols: UnitColumn[] = [
    { key: "unit", label: tx("Apt"), kind: "unit" },
    { key: "type", label: tx("Layout"), kind: "type" }
  ];
  if (has(unit => unit.sqft)) cols.push({ key: "sqft", label: tx("Size"), kind: "size" });
  if (has(unit => unit.price)) cols.push({ key: "price", label: tx("Base rent"), kind: "rent" });
  if (has(unit => unit.exposure.length || null)) cols.push({ key: "exposure", label: tx("Exposure"), kind: "text" });
  if (has(unit => unit.floor)) cols.push({ key: "floor", label: tx("Floor"), kind: "text" });
  if (has(unit => unit.availableFrom)) cols.push({ key: "available", label: tx("Available"), kind: "text" });
  for (const field of props.building.unitFields ?? []) {
    if (has(unit => unit.extra[field.key])) cols.push({ key: `extra.${field.key}`, label: bi(field.label), kind: "text", field });
  }
  return cols;
});
/** 已经过去的可入住日显示成“现在”（日期按纽约时区算在服务端和浏览器上可能差一天，所以只和 UTC 日期比） */
const availableText = (date: string | null) => {
  if (!date) return "";
  return date <= new Date().toISOString().slice(0, 10) ? tx("Now") : date;
};
function unitCell(unit: BuildingUnit, col: UnitColumn): string {
  switch (col.key) {
    case "unit": return unit.unit;
    case "type": return bi(unit.type);
    case "sqft": return unit.sqft ? `${unit.sqft.toLocaleString("en-US")} ${tx("sq.ft.")}` : "";
    case "price": return unit.price ? `$${unit.price.toLocaleString("en-US")}` : "";
    case "exposure": return unit.exposure.map(direction => DIRECTIONS[direction]?.() ?? direction).join(" · ");
    case "floor": return unit.floor === null ? "" : String(unit.floor);
    case "available": return availableText(unit.availableFrom);
  }
  const field = col.field;
  const value = field ? unit.extra[field.key] : null;
  if (!field || !isFilled(value)) return "";
  if (field.type === "bool") return value ? tx("Yes") : tx("No");
  if (field.type === "number" && typeof value === "number") return value.toLocaleString("en-US");
  if (field.type === "select") return bi(field.options?.find(option => option.value === value)?.label) || String(value);
  return String(value);
}
/** 当前打开的单元户型图弹窗 */
const unit_ = ref<BuildingUnit | null>(null);

/** 咨询弹窗：二维码 / 电话 + 邮箱 */
const panel = ref<"qr" | "call" | null>(null);
// ---- 线索收集：留资表单带上这栋楼；点电话、点邮箱、打开二维码各记一条匿名记录 ----
const subject = computed<LeadRef>(() => ({ refType: "building", refKey: props.building.slug, refLabel: props.building.name.en || props.building.name.zh || props.building.slug }));
const leadOpen = ref(false);
function openQr() {
  panel.value = "qr";
  trackContact("qr", subject.value, props.building.region);
}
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

/** 城市：从地址里取（“街道, 城市, 州 邮编”的倒数第二段）；和所在地区同名时用地区的中英文名，取不到就用地区名 */
const cityName = computed(() => {
  const parts = (props.building.address ?? "").split(",").map(part => part.trim()).filter(Boolean);
  const fromAddress = parts.length >= 3 ? parts[parts.length - 2] : "";
  const region = regions.value.find(entry => entry.slug === props.building.region);
  if (!fromAddress || (region && fromAddress.toLowerCase() === (region.name.en ?? "").toLowerCase())) return regionName.value || fromAddress;
  return fromAddress;
});
const locationText = computed(() => [cityName.value, text(props.building, "state")].filter(Boolean).join(", "));

/** 户型、卫浴、面积的范围：逐套展示时按单元算，否则按户型算 */
const layoutSource = computed(() =>
  showUnits.value
    ? (props.building.units ?? []).map(unit => ({ type: unit.type, bedrooms: unit.bedrooms, bathrooms: unit.bathrooms, sqftMin: unit.sqft, sqftMax: unit.sqft }))
    : props.building.plans
);
/**
 * 户型范围用行内通用的简写，中英文都不翻译：0 卧是 Studio，其余写成“卧室数b卫生间数b”（如 3b2b），
 * 取最小和最大的户型连成“Studio – 3b2b”
 */
const layoutCode = (bedrooms: number, bathrooms: number | null) =>
  bedrooms === 0 ? "Studio" : `${bedrooms}b${bathrooms ? bathrooms : ""}${bathrooms ? "b" : ""}`;
const layoutRange = computed(() => {
  const items = layoutSource.value.filter((item): item is typeof item & { bedrooms: number } => typeof item.bedrooms === "number");
  if (!items.length) return "";
  const minBeds = Math.min(...items.map(item => item.bedrooms));
  const maxBeds = Math.max(...items.map(item => item.bedrooms));
  // 同样卧室数的户型里，卫生间取最少（最小一端）和最多（最大一端）
  const baths = (beds: number, pick: (...n: number[]) => number) => {
    const values = items.filter(item => item.bedrooms === beds).map(item => item.bathrooms).filter((n): n is number => typeof n === "number" && n > 0);
    return values.length ? pick(...values) : null;
  };
  const first = layoutCode(minBeds, baths(minBeds, Math.min));
  const last = layoutCode(maxBeds, baths(maxBeds, Math.max));
  return first === last ? first : `${first} – ${last}`;
});
const bathRange = computed(() => {
  const values = layoutSource.value.map(item => item.bathrooms).filter((n): n is number => typeof n === "number" && n > 0);
  return values.length ? rangeText(Math.min(...values), Math.max(...values)) : "";
});
const sizeRange = computed(() => {
  const values = layoutSource.value.flatMap(item => [item.sqftMin, item.sqftMax]).filter((n): n is number => typeof n === "number" && n > 0);
  return values.length ? `${rangeText(Math.min(...values), Math.max(...values))} ${tx("sq.ft.")}` : "";
});
/** 在租套数：逐套展示时是单元总数，否则把同步户型的可租套数加起来 */
const availableCount = computed(() =>
  showUnits.value ? props.building.unitsTotal : props.building.plans.reduce((sum, plan) => sum + (plan.availableCount ?? 0), 0)
);

// 概览：要点卡片（起租价、位置、街区、户型、卫浴、面积、在租套数、建成年份、开发商、合作方式），没填的不显示。楼盘名已经是页面标题，不再重复
const overview = computed(() =>
  [
    { key: "price", label: c("building.startingAt"), value: startingPrice.value ? `$${startingPrice.value.toLocaleString("en-US")}${c("detail.perMonth")}` : "" },
    { key: "location", label: c("building.facts.location"), value: locationText.value || regionName.value },
    { key: "area", label: c("building.facts.neighborhood"), value: props.building.area },
    { key: "layouts", label: c("building.facts.layouts"), value: layoutRange.value },
    { key: "baths", label: c("building.facts.bathrooms"), value: bathRange.value },
    { key: "size", label: c("building.facts.size"), value: sizeRange.value },
    { key: "available", label: c("building.facts.available"), value: availableCount.value ? c("building.facts.availableCount").replace("{n}", String(availableCount.value)) : "" },
    { key: "developer", label: c("building.facts.developer"), value: props.building.developer?.name ?? "" },
    { key: "year", label: c("building.facts.yearBuilt"), value: yearBuilt.value ? String(yearBuilt.value) : "" },
    { key: "partnership", label: c("building.facts.partnership"), value: tag.value }
  ].filter(row => row.value)
);

/**
 * 概览的列数：项数随楼盘资料多少变化，尽量排成整行（六项排 3 × 2，八项排 4 × 2）；
 * 凑不齐时最后一项占满这一行剩下的格子，面板里不留缺了边线的空格。
 */
const overviewGrid = computed(() => {
  const count = overview.value.length;
  const columns = count <= 4 ? Math.max(count, 1) : count <= 6 || count === 9 ? 3 : 4;
  const lastSpan = (cols: number) => ((cols - (count % cols)) % cols) + 1;
  return { "--ov-wide": columns, "--ov-wide-last": lastSpan(columns), "--ov-mid-last": lastSpan(2) };
});

// 楼盘的价格、户型等目前还是占位资料，先不让搜索引擎收录
usePageSeo(() => ({
  title: bi(props.building.seo.title) || `${name.value} | ${site.c("brand.wordmark")}`,
  description: bi(props.building.seo.description) || undefined,
  // 示例楼盘照常展示，但不让搜索引擎收录
  noindex: props.building.isSample
}));
</script>
