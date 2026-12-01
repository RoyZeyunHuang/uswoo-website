/**
 * 临时内容（会议纪要 11.25：增加 Hi City 服务入口）：楼盘页「Hi City」展示的全部服务，名称和说明取自 Services 页现有的服务列表。
 * 之后可以改成读 CMS，不要在代码里再另写一份。
 */
export const HI_CITY_SERVICES = [
  {
    title: "Luggage Shipping",
    text: "Luggage shipping, handled.",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/></svg>'
  },
  {
    title: "Furniture Rental",
    text: "Furniture rental, no starting from scratch.",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2"/></svg>'
  },
  {
    title: "Wi-Fi",
    text: "Internet set up and ready on day one.",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9a14 14 0 0 1 18 0M6 12.5a9 9 0 0 1 12 0M9 16a4 4 0 0 1 6 0"/><circle cx="12" cy="19" r="1"/></svg>'
  },
  {
    title: "Utilities",
    text: "Power and the essentials, switched on.",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>'
  },
  {
    title: "Mobile Plans",
    text: "A U.S. number and a plan that fits.",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>'
  },
  {
    title: "Move-in Support",
    text: "Key and elevator booking, checklist and reminders.",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10l1.5 1.5L13 9M9 16h6"/></svg>'
  },
  {
    title: "Local Life Guide",
    text: "Neighborhood picks, banking and U.S. arrival guides.",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>'
  },
  {
    title: "24/7 Support",
    text: "Chinese-English service, 24 hours, plus repair help.",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19c0 1.5-2 2-5 2"/></svg>'
  }
];

/** Hi City 服务只在纽约 / 新泽西（地区 new-york）提供；不带地区的汇总页包含纽约，也显示 */
export const hasHiCity = (region?: string | null) => !region || region === "new-york";
