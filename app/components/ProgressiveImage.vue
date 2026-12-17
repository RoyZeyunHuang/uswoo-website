<template>
  <img
    v-if="src"
    :key="src"
    ref="image"
    :class="settled ? 'pimg-in' : 'pimg'"
    :src="useOriginal ? src : thumbUrl(src, maxWidth)"
    :srcset="srcset"
    :sizes="srcset ? sizes : undefined"
    :alt="alt"
    :style="style"
    decoding="async"
    :onload="SHARPEN"
    data-allow-mismatch="class"
    @load="onLoad"
    @error="onError"
  />
  <!-- 地址还没拿到（接口还在取）：先放一块带加载动画的底 -->
  <span v-else class="pimg pimg-empty" :style="placeholderStyle('')" aria-hidden="true" />
</template>

<script setup lang="ts">
/**
 * 全站内容图片都用它：加载动画 → 低清图 → 高清图。宽高、裁切由所在页面的样式决定，和普通 <img> 完全一样。
 *
 * 低清图和加载动画画在 <img> 自己的背景上，所以服务端输出的页面不等脚本运行就能按这个顺序显示，也不多套一层元素。
 * 高清图到了由虚变实，这一步用原生 onload 换类名，同样不等脚本（所以接管时类名可能已经变了，data-allow-mismatch 说明这是正常的）。
 * 加载动画延迟一点才出现（见 base.css 的 .pimg），一下就能出来的小图不会闪。
 * logo、图标、二维码这类小图或透明图继续用普通 <img>。
 */
const props = withDefaults(defineProps<{
  src?: string | null;
  alt?: string;
  /** 高清图最宽取多少像素：按页面上最大的显示宽度乘 2（两倍屏） */
  maxWidth: number;
  /** 最宽超过 960 的图按屏幕大小分档下载，这里写它在页面上占多宽（同 <img sizes>） */
  sizes?: string;
  /** 图片不裁切、完整显示时传 contain */
  fit?: "cover" | "contain";
  /** 裁切位置 object-position */
  objectPosition?: string | null;
}>(), { src: undefined, alt: "", sizes: "100vw", fit: "cover", objectPosition: undefined });

const image = ref<HTMLImageElement | null>(null);
const settled = ref(false);
// 缩略图取不到时改用原图
const useOriginal = ref(false);
const srcset = computed(() => (props.src && !useOriginal.value ? thumbSrcset(props.src, props.maxWidth) : undefined));
const style = computed(() => ({
  ...(props.objectPosition ? { objectPosition: props.objectPosition } : {}),
  ...(settled.value ? {} : placeholderStyle(props.src ?? "", props.fit, props.objectPosition || undefined))
}));

async function onLoad() {
  const src = props.src;
  if (image.value) await whenPainted(image.value);
  // 等待解码期间可能已经换成另一张图
  if (src === props.src) settled.value = true;
}
function onError() {
  if (!useOriginal.value && props.src && thumbUrl(props.src, props.maxWidth) !== props.src) useOriginal.value = true;
  else settled.value = true;
}
/** 服务端输出的图片可能在脚本接管之前就加载完（或失败）了，那时不会再有 load / error 事件 */
function check() {
  const img = image.value;
  if (img?.complete) img.naturalWidth ? void onLoad() : onError();
}
onMounted(check);
watch(() => props.src, () => {
  settled.value = useOriginal.value = false;
}, { flush: "pre" });
</script>
