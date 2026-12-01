/**
 * 临时内容（会议纪要 11.25）：Get in Touch 改两个二维码、Schedule 改电话 + 邮箱、Contact 页加电话和二维码。
 * 电话、邮箱取自 CMS 站点页现有的办公室资料；二维码现在是随手生成的示例码（指向 uswoo.com，不是真实的微信 / WhatsApp 码）——
 * 换成真图：覆盖 public/qr/ 里的两个文件即可。src 留空时显示灰色占位框。迁移时由负责人放进 CMS。
 */
export const CONTACT_PHONE = "+1 917-470-6510";
export const CONTACT_EMAIL = "info@uswoo.com";
/** 两个二维码：label 是图下方的说明（英文原文，中文在 main.zh.ts），src 填 /qr/xxx.png */
export const CONTACT_QRS = [
  { label: "Scan with WeChat", src: "/qr/wechat.svg" },
  { label: "Scan with WhatsApp", src: "/qr/whatsapp.svg" }
];
