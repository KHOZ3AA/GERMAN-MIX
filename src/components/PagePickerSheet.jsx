import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, ArrowLeft, CheckCircle2 } from 'lucide-react';

export function PagePickerSheet({
  open,
  onClose,
  pages,
  currentPageNum,
  masteredIds,
  onSelectPage,
  jumpNotice,
  onClearNotice,
}) {
  const [inputVal, setInputVal] = useState(String(currentPageNum));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSelectPage(inputVal);
    const num = Number(inputVal);
    if (pages.some((p) => p.page === num)) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Sheet / Modal */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="surface-card relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 sm:rounded-3xl"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            {/* Drag Handle on Mobile */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-400/40 sm:hidden" />

            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-ink text-base font-bold">اختر صفحة من الكتاب</h3>
                  <p className="text-ink-muted text-xs">اكتب رقم الصفحة المفتوحة قدامك أو اختار مباشرة</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="surface-elevated text-ink-muted hover:text-ink rounded-xl p-2 transition"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Numeric Page Jump */}
            <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
              <input
                type="number"
                inputMode="numeric"
                min={10}
                max={167}
                value={inputVal}
                onChange={(e) => {
                  setInputVal(e.target.value);
                  if (jumpNotice) onClearNotice();
                }}
                placeholder="رقم الصفحة (10 - 167)"
                className="surface-elevated text-ink flex-1 rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-amber-500/50 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400 active:scale-95"
              >
                <span>انتقال</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </form>

            {jumpNotice && (
              <div className="mb-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-600 dark:text-amber-300">
                {jumpNotice}
              </div>
            )}

            {/* Visual Grid of Ready Pages (10–19) */}
            <div className="mb-2 flex items-center justify-between">
              <span className="text-ink-muted text-xs font-semibold">الصفحات المفعّلة بالصوت (ص 10 – ص 19)</span>
              <span className="text-xs font-bold text-emerald-500">10 صفحات جاهزة</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {pages.map((p) => {
                const phrases = p.sections.flatMap((s) => s.phrases);
                const doneCount = phrases.filter((ph) => masteredIds.includes(ph.id)).length;
                const pct = phrases.length ? Math.round((doneCount / phrases.length) * 100) : 0;
                const isCurrent = p.page === currentPageNum;

                return (
                  <button
                    key={p.page}
                    onClick={() => {
                      onSelectPage(p.page);
                      onClose();
                    }}
                    className={`group relative overflow-hidden rounded-2xl border p-3.5 text-right transition active:scale-[0.98] ${
                      isCurrent
                        ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/40'
                        : 'surface-elevated hover:border-amber-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-extrabold text-white"
                        style={{ backgroundColor: p.color }}
                      >
                        ص {p.page}
                      </span>
                      {pct === 100 ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <span className="text-ink-muted text-[11px] font-semibold">
                          {doneCount}/{phrases.length}
                        </span>
                      )}
                    </div>
                    <p className="text-ink mt-2 truncate text-sm font-bold">{p.chapterAr}</p>
                    <p className="font-de text-ink-muted truncate text-[11px]">{p.chapterDe}</p>
                    <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-500/20">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: p.color }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
