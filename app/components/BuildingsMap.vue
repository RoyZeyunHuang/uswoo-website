<template>
  <div class="bmap">
    <div ref="mapEl" class="bmap-canvas" />
    <!-- 状态：视野里楼盘太多只画前 100 栋、没有符合条件的、地图加载失败 -->
    <p v-if="failed" class="bmap-status">{{ tx("The map is unavailable right now.") }}</p>
    <p v-else-if="ready && total > shown" class="bmap-status">{{ tx("Showing {n} of {total} buildings. Zoom in to see more.").replace("{n}", String(shown)).replace("{total}", String(total)) }}</p>
    <p v-else-if="ready && !loading && !total" class="bmap-status">{{ tx("No buildings in this area match your filters.") }}</p>

    <!-- 点开一栋楼：小卡片（封面、名称、起租价、进入楼盘页） -->
    <div v-if="selected" class="bmap-card">
      <button type="button" class="bmap-card-x" :aria-label="tx('Close')" @click="close">×</button>
      <NuxtLink v-if="card" :to="localePath(`/listings/building/${card.slug}`)" class="bmap-card-link">
        <div class="bmap-card-media">
          <ProgressiveImage :src="card.cover?.url" :alt="bi(card.name)" :max-width="720" :object-position="card.coverPosition" />
        </div>
        <div class="bmap-card-body">
          <h3>{{ bi(card.name) }}</h3>
          <p>{{ card.area || bi(card.state) }}</p>
          <p v-if="card.startingPrice" class="bmap-card-price">{{ tx("From {price}/mo").replace("{price}", mapPrice(card.startingPrice)) }}</p>
          <span class="bmap-card-cta">{{ tx("View building") }} <span aria-hidden="true">→</span></span>
        </div>
      </NuxtLink>
      <!-- 资料还没取到：先按成品的样子占好位置，卡片不会忽然变高 -->
      <div v-else class="bmap-card-link" aria-busy="true">
        <div class="bmap-card-media"><ProgressiveImage :max-width="720" /></div>
        <div class="bmap-card-body">
          <h3>{{ selected.name }}</h3>
          <p><span class="bmap-card-sk">&nbsp;</span></p>
          <p v-if="selected.price" class="bmap-card-price">{{ tx("From {price}/mo").replace("{price}", mapPrice(selected.price)) }}</p>
          <span class="bmap-card-cta">{{ tx("Loading…") }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BuildingCard } from "~~/shared/types/api";
import type { BuildingBrowseQuery } from "~/composables/useBuildings";
import type { MbMap, MbMarker, Mapbox } from "~/utils/mapbox";
import { REGION_CENTERS } from "~/utils/regionCenters";

/**
 * 房源页的地图模式：只画当前视野里的楼盘（GET /buildings?view=map，后端一次最多给 100 栋），
 * 每栋一个价格气泡；移动或缩放地图停下来后按新视野重新取。筛选条件与列表模式相同。
 */
const props = defineProps<{ region?: string; filters: Omit<BuildingBrowseQuery, "region" | "page" | "pageSize"> }>();
const { tx, bi, isZh } = useTx();
const localePath = useLocalePath();
const api = useApi();
const loadMapbox = useMapbox();

interface MapPoint {
  slug: string;
  name: { en: string; zh: string };
  lat: number;
  lng: number;
  price: number | null;
}

const mapEl = ref<HTMLElement | null>(null);
const ready = ref(false);
const failed = ref(false);
const loading = ref(false);
const total = ref(0);
const shown = ref(0);
const selected = ref<{ slug: string; name: string; price: number | null } | null>(null);
const card = ref<BuildingCard | null>(null);

let lib: Mapbox | null = null;
let map: MbMap | null = null;
let destroyed = false;
const markers = new Map<string, MbMarker>();

// 没有地区（全部地区）时从纽约开始；访客可以拖到别的城市
const center = computed<[number, number]>(() => {
  const point = REGION_CENTERS[props.region ?? ""] ?? REGION_CENTERS["new-york"]!;
  return [point[1], point[0]];
});
const nameOf = (point: MapPoint) => (isZh.value ? point.name.zh || point.name.en : point.name.en || point.name.zh);

function pinElement(point: MapPoint): HTMLElement {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "bmap-pin";
  // 没标价的楼盘画成小圆点，名字放在提示里
  if (point.price) el.textContent = mapPrice(point.price);
  else el.classList.add("bmap-pin-dot");
  el.title = nameOf(point);
  el.setAttribute("aria-label", `${nameOf(point)} ${mapPrice(point.price)}`.trim());
  el.addEventListener("click", event => {
    event.stopPropagation();
    open(point);
  });
  return el;
}

function render(points: MapPoint[]) {
  if (!map || !lib) return;
  const keep = new Set(points.map(point => point.slug));
  for (const [slug, marker] of markers) {
    if (!keep.has(slug)) {
      marker.remove();
      markers.delete(slug);
    }
  }
  for (const point of points) {
    if (markers.has(point.slug)) continue;
    markers.set(point.slug, new lib.Marker({ element: pinElement(point), anchor: "bottom" }).setLngLat([point.lng, point.lat]).addTo(map));
  }
  highlight();
}

function highlight() {
  for (const [slug, marker] of markers) marker.getElement().classList.toggle("on", slug === selected.value?.slug);
}

