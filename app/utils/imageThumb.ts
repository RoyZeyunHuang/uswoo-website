/** 支持缩图参数的图片域名（CMS 媒体库所在的阿里云 CDN） */
const THUMB_HOST = "https://uswoo-app-oss.uswoo.cn/";

/**
 * CMS 图片的缩略图地址（转成 WebP，只缩小不放大）。原图常有一两兆，小卡片里用不着。
 *
 * 用的是阿里云 CDN 的 image_process 参数：这个域名会忽略 OSS 的 x-oss-process，照样返回原图。
 * 参数里的逗号和斜杠不能转码，转码后 CDN 不认，也会返回原图。
 * 其他来源的图片、以及 SVG / GIF 原样返回。
 */
export function thumbUrl(url: string, width: number, quality = 80): string {
  if (!url.startsWith(THUMB_HOST) || !/\.(jpe?g|png|webp)$/i.test(url)) return url;
  return `${url}?image_process=resize,w_${width}/quality,q_${quality}/format,webp`;
}
