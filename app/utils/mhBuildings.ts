/**
 * 临时内容：曼哈顿中城与上西区楼盘资料（房源页归在 Manhattan / Upper West 两组），迁入 CMS 前先放在这里。
 * 格式和注意事项同 app/utils/licBuildings.ts：
 *  - `units` 是 2026-12-08 官网上看到的在租房源快照，会过期，上线前必须重新核对；这几栋官网都没给面积，所以都没有 sqft。
 *  - 没有 `units` 的楼盘：官网没有具体房源或页面是脚本加载的、被拦截，不是没有空房；不显示起租价。
 *  - `verified: false` = 没找到官网，描述和设施来自 CityRealty 等聚合站。
 *  - 图片没有放进来，封面用城市占位图。描述是改写的英文，中文翻译还没有。
 * 1440 Amsterdam Ave 和 Forten at Columbia 已经在 CMS 里（独家楼盘），这里不重复。
 */
import type { LicBuilding, LicUnit } from "./licBuildings";

const u = (unit: string, beds: number, baths: number, rent: number, sqft?: number, available?: string): LicUnit => ({ unit, beds, baths, rent, ...(sqft ? { sqft } : {}), ...(available ? { available } : {}) });

const mid = { state: "New York", areaGroup: "Manhattan" } as const;
const uws = { state: "New York", areaGroup: "Upper West" } as const;

