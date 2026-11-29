import { Volume2, Turtle, Mic, Square, Play, Star, AlertTriangle, CheckCircle2 } from 'lucide-react';

const TAG_STYLES = {
  'رسمي': 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  'غير رسمي': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'عامي': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'تعبير مجازي': 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  'بذيء': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export function PhraseCard({
  phrase,
  isPlaying,
  isShadowRepeat,
  isFavorite,
  isMastered,
  isRecording,
  hasRecording,
  isPlayingRecording,
  onPlayNormal,
  onPlaySlow,
  onToggleFavorite,
  onToggleMastered,
  onToggleRecord,
  onPlayRecording,
}) {
  return (
    <div
      className={`group relative rounded-2xl border p-4 transition-all duration-200 ${
        isPlaying
          ? 'border-blue-500 bg-blue-950/35 shadow-lg shadow-blue-500/10'
          : isShadowRepeat
            ? 'border-amber-400 bg-amber-950/30 shadow-lg shadow-amber-500/10'
            : 'border-slate-800 bg-slate-900/75 hover:border-slate-700 hover:bg-slate-900'
      }`}
    >
      {/* Top row: Tag + Action Icons */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {phrase.tag ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                TAG_STYLES[phrase.tag] || 'bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              {phrase.tag === 'بذيء' && <AlertTriangle className="h-3 w-3" />}
              {phrase.tag}
              {phrase.tag === 'بذيء' && ' (للفهم فقط)'}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-slate-800 bg-slate-800/50 px-2.5 py-0.5 text-[11px] text-slate-400">
              مناسب لأي موقف
            </span>
          )}

          {isShadowRepeat && (
            <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              🎙️ كرر الجملة بصوتك الآن
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onToggleMastered(phrase.id)}
            title={isMastered ? 'تم حفظ الجملة' : 'علّم كمحفوظة'}
            className={`rounded-lg p-1.5 transition-colors ${
              isMastered
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => onToggleFavorite(phrase.id)}
            title={isFavorite ? 'إزالة من كشكولي' : 'حفظ في كشكولي'}
            className={`rounded-lg p-1.5 transition-colors ${
              isFavorite
                ? 'bg-amber-500/20 text-amber-400'
                : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
            }`}
          >
            <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* German Sentence (clickable to play!) */}
      <button
        onClick={() => onPlayNormal(phrase)}
        className="w-full text-left focus:outline-none active:opacity-80"
      >
        <p className="font-de break-words text-base font-bold leading-snug tracking-tight text-white sm:text-xl">
          {phrase.de}
        </p>
      </button>

      {/* Egyptian Arabic Translation */}
      <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-300 sm:text-base">
        {phrase.ar}
      </p>

      {/* Audio & Pronunciation Controls — Mobile Touch-Friendly */}
      <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3 sm:flex sm:flex-wrap sm:items-center">
        <button
          onClick={() => onPlayNormal(phrase)}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition-all sm:px-3.5 ${
            isPlaying
              ? 'animate-pulse-ring bg-blue-500 text-white'
              : 'bg-blue-600/90 text-white hover:bg-blue-500 active:scale-95'
          }`}
        >
          <Volume2 className="h-4 w-4 shrink-0" />
          <span className="truncate">{isPlaying ? 'ينطق...' : 'استمع'}</span>
        </button>

        <button
          onClick={() => onPlaySlow(phrase)}
          title="نطق بطيء وواضح (0.75x)"
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/90 px-2.5 py-2 text-xs font-semibold text-slate-200 transition-all hover:border-slate-600 hover:bg-slate-800 active:scale-95 sm:px-3"
        >
          <Turtle className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>بطيء</span>
        </button>

        <button
          onClick={() => onToggleRecord(phrase.id)}
          title="سجّل صوتك وقارن نطقك بالألماني"
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all active:scale-95 sm:px-3 ${
            isRecording
              ? 'animate-pulse border-rose-500 bg-rose-600 text-white'
              : 'border-slate-700 bg-slate-800/90 text-slate-200 hover:border-slate-600 hover:bg-slate-800'
          }`}
        >
          {isRecording ? <Square className="h-3.5 w-3.5 shrink-0 fill-white" /> : <Mic className="h-3.5 w-3.5 shrink-0 text-rose-400" />}
          <span className="truncate">{isRecording ? 'إيقاف' : 'سجّل'}</span>
        </button>

        {hasRecording && !isRecording && (
          <button
            onClick={() => onPlayRecording(phrase.id)}
            className={`col-span-3 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all sm:col-span-1 ${
              isPlayingRecording
                ? 'border-emerald-400 bg-emerald-600 text-white'
                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>اسمع تسجيلك</span>
          </button>
        )}
      </div>
    </div>
  );
}
