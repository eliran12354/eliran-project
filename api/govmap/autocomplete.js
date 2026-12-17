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
    const searchText = body.searchText;
    const maxResults = typeof body.maxResults === "number" ? body.maxResults : 12;

    if (!searchText || typeof searchText !== "string") {
      res.status(400).json({ error: "searchText is required" });
      return;
    }

    const upstream = await fetch("https://www.govmap.gov.il/api/search-service/autocomplete", {
      method: "POST",
      headers: govMapBrowserLikeHeaders(),
      body: JSON.stringify({
        searchText,
        language: "he",
        isAccurate: false,
        maxResults,
      }),
    });

    const text = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", "application/json").send(text);
  } catch (err) {
    res.status(500).json({ error: err?.message || "GovMap autocomplete proxy failed" });
  }
}
