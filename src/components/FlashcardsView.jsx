import { useState, useEffect } from 'react';
import { Volume2, Turtle, RotateCcw, CheckCircle2, RefreshCw, ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';

export function FlashcardsView({
  phrases,
  pageLabel,
  masteredIds,
  onToggleMastered,
  onPlayNormal,
  onPlaySlow,
}) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [phrases]);

  if (!phrases.length) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center text-slate-400">
        لا توجد جمل مطابقة للفلتر الحالي.
      </div>
    );
  }

  const current = phrases[index % phrases.length];
  const isMastered = masteredIds.includes(current.id);

  const handleFlip = () => {
    const nextFlipped = !flipped;
    setFlipped(nextFlipped);
    if (nextFlipped) {
      onPlayNormal(current);
    }
  };

  const goNext = () => {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % phrases.length);
  };

  const goPrev = () => {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + phrases.length) % phrases.length);
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between text-sm text-slate-400">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
          <Sparkles className="h-4 w-4 text-amber-400" />
          فلاش كاردز — {pageLabel}
        </span>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-slate-200">
          {index + 1} / {phrases.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-l from-blue-500 to-emerald-400 transition-all duration-300"
          style={{ width: `${((index + 1) / phrases.length) * 100}%` }}
        />
      </div>

      {/* Card */}
      <div
        onClick={handleFlip}
        className={`relative flex min-h-[290px] cursor-pointer flex-col items-center justify-center rounded-3xl border p-6 text-center transition-all duration-300 select-none ${
          flipped
            ? 'border-blue-500/60 bg-gradient-to-b from-blue-950/50 to-slate-900 shadow-2xl shadow-blue-500/10'
            : 'border-slate-800 bg-gradient-to-b from-slate-900 to-slate-900/80 hover:border-slate-700'
        }`}
      >
        <span className="absolute top-4 right-4 rounded-full bg-slate-800/80 px-3 py-1 text-xs font-semibold text-slate-300">
          {flipped ? 'الألماني + النطق' : 'الموقف بالمصري'}
        </span>

        {current.tag && (
          <span className="absolute top-4 left-4 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300">
            {current.tag}
          </span>
        )}

        {!flipped ? (
          <div className="space-y-4 px-2">
            <p className="text-2xl font-extrabold leading-relaxed text-white sm:text-3xl">
              «{current.ar}»
            </p>
            <p className="text-xs font-medium text-slate-400">
              حاول تقولها بالألماني بصوت عالي، وبعدين اضغط على الكارت عشان تسمع النطق الصح
            </p>
          </div>
        ) : (
          <div className="w-full space-y-4 px-2" onClick={(e) => e.stopPropagation()}>
            <p className="font-de text-2xl font-extrabold leading-snug text-white sm:text-3xl">
              {current.de}
            </p>
            <p className="text-base font-medium text-slate-300">{current.ar}</p>

            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                onClick={() => onPlayNormal(current)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500 active:scale-95"
              >
                <Volume2 className="h-4 w-4" />
                اسمع الأكسنت
              </button>
              <button
                onClick={() => onPlaySlow(current)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700 active:scale-95"
              >
                <Turtle className="h-4 w-4 text-emerald-400" />
                بطيء
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          onClick={() => {
            if (!isMastered) onToggleMastered(current.id);
            goNext();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 py-3 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/25 active:scale-95"
        >
          <CheckCircle2 className="h-4 w-4" />
          حفظتها — اللي بعده
        </button>
        <button
          onClick={() => {
            if (isMastered) onToggleMastered(current.id);
            goNext();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/15 py-3 text-sm font-bold text-amber-300 transition hover:bg-amber-500/25 active:scale-95"
        >
          <RefreshCw className="h-4 w-4" />
          محتاج أراجعها
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={goPrev}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
        >
          <ChevronRight className="h-4 w-4" />
          السابق
        </button>
        <button
          onClick={handleFlip}
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          اقلب الكارت
        </button>
        <button
          onClick={goNext}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
        >
          التالي
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
