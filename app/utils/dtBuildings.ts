/**
 * 临时内容：曼哈顿下城（及 Waterline Square）楼盘资料，房源页归在 Manhattan / Upper West 组，迁入 CMS 前先放在这里。
 * 格式和注意事项同 app/utils/licBuildings.ts：
 *  - `units` 是 2026-12-08 官网上看到的在租房源快照，会过期，上线前必须重新核对；官网都没给面积，所以没有 sqft。
 *  - 没有 `units` 的楼盘：官网没有具体房源、不公开价格或页面被拦截，不是没有空房；不显示起租价。
 *  - `verified: false` = 没读到官网房源，部分内容来自 StreetEasy、CityRealty 等聚合站。
 *  - 图片没有放进来，封面用城市占位图。描述是改写的英文，中文翻译还没有。
 * 85 2nd Ave（Heritage Collection）没有找到任何可靠来源，没有放进来。
 */
import type { LicBuilding, LicUnit } from "./licBuildings";

const u = (unit: string, beds: number, baths: number, rent: number, sqft?: number, available?: string): LicUnit => ({ unit, beds, baths, rent, ...(sqft ? { sqft } : {}), ...(available ? { available } : {}) });

const dt = { state: "New York", areaGroup: "Manhattan" } as const;
const uws = { state: "New York", areaGroup: "Upper West" } as const;

