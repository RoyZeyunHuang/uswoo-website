<template>
  <!--
    首页 Hero 的「harbor」版式（CMS 里 home → hero.layout）：隔港远眺的天际线，海面有实时波纹和倒影。
    从下往上叠：天空渐变 → USWOO 字样（与纽约版式同一套字体和升起动画）→ 天空已抠透明的城市照片 → 海面。
    照片的位置和大小全部由 CSS 算出（见 home.extra.css），服务端输出时就在正确位置；脚本只负责海面动画。
  -->
  <div ref="root" class="harbor">
    <div class="harbor-sky" />
    <div class="harbor-type">
      <span>U</span><span>S</span><span>W</span><span>O</span><span>O</span>
    </div>
    <div class="harbor-water-fill" />
    <img ref="lo" class="harbor-city harbor-city--lo" :src="placeholder" alt="" crossorigin="anonymous" fetchpriority="high" />
    <img
      ref="hi"
      class="harbor-city harbor-city--hi"
      :class="{ 'is-ready': hiReady }"
      :src="image"
      alt=""
      crossorigin="anonymous"
      decoding="async"
      @load="onHiLoad"
    />
    <canvas ref="sea" class="harbor-sea" :class="{ 'is-ready': seaReady }" />
  </div>
</template>

<script setup lang="ts">
/**
 * image / placeholder 由页面用 img() 传进来（CMS 编辑预览靠地址里的标记定位字段，这里原样输出）。
 * 两张图都带 crossorigin：海面要把照片当 WebGL 贴图，媒体库已对官网域名开放跨域；
 * 两个 <img> 与脚本用同一种跨域方式请求，浏览器只下载一次。
 */
const props = defineProps<{ image: string; placeholder: string }>();

const root = ref<HTMLElement | null>(null);
const lo = ref<HTMLImageElement | null>(null);
const hi = ref<HTMLImageElement | null>(null);
const sea = ref<HTMLCanvasElement | null>(null);
const hiReady = ref(false);
const seaReady = ref(false);

let startWater: (() => void) | null = null;
function onHiLoad() {
  hiReady.value = true;
  startWater?.();
}

const cleanups: (() => void)[] = [];

