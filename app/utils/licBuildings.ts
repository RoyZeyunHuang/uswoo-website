/**
 * 临时内容：长岛市（LIC）及周边 25 栋楼盘的资料，由负责人迁入 CMS「房源页」前先放在这里。
 * 来源：2026-12-08 逐个查各楼官网（或管理方的租赁页），官网读不到的用 CityRealty 等聚合站补充。
 *
 * 使用前必读：
 *  - `units` 是 2026-12-08 官网上看到的在租房源快照，会过期，上线前必须重新核对；官网没给面积的 sqft 留空。
 *  - `rentKind` 说明租金口径：`net` = 官网标的净租金（已扣优惠）；`gross-fees` = 含强制月费（Lumen）；`listed` = 官网未说明口径。
 *  - `verified: false` 表示官网没读到，描述、设施只来自聚合站（CityRealty 等），年份、户数等也可能有出入。
 *  - 没有 `units` 的楼盘：官网的房源表是脚本加载的、被拦截或没找到官网，不是没有空房；`startingRent` 为空，不要显示"起租价"。
 *  - 图片没有放进来：官网图片版权归各楼盘，部分官网图是 AI 渲染图，需要另行取得授权并挑选真实照片，放进 public/ 下自己的目录。
 *  - 描述是按官网/聚合站内容改写的英文，中文翻译还没有。
 */
import type { Building, BuildingCard, BuildingPlan, Media } from "~~/shared/types/api";

export type LicRentKind = "net" | "gross-fees" | "listed";

export interface LicUnit {
  unit: string;
  /** 0 = Studio；官网写 1.5 的原样保留 */
  beds: number;
  baths: number;
  sqft?: number;
  rent: number;
  /** 官网给了入住日期才有 */
  available?: string;
}

export interface LicBuilding {
  slug: string;
  name: string;
  /** 所属街区：Long Island City / Astoria / Rego Park / Woodside；新泽西的楼是 Journal Square / Newport / Harrison 等 */
  area: string;
  /** 卡片上显示的州（新泽西的楼写 "New Jersey"）；不填就显示街区 */
  state?: string;
  /** 房源页区域筛选里归在哪一组（新泽西的楼写 "Jersey City"）；不填 LIC 归 Long Island City，其余归 Queens */
  areaGroup?: string;
  address: string;
  zip?: string;
  /** 官网（读不到官网的为空） */
  site?: string;
  description: string;
  amenities: string[];
  pets?: string;
  transit?: string;
  maxBeds?: number;
  rentKind?: LicRentKind;
  units: LicUnit[];
  /** 官网读到了吗；false = 资料来自聚合站 */
  verified: boolean;
  /** 给负责人的备注：数据缺什么、哪里存疑 */
  note?: string;
}

