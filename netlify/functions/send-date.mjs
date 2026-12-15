function json(statusCode, body) {
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

export default async (request) => {
  if (request.method !== "POST") return json(405, { success: false });

  const origin = request.headers.get("origin");
  if (origin && process.env.URL) {
    try {
      if (new URL(origin).origin !== new URL(process.env.URL).origin) return json(403, { success: false });
    } catch { return json(403, { success: false }); }
  }

  let payload;
  try { payload = await request.json(); }
  catch { return json(400, { success: false, error: "Invalid JSON" }); }

  const day = payload?.day;
  const hour = payload?.hour;
  const dateType = payload?.dateType;
  const allowedDateTypes = {
    "Прогулка": "🌙 Прогулка",
    "Кино": "🎬 Кино",
    "Театр": "🎭 Театр",
    "Ресторан": "🥂 Ресторан"
  };

  if (!isRealDate(day) || typeof hour !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hour)) {
    return json(400, { success: false, error: "Invalid date or time" });
  }
  if (typeof dateType !== "string" || !Object.prototype.hasOwnProperty.call(allowedDateTypes, dateType)) {
    return json(400, { success: false, error: "Invalid date format" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.NOTIFY_EMAIL;
  const sender = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !recipient || !sender) {
    console.error("Missing required email environment variables");
    return json(503, { success: false, error: "Mail service is not configured" });
  }

  // Keep the selected calendar date as plain text; never parse it as a UTC timestamp.
  const [year, month, date] = day.split("-");
  const calculatedDisplayDay = `${date}.${month}.${year}`;
  const suppliedDisplayDay = payload?.displayDay;
  const prettyDay = typeof suppliedDisplayDay === "string"
    && /^\\d{2}\\.\\d{2}\\.\\d{4}$/.test(suppliedDisplayDay)
    && suppliedDisplayDay === calculatedDisplayDay
      ? suppliedDisplayDay
      : calculatedDisplayDay;
  const safeDay = escapeHtml(prettyDay);
  const safeHour = escapeHtml(hour);
  const safeDateType = escapeHtml(allowedDateTypes[dateType]);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        subject: "Она выбрала формат нашего свидания 💌",
        text: `Новое приглашение принято.\nДата: ${prettyDay}\nВремя: ${hour}\nФормат свидания: ${allowedDateTypes[dateType]}`,
        html: `<h2>Она выбрала наш вечер 💌</h2><p><strong>Дата:</strong> ${safeDay}</p><p><strong>Время:</strong> ${safeHour}</p><p><strong>Формат свидания:</strong> ${safeDateType}</p>`
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Resend API error", response.status, result);
      return json(502, {
        success: false,
        error: "Email provider rejected the request",
        providerStatus: response.status,
        providerError: result.name || "unknown",
        providerMessage: result.message || "No details"
      });
    }
    return json(200, { success: true, id: result.id });
  } catch (error) {
    console.error("Email send failed", error);
    return json(502, { success: false, error: "Email delivery request failed" });
  }
};
