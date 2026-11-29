import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  Headphones,
  MessageSquare,
  Star,
} from 'lucide-react';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizView({
  phrases,
  allPhrases,
  pageLabel,
  favorites = [],
  onToggleFavorite,
  onPlayNormal,
}) {
  const [mode, setMode] = useState('listen'); // 'listen' | 'situation'
  const [seed, setSeed] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [score, setScore] = useState(0);
  const [missedPhrases, setMissedPhrases] = useState([]);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    const pool = phrases.length >= 4 ? phrases : allPhrases;
    const chosen = shuffle(phrases).slice(0, Math.min(8, phrases.length));
    return chosen.map((target) => {
      const distractors = shuffle(
        pool.filter((p) => p.id !== target.id && p.ar !== target.ar && p.de !== target.de)
      ).slice(0, 3);
      return {
        target,
        options: shuffle([target, ...distractors]),
      };
    });
  }, [phrases, allPhrases, seed]);

  useEffect(() => {
    setQIndex(0);
    setSelectedId(null);
    setScore(0);
    setMissedPhrases([]);
    setFinished(false);
  }, [phrases, mode, seed]);

  const currentQ = questions[qIndex];

  useEffect(() => {
    if (mode === 'listen' && currentQ && !finished && selectedId === null) {
      onPlayNormal(currentQ.target);
    }
  }, [qIndex, mode, finished, currentQ, selectedId, onPlayNormal]);

  useEffect(() => {
    if (finished && questions.length > 0) {
      const pct = Math.round((score / questions.length) * 100);
      if (pct >= 70) {
        confetti({
          particleCount: 75,
          spread: 65,
          origin: { y: 0.6 },
        });
      }
    }
  }, [finished, score, questions.length]);

  if (!questions.length) {
    return (
      <div className="surface-card text-ink-muted rounded-3xl p-8 text-center">
        لا توجد جمل كافية لعمل اختبار.
      </div>
    );
  }

  const handleAnswer = (opt) => {
    if (selectedId) return;
    setSelectedId(opt.id);
    if (opt.id === currentQ.target.id) {
      setScore((s) => s + 1);
    } else {
      setMissedPhrases((prev) => [...prev, currentQ.target]);
    }
    onPlayNormal(currentQ.target);
  };

  const handleNext = () => {
    if (qIndex + 1 >= questions.length) {
      setFinished(true);
    } else {
      setSelectedId(null);
      setQIndex((i) => i + 1);
    }
  };

  if (finished) {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="surface-card mx-auto max-w-xl rounded-3xl p-6 text-center sm:p-8"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
          <Trophy className="h-9 w-9" />
        </div>
        <h3 className="text-ink text-2xl font-black">
          {percent >= 80 ? 'ممتاز جداً! 🎉' : percent >= 50 ? 'عاش يا بطل!' : 'بداية كويسة!'}
        </h3>
        <p className="text-ink-secondary mt-2 text-base">
          جبت <span className="font-extrabold text-emerald-500">{score}</span> من{' '}
          <span className="text-ink font-bold">{questions.length}</span> ({percent}%) في اختبار{' '}
          {pageLabel}
        </p>

        {/* Review Missed Phrases directly */}
        {missedPhrases.length > 0 && (
          <div className="mt-6 space-y-2 text-right">
            <p className="text-ink-muted text-xs font-bold">
              جمل تستاهل مراجعة سريعة ({missedPhrases.length}):
            </p>
            {missedPhrases.map((ph) => {
              const isFav = favorites.includes(ph.id);
              return (
                <div
                  key={ph.id}
                  className="surface-elevated flex items-center justify-between gap-3 rounded-2xl p-3"
                >
                  <div className="min-w-0">
                    <p className="font-de text-ink truncate text-left text-sm font-bold">{ph.de}</p>
                    <p className="text-ink-muted truncate text-xs">{ph.ar}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      onClick={() => onPlayNormal(ph)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500 hover:bg-amber-500 hover:text-slate-950"
                      title="استمع"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    {onToggleFavorite && (
                      <button
                        onClick={() => onToggleFavorite(ph.id)}
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                          isFav ? 'bg-amber-500/20 text-amber-500' : 'text-ink-muted hover:text-amber-500'
                        }`}
                        title="أضف لكشكولي"
                      >
                        <Star className={`h-4 w-4 ${isFav ? 'fill-amber-500' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button
          onClick={() => setSeed((s) => s + 1)}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
          اختبار جديد
        </button>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      {/* Mode Switcher */}
      <div className="surface-card mb-5 grid grid-cols-2 gap-1.5 rounded-2xl p-1.5">
        <button
          onClick={() => setMode('listen')}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            mode === 'listen'
              ? 'bg-amber-500 text-slate-950 shadow'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <Headphones className="h-4 w-4" />
          اسمع الألماني واختار المعنى
        </button>
        <button
          onClick={() => setMode('situation')}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            mode === 'situation'
              ? 'bg-amber-500 text-slate-950 shadow'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          الموقف بالمصري ← الألماني
        </button>
      </div>

      {/* Progress Bar & Counter */}
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="text-ink-muted font-semibold">
          سؤال {qIndex + 1} من {questions.length}
        </span>
        <span className="font-extrabold text-emerald-500">النتيجة: {score}</span>
      </div>
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-500/20">
        <div
          className="h-full rounded-full bg-amber-500 transition-all duration-300"
          style={{ width: `${((qIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Animated Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${mode}-${qIndex}-${seed}`}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 16 }}
          transition={{ duration: 0.2 }}
        >
          <div className="surface-card mb-5 rounded-3xl p-6 text-center">
            {mode === 'listen' ? (
              <div className="space-y-3">
                <p className="text-xs font-bold text-amber-500">
                  اسمع الجملة بالأكسنت الألماني واختار معناها
                </p>
                <button
                  onClick={() => onPlayNormal(currentQ.target)}
                  className="mx-auto inline-flex items-center gap-2.5 rounded-2xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-95"
                >
                  <Volume2 className="h-5 w-5" />
                  شغّل الصوت تاني
                </button>
                {selectedId && (
                  <p className="font-de text-ink pt-2 text-lg font-bold">{currentQ.target.de}</p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-bold text-amber-500">هتقول إيه بالألماني في الموقف ده؟</p>
                <p className="text-ink text-2xl font-black">«{currentQ.target.ar}»</p>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQ.options.map((opt) => {
              const isCorrect = opt.id === currentQ.target.id;
              const isPicked = selectedId === opt.id;
              const isWrongPick = selectedId && isPicked && !isCorrect;

              let style = 'surface-card text-ink hover:border-amber-500/45';
              if (selectedId) {
                if (isCorrect) {
                  style =
                    'border border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200';
                } else if (isPicked) {
                  style = 'border border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200';
                } else {
                  style = 'surface-elevated text-ink-muted opacity-55';
                }
              }

              return (
                <motion.button
                  key={opt.id}
                  animate={isWrongPick ? { x: [0, -7, 7, -4, 4, 0] } : undefined}
                  transition={{ duration: 0.32 }}
                  onClick={() => handleAnswer(opt)}
                  disabled={!!selectedId}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-right transition active:scale-[0.99] ${style}`}
                >
                  <span
                    className={
                      mode === 'situation'
                        ? 'font-de text-left text-base font-bold'
                        : 'text-base font-bold'
                    }
                  >
                    {mode === 'listen' ? opt.ar : opt.de}
                  </span>
                  {selectedId && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  )}
                  {isWrongPick && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {selectedId && (
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={handleNext}
          className="mt-5 w-full rounded-2xl bg-amber-500 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.99]"
        >
          {qIndex + 1 >= questions.length ? 'عرض النتيجة النهائية' : 'السؤال التالي ←'}
        </motion.button>
      )}
    </div>
  );
}
