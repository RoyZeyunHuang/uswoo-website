/**
 * 临时内容：Partners 页首图下面两行「成单前十的大楼」背后的开发商 / 合作方 logo。
 * 名单取自会议里的成单前十楼盘（505 Summit、43 Cottage、The Greyson、The Journal South / North、1440 Amsterdam Ave、Miramar LOT21、The Orchard LIC、Eagle Lofts、DWTN），
 * 联合开发的楼盘把几方都列出来。加新的开发商：logo 文件放进 public/partners/developers/，把地址填到 logo。
 * 已放入 logo 的 4 家（Kushner、LMXD（用的是母公司 L+M Development Partners 的 logo）、Taconic、Rockrose）是从各自官网页头下载的，Kushner 的原文件是浅色字（给深色背景用），已改成深灰；
 * KRE 的 logo 来自 Wikimedia Commons，Tishman Speyer 的来自英文维基百科（两家官网有访问验证，没法直接下载）；CMPND 的来自 cmpnd.com 页头。
 * CMPND、Extell、KRE 三个原图带白色底，已用「颜色转透明」去掉白底（边缘保留了半透明的抗锯齿），现在都是透明背景的 PNG。
 * Related（related.com）和 RXR（rxr.com）的 logo 从官网页头下载，原文件是白色字（给深色背景用），已改成深灰；Extell 的来自英文维基百科，Brookfield Properties 的来自 Wikimedia Commons（官网有访问验证）。
 * 其余 10 家（Panepinto、AJD、Namdar、Nasser Freres、Artimus、Grid Group、MSquared、BLDG Management、MADDD、Joy Construction）没有找到可用的 logo 文件，先不放；有了 logo 再加回来。
 * 公司名和开发商归属来自会议资料，上线前需要负责人核对，也要确认可以公开使用对方的 logo。
 */
export interface PartnerLogo { name: string; logo?: string }

export const DEVELOPERS: PartnerLogo[] = [
  { name: "Kushner Companies", logo: "/partners/developers/kushner.svg" },
  { name: "LMXD", logo: "/partners/developers/lm-development.png" },
  { name: "Taconic Partners", logo: "/partners/developers/taconic.png" },
  { name: "Rockrose Development", logo: "/partners/developers/rockrose.png" },
  { name: "KRE Group", logo: "/partners/developers/kre.png" },
  { name: "CMPND", logo: "/partners/developers/cmpnd.png" },
  { name: "Tishman Speyer", logo: "/partners/developers/tishman-speyer.png" },
  { name: "Extell", logo: "/partners/developers/extell.png" },
  { name: "Related", logo: "/partners/developers/related.svg" },
  { name: "RXR Realty", logo: "/partners/developers/rxr.svg" },
  { name: "Brookfield Properties", logo: "/partners/developers/brookfield-properties.png" }
];
