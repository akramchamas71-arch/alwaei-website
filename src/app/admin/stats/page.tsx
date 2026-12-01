import Link from "next/link";
import {
  getTopArticles,
  getVisitsAllTime,
  getVisitsPerDay,
  getVisitsToday,
} from "@/lib/analytics";

// Live numbers on every load, same as the other admin pages.
export const dynamic = "force-dynamic";

export default function AdminStatsPage() {
  const today = getVisitsToday();
  const allTime = getVisitsAllTime();
  const perDay = getVisitsPerDay(14);
  const top = getTopArticles(10);

  return (
    <div>
      <h1 className="font-heading font-extrabold text-2xl mb-6">الإحصائيات</h1>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-[var(--border)] p-5">
          <p className="text-sm text-muted mb-1">زيارات اليوم</p>
          <p className="font-heading font-extrabold text-3xl">
            {today.toLocaleString("ar-EG")}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-[var(--border)] p-5">
          <p className="text-sm text-muted mb-1">إجمالي الزيارات</p>
          <p className="font-heading font-extrabold text-3xl">
            {allTime.toLocaleString("ar-EG")}
          </p>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="font-heading font-extrabold text-lg mb-3">
          الزيارات خلال آخر 14 يومًا
        </h2>
        <div className="bg-white rounded-lg border border-[var(--border)] overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--background)]">
              <tr>
                <th className="p-3 text-start">التاريخ</th>
                <th className="p-3 text-start">الزيارات</th>
              </tr>
            </thead>
            <tbody>
              {perDay.map((d) => (
                <tr key={d.day} className="border-t border-[var(--border)]">
                  <td className="p-3 text-muted">{d.day}</td>
                  <td className="p-3 font-semibold">
                    {d.count.toLocaleString("ar-EG")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-heading font-extrabold text-lg mb-3">
          أكثر المقالات قراءة
        </h2>
        <div className="bg-white rounded-lg border border-[var(--border)] overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--background)]">
              <tr>
                <th className="p-3 text-start">#</th>
                <th className="p-3 text-start">العنوان</th>
                <th className="p-3 text-start">الرابط</th>
                <th className="p-3 text-start">المشاهدات</th>
              </tr>
            </thead>
            <tbody>
              {top.map((a, i) => (
                <tr key={a.id} className="border-t border-[var(--border)]">
                  <td className="p-3 text-muted">{i + 1}</td>
                  <td className="p-3 font-semibold max-w-xs truncate">
                    <Link
                      href={`/article/${a.slug}`}
                      target="_blank"
                      className="hover:text-brand"
                    >
                      {a.title}
                    </Link>
                  </td>
                  <td className="p-3 text-muted" dir="ltr">
                    {a.slug}
                  </td>
                  <td className="p-3 font-semibold">
                    {a.views.toLocaleString("ar-EG")}
                  </td>
                </tr>
              ))}
              {top.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-muted">
                    لا توجد بيانات بعد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