const LIC_LIST: LicBuilding[] = [
  {
    slug: "the-orchard-lic",
    name: "The Orchard LIC",
    area: "Long Island City",
    address: "42-06 Orchard Street",
    zip: "11101",
    site: "https://theorchardlic.com",
    description:
      "The Orchard markets itself as the tallest building in Long Island City and in Queens, with rentals from studios to three-bedrooms. Homes have open layouts and oversized windows, and some include private outdoor space.\nThe building advertises more than 100,000 sq ft of amenities, built around a 60,000 sq ft landscaped backyard and a Sky Lounge on the 70th floor. It is one subway stop to Midtown.",
    amenities: ["Outdoor pool and cabanas", "Pickleball courts", "Dog park and dog wash", "Children's playground", "Fieldhouse with basketball court", "Fitness center", "Indoor pool, hot tub, steam room and sauna", "Co-working lounge", "Screening rooms", "70th-floor Sky Lounge and Sky Deck", "24-hour attended lobby", "Parking garage", "Package room with refrigerated storage"],
    maxBeds: 3,
    rentKind: "listed",
    units: [
      { unit: "PH-J", beds: 0, baths: 1, rent: 4995 },
      { unit: "7E", beds: 0, baths: 1, rent: 4950 },
      { unit: "50P", beds: 1, baths: 1, rent: 5750 },
      { unit: "60B", beds: 1, baths: 1, rent: 5875 },
      { unit: "68A", beds: 1, baths: 1, rent: 6330 },
      { unit: "6C", beds: 1, baths: 1, rent: 6845 },
      { unit: "7K", beds: 1, baths: 1, rent: 7700 },
      { unit: "59A", beds: 2, baths: 2, rent: 7520 },
      { unit: "55M", beds: 2, baths: 1, rent: 7525 },
      { unit: "57N", beds: 2, baths: 2, rent: 8095 },
      { unit: "68F", beds: 2, baths: 2, rent: 8905 },
      { unit: "7N", beds: 2, baths: 2, rent: 9975 },
      { unit: "7D", beds: 2, baths: 2, rent: 11950 },
      { unit: "67G", beds: 3, baths: 2.5, rent: 12370 }
    ],
    verified: true,
    note: "官网正在推「最高 2 个月免租」，上面的租金是否已含优惠官网没说明。官网没有面积、入住日期、年份、户数、宠物政策。"
  },
  {
    slug: "eagle-lofts",
    name: "Eagle Lofts",
    area: "Long Island City",
    address: "43-22 Queens Street",
    zip: "11101",
    site: "https://rockrose.com/building/eagle-lofts",
    description:
      "Eagle Lofts is a Rockrose rental community in Court Square made up of converted-warehouse lofts and a 55-story tower. The lofts have 12 to 14 foot exposed concrete ceilings, quartz-and-stainless kitchens and an in-home washer/dryer.\nResidents share a roof deck, fitness and spin studios, a game room and a children's playroom. The site says it is one subway stop to Midtown, with seven subway lines within two blocks.",
    amenities: ["Roof deck", "Fitness center", "Peloton spin studio", "Yoga studio", "Game room", "Children's playroom", "Work studio", "In-unit washer/dryer", "24-hour attended lobby", "Pet washing station", "Bike storage"],
    transit: "One subway stop to Midtown; seven subway lines within two blocks",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      { unit: "5111", beds: 0, baths: 1, rent: 3786 },
      { unit: "16C", beds: 0, baths: 1, rent: 4565 },
      { unit: "1407", beds: 1, baths: 1, rent: 4403 },
      { unit: "11E", beds: 1, baths: 1, rent: 4710 },
      { unit: "3601", beds: 2, baths: 2, rent: 6502 }
    ],
    verified: true,
    note: "Rockrose 把 Eagle Lofts 一期、二期放在同一个页面，这 5 套没标是哪一期，可能含二期房源。官网有优惠（16C 免一个月，11E 免半个月）。没有面积、年份、宠物政策。"
  },
  {
    slug: "eagle-lofts-2",
    name: "Eagle Lofts 2",
    area: "Long Island City",
    address: "43-14 Queens Street",
    zip: "11101",
    site: "https://rockrose.com/building/eagle-lofts",
    description:
      "Eagle Lofts 2 is the newer second phase of the Eagle Lofts Collection by Rockrose, with open layouts, tall ceilings and large windows. Finishes include oak flooring, Bertazzoni appliances and Grohe fixtures.\nIt carries the larger amenity package of the two phases, including a rooftop pool with cabanas, a spa, a sports parlor, a coworking workspace and a whiskey den.",
    amenities: ["Rooftop pool with cabanas", "Spa with salt, infrared and steam saunas", "Sports parlor (bowling, golf and ski simulators, arcade)", "Coworking workspace", "Whiskey den"],
    transit: "Seven subway lines within two blocks",
    units: [],
    verified: false,
    note: "Rockrose 没有单独的二期页面，房源没有按期区分，所以这里没有房源。43-14 Queens St 的地址来自 CityRealty 而非官网。"
  },
  {
    slug: "jackson-park",
    name: "Jackson Park",
    area: "Long Island City",
    address: "28-16 Jackson Avenue",
    site: "https://jacksonparklic.com",
    description:
      "Jackson Park is a three-tower rental community on a full block near the Queens Plaza and Queensboro Plaza transit hubs, developed by Tishman Speyer according to third-party coverage.\nIts signature features are a five-story clubhouse with spa, sauna and steam rooms, and a private park of about 1.6 acres with a dog run, play area, grilling stations, table tennis and bocce.",
    amenities: ["Five-story clubhouse", "Spa, sauna and steam rooms", "Meditation lounge", "Private park with dog run", "Children's play area", "Grilling stations", "Table tennis and bocce", "Sun terrace"],
    pets: "Pets allowed (unconfirmed)",
    transit: "Near the Queens Plaza and Queensboro Plaza hubs",
    units: [],
    verified: false,
    note: "官网和 Tishman Speyer 官网都拒绝访问（403），所有内容来自搜索摘要，需要用浏览器手动补充房源。"
  },
  {
    slug: "1-qps",
    name: "1 QPS",
    area: "Long Island City",
    address: "42-20 24th Street",
    zip: "11101",
    site: "https://www.stonehengenyc.com/buildings/1-qps",
    description:
      "1 QPS is a doorman rental tower in Long Island City, described by its manager Stonehenge as sleek and modern with striking views. It is one subway stop from Midtown and Brooklyn.\nAmenities center on a rooftop pool and two terraces, plus lounges, a game room, fitness and yoga spaces and a community garden. The building is pet friendly.",
    amenities: ["Rooftop pool", "Two rooftop terraces", "Resident lounges", "Game room", "Fitness center", "Yoga room", "Community garden", "24-hour attended lobby", "Doorman"],
    pets: "Pet friendly (fees may apply)",
    transit: "One subway stop from Midtown and Brooklyn",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      { unit: "037F", beds: 0, baths: 1, sqft: 422, rent: 3712 },
      { unit: "017G", beds: 0, baths: 1, sqft: 433, rent: 3826 },
      { unit: "030A", beds: 1, baths: 1, sqft: 695, rent: 4623 },
      { unit: "032K", beds: 1, baths: 1, sqft: 699, rent: 4729 },
      { unit: "043E", beds: 1, baths: 1, sqft: 691, rent: 5091 },
      { unit: "018J", beds: 2, baths: 2, sqft: 915, rent: 6241 },
      { unit: "038D", beds: 2, baths: 2, sqft: 999, rent: 7442 }
    ],
    verified: true,
    note: "官网页面计数器写「0 套可租」，同时又显示了 7 套，上线前要向 Stonehenge 核实；这 7 套都标了 furnished。地址 23-10 Queens Plaza South 是 CityRealty 的写法。"
  },
  {
    slug: "linc-lic",
    name: "Linc LIC",
    area: "Long Island City",
    address: "43-10 Crescent Street",
    description:
      "Linc LIC is a 42-story rental tower in the Court Square area, managed by Rockrose. It offers Manhattan skyline views, including from its rooftop deck, and has a full-time doorman.\nResidences range from studios to three-bedrooms, and many have floor-to-ceiling windows, in-unit laundry and private outdoor space.",
    amenities: ["Doorman and concierge", "Valet and garage", "Fitness center", "Sports court", "Party rooms", "Screening room", "Children's playroom", "Bike room", "Rooftop terrace and garden", "In-unit washer/dryer", "Pet services"],
    transit: "G, E/M/7, N/Q and R within about 0.3 mi",
    maxBeds: 3,
    units: [],
    verified: false,
    note: "官网 linclic.com 打开报 SSL 错误，资料来自 CityRealty。没有房源和租金；邮编未确认。"
  },
  {
    slug: "link-apartments-qpn",
    name: "Link Apartments® QPN",
    area: "Long Island City",
    address: "41-46 27th Street",
    zip: "11101",
    description:
      "Link Apartments QPN is a 26-story rental tower directly above the Queensboro Plaza subway station, completed in 2025. Homes run from studios to two-bedrooms with oversized windows, plank flooring and quartz counters.\nThe building has a 24-hour concierge, an outdoor pool and sun deck, a rooftop terrace with grills, a fitness center and a dog run, and is close to MoMA PS1 and the Museum of the Moving Image.",
    amenities: ["24-hour concierge", "Fitness center and yoga room", "Outdoor pool and sun deck", "Rooftop terrace with grills", "Courtyard", "Game room", "Lounge", "Business center", "Bike room", "Dog run and pet grooming", "In-unit washer/dryer"],
    pets: "Pets allowed (no details found)",
    transit: "N/Q/7 at Queensboro Plaza (building sits above the station)",
    maxBeds: 2,
    units: [],
    verified: false,
    note: "官网读不到（域名未能解析），资料来自 CityRealty。没有房源和租金。"
  },
  {
    slug: "the-bold",
    name: "The Bold",
    area: "Long Island City",
    address: "27-01 Jackson Avenue",
    zip: "11101",
    description:
      "The Bold is a 27-story rental tower at the Court Square edge of Long Island City, and forms a pair with its sister tower The Italic. It offers studios through three-bedrooms with oversized windows.\nResidents get a doorman, fitness center, lounge with coworking space and a golf simulator, a short walk from MoMA PS1 and several subway lines.",
    amenities: ["Doorman and concierge", "Fitness center", "Golf simulator", "Lounge with coworking space", "Business center", "In-unit washer/dryer", "Bike room", "On-site parking"],
    pets: "Pets allowed (no details found)",
    transit: "G, N/Q/7 and M/R/E within about 0.2 mi",
    maxBeds: 3,
    units: [],
    verified: false,
    note: "没有官网。QNS 2025 年 5 月报道已满租、招租转到 The Italic，目前大概率没有空房，不建议作为可租楼盘展示，请先确认。"
  },
  {
    slug: "2-21-malt-drive",
    name: "2-21 Malt Dr",
    area: "Long Island City",
    address: "2-21 Malt Drive",
    site: "https://tfc.com/availabilities?building=2-20-malt-dr&building=2-21-malt-dr",
    description:
      "2-21 Malt Drive is a 38-story rental tower, one of two towers in the Malt Drive development in Hunters Point South on the Long Island City waterfront. Leasing began in 2024.\nMarket-rate homes range from studios to two-bedrooms, and part of the building is set aside for affordable units through the NYC Housing Connect lottery.",
    amenities: ["Shares the Club220 amenities with 2-20 Malt Drive"],
    maxBeds: 2,
    units: [],
    verified: false,
    note: "管理方（TF Cornerstone）官网是脚本页，没读到房源；描述来自搜索摘要。设施、宠物、交通没找到，可参考 2-20 Malt Drive（同一小区）。"
  },
  {
    slug: "icross-lic",
    name: "ICROSS LIC",
    area: "Long Island City",
    address: "28-16 42nd Road",
    zip: "11101",
    description:
      "iCross LIC is a 14-story rental building in the heart of Long Island City with studios to two-bedrooms. Homes have oversized windows, hardwood floors, high-end kitchen appliances and in-unit laundry, and some have private balconies.\nShared spaces include a fitness center, a residents' lounge and a rooftop terrace, with an attended lobby and several subway lines close by.",
    amenities: ["Attended lobby", "Fitness center", "Residents' lounge", "Rooftop terrace", "Bike storage", "In-unit washer/dryer", "Central AC", "Private balconies (select units)"],
    pets: "One pet up to 15 lb (per CityRealty)",
    transit: "M/R/E, N/Q/7 and G within about 0.3 mi",
    maxBeds: 2,
    units: [],
    verified: false,
    note: "没有官网（icrosslic.com 是住户门户）。资料来自 CityRealty，没有在租房源。USWOO Realty 本身是该楼的经纪方之一，建议直接向公司内部要房源表。"
  },
  {
    slug: "hayden",
    name: "Hayden",
    area: "Long Island City",
    address: "43-25 Hunter Street",
    zip: "11101",
    site: "https://rockrose.com/building/hayden/",
    description:
      "Hayden is a 51-story Rockrose tower in Court Square with more than 30,000 sq ft of shared amenity space, a short trip from Midtown.\nHomes have wood-plank floors, granite counters, stainless appliances and in-unit washer/dryers, and many have private balconies and Manhattan views.",
    amenities: ["Roof deck with grills", "Duplex fitness center", "Full basketball court", "Game room", "Solarium", "Yoga studio", "Resident lounges", "Children's playroom", "Pet washing station", "Bike storage", "Parking garage", "In-unit washer/dryer", "24-hour attended lobby"],
    transit: "One block from Court Square station",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      { unit: "3503W", beds: 0, baths: 1, sqft: 450, rent: 3614 },
      { unit: "3320W", beds: 2, baths: 2, sqft: 933, rent: 6162 },
      { unit: "718W", beds: 2, baths: 2, sqft: 850, rent: 6215 }
    ],
    verified: true,
    note: "面积来自每套房源页上的户型图；官网没有入住日期；官网在一处写 studio 到 3 居，在另一处只列 studio 到 2 居。"
  },
  {
    slug: "sola-woodside",
    name: "SOLA Woodside",
    area: "Woodside",
    address: "72-01 Queens Boulevard",
    zip: "11377",
    site: "https://solawoodside.com/",
    description:
      "SOLA Woodside is a Queens Boulevard rental building offering studios through three-bedroom apartments. Interiors have two-tone cabinetry, white quartz counters, stainless appliances and floor-to-ceiling windows, with private terraces in select homes.\nShared spaces include a roof deck, a media and gaming lounge, an art room, coworking, a playground and pet facilities. Many amenities carry separate building fees.",
    amenities: ["Attended lobby", "In-unit washer/dryer", "Rooftop terrace and sundeck", "Fitness center", "Zen garden", "Golf room", "Kids room", "Screening room", "Music room", "Coworking space", "Playground", "Dog run and pet spa", "Package room"],
    maxBeds: 3,
    units: [],
    verified: true,
    note: "官网房源表是脚本加载的，没抓到。许多设施另收费。官网是 Woodside，不在 LIC，上线时区域标签请确认（按 Queens 处理）。"
  },
  {
    slug: "tower-28",
    name: "Tower 28",
    area: "Long Island City",
    address: "42-12 28th Street",
    zip: "11101",
    description:
      "Tower 28 is a 58-story rental tower beside Queens Plaza with views in all directions, steps from the Queens Plaza and Queensboro Plaza subway stations and the Queensboro Bridge.\nThe building is managed by Heatherwood and has a full-time doorman and concierge, an indoor pool, a sauna and rooftop terraces.",
    amenities: ["Doorman and concierge", "Indoor pool", "Sauna", "Fitness center", "Children's playroom", "Business center", "Party room", "Rooftop terraces", "Screening room", "Bike room", "Garage", "In-unit washer/dryer"],
    transit: "N/Q/7, M/R/E, G and F within about 0.5 mi",
    units: [],
    verified: false,
    note: "没找到官网，资料来自 CityRealty。宠物政策各平台说法不一，没有房源。"
  },
  {
    slug: "vista-65",
    name: "Vista 65",
    area: "Rego Park",
    address: "97-12 65th Road",
    zip: "11374",
    site: "https://www.vista65.com",
    description:
      "Vista65 is a 22-story tower on the Rego Park and Forest Hills border, with a lobby featuring 30-foot ceilings, doormen and an espresso bar.\nResidences are studios, one- and two-bedrooms with soundproof windows, quartz counters, oak cabinets and soaking tubs, and select homes have private outdoor space.",
    amenities: ["Doorman", "Package room", "Coffee and espresso bar", "Residents' lounge", "Fitness center", "Yoga room", "Children's playroom", "Bike storage", "Terrace with BBQ grills and firepits", "Indoor garage parking"],
    transit: "Near E, F, M, R and the LIRR",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      { unit: "17D", beds: 1, baths: 1, sqft: 546, rent: 3650 },
      { unit: "17B", beds: 1, baths: 1, sqft: 633, rent: 3825 },
      { unit: "20G", beds: 2, baths: 1, sqft: 742, rent: 4350 },
      { unit: "23D", beds: 2, baths: 2, sqft: 1174, rent: 6250 }
    ],
    verified: true,
    note: "面积来自官网链接的户型 PDF（室内面积）。23D 对应的户型图标的是顶层户型 PH1D–PH3D（含 237 sq ft 露台），而它在 23 层，需核实。官网没有入住日期。"
  },
  {
    slug: "the-italic",
    name: "The Italic",
    area: "Long Island City",
    address: "26-38 Jackson Avenue",
    zip: "11101",
    site: "https://www.boldanditalic.com/italic",
    description:
      "The Italic is presented as Long Island City's newest rental residence, a tower on Jackson Avenue with a distinctive facade, wide views and hand-picked finishes.\nThe building offers wellness and entertainment spaces and everyday conveniences, and pets are welcome.",
    amenities: ["Wellness spaces", "Entertainment spaces", "Pet wash"],
    pets: "Pets welcome (see the building's fee guide)",
    units: [],
    verified: true,
    note: "官网房源页是脚本渲染，没读到数据。聚合站说 2026 年 5 月已满租，与房源网站矛盾，请先确认。"
  },
  {
    slug: "aura-lic",
    name: "AURA LIC",
    area: "Long Island City",
    address: "23-10 42nd Road",
    zip: "11101",
    site: "https://aura-lic.com",
    description:
      "AURA LIC is a boutique rental building in Long Island City with studio, one-bedroom and two-bedroom residences, presented as a quiet-luxury address focused on natural light and skyline views.\nIt has more than 15,000 sq ft of indoor and outdoor amenity space, including a fireplace lobby, a triple-height fitness center, a club lounge, a coworking-style Collective and a rooftop Sky Lounge and Sky Terrace.",
    amenities: ["Fireplace lobby", "Triple-height fitness center", "Yoga studio", "Outdoor fitness terrace", "Club lounge with billiards", "Coworking Collective", "Catering kitchen", "Club Terrace with grills", "Rooftop Sky Lounge", "Sky Terrace"],
    transit: "Seven subway lines within five blocks; about 15 minutes to Midtown",
    maxBeds: 2,
    units: [],
    verified: true,
    note: "官网房源区只写「Inquire for more details」，没有房源和租金，也没有宠物政策。"
  },
  {
    slug: "gotham-point",
    name: "Gotham Point",
    area: "Long Island City",
    address: "1-15 57th Avenue",
    site: "https://gothampoint.com",
    description:
      "Gotham Point is a waterfront rental community on the Hunter's Point South shoreline, with North and South towers offering studios through three-bedrooms, open floor plans and large windows.\nAbout 50,000 sq ft of amenities include a 34th-floor rooftop terrace, a fitness club, a co-working lounge, a community boathouse with kayak launch, an urban rooftop farm, a children's playroom and a dog spa.",
    amenities: ["24-hour attended lobby", "Concierge", "34th-floor rooftop terrace", "BBQ grills and private dining", "Fitness club", "Co-working lounge", "Community boathouse and kayak launch", "Urban rooftop farm", "Children's playroom", "Dog spa", "Package room with cold storage", "Bike storage"],
    maxBeds: 3,
    rentKind: "net",
    units: [
      { unit: "2109 (South)", beds: 0, baths: 1, rent: 3690 },
      { unit: "5725 (North)", beds: 1, baths: 1, rent: 4240 },
      { unit: "2907 (South)", beds: 2, baths: 1, rent: 5890 },
      { unit: "5123 (North)", beds: 3, baths: 2, rent: 7906 }
    ],
    verified: true,
    note: "官网标的是净租金（官网正在推最高免一个月）。没有面积、宠物政策、交通。多项设施收费。"
  },
  {
    slug: "30-halletts-point",
    name: "30 Halletts Point",
    area: "Astoria",
    address: "30 Halletts Point",
    zip: "11102",
    site: "https://www.hallettspoint.com",
    description:
      "30 Halletts Point is one of the Durst Organization's rental buildings on the Astoria waterfront, part of a campus with 10 and 20 Halletts Point.\nHomes have floor-to-ceiling windows, wide-plank hardwood floors, in-unit washer/dryers, keyless entry and individually controlled heating and cooling. Campus amenities cover fitness, rooftop lounges and poolside cabanas, coworking, a playroom and an on-site grocery.",
    amenities: ["Boxing studio", "Cardio and strength rooms", "Yoga and virtual fitness", "Rooftop lounges", "Poolside cabanas", "Media lounge", "Children's playroom", "Multisport room", "Coworking lounge", "24-hour attended lobby", "Attended parking garages", "On-site supermarket", "Bike storage"],
    pets: "Pet friendly (no details on the site)",
    maxBeds: 2,
    rentKind: "net",
    units: [
      { unit: "1206", beds: 1, baths: 1, rent: 3228, available: "Immediate" },
      { unit: "2308", beds: 1, baths: 1, rent: 3341, available: "Immediate" },
      { unit: "PH06", beds: 1, baths: 1, rent: 3389, available: "Immediate" },
      { unit: "1710", beds: 2, baths: 1, rent: 4034, available: "Immediate" },
      { unit: "621", beds: 2, baths: 1, rent: 4069, available: "Immediate" },
      { unit: "2501", beds: 2, baths: 2, rent: 4716, available: "Immediate" },
      { unit: "1703", beds: 2, baths: 2, rent: 4954, available: "Immediate" },
      { unit: "2802", beds: 2, baths: 2, rent: 5369, available: "Immediate" },
      { unit: "2112", beds: 2, baths: 1, rent: 5537, available: "Immediate" }
    ],
    verified: true,
    note: "官网租金带星号，可能是净有效租金（扣了优惠）。官网没给这栋楼的门牌号，没有面积。"
  },
  {
    slug: "2-20-malt-drive",
    name: "Malt Drive 2-20",
    area: "Long Island City",
    address: "2-20 Malt Drive",
    zip: "11101",
    site: "https://tfc.com/residential/2-20-malt-dr/new-york-no-fee-luxury-apartments-for-rent",
    description:
      "2-20 Malt Drive is a 34-story rental tower on the East River waterfront in Hunter's Point South, with studios, one-bedrooms and two-bedrooms. Large windows face Manhattan, Brooklyn and Queens, and homes have high ceilings, open kitchens, walk-in closets and in-unit washer/dryers.\nThe Club220 amenity program covers an outdoor pool, a co-working space, a lounge, a fitness center and yoga room and a rooftop terrace with grills. Malt Drive Park wraps the building with a waterfront lawn, dog run and playground.",
    amenities: ["Outdoor swimming pool", "Co-working space", "Clubroom and resident lounge", "Fitness center and yoga room", "Rooftop terrace with grills", "Peloton bikes", "Children's playroom", "Billiards", "Dog grooming and pet washroom", "Garage parking", "Bike storage", "Package room", "Doorman"],
    pets: "Pet friendly (no breed, size or fee details)",
    transit: "7 train at Vernon Blvd/Jackson Av, G train, NYC Ferry, LIRR; free resident shuttle to the 7",
    maxBeds: 2,
    rentKind: "net",
    units: [
      { unit: "239", beds: 0, baths: 1, rent: 3658, available: "2026-10-22" },
      { unit: "2402", beds: 0, baths: 1, rent: 3793, available: "2026-10-01" },
      { unit: "318", beds: 0, baths: 1, rent: 3802, available: "2026-11-01" },
      { unit: "2207", beds: 0, baths: 1, rent: 3986, available: "2026-11-01" },
      { unit: "3107", beds: 0, baths: 1, rent: 4021, available: "2026-10-22" },
      { unit: "241", beds: 1, baths: 1, rent: 4747, available: "2026-11-01" },
      { unit: "2308", beds: 1, baths: 1, rent: 5289, available: "2026-11-01" },
      { unit: "608", beds: 2, baths: 1, rent: 5447, available: "2026-10-22" },
      { unit: "1804", beds: 2, baths: 2, rent: 6449, available: "2026-11-01" }
    ],
    verified: true,
    note: "数据来自官网加载的 JSON，可能是快照，入住日期都早于今天，需要重新核对。租金是净租金（含最多 3 个月免租 + 1 个月 OP 的优惠），毛租金更高：239 $4,180；241 $5,425；318 $4,345；608 $6,225；1804 $7,370；2207 $4,555；2308 $6,045；2402 $4,335；3107 $4,595。官网写 575 户，楼层数一处写 33、一处写 34。"
  },
  {
    slug: "terra",
    name: "Terra",
    area: "Long Island City",
    address: "45-19 Davis Street",
    zip: "11101",
    site: "https://www.rentcafe.com/apartments/ny/long-island-city/terra7/default.aspx",
    description:
      "Terra is a 17-story rental building near Court Square with 122 homes, from studios to two-bedrooms. Interiors were designed by Lemay_id, and most homes have outdoor terraces facing Court Square.\nHomes have a Bosch appliance package, floor-to-ceiling wardrobes, acoustic windows and keyless entry. The building has a concierge, racquetball, basketball and pickleball courts, a Technogym fitness center and a rooftop lounge and roof deck with grills.",
    amenities: ["Full-time concierge", "Racquetball, basketball and pickleball courts", "Game lounge", "Technogym fitness center", "Rooftop lounge", "Roof deck with grills", "Keyless entry", "Bosch appliances", "Acoustic windows", "Most homes have terraces"],
    transit: "Near six subway lines",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      { unit: "4I", beds: 0, baths: 1, sqft: 403, rent: 3088, available: "Now" },
      { unit: "14I", beds: 0, baths: 1, sqft: 403, rent: 3775, available: "Dec 30" },
      { unit: "7G", beds: 1, baths: 1, rent: 3298, available: "Feb 1, 2027" },
      { unit: "11F", beds: 1, baths: 1, rent: 4395, available: "Dec 23" },
      { unit: "11A", beds: 2, baths: 1, sqft: 783, rent: 3939, available: "Now" },
      { unit: "11B", beds: 2, baths: 2, rent: 3939, available: "Jan 1, 2027" },
      { unit: "5C", beds: 2, baths: 2, rent: 6595, available: "Now" }
    ],
    verified: true,
    note: "没有可用的官网，数据来自管理方的 RentCafe 页面。5C（$6,595）和 11B（$3,939）同一户型价格差很大，按页面原样记录，需核实。有的户型只有面积范围：1 居 513–676、2 居 2 卫 825–892 sq ft。没有宠物政策。"
  },
  {
    slug: "core-rego",
    name: "CORE REGO",
    area: "Rego Park",
    address: "98-10 63rd Road",
    zip: "11374",
    site: "https://corerego.com",
    description:
      "CORE is a residential tower in Rego Park with studios to two-bedrooms, with two dedicated community floors: CORE 2, a garden terrace, and CORE 22, a lounge with a four-station outdoor BBQ area. It also has a rooftop library and a rooftop lounge, and a front-desk concierge staffs the lobby for 16 hours a day.\nLeasing is managed by MNS Real Estate; the site is currently running a Look & Lease promotion.",
    amenities: ["Garden terrace", "Resident lounge", "Rooftop library", "Rooftop lounge", "Outdoor BBQ", "Gym", "Yoga studio", "Coworking space", "Children's playroom", "On-site laundry", "16-hour concierge", "Parking", "Bike storage"],
    pets: "$42 per pet per month",
    maxBeds: 2,
    rentKind: "net",
    units: [
      { unit: "1009", beds: 0, baths: 1, rent: 2781 },
      { unit: "1205", beds: 0, baths: 1, rent: 3255 },
      { unit: "1902", beds: 0, baths: 1, rent: 3305 },
      { unit: "2102", beds: 0, baths: 1, rent: 3315 },
      { unit: "1509", beds: 0, baths: 1, rent: 3325 },
      { unit: "811", beds: 1, baths: 1, rent: 3282 },
      { unit: "1103", beds: 1, baths: 1, rent: 3364 },
      { unit: "1903", beds: 1, baths: 1, rent: 3374 },
      { unit: "1514", beds: 1, baths: 1, rent: 3407 },
      { unit: "2110", beds: 1, baths: 1, rent: 3485 },
      { unit: "404", beds: 2, baths: 2, rent: 4305 },
      { unit: "2001", beds: 2, baths: 1, rent: 4309 },
      { unit: "1413", beds: 2, baths: 2, rent: 4320 },
      { unit: "1613", beds: 2, baths: 2, rent: 4325 }
    ],
    verified: true,
    note: "租金是官网的净租金（已含促销）。官网把 0 居室列在「Furnished Studios」下，studio 可能带家具。另收 $70/月 社区设施费、$20 申请费、押金 1 个月。没有面积、年份、户数。"
  },
  {
    slug: "lumen",
    name: "Lumen",
    area: "Long Island City",
    address: "23-15 44th Road",
    zip: "11101",
    site: "https://www.lumenlic.com",
    description:
      "Lumen is a high-rise rental tower in Hunter's Point with studios through three-bedrooms and a collection of penthouses. Homes have oversized windows, modern kitchens, walk-in closets and full-size washer/dryers, with Manhattan skyline views.\nShared spaces include resident lounges on the 4th, 39th and 66th floors, terraces with grills and a screening lounge, a resort-style pool with hot tub, a sauna, a 24/7 fitness center and a pet spa. A 24-hour doorman and concierge staff the building.",
    amenities: ["Resident lounges (4th, 39th, 66th floors)", "66th-floor terrace with grills", "39th-floor terrace with screening lounge", "24/7 fitness center", "Pool and spa with hot tub", "Sauna", "Pet spa", "Coworking", "Children's playroom", "Private dining room", "Game room", "24-hour doorman and concierge", "Valet parking"],
    pets: "Up to 2 cats or dogs per unit, $50/month pet rent each; weight and breed limits apply",
    transit: "Subway about one block away; E to Midtown about 10 min; 7 to Grand Central about 5 min",
    maxBeds: 3,
    rentKind: "gross-fees",
    units: [
      { unit: "62B", beds: 0, baths: 1, sqft: 485, rent: 4200 },
      { unit: "35L", beds: 0, baths: 1, sqft: 450, rent: 4365 },
      { unit: "04J", beds: 1, baths: 1, sqft: 784, rent: 6045 },
      { unit: "31A", beds: 2, baths: 2, sqft: 900, rent: 6097 },
      { unit: "23A", beds: 2, baths: 2, sqft: 900, rent: 6345 },
      { unit: "49A", beds: 2, baths: 2, sqft: 915, rent: 6363 },
      { unit: "56N", beds: 2, baths: 1, sqft: 909, rent: 6605 },
      { unit: "05E", beds: 2, baths: 2, sqft: 960, rent: 6800 },
      { unit: "PH3A", beds: 2, baths: 2, sqft: 979, rent: 8520 },
      { unit: "PH2E", beds: 2, baths: 2, sqft: 1238, rent: 10070 },
      { unit: "PH2D", beds: 2, baths: 2, sqft: 1179, rent: 15850 },
      { unit: "17Q", beds: 3, baths: 2, sqft: 1291, rent: 9500 },
      { unit: "PH3B", beds: 3, baths: 2, sqft: 1477, rent: 13585 }
    ],
    verified: true,
    note: "官网标价是含强制月费的「Total Monthly Leasing Price」，不是底租，和其他楼盘的租金不能直接比较；官网在推最多 2 个月免租。地址与 Skyline Tower 的备用地址（23-15 44th Drive）只差 Road/Drive，需核对。没有入住日期。"
  },
  {
    slug: "20-halletts-point",
    name: "20 Halletts Point",
    area: "Astoria",
    address: "20 Halletts Point (26-02 1st Street)",
    zip: "11102",
    site: "https://hallettspoint.com",
    description:
      "Halletts Point is a three-tower waterfront community in Astoria (10, 20 and 30 Halletts Point) developed by Durst, with a sustainability focus and Scandinavian-inspired design. Homes range from studios to three-bedrooms and include in-unit laundry, individually controlled heating and cooling, wide-plank hardwood floors and floor-to-ceiling windows.\nResidents can join an amenity membership covering fitness centers, an outdoor pool with cabanas, terraces with grills, lounges, coworking and rooftop spaces. Hot water and gas are included in rent. Leases run 9 to 14 months.",
    amenities: ["Fitness centers", "Outdoor pool and sundeck with cabanas", "Landscaped terraces", "BBQ grilling areas", "Resident lounges", "Coworking spaces", "Rooftop lounges", "Party room", "Playroom", "Music studio", "Screening room", "Valet garage with EV charging", "Resident shuttle"],
    pets: "Up to 2 per home (1 if over 65 lb). Fee $500 per dog, $250 per cat. Restricted breeds apply.",
    transit: "N and W subway; B62, Q103, Q19, Q18 buses; Astoria ferry; free resident shuttle",
    maxBeds: 2,
    rentKind: "net",
    units: [
      { unit: "2109", beds: 1, baths: 1, rent: 3228, available: "Immediate" },
      { unit: "1503", beds: 1, baths: 1, rent: 3228, available: "Immediate" },
      { unit: "503", beds: 1, baths: 1, rent: 3228, available: "Immediate" },
      { unit: "701", beds: 1.5, baths: 1, rent: 3570, available: "Immediate" },
      { unit: "105", beds: 1, baths: 1, rent: 3979, available: "Immediate" },
      { unit: "2405", beds: 1, baths: 1, rent: 4056, available: "Immediate" },
      { unit: "2412", beds: 1, baths: 1, rent: 4228, available: "Immediate" },
      { unit: "111", beds: 1.5, baths: 1, rent: 4610, available: "Immediate" },
      { unit: "2202", beds: 2, baths: 1, rent: 5736, available: "Immediate" }
    ],
    verified: true,
    note: "官网大多数租金带星号，可能是净有效租金，只有 2405 和 105 不带星号。另外使用设施需另交会员费；押金 $1,000，无申请费，收入要求为月租 32 倍。没有面积。"
  },
  {
    slug: "astoria-west",
    name: "Astoria West",
    area: "Astoria",
    address: "30-77 Vernon Boulevard",
    zip: "11102",
    site: "https://astoriawestnyc.com",
    description:
      "Astoria West is a large waterfront residential community on Vernon Boulevard, marketed as a resort-style sanctuary within the city, with more than 40,000 sq ft of amenity space, Manhattan skyline views and an attended lobby around the clock.\nAmenities include a riverside rooftop pool club, a waterfront roof deck with BBQs, a courtyard garden, coworking spaces, a fitness center, a golf simulator lounge, a children's playroom and a riverfront cafe and bar. Services include valet parking, a pet spa and a private resident shuttle.",
    amenities: ["Rooftop pool club", "Waterfront roof deck with BBQs", "Courtyard garden", "Coworking spaces", "Fitness center", "Golf simulator lounge", "Game and party room", "Media and billiard room", "Karaoke room", "Children's playroom", "Riverfront cafe and bar", "24-hour attended lobby", "Valet parking", "Pet spa", "Resident shuttle"],
    transit: "Private resident shuttle; ferry to Manhattan",
    maxBeds: 2,
    rentKind: "net",
    units: [
      { unit: "331E", beds: 1, baths: 1, rent: 3409, available: "Immediate" },
      { unit: "536W", beds: 1, baths: 1, rent: 3445, available: "Immediate" },
      { unit: "516S", beds: 1, baths: 1, rent: 3500, available: "Immediate" },
      { unit: "G215E", beds: 1, baths: 1, rent: 3627, available: "Immediate" },
      { unit: "PH801S", beds: 1, baths: 1, rent: 3636, available: "Immediate" },
      { unit: "PH827W", beds: 1, baths: 1, rent: 3750, available: "Immediate" },
      { unit: "418W", beds: 1, baths: 1, rent: 3977, available: "Immediate" },
      { unit: "416S", beds: 2, baths: 2, rent: 5068, available: "2026-12-27" },
      { unit: "530E", beds: 2, baths: 2, rent: 6339, available: "2026-12-16" }
    ],
    verified: true,
    note: "租金是官网标的净租金。官网图片中有不少 AI 渲染图，用图前要挑真实照片。没有面积、宠物政策、年份。"
  },
  {
    slug: "skyline-tower",
    name: "Skyline Tower",
    area: "Long Island City",
    address: "3 Court Square (also 23-15 44th Drive)",
    description:
      "Skyline Tower is a condominium tower at Court Square, billed as the tallest building in Queens at about 778 feet, with studios to four-bedroom homes and Manhattan views. Because it is a condo, rentals are owner sublets rather than a single landlord's inventory.\nListings describe an attended lobby with doorman and concierge, a resident lounge, a fitness center, a 75-foot indoor pool with sauna and whirlpool, a children's playroom and a pet spa, plus a direct entrance to the Court Square-23rd St station.",
    amenities: ["Doorman and concierge", "Valet and garage", "Resident lounge with billiards", "Fitness center", "Yoga/Pilates room", "75-foot indoor pool", "Sauna and whirlpool", "Children's playroom", "Pet spa", "Bike room", "Resident storage"],
    pets: "Pets allowed (per CityRealty)",
    transit: "Direct entrance to Court Square-23rd St (E, G, M, 7)",
    maxBeds: 4,
    units: [],
    verified: false,
    note: "没有官网，也没有在租房源（聚合站只有出售房源）。年份、户数各来源不一致，不要写进网站。"
  }
];

