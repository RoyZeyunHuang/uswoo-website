<template>
  <Transition name="region-hint">
    <div v-if="hint && target" class="uswoo-region-hint" role="status" aria-live="polite" @mouseenter="holdTimer" @mouseleave="startTimer" @focusin="holdTimer" @focusout="startTimer">
      <p class="rh-text">{{ message }}</p>
      <button v-if="hint.kind === 'conflict'" type="button" class="rh-btn rh-primary" @click="switchTo(hint.slug)">{{ tx("Switch") }}</button>
      <div v-else class="rh-more" :class="{ open: menuOpen }">
        <button type="button" class="rh-btn" :aria-expanded="menuOpen" @click.stop="menuOpen = !menuOpen">
          <span>{{ tx("Other cities") }}</span>
          <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.5 6 4l3.5 3.5" /></svg>
        </button>
        <div class="rh-menu">
          <button v-for="region in others" :key="region.slug" type="button" @click="switchTo(region.slug)">{{ bi(region.name) }}</button>
        </div>
      </div>
      <button type="button" class="rh-close" :aria-label="tx('Close')" @click="close">
        <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m2.5 2.5 7 7M9.5 2.5l-7 7" /></svg>
      </button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import type { Region } from "~~/shared/types/api";

/**
 * 页面底部的地区提示（规则见 useRegionChoice）：
 *  - switched：刚按定位替新访客选了地区，「已为你切换到 X，不是？」，可以改选其他城市；几秒后自己收起
 *  - conflict：记着的地区和定位所在的地区不一样，「你好像在 X，需要切换吗？」，点叉后这个城市 3 天内不再提示
 * 提示只在浏览器里出现，不进服务端输出。
 */
const props = defineProps<{ regions: Region[] }>();

const { tx, bi } = useTx();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const hint = useRegionHint();
const menuOpen = ref(false);

const target = computed(() => props.regions.find(region => region.slug === hint.value?.slug) ?? null);
const others = computed(() => props.regions.filter(region => region.slug !== hint.value?.slug));
const message = computed(() => {
  const city = target.value ? bi(target.value.name) : "";
  const text = hint.value?.kind === "conflict" ? tx("You seem to be in {city}. Switch?") : tx("We've switched you to {city}. Not right?");
  return text.replace("{city}", city);
});

function close() {
  // 关掉建议：这个城市 3 天内不再提示。刚替访客切换的提示只是收起
  if (hint.value?.kind === "conflict") skipRegionSuggestion(hint.value.slug);
  hint.value = null;
  menuOpen.value = false;
}

function switchTo(slug: string) {
  saveRegion(slug);
  hint.value = null;
  menuOpen.value = false;
  // 当前是分地区的页面就换到所选地区的同一类页面；文章、详情页只记住选择
  const page = regionalPageOf(route.name);
  if (page) void router.push(localePath(regionPath(page, slug)));
}

// 访客自己换了地区（导航里选、点了城市按钮）：提示已经没有意义
watch(() => route.params.region, (region) => {
  // 刚替访客切换的提示在换到该地区之后才出现，这次变化不算访客自己换的
  if (hint.value?.kind === "switched" && region === hint.value.slug) return;
  hint.value = null;
  menuOpen.value = false;
});

// 切换提示几秒后自己收起；鼠标在上面、键盘焦点在里面或下拉展开时不收
let timer = 0;
function holdTimer() {
  window.clearTimeout(timer);
}
function startTimer() {
  holdTimer();
  if (hint.value?.kind !== "switched" || menuOpen.value) return;
  timer = window.setTimeout(() => (hint.value = null), 12_000);
}
watch([hint, menuOpen], startTimer);

function onDocumentClick() {
  menuOpen.value = false;
}
onMounted(() => document.addEventListener("click", onDocumentClick));
onBeforeUnmount(() => {
  document.removeEventListener("click", onDocumentClick);
  holdTimer();
});
</script>
