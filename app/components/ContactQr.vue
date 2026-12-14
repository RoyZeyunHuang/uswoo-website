<template>
  <ul v-if="list('contact.qrs').length" class="cqr" :aria-label="tx('Scan to get in touch')">
    <li v-for="index in list('contact.qrs')" :key="index">
      <img v-if="img(`contact.qrs.${index}.image`)" :src="img(`contact.qrs.${index}.image`)" :alt="c(`contact.qrs.${index}.label`)" width="132" height="132" loading="lazy" />
      <span v-else class="cqr-ph" aria-hidden="true">QR</span>
      <span class="cqr-label">{{ c(`contact.qrs.${index}.label`) }}</span>
    </li>
  </ul>
</template>

<script setup lang="ts">
// 联系二维码：图片和说明在 CMS「全站通用」的 contact.qrs 里；地区页取该地区自己的（没单独设置就用全站默认）
// region：网址不带地区的页面（楼盘页、房源详情页）传楼盘或房源所在的地区
const props = defineProps<{ region?: string }>();
const { tx } = useTx();
const { c, img, list } = await useSite({ region: props.region });
</script>

<style scoped>
.cqr { display: flex; gap: 20px; list-style: none; margin: 0; padding: 0; flex-wrap: wrap; }
.cqr li { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.cqr img, .cqr-ph { width: 132px; height: 132px; border-radius: 10px; object-fit: cover; background: #f1f1f1; }
.cqr-ph { display: flex; align-items: center; justify-content: center; color: #999; font-weight: 700; letter-spacing: 0.1em; }
.cqr-label { font-size: 13px; color: #666; }
</style>