/** 长岛市 + 新泽西（njBuildings.ts）+ Brooklyn（bkBuildings.ts）+ 曼哈顿（mhBuildings.ts、dtBuildings.ts）全部楼盘 */
export const LIC_BUILDINGS: LicBuilding[] = [...LIC_LIST, ...NJ_BUILDINGS, ...BK_BUILDINGS, ...MH_BUILDINGS, ...DT_BUILDINGS];

/** 页面上显示的起租价：只取有房源的楼盘里最低的租金；没有房源的返回 0（不显示） */
export const licStartingRent = (building: LicBuilding) => (building.units.length ? Math.min(...building.units.map(unit => unit.rent)) : 0);

const AREA_ZH: Record<string, string> = { "Long Island City": "长岛市", Astoria: "阿斯托利亚", "Rego Park": "雷哥公园", Woodside: "伍德赛德" };

/** 房源页的区域分组：LIC 单独一组，其余（Astoria、Rego Park、Woodside）都归 Queens */
export const licAreaGroup = (building: LicBuilding) => building.areaGroup ?? (building.area === "Long Island City" ? "Long Island City" : "Queens");

/**
 * 设施筛选用：把楼盘设施文字对到后端设施字典的 key（GET /amenities），这样勾了设施筛选时代码里的楼盘也能匹配。
 * 按关键字匹配英文设施名；匹配不到的设施不影响显示，只是不参与筛选。
 */
