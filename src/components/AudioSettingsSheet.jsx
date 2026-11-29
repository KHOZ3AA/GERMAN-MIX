import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, Sparkles, User, Gauge, Check } from 'lucide-react';

const VOICE_CARDS = [
  {
    id: 'el_male',
    label: 'V3 — صوت رجل',
    badge: 'أحاسيس واقعية',
    desc: 'نبرة بشرية دافئة مع أحاسيس السياق (ص 10 كاملة · الباقي Florian HD)',
    premium: true,
    accent: 'amber',
  },
  {
    id: 'el_female',
    label: 'V3 — صوت امرأة',
    badge: 'أحاسيس واقعية',
    desc: 'أكسنت حيوي طبيعي وتعبيري (ص 10 كاملة · الباقي Seraphina HD)',
    premium: true,
    accent: 'amber',
  },
  {
    id: 'florian',
    label: 'Florian HD',
    badge: 'الكتاب بالكامل',
    desc: 'صوت رجل ألماني أصلي واضح — مفعّل لكل الـ 235 جملة في الـ 10 صفحات',
    premium: false,
    accent: 'blue',
  },
  {
    id: 'seraphina',
    label: 'Seraphina HD',
    badge: 'الكتاب بالكامل',
    desc: 'صوت امرأة ألمانية أصلية واضحة — مفعّل لكل الـ 235 جملة في الـ 10 صفحات',
    premium: false,
    accent: 'pink',
  },
];

const SPEEDS = [
  { val: 0.75, label: '0.75x', sub: 'بطيء للتدريب' },
  { val: 0.9, label: '0.9x', sub: 'متوسط واضح' },
  { val: 1.0, label: '1.0x', sub: 'أكسنت طبيعي' },
];

export function AudioSettingsSheet({ open, onClose, voice, setVoice, speed, setSpeed }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="surface-card relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-5 sm:rounded-3xl"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-400/40 sm:hidden" />

            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500">
                  <Volume2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-ink text-base font-bold">إعدادات النطق والأكسنت</h3>
                  <p className="text-ink-muted text-xs">اختر الصوت الألماني وسرعة الاستماع المناسبة لك</p>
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

            {/* Voices */}
            <div className="space-y-2.5">
              <p className="text-ink-muted text-xs font-bold">المتحدث الألماني</p>
              {VOICE_CARDS.map((v) => {
                const selected = voice === v.id;
                return (
                  <button
                    key={v.id}
                    onClick={() => setVoice(v.id)}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-right transition active:scale-[0.99] ${
                      selected
                        ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/40'
                        : 'surface-elevated hover:border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          v.premium
                            ? 'bg-amber-500/20 text-amber-500'
                            : v.accent === 'pink'
                              ? 'bg-pink-500/15 text-pink-500'
                              : 'bg-blue-500/15 text-blue-500'
                        }`}
                      >
                        {v.premium ? <Sparkles className="h-4 w-4" /> : <User className="h-4 w-4" />}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-ink text-sm font-bold">{v.label}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              v.premium
                                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                                : 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
                            }`}
                          >
                            {v.badge}
                          </span>
                        </div>
                        <p className="text-ink-muted mt-1 text-xs leading-relaxed">{v.desc}</p>
                      </div>
                    </div>
                    <div
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-amber-500 bg-amber-500 text-slate-950'
                          : 'border-slate-500/40'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Speed Selector */}
            <div className="mt-5">
              <p className="text-ink-muted mb-2.5 flex items-center gap-1.5 text-xs font-bold">
                <Gauge className="h-3.5 w-3.5" />
                سرعة النطق
              </p>
              <div className="grid grid-cols-3 gap-2">
                {SPEEDS.map((s) => {
                  const active = speed === s.val;
                  return (
                    <button
                      key={s.val}
                      onClick={() => setSpeed(s.val)}
                      className={`rounded-2xl border px-3 py-2.5 text-center transition active:scale-95 ${
                        active
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                          : 'surface-elevated text-ink-secondary hover:border-emerald-500/30'
                      }`}
                    >
                      <div className="font-de text-sm font-extrabold">{s.label}</div>
                      <div className="mt-0.5 text-[11px] opacity-80">{s.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={onClose}
              className="mt-5 w-full rounded-2xl bg-amber-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99]"
            >
              تطبيق وحفظ
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
