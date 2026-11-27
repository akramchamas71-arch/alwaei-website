"use client";

import { saveArticleAction } from "@/app/admin/actions";
import type { Article, Category } from "@/lib/data";

export default function ArticleForm({
  article,
  categories,
}: {
  article?: Article;
  categories: Category[];
}) {
  return (
    <form action={saveArticleAction} className="space-y-5 max-w-3xl">
      {article && <input type="hidden" name="id" value={article.id} />}
      {article?.cover_image && (
        <input type="hidden" name="existing_cover_image" value={article.cover_image} />
      )}
      {article?.pdf_file && (
        <input type="hidden" name="existing_pdf_file" value={article.pdf_file} />
      )}
      {article?.video_file && (
        <input type="hidden" name="existing_video_file" value={article.video_file} />
      )}

      <div>
        <label className="block text-sm font-semibold mb-1">العنوان</label>
        <input
          name="title"
          defaultValue={article?.title}
          required
          className="w-full border border-[var(--border)] rounded-lg px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">
          الرابط المختصر (slug) - اتركه فارغاً ليُنشأ تلقائياً
        </label>
        <input
          name="slug"
          defaultValue={article?.slug}
          dir="ltr"
          className="w-full border border-[var(--border)] rounded-lg px-3 py-2 font-mono text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">الملخص</label>
        <textarea
          name="excerpt"
          defaultValue={article?.excerpt}
          rows={2}
          className="w-full border border-[var(--border)] rounded-lg px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">المحتوى</label>
        <textarea
          name="content"
          defaultValue={article?.content}
          rows={16}
          className="w-full border border-[var(--border)] rounded-lg px-3 py-2 leading-8"
        />
        <p className="text-xs text-muted mt-1">
          افصل بين الفقرات بسطر فارغ. يمكنك ترك هذا الحقل فارغاً إذا كان
          المقال عبارة عن ملف PDF فقط (أرفقه أدناه) بلا نص مكتوب.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">القسم</label>
          <select
            name="category_id"
            defaultValue={article?.category_id}
            className="w-full border border-[var(--border)] rounded-lg px-3 py-2"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">الكاتب</label>
          <input
            name="author_name"
            defaultValue={article?.author_name}
            className="w-full border border-[var(--border)] rounded-lg px-3 py-2"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">تاريخ النشر</label>
          <input
            type="date"
            name="published_at"
            defaultValue={article?.published_at?.slice(0, 10)}
            className="w-full border border-[var(--border)] rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">الحالة</label>
          <select
            name="status"
            defaultValue={article?.status || "published"}
            className="w-full border border-[var(--border)] rounded-lg px-3 py-2"
          >
            <option value="published">منشور</option>
            <option value="draft">مسودة</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">صورة الغلاف</label>
        <input type="file" name="cover_image" accept="image/*" className="block" />
        {article?.cover_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.cover_image}
            alt="الغلاف الحالي"
            className="mt-2 h-28 rounded-lg object-cover"
          />
        )}
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">فيديو (اختياري)</label>
        <input
          type="file"
          name="video_file"
          accept="video/mp4,video/webm,video/quicktime"
          className="block"
        />
        <p className="text-xs text-muted mt-1">
          مقابلة أو محاضرة مصوّرة (MP4 يفضَّل، حتى 140 ميغابايت تقريباً). يظهر
          الفيديو في مشغّل أعلى صفحة المقال، وتُستعمل صورة الغلاف واجهةً له.
        </p>
        {article?.video_file && (
          <div className="mt-2 space-y-2">
            <video
              src={article.video_file}
              controls
              preload="metadata"
              className="h-40 rounded-lg bg-black"
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="remove_video" value="1" />
              حذف الفيديو الحالي
            </label>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">ملف PDF (اختياري)</label>
        <input type="file" name="pdf_file" accept="application/pdf" className="block" />
        <p className="text-xs text-muted mt-1">
          إن رفعت ملفاً هنا، يظهر للزوار زر &quot;تحميل الملف&quot; في صفحة
          المقال. إن تركت حقل المحتوى فارغاً، سيُعرض هذا الملف مباشرة كمقال
          كامل بدل النص.
        </p>
        {article?.pdf_file && (
          <a
            href={article.pdf_file}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm text-brand underline"
          >
            عرض الملف الحالي ↗
          </a>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_featured"
          defaultChecked={!!article?.is_featured}
        />
        إبراز المقالة في الصفحة الرئيسية
      </label>

      <button
        type="submit"
        className="bg-brand text-white px-6 py-2.5 rounded-lg font-heading font-bold hover:bg-brand-dark transition"
      >
        حفظ
      </button>
    </form>
  );
}
