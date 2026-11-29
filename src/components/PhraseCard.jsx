import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Volume2,
  Turtle,
  Mic,
  Square,
  Play,
  Star,
  AlertTriangle,
  CheckCircle2,
  Eye,
} from 'lucide-react';

const TAG_STYLES = {
  'رسمي': 'bg-blue-500/12 text-blue-600 dark:text-blue-300 border-blue-500/25',
  'غير رسمي': 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  'عامي': 'bg-amber-500/14 text-amber-700 dark:text-amber-300 border-amber-500/30',
  'تعبير مجازي': 'bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/25',
  'بذيء': 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
};

export function PhraseCard({
  phrase,
  accentColor = '#2563eb',
  studyMask = 'none', // 'none' | 'hide-ar' | 'hide-de'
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
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [studyMask, phrase.id]);

  const hideDe = studyMask === 'hide-de' && !revealed;
  const hideAr = studyMask === 'hide-ar' && !revealed;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`group relative overflow-hidden rounded-2xl p-4 transition-all duration-200 ${
        isPlaying
          ? 'surface-card ring-2 ring-blue-500/70'
          : isShadowRepeat
            ? 'surface-card ring-2 ring-amber-500/80'
            : 'surface-card hover:border-amber-500/35'
      }`}
    >
      {/* Subtle colored top accent line when playing or mastered */}
      {(isPlaying || isShadowRepeat || isMastered) && (
        <div
          className="absolute inset-x-0 top-0 h-0.5"
          style={{
            backgroundColor: isShadowRepeat
              ? '#f59e0b'
              : isPlaying
                ? accentColor
                : '#10b981',
          }}
        />
      )}

      {/* Main Content Row: Focal Circular Play Button + Bilingual Text */}
      <div className="flex items-start gap-3.5">
        {/* Focal Play / Live Waveform Button */}
        <button
          onClick={() => onPlayNormal(phrase)}
          aria-label={`استمع إلى ${phrase.de}`}
          className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-all active:scale-90 ${
            isPlaying
              ? 'text-white shadow-lg'
              : 'surface-elevated text-ink hover:bg-amber-500 hover:text-slate-950'
          }`}
          style={isPlaying ? { backgroundColor: accentColor } : undefined}
        >
          {isPlaying ? (
            <div className="flex h-4 items-end gap-0.5">
              <span className="wave-bar h-full w-1 rounded-full bg-white" />
              <span className="wave-bar h-full w-1 rounded-full bg-white" />
              <span className="wave-bar h-full w-1 rounded-full bg-white" />
              <span className="wave-bar h-full w-1 rounded-full bg-white" />
            </div>
          ) : (
            <Volume2 className="h-5 w-5" />
          )}
        </button>

        {/* Bilingual Text Block */}
        <div className="min-w-0 flex-1">
          {/* German Phrase */}
          <div
            onClick={() => (hideDe ? setRevealed(true) : onPlayNormal(phrase))}
            className="cursor-pointer select-none"
          >
            <p
              className={`font-de text-ink break-words text-left text-[17px] font-bold leading-snug tracking-tight transition-all sm:text-lg ${
                hideDe ? 'blur-md opacity-40 hover:opacity-65' : ''
              }`}
            >
              {phrase.de}
            </p>
            {hideDe && (
              <span className="text-ink-muted mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold">
                <Eye className="h-3 w-3" /> اضغط لإظهار الألماني
              </span>
            )}
          </div>

          {/* Egyptian Arabic Translation */}
          <div
            onClick={() => hideAr && setRevealed(true)}
            className={`mt-1.5 ${hideAr ? 'cursor-pointer select-none' : ''}`}
          >
            <p
              className={`text-ink-secondary text-sm font-medium leading-relaxed transition-all sm:text-[15px] ${
                hideAr ? 'blur-md opacity-35 hover:opacity-60' : ''
              }`}
            >
              {phrase.ar}
            </p>
            {hideAr && (
              <span className="text-ink-muted inline-flex items-center gap-1 text-[11px] font-semibold">
                <Eye className="h-3 w-3" /> اضغط لإظهار الترجمة
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Meta & Clean Icon Toolbar */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
        {/* Left: Linguistic Register Pill / Shadowing Pill */}
        <div className="flex flex-wrap items-center gap-1.5">
          {isShadowRepeat ? (
            <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300">
              🎙️ كرر بصوتك الآن
            </span>
          ) : phrase.tag ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                TAG_STYLES[phrase.tag] || 'surface-elevated text-ink-muted'
              }`}
            >
              {phrase.tag === 'بذيء' && <AlertTriangle className="h-3 w-3" />}
              {phrase.tag}
              {phrase.tag === 'بذيء' && ' · للفهم فقط'}
            </span>
          ) : (
            <span className="text-ink-muted text-[11px] font-medium">عام · لأي موقف</span>
          )}
        </div>

        {/* Right: Sleek Icon Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPlaySlow(phrase)}
            title="نطق بطيء وواضح (0.75x)"
            className="surface-elevated text-ink-secondary hover:text-emerald-500 inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold transition active:scale-95"
          >
            <Turtle className="h-3.5 w-3.5 text-emerald-500" />
            <span>بطيء</span>
          </button>

          <button
            onClick={() => onToggleRecord(phrase.id)}
            title={isRecording ? 'إيقاف التسجيل' : 'سجّل صوتك وقارن نطقك'}
            className={`inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold transition active:scale-95 ${
              isRecording
                ? 'animate-pulse bg-rose-600 text-white'
                : 'surface-elevated text-ink-secondary hover:text-rose-500'
            }`}
          >
            {isRecording ? (
              <Square className="h-3 w-3 fill-white" />
            ) : (
              <Mic className="h-3.5 w-3.5 text-rose-500" />
            )}
            <span className="hidden sm:inline">{isRecording ? 'إيقاف' : 'سجّل'}</span>
          </button>

          {hasRecording && !isRecording && (
            <button
              onClick={() => onPlayRecording(phrase.id)}
              title="اسمع تسجيلك"
              className={`inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold transition active:scale-95 ${
                isPlayingRecording
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
              }`}
            >
              <Play className="h-3 w-3 fill-current" />
              <span>صوتك</span>
            </button>
          )}

          <button
            onClick={() => onToggleFavorite(phrase.id)}
            title={isFavorite ? 'إزالة من كشكولي' : 'حفظ في كشكولي'}
            className={`flex h-8 w-8 items-center justify-center rounded-xl transition active:scale-90 ${
              isFavorite
                ? 'bg-amber-500/20 text-amber-500'
                : 'surface-elevated text-ink-muted hover:text-amber-500'
            }`}
          >
            <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-500' : ''}`} />
          </button>

          <button
            onClick={() => onToggleMastered(phrase.id)}
            title={isMastered ? 'تم حفظ الجملة' : 'علّم كمحفوظة'}
            className={`flex h-8 w-8 items-center justify-center rounded-xl transition active:scale-90 ${
              isMastered
                ? 'bg-emerald-500/20 text-emerald-500'
                : 'surface-elevated text-ink-muted hover:text-emerald-500'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
