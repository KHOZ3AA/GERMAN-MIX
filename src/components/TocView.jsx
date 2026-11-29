import { BookOpen, Lock, CheckCircle2, Info } from 'lucide-react';

export function TocView({ toc, linguisticTags, onSelectPage }) {
  const readyChapters = toc.filter((c) => c.ready);
  const upcomingChapters = toc.filter((c) => !c.ready);

  return (
    <div className="space-y-8">
      {/* Linguistic Tags Guide from Page 6 */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="mb-3 flex items-center gap-2 text-base font-extrabold text-white">
          <Info className="h-5 w-5 text-blue-400" />
          الدلالات اللغوية في الكتاب (صفحة 6)
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {linguisticTags.map((tag) => (
            <div key={tag.id} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
              <span className="inline-block rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-white">
                {tag.label}
              </span>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{tag.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Active Prototype Chapters (Pages 10-19) */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white">الوحدات المفعّلة للتجربة الآن (ص 10 – ص 19)</h2>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">
            5 وحدات · 10 صفحات بالصوت الأصلي
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {readyChapters.map((ch) => (
            <button
              key={ch.id}
              onClick={() => onSelectPage(ch.startPage)}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-right transition hover:border-blue-500/60 hover:bg-slate-900"
            >
              <div className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow"
                  style={{ backgroundColor: ch.color }}
                >
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-base font-extrabold text-white group-hover:text-blue-400">
                    {ch.ar}
                  </p>
                  <p className="font-de text-xs font-medium text-slate-400">{ch.de}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-200">
                  ص {ch.startPage}{ch.endPage > ch.startPage ? `–${ch.endPage}` : ''}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> جاهز
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Remaining Book Index */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-300">باقي فهرس كتاب «سوبر ألماني» (ص 20 – ص 167)</h2>
          <span className="text-xs text-slate-500">سيتم تفريغها وتوليد صوتياتها بعد موافقتك</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingChapters.map((ch) => (
            <div
              key={ch.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/70 bg-slate-900/35 px-3.5 py-2.5 opacity-75"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-300">{ch.ar}</p>
                <p className="font-de truncate text-[11px] text-slate-500">{ch.de}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 text-xs text-slate-500">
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
