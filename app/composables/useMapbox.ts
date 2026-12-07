import type { Mapbox } from "~/utils/mapbox";

let tokenPromise: Promise<string> | null = null;

/**
 * 取一个可以直接用的 Mapbox GL（已设好公钥）。公钥由 /settings 下发，全页只取一次。
 * 没有公钥、库加载失败或浏览器不支持 WebGL 时得到 null，调用方保留空白的地图框或显示提示，页面其余内容不受影响。
 * 要在 setup 里调用（用到 useApi），返回的函数在 onMounted 之后再调。
 */
export function useMapbox() {
  const api = useApi();
  return async function loadMapbox(): Promise<Mapbox | null> {
    if (!import.meta.client) return null;
    if (!tokenPromise) {
      tokenPromise = api<{ map?: { mapboxToken?: string } }>("/settings")
        .then(data => data.map?.mapboxToken ?? "")
        .catch(() => {
          tokenPromise = null;
          return "";
        });
    }
    const token = await tokenPromise;
    if (!token) return null;
    try {
      const lib = await loadMapboxLib();
      if (lib.supported && !lib.supported()) return null;
      lib.accessToken = token;
      return lib;
    } catch {
      return null;
    }
  };
}
