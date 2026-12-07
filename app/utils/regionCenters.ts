/**
 * 各地区的中心坐标（纬度、经度），只用来把新访客的定位对到最近的地区。
 *
 * 临时内容：地区实体里目前没有坐标字段，先写在这里；地区加了坐标字段后改读接口，删掉这个文件。
 * 这里没有列出的地区不会被自动选中（访客仍可以在右上角手动选）。
 */
export const REGION_CENTERS: Record<string, [number, number]> = {
  "new-york": [40.7306, -73.9866],
  boston: [42.3601, -71.0589],
  "los-angeles": [34.0522, -118.2437],
  philadelphia: [39.9526, -75.1652],
  "washington-dc": [38.9072, -77.0369],
  chicago: [41.8781, -87.6298]
};

/** 离定位点多远以内才算“在这个地区”（公里）：覆盖都会区和周边通勤范围，再远就不替访客选 */
export const REGION_RADIUS_KM = 160;

/** 两点间的球面距离（公里） */
export function distanceKm(a: [number, number], b: [number, number]): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}