export const MH_BUILDINGS: LicBuilding[] = [
  {
    ...mid,
    slug: "miramar",
    name: "Miramar (LOT21 / LOT9)",
    area: "Inwood",
    address: "405-407 West 206th Street",
    zip: "10034",
    site: "https://rentmiramar.com/",
    description:
      "Miramar is a large mixed-income rental community on the Harlem River at the northern tip of Manhattan, built on the site of a historic outdoor saltwater pool, with studios through three-bedrooms. It was developed by Taconic Partners, LMXD and MSquared, and about 40% of the homes are affordable through a lottery.\nThe site highlights roughly 85,000 sq ft of amenities, including three courtyard gardens and a roof area, and the building houses The People's Theatre. Inwood Hill Park is nearby.",
    amenities: ["85,000 sq ft of amenities", "Three courtyard gardens", "Roof area", "The People's Theatre in the building", "All-electric building"],
    transit: "1 and A subway lines; Metro-North University Heights",
    maxBeds: 3,
    rentKind: "listed",
    units: [u("713E", 0, 1, 2699), u("504E", 1, 1, 2825), u("810E", 1, 1, 2850), u("1216N", 1, 1, 3230), u("1206E", 1, 1, 3345), u("211E", 1, 1, 3375), u("1205E", 1, 1, 3450), u("807N", 2, 2, 3795), u("827N", 2, 2, 3800), u("1100E", 2, 2, 4495), u("707N", 2, 2, 4599)],
    verified: true,
    note: "「LOT21」「LOT9」在任何官网和搜索结果里都找不到，我按 Inwood 的 Miramar（唯一的曼岛 Miramar 租赁楼）处理，合成一栋，需确认是不是你要的那栋；它在 Inwood，不在中城。官网没有面积和入住日期，没有免租信息（让邮件咨询）。户数 698 来自开发商页面。"
  },
  {
    ...mid,
    slug: "lyra-nyc",
    name: "Lyra NYC",
    area: "Hudson Yards",
    address: "555 West 38th Street",
    zip: "10018",
    site: "https://www.lyranyc.com/",
    description:
      "Lyra is a Hudson Yards-area rental tower on West 38th Street offering studios, one- and two-bedroom homes, operated by Rockrose. It is marketed with an on-site cafe and a broad amenity floor.\nResidents get a fitness center, a sky lounge with catering kitchen, a game room with billiards, a co-working solarium, a squash court and a golf simulator. The site advertises up to one month free on select residences.",
    amenities: ["24-hour attended lobby", "Fitness center", "Sky lounge with catering kitchen", "Game room with billiards", "Resident lounge", "Solarium co-working space", "Squash court", "Golf simulator", "Pet washing room", "Valet services", "Bike and resident storage", "On-site cafe"],
    maxBeds: 2,
    rentKind: "listed",
    units: [u("3315", 0, 1, 4104), u("2312", 0, 1, 4300), u("3317", 1, 1, 5577), u("1601", 1, 1, 6190), u("2O3", 2, 2, 7895)],
    verified: true,
    note: "官网每套房源带不同优惠（1 个月免租 + 1 个月 OP、1.5 个月 OP 等，OP 官网没解释，可能是经纪费由房东付），租金是否已含优惠不明。官网没有面积、日期、年份、户数、宠物政策。房间号「2O3」是官网原样，可能是 203 的笔误。"
  },
  {
    ...mid,
    slug: "the-biltmore",
    name: "The Biltmore",
    area: "Theater District",
    address: "271 West 47th Street",
    zip: "10036",
    site: "https://www.greystar.com/the-biltmore-new-york-ny/p_18033",
    description:
      "The Biltmore is a Greystar-managed high-rise rental in the Theater District, a short distance from Times Square, Columbus Circle, Hudson Yards and Central Park. It offers renovated studios, one- and two-bedrooms plus penthouses.\nAmenities include a 24-hour fitness center with yoga studio, a landscaped rooftop terrace with skyline views, a billiards lounge and a catering kitchen with dining room.",
    amenities: ["24-hour doorman and concierge", "24-hour fitness center with yoga studio", "Landscaped rooftop terrace", "Billiards lounge", "Community dining room and catering kitchen", "Library", "Private conference rooms"],
    pets: "Pet friendly (no fees or restrictions listed)",
    maxBeds: 2,
    units: [],
    verified: true,
    note: "在 Theater District（Midtown West），不在上西区。官网写「联系社区咨询」，没有房源和租金。另收社区设施费 $125/月、水电管理费 $6.06/月。"
  },
  {
    ...mid,
    slug: "555ten",
    name: "555TEN",
    area: "Hell's Kitchen",
    address: "555 Tenth Avenue",
    zip: "10018",
    site: "https://555ten.com/",
    description:
      "555TEN is a 56-story glass rental tower at Tenth Avenue and 40th Street in Hell's Kitchen, developed by Extell, with loft, one-, two- and three-bedroom homes. Residents choose between a light Sunrise or dark Sunset finish scheme.\nAmenities include a rooftop pool and sundeck, an all-season rooftop club, a fitness center with an indoor saltwater lap pool, and a bowling alley and arcade.",
    amenities: ["Rooftop pool and sundeck with cabanas", "Rooftop club and bar with fireplace", "Fitness center with indoor saltwater lap pool", "Spin and boxing studio", "Bowling alley, arcade and children's playroom", "Covered outdoor dog park", "Bike service and storage", "24-hour doorman and concierge", "In-unit washer/dryer"],
    transit: "7 and A/C/E lines",
    maxBeds: 3,
    rentKind: "net",
    units: [u("51H (alcove studio)", 0, 1, 4600), u("26D", 1, 1, 5700), u("40I", 1, 1, 5990), u("43L", 1, 1, 6100), u("23A", 2, 2, 8495), u("43N", 2, 2, 9975)],
    verified: true,
    note: "官网写明价格是按立即入住计算的净租金。官网没有面积和入住日期，卫生间数除 Studio 外我按官网户型常规填的（1 居 1 卫、2 居 2 卫），需核实。官网版权页是 2019–2020，但房源内容看起来是实时的。"
  },
  {
    ...mid,
    slug: "mima",
    name: "MiMA",
    area: "Hell's Kitchen",
    address: "450 West 42nd Street",
    zip: "10036",
    site: "https://www.relatedrentals.com/apartment-rentals/new-york-city/midtown-manhattan/mima",
    description:
      "MiMA is a Related-run rental tower on West 42nd Street near Port Authority and Times Square, with a large amenity program of about 44,000 sq ft. Apartments have floor-to-ceiling windows, wood floors and kitchens with quartz counters and stainless appliances.\nAmenities include an Equinox-run fitness club, a heated pool, a golf simulator, a basketball court, an outdoor theater and terraces. The building is LEED Gold certified.",
    amenities: ["44,000 sq ft of amenities", "Fitness club by Equinox", "Heated swimming pool", "Golf simulator", "Basketball court", "Catering kitchen", "Children's playroom", "Game room", "BBQ and terraces", "Outdoor theater", "24/7 lobby and concierge", "Furnished apartments available"],
    pets: "Pet-friendly (no fees or restrictions listed)",
    transit: "Port Authority, Times Square, Bryant Park, Grand Central and Penn Station within reach",
    maxBeds: 2,
    rentKind: "listed",
    units: [u("Unit ID 31261", 1, 1, 6035, undefined, "Now"), u("Unit ID 31241", 1.5, 1.5, 6795, undefined, "Now"), u("Unit ID 31123", 2, 2, 8395, undefined, "Now"), u("Unit ID 31371", 2.5, 2, 11895, undefined, "Now")],
    verified: true,
    note: "房间号是官网的内部 Unit ID，不是真实门牌号；价格没有货币符号，按每月美元处理。官网另有「部分房源最多免 1 个月 OP」优惠。没有面积，没有 Studio。户数各来源不一致（500–934），未写入。"
  },
  {
    ...mid,
    slug: "the-ellery",
    name: "The Ellery",
    area: "Hell's Kitchen",
    address: "312 West 43rd Street",
    zip: "10036",
    site: "https://theellerynyc.com/",
    description:
      "The Ellery is a roughly 33-story rental tower at 312 West 43rd Street, between Hell's Kitchen and Hudson Yards. Its site presents it as a calm, wellness-minded residence with studio to two-bedroom homes.\nAmenities center on a 40-foot outdoor pool, a spa floor with steam room and sauna, a gym with Peloton bikes, coworking spaces, and a rooftop sun room with a fireplace and Hudson River views.",
    amenities: ["24-hour attended lobby", "Gym with Peloton bikes", "Training and yoga studios", "Steam room and sauna", "Relaxation rooms", "Coworking spaces and boardroom", "Lounge and games room", "Garden with grilling terrace", "40-foot outdoor pool with cabanas", "Private dining room", "Sun room with fireplace"],
    transit: "8th Ave/44th St (A, C, E, 1, 2, 3, N, Q, R, S, 7 nearby); 6th Ave B, D, F, M",
    maxBeds: 1,
    rentKind: "net",
    units: [u("312-12B", 1, 1, 6250), u("312-06H", 1, 1, 6350), u("312-08A", 1, 1, 6650)],
    verified: true,
    note: "在 Hell's Kitchen（Midtown West），不在上西区。官网写明价格是净租金（以工具提取为准）。官网只列了 3 套，聚合站有约 10 套（$4,600–10,350），所以官网列表可能不全。官网没有面积和日期，户型 PDF 在 /uploads/application/files/ 下。"
  },
  {
    ...mid,
    slug: "the-maybury",
    name: "The Maybury",
    area: "Hudson Yards",
    address: "550 Tenth Avenue",
    zip: "10018",
    site: "https://themaybury.com",
    description:
      "The Maybury is a roughly 46 to 47-story rental tower at 550 Tenth Avenue in Hudson Yards, developed by Gotham Organization and designed by Handel Architects. It offers studio to two-bedroom residences.\nAmenities include a rooftop terrace, a 46th-floor cocktail lounge, a fitness club and yoga studio, co-working space and pet services.",
    amenities: ["Attended lobby and concierge", "Rooftop terrace", "46th-floor cocktail lounge", "Fitness center", "Yoga studio", "Co-working and business center", "Sun deck", "Bike room", "Resident storage", "Pet services"],
    maxBeds: 2,
    units: [],
    verified: false,
    note: "官网是脚本页，什么都没读到；描述、设施来自 CityRealty、Zumper 等聚合站，没有房源和租金。年份（2024）、户数（453，含 28 套微型户）来自聚合站，未写入。"
  },
  {
    ...uws,
    slug: "enclave-at-the-cathedral",
    name: "Enclave at the Cathedral",
    area: "Morningside Heights",
    address: "400 West 113th Street",
    zip: "10025",
    site: "https://www.brodsky.com/rentals/morningside/enclave",
    description:
      "Enclave at the Cathedral is a pair of rental towers on the grounds of the Cathedral of Saint John the Divine in Morningside Heights, close to Columbia University and Barnard College, owned and managed by The Brodsky Organization. The design aims to feel communal while respecting its historic surroundings.\nResidents get landscaped outdoor space, a sculpture garden, an art gallery and a city-view roof deck, along with a fitness center, game room and screening room.",
    amenities: ["Art gallery", "City-view roof deck", "Fitness center", "Game room", "Private event space", "Sculpture garden", "Landscaped outdoor space", "Parking garage", "Screening room", "24-hour doorman"],
    transit: "1, 2, 3, A, B, C, D",
    maxBeds: 2,
    rentKind: "listed",
    units: [u("714", 2, 1, 6309, undefined, "Now")],
    verified: true,
    note: "官网只列了 1 套（714，官网写最多免 1.5 个月，租金旁有未解释的星号）。另收每人每月 $50 的设施费。官网没有面积、年份、宠物政策；户数 430 来自搜索摘要。"
  },
  {
    ...uws,
    slug: "hotel-99",
    name: "Hotel 99",
    area: "Upper West Side",
    address: "244 West 99th Street",
    zip: "10025",
    site: "https://www.hotel99.com",
    description:
      "Hotel 99 is an extended-stay hotel on West 99th Street on the Upper West Side that markets fully furnished studios near Columbia University to students seeking longer stays. Room types include shared-bathroom rooms with kitchenettes, studios, deluxe and premium rooms, and a family room.\nThe building has a 24/7 front desk and security, an elevator, a laundry room, a lounge and dining room, and three common kitchens.",
    amenities: ["24/7 front desk and security", "Elevator", "Laundry room", "Lounge and dining room", "Three common kitchens"],
    maxBeds: 0,
    units: [],
    verified: true,
    note: "这是长住型酒店（提供带家具的长租 Studio），不是普通租赁楼，官网只有按日期订房的搜索，没有月租价格和照片。建议先不要作为租赁楼盘对外展示。"
  },
  {
    ...uws,
    slug: "850-west-end-avenue",
    name: "850 West End Apartments",
    area: "Upper West Side",
    address: "850 West End Avenue",
    zip: "10025",
    description:
      "850 West End Avenue is a pre-war residential building on the Upper West Side, in the Riverside-West End historic district. It has a doorman and concierge, a live-in superintendent, a package room, a lounge and media room, plus a courtyard and roof deck.",
    amenities: ["Doorman and concierge", "Live-in superintendent", "Package room", "Lounge", "Media room", "Courtyard", "Roof deck", "Elevator"],
    units: [],
    verified: false,
    note: "没找到官网（850westend.com 证书过期），所有内容来自 CityRealty，没有房源。年份、户数各来源不一致，未写入。"
  },
  {
    ...uws,
    slug: "the-greystone",
    name: "The Greystone",
    area: "Upper West Side",
    address: "212 West 91st Street",
    description:
      "The Greystone is a large Upper West Side rental on West 91st Street, a pre-war elevator building of about 14 stories with a full-time doorman, a 24-hour lobby and a live-in superintendent.\nAmenities include a fitness center, a rooftop with tenant garden and grills, and a resident lounge with ping pong and pool.",
    amenities: ["Full-time doorman", "24-hour lobby", "Fitness center", "Rooftop deck with grills and tenant garden", "Resident lounge", "Screening room", "Party room", "Bike room", "Laundry room", "Valet parking"],
    pets: "Pet-friendly (no details)",
    transit: "1/2/3 at Broadway and 95th; B/C at Central Park West and 88th",
    maxBeds: 2,
    units: [],
    verified: false,
    note: "greystonerentals.com 似乎是它的官网，但页面没写楼名也没写地址，户型表前后矛盾（Studio 1250 sf、2 居 550 sf），不能确认；内容主要来自 CityRealty。聚合站只有 1 套 Studio（408，$3,176），各平台价格差异很大，没放。年份各来源不一致，未写入。"
  },
  {
    ...uws,
    slug: "1080-amsterdam",
    name: "1080 Amsterdam",
    area: "Morningside Heights",
    address: "1080 Amsterdam Avenue",
    zip: "10025",
    description:
      "1080 Amsterdam is a roughly 20-story pre-war rental on Amsterdam Avenue in Morningside Heights, near Columbia. Listings describe a doorman, a gym, a bike room, on-site laundry and a live-in super.",
    amenities: ["Doorman", "Gym", "Bike room", "On-site laundry", "Live-in super"],
    pets: "Pets allowed (no details)",
    units: [],
    verified: false,
    note: "没有官网（1080amsterdam.com 只跳转到 Stonehenge 的网站，没有楼盘页），所有内容来自 StreetEasy 和 Compass 搜索摘要，可靠度很低。摘要里有几条房源，可能已过期，没放。"
  },
  {
    ...mid,
    slug: "sunrose-tower",
    name: "Sunrose Tower",
    area: "Harlem",
    address: "620 West 153rd Street",
    zip: "10031",
    site: "https://sunrosetower.com",
    description:
      "Sunrose Tower is a 28-story luxury rental tower in Harlem's Sugar Hill with 360-degree views. Homes have in-unit washer/dryer, dishwasher, quartz counters, light oak cabinetry and wide-plank floors, and select units have Hudson River views and private outdoor space.\nBuilding amenities include a concierge and daytime doorman, a 28th-floor roof deck, a third-floor terrace, a children's playground and a self-park garage, plus co-working spaces, a lounge, a fitness center and a pet spa.",
    amenities: ["Concierge and daytime doorman", "Double-height glass lobby", "28th-floor roof deck", "3rd-floor terrace", "Children's playground", "Self-park garage", "Indoor and outdoor co-working", "Tenant lounge", "Fitness center", "Pet spa", "Package room", "Bike room", "In-unit washer/dryer"],
    maxBeds: 3,
    units: [],
    verified: true,
    note: "在 Harlem（Sugar Hill），不在上西区，我归在 Manhattan 组。官网只有各户型起租价（Studio $3,250、1 居 $3,800、2 居 $4,750、3 居 $5,250），没有具体房源；页面没标日期，价格可能过期。宠物政策各平台说法不一。"
  }
];
