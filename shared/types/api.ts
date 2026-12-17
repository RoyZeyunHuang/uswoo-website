/** 公开接口 /api/uswoo/public/* 的返回类型，与 docs/refactor-plan.md 第 5.2 节一一对应。 */

export interface Bi {
  en: string;
  zh: string;
}

export interface Media {
  id: number;
  url: string;
  width: number;
  height: number;
  alt: Bi;
}

export interface Paged<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Region {
  id: number;
  slug: string;
  name: Bi;
  shortCode: string;
  emoji: string;
  cover: Media | null;
}

export interface PageContent {
  key: string;
  region: string | null;
  /** region = 该地区单独配置的内容；global = 全站默认（地区页回退时 canonical 指向汇总页） */
  resolvedFrom: "region" | "global";
  payload: Record<string, unknown>;
  updatedAt: string | null;
}

export type PostType = "press" | "story" | "moment";

export interface PostSummary {
  id: number;
  type: PostType;
  slug: string;
  title: Bi;
  summary: Bi;
  cover: Media | null;
  sourceName: string;
  /** 非空表示外部媒体报道：只外链，没有站内详情页 */
  externalUrl: string | null;
  author: string;
  readMinutes: number | null;
  publishedAt: string | null;
  isFeatured: boolean;
  isNational: boolean;
  regions: string[];
}

export interface PostDetail extends PostSummary {
  body: Bi;
  seo: { title: Bi; description: Bi; image: Media | null };
  updatedAt: string | null;
  related: PostSummary[];
}

export interface Listing {
  id: number;
  region: string;
  kind: "rental" | "sale";
  title: Bi;
  neighborhood: Bi;
  address: string;
  price: number | null;
  priceUnit: "month" | "total";
  bedrooms: number | null;
  bathrooms: number | null;
  sqft: number | null;
  availableFrom: string | null;
  description: Bi;
  cover: Media | null;
  images: Media[];
  tag: string;
  status: "published" | "leased";
  isFeatured: boolean;
  /** 示例房源：照常展示，但不被搜索引擎收录 */
  isSample: boolean;
  updatedAt: string | null;
}

/** City Guide 点位。extra 里放各类点位自己的附加信息（行业分类、图标、图片署名等） */
export interface GuidePlace {
  id: number;
  kind: "neighborhood" | "business" | "school" | "landmark" | "company" | "commute";
  name: Bi;
  desc: Bi;
  lat: number | null;
  lng: number | null;
  address: string;
  area: Bi;
  logo: Media | null;
  images: Media[];
  extra: Record<string, unknown>;
}

export interface Guide {
  region: string;
  /** 占位内容（复制自其他地区）：照常展示，但不被收录 */
  isPlaceholder: boolean;
  payload: Record<string, unknown>;
  places: GuidePlace[];
  updatedAt: string | null;
}

/**
 * POST /leads 的请求体。source 是线索来源：form 联系页表单、building 楼盘页、listing 房源页、ai AI 助手。
 * 联系页表单必须有邮箱和留言；其余来源邮箱、电话、微信留一项即可。页脚订阅不是线索，见 SubscribeInput。
 */
export interface LeadInput {
  source: "form" | "building" | "listing" | "ai";
  name: string;
  email: string;
  phone?: string;
  wechat?: string;
  message: string;
  type: "renter" | "partner" | "press" | "other";
  region?: string;
  /** 关联的楼盘（refKey 是 slug）或房源（refKey 是 id）；refLabel 是页面上的名称 */
  refType?: "building" | "listing";
  refKey?: string;
  refLabel?: string;
  /** 仅 AI 助手来源：留资时的对话条件 */
  context?: Record<string, unknown>;
  sourcePath: string;
  sourceEnv: "staging" | "production";
  locale: "en" | "zh";
  /** 蜜罐字段，真人不会填 */
  website?: string;
  /** 联系页勾选“同意接收营销邮件”：后端同时把邮箱直接加进对应分公司的营销受众（不发确认邮件） */
  marketingConsent?: true;
}

/**
 * POST /subscribe 的请求体：页脚订阅。进 Vectra「邮件营销」的受众（波士顿地区的页面进波士顿美窝，其余进纽约美窝），
 * 访客会先收到一封确认邮件，点确认后才算订阅。返回 { status: "pending" }。
 */
export interface SubscribeInput {
  email: string;
  /** 当前页面所在的地区；不带地区的页面不传 */
  region?: string;
  /** 访客主动提交订阅即为同意，固定传 true */
  consent: true;
  /** 蜜罐字段，真人不会填 */
  website?: string;
}

