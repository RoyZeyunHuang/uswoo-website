<template>
  <div class="pg pg-contact pg-legal">
    <SiteHeader active="" :scrolled="true" />

    <main id="top">
      <div class="wrap lg-layout">
        <nav class="lg-nav" :aria-label="tx('Legal')">
          <NuxtLink v-for="item in LEGAL_LINKS" :key="item.slug" :to="localePath(`/${item.slug}`)" :class="{ on: item.slug === props.slug }" :aria-current="item.slug === props.slug ? 'page' : undefined">{{ bi(item.title) }}</NuxtLink>
        </nav>

        <!-- 正文一次全部展开，不折叠、不分页，方便通读、查找和打印 -->
        <article class="lg-doc">
          <h1>{{ title }}</h1>
          <p class="lg-date">{{ tx("Effective and last updated:") }} {{ t(LEGAL_UPDATED) }}</p>
          <p v-for="(text, index) in doc.intro" :key="index">{{ t(text) }}</p>

          <section v-for="(section, index) in doc.sections" :id="`s${index + 1}`" :key="index">
            <h2>{{ index + 1 }}. {{ t(section.title) }}</h2>
            <template v-for="(block, n) in section.blocks" :key="n">
              <ul v-if="'list' in block">
                <li v-for="(item, m) in block.list" :key="m">{{ t(item) }}</li>
              </ul>
              <p v-else>{{ t(block) }}</p>
            </template>
          </section>

          <section id="contact">
            <h2>{{ doc.sections.length + 1 }}. {{ tx("Contact us") }}</h2>
            <p>
              {{ tx("Email:") }} <a :href="contact.mailto.value">{{ contact.email.value }}</a><br />
              {{ tx("Phone:") }} <a :href="contact.tel.value">{{ contact.phone.value }}</a>
            </p>
            <p v-for="office in offices" :key="office.name.en">
              <strong>{{ bi(office.name) }}</strong><br />
              {{ bi(office.address) }}
            </p>
          </section>
        </article>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import "~/assets/css/pages/contact.css";
import "~/assets/css/pages/legal.extra.css";
import type { LegalSlug } from "~/utils/legalLinks";
import type { LegalText } from "~/utils/legalDocs";

// 没有设计稿：导航、页脚、基础排版沿用联系页的样式表（根元素带 pg-contact），本页样式在 legal.extra.css。
// 说明写在这里而不是模板最外层：根元素旁边多一个注释节点，页面切换就会失效。
/** 法律条款页：服务条款、隐私政策、Cookie 政策、短信政策共用，正文暂时在 app/utils/legalDocs.ts */
const props = defineProps<{ slug: LegalSlug }>();

const { tx, bi, isZh } = useTx();
const localePath = useLocalePath();
const contact = await useContactInfo();
const offices = await useFooterOffices();
const { raw } = await useSite();
const site = await useSite({ global: true });

const doc = LEGAL_DOCS[props.slug];
const title = computed(() => bi(LEGAL_LINKS.find(item => item.slug === props.slug)?.title));
// 正文里的联系方式跟着 CMS 走，不另写一份；拼进句子里，所以用原始值
const t = (text: LegalText) =>
  text[isZh.value ? 1 : 0].replaceAll("{email}", String(raw<string>("contact.email") ?? "").trim()).replaceAll("{phone}", String(raw<string>("contact.phone") ?? "").trim());

usePageSeo(() => ({
  title: `${title.value} | ${site.raw<{ en?: string }>("brand.siteName")?.en ?? ""}`,
  description: t(doc.description)
}));
</script>
