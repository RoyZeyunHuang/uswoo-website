<template>
  <footer>
    <div class="wrap">
      <!-- 订阅框、社交链接（Follow）、公司（关于我们 / 加入我们 / 联系我们）、旗下平台、留学生网、二维码、办公室排在同一行，各栏平均撑满整行：每一组和组里的每一项都可以在 CMS 里单独开关，全部关闭时这一行不出现 -->
      <div v-if="newsletter || company || offices.length || linkGroups.length || qrcode || follow" class="footer-more">
        <div v-if="newsletter" class="footer-col footer-newsletter">
          <div class="ft-label">{{ c("footer.newsletterLabel") }}</div>
          <form class="newsletter-form" novalidate @submit.prevent="subscribe">
            <input v-model="newsEmail" type="email" maxlength="200" autocomplete="email" :placeholder="tx('Email address')" :aria-label="tx('Email address')" />
            <!-- 蜜罐：真人看不到也不会填 -->
            <input v-model="newsWebsite" class="newsletter-website" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <button type="submit" :aria-label="tx('Subscribe')" :disabled="newsState === 'sending'">→</button>
          </form>
          <p v-if="newsMessage" class="newsletter-msg" :role="newsState === 'sent' ? 'status' : 'alert'">{{ newsMessage }}</p>
        </div>
        <div v-if="follow" class="footer-col footer-follow">
          <div class="ft-label">{{ c("footer.followLabel") }}</div>
          <ul class="footer-links">
            <li v-for="i in list('footer.social')" :key="i">
              <a :href="raw<string>(`footer.social.${i}.url`)" target="_blank" rel="noopener noreferrer">{{ c(`footer.social.${i}.label`) }} →</a>
            </li>
          </ul>
        </div>
        <div v-if="company" class="footer-col footer-company">
          <div class="ft-label">{{ c("footer.company.title") }}</div>
          <ul class="footer-links">
            <li v-for="item in companyLinks" :key="item.page">
              <NuxtLink :to="localePath(regionPath(item.page, routeRegion))">{{ c(item.label) }}</NuxtLink>
            </li>
          </ul>
        </div>
        <div v-for="group in linkGroups" :key="group.path" class="footer-col">
          <div class="ft-label">{{ c(`${group.path}.title`) }}</div>
          <ul class="footer-links">
            <li v-for="i in group.items" :key="i">
              <a :href="raw<string>(`${group.path}.items.${i}.url`)" target="_blank" rel="noopener noreferrer">{{ c(`${group.path}.items.${i}.name`) }}</a>
            </li>
          </ul>
        </div>
        <div v-if="qrcode" class="footer-col footer-qr">
          <div class="ft-label">{{ c("footer.qrcode.title") }}</div>
          <img :src="img('footer.qrcode.image')" :alt="c('footer.qrcode.title')" loading="lazy" width="96" height="96" />
        </div>

        <!-- 每个办公室单独一栏，标题只放在第一栏上方；其余栏用空标题占位，让几栏顶部对齐 -->
        <div v-for="(office, index) in offices" :key="`${office.region}-${office.name.en}`" class="footer-col footer-office">
          <div class="ft-label" :class="{ blank: index > 0 }">{{ index === 0 ? c("footer.offices.title") : "\u00a0" }}</div>
          <div class="footer-office-name">{{ bi(office.name) }}</div>
          <div v-if="bi(office.address)" class="footer-office-addr">
            <span v-for="(line, n) in addressLines(bi(office.address))" :key="n">{{ line }}</span>
          </div>
          <a v-if="office.phone" :href="`tel:${office.phone.replace(/[^+\d]/g, '')}`" @click="trackContact('tel', null, office.region ?? undefined)">
            {{ office.phone }}
          </a>
          <a v-if="office.email" :href="`mailto:${office.email}`" @click="trackContact('email', null, office.region ?? undefined)">
            {{ office.email }}
          </a>
        </div>
      </div>

      <!-- 客户关怀：放在法律声明之上，和声明同一栏、同样左对齐，是页脚的一部分而不是单独一块；CMS「全站通用」footer.care（文字 + 邮箱，可按地区配置、可关闭）；邮箱点击记一条匿名联系记录 -->
      <div v-if="care" class="footer-care">
        <svg class="footer-care-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 21s-7.5-4.6-9.3-9.2C1.4 8.4 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 16.4 12 21 12 21z" />
        </svg>
        <p>
          {{ c("footer.care.text") }}<a :href="`mailto:${careEmail}`" @click="trackContact('email', null, routeRegion ?? undefined)">{{ careEmail }}</a>
        </p>
      </div>
      <!-- 法律声明：和客户关怀同宽；右侧是公平住房标识（窄屏时移到声明下方） -->
      <div class="footer-legal-block">
        <div class="footer-legal-text">
          <p v-for="i in list('footer.legal')" :key="i" class="footer-legal">{{ c(`footer.legal.${i}`) }}</p>
          <!-- 纽约州要求在网站上公示的文件，法规依据写在 app/utils/legalLinks.ts；不能隐藏 -->
          <nav class="footer-policies footer-notices" :aria-label="tx('New York State notices')">
            <span>{{ tx("New York State notices") }}</span>
            <a v-for="notice in NY_NOTICES" :key="notice.url" :href="notice.url" target="_blank" rel="noopener noreferrer">{{ bi(notice.title) }}</a>
          </nav>
          <!-- 法律条款：链接在 app/utils/legalLinks.ts -->
          <nav class="footer-policies" :aria-label="tx('Legal')">
            <NuxtLink v-for="doc in LEGAL_LINKS" :key="doc.slug" :to="localePath(`/${doc.slug}`)">{{ bi(doc.title) }}</NuxtLink>
          </nav>
        </div>
        <EqualHousingLogo class="footer-eho" />
      </div>
      <div class="footer-word">
        <div class="wm">{{ c("brand.wordmark") }}</div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
