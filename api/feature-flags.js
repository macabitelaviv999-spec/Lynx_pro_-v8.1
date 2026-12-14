function enabled(value) {
  return String(value || "").trim().toLowerCase() === "true";
}

module.exports = function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed" });
  }

  return response.status(200).json({
    payments: enabled(process.env.ENABLE_PAYMENTS),
    sms: enabled(process.env.ENABLE_SMS),
    webhooks: enabled(process.env.ENABLE_WEBHOOKS),
    errorReporting: Boolean(String(process.env.SENTRY_DSN || "").trim()),
  });
};
