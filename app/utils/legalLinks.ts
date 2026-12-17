/**
 * 四份法律条款的网址和名称：页脚链接、条款页之间的切换都按这个顺序。
 * 和正文（legalDocs.ts）分开放：页脚每个页面都有，不能把几十 KB 的正文带进每个页面的数据包。
 */
export const LEGAL_LINKS = [
  { slug: "terms-of-service", title: { en: "Terms of Service", zh: "服务条款" } },
  { slug: "privacy-policy", title: { en: "Privacy Policy", zh: "隐私政策" } },
  { slug: "cookie-policy", title: { en: "Cookie Policy", zh: "Cookie 政策" } },
  { slug: "messaging-policy", title: { en: "Messaging Policy", zh: "短信政策" } }
] as const;
export type LegalSlug = (typeof LEGAL_LINKS)[number]["slug"];

/**
 * 纽约州要求持牌经纪公司在网站上公示的文件，每个页面的页脚都展示（法规要求首页必须有，所以不要按地区隐藏）：
 * - 公平住房通知：19 NYCRR 175.29(c)，首页要有指向州务院（DOS）通知的链接；
 * - 合理便利通知：9 NYCRR 466.15(d)(3)(ii)，首页要有指向州人权局（DHR）通知的链接；
 * - 标准操作流程（SOP）：Real Property Law 442-h(4)(b)，公证并注明日期的版本要放在网站上。
 * 前两份链到官方的固定网址，州里换版时自动是最新版。
 * SOP 是公司自己的公证原件，文件名带公证日期：内容修改后要重新公证，30 天内换上新文件，旧文件留档。
 */
export const NY_NOTICES = [
  {
    url: "https://dos.ny.gov/fair-housing-notice",
    title: { en: "NYS Housing and Anti-Discrimination Notice", zh: "纽约州住房与反歧视通知" }
  },
  {
    url: "https://dhr.ny.gov/46615-notice-disclosing-tenants-rights-reasonable-accommodations-persons-disabilities",
    title: { en: "Tenants' Rights to Reasonable Accommodations for Persons with Disabilities", zh: "残障租客合理便利权利通知" }
  },
  {
    url: "/legal/uswoo-realty-llc-sop-2025-08-14.pdf",
    title: { en: "Standard Operating Procedures – USWOO Realty LLC", zh: "标准操作流程（USWOO Realty LLC）" }
  }
] as const;