/**
 * 页脚。内容与每一块是否展示都来自 CMS「新官网页面 → 全站通用」的 footer：
 * 订阅框、社交链接、公司栏（站内链接）、办公室（来自办公室实体）、旗下平台、留学生网、二维码各有 show 开关，列表里的每一项也有自己的 show。
 */
const { tx, bi } = useTx();
// 用到 useRoute、useTx，要在第一个 await 之前调用
const { subscribeNewsletter, trackContact } = useLeads();
const localePath = useLocalePath();
const route = useRoute();
const { c, raw, img, list } = await useSite();

// ---- 订阅框：进 Vectra「邮件营销」的受众（波士顿地区的页面进波士顿美窝，其余进纽约美窝），访客点确认邮件里的链接后才算订阅 ----
const newsEmail = ref("");
const newsWebsite = ref("");
const newsState = ref<"idle" | "sending" | "sent" | "invalid" | "rate" | "error">("idle");
const newsMessage = computed(() => {
  switch (newsState.value) {
    case "sent":
      return tx("Almost done — check your inbox and confirm your subscription.");
    case "invalid":
      return tx("Please enter a valid email address.");
    case "rate":
      return tx("Too many submissions, please try again later.");
    case "error":
      return tx("Something went wrong. Please try again.");
    default:
      return "";
  }
});
async function subscribe() {
  if (newsState.value === "sending") return;
  const email = newsEmail.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    newsState.value = "invalid";
    return;
  }
  newsState.value = "sending";
  try {
    await subscribeNewsletter(email, newsWebsite.value);
    newsState.value = "sent";
    newsEmail.value = "";
  } catch (error) {
    newsState.value = error instanceof ApiError && error.status === 429 ? "rate" : error instanceof ApiError && error.status === 400 ? "invalid" : "error";
  }
}

/** 开关没填时视为展示，只有明确设为 false 才隐藏 */
const on = (path: string) => raw<boolean>(`${path}.show`) !== false;
/** 一组里处于展示状态的条目下标；整组关闭时为空 */
const shown = (path: string) => (on(path) ? list(`${path}.items`).filter(i => on(`${path}.items.${i}`)) : []);

