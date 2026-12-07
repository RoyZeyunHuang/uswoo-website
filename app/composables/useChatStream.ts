import type { ChatEvent, ChatInput } from "~~/shared/types/api";

/** 提问太频繁（接口返回 429） */
export class ChatRateLimited extends Error {}

/**
 * AI 助手的一轮问答：POST /chat，按 SSE 逐个事件回调。只在浏览器里用。
 * 模型、提示词和密钥都在后端，这里只负责收发。
 * 出错时抛出：ChatRateLimited（提问太频繁），其余情况抛普通 Error，由浮窗显示固定回复。
 * 要在页面脚本的第一个 await 之前调用（里面用到 useRoute、useTx）。
 */
export function useChatStream() {
  const config = useRuntimeConfig();
  const route = useRoute();
  const { isZh } = useTx();
  const base = String(config.public.apiBase).replace(/\/$/, "");

  return async function ask(input: Pick<ChatInput, "sessionId" | "message" | "region" | "viewing" | "drop">, onEvent: (event: ChatEvent) => void, signal?: AbortSignal) {
    const body: ChatInput = {
      ...input,
      locale: isZh.value ? "zh" : "en",
      sourcePath: route.path,
      sourceEnv: config.public.deployEnv === "production" ? "production" : "staging"
    };
    const response = await fetch(`${base}/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
    if (response.status === 429) throw new ChatRateLimited();
    if (!response.ok || !response.body || !(response.headers.get("content-type") || "").includes("text/event-stream")) throw new Error(`chat failed: ${response.status}`);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    // 事件之间用空行分隔；一个事件是 "event: 名称\ndata: JSON"
    const flush = (block: string) => {
      const name = /^event: (\w+)$/m.exec(block)?.[1];
      const data = /^data: (.*)$/m.exec(block)?.[1];
      if (!name || data === undefined) return;
      try {
        onEvent({ event: name, data: JSON.parse(data) } as ChatEvent);
      } catch {
        // 解析不了的事件跳过，不影响后面的内容
      }
    };
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let cut = buffer.indexOf("\n\n");
      while (cut >= 0) {
        flush(buffer.slice(0, cut));
        buffer = buffer.slice(cut + 2);
        cut = buffer.indexOf("\n\n");
      }
    }
    if (buffer.trim()) flush(buffer);
  };
}
