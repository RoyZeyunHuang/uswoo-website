/**
 * 临时内容：Services 页首屏要突出 Hi City（USWOO 入住后的服务），文案先写在这里，CMS 里的 hero.eyebrow / title / sub 暂时不读。
 * 措辞待负责人确认；迁移时把这几条放进 CMS 的 hero 字段（cta 是新增的主按钮，原来的 hero.cta「Find a Home」改作次按钮），再删掉这个文件和 ServicesView 里的引用。
 * 英文用 tx() 输出，中文在 app/locales/ui/main.zh.ts。
 */
export const SERVICES_HERO = {
  eyebrow: "Hi City",
  title: "Say Hi to your new city.",
  sub: "Hi City is USWOO's settling-in service. From the day you sign your lease, we handle moving, furniture, Wi-Fi, mobile plans, and the small details in between.",
  cta: "Explore Hi City"
};