/** 地址分行：CMS 里写了换行就按它分；没写时，带楼层 / 套房号的地址在号码后面断开（街道一行，城市州邮编一行），其余保持一行 */
const addressLines = (text: string): string[] => {
  const manual = text.split(/\r?\n/).filter(Boolean);
  if (manual.length > 1) return manual;
  const match = /^(.*?\b(?:Suite|Ste\.?|Floor|Fl\.?|Unit|Apt\.?|#)\s*\w+),\s*(.+)$/i.exec(text);
  return match ? [`${match[1]},`, match[2]!] : [text];
};

// 办公室来自办公室实体（CMS「办公室」，勾了在页脚展示的）；这一栏整体是否展示仍由 footer.offices.show 控制
const officeList = await useFooterOffices();
const offices = computed(() => (on("footer.offices") ? officeList.value : []));
const linkGroups = computed(() => ["footer.platforms", "footer.network"].map(path => ({ path, items: shown(path) })).filter(group => group.items.length));
const newsletter = computed(() => on("footer.newsletter"));
const follow = computed(() => on("footer.follow") && list("footer.social").length > 0);
// 公司栏：站内页面，文字沿用导航的；分地区的页面上链到同一地区（网址里就有，服务端能确定，整页仍可缓存）
const routeRegion = computed(() => (typeof route.params.region === "string" ? route.params.region : null));
const company = computed(() => on("footer.company"));
const companyLinks = [
  { page: "about", label: "nav.about" },
  { page: "careers", label: "nav.careers" },
  { page: "contact", label: "nav.contact" }
] as const;
/** 客户关怀那一行：文字和邮箱都填了、且没有关闭时才展示 */
const careEmail = computed(() => raw<string>("footer.care.email")?.trim() ?? "");
const care = computed(() => on("footer.care") && Boolean(c("footer.care.text") && careEmail.value));
const qrcode = computed(() => on("footer.qrcode") && Boolean(img("footer.qrcode.image")));
</script>

<style>
/* 页脚自成一个块级格式化上下文：最后一块（客户关怀）的下边距留在黑底里面，不会穿出去在页面最底下露一条白边 */
.pg footer { display: flow-root; }
/* 客户关怀：和法律声明同一栏（与 .footer-legal 同宽、左对齐），用更大更亮的字和粉色邮箱让它比声明醒目，
   不加底色和边框，读起来是页脚的一部分 */
.footer-care {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 0 4px;
  color: rgba(255, 255, 255, 0.86);
  text-align: left;
}
.footer-care-icon { flex: none; width: 18px; height: 18px; margin-top: 2px; color: #fc8d94; }
.footer-care p { margin: 0; font-size: 14px; font-weight: 500; line-height: 1.6; }
.footer-care a {
  color: #fc8d94;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  overflow-wrap: anywhere;
}
.footer-care a:hover { color: #fff; }
/* 法律声明原本限宽 760px（各页样式表里），整段很长时显得窄而高，放宽到和页脚内容区一致 */
.footer-legal-block {
  display: flex;
  align-items: flex-start;
  gap: 40px;
  max-width: 1200px;
  margin: 0 auto;
}
.footer-legal-text { flex: 1; min-width: 0; }
.pg .footer-legal-block .footer-legal { max-width: none; margin: 0; }
.pg .footer-care + .footer-legal-block .footer-legal:first-child { padding-top: 14px; }
.footer-policies { display: flex; flex-wrap: wrap; gap: 4px 24px; padding-top: 14px; }
.footer-policies a { padding: 4px 0; font-size: 13px; color: rgba(255, 255, 255, 0.82); text-decoration: none; }
.footer-policies a:hover { color: #fc8d94; }
/* 法规要求“醒目”：和条款链接同样的亮度，并加下划线与小标题，和上面的灰色声明区分开 */
.footer-notices span { flex: none; width: 100%; padding-top: 4px; font-size: 13px; font-weight: 600; color: #fff; }
.footer-notices a { text-decoration: underline; text-underline-offset: 3px; }
.footer-eho { flex: none; width: 64px; height: auto; margin-top: 18px; color: rgba(255, 255, 255, 0.55); }
@media (max-width: 760px) {
  .footer-care p { font-size: 13px; }
  .footer-legal-block { flex-direction: column; gap: 16px; }
  .footer-eho { width: 52px; margin-top: 0; }
}
</style>
