/**
 * 临时内容：Services 页「流程」里第 2、3 步（Prepare & Set Up、Move In & Settle）是 USWOO 独有的服务，
 * 原来 CMS 里的说明只是几个词，看不出是 USWOO 自己做的事，这里先改写成更明确的几个关键词，格式和其他两张卡一致（用「 · 」隔开）。
 * 要点按 CMS 里原来的内容和楼盘页 Hi City 的服务名（搬家安排、家具配置、网络及水电开通；社区资源、手机套餐、社群与人脉）整理，具体承诺和措辞待负责人确认；
 * 迁移时把这两条放进 CMS 的 process.cards.1 / process.cards.2，再删掉这个文件和 ServicesView 里的引用。
 * 键是卡片下标（从 0 开始）；英文用 tx() 输出，中文在 app/locales/ui/main.zh.ts。
 */
export const PROCESS_KEY_POINTS: Record<number, string[]> = {
  1: ["Luggage Shipping", "Furniture Rental", "Internet & Utilities", "Key & Elevator Booking"],
  2: ["Local Life Guide", "Phone Plans", "Move-in Tracker", "24/7 Support"]
};
