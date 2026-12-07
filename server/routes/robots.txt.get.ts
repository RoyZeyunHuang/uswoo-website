/**
 * 正式站允许搜索引擎收录并指向站点地图；其余环境（测试站）整站禁止抓取。
 *
 * 正式站另外禁止两类抓取：
 *  - 只为训练 AI 模型或转售数据而抓取的爬虫（下面的名单）。搜索类的（Googlebot、Bingbot、百度，以及
 *    OAI-SearchBot、PerplexityBot 这类给出处链接的 AI 搜索）不在名单里，照常放行。
 *  - 公开接口 /api/：页面上已有的内容不需要再被按接口抓一遍。
 * robots.txt 只对守规矩的爬虫有效，不守规矩的靠服务器上的限速和 WAF。
 */
const AI_TRAINING_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "Meta-ExternalAgent",
  "FacebookBot",
  "cohere-ai",
  "Diffbot",
  "Omgilibot",
  "ImagesiftBot",
  "PetalBot",
  "DataForSeoBot"
];

export default defineEventHandler(event => {
  const config = useRuntimeConfig(event);
  setHeader(event, "content-type", "text/plain; charset=utf-8");
  if (config.public.deployEnv !== "production") return "User-agent: *\nDisallow: /\n";
  const site = String(config.public.siteUrl).replace(/\/$/, "");
  const blocked = AI_TRAINING_BOTS.map(name => `User-agent: ${name}`).join("\n") + "\nDisallow: /\n";
  return `User-agent: *\nAllow: /\nDisallow: /_site/\nDisallow: /api/\n\n${blocked}\nSitemap: ${site}/sitemap.xml\n`;
});
