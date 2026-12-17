/**
 * 访客的地区选择：记在浏览器本地（不进服务端输出，整页仍可缓存）。
 *
 *  - 看过或选过某个地区：记下它，保留 3 天（每次再看或再选都重新计时）。之后打开不带地区的页面（/、/listings、/about …）时
 *    自动换到该地区的同一类页面，导航右上角显示的地区和页面内容始终一致。超过 3 天没来就当没记过。
 *  - 在右上角选了「全部地区」：记下 "all"，同样 3 天；期间不再自动换，也不提示。
 *  - 新访客（没记过或已过期）：请求浏览器定位，落在某个地区附近就替他选上并换过去，页面上提示「已为你切换到 X，不是？」，可以改选其他城市。
 *    拒绝、超时或离所有地区都远就什么也不做。没回答过权限弹窗的只问一次；已经允许过的，每次记忆过期后都会静默再取。
 *  - 记着地区、并且浏览器已经允许定位时，打开页面会静默比对一次：定位所在的地区和当前地区不一样，就提示「你好像在 X，需要切换吗？」。
 *    点叉关掉后，对这个城市 3 天内不再提示。没授权过定位的不会为此弹权限窗口。
 */
const REGION_KEY = "uswoo_region";
const REGION_AT_KEY = "uswoo_region_at";
const GEO_ASKED_KEY = "uswoo_region_geo";
const SKIP_KEY = "uswoo_region_skip";
const ALL = "all";
const SLUG = /^[a-z-]{2,40}$/;
/** 地区记忆和「不再提示」的保留时间 */
export const REGION_TTL_MS = 3 * 24 * 3600 * 1000;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    // 浏览器禁用了本地存储
    return null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 浏览器禁用了本地存储：这次的选择只在当前页面有效
  }
}
function remove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // 同上
  }
}

/** 记下的选择（地区标识，或 "all"）；没记过或已过期为 null。旧版本记下的没有时间，从现在起算 */
function storedChoice(): string | null {
  const value = read(REGION_KEY);
  if (!value) return null;
  const at = Number(read(REGION_AT_KEY));
  if (!at) {
    write(REGION_AT_KEY, String(Date.now()));
    return value;
  }
  if (Date.now() - at > REGION_TTL_MS) {
    remove(REGION_KEY);
    remove(REGION_AT_KEY);
    return null;
  }
  return value;
}

/** 记住的地区；没记过、已过期或选的是「全部地区」时为 null。只能在浏览器里调用 */
export function savedRegion(): string | null {
  const value = storedChoice();
  return value && value !== ALL && SLUG.test(value) ? value : null;
}
/** 记下访客的选择并重新计时；null 表示明确选了「全部地区」 */
export function saveRegion(slug: string | null) {
  write(REGION_KEY, slug && SLUG.test(slug) ? slug : ALL);
  write(REGION_AT_KEY, String(Date.now()));
}

/** 页面底部的地区提示：switched = 刚替新访客选了地区；conflict = 定位所在的地区和当前地区不一样 */
export interface RegionHint {
  kind: "switched" | "conflict";
  /** switched：已切换到的地区；conflict：建议切换到的地区 */
  slug: string;
}
export const useRegionHint = () => useState<RegionHint | null>("region-hint", () => null);

/** 访客关掉了「你好像在 X」的建议：记下 X，3 天内不再提示 */
export function skipRegionSuggestion(slug: string) {
  write(SKIP_KEY, `${slug}|${Date.now()}`);
}
function suggestionSkipped(slug: string): boolean {
  const [skipped, at] = (read(SKIP_KEY) ?? "").split("|");
  return skipped === slug && Date.now() - Number(at) < REGION_TTL_MS;
}

/**
 * 页面一打开（还没画出任何内容）就按记住的地区跳转的内联脚本，放在 <head> 里同步执行。
 * 为什么不能只靠 useRegionAutoSelect：服务端输出的永远是全站版，等页面脚本加载、挂载后再跳转，
 * 访客会先看到一屏全站版（比如房源页的城市筛选）再被换掉。这里在浏览器解析到 <head> 时就用 location.replace 跳走，
 * 全站版不会被画出来。只处理不带地区的汇总页，文章、详情页和已带地区的网址不动。
 * 读取的存储键、有效期和合法地区必须与上面的规则保持一致（没有时间的旧记录按有效处理，和 storedChoice 一致）。
 */
export function regionRedirectScript(slugs: string[]): string {
  // 汇总页路径 → 带地区的路径（{r} 换成地区）；中文版在 /zh 下，前缀由脚本自己拆出来
  const table = Object.fromEntries(REGIONAL_PAGES.map(page => [regionPath(page), regionPath(page, "{r}")]));
  const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
  return (
    `(function(){try{` +
    // CMS 编辑器里内嵌的预览不跳
    `if(window.self!==window.top)return;` +
    `var r=localStorage.getItem(${json(REGION_KEY)});` +
    `if(!r||${json(slugs)}.indexOf(r)<0)return;` +
    // 记忆过期了就不跳，交给页面脚本清掉并重新定位
    `var a=+localStorage.getItem(${json(REGION_AT_KEY)});` +
    `if(a&&Date.now()-a>${REGION_TTL_MS})return;` +
    `var p=location.pathname,z="";` +
    `if(p==="/zh"||p.indexOf("/zh/")===0){z="/zh";p=p.slice(3)||"/"}` +
    `if(p.length>1&&p.charAt(p.length-1)==="/")p=p.slice(0,-1);` +
    `var t=${json(table)}[p];` +
    `if(!t)return;` +
    `location.replace(z+t.replace("{r}",r)+location.search+location.hash)` +
    `}catch(e){}})()`
  );
}

