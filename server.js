const fs = require("node:fs");
const fsp = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");

const loadEnvFile = (filePath) => {
  let raw = "";
  try {
    raw = fs.readFileSync(filePath, "utf8");
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return;
    }
    throw error;
  }

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    if (!key || process.env[key] !== undefined) {
      continue;
    }

    let value = trimmed.slice(separatorIndex + 1).trim();
    if (
      (value.startsWith("\"") && value.endsWith("\"")) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
};

loadEnvFile(path.join(__dirname, ".env"));

const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, "public");
const MAX_BODY_BYTES = 256 * 1024;
const LOG_DIR = path.join(__dirname, "logs");
const RSVP_LOG_FILE = path.join(LOG_DIR, "rsvp.log");

const RSVP_WEBHOOK_URL = process.env.RSVP_WEBHOOK_URL || "";
const RSVP_WEBHOOK_TOKEN = process.env.RSVP_WEBHOOK_TOKEN || "";

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const sendJson = (res, statusCode, payload) => {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
};

const sendText = (res, statusCode, message) => {
  res.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(message),
    "Cache-Control": "no-store",
  });
  res.end(message);
};

const getMimeType = (filePath) => {
  const extension = path.extname(filePath).toLowerCase();
  return MIME_TYPES[extension] || "application/octet-stream";
};

const resolveStaticPath = (pathname) => {
  let normalizedPath = pathname;
  if (normalizedPath === "/") {
    normalizedPath = "/index.html";
  }

  const normalizedPosix = path.posix.normalize(normalizedPath);
  if (normalizedPosix.startsWith("../") || normalizedPosix.includes("/../")) {
    return null;
  }

  const absolutePath = path.join(PUBLIC_DIR, normalizedPosix);
  if (!absolutePath.startsWith(PUBLIC_DIR)) {
    return null;
  }

  return absolutePath;
};

const readJsonBody = async (req) => {
  const chunks = [];
  let totalSize = 0;

  for await (const chunk of req) {
    totalSize += chunk.length;
    if (totalSize > MAX_BODY_BYTES) {
      throw new Error("Payload too large.");
    }
    chunks.push(chunk);
  }

  if (!chunks.length) {
    return null;
  }

  const rawBody = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(rawBody);
  } catch {
    throw new Error("Invalid JSON payload.");
  }
};

