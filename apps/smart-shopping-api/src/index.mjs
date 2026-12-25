const ALLOWED_SITES = new Set(["aliexpress.ru","amazon.com","amazon.co.uk","amazon.de","amazon.fr","amazon.it","amazon.es","amazon.nl","amazon.se","amazon.pl","amazon.ca","amazon.com.au","amazon.co.jp","amazon.in","amazon.sg","amazon.ae","avito.ru","citilink.ru","detmir.ru","dns-shop.ru","ebay.com","ebay.co.uk","ebay.de","ebay.fr","ebay.it","ebay.es","ebay.ca","ebay.com.au","ebay.at","ebay.ch","ebay.ie","ebay.nl","ebay.be","ebay.pl","eldorado.ru","lamoda.ru","lenta.com","magnit.ru","megamarket.ru","mvideo.ru","onlinetrade.ru","ozon.ru","petrovich.ru","sportmaster.ru","thepoizon.ru","oskelly.ru","walmart.com","wildberries.ru","wildberries.kz","market.yandex.ru","lemanapro.ru","regard.ru","vseinstrumenti.ru"]);
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type":"application/json; charset=utf-8", "cache-control":"no-store", ...headers } });
export function validateSearchInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { error:"invalid_body" };
  const site = typeof input.site === "string" ? input.site.trim().toLowerCase() : "";
  const query = typeof input.query === "string" ? input.query.trim() : "";
  const token = typeof input.turnstileToken === "string" ? input.turnstileToken : "";
  if (!ALLOWED_SITES.has(site)) return { error:"unsupported_store" };
  if (!query || query.length > 200 || /[\u0000-\u001f]/.test(query)) return { error:"invalid_query" };
  if (!token || token.length > 2048) return { error:"verification_required" };
  return { site, query, token };
}
async function verifyTurnstile(token, request, env, expectedHostname) {
  const form = new URLSearchParams({ secret:env.TURNSTILE_SECRET, response:token });
  const ip = request.headers.get("CF-Connecting-IP"); if (ip) form.set("remoteip", ip);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method:"POST", headers:{"content-type":"application/x-www-form-urlencoded"}, body:form });
  if (!response.ok) return false; const result = await response.json();
  return result.success === true && result.hostname === expectedHostname && result.action === "smart-shopping-search";
}
function safeProviderResult(data) {
  const items = Array.isArray(data?.items) ? data.items.slice(0,30).map(item => ({
    url:typeof item.url === "string" ? item.url : null, title:typeof item.title === "string" ? item.title.slice(0,300) : null,
    brand:typeof item.brand === "string" ? item.brand.slice(0,120) : null, price:Number.isFinite(item.price) ? item.price : null,
    old_price:Number.isFinite(item.old_price) ? item.old_price : null, currency:typeof item.currency === "string" ? item.currency : null,
    stock:typeof item.stock === "string" ? item.stock : "unknown", rating:Number.isFinite(item.rating) ? item.rating : null,
    reviews:Number.isInteger(item.reviews) ? item.reviews : null, seller:typeof item.seller === "string" ? item.seller.slice(0,160) : null
  })) : [];
  return { site:data?.site, query:data?.query, total:Number.isFinite(data?.total) ? data.total : null, items, cost:Number.isFinite(data?.cost) ? data.cost : null, checked_at:typeof data?.checked_at === "string" ? data.checked_at : null, warnings:Array.isArray(data?.warnings) ? data.warnings.slice(0,5) : [] };
}
export default { async fetch(request, env) {
  const origin = request.headers.get("Origin"); const configuredOrigin = env.ALLOWED_ORIGIN;
  if (new URL(request.url).pathname !== "/search") return json({error:"not_found"},404);
  if (!configuredOrigin || !env.PRICEAPI_KEY || !env.TURNSTILE_SECRET || !env.TURNSTILE_SITE_KEY || !env.SEARCH_LIMITER) return json({error:"service_not_configured"},503);
  if (!origin || origin !== configuredOrigin) return json({error:"origin_not_allowed"},403);
  const cors = {"access-control-allow-origin":configuredOrigin,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type","vary":"Origin"};
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers:cors});
  if (request.method !== "POST") return json({error:"method_not_allowed"},405,cors);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown"; const rate = await env.SEARCH_LIMITER.limit({key:ip});
  if (!rate.success) return json({error:"rate_limited",retryable:true},429,cors);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return json({error:"json_required"},415,cors);
  const length = Number(request.headers.get("content-length") || 0); if (length > 8192) return json({error:"body_too_large"},413,cors);
  let input; try { input = await request.json(); } catch { return json({error:"invalid_json"},400,cors); }
  const checked = validateSearchInput(input); if (checked.error) return json({error:checked.error},400,cors);
  const hostname = new URL(configuredOrigin).hostname;
  try {
    if (!await verifyTurnstile(checked.token,request,env,hostname)) return json({error:"verification_failed"},403,cors);
    const url = new URL("https://priceapi.ru/v1/search"); url.searchParams.set("site",checked.site); url.searchParams.set("query",checked.query); url.searchParams.set("page","1"); url.searchParams.set("max_age","600"); url.searchParams.set("wait","0");
    const upstream = await fetch(url,{headers:{"Authorization":"Bearer " + env.PRICEAPI_KEY,"Accept":"application/json"},signal:AbortSignal.timeout(15000)});
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) { const status = upstream.status === 429 ? 429 : upstream.status === 402 ? 402 : 502; return json({error:status === 429 ? "provider_rate_limited" : status === 402 ? "provider_quota_exhausted" : "provider_error"},status,cors); }
    return json(safeProviderResult(payload),200,cors);
  } catch { return json({error:"upstream_unavailable"},502,cors); }
} };