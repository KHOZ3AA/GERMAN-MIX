import { motion, AnimatePresence } from 'framer-motion';
import { Square, Mic, Volume2, Gauge } from 'lucide-react';

export function ShadowingDock({
  activePhrase,
  isPlaying,
  shadowingState,
  speed,
  onCycleSpeed,
  onStop,
}) {
  const visible = shadowingState.active || (isPlaying && activePhrase);
  const isRepeat = shadowingState.active && shadowingState.phase === 'repeat';

  return (
    <AnimatePresence>
      {visible && activePhrase && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          className="fixed inset-x-3 bottom-[76px] z-40 mx-auto max-w-2xl md:bottom-5"
        >
          <div
            className={`relative overflow-hidden rounded-2xl border px-4 py-3 backdrop-blur-xl transition-colors ${
              isRepeat
                ? 'border-amber-500/60 bg-amber-950/92 text-amber-50'
                : 'border-slate-700/80 bg-slate-900/95 text-white'
            }`}
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            {/* Animated Repeat Countdown Bar */}
            {isRepeat && (
              <motion.div
                key={`repeat-${shadowingState.currentIndex}`}
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: (shadowingState.pauseMs || 2000) / 1000, ease: 'linear' }}
                className="absolute inset-x-0 top-0 h-1 origin-right bg-amber-400"
              />
            )}

            <div className="flex items-center justify-between gap-3">
              {/* Left: Live Waveform / Mic status + Text */}
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isRepeat ? 'bg-amber-500 text-slate-950' : 'bg-blue-500/20 text-blue-400'
                  }`}
                >
                  {isRepeat ? (
                    <Mic className="h-5 w-5 animate-pulse" />
                  ) : isPlaying ? (
                    <div className="flex h-4 items-end gap-0.5">
                      <span className="wave-bar h-full w-1 rounded-full bg-blue-400" />
                      <span className="wave-bar h-full w-1 rounded-full bg-blue-400" />
                      <span className="wave-bar h-full w-1 rounded-full bg-blue-400" />
                      <span className="wave-bar h-full w-1 rounded-full bg-blue-400" />
                    </div>
                  ) : (
                    <Volume2 className="h-5 w-5" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {shadowingState.active && (
                      <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-bold">
                        {shadowingState.currentIndex + 1} / {shadowingState.total}
                      </span>
                    )}
                    <span className="text-[11px] font-bold opacity-85">
                      {isRepeat ? '🎙️ دورك — كرر الجملة بصوتك الآن' : 'جاري النطق بالألماني...'}
                    </span>
                  </div>
                  <p className="font-de mt-0.5 truncate text-sm font-bold text-white">
                    {activePhrase.de}
                  </p>
                </div>
              </div>

              {/* Right: Speed + Stop */}
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  onClick={onCycleSpeed}
                  title="تغيير السرعة"
                  className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  <Gauge className="h-3.5 w-3.5" />
                  <span className="font-de">{speed}x</span>
                </button>
                <button
                  onClick={onStop}
                  aria-label="إيقاف"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/90 text-white transition hover:bg-rose-500 active:scale-95"
                >
                  <Square className="h-3.5 w-3.5 fill-white" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
