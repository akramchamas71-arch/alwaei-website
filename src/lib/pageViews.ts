import { db } from "./db";
import { incrementViews } from "./data";

const BOT_RE = /bot|spider|crawl|curl|wget|facebookexternalhit/i;

export function isBot(userAgent: string | null): boolean {
  if (!userAgent || !userAgent.trim()) return true;
  return BOT_RE.test(userAgent);
}

// Synchronous and never throws: analytics must not break page rendering.
export function recordPageView(
  path: string,
  articleId: number | null,
  userAgent: string | null
): void {
  try {
    if (isBot(userAgent)) return;
    db.prepare("INSERT INTO page_views (path, article_id) VALUES (?, ?)").run(
      path,
      articleId
    );
    if (articleId !== null) incrementViews(articleId);
  } catch (err) {
    console.error("[pageviews] record failed:", err);
  }
}

export type VisitStats = {
  visitsToday: number;
  visitsAllTime: number;
  perDay: { date: string; count: number }[];
  top10: { id: number; slug: string; title: string; views: number }[];
};

export function getVisitStats(): VisitStats {
  // created_at is stored by datetime('now') (UTC, "YYYY-MM-DD HH:MM:SS"),
  // so comparing against date('now') gives the start of today in UTC.
  const today = db
    .prepare("SELECT COUNT(*) AS c FROM page_views WHERE created_at >= date('now')")
    .get() as { c: number };
  const all = db.prepare("SELECT COUNT(*) AS c FROM page_views").get() as {
    c: number;
  };

  const dayRows = db
    .prepare(
      `SELECT date(created_at) AS d, COUNT(*) AS c
       FROM page_views
       WHERE created_at >= date('now', '-13 days')
       GROUP BY date(created_at)`
    )
    .all() as { d: string; c: number }[];
  const counts = new Map(dayRows.map((r) => [r.d, Number(r.c)]));

  // Last 14 days in UTC, oldest first, including zero-count days.
  const perDay: { date: string; count: number }[] = [];
  const now = Date.now();
  for (let i = 13; i >= 0; i--) {
    const date = new Date(now - i * 86400000).toISOString().slice(0, 10);
    perDay.push({ date, count: counts.get(date) ?? 0 });
  }

  const top10 = (
    db
      .prepare(
        "SELECT id, slug, title, views FROM articles WHERE status='published' ORDER BY views DESC LIMIT 10"
      )
      .all() as VisitStats["top10"]
  ).map((r) => ({ ...r }));

  return {
    visitsToday: Number(today.c),
    visitsAllTime: Number(all.c),
    perDay,
    top10,
  };
}