const AMENITY_KEY_RULES: [string, RegExp][] = [
  ["fitness-center", /fitness|gym|athletic club|training stud/i],
  ["rooftop-terrace", /roof ?(top|deck|terrace|garden|lounge|park|area)|sky ?(deck|lounge)/i],
  ["coworking-spaces", /cowork|co-work|work ?space|business cent|solarium/i],
  ["outdoor-pool", /(outdoor|rooftop|saltwater).*pool|pool.*(outdoor|rooftop)/i],
  ["pet-friendly", /pet.?friendly|pets? (allowed|welcome)|dog run|pet spa|pet wash/i],
  ["doorman", /doorman|attended lobby|concierge/i],
  ["24-hour-concierge", /concierge/i],
  ["resident-lounge", /lounge/i],
  ["laundry", /laundry|washer/i],
  ["package-room", /package/i],
  ["mail-room", /mail ?room/i],
  ["game-room", /game room|billiard|arcade|recreation room|poker/i],
  ["dog-run", /dog run/i],
  ["pet-spa", /pet spa|pet wash/i],
  ["basketball-court", /basketball/i],
  ["golf-simulator", /golf/i],
  ["yoga-and-wellness", /yoga|wellness|spa\b/i],
  ["bike-room", /bike|bicycle/i],
  ["bbq-grills", /bbq|grill/i],
  ["elevator", /elevator/i],
  ["parking", /parking|garage/i],
  ["storage", /storage/i],
  ["garden", /garden|courtyard|green space/i],
  ["screening-room", /screening|theat(er|re) room|media room/i],
  ["meeting-room", /meeting|conference/i],
  ["kids-playroom", /kids|children|playroom/i],
  ["sauna-spa", /sauna|\bspa\b/i],
  ["shuttle", /shuttle/i],
  ["access-control", /controlled access|keycard|key fob|cctv/i]
];

