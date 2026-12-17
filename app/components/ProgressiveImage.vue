<template>
  <div class="pimg" :class="{ busy: src ? !lowReady && !fullReady && !failed : loading }">
    <!-- 低清图只有几 KB，先模糊地垫在下面；高清图到了再淡入盖住 -->
    <img v-if="src && low !== src" v-show="lowReady" :key="`low-${src}`" class="pimg-low" :src="low" alt="" aria-hidden="true" :style="position" @load="lowReady = true" />
    <img v-if="src && !failed" :key="`full-${src}`" class="pimg-full" :class="{ in: fullReady }" :src="full" :alt="alt" :style="position" @load="fullReady = true" @error="onError" />
  </div>
</template>

<script setup lang="ts">
/**
 * 分三步出现的图片：加载动画 → 模糊的低清图 → 高清图。铺满容器，容器自己定宽高。
 * 给浏览器里才出现的图片用（例如地图上点开的卡片）；服务端输出的图片用普通 <img>，否则要等脚本运行才显示。
 * src 还没拿到（接口还在取）时传 loading，先显示加载动画。
 */
const props = defineProps<{ src?: string | null; alt?: string; loading?: boolean; /** 高清图的宽度（像素，按两倍屏算） */ width: number; /** 裁切位置 object-position */ objectPosition?: string }>();

const lowReady = ref(false);
const fullReady = ref(false);
const failed = ref(false);
// 缩略图取不到时改用原图
const useOriginal = ref(false);
const low = computed(() => thumbUrl(props.src ?? "", 48, 50));
const full = computed(() => (useOriginal.value ? (props.src ?? "") : thumbUrl(props.src ?? "", props.width)));
const position = computed(() => (props.objectPosition ? { objectPosition: props.objectPosition } : undefined));

watch(() => props.src, () => {
  lowReady.value = fullReady.value = failed.value = useOriginal.value = false;
});
function onError() {
  if (!useOriginal.value && full.value !== props.src) useOriginal.value = true;
  else failed.value = true;
}
</script>

<style scoped>
.pimg { position: relative; width: 100%; height: 100%; overflow: hidden; background: #ece9e5; }
.pimg img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
/* 放大一点，模糊后的边缘不会露出底色 */
.pimg-low { filter: blur(10px); transform: scale(1.1); }
.pimg-full { opacity: 0; transition: opacity 0.35s ease; }
.pimg-full.in { opacity: 1; }
.pimg.busy::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 20%, rgba(255, 255, 255, 0.65) 50%, transparent 80%); transform: translateX(-100%); animation: pimg-sweep 1.2s ease-in-out infinite; }
@keyframes pimg-sweep { to { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) {
  .pimg.busy::after { animation: none; transform: none; opacity: 0.5; }
  .pimg-full { transition: none; }
}
</style>
