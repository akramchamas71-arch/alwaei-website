import Link from "next/link";
import { getVisitStats } from "@/lib/pageViews";

export const dynamic = "force-dynamic";

export default function AdminStatsPage() {
  const { visitsToday, visitsAllTime, perDay, top10 } = getVisitStats();
  // Rows are shown in reverse chronological order (newest day first).
  const days = [...perDay].reverse();

  return (
    <div>
      <h1 className="font-heading font-extrabold text-2xl mb-6">الإحصائيات</h1>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-[var(--border)] p-5">
          <div className="text-muted text-sm mb-1">زيارات اليوم</div>
          <div className="font-heading font-extrabold text-3xl">{visitsToday}</div>
        </div>
        <div className="bg-white rounded-lg border border-[var(--border)] p-5">
          <div className="text-muted text-sm mb-1">إجمالي الزيارات</div>
          <div className="font-heading font-extrabold text-3xl">{visitsAllTime}</div>
        </div>
      </div>

      <h2 className="font-heading font-bold text-lg mb-3">الزيارات خلال آخر 14 يوماً</h2>
      <div className="bg-white rounded-lg border border-[var(--border)] overflow-x-auto mb-8">
        <table className="w-full text-sm">
          <thead className="bg-[var(--background)] text-start">
            <tr>
              <th className="p-3 text-start">التاريخ</th>
              <th className="p-3 text-start">الزيارات</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date} className="border-t border-[var(--border)]">
                <td className="p-3 text-muted whitespace-nowrap">{d.date}</td>
                <td className="p-3 font-semibold">{d.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="font-heading font-bold text-lg mb-3">أكثر 10 مقالات قراءة</h2>
      <div className="bg-white rounded-lg border border-[var(--border)] overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[var(--background)] text-start">
            <tr>
              <th className="p-3 text-start">العنوان</th>
              <th className="p-3 text-start">الرابط (slug)</th>
              <th className="p-3 text-start">المشاهدات</th>
            </tr>
          </thead>
          <tbody>
            {top10.map((a) => (
              <tr key={a.id} className="border-t border-[var(--border)]">
                <td className="p-3 font-semibold max-w-xs truncate">
                  <Link
                    href={`/article/${a.slug}`}
                    target="_blank"
                    className="text-brand hover:underline"
                  >
                    {a.title}
                  </Link>
                </td>
                <td className="p-3 text-muted" dir="ltr">
                  {a.slug}
                </td>
                <td className="p-3 font-semibold">{a.views}</td>
              </tr>
            ))}
            {top10.length === 0 && (
              <tr>
                <td colSpan={3} className="p-6 text-center text-muted">
                  لا توجد بيانات بعد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