onMounted(() => {
  const canvas = sea.value;
  const host = root.value;
  if (!canvas || !host) return;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
  // 没有 WebGL 时只显示静态照片和海水渐变，不退回逐行绘制（开销大，手机上会卡）
  if (!gl) return;

  let program: WebGLProgram | null = null;
  let uTime: WebGLUniformLocation | null = null;
  let time = 0;
  let prev = 0;
  let frame = 0;
  let visible = true;
  let lost = false;

  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(shader) ?? "shader");
    gl!.attachShader(program!, shader);
  }

  function texture(unit: number, source: TexImageSource) {
    gl!.activeTexture(gl!.TEXTURE0 + unit);
    gl!.bindTexture(gl!.TEXTURE_2D, gl!.createTexture());
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, source);
  }

  /** 照片加载完成后建着色器和两张贴图：原图给海面细节，缩小并铺上原来天空色的一份给倒影 */
  function init(photo: HTMLImageElement) {
    program = gl!.createProgram()!;
    compile(gl!.VERTEX_SHADER, HARBOR_VERTEX_SHADER);
    compile(gl!.FRAGMENT_SHADER, HARBOR_FRAGMENT_SHADER);
    gl!.linkProgram(program);
    gl!.useProgram(program);
    const buffer = gl!.createBuffer();
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl!.STATIC_DRAW);
    const loc = gl!.getAttribLocation(program, "p");
    gl!.enableVertexAttribArray(loc);
    gl!.vertexAttribPointer(loc, 2, gl!.FLOAT, false, 0, 0);

    // 部分手机的贴图上限小于照片宽度：先缩到 2048 宽
    let detail: TexImageSource = photo;
    if (gl!.getParameter(gl!.MAX_TEXTURE_SIZE) < photo.naturalWidth) {
      const small = document.createElement("canvas");
      small.width = 2048;
      small.height = 410;
      small.getContext("2d")!.drawImage(photo, 0, 0, small.width, small.height);
      detail = small;
    }
    texture(0, detail);

    const reflected = document.createElement("canvas");
    reflected.width = 800;
    reflected.height = 160;
    const ctx = reflected.getContext("2d")!;
    const sky = ctx.createLinearGradient(0, 0, 0, reflected.height);
    HARBOR_REFLECTED_SKY.forEach(([stop, color]) => sky.addColorStop(stop, color));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, reflected.width, reflected.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo, 0, 0, reflected.width, reflected.height);
    texture(1, reflected);

    gl!.uniform1i(gl!.getUniformLocation(program, "photo"), 0);
    gl!.uniform1i(gl!.getUniformLocation(program, "reflectedCity"), 1);
    uTime = gl!.getUniformLocation(program, "t");
  }

  /** 按 CSS 算出的照片位置对齐海面，并重画岸线遮罩（码头、船以上不动） */
  function layout() {
    if (!program || !lo.value) return;
    const box = host!.getBoundingClientRect();
    const city = lo.value.getBoundingClientRect();
    const w = box.width;
    const h = box.height;
    const W = city.width;
    const X = city.left - box.left;
    const L = city.top - box.top + HARBOR_SHORE * (W / 5);
    if (!w || !h || !W) return;
    const ratio = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
    canvas!.width = Math.round(Math.min(w * ratio, phone ? 960 : 1920));
    canvas!.height = Math.max(1, Math.round(((h - L) * canvas!.width) / w));

    const mask = document.createElement("canvas");
    mask.width = canvas!.width;
    mask.height = canvas!.height;
    const m = mask.getContext("2d")!;
    let segment = 0;
    for (let i = 0; i < mask.width; i++) {
      const u = (2000 * (((i + 0.5) * w) / mask.width - X)) / W;
      while (segment < HARBOR_COAST.length - 2 && u > HARBOR_COAST[segment + 1]![0]) segment++;
      const [x0, y0] = HARBOR_COAST[segment]!;
      const [x1, y1] = HARBOR_COAST[segment + 1]!;
      const edge = (((y0 + ((u - x0) * (y1 - y0)) / (x1 - x0) - 330) * W) / 2000) * (mask.height / (h - L));
      const ramp = m.createLinearGradient(0, edge, 0, edge + Math.max(3, mask.height * 0.024));
      ramp.addColorStop(0, "transparent");
      ramp.addColorStop(1, "black");
      m.fillStyle = ramp;
      m.fillRect(i, 0, 1, mask.height);
    }
    const url = `url(${mask.toDataURL()})`;
    canvas!.style.maskImage = url;
    canvas!.style.setProperty("-webkit-mask-image", url);

    gl!.viewport(0, 0, canvas!.width, canvas!.height);
    gl!.uniform1f(gl!.getUniformLocation(program, "slope"), (5 * (h - L)) / W);
    gl!.uniform2f(gl!.getUniformLocation(program, "crop"), -X / W, w / W);
    draw();
  }

  function draw() {
    if (!program || lost) return;
    gl!.uniform1f(uTime, time);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  // 约每秒 30 帧；首屏不在视口或标签页在后台时整段停下
  function tick(now: number) {
    frame = 0;
    if (!visible || document.hidden || lost) return;
    const dt = Math.min(0.08, (now - prev) / 1000);
    if (dt > 0.029) {
      prev = now;
      time += dt;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function play() {
    if (still || frame || !program) return;
    prev = performance.now();
    frame = requestAnimationFrame(tick);
  }

  startWater = () => {
    startWater = null;
    const photo = hi.value;
    if (!photo) return;
    try {
      init(photo);
    } catch {
      return; // 着色器编译失败（极少数设备）：保持静态画面
    }
    layout();
    seaReady.value = true;
    play();
  };
  // 服务端输出的图可能在页面脚本接管前就已加载完
  if (hi.value?.complete && hi.value.naturalWidth) onHiLoad();

  let pending = 0;
  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(layout);
  });
  resize.observe(host);

  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible) play();
  });
  io.observe(host);

  const onVisibility = () => !document.hidden && play();
  document.addEventListener("visibilitychange", onVisibility);

  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    seaReady.value = false;
  };
  canvas.addEventListener("webglcontextlost", onLost);

  cleanups.push(() => {
    startWater = null;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(pending);
    resize.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onLost);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  });
});

watch(() => props.image, () => (hiReady.value = false));

onBeforeUnmount(() => cleanups.splice(0).forEach(cleanup => cleanup()));
</script>
