/**
 * 临时内容：导航里个别项的名字先在代码里覆盖（CMS 里的 site.nav.* 还没改）。
 * 目前只有 Services 要改成 Settling In（中文「安顿」，在 app/locales/ui/main.zh.ts）。
 * 迁移时把 CMS 里 site.nav.services 的中英文改掉，再删掉这个文件和 SiteHeader 里的引用。
 */
export const NAV_LABEL_OVERRIDES: Record<string, string> = {
  services: "Settling In"
};
