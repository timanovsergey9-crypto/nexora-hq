import site from "./worker.js";

// Вход по коду. Пока переменная PROMO_CODES не задана, всё открыто как раньше.
// PROMO_CODES: "КОД:сколько_раз", через запятую. Пример: FRIENDS2027:10,K7QX9MPD:1
const APP = /^\/(ru\/)?invoice-control(\/(index(\.html)?)?)?$/;
const PWA = /^\/(ru\/)?invoice-control\/(manifest\.webmanifest|sw\.js|pwa\.js|icon\.svg)$/;

const send = (body, type, status = 200, extra = {}) =>
  new Response(body, { status, headers: { "content-type": type + "; charset=utf-8", "cache-control": "no-store", ...extra } });
const gateDb = (env) => env.GATE.get(env.GATE.idFromName("main"));
const ask = (env, data) => gateDb(env).fetch("https://gate/", { method: "POST", body: JSON.stringify(data) }).then((r) => r.json());

function pwaFile(ru, name) {
  const base = (ru ? "/ru" : "") + "/invoice-control/";
  if (name === "icon.svg") return send('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#090d18"/><g fill="none" stroke="#27c8ff" stroke-width="28"><path d="M144 96h224v320l-37-26-37 26-38-26-38 26-37-26-37 26z"/><path d="M192 180h128M192 244h128M192 308h72"/></g></svg>', "image/svg+xml");
  if (name === "manifest.webmanifest") return send(JSON.stringify({
    name: ru ? "NEXORA Счета" : "NEXORA Invoices", short_name: ru ? "Счета" : "Invoices",
    start_url: base, scope: base, display: "standalone", background_color: "#090d18", theme_color: "#090d18",
    icons: [{ src: base + "icon.svg", sizes: "any", type: "image/svg+xml" }]
  }), "application/manifest+json");
  if (name === "pwa.js") return send("if('serviceWorker' in navigator)navigator.serviceWorker.register('" + base + "sw.js',{scope:'" + base + "'});", "text/javascript");
  // Сначала сеть, поэтому обновления приходят сами; без интернета берём копию
  return send(`const C='invoices-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});`, "text/javascript", 200, { "service-worker-allowed": base });
}

function lockPage(ru) {
  const t = ru
    ? { title: "Введите код доступа", hint: "Код выдаётся после оплаты или по промоакции.", btn: "Открыть", bad: "Код не подходит или уже использован", err: "Нет связи, попробуйте ещё раз" }
    : { title: "Enter your access code", hint: "You get a code after payment or with a promotion.", btn: "Unlock", bad: "This code is wrong or used up", err: "Connection problem, try again" };
  return send(`<!doctype html><html lang="${ru ? "ru" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NEXORA — ${t.title}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#090d18;color:#eee;font:16px/1.5 system-ui,sans-serif;text-align:center}input,button{box-sizing:border-box;width:100%;max-width:320px;padding:14px;margin-top:12px;border-radius:8px;border:1px solid #1c2740;font-size:18px}input{background:#101727;color:#eee;text-transform:uppercase}button{background:#27c8ff;color:#04121c;font-weight:700}p{color:#9aa6bd}</style></head>
<body><main><h1>${t.title}</h1><p>${t.hint}</p><form id="f"><input id="c" autocomplete="off" maxlength="40" required><br><button>${t.btn}</button></form><p id="m"></p></main>
<script>document.getElementById('f').onsubmit=async e=>{e.preventDefault();const m=document.getElementById('m');try{const r=await fetch('/api/unlock',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:document.getElementById('c').value})});if(r.ok)location.reload();else m.textContent=${JSON.stringify(t.bad)}}catch(x){m.textContent=${JSON.stringify(t.err)}}};</script></body></html>`, "text/html", 401);
}


const HEAT_SYMBOLS = new Set(["NQ", "BTC", "ETH", "SOL", "BNB", "XRP", "DOGE"]);
const HEAT_INTERVALS = new Set(["5m", "15m", "30m"]);
const HEAT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const heatCors = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS", "access-control-allow-headers": "Content-Type" };

function heatJson(data, status, cache) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cache || "no-store",
      "x-content-type-options": "nosniff",
      ...heatCors,
    },
  });
}

async function heatFetch(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { headers: { "user-agent": HEAT_UA, accept: "application/json" }, signal: ctrl.signal });
    const text = await res.text();
    let body = null;
    try { body = JSON.parse(text); } catch {}
    return { ok: res.ok, status: res.status, body };
  } catch (error) {
    return { ok: false, status: 0, body: null };
  } finally {
    clearTimeout(timer);
  }
}

const finite = (n) => Number.isFinite(n);
function cleanCandles(rows) {
  const out = [];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 6) continue;
    const c = row.slice(0, 6).map(Number);
    if (!c.every(finite) || c[0] <= 0) continue;
    if (c[2] < c[3]) continue;
    out.push(c);
  }
  out.sort((a, b) => a[0] - b[0]);
  const dedup = [];
  for (const c of out) {
    if (dedup.length && dedup[dedup.length - 1][0] === c[0]) dedup[dedup.length - 1] = c;
    else dedup.push(c);
  }
  return dedup.slice(-500);
}