type GeoPermission = "granted" | "denied" | "prompt" | "unknown";
/** 浏览器里定位权限的当前状态（不会弹窗）；浏览器不支持查询时是 unknown */
async function geoPermission(): Promise<GeoPermission> {
  try {
    return (await navigator.permissions.query({ name: "geolocation" })).state;
  } catch {
    return "unknown";
  }
}
function getPosition(): Promise<[number, number] | null> {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      position => resolve([position.coords.latitude, position.coords.longitude]),
      // 拒绝或取不到：当作没有位置
      () => resolve(null),
      { maximumAge: 3600_000, timeout: 10_000 }
    );
  });
}
const geoAvailable = () => "geolocation" in navigator && window.isSecureContext;

/** 在 app.vue 里调用一次：进站和每次站内跳转后，按上面的规则把访客带到他的地区 */
export function useRegionAutoSelect(regions: Ref<{ slug: string }[]>) {
  const route = useRoute();
  const router = useRouter();
  const localePath = useLocalePath();
  const recordLocation = useVisitLocation();
  const hint = useRegionHint();
  const known = (slug: string | null): slug is string => Boolean(slug) && regions.value.some(region => region.slug === slug);
  const routeRegion = () => (typeof route.params.region === "string" ? route.params.region : null);

  /** 当前是不带地区的汇总页时，它对应的页面类型；带地区的页面、文章、详情页等返回 null */
  const aggregatePage = () => (typeof route.params.region === "string" ? null : regionalPageOf(route.name));

  /** 换到该地区的同一类页面；当前不是汇总页就什么也不做，返回是否真的换了 */
  async function go(slug: string): Promise<boolean> {
    const page = aggregatePage();
    if (!page) return false;
    // replace：不在历史里留下汇总页，后退不会又被带回来
    await router.replace({ path: localePath(regionPath(page, slug)), query: route.query, hash: route.hash });
    return true;
  }

  /** 离定位点最近、且在半径以内的地区；没有就是 null */
  function nearest(here: [number, number]): string | null {
    let best: { slug: string; km: number } | null = null;
    for (const region of regions.value) {
      const center = REGION_CENTERS[region.slug];
      if (!center) continue;
      const km = distanceKm(here, center);
      if (km <= REGION_RADIUS_KM && (!best || km < best.km)) best = { slug: region.slug, km };
    }
    return best?.slug ?? null;
  }

  let locating = false;
  /** 没有（有效的）记忆：按定位选地区并提示 */
  async function locate() {
    if (locating || !geoAvailable()) return;
    locating = true;
    try {
      const permission = await geoPermission();
      // 拒绝过就不再问；没回答过的只问一次，免得每 3 天弹一次；已经允许的随时可以静默取
      if (permission === "denied" || (permission !== "granted" && read(GEO_ASKED_KEY))) return;
      if (permission !== "granted") write(GEO_ASKED_KEY, "1");
      const here = await getPosition();
      if (!here) return;
      const best = nearest(here);
      recordLocation(here[0], here[1], best);
      // 等定位的这段时间里访客可能已经自己选了
      if (!best || storedChoice()) return;
      saveRegion(best);
      // 换过去之后再显示提示：提示会在地区变化时自动收起
      if (await go(best)) hint.value = { kind: "switched", slug: best };
    } finally {
      locating = false;
    }
  }

  let checked = false;
  /** 有记忆（或网址里带着地区）：浏览器已经允许定位时静默比对一次，不一样就建议切换 */
  async function checkConflict() {
    const active = routeRegion() ?? savedRegion();
    if (checked || !active || !geoAvailable()) return;
    checked = true;
    // 没授权过的不为这个弹权限窗口
    if ((await geoPermission()) !== "granted") return;
    const here = await getPosition();
    if (!here) return;
    const best = nearest(here);
    if (!best || best === active || suggestionSkipped(best)) return;
    // 等定位的这段时间里访客可能已经换了地区
    if ((routeRegion() ?? savedRegion()) !== active) return;
    hint.value = { kind: "conflict", slug: best };
  }

  function apply() {
    // 内嵌在 CMS 编辑器里做预览时不动：编辑的是哪个地区由编辑器决定
    if (window.self !== window.top) return;
    const current = routeRegion();
    // 打开了某个地区的页面：记下它（同时重新计时）
    if (current && SLUG.test(current)) {
      saveRegion(current);
      return;
    }
    if (!aggregatePage()) return;
    const saved = savedRegion();
    if (known(saved)) void go(saved);
    else if (!storedChoice()) void locate();
  }

  onMounted(() => {
    apply();
    // 编辑器里的预览不是访客，不提示
    if (window.self === window.top) void checkConflict();
    watch(() => route.path, apply);
  });
}
