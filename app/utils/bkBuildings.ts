/**
 * 临时内容：Brooklyn 楼盘资料（房源页归在 Brooklyn 一组），迁入 CMS 前先放在这里。格式和注意事项同 app/utils/licBuildings.ts：
 *  - `units` 是 2026-12-08 官网上看到的在租房源快照，会过期，上线前必须重新核对；这几栋的官网都没给面积，所以都没有 sqft。
 *  - 没有 `units` 的楼盘：官网没有具体房源（只有户型起租价、「价格即将公布」或页面被拦截），不是没有空房；不显示起租价。
 *  - 图片没有放进来，封面用城市占位图。描述是改写的英文，中文翻译还没有。
 */
import type { LicBuilding, LicUnit } from "./licBuildings";

const u = (unit: string, beds: number, baths: number, rent: number, sqft?: number, available?: string): LicUnit => ({ unit, beds, baths, rent, ...(sqft ? { sqft } : {}), ...(available ? { available } : {}) });

const base = { state: "New York", areaGroup: "Brooklyn" } as const;

export const BK_BUILDINGS: LicBuilding[] = [
  {
    ...base,
    slug: "dwtn",
    name: "DWTN",
    area: "Downtown Brooklyn",
    address: "67 Prince Street",
    site: "https://dwtnbk.com",
    description:
      "DWTN is a 34-story Downtown Brooklyn building made up of two glass towers, designed by Aufgang Architects with interiors by Chris Shao Studio. Its design centers on calm interiors and city views.\nThe amenities span more than 50,000 sq ft indoors and outdoors, including a lobby courtyard garden, two rooftop terraces and a 32nd-floor Sky Club. The building sits close to DUMBO, Clinton Hill and Brooklyn Heights.",
    amenities: ["Lobby courtyard garden", "Two landscaped rooftop terraces", "Lobby fireplace lounge", "Fitness center", "Co-working suite and lounge", "Media and gaming lounge with billiards", "32nd-floor Sky Club with library lounge and bar"],
    pets: "Pet friendly (no policy details published)",
    maxBeds: 1,
    rentKind: "listed",
    units: [u("2109", 1, 1, 4769), u("1904", 1, 1, 4800), u("12104", 1, 1, 4820), u("12310", 1, 1, 4850), u("706", 1, 1, 4895), u("2108", 1, 1, 5075), u("2302", 1, 1, 5075), u("3008", 1, 1, 5350), u("3004", 1, 1, 5575)],
    verified: true,
    note: "官网只列了一居室，没有面积和入住日期；官网没写免租（让联系 Corcoran 问优惠）。总户数、年份各来源不一致，未写入。官网图片可能是渲染图。"
  },
  {
    ...base,
    slug: "house-55",
    name: "House 55",
    area: "Downtown Brooklyn",
    address: "55 Willoughby Street",
    zip: "11201",
    site: "https://house55.com",
    description:
      "House 55 is a 43-story full-service rental tower at 55 Willoughby Street offering unfurnished studio, one- and two-bedroom homes. Residences are designed for working from home, with floor-to-ceiling windows, wide-plank floors, in-unit Bosch washer/dryer and central heat and air.\nTwo full floors of top-level and rooftop amenities cover fitness, coworking and social space, including a Great Room with fireplaces, a catering-kitchen dining room, a game room and a rooftop sundeck with dining cabanas. A 24-hour attended lobby serves the building, a short walk from Jay Street-MetroTech.",
    amenities: ["24-hour attended lobby", "Rooftop lounge and sundeck", "Outdoor kitchen and dining cabanas", "42nd-floor Great Room with fireplaces", "Dining room with catering kitchen", "Co-working lounge", "Game room with arcade", "Fitness center", "Package room", "Bicycle storage", "In-unit Bosch washer/dryer"],
    pets: "Pet friendly (no size or fee details)",
    transit: "Jay Street-MetroTech (A, C, F, N, R) about 1 min; Hoyt Street (2, 3) about 3 min; DeKalb Ave (B, D) about 4 min",
    maxBeds: 2,
    rentKind: "listed",
    units: [
      u("2E", 0, 1, 4340),
      u("34F", 1, 1, 5030), u("37E", 1, 1, 5100), u("22B", 1, 1, 5310), u("38E", 1, 1, 5370), u("39E", 1, 1, 5385), u("40D", 1, 1, 5380), u("39F", 1, 1, 5400), u("40F", 1, 1, 5400), u("32C", 1, 1, 5475), u("34C", 1, 1, 5495), u("41D", 1, 1, 5545), u("41E", 1, 1, 5565), u("36C", 1, 1, 5570), u("31B", 1, 1, 5570), u("32B", 1, 1, 5585), u("18G", 1, 1, 5600), u("41F", 1, 1, 5615), u("21G", 1, 1, 5645), u("22G", 1, 1, 5660), u("40C", 1, 1, 5845), u("38B", 1, 1, 5875), u("38C", 1, 1, 5815), u("41C", 1, 1, 5995), u("37G", 1, 1, 5995)
    ],
    verified: true,
    note: "官网房源列表只有房间号、卧室数和租金，没有卫生间数、面积和日期，卫生间数我按 1 填的（官网没写，需核实）。官网链接了一份费用披露 PDF，租金可能不含费用，没有读。官网没写免租；聚合站说过 18 个月租约免 3 个月，未证实。"
  },
  {
    ...base,
    slug: "89-dekalb-ave",
    name: "89 DeKalb Ave",
    area: "Fort Greene",
    address: "89 DeKalb Avenue",
    description:
      "Eighty Nine DeKalb is a 30-story rental tower at the nexus of Fort Greene and Downtown Brooklyn, managed by Bozzuto, with studio, one- and two-bedroom homes. Homes have floor-to-ceiling windows, 10 to 16 foot ceilings, in-home washer/dryer and all-electric appliances.\nSmart-home features include keyless entry and self-tinting glass. Amenities include terraces with grills, a fitness center and yoga studio, a screening room, a podcast studio, a coworking lounge and a 24/7 attended lobby.",
    amenities: ["North and South terraces with grills", "Fitness center", "Yoga and fitness studio", "Reservable screening room", "Podcast studio", "Lounge and dining room with pool table", "Glass-enclosed library", "Coworking lounge", "Pet spa", "24/7 attended lobby", "Keyless entry and smart-home features", "In-unit washer/dryer"],
    maxBeds: 2,
    units: [],
    verified: false,
    note: "官网 eightyninedekalb.com 返回 403（没有绕过），Bozzuto 页面的户型是脚本加载的，没有房源。管理方页面说最多免 2.5 个月，并称是租金稳定户型（含 98 套中等收入户），说法与聚合站不一致，需核实。聚合站的房源已过期，不采用。"
  },
  {
    ...base,
    slug: "society-brooklyn",
    name: "Society Brooklyn at Degraw",
    area: "Gowanus",
    address: "500 Degraw Street",
    site: "https://societybrooklyn.com",
    description:
      "Society Brooklyn is a two-tower rental community at the meeting point of Gowanus, Carroll Gardens and Park Slope. The 500 Degraw tower rises 21 stories with studio to two-bedroom homes featuring large windows and in-unit washer/dryers.\nAmenities include a pool, lounge, grill terrace, fitness and coworking spaces. The official site offers up to 3 months free on select residences, with net rent reflecting the concession.",
    amenities: ["Outdoor pool", "Lounge", "Grill terrace", "Rooftop terrace", "Fitness center", "Coworking lounge", "Recreation room", "Children's playroom", "Package lockers", "Bike storage", "In-unit washer/dryer"],
    maxBeds: 2,
    units: [],
    verified: true,
    note: "官网读到首页，房源和设施子页打不开，没有房源。官网写最多免 3 个月，标的是净租金。宠物、年份、户数官网都没写。"
  },
  {
    ...base,
    slug: "the-brooklyn-tower",
    name: "The Brooklyn Tower",
    area: "Downtown Brooklyn",
    address: "55 Fleet Street",
    zip: "11201",
    site: "https://www.brooklyntowerrentals.com/",
    description:
      "The Brooklyn Tower is a supertall tower rooted in the landmarked Dime Savings Bank, with 278 luxury rental residences from studios to three-bedrooms on the lower and middle floors, developed by Silverstein Properties. Residences have floor-to-ceiling windows, white oak floors and Miele kitchens with Bosch washer/dryers.\nResidents get a large Life Time athletic club with spa and studios, a residents-only Sky Park on the 66th floor, rooftop pools, sundecks, a double-height lounge, a coworking library, a screening room and a playroom. The building lists access to 14 subway lines.",
    amenities: ["Life Time athletic club with spa", "LifeCafe", "Sky Park on the 66th floor", "Rooftop pools and whirlpool", "Sundecks", "Double-height lounge with shuffleboard and bar", "Outdoor grills and fire pit", "Coworking library", "Screening room", "Billiards", "Playroom"],
    transit: "Access to 14 subway lines",
    maxBeds: 3,
    rentKind: "net",
    units: [u("16J", 0, 1, 3680), u("11K", 0, 1, 3730), u("31A", 0, 1, 3790), u("27H", 0, 1, 3900), u("15B", 0, 1, 4200), u("38H", 1, 1, 4970), u("52G", 1, 1, 5075), u("25G", 2, 2, 7565), u("18G", 2, 2, 8010)],
    verified: true,
    note: "官网标的是净租金（免租额度未写明，可能变动）。官网没有面积和入住日期。这是租赁楼层，thebrooklyntower.com 是另外销售的 condo 部分。聚合站的租金与官网不一致。另收申请费 $20。"
  },
  {
    ...base,
    slug: "the-arcadian",
    name: "The Arcadian",
    area: "Crown Heights",
    address: "975 Nostrand Avenue",
    zip: "11225",
    site: "https://thearcadianbk.com",
    description:
      "The Arcadian is a residential building on Nostrand Avenue in Crown Heights, close to Prospect Park, the Brooklyn Museum and the Grand Army Plaza greenmarket, with studio, one-, two- and three-bedroom homes.\nThe building is arranged around a landscaped courtyard with multi-tiered gardens, and has a lounge, an attended lobby and a children's playroom, plus a sport court, coworking and game rooms, a library, a karaoke room and a maker space.",
    amenities: ["Central courtyard and community garden", "Sport court", "Fitness room", "Resident lounge", "Rooftop grills", "Coworking space", "Game room", "Library", "Karaoke room", "Maker space", "Children's playroom", "Pet spa and dog run", "Attended lobby", "Bike storage", "Below-grade parking"],
    maxBeds: 3,
    units: [],
    verified: true,
    note: "官网的房源页只是网站模板的占位内容（写着 Seattle），不是真实数据，没有房源和租金。聚合站说其中有租金稳定户型（Housing Connect 摇号），官网未证实。"
  },
  {
    ...base,
    slug: "the-rocklyn",
    name: "The Rocklyn",
    area: "Downtown Brooklyn",
    address: "20 Rockwell Place",
    zip: "11201",
    site: "https://therocklyn.com",
    description:
      "The Rocklyn is a 40-story rental tower at the border of Downtown Brooklyn and Fort Greene, marketed with about 55,000 sq ft of amenity space, topped by the Sky House clubhouse on the 40th floor with a fireside lounge, terraces and skyline views.\nTwo club levels hold play, wellness and gathering areas, and there is a dedicated work wing and a hospitality-staffed reception level. Homes have floor-to-ceiling windows, white oak flooring, quartz kitchens and in-unit laundry in most units; some have balconies or terraces.",
    amenities: ["Sky House clubhouse on the 40th floor with terraces", "Two club levels with play and wellness spaces", "Work wing", "Reception level with hospitality team", "Resident programming", "In-unit laundry (most units)", "Balconies and terraces (select units)"],
    pets: "Max 2 pets, $500 one-time fee per pet, no monthly pet rent; restricted breeds apply",
    maxBeds: 2,
    rentKind: "listed",
    units: [u("1816", 1, 1, 4350), u("1312", 1, 1, 4466), u("2314", 1, 1, 5064), u("1815", 2, 2, 6193), u("2723", 2, 1, 6237), u("1324", 2, 2, 6705), u("1924", 2, 2, 7626), u("PH3808", 2, 2, 8653)],
    verified: true,
    note: "官网大多数房源标「免 2 个月」，租金是底租、没扣免租（条款未读）。1924 是转租（lease reassignment）。官网没有面积和入住日期，现在没有 Studio。"
  },
  {
    ...base,
    slug: "the-fleet",
    name: "The Fleet (Tower C & E)",
    area: "Downtown Brooklyn",
    address: "165 Willoughby Street",
    zip: "11201",
    description:
      "The Fleet is a newly built rental complex in Downtown Brooklyn at the crossroads with Fort Greene, Boerum Hill and Brooklyn Heights, with studio through three-bedroom homes across several towers.\nThe site highlights an attended lobby with a virtual doorman, a rooftop pool, a residents' dining room with chef's kitchen, a coworking lounge and game and VR rooms, with more than 20 amenities claimed in total.",
    amenities: ["Attended lobby", "Rooftop pool", "Outdoor jacuzzi and sun deck", "Residents' dining room with chef's kitchen", "Coworking lounge", "Game room", "VR and gaming room", "Fitness center", "Yoga studio", "Package room", "Bike storage"],
    transit: "Site says 11 subway lines nearby",
    maxBeds: 3,
    units: [],
    verified: false,
    note: "官网没有区分 Tower C 和 Tower E，所以这里合成一栋。官网域名 thefleetbk.com 是搜出来的，不能确认就是官方站。官网只有各户型起租价（Studio $3,561、1 居 $4,125、2 居 $5,406–5,710、3 居 $7,471），没有具体房源，未写入页面。设施里一部分来自经纪人页面，可能是渲染图。"
  },
  {
    ...base,
    slug: "maxwell-dtbk",
    name: "Maxwell DTBK",
    area: "Downtown Brooklyn",
    address: "111 Willoughby Street",
    site: "https://maxwellbrooklyn.com",
    description:
      "Maxwell is a 40-story mixed-use tower in the heart of Downtown Brooklyn with 227 studio, one- and two-bedroom residences. Homes have in-unit washers and dryers and wood flooring.\nBuilding amenities include a rooftop terrace, fitness room, yoga and dance studio, concierge, package lockers and a bike room. The building is described as pet-friendly.",
    amenities: ["Rooftop terrace", "Fitness room", "Yoga and dance studio", "In-unit washer/dryer", "Concierge", "Package lockers", "Bike storage room"],
    pets: "Pet-friendly (no fees or restrictions published)",
    maxBeds: 2,
    units: [],
    verified: true,
    note: "官网有 7 种户型的面积（Studio 448–453、1 居 492–661、2 居 673 sq ft），但所有价格都写「PRICE COMING SOON」，没有具体房源和租金，所以没放。官网写 1 个月免租（12 个月以上租约）。街道地址来自新闻稿，官网首页没写。"
  }
];
