const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

function reply(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...JSON_HEADERS,
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      "vary": "Origin",
    },
  });
}
const clean = (value, max) => String(value || "").trim().slice(0, max);
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN;
    if (!allowed || origin !== allowed) return reply({ ok: false, error: "Origen no autorizado." }, 403, allowed || "null");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": allowed,
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "Content-Type",
        "access-control-max-age": "86400", "vary": "Origin"
      }});
    }
    if (request.method !== "POST") return reply({ ok: false, error: "Método no permitido." }, 405, allowed);
    if (!(request.headers.get("content-type") || "").includes("application/json"))
      return reply({ ok: false, error: "Formato no válido." }, 415, allowed);

    let data;
    try { data = await request.json(); }
    catch { return reply({ ok: false, error: "No se pudo leer la solicitud." }, 400, allowed); }

    // Campo trampa para bots.
    if (clean(data.website, 200)) return reply({ ok: true }, 200, allowed);

    const started = Number(data.formStartedAt || 0);
    if (!started || Date.now() - started < 2500 || Date.now() - started > 86400000)
      return reply({ ok: false, error: "No se pudo validar el formulario. Recargá e intentá otra vez." }, 400, allowed);

    const name = clean(data.name, 80);
    const email = clean(data.email, 120);
    const type = clean(data.requestType, 100);
    const message = clean(data.message, 1500);
    const types = [
      "Quiero conocer Ding Dong", "Quiero solicitar acceso",
      "Consulta técnica o funcional", "Propuesta de colaboración"
    ];
    if (!name || !validEmail(email) || !types.includes(type))
      return reply({ ok: false, error: "Revisá el nombre, el correo y el tipo de solicitud." }, 400, allowed);
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID)
      return reply({ ok: false, error: "El servicio todavía no está configurado." }, 500, allowed);

    const text = [
      "🔔 NUEVA SOLICITUD — DING DONG", "",
      `👤 Nombre: ${name}`, `✉️ Correo: ${email}`, `📌 Interés: ${type}`, "",
      "💬 Mensaje:", message || "(Sin mensaje adicional)"
    ].join("\n");

    try {
      const sent = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true })
      });
      const result = await sent.json();
      if (!sent.ok || !result.ok)
        return reply({ ok: false, error: "Telegram no pudo recibir la solicitud. Intentá más tarde." }, 502, allowed);
      return reply({ ok: true }, 200, allowed);
    } catch {
      return reply({ ok: false, error: "No se pudo conectar con Telegram. Intentá más tarde." }, 502, allowed);
    }
  }
};
