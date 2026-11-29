import { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import {
  Volume2,
  Turtle,
  RotateCcw,
  CheckCircle2,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';

export function FlashcardsView({
  phrases,
  pageLabel,
  accentColor = '#2563eb',
  masteredIds,
  onToggleMastered,
  onPlayNormal,
  onPlaySlow,
}) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const dragX = useMotionValue(0);
  const rotateDrag = useTransform(dragX, [-180, 180], [-8, 8]);
  const rightHintOpacity = useTransform(dragX, [40, 110], [0, 1]);
  const leftHintOpacity = useTransform(dragX, [-40, -110], [0, 1]);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [phrases]);

  if (!phrases.length) {
    return (
      <div className="surface-card text-ink-muted rounded-3xl p-10 text-center">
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

  const handleMarkKnown = () => {
    if (!isMastered) onToggleMastered(current.id);
    goNext();
  };

  const handleMarkReview = () => {
    if (isMastered) onToggleMastered(current.id);
    goNext();
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x > 95) {
      handleMarkKnown();
    } else if (info.offset.x < -95) {
      handleMarkReview();
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      {/* Header & Progress */}
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-ink inline-flex items-center gap-1.5 font-bold">
          <Sparkles className="h-4 w-4 text-amber-500" />
          فلاش كاردز — {pageLabel}
        </span>
        <span className="surface-elevated text-ink rounded-full px-3 py-1 text-xs font-extrabold">
          {index + 1} / {phrases.length}
        </span>
      </div>

      <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-500/20">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${((index + 1) / phrases.length) * 100}%`,
            backgroundColor: accentColor,
          }}
        />
      </div>

      {/* Stacked Deck Visual + 3D Flip + Swipe */}
      <div className="perspective-1200 relative mx-auto mb-6 min-h-[320px]">
        {/* Decorative stacked cards underneath */}
        <div className="surface-card pointer-events-none absolute inset-x-6 top-4 bottom-[-10px] rounded-3xl opacity-35" />
        <div className="surface-card pointer-events-none absolute inset-x-3 top-2 bottom-[-5px] rounded-3xl opacity-60" />

        <motion.div
          key={current.id}
          style={{ x: dragX, rotate: rotateDrag }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.45}
          onDragEnd={handleDragEnd}
          className="relative h-[320px] cursor-grab active:cursor-grabbing"
        >
          {/* Swipe Indicators */}
          <motion.div
            style={{ opacity: rightHintOpacity }}
            className="pointer-events-none absolute top-5 right-5 z-20 rounded-xl border-2 border-emerald-500 bg-emerald-500/20 px-3 py-1 text-xs font-black text-emerald-500"
          >
            حفظتها ✓
          </motion.div>
          <motion.div
            style={{ opacity: leftHintOpacity }}
            className="pointer-events-none absolute top-5 left-5 z-20 rounded-xl border-2 border-amber-500 bg-amber-500/20 px-3 py-1 text-xs font-black text-amber-500"
          >
            مراجعة ↺
          </motion.div>

          {/* True 3D Flipping Inner Container */}
          <motion.div
            onClick={handleFlip}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
            className="preserve-3d relative h-full w-full"
          >
            {/* FRONT FACE: Egyptian Arabic Prompt */}
            <div className="surface-card backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-6 text-center select-none">
              <span className="surface-elevated text-ink-muted absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-bold">
                الموقف بالمصري
              </span>
              {current.tag && (
                <span className="absolute top-4 left-4 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-300">
                  {current.tag}
                </span>
              )}

              <p className="text-ink px-2 text-2xl font-extrabold leading-relaxed sm:text-3xl">
                «{current.ar}»
              </p>
              <p className="text-ink-muted mt-4 text-xs font-medium">
                قولها بالألماني بصوت عالي، واضغط على الكارت للقلب والاستماع
              </p>
              <p className="text-ink-muted mt-1 text-[11px] opacity-70">
                (اسحب يمين = حفظتها · اسحب شمال = مراجعة)
              </p>
            </div>

            {/* BACK FACE: German + Native Audio */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="surface-card backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-6 text-center ring-2 ring-amber-500/40 select-none"
            >
              <span className="absolute top-4 right-4 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-300">
                الألماني + النطق
              </span>

              <p className="font-de text-ink px-2 text-2xl font-extrabold leading-snug sm:text-3xl">
                {current.de}
              </p>
              <p className="text-ink-secondary mt-2.5 text-base font-medium">{current.ar}</p>

              <div className="mt-5 flex items-center justify-center gap-2.5">
                <button
                  onClick={() => onPlayNormal(current)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-95"
                >
                  <Volume2 className="h-4 w-4" />
                  اسمع الأكسنت
                </button>
                <button
                  onClick={() => onPlaySlow(current)}
                  className="surface-elevated text-ink inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition hover:border-emerald-500/40 active:scale-95"
                >
                  <Turtle className="h-4 w-4 text-emerald-500" />
                  بطيء
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleMarkKnown}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/12 py-3.5 text-sm font-bold text-emerald-600 transition hover:bg-emerald-500/20 active:scale-95 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4" />
          حفظتها — التالي
        </button>
        <button
          onClick={handleMarkReview}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/12 py-3.5 text-sm font-bold text-amber-700 transition hover:bg-amber-500/20 active:scale-95 dark:text-amber-300"
        >
          <RefreshCw className="h-4 w-4" />
          محتاج أراجعها
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={goPrev}
          className="surface-elevated text-ink-secondary hover:text-ink inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold transition"
        >
          <ChevronRight className="h-4 w-4" />
          السابق
        </button>
        <button
          onClick={handleFlip}
          className="text-ink-muted hover:text-ink inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          اقلب الكارت
        </button>
        <button
          onClick={goNext}
          className="surface-elevated text-ink-secondary hover:text-ink inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold transition"
        >
          التالي
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
