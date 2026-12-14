const { randomBytes } = require("node:crypto");

module.exports = async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const dsn = String(process.env.SENTRY_DSN || "").trim();
  if (!dsn) return response.status(204).end();

  let parsedDsn;
  let body;
  try {
    parsedDsn = new URL(dsn);
    const parsedBody = typeof request.body === "string" ? JSON.parse(request.body) : request.body;
    body = parsedBody && typeof parsedBody === "object" && !Array.isArray(parsedBody) ? parsedBody : {};
  } catch (_error) {
    return response.status(400).json({ error: "Invalid error report" });
  }

  const projectId = parsedDsn.pathname.split("/").filter(Boolean).pop();
  if (parsedDsn.protocol !== "https:" || !parsedDsn.username || !projectId) {
    return response.status(500).json({ error: "Invalid SENTRY_DSN configuration" });
  }

  const eventId = randomBytes(16).toString("hex");
  const component = body.tag === "RUNTIME" || body.tag === "PROMISE" ? body.tag : "APP";
  const envelope = [
    JSON.stringify({ event_id: eventId, sent_at: new Date().toISOString() }),
    JSON.stringify({ type: "event" }),
    JSON.stringify({
      event_id: eventId,
      timestamp: Date.now() / 1000,
      platform: "javascript",
      level: "error",
      logger: "lynx-pro",
      message: "LYNX PRO runtime error",
      tags: { component },
    }),
  ].join("\n");
  const endpoint = `${parsedDsn.protocol}//${parsedDsn.host}/api/${encodeURIComponent(projectId)}/envelope/?sentry_version=7&sentry_key=${encodeURIComponent(parsedDsn.username)}&sentry_client=lynx-pro-minimal/1`;
  try {
    const sentryResponse = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-sentry-envelope" },
      body: envelope,
    });
    return response.status(sentryResponse.ok ? 202 : 502).end();
  } catch (_error) {
    return response.status(502).json({ error: "Error reporting is temporarily unavailable" });
  }
};