// 只保留最后一次请求的结果
let requestNo = 0;
async function load() {
  if (!map) return;
  const mine = ++requestNo;
  const bounds = map.getBounds();
  const bbox = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()].map(value => value.toFixed(5)).join(",");
  loading.value = true;
  try {
    const data = await api<{ list: MapPoint[]; total: number }>("/buildings", {
      query: {
        view: "map",
        bbox,
        region: props.region || undefined,
        area: props.filters.area || undefined,
        priceMin: props.filters.priceMin || undefined,
        priceMax: props.filters.priceMax || undefined,
        beds: props.filters.beds || undefined,
        baths: props.filters.baths || undefined,
        amenities: props.filters.amenities?.length ? props.filters.amenities.map(keys => keys.join("|")).join(",") : undefined
      }
    });
    if (mine !== requestNo || destroyed) return;
    total.value = data.total;
    shown.value = data.list.length;
    render(data.list);
  } catch {
    // 留着上一次的点位
  } finally {
    if (mine === requestNo) loading.value = false;
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
const loadSoon = () => {
  clearTimeout(timer);
  timer = setTimeout(load, 300);
};
watch(() => JSON.stringify(props.filters), loadSoon);

async function open(point: MapPoint) {
  selected.value = { slug: point.slug, name: nameOf(point), price: point.price };
  card.value = null;
  highlight();
  const [item] = await fetchBuildingCards(api, [point.slug]).catch(() => []);
  if (selected.value?.slug === point.slug && item) card.value = item;
}
function close() {
  selected.value = null;
  card.value = null;
  highlight();
}

onMounted(async () => {
  lib = await loadMapbox();
  if (destroyed) return;
  if (!lib || !mapEl.value) {
    failed.value = true;
    return;
  }
  try {
    map = new lib.Map({
      container: mapEl.value,
      style: MAPBOX_STYLE,
      center: center.value,
      // 波士顿楼盘集中在市区，纽约等地区散在几个区和新泽西，开得远一点
      zoom: props.region === "boston" ? 12 : 11,
      minZoom: 3,
      maxZoom: 18,
      projection: "mercator",
      language: mapLanguage(isZh.value),
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: false
    });
    map.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new lib.AttributionControl({ compact: true }), "bottom-right");
    map.on("load", () => {
      ready.value = true;
      load();
    });
    map.on("moveend", loadSoon);
    map.on("click", close);
  } catch {
    failed.value = true;
  }
});

onBeforeUnmount(() => {
  destroyed = true;
  clearTimeout(timer);
  markers.forEach(marker => marker.remove());
  markers.clear();
  try {
    map?.remove();
  } catch {
    /* 忽略 */
  }
  map = null;
});
</script>

<style scoped>
.bmap { position: relative; height: min(72vh, 720px); min-height: 420px; border: 1px solid #e7e4e0; border-radius: 16px; overflow: hidden; background: #f6f5f3; }
.bmap-canvas { position: absolute; inset: 0; }
.bmap-status { position: absolute; top: 12px; left: 50%; transform: translateX(-50%); margin: 0; padding: 7px 14px; border-radius: 999px; background: rgba(255, 255, 255, 0.95); box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12); font-size: 13px; color: #141414; white-space: nowrap; max-width: calc(100% - 100px); overflow: hidden; text-overflow: ellipsis; z-index: 2; }
.bmap :deep(.bmap-pin) { padding: 4px 9px; border: 1px solid rgba(20, 20, 20, 0.12); border-radius: 999px; background: #fff; color: #141414; font: 700 12.5px/1.2 inherit; font-family: inherit; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18); cursor: pointer; white-space: nowrap; transition: transform 0.12s ease; }
.bmap :deep(.bmap-pin:hover) { transform: scale(1.08); z-index: 3; }
.bmap :deep(.bmap-pin.on) { background: #141414; color: #fff; border-color: #141414; z-index: 4; }
.bmap :deep(.bmap-pin-dot) { width: 14px; height: 14px; padding: 0; border: 2px solid #fff; background: #f0707a; }
.bmap :deep(.bmap-pin-dot.on) { background: #141414; }
.bmap-card { position: absolute; left: 16px; bottom: 16px; width: 300px; max-width: calc(100% - 32px); border-radius: 14px; background: #fff; box-shadow: 0 8px 28px rgba(0, 0, 0, 0.2); overflow: hidden; z-index: 3; }
.bmap-card-x { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.92); font-size: 18px; line-height: 1; cursor: pointer; z-index: 2; }
.bmap-card-link { display: block; color: inherit; text-decoration: none; }
.bmap-card-media { aspect-ratio: 16 / 9; background: #ece9e5; }
.bmap-card-media img { display: block; width: 100%; height: 100%; object-fit: cover; }
.bmap-card-body { padding: 12px 14px 14px; }
.bmap-card-body h3 { margin: 0 0 2px; font-size: 16px; color: #141414; }
.bmap-card-body p { margin: 0; font-size: 13px; color: #656260; }
.bmap-card-price { margin-top: 6px !important; }
.bmap-card-price { color: #f0707a !important; font-weight: 700; font-size: 14px !important; }
.bmap-card-cta { display: inline-block; margin-top: 8px; font-size: 13px; font-weight: 600; color: #141414; }
.bmap-card-sk { display: inline-block; width: 45%; line-height: 1; border-radius: 4px; background: #ece9e5; }
@media (max-width: 768px) {
  .bmap { height: 64vh; min-height: 360px; border-radius: 12px; }
  .bmap-card { left: 10px; right: 10px; bottom: 10px; width: auto; display: block; }
  .bmap-card-media { aspect-ratio: 21 / 9; }
}
</style>
