<template>
  <div class="resume-upload" :class="{ 'is-over': dragging, 'is-error': !!errorText }">
    <!-- 整块都能点、能拖进来。提示里不写「粘贴」：多数浏览器读不到从访达 / 资源管理器复制的文件（见 onPaste） -->
    <label
      class="ru-drop"
      @dragenter.prevent="dragging = true"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <input ref="input" class="ru-input" type="file" :accept="ACCEPT" @change="onPick" />
      <template v-if="state === 'done' && file">
        <span class="ru-name">{{ file.name }}</span>
        <span class="ru-meta">{{ sizeText(file.size) }} · {{ tx("Uploaded") }}</span>
        <span class="ru-action">{{ tx("Choose another file") }}</span>
      </template>
      <template v-else-if="state === 'uploading' && file">
        <span class="ru-name">{{ file.name }}</span>
        <span class="ru-bar" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100"><span :style="{ width: `${progress}%` }" /></span>
        <span class="ru-meta">{{ tx("Uploading… {n}%").replace("{n}", String(progress)) }}</span>
      </template>
      <template v-else>
        <span class="ru-name">{{ tx("Drop your resume here or click to choose") }}</span>
        <span class="ru-meta">{{ tx("PDF, DOC or DOCX, up to 10 MB") }}</span>
      </template>
    </label>
    <p v-if="errorText" class="ru-error" role="alert">
      {{ errorText }}
      <button v-if="state === 'failed' && file" type="button" class="ru-retry" @click="upload(file)">{{ tx("Retry") }}</button>
    </p>
  </div>
</template>

<script setup lang="ts">
import type { CareerResumeUpload } from "~~/shared/types/api";

/**
 * 简历上传：选好文件就先传（私有存储），拿到凭据后随申请一起提交。
 * 交互照 Vectra 的通用上传组件：拖进来、粘贴、点击选择，先在本地检查类型与大小，显示进度，失败可以重试。
 * 用 XMLHttpRequest 而不是 $fetch，是为了拿到上传进度。
 */
const emit = defineEmits<{ uploaded: [upload: CareerResumeUpload | null] }>();

const { tx } = useTx();
const config = useRuntimeConfig();

const ACCEPT = ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const EXTENSIONS = ["pdf", "doc", "docx"];
const MAX_BYTES = 10 * 1024 * 1024;

const input = ref<HTMLInputElement | null>(null);
const file = ref<File | null>(null);
const state = ref<"idle" | "uploading" | "done" | "failed">("idle");
const progress = ref(0);
const dragging = ref(false);
/** 存代号而不是文字，切换语言后提示跟着变 */
const errorKind = ref<"type" | "size" | "rate" | "server" | null>(null);
const errorText = computed(() => {
  switch (errorKind.value) {
    case "type":
      return tx("Please upload a PDF, DOC or DOCX file.");
    case "size":
      return tx("The file is larger than 10 MB.");
    case "rate":
      return tx("Too many uploads, please try again later.");
    case "server":
      return tx("The upload didn't go through.");
    default:
      return "";
  }
});
let request: XMLHttpRequest | null = null;

function sizeText(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function accept(candidate: File | null | undefined) {
  if (!candidate) return;
  const ext = candidate.name.split(".").pop()?.toLowerCase() ?? "";
  if (!EXTENSIONS.includes(ext)) {
    errorKind.value = "type";
    return;
  }
  if (candidate.size > MAX_BYTES) {
    errorKind.value = "size";
    return;
  }
  void upload(candidate);
}

function upload(candidate: File) {
  request?.abort();
  file.value = candidate;
  state.value = "uploading";
  progress.value = 0;
  errorKind.value = null;
  emit("uploaded", null);

  const body = new FormData();
  body.append("file", candidate);
  const xhr = new XMLHttpRequest();
  request = xhr;
  xhr.open("POST", `${String(config.public.apiBase).replace(/\/$/, "")}/careers/resume`);
  xhr.upload.onprogress = event => {
    if (event.lengthComputable) progress.value = Math.min(99, Math.round((event.loaded / event.total) * 100));
  };
  xhr.onload = () => {
    if (request !== xhr) return;
    let data: { status?: string; data?: CareerResumeUpload } | null = null;
    try {
      data = JSON.parse(xhr.responseText);
    } catch {
      data = null;
    }
    if (xhr.status >= 200 && xhr.status < 300 && data?.status === "success" && data.data?.token) {
      state.value = "done";
      progress.value = 100;
      emit("uploaded", data.data);
    } else {
      state.value = "failed";
      errorKind.value = xhr.status === 429 ? "rate" : xhr.status === 413 ? "size" : "server";
    }
  };
  xhr.onerror = () => {
    if (request !== xhr) return;
    state.value = "failed";
    errorKind.value = "server";
  };
  xhr.send(body);
}

function onPick(event: Event) {
  const target = event.target as HTMLInputElement;
  accept(target.files?.[0]);
  // 同一个文件再选一次也要触发
  target.value = "";
}

function onDrop(event: DragEvent) {
  dragging.value = false;
  accept(event.dataTransfer?.files?.[0]);
}

/**
 * 粘贴文件作为额外的便利，不写进提示：只有部分浏览器（如 Safari）能拿到从访达复制的文件，
 * Chrome 往往只给文件图标或文件名。所以只接受简历格式的文件，其余（图标、截图、文字）一律忽略、不报错；
 * 粘贴到输入框里的文字不受影响。
 */
function onPaste(event: ClipboardEvent) {
  const pasted = Array.from(event.clipboardData?.files ?? []).find(item => EXTENSIONS.includes(item.name.split(".").pop()?.toLowerCase() ?? ""));
  if (!pasted) return;
  event.preventDefault();
  accept(pasted);
}

/** 申请提交成功后清空 */
function reset() {
  request?.abort();
  request = null;
  file.value = null;
  state.value = "idle";
  progress.value = 0;
  errorKind.value = null;
}

defineExpose({ reset });

onMounted(() => document.addEventListener("paste", onPaste));
onBeforeUnmount(() => {
  document.removeEventListener("paste", onPaste);
  request?.abort();
});
</script>
