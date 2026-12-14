module.exports = function handler(_request, response) {
  response.setHeader("Cache-Control", "no-store");
  if (_request.method !== "GET" && _request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    return response.status(405).json({ error: "Method not allowed" });
  }
  response.status(200).json({ status: "ok", version: "9.3" });
};