const makeRequestId = () => `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const getClientIp = (req) => {
  const forwardedFor = req.headers["x-forwarded-for"];
  if (typeof forwardedFor === "string" && forwardedFor.trim()) {
    return forwardedFor.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "";
};

const appendRsvpLog = async (event) => {
  try {
    await fsp.mkdir(LOG_DIR, { recursive: true });
    const line = `${JSON.stringify(event)}\n`;
    await fsp.appendFile(RSVP_LOG_FILE, line, "utf8");
  } catch (error) {
    console.error("Failed to write RSVP log:", error);
  }
};

const sanitizeGuestsForLog = (guests) => {
  if (!Array.isArray(guests)) {
    return [];
  }
  return guests.map((guest) => ({
    name: `${String(guest.firstName || "").trim()} ${String(guest.lastName || "").trim()}`.trim(),
    email: String(guest.email || "").trim(),
    additional: Boolean(guest.isAdditionalGuest),
    attending: String(guest.attending || "").trim(),
  }));
};

const handleRsvpRequest = async (req, res) => {
  const requestId = makeRequestId();
  const startedAt = new Date().toISOString();
  const baseLog = {
    requestId,
    startedAt,
    path: "/api/rsvp",
    method: req.method,
    ip: getClientIp(req),
    userAgent: String(req.headers["user-agent"] || ""),
  };

  if (req.method !== "POST") {
    await appendRsvpLog({
      ...baseLog,
      status: "rejected",
      reason: "method_not_allowed",
    });
    sendText(res, 405, "Method Not Allowed");
    return;
  }

  if (!RSVP_WEBHOOK_URL) {
    await appendRsvpLog({
      ...baseLog,
      status: "error",
      reason: "missing_webhook_url",
    });
    sendJson(res, 500, {
      status: "error",
      message: "Server RSVP webhook URL is not configured.",
    });
    return;
  }

  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (error) {
    await appendRsvpLog({
      ...baseLog,
      status: "error",
      reason: "invalid_payload",
      message: error.message || "Could not parse request payload.",
    });
    sendJson(res, 400, {
      status: "error",
      message: error.message || "Could not parse request payload.",
    });
    return;
  }

  if (!payload || typeof payload !== "object") {
    await appendRsvpLog({
      ...baseLog,
      status: "error",
      reason: "invalid_payload_type",
    });
    sendJson(res, 400, {
      status: "error",
      message: "Request payload must be a JSON object.",
    });
    return;
  }

  const outboundPayload = { ...payload };
  if (RSVP_WEBHOOK_TOKEN) {
    outboundPayload.token = RSVP_WEBHOOK_TOKEN;
  }

  let upstreamResponse;
  try {
    upstreamResponse = await fetch(RSVP_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(outboundPayload),
      redirect: "follow",
    });
  } catch (error) {
    await appendRsvpLog({
      ...baseLog,
      status: "error",
      reason: "upstream_unreachable",
      message: error.message || "Could not reach RSVP webhook.",
      guestCount: Array.isArray(payload.guests) ? payload.guests.length : 0,
      guests: sanitizeGuestsForLog(payload.guests),
    });
    sendJson(res, 502, {
      status: "error",
      message: "Could not reach RSVP webhook.",
    });
    return;
  }

  let upstreamBody = "";
  try {
    upstreamBody = await upstreamResponse.text();
  } catch {
    upstreamBody = "";
  }

  let upstreamJson = null;
  try {
    upstreamJson = upstreamBody ? JSON.parse(upstreamBody) : null;
  } catch {
    upstreamJson = null;
  }

  const webhookRejected = Boolean(upstreamJson && upstreamJson.status && upstreamJson.status !== "ok");
  const invalidContent = !upstreamJson || !upstreamJson.status;
  const isSuccess = upstreamResponse.ok && !webhookRejected && !invalidContent;

  if (isSuccess) {
    await appendRsvpLog({
      ...baseLog,
      status: "ok",
      guestCount: Array.isArray(payload.guests) ? payload.guests.length : 0,
      guests: sanitizeGuestsForLog(payload.guests),
      upstreamStatus: upstreamResponse.status,
      upstreamResult: upstreamJson,
    });
    sendJson(res, 200, { status: "ok" });
    return;
  }

  const upstreamMessage = webhookRejected
    ? String(upstreamJson.message || "Webhook rejected RSVP.")
    : invalidContent
      ? "Webhook did not return JSON; check Apps Script deployment access."
      : `Webhook returned status ${upstreamResponse.status}.`;

  await appendRsvpLog({
    ...baseLog,
    status: "error",
    reason: "upstream_rejected",
    message: upstreamMessage,
    guestCount: Array.isArray(payload.guests) ? payload.guests.length : 0,
    guests: sanitizeGuestsForLog(payload.guests),
    upstreamStatus: upstreamResponse.status,
    upstreamSnippet: upstreamBody.slice(0, 500),
  });

  sendJson(res, 502, {
    status: "error",
    message: upstreamMessage,
  });
};

const handleStaticRequest = async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    sendText(res, 405, "Method Not Allowed");
    return;
  }

  const requestUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  let filePath = resolveStaticPath(requestUrl.pathname);
  if (!filePath) {
    sendText(res, 404, "Not Found");
    return;
  }

  let fileStats;
  try {
    fileStats = await fsp.stat(filePath);
  } catch {
    if (!path.extname(filePath)) {
      const fallbackHtmlPath = `${filePath}.html`;
      try {
        fileStats = await fsp.stat(fallbackHtmlPath);
        filePath = fallbackHtmlPath;
      } catch {
        sendText(res, 404, "Not Found");
        return;
      }
    } else {
      sendText(res, 404, "Not Found");
      return;
    }
  }

  if (fileStats.isDirectory()) {
    filePath = path.join(filePath, "index.html");
    try {
      fileStats = await fsp.stat(filePath);
    } catch {
      sendText(res, 404, "Not Found");
      return;
    }
  }

  res.writeHead(200, {
    "Content-Type": getMimeType(filePath),
    "Content-Length": fileStats.size,
    "Cache-Control": filePath.endsWith(".html") ? "no-cache" : "public, max-age=3600",
  });

  if (req.method === "HEAD") {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) {
      sendText(res, 500, "Internal Server Error");
      return;
    }
    res.destroy();
  });
  stream.pipe(res);
};

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const routePromise = requestUrl.pathname === "/api/rsvp"
    ? handleRsvpRequest(req, res)
    : handleStaticRequest(req, res);

  routePromise.catch((error) => {
    console.error("Unhandled server error:", error);
    if (!res.headersSent) {
      sendText(res, 500, "Internal Server Error");
      return;
    }
    res.destroy();
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Wedding site server running at http://${HOST}:${PORT}`);
});
