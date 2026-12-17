/**
 * 临时内容：新泽西楼盘资料（房源页归在 Jersey City 一组），迁入 CMS 前先放在这里。格式和注意事项同 app/utils/licBuildings.ts：
 *  - `units` 是 2026-12-08 看到的在租房源快照，会过期，上线前必须重新核对；官网/页面没给面积的 sqft 留空（范围值如 "459-461" 也留空）。
 *  - `verified: false` = 官网没读到，数据来自聚合站或管理方的 RentCafe 页面等，可能与官网不一致。
 *  - 没有 `units` 的楼盘：官网房源表是脚本加载的或被拦截，不是没有空房；不显示起租价。
 *  - 图片没有放进来（版权与 AI 渲染图问题），封面用城市占位图。
 *  - 有几栋其实不在 Jersey City 本市：Harrison（The Wyldes、Cobalt Lofts、The Eddy、Harrison Urby、330 Angelo Cifelli）、Fort Lee（FIAT House、Twenty50）。
 * 描述是改写的英文，中文翻译还没有。
 */
import type { LicBuilding, LicUnit } from "./licBuildings";

/** 房源：房间号、卧室数、卫生间数、租金、面积、可入住日期 */
const u = (unit: string, beds: number, baths: number, rent: number, sqft?: number, available?: string): LicUnit => ({ unit, beds, baths, rent, ...(sqft ? { sqft } : {}), ...(available ? { available } : {}) });

const base = { state: "New Jersey", areaGroup: "Jersey City" } as const;