/** POST /contact-events 的请求体：访客点电话、点邮箱、打开二维码的匿名记录，不含个人信息 */
export interface ContactEventInput {
  kind: "tel" | "email" | "qr";
  region?: string;
  refType?: "building" | "listing";
  refKey?: string;
  refLabel?: string;
  sourcePath: string;
  sourceEnv: "staging" | "production";
  locale: "en" | "zh";
}

/** POST /visits 的请求体：访问记录。地址、浏览器和设备类型由后端从请求里取 */
export interface VisitInput {
  sourcePath: string;
  region?: string;
  sourceEnv: "staging" | "production";
  locale: "en" | "zh";
}

/** POST /visit-locations 的请求体：访客允许定位后的大致位置（两位小数，约 1 公里） */
export interface VisitLocationInput {
  lat: number;
  lng: number;
  /** 匹配到的最近地区 */
  region?: string;
  sourceEnv: "staging" | "production";
  locale: "en" | "zh";
}

// ---- 楼盘与其关联实体（GET /buildings、/areas、/amenities、/developers、/offices、/collections） ----

/** 楼盘的一个户型：同步户型是价格、面积区间，手工户型的 room 是房号 */
export interface BuildingPlan {
  type: Bi;
  bedrooms: number | null;
  bathrooms: number | null;
  sqftMin: number | null;
  sqftMax: number | null;
  priceMin: number | null;
  priceMax: number | null;
  /** 当前可租套数（同步户型才有） */
  availableCount: number | null;
  availableFrom: string | null;
  room: string;
  image: Media | null;
}

/** 逐套展示时这栋楼自定义的一列（只含对外的字段） */
export interface BuildingUnitField {
  key: string;
  label: Bi;
  type: "text" | "number" | "bool" | "date" | "select";
  options?: { value: string; label: Bi }[];
}

/** 逐套展示时的一套可租单元（GET /buildings/{slug} 才有；列表接口只给 unitDisplay 和 unitsTotal） */
export interface BuildingUnit {
  /** 房号 */
  unit: string;
  /** 户型名 */
  type: Bi;
  planKey: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  sqft: number | null;
  price: number | null;
  /** 朝向，取值 N NE E SE S SW W NW */
  exposure: string[];
  floor: number | null;
  availableFrom: string | null;
  /** 单元自己的户型图，没有就是所属户型的 */
  image: Media | null;
  extra: Record<string, string | number | boolean | null>;
}

export interface Building {
  id: number;
  slug: string;
  region: string;
  name: Bi;
  tag: Bi;
  state: Bi;
  address: string;
  /** 所属街区的英文名，与 GET /areas 里的 name.en 一致 */
  area: string;
  lat: number | null;
  lng: number | null;
  yearBuilt: number | null;
  description: Bi;
  summary: Bi[];
  amenities: { title: Bi; items: Bi[] }[];
  /** 设施字典的 key，设施筛选按它匹配 */
  amenityKeys: string[];
  video: string;
  cover: Media | null;
  coverPosition: string;
  gallery: Media[];
  startingPrice: number | null;
  maxBeds: number | null;
  maxBaths: number | null;
  plans: BuildingPlan[];
  /** plans 按户型合并；units 逐套展示。没有可展示的单元时接口一律给 plans */
  unitDisplay: "plans" | "units";
  unitsTotal: number;
  /** 以下两项只在详情接口里有，且 unitDisplay 为 units 时才非空 */
  unitFields?: BuildingUnitField[];
  units?: BuildingUnit[];
  /** 所在楼盘分组的 key */
  collections: string[];
  developer: { name: string; logo: Media | null; website: string } | null;
  exclusive: boolean;
  hiCity: boolean;
  regionOnly: boolean;
  /** 示例楼盘：照常展示，但不被搜索引擎收录 */
  isSample: boolean;
  seo: { title: Bi; description: Bi };
  updatedAt: string | null;
}

/** 楼盘卡片：列表、首页精选、AI 助手用的精简资料（GET /buildings?view=cards 与 view=browse），字段含义与 Building 的同名字段相同 */
export type BuildingCard = Pick<
  Building,
  "id" | "slug" | "region" | "name" | "tag" | "state" | "address" | "area" | "summary" | "amenities" | "video" | "cover" | "coverPosition" | "startingPrice" | "maxBeds" | "maxBaths" | "exclusive" | "hiCity" | "regionOnly" | "isSample"
>;

