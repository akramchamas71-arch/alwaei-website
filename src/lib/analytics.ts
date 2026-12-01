import { db } from "./db";

// Substrings (matched case-insensitively) that identify crawlers, link
// unfurlers and HTTP tooling. Requests matching any of these are not
// recorded. A missing User-Agent is treated as a bot.
const BOT_PATTERNS = [
  "bot",
  "spider",
  "crawl",
  "curl",
  "wget",
  "facebookexternalhit",
  "slurp",
  "headlesschrome",
  "lighthouse",
  "telegrambot",
  "google-inspectiontool",
  "bingpreview",
  "python-requests",
  "go-http-client",
  "axios",
];

export function isBot(userAgent: string | null): boolean {
  if (!userAgent) return true;
  const ua = userAgent.toLowerCase();
  return BOT_PATTERNS.some((p) => ua.includes(p));
}

// Next.js router prefetches (<Link> hover/viewport) hit the same route
// and would otherwise be counted as extra visits.
export function isPrefetch(h: Headers): boolean {
  return (
    h.get("next-router-prefetch") !== null ||
    h.get("purpose") === "prefetch" ||
    (h.get("sec-purpose") ?? "").includes("prefetch")
  );
}

// Single INSERT, no transaction. Never throws: a tracking failure must
// not break page rendering.
export function recordPageView(path: string, articleId: number | null): void {
  try {
    db.prepare("INSERT INTO page_views (path, article_id) VALUES (?, ?)").run(
      path,
      articleId
    );
  } catch (err) {
    console.error("[analytics] record failed:", err);
  }
}

// ---- Read helpers for /admin/stats ----

export function getVisitsToday(): number {
  const row = db
    .prepare("SELECT COUNT(*) AS n FROM page_views WHERE date(created_at) = date('now')")
    .get() as { n: number };
  return Number(row.n);
}

export function getVisitsAllTime(): number {
  const row = db.prepare("SELECT COUNT(*) AS n FROM page_views").get() as {
    n: number;
  };
  return Number(row.n);
}

// Returns exactly `days` UTC calendar days, newest first, with zero-filled gaps.
export function getVisitsPerDay(days = 14): { day: string; count: number }[] {
  const rows = db
    .prepare(
      `SELECT date(created_at) AS day, COUNT(*) AS count
       FROM page_views
       WHERE created_at >= datetime('now', ?)
       GROUP BY day`
    )
    .all(`-${days - 1} days`) as { day: string; count: number }[];

  const counts = new Map(rows.map((r) => [r.day, Number(r.count)]));
  const out: { day: string; count: number }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, count: counts.get(key) ?? 0 });
  }
  return out;
}

export type TopArticle = {
  id: number;
  title: string;
  slug: string;
  views: number;
};

export function getTopArticles(limit = 10): TopArticle[] {
  const rows = db
    .prepare(
      `SELECT id, title, slug, views FROM articles
       WHERE status = 'published'
       ORDER BY views DESC, published_at DESC
       LIMIT ?`
    )
    .all(limit) as TopArticle[];
  // node:sqlite rows have a null prototype; convert to plain objects.
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    views: Number(r.views),
  }));
}

