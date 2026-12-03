// Cloudflare Worker. Stores opt-in emails in a private D1 database.
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = { "content-type":"application/json; charset=utf-8", "cache-control":"no-store", "vary":"Origin" };
    const out = (body, status=200) => new Response(JSON.stringify(body), {status, headers});
    if (!env.SITE_ORIGIN || origin !== env.SITE_ORIGIN) return out({ok:false}, 403);
    if (new URL(request.url).pathname !== "/subscribe") return out({ok:false}, 404);
    Object.assign(headers, {
      "access-control-allow-origin": origin, "access-control-allow-methods":"POST, OPTIONS",
      "access-control-allow-headers":"Content-Type"
    });
    if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
    if (request.method !== "POST") return out({ok:false},405);
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") || "")) return out({ok:false},415);
    if (!request.body) return out({ok:false},400);
    const reader = request.body.getReader(); const decoder = new TextDecoder();
    let text = "", size = 0;
    try {
      for (;;) {
        const {done, value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 2048) { await reader.cancel(); return out({ok:false},413); }
        text += decoder.decode(value, {stream:true});
      }
      text += decoder.decode();
      const data = JSON.parse(text);
      if (data?.website) return out({ok:true});
      if (!env.DB || !env.SIGNUP_LIMIT) return out({ok:false},503);
      const ip = request.headers.get("CF-Connecting-IP");
      if (!ip || !(await env.SIGNUP_LIMIT.limit({key:ip})).success) return out({ok:false},429);
      const email = typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
      if (data?.consent !== true || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return out({ok:false},400);
      await env.DB.prepare("INSERT INTO subscriptions (email, consent_version) VALUES (?, ?) ON CONFLICT(email) DO NOTHING").bind(email,"tikz-updates-v1").run();
      return out({ok:true});
    } catch { return out({ok:false},500); }
  }
};