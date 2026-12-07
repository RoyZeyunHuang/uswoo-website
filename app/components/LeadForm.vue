<template>
  <form class="lead-form" novalidate @submit.prevent="submit">
    <p v-if="status === 'sent'" class="lf-msg lf-ok" role="status">{{ tx("Thank you — we've got your details. A local advisor will be in touch soon.") }}</p>
    <template v-else>
      <label class="lf-field">
        <span>{{ tx("Name") }}</span>
        <input v-model="form.name" type="text" name="name" maxlength="100" autocomplete="name" required />
      </label>
      <p class="lf-hint">{{ tx("Leave at least one way to reach you.") }}</p>
      <label class="lf-field">
        <span>{{ tx("Email") }}</span>
        <input v-model="form.email" type="email" name="email" maxlength="200" autocomplete="email" />
      </label>
      <label class="lf-field">
        <span>{{ tx("Phone") }}</span>
        <input v-model="form.phone" type="tel" name="phone" maxlength="40" autocomplete="tel" />
      </label>
      <label class="lf-field">
        <span>{{ tx("WeChat") }}</span>
        <input v-model="form.wechat" type="text" name="wechat" maxlength="60" autocomplete="off" />
      </label>
      <label class="lf-field">
        <span>{{ tx("Message (optional)") }}</span>
        <textarea v-model="form.message" name="message" rows="2" :maxlength="MESSAGE_MAX" />
      </label>
      <!-- 蜜罐：真人看不到也不会填，自动填表的程序会填 -->
      <input v-model="form.website" class="lf-website" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <button class="btn btn-pink" type="submit" :disabled="sending">{{ sending ? tx("Sending…") : tx("Send") }}</button>
      <p v-if="status === 'error'" class="lf-msg lf-err" role="alert">{{ errorText }}</p>
    </template>
  </form>
</template>

<script setup lang="ts">
import type { LeadInput } from "~~/shared/types/api";

/**
 * 简短的留资表单：姓名必填，邮箱、电话、微信留一项即可，留言可不填。提交到线索接口（CMS「新官网咨询」）。
 * 用在楼盘页、房源页的联系方式旁边，以及 AI 助手的联系卡里（source="ai"，context 带对话条件）。
 * 联系页的大表单是另一套版式（ContactView），不用这个组件。
 */
const props = defineProps<{
  source: "building" | "listing" | "ai";
  region?: string;
  /** 关联的楼盘或房源 */
  subject?: LeadRef | null;
  /** AI 助手留资时带上的对话条件 */
  context?: Record<string, unknown>;
}>();
const emit = defineEmits<{ sent: [] }>();

const { tx } = useTx();
const { submitLead } = useLeads();

const MESSAGE_MAX = 2000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+()\-.\s]{5,40}$/;
const WECHAT = /^[A-Za-z0-9_\-.@+]{3,60}$/;

const form = reactive({ name: "", email: "", phone: "", wechat: "", message: "", website: "" });
const sending = ref(false);
const status = ref<"idle" | "sent" | "error">("idle");
/** 错误类型存代号而不是文字，切换语言后提示跟着变 */
const errorKind = ref<"name" | "contact" | "email" | "phone" | "wechat" | "rate" | "server">("server");
const errorText = computed(() => {
  switch (errorKind.value) {
    case "name":
      return tx("Please enter your name.");
    case "contact":
      return tx("Please leave an email, phone number or WeChat ID.");
    case "email":
      return tx("Please enter a valid email address.");
    case "phone":
      return tx("Please enter a valid phone number.");
    case "wechat":
      return tx("Please enter a valid WeChat ID.");
    case "rate":
      return tx("Too many submissions, please try again later.");
    default:
      return tx("Something went wrong and your details were not sent. Please try again.");
  }
});

function validate(): typeof errorKind.value | null {
  const email = form.email.trim();
  const phone = form.phone.trim();
  const wechat = form.wechat.trim();
  if (!form.name.trim()) return "name";
  if (!email && !phone && !wechat) return "contact";
  if (email && !EMAIL.test(email)) return "email";
  if (phone && !PHONE.test(phone)) return "phone";
  if (wechat && !WECHAT.test(wechat)) return "wechat";
  return null;
}

async function submit() {
  if (sending.value) return;
  const invalid = validate();
  if (invalid) {
    errorKind.value = invalid;
    status.value = "error";
    return;
  }
  const lead: Omit<LeadInput, "sourcePath" | "sourceEnv" | "locale"> = {
    source: props.source,
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    wechat: form.wechat.trim(),
    message: form.message.trim(),
    type: "renter",
    ...(props.region ? { region: props.region } : {}),
    ...(props.subject ?? {}),
    ...(props.source === "ai" && props.context ? { context: props.context } : {}),
    website: form.website
  };
  sending.value = true;
  status.value = "idle";
  try {
    await submitLead(lead);
    status.value = "sent";
    emit("sent");
  } catch (error) {
    errorKind.value = error instanceof ApiError && error.status === 429 ? "rate" : "server";
    status.value = "error";
  } finally {
    sending.value = false;
  }
}
</script>

<style scoped>
.lead-form { display: grid; gap: 10px; text-align: left; width: 100%; }
.lf-field { display: grid; gap: 4px; }
.lf-field span { font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #777; }
.lf-field input, .lf-field textarea { font: inherit; font-size: 15px; font-weight: 400; color: #1a1a1a; background: #fff; border: 1px solid #d9d5d0; border-radius: 10px; padding: 9px 12px; width: 100%; box-sizing: border-box; }
.lf-field textarea { resize: vertical; line-height: 1.5; }
.lf-field input:focus, .lf-field textarea:focus { outline: none; border-color: var(--pink, #e6007e); }
/* 提示和状态文字的字号、粗细写死，选择器带上标签名：所在的弹窗和侧栏给 p 设了大号加粗的样式，要压过它 */
form.lead-form p.lf-hint { margin: 4px 0 0; font-size: 13px; font-weight: 400; color: #777; }
form.lead-form p.lf-msg { margin: 4px 0 0; font-size: 14px; font-weight: 500; line-height: 1.5; }
form.lead-form p.lf-ok { color: #1a7f4b; }
form.lead-form p.lf-err { color: #c62828; }
.lf-website { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.lead-form .btn { border: 0; justify-self: start; margin-top: 4px; }
.lead-form .btn[disabled] { opacity: 0.6; cursor: default; }
</style>
