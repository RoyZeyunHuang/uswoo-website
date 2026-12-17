/** 支持缩图参数的图片域名（CMS 媒体库所在的阿里云 CDN） */
const THUMB_HOST = "https://uswoo-app-oss.uswoo.cn/";
/** 少量还没换成自有照片的占位图来自 Unsplash，它也支持按宽度取图 */
const UNSPLASH_HOST = "https://images.unsplash.com/";

/**
 * 图片的缩略图地址（转成 WebP，只缩小不放大）。原图常有一两兆，页面上用不着。
 *
 * 用的是阿里云 CDN 的 image_process 参数：这个域名会忽略 OSS 的 x-oss-process，照样返回原图。
 * 参数里的逗号和斜杠不能转码，转码后 CDN 不认，也会返回原图。
 * 其他来源的图片、以及 SVG / GIF 原样返回。地址末尾的 #cms= 标记（CMS 预览用来定位字段）保留。
 */
export function thumbUrl(source: string, width: number, quality = 80): string {
  const hashAt = source.indexOf("#");
  const url = hashAt < 0 ? source : source.slice(0, hashAt);
  const hash = hashAt < 0 ? "" : source.slice(hashAt);
  if (url.startsWith(THUMB_HOST) && /\.(jpe?g|png|webp)$/i.test(url)) {
    return `${url}?image_process=resize,w_${width}/quality,q_${quality}/format,webp${hash}`;
  }
  if (url.startsWith(UNSPLASH_HOST)) {
    const [path, query = ""] = url.split("?");
    const params = new URLSearchParams(query);
    params.set("w", String(width));
    params.set("q", String(quality));
    return `${path}?${params.toString()}${hash}`;
  }
  return source;
}

/** 垫在高清图下面的低清图：多数只有几百字节 */
export const lowUrl = (source: string) => thumbUrl(source, 48, 50);

/** 大图按屏幕宽度挑一档，手机不用下载电脑的尺寸；小图不需要（返回 undefined） */
const STEPS = [960, 1600, 2400];
export function thumbSrcset(source: string, maxWidth: number): string | undefined {
  if (maxWidth <= STEPS[0]! || thumbUrl(source, maxWidth) === source) return undefined;
  return [...STEPS.filter(width => width < maxWidth), maxWidth].map(width => `${thumbUrl(source, width)} ${width}w`).join(", ");
}

/**
 * 高清图到达之前的底图，直接写在 <img> 自己的背景上：低清图在上，扫光动画在下（低清图到了就盖住它）。
 * 样式见 base.css 的 .pimg。低清图取不到缩略图时（例如 SVG）只有扫光。
 */
const SWEEP = "linear-gradient(100deg, transparent 35%, rgba(255, 255, 255, 0.7) 50%, transparent 65%)";
export function placeholderStyle(source: string, fit: "cover" | "contain" = "cover", position = "50% 50%"): Record<string, string> {
  const low = lowUrl(source);
  const image = low && low !== source ? `url("${low.replace(/"/g, "%22")}")` : "none";
  return {
    "--pimg-pos": position,
    backgroundColor: "#ece9e5",
    backgroundImage: `${image}, ${SWEEP}`,
    backgroundSize: `${fit}, 200% 100%`,
    backgroundPosition: `${position}, 140% 0`,
    backgroundRepeat: "no-repeat"
  };
}
const PLACEHOLDER_PROPS = ["--pimg-pos", "background-color", "background-image", "background-size", "background-position", "background-repeat"];

/** 写在图片 onload 上：高清图一到就去掉模糊，见 base.css 的 .pimg / .pimg-in */
export const SHARPEN = "this.classList.replace('pimg','pimg-in')";

/** 图片真正能画出来之后再撤底图：load 时可能还没解码完，立刻撤掉会闪一下空白 */
export const whenPainted = (img: HTMLImageElement) => (img.decode ? img.decode().catch(() => undefined) : Promise.resolve());

/** 给直接输出的 HTML（文章正文、地图卡片）里的图片加上同样的「加载动画 → 低清 → 高清」；在页面上要再调 settleHtmlImages 收尾 */
export function progressiveHtml(html: string, maxWidth: number): string {
  return html.replace(/<img\b([^>]*?)\ssrc="([^"]+)"([^>]*)>/gi, (whole, before: string, src: string, after: string) => {
    if (/\s(?:style|class)=/i.test(before + after)) return whole;
    const source = src.replace(/&amp;/g, "&");
    const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    const style = Object.entries(placeholderStyle(source))
      .map(([key, value]) => `${key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}:${value}`)
      .join(";");
    return `<img${before} src="${escape(thumbUrl(source, maxWidth))}" data-original="${escape(source)}" class="pimg" onload="${SHARPEN}" style="${escape(style)}"${after}>`;
  });
}

/** 上面那些图片的收尾：加载完撤掉底图，缩略图取不到就换回原图 */
export function settleHtmlImages(root: ParentNode) {
  for (const img of root.querySelectorAll<HTMLImageElement>("img[data-original]")) {
    const original = img.dataset.original!;
    delete img.dataset.original;
    const finish = async () => {
      await whenPainted(img);
      img.classList.replace("pimg", "pimg-in");
      for (const name of PLACEHOLDER_PROPS) img.style.removeProperty(name);
    };
    const fallback = () => {
      if (img.getAttribute("src") === original) return void finish();
      img.src = original;
    };
    img.addEventListener("load", finish);
    img.addEventListener("error", fallback);
    if (img.complete) img.naturalWidth ? void finish() : fallback();
  }
}

/** 全屏查看的图片：按原始尺寸先占好位置（不放大到超过原图），低清图和高清图才会大小一致。样式见 listing-detail.css */
export const viewerSize = (media?: { width: number; height: number } | null): Record<string, string> | undefined =>
  media?.width && media.height ? { "--vw": `${media.width}px`, "--vr": String(media.width / media.height) } : undefined;
