import { randomBytes } from "node:crypto";

function govMapBrowserLikeHeaders() {
  const id = () => randomBytes(16).toString("hex");
  return {
    "Content-Type": "application/json",
    Accept: "application/json, text/plain, */*",
    Referer: "https://www.govmap.gov.il/",
    Origin: "https://www.govmap.gov.il",
    "x-trace-id": id(),
    "x-user-id": id(),
  };
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { point, layers, tolerance } = body;

    if (!Array.isArray(point) || point.length < 2 || !Array.isArray(layers)) {
      res.status(400).json({ error: "point [x,y] and layers are required" });
      return;
    }

    const upstream = await fetch("https://www.govmap.gov.il/api/layers-catalog/entitiesByPoint", {
      method: "POST",
      headers: govMapBrowserLikeHeaders(),
      body: JSON.stringify({
        point,
        layers,
        tolerance: typeof tolerance === "number" ? tolerance : 1.9843789687579378,
      }),
    });

    const text = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", "application/json").send(text);
  } catch (err) {
    res.status(500).json({ error: err?.message || "GovMap entitiesByPoint proxy failed" });
  }
}
