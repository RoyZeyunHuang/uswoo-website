<template>
  <div v-if="open" class="lead-pop" @click.self="open = false" @keydown.esc="open = false">
    <div class="lead-pop-card" role="dialog" aria-modal="true" :aria-label="title">
      <button type="button" class="lead-pop-x" :aria-label="tx('Close')" @click="open = false">×</button>
      <h3>{{ title }}</h3>
      <p v-if="subject?.refLabel" class="lead-pop-sub">{{ subject.refLabel }}</p>
      <LeadForm :source="source" :region="region" :subject="subject" />
    </div>
  </div>
</template>

<script setup lang="ts">
/** 留资表单的弹窗：楼盘页、房源页的联系方式侧栏里点「留下联系方式」打开。 */
defineProps<{ source: "building" | "listing"; title: string; region?: string; subject?: LeadRef | null }>();
const open = defineModel<boolean>({ default: false });
const { tx } = useTx();
</script>

<style scoped>
.lead-pop { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0, 0, 0, 0.5); }
.lead-pop-card { position: relative; background: #fff; color: #1a1a1a; border-radius: 16px; padding: 32px; width: min(420px, 100%); max-height: calc(100vh - 40px); overflow: auto; box-sizing: border-box; }
.lead-pop-card h3 { margin: 0 0 6px; font-size: 20px; }
.lead-pop .lead-pop-card p.lead-pop-sub { margin: 0 0 16px; font-size: 14px; color: #777; }
.lead-pop-card h3 + .lead-form { margin-top: 16px; }
.lead-pop-x { position: absolute; top: 10px; right: 14px; border: 0; background: none; font-size: 26px; line-height: 1; cursor: pointer; color: #777; }
</style>
