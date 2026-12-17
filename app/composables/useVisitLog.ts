import type { VisitInput, VisitLocationInput } from "~~/shared/types/api";

/**
 * 访问记录：供市场分析使用，后端保留 24 个月。保存什么、保存多久写在《隐私政策》（app/utils/legalDocs.ts）里，
 * 改这里发送的内容时要同步改那边。不写 Cookie 或本地存储，也不给访客编号。
 * 只在浏览器里发；发不出去不影响浏览，所以不等结果、不报错。
 */
const post = (api: ReturnType<typeof useApi>, path: string, body: VisitInput | VisitLocationInput) =>
  // keepalive：访客马上离开页面时请求也能发完
  void api<unknown>(path, { method: "POST", body: { ...body }, keepalive: true }).catch(() => {});

const sourceEnv = () => (useRuntimeConfig().public.deployEnv === "production" ? ("production" as const) : ("staging" as const));

/** 在 app.vue 里调用一次：进站和每次站内跳转各记一条 */
export function useVisitLog() {
  const api = useApi();
  const route = useRoute();
  const { isZh } = useTx();
  const env = sourceEnv();

  function record() {
    // CMS 编辑器里内嵌的预览不是访客
    if (window.self !== window.top || route.path.includes("/cms-preview")) return;
    const region = typeof route.params.region === "string" ? route.params.region : "";
    post(api, "/visits", { sourcePath: route.path, sourceEnv: env, locale: isZh.value ? "zh" : "en", ...(region ? { region } : {}) });
  }

  onMounted(() => {
    let timer = 0;
    // 等一秒再记：首页会自动换到访客的地区（/ → /boston），只记最后停留的那一页
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(record, 1000);
    };
    schedule();
    watch(() => route.path, schedule);
  });
}

/**
 * 访客允许定位之后记一条大致位置。坐标在浏览器里就取到小数点后两位（约 1 公里），精确坐标不离开访客的设备。
 * 要在页面脚本的第一个 await 之前调用，返回的函数可以稍后再用。
 */
export function useVisitLocation() {
  const api = useApi();
  const { isZh } = useTx();
  const env = sourceEnv();
  const coarse = (value: number) => Math.round(value * 100) / 100;
  return (lat: number, lng: number, region: string | null) =>
    post(api, "/visit-locations", { lat: coarse(lat), lng: coarse(lng), sourceEnv: env, locale: isZh.value ? "zh" : "en", ...(region ? { region } : {}) });
}
