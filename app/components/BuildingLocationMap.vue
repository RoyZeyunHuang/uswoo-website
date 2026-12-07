<template>
  <div class="blmap">
    <div ref="mapEl" class="blmap-canvas" />
    <p v-if="failed" class="blmap-fail">{{ tx("The map is unavailable right now.") }}</p>
  </div>
</template>

<script setup lang="ts">
import type { MbMap } from "~/utils/mapbox";

/** 楼盘页的位置地图：一个标记点。滚轮不缩放（避免滚页面时被地图吃掉），按住 Ctrl/⌘ 或双指才缩放 */
const props = defineProps<{ lat: number; lng: number; label: string }>();
const { tx, isZh } = useTx();
const loadMapbox = useMapbox();
const mapEl = ref<HTMLElement | null>(null);
const failed = ref(false);
let map: MbMap | null = null;
let destroyed = false;

onMounted(async () => {
  const lib = await loadMapbox();
  if (destroyed) return;
  if (!lib || !mapEl.value) {
    failed.value = true;
    return;
  }
  try {
    map = new lib.Map({
      container: mapEl.value,
      style: MAPBOX_STYLE,
      center: [props.lng, props.lat],
      zoom: 14.5,
      projection: "mercator",
      language: mapLanguage(isZh.value),
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: false
    });
    map.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new lib.AttributionControl({ compact: true }), "bottom-right");
    const pin = document.createElement("div");
    pin.className = "blmap-pin";
    pin.title = props.label;
    new lib.Marker({ element: pin, anchor: "bottom" }).setLngLat([props.lng, props.lat]).addTo(map);
  } catch {
    failed.value = true;
  }
});

onBeforeUnmount(() => {
  destroyed = true;
  try {
    map?.remove();
  } catch {
    /* 忽略 */
  }
  map = null;
});
</script>

<style scoped>
.blmap { position: relative; height: 380px; border: 1px solid #e7e4e0; border-radius: 16px; overflow: hidden; background: #f6f5f3; }
.blmap-canvas { position: absolute; inset: 0; }
.blmap-fail { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; font-size: 14px; color: #8a8682; }
.blmap :deep(.blmap-pin) { width: 30px; height: 40px; background: no-repeat center / contain url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40'%3E%3Cpath d='M15 39s13-13.4 13-23.5C28 7.5 22.2 1.5 15 1.5S2 7.5 2 15.5C2 25.6 15 39 15 39z' fill='%23f0707a' stroke='%23fff' stroke-width='2'/%3E%3Ccircle cx='15' cy='15.5' r='5' fill='%23fff'/%3E%3C/svg%3E"); filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25)); }
@media (max-width: 720px) {
  .blmap { height: 300px; border-radius: 12px; }
}
</style>