export function licAmenityKeys(building: LicBuilding): string[] {
  const texts = [...building.amenities, building.pets ?? ""];
  return AMENITY_KEY_RULES.filter(([, rule]) => texts.some(text => rule.test(text))).map(([key]) => key);
}

/**
 * 转成后端楼盘（Building / BuildingCard）的样子，房源页和楼盘页不用改读取方式（合并见 useBuildings.ts、pages/listings/building/[slug].vue）。
 * 每套房源当成一个手工户型：room 是房号，价格就是官网看到的租金。没有照片的楼盘封面用城市封面图。
 * regionOnly：只在纽约页展示，不进「全部」房源页。迁进后端「新官网楼盘」后，这些转换连同本文件一起删掉。
 */
const bi = (en: string, zh = ""): { en: string; zh: string } => ({ en, zh });
const photo = (url: string, name: string): Media => ({ id: 0, url, width: 1280, height: 853, alt: bi(name, name) });

const planType = (beds: number) => (beds === 0 ? bi("Studio", "开间") : bi(`${beds} ${beds === 1 ? "Bedroom" : "Bedrooms"}`, `${beds} 居室`));

export function licToBuilding(building: LicBuilding): Building {
  const photos = LIC_IMAGES[building.slug] ?? [];
  const maxBeds = building.maxBeds ?? 0;
  const maxBaths = building.units.length ? Math.floor(Math.max(...building.units.map(unit => unit.baths))) : 0;
  const start = licStartingRent(building);
  const plans: BuildingPlan[] = [...building.units]
    .sort((a, b) => a.beds - b.beds || a.rent - b.rent)
    .map(unit => ({ type: planType(unit.beds), bedrooms: unit.beds, bathrooms: unit.baths, sqftMin: unit.sqft ?? null, sqftMax: unit.sqft ?? null, priceMin: unit.rent, priceMax: unit.rent, availableCount: null, availableFrom: unit.available ?? null, room: unit.unit, image: null }));
  return {
    id: 0,
    slug: building.slug,
    region: "new-york",
    name: bi(building.name),
    tag: bi(""),
    state: building.state ? bi(building.state, building.state === "New Jersey" ? "新泽西" : building.state === "New York" ? "纽约" : building.state) : bi(building.area, AREA_ZH[building.area] ?? building.area),
    address: `${building.address}, ${building.area}`,
    area: licAreaGroup(building),
    lat: null,
    lng: null,
    yearBuilt: null,
    description: bi(building.description),
    summary: maxBeds ? [bi(`Studio – ${maxBeds} ${maxBeds === 1 ? "bed" : "beds"}`, `开间 – ${maxBeds} 居室`)] : [],
    amenities: [{ title: bi("Building", "楼内设施"), items: building.amenities.map(item => bi(item)) }],
    amenityKeys: licAmenityKeys(building),
    video: "",
    cover: photos.length ? photo(photos[0]!, building.name) : null,
    coverPosition: "center",
    gallery: photos.slice(1).map(url => photo(url, building.name)),
    startingPrice: start || null,
    maxBeds: maxBeds || null,
    maxBaths: maxBaths || null,
    plans,
    unitDisplay: "plans",
    unitsTotal: plans.length,
    collections: [],
    developer: null,
    exclusive: false,
    hiCity: false,
    regionOnly: true,
    isSample: false,
    seo: { title: bi(`${building.name} | USWOO`), description: bi(building.description.split("\n")[0] ?? "") },
    updatedAt: null
  };
}

/** 房源页卡片用的精简资料 */
export function licToCard(building: LicBuilding): BuildingCard {
  const { id, slug, region, name, tag, state, address, area, summary, amenities, video, cover, coverPosition, startingPrice, maxBeds, maxBaths, exclusive, hiCity, regionOnly, isSample } = licToBuilding(building);
  return { id, slug, region, name, tag, state, address, area, summary, amenities, video, cover, coverPosition, startingPrice, maxBeds, maxBaths, exclusive, hiCity, regionOnly, isSample };
}
