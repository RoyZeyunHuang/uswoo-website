import type { ContactEventInput, LeadInput } from "~~/shared/types/api";

/** 线索或触达关联的楼盘、房源 */
export interface LeadRef {
  refType: "building" | "listing";
  refKey: string;
  refLabel: string;
}

/**
 * 线索收集（CMS「新官网咨询」）：留资表单、订阅框提交到 /leads；访客点电话、点邮箱、打开二维码时往 /contact-events 记一条匿名记录。
 * 要在页面脚本的第一个 await 之前调用（里面用到 useRoute、useTx）。
 */
export function useLeads() {
  const api = useApi();
  const route = useRoute();
  const config = useRuntimeConfig();
  const { isZh } = useTx();
  const origin = () => ({
    sourcePath: route.path,
    sourceEnv: config.public.deployEnv === "production" ? ("production" as const) : ("staging" as const),
    locale: isZh.value ? ("zh" as const) : ("en" as const)
  });

  /** 提交一条线索；失败时抛出 ApiError，由表单自己显示提示 */
  function submitLead(lead: Omit<LeadInput, "sourcePath" | "sourceEnv" | "locale">) {
    return api<unknown>("/leads", { method: "POST", body: { ...lead, ...origin() } });
  }

  /**
   * 记一条匿名触达：不带任何个人信息，只有动作、页面和关联的楼盘。
   * 只在浏览器里发；发不出去不影响访客拨号、发邮件，所以不等结果、不报错。CMS 预览页不记。
   */
  function trackContact(kind: ContactEventInput["kind"], ref?: LeadRef | null, region?: string) {
    if (import.meta.server || route.path.includes("/cms-preview")) return;
    const body: ContactEventInput = { kind, ...(region ? { region } : {}), ...(ref ?? {}), ...origin() };
    void api<unknown>("/contact-events", { method: "POST", body: { ...body } }).catch(() => {});
  }

  return { submitLead, trackContact };
}
