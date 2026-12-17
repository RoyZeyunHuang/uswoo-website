<template>
  <div ref="root" class="pg pg-contact pg-careers">
    <SiteHeader active="careers" :scrolled="true" />

    <main id="top">
      <section v-if="on('hero')" class="cr-hero">
        <ProgressiveImage class="cr-hero-img" :src="img('hero.image')" :max-width="2400" />
        <div class="cr-hero-scrim" aria-hidden="true" />
        <div class="wrap cr-hero-inner">
          <p class="eyebrow">{{ c("hero.eyebrow") }}</p>
          <h1>{{ c("hero.title") }}</h1>
          <p class="cr-lede">{{ c("hero.sub") }}</p>
          <a v-if="on('openings')" class="btn btn-pink" href="#openings">{{ c("hero.cta") }}</a>
        </div>
      </section>

      <section v-if="on('why')" id="why" class="cr-band" :class="band('why')">
        <div class="wrap">
          <div class="cr-head">
            <p class="eyebrow"><span class="idx">{{ no("why") }}</span> {{ c("why.eyebrow") }}</p>
            <h2>{{ c("why.title") }}</h2>
          </div>
          <div class="cr-why">
            <article v-for="index in list('why.items')" :key="index" class="cr-why-item">
              <div class="cr-why-media"><SlotImage :src="img(`why.items.${index}.image`)" :radius="12" alt="" /></div>
              <h3>{{ c(`why.items.${index}.title`) }}</h3>
              <p>{{ c(`why.items.${index}.text`) }}</p>
            </article>
          </div>
        </div>
      </section>

      <section v-if="on('openings')" id="openings" class="cr-band" :class="band('openings')">
        <div class="wrap">
          <div class="cr-head">
            <p class="eyebrow"><span class="idx">{{ no("openings") }}</span> {{ c("openings.eyebrow") }}</p>
            <h2>{{ c("openings.title") }}</h2>
            <p class="cr-lede">{{ c("openings.sub") }}</p>
          </div>

          <!-- 汇总页有几个城市时可以只看一个城市；地区页只有本城市 -->
          <div v-if="cities.length > 1" class="cr-cities" role="group" :aria-label="tx('Filter by city')">
            <button type="button" class="cr-pill" :class="{ on: cityFilter === null }" :aria-pressed="cityFilter === null" @click="cityFilter = null">{{ tx("All cities") }}</button>
            <button v-for="city in cities" :key="city.id" type="button" class="cr-pill" :class="{ on: cityFilter === city.id }" :aria-pressed="cityFilter === city.id" @click="cityFilter = city.id">
              {{ bi(city.name) }}
            </button>
          </div>

          <p v-if="!visibleDepartments.length" class="cr-empty">{{ c("openings.empty") }}</p>
          <div v-for="department in visibleDepartments" :key="department.id" class="cr-dept">
            <h3 class="cr-dept-name">
              {{ bi(department.name) }}<span v-if="cities.length > 1" class="cr-city">{{ cityName(department.cityId) }}</span>
            </h3>
            <details v-for="position in department.positions" :id="`role-${position.id}`" :key="position.id" class="cr-role">
              <summary>
                <span class="cr-role-title">{{ bi(position.title) }}</span>
                <span class="cr-role-toggle" aria-hidden="true" />
              </summary>
              <div class="cr-role-body">
                <template v-for="(group, groupIndex) in groups(position)" :key="groupIndex">
                  <h4 v-if="group.heading">{{ group.heading }}</h4>
                  <ul>
                    <li v-for="(item, itemIndex) in group.items" :key="itemIndex">{{ item }}</li>
                  </ul>
                </template>
                <button v-if="on('apply')" type="button" class="btn btn-pink cr-apply-btn" @click="applyFor(position.id)">{{ tx("Apply for this role") }}</button>
              </div>
            </details>
          </div>
        </div>
      </section>

      <section v-if="on('office')" id="office" class="cr-band" :class="band('office')">
        <div class="wrap cr-office">
          <div class="cr-office-media"><SlotImage :src="img('office.image')" :radius="14" alt="" /></div>
          <div>
            <p class="eyebrow"><span class="idx">{{ no("office") }}</span> {{ c("office.eyebrow") }}</p>
            <h2>{{ c("office.title") }}</h2>
            <p class="cr-lede">{{ c("office.text") }}</p>
          </div>
        </div>
      </section>

      <section v-if="on('apply')" id="apply" class="cr-band" :class="band('apply')">
        <div class="wrap cr-apply">
          <div class="cr-head">
            <p class="eyebrow"><span class="idx">{{ no("apply") }}</span> {{ c("apply.eyebrow") }}</p>
            <h2>{{ c("apply.title") }}</h2>
            <p class="cr-lede">{{ c("apply.sub") }}</p>
          </div>

          <p v-if="status === 'sent'" class="cr-msg cr-ok" role="status">{{ tx("Thank you — your application has been sent. We'll be in touch by email.") }}</p>
          <!-- novalidate：校验提示由页面自己给出，中英文一致 -->
          <form v-else class="cr-form" novalidate @submit.prevent="submit">
            <label class="cr-field cr-wide">
              <span>{{ tx("Position") }} *</span>
              <select v-model.number="form.positionId" name="position" required>
                <option :value="0" disabled>{{ tx("Choose a position") }}</option>
                <optgroup v-for="department in departments" :key="department.id" :label="departmentLabel(department)">
                  <option v-for="position in department.positions" :key="position.id" :value="position.id">{{ bi(position.title) }}</option>
                </optgroup>
              </select>
            </label>
            <label class="cr-field">
              <span>{{ tx("Name") }} *</span>
              <input v-model="form.name" type="text" name="name" maxlength="60" autocomplete="name" required />
            </label>
            <label class="cr-field">
              <span>{{ tx("Email") }} *</span>
              <input v-model="form.email" type="email" name="email" maxlength="120" autocomplete="email" required />
            </label>
            <label class="cr-field">
              <span>{{ tx("Phone") }}</span>
              <input v-model="form.phone" type="tel" name="phone" maxlength="30" autocomplete="tel" />
            </label>
            <label class="cr-field">
              <span>{{ tx("WeChat") }}</span>
              <input v-model="form.wechat" type="text" name="wechat" maxlength="60" autocomplete="off" />
            </label>
            <div class="cr-field cr-wide">
              <span>{{ tx("Resume") }} *</span>
              <CareerResumeUpload ref="uploader" @uploaded="resume = $event" />
            </div>
            <label class="cr-field cr-wide">
              <span>{{ tx("Message (optional)") }}</span>
              <textarea v-model="form.message" name="message" rows="3" :maxlength="MESSAGE_MAX" />
            </label>
            <!-- 蜜罐：真人看不到也不会填，自动填表的程序会填 -->
            <input v-model="form.website" class="cr-website" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <div class="cr-wide cr-submit">
              <button class="btn btn-pink" type="submit" :disabled="sending">{{ sending ? tx("Sending…") : tx("Submit application") }}</button>
              <p v-if="status === 'error'" class="cr-msg cr-err" role="alert">{{ errorText }}</p>
            </div>
          </form>
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
// 没有设计稿：导航、页脚、基础排版沿用联系页的样式表（pg-contact），本页样式在 careers.extra.css。
// 这段说明不能写在模板的根元素旁边：开发模式下注释也算一个节点，页面就不是单一根元素，切换过渡会失效、页面变空白
import "~/assets/css/pages/contact.css";
import "~/assets/css/pages/careers.extra.css";
import type { CareerDepartment, CareerPosition, CareerResumeUpload, CareersListing } from "~~/shared/types/api";
import { ApiError } from "~/composables/useApi";