async function binanceFutures(symbol, interval) {
  const q = "symbol=" + symbol + "USDT";
  const [k, o] = await Promise.all([
    heatFetch("https://fapi.binance.com/fapi/v1/klines?" + q + "&interval=" + interval + "&limit=500"),
    heatFetch("https://fapi.binance.com/futures/data/openInterestHist?" + q + "&period=" + interval + "&limit=500"),
  ]);
  if (!k.ok || !Array.isArray(k.body) || !k.body.length) return null;
  if (!o.ok || !Array.isArray(o.body) || !o.body.length) return null;
  const candles = cleanCandles(k.body);
  const oi = o.body.map((x) => [Number(x.timestamp), Number(x.sumOpenInterest)]).filter((x) => finite(x[0]) && finite(x[1]));
  if (candles.length < 20 || oi.length < 10) return null;
  oi.sort((a, b) => a[0] - b[0]);
  return { source: "Binance Futures", candles, oi };
}

async function okxFutures(symbol, interval) {
  const inst = symbol + "-USDT-SWAP";
  const first = await heatFetch("https://www.okx.com/api/v5/market/candles?instId=" + inst + "&bar=" + interval + "&limit=300");
  if (!first.ok || !first.body || first.body.code !== "0" || !Array.isArray(first.body.data) || !first.body.data.length) return null;
  let rows = first.body.data.slice();
  let oldest = rows[rows.length - 1][0];
  for (let page = 0; page < 2 && rows.length < 500; page++) {
    const more = await heatFetch("https://www.okx.com/api/v5/market/history-candles?instId=" + inst + "&bar=" + interval + "&limit=100&after=" + oldest);
    if (!more.ok || !more.body || more.body.code !== "0" || !Array.isArray(more.body.data) || !more.body.data.length) break;
    rows = rows.concat(more.body.data);
    oldest = more.body.data[more.body.data.length - 1][0];
  }
  const candles = cleanCandles(rows.map((a) => [a[0], a[1], a[2], a[3], a[4], a[5]]));
  if (candles.length < 20) return null;

  const oiRows = [];
  let end = "";
  for (let page = 0; page < 6; page++) {
    const url = "https://www.okx.com/api/v5/rubik/stat/contracts/open-interest-history?instId=" + inst + "&period=" + interval + "&limit=100" + (end ? "&end=" + end : "");
    const res = await heatFetch(url);
    if (!res.ok || !res.body || res.body.code !== "0" || !Array.isArray(res.body.data) || !res.body.data.length) break;
    oiRows.push(...res.body.data);
    const nextEnd = res.body.data[res.body.data.length - 1][0];
    if (!nextEnd || nextEnd === end) break;
    end = nextEnd;
    if (oiRows.length >= 500) break;
    const oldestOi = Number(nextEnd);
    if (oldestOi <= candles[0][0]) break;
  }
  const oi = oiRows.map((x) => [Number(x[0]), Number(x[2])]).filter((x) => finite(x[0]) && finite(x[1]) && x[1] > 0);
  if (oi.length < 10) return null;
  oi.sort((a, b) => a[0] - b[0]);
  const seen = new Set();
  const uniq = [];
  for (const row of oi) {
    if (seen.has(row[0])) continue;
    seen.add(row[0]);
    uniq.push(row);
  }
  return { source: "OKX USDT perpetual futures", candles, oi: uniq.slice(-500) };
}

async function gateFutures(symbol, interval) {
  const contract = symbol + "_USDT";
  const [k, o] = await Promise.all([
    heatFetch("https://api.gateio.ws/api/v4/futures/usdt/candlesticks?contract=" + contract + "&interval=" + interval + "&limit=500"),
    heatFetch("https://api.gateio.ws/api/v4/futures/usdt/contract_stats?contract=" + contract + "&interval=" + interval + "&limit=500"),
  ]);
  if (!k.ok || !Array.isArray(k.body) || !k.body.length) return null;
  if (!o.ok || !Array.isArray(o.body) || !o.body.length) return null;
  const candles = cleanCandles(k.body.map((a) => [Number(a.t) * 1000, a.o, a.h, a.l, a.c, a.v]));
  const oi = o.body.map((x) => [Number(x.time) * 1000, Number(x.open_interest)]).filter((x) => finite(x[0]) && finite(x[1]) && x[1] > 0);
  if (candles.length < 20 || oi.length < 10) return null;
  oi.sort((a, b) => a[0] - b[0]);
  return { source: "Gate.io USDT perpetual futures", candles, oi: oi.slice(-500) };
}

const YAHOO_RANGE = { "5m": "5d", "15m": "1mo", "30m": "1mo" };