export const NJ_BUILDINGS: LicBuilding[] = [
  {
    ...base,
    slug: "the-greyson",
    name: "The Greyson",
    area: "Journal Square",
    address: "25 Cottage Street",
    zip: "07306",
    site: "https://www.thegreyson.com",
    description:
      "The Greyson is a 29-story rental tower two blocks from Journal Square, with studio through three-bedroom apartments. Its headline feature is a rooftop pool and terrace, billed as the highest pool in Jersey City.\nShared spaces include a speakeasy and poker room, bowling alley, screening room, VR and sports room, karaoke room, art studio, children's play room, demonstration kitchen and sky lounge, plus a co-working lounge. Residents get a retail-lined connection to the PATH station, a 24/7 concierge and a pet spa.",
    amenities: ["Rooftop pool and terrace", "Fitness center", "Bowling alley", "Speakeasy and poker room", "Screening room", "VR and sports room", "Karaoke room", "Art studio", "Children's play room", "Co-working lounge", "Demonstration kitchen", "Sky lounge", "Pet spa and pet run", "24/7 concierge"],
    pets: "Pet friendly, with a pet spa and pet run (fees not stated)",
    transit: "Direct connection to the PATH station",
    maxBeds: 3,
    rentKind: "net",
    units: [
      u("2422", 0, 1, 2864), u("2801", 0, 1, 2864), u("2513", 0, 1, 2909), u("PH04", 0, 1, 2914), u("PH17", 0, 1, 3045), u("PH24", 0, 1, 3045), u("2021", 0, 1, 3114),
      u("418", 1, 1, 3268), u("PH07", 1, 1, 3341), u("2626", 1, 1, 3409), u("PH05", 1, 1, 3432), u("1509 (1 bed + den)", 1, 1, 3527), u("2125", 1, 1, 3591), u("2219", 1, 1, 3814),
      u("502", 2, 2, 4573), u("2608", 2, 2, 5005), u("1715", 3, 2, 5009)
    ],
    verified: true,
    note: "官网标的是净租金（最多免 3 个月），免租条款前后矛盾（有的写 1 个月、有的写 3 个月）。没有面积和入住日期。"
  },
  {
    ...base,
    slug: "the-journal",
    name: "The Journal (South & North)",
    area: "Journal Square",
    address: "36 Journal Square Plaza",
    zip: "07306",
    site: "https://www.journaljc.com/",
    description:
      "The Journal is a two-tower, 64-story rental development sitting directly above the Journal Square PATH station, with studios through three-bedrooms. The first phase opened in mid-2025.\nThe official site stresses large indoor and outdoor amenity spaces, including two rooftop terraces, with ground-floor retail anchored by Target and an on-site parking garage. It advertises up to 2 months free on a 20-month lease.",
    amenities: ["Two rooftop terraces", "Indoor and outdoor pools (press)", "Fitness center and yoga studio (press)", "Screening room and game room (press)", "Co-working space (press)", "Concierge and package lockers (press)", "Parking garage (press)"],
    pets: "Per RentCafe: up to 2 pets, $500 one-time fee and $50/month pet rent per pet, breed restrictions",
    transit: "Directly above Journal Square PATH station",
    maxBeds: 3,
    rentKind: "net",
    units: [
      // South tower（房间号以 S 结尾）
      u("4603S", 0, 1, 3069), u("5003S", 0, 1, 3087), u("5803S", 0, 1, 3123), u("6303S", 0, 1, 3236), u("5404S", 0, 1, 3065, 430), u("6104S", 0, 1, 3096, 430), u("6304S", 0, 1, 3195), u("3708S", 0, 1, 3002), u("4808S", 0, 1, 3038), u("5908S", 0, 1, 3087), u("5715S", 0, 1, 3065), u("6215S", 0, 1, 3146),
      u("1701S", 1, 1, 3735), u("5802S", 1, 1, 3776), u("1302S", 1, 1, 3596), u("6102S", 1, 1, 3825), u("1405S", 1, 1, 4010, 727), u("2105S", 1, 1, 4118, 727), u("1406S", 1, 1, 3704), u("3809S", 1, 1, 3488), u("5809S", 1, 1, 3578), u("5309S", 1, 1, 3555), u("2510S", 1, 1, 3317), u("3610S", 1, 1, 3366), u("5810S", 1, 1, 3465), u("5310S", 1, 1, 3443), u("4111S", 1, 1, 3488), u("4711S", 1, 1, 3542), u("6111S", 1, 1, 3632), u("5712S", 1, 1, 3812), u("6113S", 1, 1, 3411, 617),
      u("4407S", 2, 2, 6206), u("1607S", 2, 2, 5756), u("4614S", 2, 2, 5427, 989), u("5914S", 2, 2, 5544, 989), u("5214S", 2, 2, 5513),
      // North tower（以 N 结尾）
      u("6303N", 0, 1, 3267), u("3203N", 0, 1, 3083), u("3903N", 0, 1, 3128), u("3703N", 0, 1, 3105), u("6304N", 0, 1, 3227, 430), u("6204N", 0, 1, 3083, 430), u("4104N", 0, 1, 3042), u("3504N", 0, 1, 2966), u("6108N", 0, 1, 3146), u("1308N", 0, 1, 2966), u("3908N", 0, 1, 3015), u("6315N", 0, 1, 3290), u("1715N", 0, 1, 2948), u("6115N", 0, 1, 3105), u("2815N", 0, 1, 3020),
      u("1402N", 1, 1, 3578, 730), u("4505N", 1, 1, 3893, 727), u("4905N", 1, 1, 3956, 727), u("1905N", 1, 1, 3776), u("5506N", 1, 1, 3546), u("6306N", 1, 1, 3753), u("3009N", 1, 1, 3443, 711), u("6209N", 1, 1, 3569), u("5409N", 1, 1, 3533), u("6309N", 1, 1, 3663), u("6310N", 1, 1, 3573), u("5110N", 1, 1, 3434), u("4910N", 1, 1, 3389), u("1610N", 1, 1, 3272), u("4011N", 1, 1, 3524), u("6113N", 1, 1, 3524), u("5513N", 1, 1, 3501), u("2913N", 1, 1, 3375),
      u("5107N", 2, 2, 5576), u("2607N", 2, 2, 5198), u("1314N", 2, 2, 5256), u("4914N", 2, 2, 5333), u("3514N", 2, 2, 5216), u("5814N", 2, 2, 5396),
      // 官网没写塔楼后缀的房源
      u("1004", 0, 1, 2961, 461), u("0908", 0, 1, 2912), u("0210", 0, 1, 2804, 516, "2026-12-29"), u("1005", 1, 1, 3695), u("0205", 1, 1, 3479), u("0713", 1, 1, 3456, 693, "2027-01-03"), u("1017", 1, 1, 3875, 831), u("0501", 2, 2, 5306), u("0803", 3, 2, 6120, 1153), u("0906", 3, 2, 6750)
    ],
    verified: true,
    note: "Journal South 和 Journal North 是同一栋楼的两个塔楼，这里合成一个条目（不是 615 Pavonia Ave 的 Journal Squared）。租金是官网净租金（最多免 2 个月，官网另一处写「base rent」，措辞矛盾）。面积是用房间号去 RentCafe 对出来的，只放了单一数值，范围值（如 459–461）留空，需核实。"
  },
  {
    ...base,
    slug: "fiat-house",
    name: "FIAT House",
    area: "Fort Lee",
    address: "2100 North Central Road",
    zip: "07024",
    site: "https://www.greystar.com/fiat-house-fort-lee-nj/p_23377",
    description:
      "FIAT House is a two-building apartment community in Fort Lee near the George Washington Bridge, created from a former office property, managed by Greystar. Studios through two-bedrooms are offered, and most studios and select one-bedrooms come furnished with built-in Murphy beds.\nThe Italian-themed amenities include a rooftop with grills, cabanas and a fire pit overlooking the bridge and Manhattan skyline, a game room with golf simulator, a cinema room, a library, a fitness center and a 24-hour concierge.",
    amenities: ["Rooftop with grills, cabanas and fire pit", "Skyline views", "Resident lounge", "Game room with golf simulator", "Fitness center", "Cinema room", "Library", "24-hour concierge", "Furnished units with Murphy beds", "In-home washer/dryer", "Resident ride-share program"],
    pets: "Max 2 per apartment, $75/month pet rent, restricted breeds",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      u("0706A", 0, 1, 2666, 410, "2027-02-12"), u("1207A", 0, 1, 2716, 410, "2027-03-14"), u("0503B", 0, 1, 2721, 413, "2027-01-14"), u("PH07B", 0, 1, 2761, 434, "2027-01-21"), u("0612B", 0, 1, 2751, 434, "2027-02-04"), u("1000B", 0, 1, 2771, 413, "2026-12-13"), u("0912B", 0, 1, 2781, 434, "2027-03-25"), u("1012B", 0, 1, 2791, 434, "2027-02-16"), u("1114A", 0, 1, 2831, 492, "2027-01-04"), u("0708A", 0, 1, 2851, 617, "2027-01-08"), u("PH22A", 0, 1, 2866, 492, "2026-12-20"), u("0824A", 0, 1, 3576, 697, "2027-01-26"), u("PH24A", 0, 1, 3641, 697, "2027-01-07"),
      u("0902A", 1, 1, 3526, 684, "Now"), u("1003A", 1, 1, 3736, 682, "2027-01-03"), u("LOFT3", 1, 1, 3756, 982, "Now"), u("LOFT6", 1, 1, 3756, 982, "Now"), u("PH03A", 1, 1, 3781, 684, "2027-02-09"), u("1001A", 1, 1, 4071, 684, "2027-02-18"),
      u("0700A", 2, 2, 4616, 1096, "2026-12-24"), u("0900A", 2, 2, 4711, 1096, "2027-02-07")
    ],
    verified: true,
    note: "在 Fort Lee（Bergen County），不在 Jersey City 本市，也不是 Harrison，需确认是否是要放的这栋。Greystar 官网页面没有房源，房源来自 RentCafe（Total Monthly Price，可能含月费），所以口径未确认。另收年度 lifestyle fee $600。户型图是示意渲染图。"
  },
  {
    ...base,
    slug: "one-grove",
    name: "One Grove",
    area: "Downtown Jersey City",
    address: "215 Grove Street",
    zip: "07302",
    site: "https://www.greystar.com/properties/jersey-city-nj/one-grove",
    description:
      "One Grove is a 12 to 13-story LEED-certified rental building at 215 Grove Street in downtown Jersey City, managed by Greystar, offering studios through three-bedrooms. The building has a double-height lobby, smart-home features and private balconies.\nShared spaces include a rooftop terrace, coworking lounge, a demonstration kitchen with private dining room, fitness center, private meeting pods and bike storage. Many homes have in-unit washer/dryers.",
    amenities: ["Rooftop terrace", "Coworking lounge", "Demonstration kitchen with private dining room", "Fitness center", "Private meeting pods", "Bike storage", "On-site retail", "Package receiving", "Private balconies (select units)", "In-unit washer/dryer", "Smart home features"],
    pets: "Max 2 pets, 75 lb limit each, $500 one-time fee, $50/month pet rent, restricted breeds (per RentCafe)",
    transit: "Walk Score 98, Transit Score 83",
    maxBeds: 3,
    rentKind: "listed",
    units: [
      u("0304", 0, 1, 3001, 485, "2027-01-04"), u("0206", 0, 1, 3286, 485, "2027-01-07"), u("0203", 0, 1, 3316, 485, "2027-01-17"), u("0603", 0, 1, 3361, 485, "2027-01-21"), u("0301", 0, 1, 3402, 626, "2026-12-20"), u("1201", 0, 1, 3722, 626, "Now"),
      u("0208", 1, 1, 3631, 660, "Now"), u("0611", 1, 1, 3900, 657, "Now"), u("0712", 1, 1, 3990, 657, "2027-01-07"),
      u("0707", 2, 2, 5650, 1007, "2026-12-26")
    ],
    verified: false,
    note: "Greystar 官网页面没有房源，房源来自 RentCafe（只显示了 17 套中的 10 套，Total Monthly Price 可能含月费）。另收 $600 lifestyle fee。"
  },
  {
    ...base,
    slug: "everton",
    name: "Everton Apartments",
    area: "Downtown Jersey City",
    address: "99 Provost Street",
    zip: "07302",
    site: "https://lyvwellapartments.com/our-communities/everton-apartments/",
    description:
      "Everton is billed as Jersey City's newest luxury rental collection, a tall waterfront tower in Hudson Exchange with studio through three-bedroom homes. Apartments have floor-to-ceiling windows facing the Hudson River and Manhattan, quartz kitchens and in-unit laundry.\nThe ground floor holds a ShopRite, a swim school and a coffee shop. Amenities include a resort-style pool with cabanas, a golf simulator, coworking and game lounges and a pet spa. Grove Street PATH, light rail and the ferry are a short walk away.",
    amenities: ["24/7 concierge lobby", "Fitness center", "Yoga studio", "Golf simulator", "Resort-style pool with cabanas", "Resident lounge", "Coworking lounge", "Maker's space", "Game and media lounge", "Children's playroom", "Pet spa and dog run", "Grilling stations", "Package room with lockers", "Garage and EV charging", "On-site ShopRite"],
    pets: "Up to 2 cats or dogs per apartment; breed restrictions and fees may apply",
    transit: "Grove Street PATH, Harsimus Cove light rail, Paulus Hook ferry",
    maxBeds: 3,
    units: [],
    verified: true,
    note: "官网房源和户型是脚本加载的，没读到。官网在推「最多免 2 个月」。"
  },
  {
    ...base,
    slug: "330-angelo-cifelli",
    name: "330 Angelo Cifelli",
    area: "Harrison",
    address: "330 Angelo Cifelli Drive",
    zip: "07029",
    site: "https://www.rentcafe.com/apartments/nj/harrison/330-angelo-cifelli/default.aspx",
    description:
      "330 Angelo Cifelli is a mid-rise apartment building in Harrison, listed as Harrison Building 3, with studios, one-bedrooms and two-bedrooms from about 404 to 977 sq ft.\nResidents have a pool, fitness center, resident lounge, BBQ and picnic area, bocce court and bike racks, plus concierge service and a business center. The PATH station is a short walk away.",
    amenities: ["Pool", "Fitness center", "Resident lounge", "BBQ and picnic area", "Bocce court", "Bike racks", "Business center", "Concierge service"],
    pets: "Cats and dogs, 1 pet limit, $500 one-time fee and $50/month pet rent, breed restrictions",
    transit: "PATH station a short walk away",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      u("141", 0, 1, 2055, undefined, "2026-12-18"), u("157", 0, 1, 2055, undefined, "2026-12-10"), u("359", 0, 1, 2155, undefined, "2027-01-11"), u("423", 0, 1, 2220, undefined, "2027-01-29"), u("154", 0, 1, 2220, undefined, "2027-01-15"), u("302", 0, 1, 2440, undefined, "2027-01-15"),
      u("117", 1, 1, 2410, undefined, "Now"), u("353", 1, 1, 2440, undefined, "2026-12-22"), u("153", 1, 1, 2440, undefined, "2026-12-31"), u("305", 1, 1, 2505, undefined, "2026-12-11"), u("386", 1, 1, 2535, undefined, "2027-01-28"), u("337", 1, 1, 2560, undefined, "Now"), u("236", 1, 1, 2595, undefined, "Now"), u("184", 1, 1, 2625, undefined, "2027-02-12"), u("373", 1, 1, 2660, undefined, "Now"), u("156", 1, 1, 2690, undefined, "2026-12-11"), u("406", 1, 1, 2720, undefined, "2027-01-06"), u("476", 1, 1, 2735, undefined, "2027-02-01")
    ],
    verified: false,
    note: "在 Harrison，不在 Jersey City 本市。没有独立官网，数据来自管理方的 RentCafe 页面（页面写 25 套，只显示了 18 套），没有每套面积，只有整体范围 404–977 sq ft。官网推「部分户型免 1 个月」。"
  },
  {
    ...base,
    slug: "harrison-urby",
    name: "Harrison Urby",
    area: "Harrison",
    address: "200 Angelo Cifelli Drive",
    zip: "07029",
    site: "https://urby.com/harrison",
    description:
      "Harrison Urby is a rental community by Urby, designed by the Dutch firm Concrete, with courtyards, lobby cafes and an indoor basketball court. It offers studios through three-bedrooms, plus furnished apartments rented weekly or monthly.\nAmenities include a pool and sundeck, gym and yoga studio, community garden, dog park, a work-from-home library, event kitchen and a 24/7 welcome desk. The PATH train to Manhattan is steps away.",
    amenities: ["Pool and sundeck", "Gym and yoga studio", "Indoor basketball court", "Community garden and courtyard", "Work-from-home library", "Event kitchen", "24/7 welcome desk", "Dog park", "Coffee shop", "Furnished apartment option"],
    transit: "Steps from the PATH train to Manhattan",
    maxBeds: 3,
    rentKind: "listed",
    units: [
      u("3067", 0, 1, 2255, undefined, "Now"), u("4008", 0, 1, 2255, undefined, "Now"), u("3110", 0, 1, 2265, undefined, "2027-01-05"), u("1025", 0, 1, 2275, undefined, "Now"), u("4046", 0, 1, 2315, undefined, "Now"), u("143", 0, 1, 2335, undefined, "Now"), u("3038", 0, 1, 2345, undefined, "Now"), u("3062", 0, 1, 2345, undefined, "Now"), u("111", 0, 1, 2385, undefined, "Now"), u("5531", 0, 1, 2445, undefined, "2026-12-29"),
      u("227", 1, 1, 2445, undefined, "2026-12-18"), u("3522", 1, 1, 2495, undefined, "Now"), u("1058", 1, 1, 2495, undefined, "Now"), u("238", 1, 1, 2515, undefined, "Now"), u("5522", 1, 1, 2525, undefined, "Now"), u("3525", 1, 1, 2625, undefined, "2027-02-11"), u("236", 1, 1, 2635, undefined, "2026-12-12"), u("1044", 1, 1, 2645, undefined, "2026-12-09"), u("2551", 1, 1, 2685, undefined, "2026-12-12"), u("1075", 1, 1, 2705, undefined, "2027-02-04"), u("1540", 1, 1, 2715, undefined, "2027-01-01"), u("2554", 1, 1, 2735, undefined, "2026-12-09"), u("4527", 1, 1, 2845, undefined, "Now"), u("558", 1, 1, 2855, undefined, "2027-02-07"),
      u("3076", 2, 1, 3155, undefined, "Now"), u("2065", 2, 1.5, 3245, undefined, "Now"), u("4002", 2, 1, 3365, undefined, "2027-01-14"), u("203", 2, 2, 3405, undefined, "Now"), u("668", 2, 2, 3525, undefined, "Now"), u("667", 2, 2, 3575, undefined, "2026-12-24"), u("5553", 2, 2, 3745, undefined, "Now"), u("3553", 2, 2, 3795, undefined, "2027-01-21"), u("2555", 2, 2, 4135, undefined, "2027-01-10"),
      u("470", 3, 2, 4045, undefined, "Now")
    ],
    verified: true,
    note: "在 Harrison，不在 Jersey City 本市。官网房源只有户型代号（S、M1、L2…），没有面积。官网没说租金是否含月费。"
  },
  {
    ...base,
    slug: "351-marin",
    name: "351 Marin",
    area: "Downtown Jersey City",
    address: "351 Marin Boulevard",
    zip: "07302",
    site: "https://www.351marinjc.com/",
    description:
      "351 Marin is a 38-story rental tower in downtown Jersey City, a short walk from Grove Street, managed by Kushner Real Estate Group. Studio, one- and two-bedroom homes have plank flooring, quartz counters, stainless appliances and in-unit washer/dryers.\nThe building has a resort-style pool, a landscaped terrace with fire pits and grills, a sky lounge with coworking areas, a sky patio with skyline views and a dog run.",
    amenities: ["24-hour concierge", "Lobby coffee shop", "Resort-style pool", "Terrace with fire pits and grills", "Community garden", "Dog run", "24-hour fitness center", "Yoga studio", "Children's play room", "Sky lounge with co-working", "Sky patio", "On-site parking", "Bike storage", "In-unit washer/dryer"],
    pets: "Cats and dogs allowed (no details)",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      u("0408", 0, 1, 3135, undefined, "2026-12-27"), u("1112", 0, 1, 3350, undefined, "2027-01-02"),
      u("0711", 1, 1, 3765, undefined, "Now"), u("0414", 1, 1, 3860, undefined, "Now"),
      u("3006", 2, 2, 5535, undefined, "Now"), u("1602", 2, 2, 5555, undefined, "Now")
    ],
    verified: false,
    note: "官网 403，数据来自 RentCafe 页面（每个户型只显示了 2 套，列表不全）。没有面积。官网推「部分 2 居免 1 个月」。"
  },
  {
    ...base,
    slug: "235-grand",
    name: "235 Grand",
    area: "Downtown Jersey City",
    address: "235 Grand Street",
    zip: "07302",
    site: "https://www.235grand.com/",
    description:
      "235 Grand is a downtown Jersey City rental community of 549 apartments in a few connected sections, from 4 to about 45 stories, a few blocks from the Hudson waterfront. It is managed by Kushner Real Estate Group.\nStudio to two-bedroom homes have plank floors, quartz counters and in-unit washer/dryers. Amenities include an outdoor pool and sundeck, a roof terrace with BBQs and an outdoor movie screen, a fitness center with barre studio, coworking space, a library, a media room and a dog run.",
    amenities: ["24-hour attended lobby", "Roof terrace with BBQs", "Outdoor movie screen", "Outdoor pool and sundeck", "Fitness center with barre studio", "Co-working space", "Library", "Media room", "Dog run", "Children's playground", "Bike storage", "Garage parking", "In-unit washer/dryer"],
    pets: "Cats and dogs allowed; inquire for details",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      u("1611", 0, 1, 3095, undefined, "Now"), u("3611", 0, 1, 3285, undefined, "Now"),
      u("1702", 1, 1, 3720, undefined, "Now"), u("0423", 1, 1, 3805, undefined, "Now"),
      u("1006", 2, 2, 5055, undefined, "Now"), u("2306", 2, 2, 5300, undefined, "2027-01-29")
    ],
    verified: false,
    note: "官网 403，数据来自 RentCafe 页面（每个户型只显示了 2 套，列表不全）。官网推「部分房源免 1 个月」。没有面积。"
  },
  {
    ...base,
    slug: "425-summit-ave",
    name: "425 Summit Ave",
    area: "Journal Square",
    address: "425 Summit Avenue",
    zip: "07306",
    description:
      "Four Twenty Five Summit is a roughly 26 to 27-story rental tower beside Journal Square, with studio through two-bedroom homes. It sits about a block from the Journal Square PATH station and bus routes.\nThe building has a golf room with putting green, media room, gym and business center, with in-unit laundry and stainless appliances.",
    amenities: ["Gym", "Business center", "Media room", "Golf room and putting green", "Pool table", "Dog grooming area", "Garage parking", "Package receiving", "In-unit laundry"],
    pets: "Dogs and cats allowed",
    transit: "Journal Square PATH about a block away",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      u("1609", 0, 1, 2700, 383, "Feb 2"), u("PH05", 0, 1, 3055, 436, "Now"), u("0911", 0, 1, 3250, 509, "Feb 8"),
      u("0903", 1, 1, 3220, 517, "Dec 29"), u("0802", 1, 1, 3290, 619, "Now"), u("0312", 1, 1, 3315, 612, "Mar 3"), u("0516", 1, 1, 3325, 517, "Now"), u("1010", 1, 1, 3400, 622, "Dec 22"), u("1107", 1, 1, 3440, 652, "Feb 19"), u("1614", 1, 1, 3545, 670, "Now"),
      u("1606", 2, 2, 5035, 972, "Jan 7")
    ],
    verified: false,
    note: "没有官网，数据全部来自 ApartmentList（12 个月租约，不含费用），可靠度低于官网。可能有免租优惠（1 个月 / 2 个月，各平台说法不一）。官网和 Corcoran 页面都被拦截。"
  },
  {
    ...base,
    slug: "the-hendrix",
    name: "The Hendrix",
    area: "Downtown Jersey City",
    address: "180 Morgan Street",
    site: "https://thehendrixjc.com/",
    description:
      "The Hendrix is a 41-story rental tower at 180 Morgan Street in downtown Jersey City, designed with an arts and architecture theme, about a block from Grove Street PATH. Homes range from studios to three-bedrooms, with penthouses on the top floors.\nAmenities include an outdoor pool and sundeck, a fitness center with yoga studio and a work-from-home lounge. Ground-floor retail includes a bakery and a live-theatre space.",
    amenities: ["24-hour concierge", "Double-height lobby", "Attended garage", "Bike storage", "Outdoor pool, hot tub and sundeck", "Grills and outdoor dining", "Terrace with fire pits", "Resident lounge with pool table", "Demonstration kitchen", "Fitness center with yoga studio", "Work-from-home lounge and conference rooms", "Children's playroom"],
    transit: "Grove Street PATH about one block away",
    maxBeds: 3,
    units: [],
    verified: true,
    note: "官网房源表是脚本加载的，没读到房源。官网图片混有艺术渲染图。邮编、年份、户数来自聚合站，未写入。"
  },
  {
    ...base,
    slug: "twenty50-by-windsor",
    name: "Twenty50 by Windsor Apartments",
    area: "Fort Lee",
    address: "2050 Central Road",
    zip: "07024",
    site: "https://www.windsorcommunities.com/properties/twenty50-by-windsor/",
    description:
      "Twenty50 is a 12-story Windsor community on Central Road in Fort Lee, near the George Washington Bridge, with one- and two-bedroom homes. Residences have hardwood floors, 9-foot ceilings and large windows with Hudson River and Manhattan skyline views.\nThe building is anchored by a heated pool and rooftop terrace, with a fitness center and concierge.",
    amenities: ["Heated outdoor pool", "Landscaped terrace", "Fitness center", "Library with fireplace", "Residents' lounge", "Business cafe", "On-site parking"],
    pets: "Pet friendly (no fees found)",
    maxBeds: 2,
    units: [],
    verified: false,
    note: "在 Fort Lee，不在 Jersey City 本市，需确认是不是要放的那栋（Windsor 在 Jersey City 的楼是别的，如 Windsor at Liberty House）。Windsor 官网全部 403，没有房源；RentCafe 显示 1 居 $3,314 起、2 居 $4,096 起，未写入。"
  },
  {
    ...base,
    slug: "the-wyldes",
    name: "The Wyldes",
    area: "Harrison",
    address: "1100 South 5th Street",
    zip: "07029",
    site: "https://thewyldes.com",
    description:
      "The Wyldes is a resort-style rental community in Harrison's Riverbend District with studio, one- and two-bedroom homes, managed by Bozzuto. Residences have tall ceilings, open layouts, oversized windows and quartz kitchens with in-home washer/dryers, and most have a balcony.\nAmenities focus on wellness and productivity, including an infinity-edge pool, a two-story fitness center and a co-working space. Harrison PATH is a short walk.",
    amenities: ["Infinity-edge pool", "Garden Bar lounge", "Pool hall with billiards", "Clubhouse", "Game room", "Two-story fitness center", "Courtyard", "Co-working office with conference rooms", "Smart lock entry", "In-home washer/dryer", "Bike storage", "Concierge"],
    pets: "Dogs and cats allowed (fees not listed)",
    transit: "Harrison PATH about 0.16 mi",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      u("238", 0, 1, 2363, 525, "Now"), u("477", 0, 1, 2420, 534, "Now"), u("237", 0, 1, 2505, 544, "Now"), u("457", 0, 1, 2530, 547, "Dec 11"), u("439", 0, 1, 2571, 594, "Now"), u("535", 0, 1, 2655, 514, "Jan 7"), u("301", 0, 1, 2685, 614, "Dec 19"), u("540", 0, 1, 2755, 616, "Dec 9"),
      u("170", 1, 1, 2793, 704, "Now"), u("308", 1, 1, 2883, 704, "Dec 18"), u("426", 1, 1, 2888, 699, "Feb 7"), u("232", 1, 1, 2938, 822, "Jan 6"), u("508", 1, 1, 2943, 704, "Dec 24"), u("154", 1, 1, 2954, 769, "Now"), u("362", 1, 1, 2983, 770, "Jan 14"), u("364", 1, 1, 2983, 770, "Jan 21"), u("162", 1, 1, 2989, 769, "Now"), u("581", 1, 1, 2993, 755, "Jan 21"), u("544", 1, 1, 3009, 741, "Now"),
      u("421", 2, 2, 3910, 1153, "Now"), u("553", 2, 2, 3925, 1153, "Now"), u("253", 2, 2, 3955, 1153, "Now"), u("233", 2, 2, 3990, 1153, "Now"), u("442", 2, 2, 4040, 1319, "Now"), u("360", 2, 2, 4123, 1367, "Jan 19"), u("512", 2, 2, 4148, 1368, "Mar 6")
    ],
    verified: false,
    note: "在 Harrison，不在 Jersey City 本市。官网房源表是脚本加载的，房源和面积来自 ApartmentList（12 个月租约）。官网写「$2,050 起」和「最多免 1.5 个月」，与聚合站的 $2,363 起、免 1 个月不一致。"
  },
  {
    ...base,
    slug: "303-first-street",
    name: "303 1st St",
    area: "Downtown Jersey City",
    address: "303-311 First Street",
    zip: "07302",
    description:
      "303-311 First Street is a five-story, 43-home elevator building in downtown Jersey City, styled to echo the neighborhood's historic architecture, managed by Grand Street Property Management. Homes are studios and one-bedrooms with large closets, in-unit washer/dryer, dishwasher and air conditioning.\nIt is close to PATH, light rail and parks.",
    amenities: ["Elevator", "Garage and covered parking", "In-unit washer/dryer", "Dishwasher", "Air conditioning", "Large closets"],
    pets: "Pets allowed (no details)",
    transit: "Near PATH and light rail",
    maxBeds: 1,
    rentKind: "listed",
    units: [
      u("106", 0, 1, 2811, 397, "Now"), u("306", 0, 1, 3063, 411, "Now"), u("506", 0, 1, 3141, 411, "Now"), u("208", 0, 1, 3080, 418, "Now"), u("308", 0, 1, 3119, 418, "Now"), u("402", 0, 1, 3214, 425, "Now"), u("502", 0, 1, 3253, 425, "Now"), u("309", 0, 1, 3248, 438, "Now"), u("409", 0, 1, 3298, 438, "Now"),
      u("205", 1, 1, 3640, 589, "Now"), u("207", 1, 1, 3780, 635, "Now"), u("507", 1, 1, 3897, 635, "Now"), u("102", 1, 1, 3960, 683, "Now"), u("204", 1, 1, 4032, 706, "Now"), u("303", 1, 1, 4071, 706, "Now"), u("304", 1, 1, 4071, 706, "Now"), u("403", 1, 1, 4110, 706, "Now"), u("201", 1, 1, 4463, 753, "Now"), u("301", 1, 1, 4508, 753, "Now")
    ],
    verified: false,
    note: "没有独立官网，数据来自管理方的 RentCafe 页面（页面写 26 套可租，列出了 19 套有价格的，另 5 套「ask for pricing」）。租金为底租，另收费用；押金 $1,500–4,650，申请费 $50。"
  },
  {
    ...base,
    slug: "haus25",
    name: "Haus25",
    area: "Downtown Jersey City",
    address: "25 Christopher Columbus Drive",
    zip: "07302",
    site: "https://verisresidential.com/jersey-city-nj-apartments/haus25",
    description:
      "Haus25 is a high-rise rental tower on the Jersey City waterfront by Veris Residential, completed in 2022, with views of Manhattan and the Statue of Liberty. Homes have 9 to 10 foot ceilings, floor-to-ceiling windows, in-unit washer/dryer and quartz counters.\nThe building leans on lifestyle amenities, including a golf simulator, bowling alley, spin and yoga studios and a hydroponic farm, and has over 31,000 sq ft of outdoor space with a pool, fire pits and a dog park. It holds LEED and WELL certifications and houses an on-site public pre-K.",
    amenities: ["Fitness center and spin studio", "Yoga studio", "Golf simulator", "Bowling alley", "Co-working pods and conference rooms", "Sky Terrace with private dining", "Game room", "Chef's kitchen", "Kids' playroom", "Pet grooming spa", "Resort-style pool", "Fire pits and grilling stations", "Dog park", "24-hour concierge", "EV charging", "Hydroponic farm", "On-site pre-K and kindergarten", "In-unit washer/dryer"],
    pets: "Cats and dogs of all breeds and sizes welcome; must be registered",
    transit: "Grove Street PATH and Paulus Hook Pier walkable",
    maxBeds: 3,
    units: [],
    verified: true,
    note: "官网读到，但房源表乱码，没有具体房源。官网各户型起租价：Studio $3,370、1 居 $4,635、2 居 $6,235、3 居 $9,760（新租户价，可能变动），未写入页面。"
  },
  {
    ...base,
    slug: "sable-jersey-city",
    name: "Sable Jersey City",
    area: "Downtown Jersey City",
    address: "200 Greene Street",
    zip: "07311",
    site: "https://verisresidential.com/jersey-city-nj-apartments/sable/",
    description:
      "Sable is a high-rise rental tower at 200 Greene Street, rebranded from Jersey City Urby after Veris Residential took full ownership in 2025. Apartments feature sustainable bamboo flooring, in-unit washer/dryer, quartz counters, stainless appliances and glass walk-in showers.\nAmenities include a heated rooftop pool, a pocket park with fireplace and grills, a dog run, a Peloton fitness center, a yoga studio, resident lounges and a coffee shop. Exchange Place PATH is steps away.",
    amenities: ["Fitness center with Peloton bikes", "Yoga studio", "Heated rooftop pool", "Pocket park with fireplace and grills", "Dog run", "Resident lounge and reservable kitchen", "Coffee shop", "24-hour concierge", "Keyless entry", "Package room and Amazon lockers", "Covered garage with EV charging", "In-unit washer/dryer"],
    pets: "Cats and dogs of all breeds and sizes welcome; must be registered",
    transit: "Exchange Place PATH steps away; Harborside and Grove Street light rail",
    maxBeds: 2,
    units: [],
    verified: true,
    note: "官网房源表乱码，没有具体房源。官网各户型起租价：Studio $3,420、1 居 $3,570、2 居 $5,265，未写入页面；12 月入住当月免租。"
  },
  {
    ...base,
    slug: "singh-tower",
    name: "Singh Tower",
    area: "Journal Square",
    address: "626 Summit Avenue",
    zip: "07306",
    description:
      "Singh Tower is a 29 to 30-story mixed-use tower at the north edge of Journal Square with 202 residences. Homes have quartz counters, LG appliances and custom millwork, and top-floor units have 12-foot ceilings.\nSix floors are devoted to amenities, including a fitness center with saunas, bowling lounge, golf simulator, private theatre, podcast studio, co-working and a rooftop lounge. The Journal Square PATH hub is nearby.",
    amenities: ["Fitness center with saunas", "Yoga studio", "Bowling lounge and games room", "Golf simulator", "Private theatre", "Podcast studio", "Co-working spaces", "Conference rooms", "Children's room", "Pet spa", "Bike storage", "24-hour attended lobby", "Rooftop lounge"],
    transit: "Journal Square PATH hub",
    maxBeds: 3,
    rentKind: "listed",
    units: [
      u("1205", 0, 1, 2885, undefined, "Now"), u("1305", 0, 1, 2899, undefined, "Now"),
      u("1303", 1, 1, 3120, undefined, "Now"), u("1308", 1, 1, 3350, undefined, "Now"),
      u("1006", 2, 2, 4735, undefined, "Now"), u("1206", 2, 2, 4850, undefined, "Now")
    ],
    verified: false,
    note: "没有官网，描述来自租赁代理 Nest Seekers，房源来自 RentCafe（页面写 33 套可租，只显示 6 套）。户型面积范围：Studio 427–430、1 居 539–629、2 居 902–947、3 居 1,224 sq ft。聚合站说可能是净有效租金、免 1 个月，未证实。"
  },
  {
    ...base,
    slug: "the-eddy",
    name: "The Eddy",
    area: "Harrison",
    address: "555 First Street",
    zip: "07029",
    description:
      "The Eddy is a 310-apartment rental community on the Passaic River waterfront in Harrison, developed by Ironstate and Pegasus. It offers studios, one- and two-bedrooms with in-unit washer/dryer and stainless steel appliances.\nAmenities include an outdoor pool and courtyard, fitness center, clubhouse, conference room, fire pit and dog park. It sits roughly a half mile from Harrison PATH.",
    amenities: ["Gym", "Outdoor pool", "Courtyard", "Fire pit", "BBQ grills", "Dog park", "Clubhouse", "Conference room", "Business center", "Bike storage", "In-unit laundry", "Keyless entry"],
    pets: "Pet friendly, dogs and cats allowed",
    transit: "Harrison PATH about 0.5 mi",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      u("459", 0, 1, 2225, 420, "Jan 10"), u("474", 0, 1, 2235, 420, "Dec 9"),
      u("126", 1, 1, 2645, 672, "Feb 16"), u("568", 1, 1, 2675, 742, "Jan 11"), u("419", 1, 1, 2680, 672, "Dec 31"), u("160", 1, 1, 2710, 728, "Feb 9"), u("119", 1, 1, 2730, 672, "Dec 11"),
      u("181", 2, 2, 3475, 980, "Now"), u("429", 2, 2, 3530, 1074, "Dec 14"), u("164", 2, 2, 3530, 980, "Now"), u("532", 2, 2, 3700, 998, "Feb 12"), u("323", 2, 2, 3725, 1074, "Jan 9"), u("235", 2, 2, 3875, 1124, "Now"), u("335", 2, 2, 3890, 1124, "Now")
    ],
    verified: false,
    note: "在 Harrison，不在 Jersey City 本市。没有官网，房源来自 ApartmentList（多为 6 个月租约，可能另收费）。聚合站说部分房源免 1 个月，未证实。页面显示无停车、无洗碗机、无空调。"
  },
  {
    ...base,
    slug: "cobalt-lofts",
    name: "Cobalt Lofts",
    area: "Harrison",
    address: "1200 South Fifth Street",
    site: "https://cobaltlofts.com",
    description:
      "Cobalt Lofts is a loft-style rental community in Harrison's Riverbend District, managed by Bozzuto, with studios to two-bedrooms, 9-foot ceilings, custom modular closets, kitchen islands and some duplex layouts. Homes connect to a smart-home hub and resident app.\nAmenities include a rooftop with skyline views and outdoor kitchen, a pool and sun deck, a terrace with movie screen, a dog park, co-working space and a resident club. Harrison PATH is the nearest rail link.",
    amenities: ["Rooftop with outdoor kitchen", "Resort-style pool and sun deck", "Movie terrace with lawn games", "Dog park", "Co-working space", "Conference room", "Resident club", "Fitness center", "Yoga studio"],
    maxBeds: 2,
    units: [],
    verified: false,
    note: "在 Harrison，不在 Jersey City 本市。官网 403，Bozzuto 页面的户型是脚本加载的，没有房源和租金。地址、280 户、2018 年建成来自搜索摘要，未写入。"
  },
  {
    ...base,
    slug: "the-beach-at-newport",
    name: "The Beach",
    area: "Newport",
    address: "180 River Drive",
    site: "https://www.newportrentals.com/jersey-city-apartment-buildings/beach/",
    description:
      "The Beach is a waterfront Newport rental building at 180 River Drive, managed by Newport Rentals. Residences are open-concept with expansive windows, designer kitchens and wide-plank hardwood floors, and most have balconies.\nThe building has a waterfront pool and deck, a rooftop deck and lounge, a courtyard with grilling stations and a fitness center, plus coworking space, a children's playroom, a game room and a 24-hour doorman and concierge.",
    amenities: ["Waterfront pool and deck", "Rooftop deck and lounge", "Waterfront courtyard", "Outdoor grilling station", "Fire pit", "Fitness center", "Coworking space", "Library", "Resident lounges", "Children's playroom", "Game room", "24-hour doorman and concierge", "Dog run", "Bicycle storage", "In-unit washer/dryer", "Balconies in most units"],
    maxBeds: 4,
    rentKind: "gross-fees",
    units: [
      u("519", 0, 1, 3192, 433, "2026-12-13"),
      u("209", 1, 1, 4284, 713, "Now"), u("1219", 1, 1, 4444, 711, "2026-12-14"), u("322", 1, 1, 4524, 723, "Now"), u("722", 1, 1, 4544, 723, "Now"), u("1023", 1, 1, 4599, 730, "Now"),
      u("404", 2, 2, 5493, 1009, "2026-12-27"), u("221", 2, 2, 5518, 877, "Now"), u("2221", 2, 2, 5678, 877, "2026-12-09"), u("415", 2, 2, 6083, 1055, "2027-02-02"),
      u("PH202", 4, 4, 12787, 2403, "2027-01-28")
    ],
    verified: true,
    note: "租金是官网显示的价格（底租 + 必交月费，官网标为「Net Effective Price」，免租是否已计入未确认）；底租比这个少 $58。官网推部分房源免 1 个月（新租约）。官网没写邮编、年份、户数、宠物政策。"
  },
  {
    ...base,
    slug: "626-newark-ave",
    name: "626 Newark Ave",
    area: "Journal Square",
    address: "626 Newark Avenue (also 632 Newark Ave)",
    zip: "07306",
    description: "",
    amenities: [],
    units: [],
    verified: false,
    note: "没找到官网，一点数据都没有（对外可能叫 CMPND 632 Newark，开发商 Namdar Group，27 层，单位数各来源不一致）。需要手动补，建议先不要对外展示这一栋。"
  },
  {
    ...base,
    slug: "bisby-at-newport",
    name: "Bisby at Newport",
    area: "Newport",
    address: "30 Park Lane North",
    site: "https://www.newportrentals.com/jersey-city-apartment-buildings/bisby/",
    description:
      "Bisby is a Newport tower on the Jersey City waterfront, managed by Newport Rentals and billed as The Art of Living. Residences have smart-home features including app-enabled climate control, in-unit washer and dryer, oversized windows and flexible layouts that work as a home office, and tower residences have private balconies.\nAmenities include a 33,000 sq ft roof deck with pickleball court, firepit lounge and grilling stations, a two-story coworking space, content creator studios and a golf simulator, plus a fitness center, game room, children's playroom, pet wash and a 24-hour doorman.",
    amenities: ["33,000 sq ft roof deck", "Pickleball court", "Rooftop lounge with firepit", "Outdoor grilling stations", "Two-story coworking space", "Content creator studios", "Golf simulator", "Fitness center", "Game room", "Children's playroom", "Dog run and pet wash", "24-hour doorman and concierge", "Garage parking with EV chargers", "In-unit washer/dryer", "Private balconies in tower residences"],
    maxBeds: 4,
    rentKind: "gross-fees",
    units: [
      u("226", 0, 1, 3258, 484, "Now"), u("328", 0, 1, 3288, 484, "2027-02-13"),
      u("405", 1, 1, 4394, 773, "Now"), u("407", 1, 1, 4444, 780, "Now"), u("907", 1, 1, 4444, 780, "Now"), u("1611", 1, 1, 4539, 827, "2026-12-21"), u("1509", 1, 1, 4619, 827, "Now"), u("2407", 1, 1, 4629, 780, "Now"), u("2809", 1, 1, 4749, 827, "2027-01-05"),
      u("1604", 2, 2, 5758, 1080, "2027-01-11"), u("502", 2, 2, 5823, 1268, "Now"), u("416", 2, 2, 5953, 942, "Now"), u("316", 2, 2, 5973, 942, "Now"), u("516", 2, 2, 5983, 942, "Now"), u("2601", 2, 2, 6303, 1267, "2027-01-14")
    ],
    verified: true,
    note: "租金为官网显示的价格（底租 + 必交月费），底租比这个少 $58。官网推部分房源免 1 个月（新租约）。官网没写邮编、年份、户数、宠物政策。3 居、4 居顶层户型当前没有在租。"
  },
  {
    ...base,
    slug: "grove-pointe",
    name: "Grove Pointe Apartments",
    area: "Downtown Jersey City",
    address: "100 Christopher Columbus Drive",
    zip: "07302",
    site: "https://www.grovepointe.com/",
    description:
      "Grove Pointe is a 29-story rental tower directly above the Grove Street PATH station. It describes itself as combining contemporary design with the neighborhood's history, and as offering some of the largest apartments in Jersey City, including newly renovated units.\nApartments have in-home washer/dryer, hardwood floors, dishwasher, microwave and large closets. The building has a 24-hour attended lobby, a fitness center with yoga studio, a pool with sundeck, garage parking and a package concierge.",
    amenities: ["24-hour attended lobby", "Fitness center with yoga studio", "Pool with sundeck", "Garage parking", "Package concierge", "Activity room", "Lounge", "In-home washer/dryer", "Hardwood floors"],
    pets: "Pets allowed (details not visible)",
    transit: "Directly above Grove Street PATH station",
    maxBeds: 2,
    rentKind: "listed",
    units: [u("0207", 1, 1, 3690, undefined, "Now"), u("0502", 1, 1, 3765, undefined, "Now"), u("2721", 2, 2, 6050, undefined, "2026-12-25"), u("0821", 2, 2, 6100, undefined, "2026-12-30")],
    verified: false,
    note: "官网 403，数据来自 RentCafe 页面（只显示 4 套）。没有每套面积，户型面积范围：Studio 622、1 居 702–837、2 居 1,225–1,267 sq ft。官网推部分房源免 1 个月。"
  },
  {
    ...base,
    slug: "ellipse-at-newport",
    name: "Ellipse",
    area: "Newport",
    address: "25 Park Lane South",
    site: "https://www.newportrentals.com/jersey-city-apartment-buildings/ellipse/",
    description:
      "Ellipse is a tower on the Newport waterfront with panoramic views toward the Manhattan skyline, managed by Newport Rentals. Homes have floor-to-ceiling windows, white quartz counters, stainless appliances and in-unit washer/dryer.\nAmenities include a rooftop pool and sun deck, grilling stations, a fitness center and training studio, a creator studio, coworking space and a children's playroom. The lobby has a live moss wall, and there is a 24-hour doorman and concierge.",
    amenities: ["Rooftop pool and sun deck", "Outdoor grilling stations", "Fitness center", "Training studio", "Creator studio", "Co-working space", "Children's playroom", "Resident lounge", "24-hour doorman and concierge", "Garage parking and EV charging", "In-unit washer/dryer"],
    maxBeds: 3,
    rentKind: "gross-fees",
    units: [
      u("307", 0, 1, 3353, 530, "Now"), u("2307", 0, 1, 3448, 510, "2026-12-20"), u("2507", 0, 1, 3458, 510, "Now"), u("2607", 0, 1, 3463, 510, "Now"), u("3007", 0, 1, 3483, 510, "Now"),
      u("210", 1, 1, 4199, 802, "2026-12-25"), u("306", 1, 1, 4204, 742, "Now"), u("602", 1, 1, 4259, 755, "Now"), u("2306", 1, 1, 4299, 742, "2027-01-08"), u("2202", 1, 1, 4359, 753, "Now"), u("2702", 1, 1, 4384, 753, "Now"), u("2710", 1, 1, 4419, 759, "2026-12-25"),
      u("1908", 2, 2, 6403, 1149, "2027-01-25")
    ],
    verified: true,
    note: "租金为官网显示的价格（底租 + 必交月费），底租比这个少 $58。官网推 Studio 免 1 个月、1 居免半个月（新租约）。官网没写年份、户数、宠物政策；3 居户型当前没有在租。"
  },
  {
    ...base,
    slug: "journal-square-urby",
    name: "Journal Square Urby",
    area: "Journal Square",
    address: "532 Summit Avenue",
    zip: "07306",
    site: "https://www.urby.com/location/journal-square",
    description:
      "Journal Square Urby is a 25-story tower with unobstructed views of New York City. The apartments were designed by the Dutch firm Concrete, and the building has a lobby cafe, a gym, and indoor and outdoor amenities on the 25th floor.\nAmenities include a rooftop pool, roof garden, work-from-home space, a 24/7 gym and yoga studio, a restaurant and bar and a dog park. Residences are studios through three-bedrooms.",
    amenities: ["Rooftop pool", "Roof garden", "Work-from-home space", "24/7 gym and yoga studio", "Restaurant and bar", "Lobby cafe", "Dog park"],
    maxBeds: 3,
    rentKind: "listed",
    units: [
      u("703", 0, 1, 2915, undefined, "2026-12-20"), u("1301", 0, 1, 2975, undefined, "2027-01-26"), u("501", 0, 1, 2975, undefined, "2027-02-27"), u("915", 0, 1, 2995, undefined, "2026-12-25"), u("1703", 0, 1, 2995, undefined, "2026-12-31"),
      u("312", 1, 1, 3165, undefined, "Now"), u("411", 1, 1, 3195, undefined, "2026-12-17"), u("1016", 1, 1, 3365, undefined, "2027-02-03"), u("1616", 1, 1, 3375, undefined, "Now"), u("2016", 1, 1, 3375, undefined, "Now"), u("1805", 1, 1, 3465, undefined, "Now"),
      u("1112", 2, 2, 4425, undefined, "Now")
    ],
    verified: true,
    note: "官网没有面积、免租、宠物政策、年份、户数；现在没有 3 居在租。"
  },
  {
    ...base,
    slug: "journal-squared",
    name: "Journal Squared",
    area: "Journal Square",
    address: "615 Pavonia Avenue",
    zip: "07306",
    site: "https://www.journalsquared.com",
    description:
      "Journal Squared is a three-tower development at Journal Square, with studio to 3-bedroom homes and over 100,000 sq ft of amenities. Each tower has a sky lounge, and covered access to the Journal Square PATH is advertised.\nTower 1 has a yoga room, weight and cardio room and a kids room. Tower 2 has a CrossFit cage, rock climbing wall, spin room, library and coworking. Tower 3 has a boxing ring, karaoke lounge, theater, winter garden and a soundproof studio.",
    amenities: ["Pool and lap pool", "Cabanas, grills and fire pits", "Dog run", "Sky lounge in each tower", "Winter garden", "Boxing ring", "Rock climbing wall", "Karaoke lounge", "Screening room", "Coworking and conference room", "Cafe", "24-hour attended lobby", "Package concierge", "Bicycle storage", "Indoor parking garage"],
    pets: "Pet friendly with a dog run (no fees or limits stated)",
    transit: "Covered direct access to JSQ PATH",
    maxBeds: 3,
    rentKind: "listed",
    units: [
      u("1113", 0, 1, 2720, 400, "2026-12-13"), u("1004", 0, 1, 2795, 400, "2027-02-07"), u("1001", 0, 1, 2830, 488, "2027-02-07"), u("1216", 0, 1, 3000, 569, "Now"), u("2407", 0, 1, 3050, 526, "2027-02-06"),
      u("1213", 0, 1, 2885, 487, "2027-02-13"), u("1505", 0, 1, 2915, 558, "2027-02-24"), u("1811", 0, 1, 2940, 474, "Now"), u("3109", 0, 1, 2995, 467, "2026-12-31"),
      u("2311", 0, 1, 2975, 436, "2027-01-17"), u("1508", 0, 1, 3150, 621, "2027-02-09"), u("1509", 0, 1, 3150, 622, "2027-02-19"),
      u("2803", 1, 1, 3040, 538, "Now"), u("4603", 1, 1, 3085, 652, "2026-12-29"), u("2001", 1, 1, 3125, 631, "2027-02-06"), u("1502", 1, 1, 3140, 591, "2027-01-07"), u("1901", 1, 1, 3215, 656, "Now"), u("6501", 1, 1, 3225, 637, "2027-01-07"), u("1402", 1, 1, 3240, 716, "Now"), u("3208", 1, 1, 3250, 610, "2026-12-31"), u("2303", 1, 1, 3360, 624, "Now"), u("2312", 1, 1, 3815, 870, "Now"), u("4605", 1, 1, 3550, 618, "2026-12-28"), u("4507", 1, 1, 3685, 706, "2026-12-26"), u("3203", 1, 1, 3700, 732, "2027-02-07"), u("6103", 1, 1, 3745, 732, "2027-01-16"), u("PH3-06", 1, 1, 3945, 692, "Now"),
      u("1110", 2, 2, 4520, 934, "Now"), u("4702", 2, 2, 4745, 1025, "Now"), u("2209", 2, 2, 4745, 1014, "2027-01-04"), u("2506", 2, 2, 4885, 991, "2027-01-13"), u("4102", 2, 2, 4930, 1025, "2027-01-08"), u("3310", 2, 2, 5060, 1047, "Now"), u("4104", 2, 2, 5105, 1066, "Now"), u("6110", 2, 2, 5120, 1048, "2027-01-25"), u("6204", 2, 2, 5155, 1031, "2026-12-31"), u("3804", 2, 2, 5205, 1066, "2027-02-07"), u("5304", 2, 2, 5205, 1066, "Now"), u("0908", 2, 2, 5260, 1083, "2027-01-22"), u("1113 (2BR)", 2, 2, 5745, 1286, "2027-02-04"),
      u("2109", 3, 2, 6690, 1422, "2027-01-02")
    ],
    verified: true,
    note: "官网把 Tower 1/2/3 当成一个整体，房源没有标塔楼，只能合成一栋展示。房源列表是工具从页面抽取的，上线前请抽查；1113 在页面上出现了两次（Studio 与 2 居），第二条已改名。官网推「部分房源免 1 个月」，没有按房源标注。Greystar 的「3 Journal Square」页面地址（2935 JFK Blvd）与此不同，可能是另一处物业。"
  }
];
