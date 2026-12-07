<template>
  <div class="ai-contact">
    <strong class="ai-contact-title">{{ title }}</strong>
    <p v-if="reason" class="ai-contact-reason">{{ reason }}</p>
    <ul v-if="qrs.length" class="ai-contact-qrs">
      <li v-for="(qr, index) in qrs" :key="index">
        <button type="button" :class="{ big: zoomed === index }" :aria-label="`${tx('Enlarge QR code')}: ${qr.label}`" :aria-pressed="zoomed === index" @click="zoom(index)">
          <img :src="qr.url" :alt="qr.label" width="96" height="96" loading="lazy" decoding="async" />
        </button>
        <span>{{ qr.label }}</span>
      </li>
    </ul>
    <p v-if="phone || email" class="ai-contact-links">
      <a v-if="phone" :href="`tel:${phone.replace(/[^+\d]/g, '')}`" @click="trackContact('tel', subject, region || undefined)">{{ phone }}</a>
      <a v-if="email" :href="`mailto:${email}`" @click="trackContact('email', subject, region || undefined)">{{ email }}</a>
    </p>
    <button v-if="!formOpen" type="button" class="ai-contact-cta" @click="formOpen = true">{{ cta }}</button>
    <LeadForm v-else source="ai" :region="region || undefined" :subject="subject" :context="context" />
  </div>
</template>

<script setup lang="ts">
import type { PageContent } from "~~/shared/types/api";

/**
 * AI 助手里的联系卡：当地顾问的二维码、电话、邮箱，加一个留资表单（进 CMS「新官网咨询」，来源是 AI 助手）。
 * 联系方式取 CMS「全站通用」的 contact：给了地区就取该地区的版本（地区没单独配置时就是全站默认）。
 * 卡片是对话过程中才出现的，所以联系方式在浏览器里现取，不经过 useSite（那是页面渲染时用的）；
 * 标题和按钮文字由浮窗从 CMS 取好传进来。
 */
const props = defineProps<{
  /** 顾问所在的地区；空字符串表示用全站的联系方式 */
  region: string;
  /** 一句话说明加顾问能帮什么（模型写的）；答不了时的联系卡没有 */
  reason?: string;
  title: string;
  cta: string;
  /** 正在聊的楼盘 */
  subject?: LeadRef | null;
  /** 留资时带上的对话条件 */
  context?: Record<string, unknown>;
}>();

const { tx, bi } = useTx();
const { trackContact } = useLeads();
const api = useApi();

interface Qr { label: string; url: string }
const contact = ref<{ phone?: string; email?: string; qrs?: { label?: { en?: string; zh?: string }; image?: { url?: string | null } }[] } | null>(null);
const phone = computed(() => String(contact.value?.phone ?? "").trim());
const email = computed(() => String(contact.value?.email ?? "").trim());
const qrs = computed<Qr[]>(() => (contact.value?.qrs ?? []).map(item => ({ label: bi(item.label) || "", url: item.image?.url || "" })).filter(item => item.url).slice(0, 2));

const formOpen = ref(false);
const zoomed = ref<number | null>(null);
function zoom(index: number) {
  zoomed.value = zoomed.value === index ? null : index;
  // 放大二维码算一次触达（一直显示着的小图没法知道访客有没有扫）
  if (zoomed.value !== null) trackContact("qr", props.subject, props.region || undefined);
}

onMounted(async () => {
  try {
    const page = await api<PageContent>("/pages/site", { query: props.region ? { region: props.region } : {} });
    contact.value = (page.payload.contact as typeof contact.value) ?? null;
  } catch {
    // 联系方式取不到时卡片里仍有留资表单
    contact.value = null;
  }
});
</script>