const props = defineProps<{ region?: string }>();

const api = useApi();
const { tx, bi, isZh } = useTx();
const localePath = useLocalePath();
const absoluteUrl = useAbsoluteUrl();
// 先校验地区：网址里的地区不存在时直接 404
const { region } = await useRegion(props.region);
const { c, img, list, on, page } = await usePageContent("careers", props.region);
const { c: site } = await useSite();
// 职位直接读旧官网的职位表；纽约、波士顿页只有本城市，其他地区和汇总页是全部城市
const { data: listing } = await useAsyncData(`careers:${props.region ?? ""}`, () =>
  api<CareersListing>("/careers", { query: props.region ? { region: props.region } : {} }).catch(() => null)
);

const BLOCKS = ["why", "openings", "office", "apply"] as const;
const no = useBlockNumbers(BLOCKS, on);
/** 区块底色按实际展示的顺序白底、浅灰底交替（隐藏了某个区块也不会出现两块同色、只靠分割线隔开） */
function band(key: (typeof BLOCKS)[number]): string {
  const index = BLOCKS.filter(block => on(block)).indexOf(key);
  return index % 2 === 0 ? "band-paper" : "band-raised";
}

// ---- 滚动出现的动效 ----
// 内容照常在服务端输出；浏览器里再给首屏以下的元素加上“待出现”的样式，滚到时淡入上移。
// 系统设置了减少动效时不做。
const root = ref<HTMLElement | null>(null);
let reveal: IntersectionObserver | null = null;
onMounted(() => {
  const scope = root.value;
  if (!scope || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // [选择器, 动效, 起始延迟]；同一组里的元素依次错开 0.1 秒
  const groups: [string, string, number][] = [
    [".cr-head .eyebrow, .cr-office .eyebrow", "rv-rise", 0],
    [".cr-head h2, .cr-office h2", "rv-rise", 0.08],
    [".cr-head .cr-lede, .cr-office .cr-lede", "rv-rise", 0.16],
    [".cr-why-item", "rv-lift", 0.1],
    [".cr-cities", "rv-rise", 0.1],
    [".cr-dept", "rv-rise", 0.1],
    [".cr-office-media", "rv-wipe", 0],
    [".cr-form > .cr-field, .cr-form > .cr-submit", "rv-rise", 0.05]
  ];
  const targets: HTMLElement[] = [];
  for (const [selector, kind, base] of groups) {
    // 按所在区块分别计数，每个区块里的错开都从头开始
    const counters = new Map<Element | null, number>();
    scope.querySelectorAll<HTMLElement>(selector).forEach((element) => {
      const section = element.closest("section");
      const n = counters.get(section) ?? 0;
      counters.set(section, n + 1);
      element.classList.add("rv", kind);
      element.style.setProperty("--d", `${base + Math.min(n, 6) * 0.1}s`);
      targets.push(element);
    });
  }
  reveal = new IntersectionObserver(
    entries =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        reveal?.unobserve(entry.target);
      }),
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  targets.forEach(element => reveal!.observe(element));
});
onBeforeUnmount(() => reveal?.disconnect());