/** 房源页的楼盘（GET /buildings?view=browse）：筛选后分三组，只有公寓合集分页 */
export interface BuildingBrowse {
  exclusive: BuildingCard[];
  popular: BuildingCard[];
  collection: { list: BuildingCard[]; total: number; page: number; pageSize: number };
  /** 符合筛选条件的楼盘数 */
  total: number;
  /** 筛选前的统计，给筛选面板用 */
  facets: { total: number; hasExclusive: boolean; prices: number[]; maxBeds: number; maxBaths: number };
}

export interface Area {
  slug: string;
  region: string;
  regionId: number;
  name: Bi;
  emoji: string;
  short: Bi;
  intro: Bi;
  tags: Bi[];
  cover: Media | null;
  /** 在房源页街区筛选里分隔出一组 */
  groupBreak: boolean;
  inFilter: boolean;
  inGuide: boolean;
}

export interface AmenityGroup {
  key: string;
  title: Bi;
  items: { key: string; name: Bi; icon: string; isFilter: boolean }[];
}

export interface Developer {
  name: string;
  logo: Media | null;
  website: string;
  showOnPartners: boolean;
}

export interface Office {
  region: string | null;
  name: Bi;
  address: Bi;
  phone: string;
  email: string;
  lat: number | null;
  lng: number | null;
  showInFooter: boolean;
  showOnContact: boolean;
}

/** 楼盘分组：manual 带成员楼盘的 slug（按顺序），rest 是“其余楼盘” */
export interface Collection {
  key: string;
  region: string | null;
  title: Bi;
  kind: "manual" | "rest";
  buildings: string[];
}

/** AI 助手记下的找房条件（后端逐项更新，官网显示成条件标签） */
export interface ChatCriteria {
  region?: string;
  area?: string;
  building?: string;
  budgetMax?: number;
  beds?: "studio" | "1" | "2" | "3+";
  moveIn?: string;
}

/** POST /chat 的请求体 */
export interface ChatInput {
  /** 会话标识：首次为空，由后端在 session 事件里签发 */
  sessionId?: string;
  message: string;
  locale: "en" | "zh";
  /** 当前页面所在的地区 */
  region?: string;
  /** 正在看的楼盘 slug */
  viewing?: string;
  /** 访客在条件标签上去掉的项 */
  drop?: (keyof ChatCriteria)[];
  sourcePath: string;
  sourceEnv: "production" | "staging";
  /** 蜜罐 */
  website?: string;
}

/**
 * POST /chat 按 SSE 返回的事件。
 * fallback：这一轮答不了（当天用量到上限、同时对话太多、模型不可用、会话太长），官网显示 CMS 里的固定回复和联系卡。
 */
export type ChatEvent =
  | { event: "session"; data: { sessionId: string } }
  | { event: "delta"; data: { text: string } }
  | { event: "reset"; data: Record<string, never> }
  | { event: "criteria"; data: { criteria: ChatCriteria } }
  | { event: "buildings"; data: { slugs: string[] } }
  | { event: "contact"; data: { region: string; reason: string } }
  | { event: "fallback"; data: { reason: string } }
  | { event: "done"; data: { truncated: boolean } };

// ---- 加入我们（/careers）：旧官网的职位与部门原表，按地区给出 ----

/** 职位说明的一段：小标题（岗位职责、任职要求）或一条内容 */
export interface CareerTextBlock {
  type: "heading" | "item";
  text: string;
}

export interface CareerPosition {
  id: number;
  cityId: number;
  region: string | null;
  title: Bi;
  description: { zh: CareerTextBlock[]; en: CareerTextBlock[] };
  image: string | null;
  updatedAt: string | null;
}

export interface CareerDepartment {
  id: number;
  cityId: number;
  region: string | null;
  name: Bi;
  positions: CareerPosition[];
}

/** GET /careers?region=：纽约、波士顿页只给本城市（scope=region），其余给全部城市（scope=all） */
export interface CareersListing {
  scope: "region" | "all";
  cities: { id: number; region: string | null; name: Bi }[];
  departments: CareerDepartment[];
}

/** POST /careers/resume 的返回：提交申请时带上 token */
export interface CareerResumeUpload {
  token: string;
  name: string;
  size: number;
}

/** POST /careers/apply；website 是蜜罐 */
export interface CareerApplyInput {
  name: string;
  email: string;
  phone?: string;
  wechat?: string;
  message?: string;
  positionId: number;
  resumeToken: string;
  region?: string;
  website?: string;
}
