/**
 * 访客的地区选择：记在浏览器本地（不进服务端输出，整页仍可缓存）。
 *
 *  - 看过或选过某个地区：记下它。之后打开不带地区的页面（/、/listings、/about …）时自动换到该地区的同一类页面，
 *    导航右上角显示的地区和页面内容始终一致。
 *  - 在右上角选了「全部地区」：记下 "all"，不再自动换，也不再问定位。
 *  - 新访客（什么都没记）：请求一次浏览器定位，落在某个地区附近就替他选上并换过去；拒绝、超时或离所有地区都远就什么也不做。
 *    只问一次，问过就记下，不管结果如何都不再问。
 */
const REGION_KEY = "uswoo_region";
const GEO_ASKED_KEY = "uswoo_region_geo";
const ALL = "all";
const SLUG = /^[a-z-]{2,40}$/;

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

/** 记住的地区；没记过或选的是「全部地区」时为 null。只能在浏览器里调用 */
export function savedRegion(): string | null {
  const value = read(REGION_KEY);
  return value && value !== ALL && SLUG.test(value) ? value : null;
}
/** 记下访客的选择；null 表示明确选了「全部地区」 */
export function saveRegion(slug: string | null) {
  write(REGION_KEY, slug && SLUG.test(slug) ? slug : ALL);
}

/**
 * 页面一打开（还没画出任何内容）就按记住的地区跳转的内联脚本，放在 <head> 里同步执行。
 * 为什么不能只靠 useRegionAutoSelect：服务端输出的永远是全站版，等页面脚本加载、挂载后再跳转，
 * 访客会先看到一屏全站版（比如房源页的城市筛选）再被换掉。这里在浏览器解析到 <head> 时就用 location.replace 跳走，
 * 全站版不会被画出来。只处理不带地区的汇总页，文章、详情页和已带地区的网址不动。
 * 读取的存储键和合法地区必须与上面的规则保持一致。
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
    `var p=location.pathname,z="";` +
    `if(p==="/zh"||p.indexOf("/zh/")===0){z="/zh";p=p.slice(3)||"/"}` +
    `if(p.length>1&&p.charAt(p.length-1)==="/")p=p.slice(0,-1);` +
    `var t=${json(table)}[p];` +
    `if(!t)return;` +
    `location.replace(z+t.replace("{r}",r)+location.search+location.hash)` +
    `}catch(e){}})()`
  );
}

/** 在 app.vue 里调用一次：进站和每次站内跳转后，按上面的规则把访客带到他的地区 */
export function useRegionAutoSelect(regions: Ref<{ slug: string }[]>) {
  const route = useRoute();
  const router = useRouter();
  const localePath = useLocalePath();
  const recordLocation = useVisitLocation();
  const known = (slug: string | null): slug is string => Boolean(slug) && regions.value.some(region => region.slug === slug);

  /** 当前是不带地区的汇总页时，它对应的页面类型；带地区的页面、文章、详情页等返回 null */
  const aggregatePage = () => (typeof route.params.region === "string" ? null : regionalPageOf(route.name));

  function go(slug: string) {
    const page = aggregatePage();
    if (!page) return;
    // replace：不在历史里留下汇总页，后退不会又被带回来
    router.replace({ path: localePath(regionPath(page, slug)), query: route.query, hash: route.hash });
  }

  function locate() {
    if (read(GEO_ASKED_KEY) || !("geolocation" in navigator) || !window.isSecureContext) return;
    write(GEO_ASKED_KEY, "1");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const here: [number, number] = [position.coords.latitude, position.coords.longitude];
        let best: { slug: string; km: number } | null = null;
        for (const region of regions.value) {
          const center = REGION_CENTERS[region.slug];
          if (!center) continue;
          const km = distanceKm(here, center);
          if (km <= REGION_RADIUS_KM && (!best || km < best.km)) best = { slug: region.slug, km };
        }
        recordLocation(here[0], here[1], best?.slug ?? null);
        // 等定位的这段时间里访客可能已经自己选了
        if (!best || read(REGION_KEY)) return;
        saveRegion(best.slug);
        go(best.slug);
      },
      () => {
        // 拒绝或取不到：留在全站版
      },
      { maximumAge: 3600_000, timeout: 10_000 }
    );
  }

  function apply() {
    // 内嵌在 CMS 编辑器里做预览时不动：编辑的是哪个地区由编辑器决定
    if (window.self !== window.top) return;
    const current = typeof route.params.region === "string" ? route.params.region : null;
    // 打开了某个地区的页面：记下它
    if (current && SLUG.test(current)) {
      saveRegion(current);
      return;
    }
    if (!aggregatePage()) return;
    const saved = savedRegion();
    if (known(saved)) go(saved);
    else if (!read(REGION_KEY)) locate();
  }

  onMounted(() => {
    apply();
    watch(() => route.path, apply);
  });
}