// ---- 职位 ----

const cities = computed(() => listing.value?.cities ?? []);
const departments = computed<CareerDepartment[]>(() => listing.value?.departments ?? []);
const cityFilter = ref<number | null>(null);
const visibleDepartments = computed(() => departments.value.filter(department => cityFilter.value === null || department.cityId === cityFilter.value));

function cityName(cityId: number): string {
  const city = cities.value.find(item => item.id === cityId);
  return city ? bi(city.name) : "";
}

function departmentLabel(department: CareerDepartment): string {
  return cities.value.length > 1 ? `${bi(department.name)} · ${cityName(department.cityId)}` : bi(department.name);
}

/** 职位说明按当前语言取，缺了用另一种；按小标题分组 */
function blocksOf(position: CareerPosition) {
  const { zh, en } = position.description;
  return isZh.value ? (zh.length ? zh : en) : en.length ? en : zh;
}

function groups(position: CareerPosition): { heading: string; items: string[] }[] {
  const out: { heading: string; items: string[] }[] = [];
  for (const block of blocksOf(position)) {
    if (block.type === "heading") out.push({ heading: block.text, items: [] });
    else {
      if (!out.length) out.push({ heading: "", items: [] });
      out[out.length - 1]!.items.push(block.text.replace(/[；;。.]$/, ""));
    }
  }
  return out.filter(group => group.items.length);
}

// ---- 申请 ----

