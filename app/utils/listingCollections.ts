/**
 * 临时内容（会议纪要 11.25）：房源页分三类展示，CMS 里还没有对应字段，先写在这里，迁移时由负责人放进 CMS。
 *  - 独家（Exclusive – Only at USWOO）：目前是 CMS 里标了「独家」的四栋纽约 / 新泽西楼盘。
 *  - 本季热门（Popular This Season）：占位——应根据去年同期租赁数据、每月更新 Top 10，现在先用示意名单，待木木提供。
 *  - 公寓合集（The Apartment Collection）：其余全部楼盘。
 *  - 纽约、洛杉矶按区域再分：纽约分纽约 / 新泽西（取楼盘的 state），洛杉矶分 DTLA / UCLA（下面的占位对照表）。
 */
export const EXCLUSIVE_SLUGS = ["43-cottage", "505-summit", "forten-at-columbia", "1440-amsterdam-ave"];

/** 占位：按排名先后排列 */
export const POPULAR_SLUGS = ["la-downtown-tower", "forten-at-columbia", "boston-back-bay-residences", "505-summit", "dc-dupont-residences", "philly-rittenhouse-residences", "chicago-loop-residences"];

/**
 * 占位：楼盘所属区域（纽约页、洛杉矶页按区域分块用），各楼盘的实际区域待核实。
 *  - 纽约页：Manhattan / Upper West / Brooklyn / Long Island City / Queens；新泽西：Jersey City（Newport、Grove St、JSQ 合并成一个）
 *  - 洛杉矶页：DTLA / UCLA
 */
export const BUILDING_AREAS: Record<string, string> = {
  "1440-amsterdam-ave": "Upper West",
  "forten-at-columbia": "Upper West",
  "43-cottage": "Jersey City",
  "505-summit": "Jersey City",
  "la-downtown-tower": "DTLA",
  "la-westwood-residences": "UCLA"
};

/** 区域显示的先后顺序；没有楼盘的区域不显示 */
export const AREA_ORDER: Record<string, string[]> = {
  "new-york": ["Manhattan", "Upper West", "Brooklyn", "Long Island City", "Queens", "Jersey City"],
  "los-angeles": ["DTLA", "UCLA"]
};

/**
 * 独家楼盘的 AI Model Room 视频（楼盘网址 → 视频地址）。素材还没有，有了把地址填进来，卡片就会播放视频。
 * 视频文件放在 public/ 下自己的目录里。
 */
export const MODEL_ROOM_VIDEOS: Record<string, string> = {};

/** 区域标签里另起一组的第一个（前面画一条竖线）：纽约五个街区之后是新泽西 */
export const AREA_GROUP_START = ["Jersey City"];
