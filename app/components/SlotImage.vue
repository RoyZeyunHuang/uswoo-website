<template>
  <div class="image-slot" :style="{ width: '100%', height: '100%', borderRadius: radius ? `${radius}px` : undefined }">
    <img v-if="src && plain" :src="thumbUrl(src, maxWidth)" :alt="alt" :loading="eager ? 'eager' : 'lazy'" decoding="async" />
    <ProgressiveImage v-else-if="src" :src="src" :max-width="maxWidth" :sizes="sizes" :alt="alt" :loading="eager ? 'eager' : 'lazy'" />
  </div>
</template>

<script setup lang="ts">
/** 按容器裁切铺满的图片框，对应原站的 <image-slot>。 */
withDefaults(defineProps<{
  src?: string | null;
  alt?: string;
  radius?: number;
  eager?: boolean;
  /** 高清图最宽取多少像素、在页面上占多宽，含义同 ProgressiveImage */
  maxWidth?: number;
  sizes?: string;
  /** 透明底的小图标：不要加载动画和低清图 */
  plain?: boolean;
}>(), { src: undefined, alt: "", radius: undefined, maxWidth: 1600, sizes: "(max-width: 860px) 100vw, 55vw" });
</script>
