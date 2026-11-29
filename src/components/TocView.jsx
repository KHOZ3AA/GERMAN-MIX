import { useState } from 'react';
import { BookOpen, Lock, CheckCircle2, Info, ChevronDown } from 'lucide-react';

export function TocView({ toc, pages, masteredIds = [], linguisticTags, onSelectPage }) {
  const [guideOpen, setGuideOpen] = useState(false);
  const readyChapters = toc.filter((c) => c.ready);
  const upcomingChapters = toc.filter((c) => !c.ready);

  const getChapterStats = (ch) => {
    const chPages = pages.filter((p) => p.chapterId === ch.id);
    const phrases = chPages.flatMap((p) => p.sections.flatMap((s) => s.phrases));
    const done = phrases.filter((ph) => masteredIds.includes(ph.id)).length;
    const pct = phrases.length ? Math.round((done / phrases.length) * 100) : 0;
    return { total: phrases.length, done, pct };
  };

  return (
    <div className="space-y-6">
      {/* Collapsible Linguistic Tags Guide from Page 6 */}
      <section className="surface-card overflow-hidden rounded-3xl">
        <button
          onClick={() => setGuideOpen((o) => !o)}
          className="flex w-full items-center justify-between p-4 text-right sm:p-5"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <Info className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-ink text-sm font-extrabold sm:text-base">
                دليل الدلالات اللغوية في الكتاب (ص 6)
              </h3>
              <p className="text-ink-muted text-xs">
                رسمي · غير رسمي · عامي · تعبير مجازي · بذيء
              </p>
            </div>
          </div>
          <ChevronDown
            className={`text-ink-muted h-5 w-5 transition-transform ${guideOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {guideOpen && (
          <div
            className="grid gap-2.5 border-t p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {linguisticTags.map((tag) => (
              <div key={tag.id} className="surface-elevated rounded-2xl p-3">
                <span className="text-ink inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold">
                  {tag.label}
                </span>
                <p className="text-ink-muted mt-1.5 text-xs leading-relaxed">{tag.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Prototype Chapters (Pages 10-19) */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-ink text-lg font-extrabold">الوحدات المفعّلة الآن (ص 10 – ص 19)</h2>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            5 وحدات · 10 صفحات بالصوت الأصلي
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {readyChapters.map((ch) => {
            const stats = getChapterStats(ch);
            return (
              <button
                key={ch.id}
                onClick={() => onSelectPage(ch.startPage)}
                className="surface-card group flex flex-col gap-3 rounded-2xl p-4 text-right transition hover:border-amber-500/45 active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                      style={{ backgroundColor: ch.color }}
                    >
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-ink text-base font-extrabold group-hover:text-amber-500">
                        {ch.ar}
                      </p>
                      <p className="font-de text-ink-muted text-xs font-medium">{ch.de}</p>
                    </div>
                  </div>
                  <span className="surface-elevated text-ink shrink-0 rounded-lg px-2.5 py-1 text-xs font-extrabold">
                    ص {ch.startPage}
                    {ch.endPage > ch.startPage ? `–${ch.endPage}` : ''}
                  </span>
                </div>

                {/* Progress Bar inside Chapter Card */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-ink-muted font-semibold">
                      حفظت {stats.done} من {stats.total} جملة
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-500">
                      <CheckCircle2 className="h-3 w-3" /> {stats.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-500/20">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${stats.pct}%`, backgroundColor: ch.color }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Remaining Book Index */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-ink-secondary text-base font-bold">
            باقي فهرس كتاب «سوبر ألماني» (ص 20 – ص 167)
          </h2>
          <span className="text-ink-muted text-xs">في النسخة الكاملة</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingChapters.map((ch) => (
            <div
              key={ch.id}
              className="surface-elevated flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 opacity-70"
            >
              <div className="min-w-0">
                <p className="text-ink-secondary truncate text-sm font-bold">{ch.ar}</p>
                <p className="font-de text-ink-muted truncate text-[11px]">{ch.de}</p>
              </div>
              <div className="text-ink-muted flex shrink-0 items-center gap-1.5 text-xs">
                <span>ص {ch.startPage}</span>
                <Lock className="h-3.5 w-3.5" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
