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