async function yahooNq(interval) {
  const path = "/v8/finance/chart/NQ%3DF?interval=" + interval + "&range=" + YAHOO_RANGE[interval] + "&includePrePost=false";
  let res = await heatFetch("https://query1.finance.yahoo.com" + path);
  if (!res.ok || !res.body || !res.body.chart || !res.body.chart.result) {
    res = await heatFetch("https://query2.finance.yahoo.com" + path);
  }
  const result = res.body && res.body.chart && res.body.chart.result && res.body.chart.result[0];
  if (!res.ok || !result || !Array.isArray(result.timestamp)) return null;
  const q = result.indicators && result.indicators.quote && result.indicators.quote[0];
  if (!q) return null;
  const rows = [];
  for (let i = 0; i < result.timestamp.length; i++) {
    const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i], v = q.volume[i];
    if ([o, h, l, c].some((n) => n == null || !Number.isFinite(Number(n)))) continue;
    const t = Number(result.timestamp[i]) * 1000;
    rows.push([t, Number(o), Number(h), Number(l), Number(c), Number.isFinite(Number(v)) ? Number(v) : 0]);
  }
  const candles = cleanCandles(rows);
  if (candles.length < 20) return null;
  return {
    source: "Yahoo Finance NQ=F",
    instrument: "NQ=F",
    model: "volume-swing-liquidity",
    candles,
    oi: [],
  };
}

async function heatmapApi(request, url, ctx) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...heatCors, "cache-control": "no-store" } });
  if (request.method !== "GET") return heatJson({ error: "Method not allowed" }, 405);
  const symbol = String(url.searchParams.get("symbol") || "").trim().toUpperCase();
  const interval = String(url.searchParams.get("interval") || "").trim();
  if (!HEAT_SYMBOLS.has(symbol) || !HEAT_INTERVALS.has(interval)) {
    return heatJson({ error: "Unsupported symbol or interval" }, 400);
  }
  const cacheKey = new Request(url.origin + "/api/heatmap?symbol=" + symbol + "&interval=" + interval, { method: "GET" });
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  let payload = null;
  if (symbol === "NQ") payload = await yahooNq(interval);
  else {
    payload = await binanceFutures(symbol, interval);
    if (!payload) payload = await gateFutures(symbol, interval);
    if (!payload) payload = await okxFutures(symbol, interval);
    if (!payload) payload = await gateFutures(symbol, interval);
  }
  if (!payload) return heatJson({ error: "Market data unavailable", symbol, interval }, 502);
  const body = { source: payload.source, symbol, interval, candles: payload.candles, oi: payload.oi };
  if (payload.instrument) body.instrument = payload.instrument;
  if (payload.model) body.model = payload.model;
  const response = heatJson(body, 200, "public, max-age=30");
  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/unlock") {
      const origin = request.headers.get("Origin");
      if (request.method !== "POST" || (origin && origin !== url.origin)) return send("{}", "application/json", 403);
      const code = String((await request.json().catch(() => ({})))?.code || "").trim().toUpperCase().slice(0, 40);
      const limits = new Map(String(env.PROMO_CODES || "").split(/[,\n]/).map((s) => s.trim().toUpperCase().split(":")).filter((p) => p[0]).map(([c, n]) => [c, Number(n) || 1]));
      if (!limits.has(code)) return send("{}", "application/json", 403);
      const { token } = await ask(env, { code, limit: limits.get(code) });
      if (!token) return send("{}", "application/json", 403);
      return send("{}", "application/json", 200, { "set-cookie": `nx_invoice=${token}; Path=/; Max-Age=34560000; HttpOnly; Secure; SameSite=Lax` });
    }
    const pwa = url.pathname.match(PWA);
    if (pwa) return pwaFile(!!pwa[1], pwa[2]);
    const app = url.pathname.match(APP);
    if (app) {
      if (env.PROMO_CODES) {
        const token = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)nx_invoice=([\w-]+)/)?.[1];
        if (!token || !(await ask(env, { token })).ok) return lockPage(!!app[1]);
      }
      const res = await env.ASSETS.fetch(request);
      if (!res.ok) return res;
      const base = (app[1] ? "/ru" : "") + "/invoice-control/";
      return new HTMLRewriter().on("head", { element(el) {
        el.append(`<link rel="manifest" href="${base}manifest.webmanifest"><link rel="icon" href="${base}icon.svg"><script src="${base}pwa.js" defer></script>`, { html: true });
      } }).transform(res);
    }
    if (url.pathname === "/api/heatmap") return heatmapApi(request, url, ctx);
    if (url.pathname.startsWith("/api/")) return site.fetch(request, env, ctx);
    return env.ASSETS.fetch(request);
  }
};

// Хранит, сколько раз использован каждый код. Личные данные не сохраняются.
export class Gate {
  constructor(state) { this.storage = state.storage; }
  async fetch(request) {
    const { code, limit, token } = await request.json();
    if (token) return Response.json({ ok: !!(await this.storage.get("t:" + token)) });
    const used = (await this.storage.get("u:" + code)) || 0;
    if (used >= limit) return Response.json({});
    const fresh = crypto.randomUUID();
    await this.storage.put({ ["u:" + code]: used + 1, ["t:" + fresh]: code });
    return Response.json({ token: fresh });
  }
}
