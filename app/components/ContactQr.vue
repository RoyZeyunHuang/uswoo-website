<template>
  <ul class="cqr" :aria-label="tx('Scan to get in touch')">
    <li v-for="qr in CONTACT_QRS" :key="qr.label">
      <img v-if="qr.src" :src="qr.src" :alt="tx(qr.label)" width="132" height="132" loading="lazy" />
      <span v-else class="cqr-ph" aria-hidden="true">QR</span>
      <span class="cqr-label">{{ tx(qr.label) }}</span>
    </li>
  </ul>
</template>

<script setup lang="ts">
const { tx } = useTx();
</script>

<style scoped>
.cqr { display: flex; gap: 20px; list-style: none; margin: 0; padding: 0; flex-wrap: wrap; }
.cqr li { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.cqr img, .cqr-ph { width: 132px; height: 132px; border-radius: 10px; object-fit: cover; background: #f1f1f1; }
.cqr-ph { display: flex; align-items: center; justify-content: center; color: #999; font-weight: 700; letter-spacing: 0.1em; }
.cqr-label { font-size: 13px; color: #666; }
</style>
