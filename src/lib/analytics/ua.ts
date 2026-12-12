export type ParsedUa = {
  device: "mobile" | "tablet" | "desktop" | "bot" | "unknown";
  os: string;
  browser: string;
};

const BOT_PATTERN =
  /bot|crawl|spider|slurp|facebookexternalhit|bingpreview|pingdom|headless|wget|curl|python-requests|go-http-client|semrush|ahrefs|yandex|duckduck|bytespider|gptbot|claudebot|perplexity/i;

export function isBotUserAgent(ua: string, clientFlag = false): boolean {
  if (clientFlag) return true;
  if (!ua) return false;
  return BOT_PATTERN.test(ua);
}

export function parseUserAgent(ua: string): ParsedUa {
  if (!ua) {
    return { device: "unknown", os: "unknown", browser: "unknown" };
  }

  if (BOT_PATTERN.test(ua)) {
    return { device: "bot", os: "bot", browser: "bot" };
  }

  let os = "unknown";
  if (/windows nt/i.test(ua)) os = "Windows";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/mac os x/i.test(ua)) os = "macOS";
  else if (/linux/i.test(ua)) os = "Linux";
  else if (/cros/i.test(ua)) os = "ChromeOS";

  let browser = "unknown";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/firefox\//i.test(ua)) browser = "Firefox";
  else if (/chrome\//i.test(ua) && !/edg\//i.test(ua)) browser = "Chrome";
  else if (/safari\//i.test(ua) && !/chrome\//i.test(ua)) browser = "Safari";
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = "Opera";

  let device: ParsedUa["device"] = "desktop";
  if (/ipad|tablet|kindle|playbook/i.test(ua)) device = "tablet";
  else if (/mobi|iphone|ipod|android.*mobile/i.test(ua)) device = "mobile";

  return { device, os, browser };
}

export function clampString(value: unknown, max = 200): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}
