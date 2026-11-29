import { useState, useMemo, useEffect } from 'react';
import { Volume2, CheckCircle2, XCircle, Trophy, RotateCcw, Headphones, MessageSquare } from 'lucide-react';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizView({ phrases, allPhrases, pageLabel, onPlayNormal }) {
  const [mode, setMode] = useState('listen'); // 'listen' (hear DE -> pick AR) | 'situation' (read AR -> pick DE)
  const [seed, setSeed] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [score, setScore] = useState(0);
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
    setFinished(false);
  }, [phrases, mode, seed]);

  const currentQ = questions[qIndex];

  useEffect(() => {
    if (mode === 'listen' && currentQ && !finished && selectedId === null) {
      onPlayNormal(currentQ.target);
    }
  }, [qIndex, mode, finished, currentQ, selectedId, onPlayNormal]);

  if (!questions.length) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 text-center text-slate-400">
        لا توجد جمل كافية لعمل اختبار.
      </div>
    );
  }

  const handleAnswer = (opt) => {
    if (selectedId) return;
    setSelectedId(opt.id);
    if (opt.id === currentQ.target.id) {
      setScore((s) => s + 1);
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

  const restart = () => {
    setSeed((s) => s + 1);
  };

  if (finished) {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-800 bg-slate-900/80 p-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
          <Trophy className="h-9 w-9" />
        </div>
        <h3 className="text-2xl font-black text-white">عاش يا بطل!</h3>
        <p className="mt-2 text-slate-300">
          جبت <span className="font-extrabold text-emerald-400">{score}</span> من{' '}
          <span className="font-bold text-white">{questions.length}</span> ({percent}%) في اختبار {pageLabel}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {percent >= 80
            ? 'أداء ممتاز! الأكسنت والجمل ثبتت معاك تمام.'
            : 'كويس جداً! اسمع الصوتيات تاني وجرب اختبار جديد لتثبيت الجمل.'}
        </p>
        <button
          onClick={restart}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-500"
        >
          <RotateCcw className="h-4 w-4" />
          اختبار جديد
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      {/* Mode Switcher */}
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-1.5">
        <button
          onClick={() => setMode('listen')}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            mode === 'listen'
              ? 'bg-blue-600 text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Headphones className="h-4 w-4" />
          اسمع الألماني واختار المعنى
        </button>
        <button
          onClick={() => setMode('situation')}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            mode === 'situation'
              ? 'bg-blue-600 text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          الموقف بالمصري ← الألماني
        </button>
      </div>

      {/* Question Header */}
      <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
        <span>سؤال {qIndex + 1} من {questions.length}</span>
        <span className="font-bold text-emerald-400">النتيجة: {score}</span>
      </div>

      {/* Question Prompt */}
      <div className="mb-5 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 text-center">
        {mode === 'listen' ? (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-blue-400">اسمع الجملة بالأكسنت الألماني واختار معناها</p>
            <button
              onClick={() => onPlayNormal(currentQ.target)}
              className="mx-auto inline-flex items-center gap-2.5 rounded-2xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 active:scale-95"
            >
              <Volume2 className="h-5 w-5" />
              شغّل الصوت تاني
            </button>
            {selectedId && (
              <p className="font-de pt-2 text-lg font-bold text-slate-200">{currentQ.target.de}</p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-amber-400">هتقول إيه بالألماني في الموقف ده؟</p>
            <p className="text-2xl font-black text-white">«{currentQ.target.ar}»</p>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="space-y-2.5">
        {currentQ.options.map((opt) => {
          const isCorrect = opt.id === currentQ.target.id;
          const isPicked = selectedId === opt.id;
          let style = 'border-slate-800 bg-slate-900/75 text-slate-200 hover:border-slate-700 hover:bg-slate-900';
          if (selectedId) {
            if (isCorrect) {
              style = 'border-emerald-500 bg-emerald-500/15 text-emerald-200';
            } else if (isPicked) {
              style = 'border-rose-500 bg-rose-500/15 text-rose-200';
            } else {
              style = 'border-slate-800/60 bg-slate-900/40 text-slate-500';
            }
          }

          return (
            <button
              key={opt.id}
              onClick={() => handleAnswer(opt)}
              disabled={!!selectedId}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-right transition ${style}`}
            >
              <span className={mode === 'situation' ? 'font-de text-left text-base font-bold' : 'text-base font-bold'}>
                {mode === 'listen' ? opt.ar : opt.de}
              </span>
              {selectedId && isCorrect && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />}
              {selectedId && isPicked && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-rose-400" />}
            </button>
          );
        })}
      </div>

      {selectedId && (
        <button
          onClick={handleNext}
          className="mt-5 w-full rounded-2xl bg-blue-600 py-3.5 text-sm font-extrabold text-white transition hover:bg-blue-500 active:scale-[0.99]"
        >
          {qIndex + 1 >= questions.length ? 'عرض النتيجة النهائية' : 'السؤال التالي ←'}
        </button>
      )}
    </div>
  );
}
