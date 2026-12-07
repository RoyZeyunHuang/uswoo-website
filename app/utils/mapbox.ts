/**
 * Mapbox GL 的按需加载与用到的那部分类型。全站的地图（房源页地图模式、楼盘页位置、城市指南）都用它。
 *
 * - 库从 Mapbox 官方 CDN 取，只在进入有地图的页面、地图组件挂载之后才加载，不进页面数据包。
 * - 公钥（pk.*）由公开接口 /settings 下发（`map.mapboxToken`），不写在这个公开仓库里；没有公钥时不显示地图。
 * - 只在浏览器里用（onMounted 之后）。
 */

export const MAPBOX_VERSION = "3.16.0";
const MAPBOX_JS = `https://api.mapbox.com/mapbox-gl-js/v${MAPBOX_VERSION}/mapbox-gl.js`;
const MAPBOX_CSS = `https://api.mapbox.com/mapbox-gl-js/v${MAPBOX_VERSION}/mapbox-gl.css`;
/** 底图：Mapbox 的浅色经典样式。经典样式的图层可以逐个改色（城市指南按 USWOO 配色重新上色） */
export const MAPBOX_STYLE = "mapbox://styles/mapbox/light-v11";

export type LngLat = [number, number];
export interface MbPoint {
  x: number;
  y: number;
}
export interface MbBounds {
  getWest(): number;
  getSouth(): number;
  getEast(): number;
  getNorth(): number;
}
export interface MbLayer {
  id: string;
  type: string;
  source?: string;
  filter?: unknown[];
  minzoom?: number;
  layout?: Record<string, unknown>;
  paint?: Record<string, unknown>;
}
export interface MbMap {
  on(type: string, listener: (event: never) => void): void;
  off(type: string, listener: (event: never) => void): void;
  remove(): void;
  resize(): void;
  getBounds(): MbBounds;
  getZoom(): number;
  fitBounds(bounds: [LngLat, LngLat], options?: Record<string, unknown>): void;
  easeTo(options: Record<string, unknown>): void;
  addControl(control: unknown, position?: string): void;
  getStyle(): { layers: MbLayer[] };
  setPaintProperty(layerId: string, name: string, value: unknown): void;
  setLayoutProperty(layerId: string, name: string, value: unknown): void;
  getContainer(): HTMLElement;
}
export interface MbMarker {
  setLngLat(lngLat: LngLat): MbMarker;
  addTo(map: MbMap): MbMarker;
  getElement(): HTMLElement;
  remove(): void;
}
export interface Mapbox {
  accessToken: string;
  supported?: () => boolean;
  Map: new (options: Record<string, unknown>) => MbMap;
  Marker: new (options?: { element?: HTMLElement; anchor?: string; offset?: [number, number]; color?: string }) => MbMarker;
  NavigationControl: new (options: { showCompass: boolean }) => unknown;
  AttributionControl: new (options: { compact: boolean }) => unknown;
}

const globalLib = () => (window as unknown as { mapboxgl?: Mapbox }).mapboxgl;
let libPromise: Promise<Mapbox> | null = null;

/** 加载 Mapbox GL 的脚本和样式表（全页共用一份） */
export function loadMapboxLib(): Promise<Mapbox> {
  const ready = globalLib();
  if (ready) return Promise.resolve(ready);
  if (!libPromise) {
    libPromise = new Promise<Mapbox>((resolve, reject) => {
      if (!document.querySelector(`link[href="${MAPBOX_CSS}"]`)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = MAPBOX_CSS;
        document.head.appendChild(link);
      }
      const script = document.createElement("script");
      script.src = MAPBOX_JS;
      script.async = true;
      script.onload = () => {
        const lib = globalLib();
        if (lib) resolve(lib);
        else reject(new Error("mapbox-gl"));
      };
      script.onerror = () => {
        // 允许下次进入页面时重试
        libPromise = null;
        script.remove();
        reject(new Error("mapbox-gl"));
      };
      document.head.appendChild(script);
    });
  }
  return libPromise;
}

/** 底图文字的语言：中文页面用简体中文地名，其余用英文 */
export const mapLanguage = (isZh: boolean) => (isZh ? "zh-Hans" : "en");

/** 地图上的价格：$3,450 */
export const mapPrice = (price: number | null | undefined) => (price ? `$${price.toLocaleString("en-US")}` : "");