export const DT_BUILDINGS: LicBuilding[] = [
  {
    ...dt,
    slug: "soma",
    name: "SoMA",
    area: "Financial District",
    address: "25 Water Street",
    zip: "10004",
    site: "https://www.somanyc.com",
    description:
      "SoMA is a large new rental tower on the Financial District waterfront, offering studios through multi-bedroom homes in a building built around shared lifestyle space.\nResidents get roughly 100,000 square feet of amenities organized into an arrival level, a rooftop and a lower-level club, covering pools, sports courts, creative studios and social lounges.",
    amenities: ["Rooftop pool", "All-season indoor pool", "SoMA Spa", "Athletic club and training studios", "Basketball court", "Pickleball courts", "Bowling green", "Sports simulators", "VR studio", "Arcade", "Poker room", "Karaoke lounge", "Sound and recording studios", "Art studio", "Kids club", "Cowork lounge and conference rooms", "Billiards lounge", "Chef's table", "Rooftop park and grilling terrace", "Pet spa", "24-hour attended lobby", "Lifestyle concierge"],
    maxBeds: 3,
    rentKind: "net",
    units: [u("2010", 0, 1, 3900), u("1546", 0, 1, 4050), u("1744", 0, 1, 4388), u("1403", 1, 1, 5535), u("432", 1, 1, 5621), u("2036", 2, 2, 7988)],
    verified: true,
    note: "来源为官网 somanyc.com 的 availability 页，页面注明是已扣优惠的净有效租金。真实地址是 25 Water Street（不是 E 23rd）。官网没有面积和入住日期；Studio Alcove / Studio + Home Office 按 studio 计，1 Bed + Home Office 按 1 房计（按名称推断）。官网没写宠物政策和地铁。3 居室来自 StreetEasy，官网当前只列到 2 居。"
  },
  {
    ...dt,
    slug: "one-manhattan-square",
    name: "One Manhattan Square",
    area: "Lower East Side",
    address: "252 South Street",
    zip: "10002",
    site: "https://www.onemanhattansquare.com",
    description:
      "One Manhattan Square is an 80-story glass tower on the Lower East Side waterfront with views of the East River and the skyline. Rental homes here range from one-bedrooms to three-bedrooms.\nThe building packs in more than 100,000 square feet of indoor and outdoor amenities, from a saltwater pool and spa to landscaped gardens, a screening room and a bowling alley.",
    amenities: ["Saltwater pool", "Spa", "Fitness center", "Full-court basketball court", "Bowling alley", "Screening room", "Coworking space", "Landscaped courtyards and gardens", "Fire pits and grills", "Covered dog run", "Doorman", "Package room", "Dry cleaning valet", "Storage", "Parking", "Laundry in building"],
    pets: "Cats and dogs allowed, max 2 pets; dogs up to 70 lbs; many breeds restricted",
    maxBeds: 3,
    rentKind: "listed",
    units: [],
    verified: false,
    note: "官网 onemanhattansquare.com 只有买卖（condo）页面；租赁页在 RentCafe（Extell 的租赁渠道，第三方托管），当天全部显示 Ask for Pricing，没有租金，所以不放房源。RentCafe 约有 42 套可租（1 房 23、2 房 16、3 房 3），如需可以只做无价格的户型占位。聚合站的零散报价日期不一，没采用。宠物政策来自 RentCafe。"
  },
  {
    ...dt,
    slug: "35-east-7th-street-heritage-collection",
    name: "35 East 7th Street - Heritage Collection",
    area: "East Village",
    address: "35 East 7th Street",
    zip: "10003",
    site: "https://hericollny.com",
    description:
      "This is a walk-up building in the East Village near St. Marks Place and Astor Place, run by Heritage Collection New York as fully furnished rentals with flexible lease lengths.\nHomes are mostly compact furnished studios and small units with kitchenettes, and the quoted monthly price covers utilities, Wi-Fi and monthly housekeeping, with no broker or application fees advertised.",
    amenities: ["Fully furnished units", "Utilities and Wi-Fi included", "Monthly housekeeping", "Complimentary laundry facilities", "In-unit washer/dryer in selected units", "Kitchenette with induction cooker", "Air conditioning", "Mobile self check-in", "Electronic keycard access", "24-hour CCTV"],
    transit: "Nearby 6, L, R and W trains (Astor Place / 8th St area)",
    maxBeds: 2,
    rentKind: "gross-fees",
    units: [],
    verified: true,
    note: "来源为运营方官网 hericollny.com。这是家具齐全的短租/学生向公寓，报价含税、水电、Wi-Fi，需一次性预付，不是普通的整年租约。官网 Studio 约 200 sqft，2027 年夏季（6/1–8/21）起价 $4,200/月，2027–28 学年（9/1–5/31）起价 $4,500/月，但没有具体单元号，且曾标 FULLY BOOKED，所以不放房源。邮编和 2 居室来自聚合站摘要，未核实。"
  },
  {
    ...dt,
    slug: "308-w-18th-heritage-collection",
    name: "308 W 18th St - Heritage Collection",
    area: "Chelsea",
    address: "308 W 18th St",
    zip: "10011",
    description:
      "A small four-story walk-up on a quiet Chelsea block, dating to around 1900 and holding only a handful of apartments. Units are run as furnished, serviced residences by Heritage Collection New York, so tenants can move in with little more than a suitcase.\nThe location puts residents steps from Chelsea Market, the High Line and the Hudson River waterfront, with the 1 train and the 14th St hub close by. Stays are typically flexible, from one month up to a year, and rates move with the season.",
    amenities: ["Fully furnished apartments", "Utilities and internet included (reported)", "Monthly housekeeping (reported)", "Washer/dryer in some units"],
    maxBeds: 2,
    rentKind: "listed",
    units: [],
    verified: false,
    note: "没找到官方网站，资料只来自聚合站（StreetEasy、Apartments.com、ForRent 等），而且是过期信息：ForRent 写整栋已订满，价格区间和日期混乱，所以不放房源。约 5 户、4 层、1900 年建；2 居室、邮编 10011 是推断，设施来自挂牌描述，都没核实。"
  },
  {
    ...dt,
    slug: "mercedes-house",
    name: "Mercedes House",
    area: "Hell's Kitchen",
    address: "550 West 54th Street",
    zip: "10019",
    site: "https://www.mercedeshouseny.com",
    description:
      "A large glass-and-steel rental tower on the western edge of Hell's Kitchen, designed by Enrique Norten, with views toward the Hudson River. The building is a full-scale residential complex of roughly 860 apartments in studios, one-bedrooms and two-bedrooms.\nIt offers a quick connection to Midtown, Columbus Circle and the theater district. The leasing team currently runs a priority waitlist when nothing is open.",
    amenities: [],
    maxBeds: 2,
    rentKind: "listed",
    units: [],
    verified: true,
    note: "你给的地址 528 West 44th Street 查不到，Mercedes House 真实地址是 550 West 54th Street，不在下城，请确认。官网当前无可租房源（可加入 waitlist）。官网只列起租价：Studio $3,750；Alcove Studio $4,000；1 房 $4,400；1 房+Home Office $5,295；2 房 $5,850。费用：申请费 $20/人、首月租金、一个月押金。StreetEasy 显示有 2 房 $8,705，与官网不一致，没采用。官网没有设施、宠物、交通资料，所以设施为空。"
  },
  {
    ...dt,
    slug: "the-houston",
    name: "The Houston",
    area: "Lower East Side",
    address: "280 East Houston Street",
    zip: "10002",
    site: "https://thehoustonnyc.com",
    description:
      "A twelve-story mixed-income rental building that opened in 2025 on East Houston Street, where the East Village meets the Lower East Side. It has 157 apartments, from studios to two-bedrooms, with large windows, high ceilings and views reaching from the Midtown skyline to the East River.\nResidents share a rooftop lounge and terrace, a fitness center, and several lounge and work spaces. The J, M, Z and F trains at Delancey and Essex are a short walk away.",
    amenities: ["Rooftop sky lounge and terrace", "Indoor-outdoor fitness center", "Media lounge", "Coworking lounge", "Recreation room", "Bike room", "In-unit washer/dryer", "Laundry room", "Virtual doorman", "Resident storage", "Central A/C"],
    pets: "One dog up to 45 lbs at full growth; some breed restrictions (per CityRealty)",
    transit: "J/M/Z at Essex St-Delancey St and F at Delancey St",
    maxBeds: 2,
    rentKind: "listed",
    units: [],
    verified: false,
    note: "你只写了「The Houston」，我按下城的 280 East Houston Street 处理（2025 年新建，157 户），请确认是不是这栋。官网的房源页是动态加载，没读到，所以不放房源。宠物、交通、部分设施来自 CityRealty。StreetEasy 有 studio $4,550 的单条信息，没采用。"
  },
  {
    ...uws,
    slug: "two-waterline-square",
    name: "Two Waterline Square",
    area: "Upper West Side",
    address: "400 West 61st Street",
    zip: "10023",
    site: "https://www.windsorcommunities.com/properties/waterline-square/",
    description:
      "Two Waterline Square is a large riverside rental tower on Manhattan's Upper West Side, close to the Hudson River waterfront and Riverside Park. It belongs to the Waterline Square complex, whose three towers were designed by different architects around a shared green space.\nThe leasing office is in the building lobby on West 61st Street.",
    amenities: [],
    rentKind: "listed",
    units: [],
    verified: false,
    note: "它在上西区（West 61st），不是下城，所以放在 Upper West 组。官网（跳转到 windsorcommunities.com）对抓取返回 403，没有绕过，所以没有房源、设施、宠物、交通资料，户型上限也没填。地址来自 StreetEasy / CityRealty。Brownstoner 的挂牌写有入住费用：一个月押金、$500 搬入费、$1,000 可退搬入押金，仅供参考。"
  },
  {
    ...dt,
    slug: "pearl-and-pine",
    name: "Pearl & Pine",
    area: "Financial District",
    address: "180 Pearl Street",
    zip: "10005",
    site: "https://pearlandpinenyc.com",
    description:
      "Pearl & Pine is a high-rise rental in the Financial District at 180 Pearl Street, offering homes from studios up to three bedrooms. Some layouts include a home office.\nThe building's shared spaces are spread over ten connected floors, with spa and wellness areas, a rooftop pool and rooftop views. The neighborhood has many subway lines within reach, plus restaurants, rooftop bars and waterfront running paths.",
    amenities: ["Ten floors of shared amenity space", "Spa and wellness areas", "Rooftop pool", "Rooftop views", "Fitness center", "Roof deck", "In-unit washer/dryer"],
    transit: "Around 13 subway lines are nearby",
    maxBeds: 3,
    rentKind: "listed",
    units: [u("643", 3, 2, 11862), u("804", 2, 2, 8755), u("810", 1, 1, 4768), u("814", 1, 1, 4766), u("816", 1, 1, 4882), u("818", 1, 2, 7303), u("838", 1, 1, 4937), u("1106", 1, 1, 4987), u("1130", 2, 2, 8790), u("1304", 1, 1, 6954), u("1317", 3, 3, 12925), u("1345", 0, 1, 4834)],
    verified: true,
    note: "房源来自官网 pearlandpinenyc.com/availability（12 套）。官网没写面积、入住日期，也没说租金是否扣了优惠，所以按 listed 处理；第三方称租金不含费用。1345 是 Studio，计 0 房；810/814/816/838/1106 是 Junior 1 Bed，计 1 房；818 是 1 房+Home Office。宠物政策各来源互相矛盾，没填。设施前四项来自官网，后三项（健身、屋顶露台、户内洗烘）来自聚合站，没核实。"
  }
];
