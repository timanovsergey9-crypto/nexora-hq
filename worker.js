const MAX_BODY_BYTES = 12000;
const RESEND_TIMEOUT_MS = 8000;

const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extraHeaders,
    },
  });

const buildCorsHeaders = (request, url) => {
  const origin = request.headers.get("Origin");
  if (!origin || origin !== url.origin) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "Content-Type",
    "vary": "Origin",
  };
};

const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));

const readBodyLimited = async (request, maxBytes) => {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        const error = new Error("BODY_TOO_LARGE");
        error.code = "BODY_TOO_LARGE";
        throw error;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = buildCorsHeaders(request, url);

    if (url.pathname !== "/api/contact") {
      return json({ error: "Not found" }, 404, corsHeaders);
    }

    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
      return json({ error: "Forbidden" }, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          ...corsHeaders,
        },
      });
    }

    if (request.method !== "POST") {
      return json(
        { error: "Method not allowed" },
        405,
        { ...corsHeaders, allow: "POST, OPTIONS" }
      );
    }

    if (!env.RESEND_API_KEY) {
      return json({ error: "Email service is not configured" }, 503, corsHeaders);
    }

    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return json({ error: "Message is too large" }, 413, corsHeaders);
    }

    let rawBody;
    try {
      rawBody = await readBodyLimited(request, MAX_BODY_BYTES);
    } catch (error) {
      if (error && error.code === "BODY_TOO_LARGE") {
        return json({ error: "Message is too large" }, 413, corsHeaders);
      }
      return json({ error: "Invalid request" }, 400, corsHeaders);
    }

    let data;
    try {
      data = JSON.parse(rawBody);
    } catch {
      return json({ error: "Invalid request" }, 400, corsHeaders);
    }

    if (data && data._honey) return json({ ok: true }, 200, corsHeaders);

    const name = String(data?.name || "").trim().slice(0, 100);
    const email = String(data?.email || "").trim().slice(0, 160);
    const topic = String(data?.topic || "").trim().replace(/[\r\n]/g, " ").slice(0, 100);
    const message = String(data?.message || "").trim().slice(0, 3000);

    if (
      !name ||
      !topic ||
      message.length < 8 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return json({ error: "Please check the form fields and try again" }, 400, corsHeaders);
    }

    const subject = "NEXORA — " + topic;
    const text = [
      "New message from the NEXORA website",
      "",
      "Name: " + name,
      "Reply email: " + email,
      "Topic: " + topic,
      "",
      "Message:",
      message,
    ].join("\n");

    const html =
      '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#172033">' +
      "<h2>New message from the NEXORA website</h2>" +
      "<p><strong>Name:</strong> " + escapeHtml(name) + "</p>" +
      "<p><strong>Reply email:</strong> " + escapeHtml(email) + "</p>" +
      "<p><strong>Topic:</strong> " + escapeHtml(topic) + "</p>" +
      "<hr><p style=\"white-space:pre-wrap\">" + escapeHtml(message) + "</p>" +
      "</div>";

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + env.RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "NEXORA <onboarding@resend.dev>",
          to: ["nexoraoff01@gmail.com"],
          reply_to: email,
          subject,
          text,
          html,
        }),
        signal: controller.signal,
      });

      const result = await response.json().catch(error => {
        if (controller.signal.aborted) throw error;
        return {};
      });

      if (!response.ok) {
        console.error("Resend API rejected the message", response.status, result);
        return json(
          { error: "The email service could not send the message. Please try again later." },
          502,
          corsHeaders
        );
      }

      return json({ ok: true, id: result.id || null }, 200, corsHeaders);
    } catch (error) {
      if (controller.signal.aborted || (error && error.name === "AbortError")) {
        console.error("Resend request timed out");
        return json({ error: "Email service timed out. Please try again later." }, 504, corsHeaders);
      }
      console.error("Resend network error", error);
      return json({ error: "Could not reach the email service. Please try again later." }, 502, corsHeaders);
    } finally {
      clearTimeout(timeoutId);
    }
  },
};