const MESSAGE_MAX = 255;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const form = reactive({ positionId: 0, name: "", email: "", phone: "", wechat: "", message: "", website: "" });
const resume = ref<CareerResumeUpload | null>(null);
const uploader = ref<{ reset: () => void } | null>(null);
const sending = ref(false);
const status = ref<"idle" | "sent" | "error">("idle");
const errorKind = ref<"position" | "name" | "email" | "resume" | "unavailable" | "rate" | "server">("server");
const errorText = computed(() => {
  switch (errorKind.value) {
    case "position":
      return tx("Please choose the position you're applying for.");
    case "name":
      return tx("Please enter your name.");
    case "email":
      return tx("Please enter a valid email address.");
    case "resume":
      return tx("Please upload your resume.");
    case "unavailable":
      return tx("This position is no longer open. Please choose another one.");
    case "rate":
      return tx("Too many submissions, please try again later.");
    default:
      return tx("Something went wrong and your application was not sent. Please try again.");
  }
});

/** 职位里的“申请”：选好职位，滚到申请表 */
function applyFor(positionId: number) {
  form.positionId = positionId;
  status.value = "idle";
  document.getElementById("apply")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function validate(): typeof errorKind.value | null {
  if (!form.positionId) return "position";
  if (!form.name.trim()) return "name";
  if (!EMAIL.test(form.email.trim())) return "email";
  if (!resume.value) return "resume";
  return null;
}

async function submit() {
  if (sending.value) return;
  const invalid = validate();
  if (invalid) {
    errorKind.value = invalid;
    status.value = "error";
    return;
  }
  const position = departments.value.flatMap(department => department.positions).find(item => item.id === form.positionId);
  sending.value = true;
  status.value = "idle";
  try {
    await api<unknown>("/careers/apply", {
      method: "POST",
      timeout: 20000,
      body: {
        positionId: form.positionId,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        wechat: form.wechat.trim(),
        message: form.message.trim(),
        resumeToken: resume.value!.token,
        region: props.region ?? position?.region ?? "",
        website: form.website
      }
    });
    status.value = "sent";
    Object.assign(form, { positionId: 0, name: "", email: "", phone: "", wechat: "", message: "" });
    resume.value = null;
    uploader.value?.reset();
  } catch (error) {
    const message = error instanceof ApiError ? error.message : "";
    errorKind.value =
      error instanceof ApiError && error.status === 429 ? "rate" : message.includes("not available") ? "unavailable" : message.includes("resume") ? "resume" : "server";
    status.value = "error";
  } finally {
    sending.value = false;
  }
}

// ---- SEO ----

usePageSeo(() => {
  const here = absoluteUrl(localePath(regionPath("careers", props.region)));
  const crumbs = [
    { name: tx("Home"), url: absoluteUrl(localePath("/")) },
    { name: c("seo.breadcrumb"), url: absoluteUrl(localePath(regionPath("careers"))) },
    ...(region.value ? [{ name: bi(region.value.name), url: here }] : [])
  ];
  // 只有本城市职位的地区页（纽约、波士顿）内容与汇总页不同，自己做 canonical；其余地区与汇总页相同
  const distinct = listing.value?.scope === "region" || page.value?.resolvedFrom === "region";
  const organization = { "@type": "Organization", name: site("brand.wordmark"), sameAs: absoluteUrl("/") };
  const jobs = departments.value.flatMap(department =>
    department.positions.map(position => ({
      "@type": "JobPosting",
      title: bi(position.title),
      description: groups(position)
        .map(group => `${group.heading ? `<p><strong>${group.heading}</strong></p>` : ""}<ul>${group.items.map(item => `<li>${item}</li>`).join("")}</ul>`)
        .join(""),
      datePosted: (position.updatedAt ?? "").slice(0, 10) || undefined,
      employmentType: "FULL_TIME",
      hiringOrganization: organization,
      jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: cities.value.find(city => city.id === position.cityId)?.name.en ?? "", addressCountry: "US" } },
      directApply: true,
      url: `${here}#role-${position.id}`
    }))
  );
  return {
    title: region.value ? c("seo.regionTitle").replace("{region}", bi(region.value.name)) : c("seo.title"),
    description: c("seo.description"),
    keywords: c("seo.keywords"),
    image: img("hero.image"),
    canonicalPath: region.value && !distinct ? regionPath("careers") : undefined,
    jsonLd: [
      ...jobs,
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.name, item: crumb.url }))
      }
    ]
  };
});
</script>
