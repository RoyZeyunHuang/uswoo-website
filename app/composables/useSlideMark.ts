import type { Ref } from "vue";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 选中样式的颜色、圆角：下一页没有选中项时，收起的标记还要用它 */
  color: string;
  radius: string;
}

/**
 * 每个标记上一次所在的位置，以及记下它时已经要去的网址。换页时组件会重新挂载，记在模块里才能从旧位置滑到新位置；
 * 只在紧接着的这一页用（中间去过别的页面就不滑了，比如从波士顿的联系页去了别处再回到纽约的联系页）
 */
const last = new Map<string, { box: Box | null; path: string }>();

/**
 * 选中项的滑动标记：导航的粉色下划线、联系页城市的黑色底块。
 *
 * 换页、换语言、换地区时整个组件会重新挂载，选中项的样式本来是“一下子跳过去”的。这里在挂载时临时放一个
 * 和选中样式一样的块，从上一次的位置滑到新的选中项（上一次没有选中项时从中间展开，这一次没有时在原处收起），
 * 滑完就拿掉，平时显示的仍是选中项自己的样式。滑动期间容器带 `is-sliding`，样式表在这时隐藏选中项自己的样式。
 *
 * - `underline`：取选中项下边框的颜色和粗细；`fill`：取它的背景色和圆角。
 * - 只在浏览器里、挂载之后运行；访客设置了减少动态效果时不滑。
 */
export function useSlideMark(options: { key: string; container: Ref<HTMLElement | null>; active: string; kind: "underline" | "fill" }) {
  const { key, container, active, kind } = options;

  function measure(): Box | null {
    const box = container.value;
    const target = box?.querySelector<HTMLElement>(active);
    if (!box || !target) return null;
    const outer = box.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    if (!rect.width) return null;
    const x = rect.left - outer.left + box.scrollLeft;
    const y = rect.top - outer.top + box.scrollTop;
    const style = getComputedStyle(target);
    if (kind === "fill") return { x, y, w: rect.width, h: rect.height, color: style.backgroundColor, radius: style.borderRadius };
    const line = parseFloat(style.borderBottomWidth) || 1;
    return { x, y: y + rect.height - line, w: rect.width, h: line, color: style.borderBottomColor, radius: "0" };
  }

  onMounted(() => {
    const box = container.value;
    // 打开网站后的第一页没有“上一次”，不做动画
    const before = last.get(key);
    const from = before?.box ?? null;
    const to = measure();
    last.set(key, { box: to, path: location.pathname });
    if (!before || before.path !== location.pathname || !box || (!from && !to) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (from && to && Math.abs(from.x - to.x) < 1 && Math.abs(from.y - to.y) < 1 && Math.abs(from.w - to.w) < 1) return;

    const mark = document.createElement("span");
    mark.className = `slide-mark slide-mark-${kind}`;
    mark.setAttribute("aria-hidden", "true");
    const look = (to ?? from)!;
    mark.style.background = look.color;
    mark.style.borderRadius = look.radius;
    // 没有旧位置时从新位置的中间展开；没有新位置时在旧位置收起
    const start = from ?? { ...to!, x: to!.x + to!.w / 2, w: 0 };
    const end = to ?? { ...from!, x: from!.x + from!.w / 2, w: 0 };
    const place = (b: Box) => {
      mark.style.transform = `translate(${b.x}px, ${b.y}px)`;
      mark.style.width = `${b.w}px`;
      mark.style.height = `${b.h}px`;
    };
    place(start);
    // 标记按容器定位；容器本来不是定位元素时补上（不影响它自己的位置）
    if (getComputedStyle(box).position === "static") box.style.position = "relative";
    box.classList.add("is-sliding");
    box.appendChild(mark);
    // 先在旧位置画出来，下一帧再给终点，过渡才会生效
    void mark.offsetWidth;
    mark.classList.add("is-moving");
    place(end);

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      // 先让选中项自己的样式回来（它有 0.15 秒的颜色过渡），过渡完再拿掉标记，中间不会空一下
      box.classList.remove("is-sliding");
      setTimeout(() => mark.remove(), 180);
    };
    mark.addEventListener("transitionend", finish, { once: true });
    setTimeout(finish, 500);
  });

  // 离开前记下最后的位置（页面淡出时导航不动，位置仍然准确）
  onBeforeUnmount(() => {
    // 这时网址已经是要去的页面了
    if (container.value) last.set(key, { box: measure(), path: location.pathname });
  });
}
