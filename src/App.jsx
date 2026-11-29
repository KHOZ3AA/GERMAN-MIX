import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Headphones,
  Layers,
  Target,
  Star,
  List,
  Search,
  Square,
  Play,
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Sun,
  Moon,
  Flame,
  EyeOff,
  Eye,
  Sparkles,
  Volume2,
} from 'lucide-react';
import bookData from './data/bookData.json';
import { useGermanAudio } from './hooks/useGermanAudio';
import { PhraseCard } from './components/PhraseCard';
import { FlashcardsView } from './components/FlashcardsView';
import { QuizView } from './components/QuizView';
import { TocView } from './components/TocView';
import { PagePickerSheet } from './components/PagePickerSheet';
import { AudioSettingsSheet } from './components/AudioSettingsSheet';
import { ShadowingDock } from './components/ShadowingDock';

const VOICE_SHORT_LABELS = {
  el_male: 'V3 (رجل)',
  el_female: 'V3 (امرأة)',
  florian: 'Florian HD',
  seraphina: 'Seraphina HD',
};

const ALL_PHRASES = bookData.pages.flatMap((p) =>
  p.sections.flatMap((s) =>
    s.phrases.map((ph) => ({
      ...ph,
      page: p.page,
      chapterAr: p.chapterAr,
      sectionAr: s.ar,
    }))
  )
);

function CircularProgress({ percent, size = 62, strokeWidth = 5 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#fbbf24"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <span className="font-de absolute text-xs font-extrabold text-white">{percent}%</span>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('sg_theme') || 'dark');
  const [activeTab, setActiveTab] = useState('reader');
  const [currentPageNum, setCurrentPageNum] = useState(10);
  const [jumpNotice, setJumpNotice] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('الكل');
  const [studyMask, setStudyMask] = useState('none'); // 'none' | 'hide-ar' | 'hide-de'
  const [pagePickerOpen, setPagePickerOpen] = useState(false);
  const [audioSheetOpen, setAudioSheetOpen] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sg_favorites') || '[]');
    } catch {
      return [];
    }
  });

  const [mastered, setMastered] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sg_mastered') || '[]');
    } catch {
      return [];
    }
  });

  // Daily study streak stored locally
  const [streak] = useState(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const saved = JSON.parse(localStorage.getItem('sg_streak') || 'null');
      if (!saved) {
        localStorage.setItem('sg_streak', JSON.stringify({ lastDate: today, count: 1 }));
        return 1;
      }
      if (saved.lastDate === today) return saved.count;
      const diffDays = Math.round(
        (new Date(today).getTime() - new Date(saved.lastDate).getTime()) / 86400000
      );
      const nextCount = diffDays === 1 ? saved.count + 1 : 1;
      localStorage.setItem('sg_streak', JSON.stringify({ lastDate: today, count: nextCount }));
      return nextCount;
    } catch {
      return 1;
    }
  });

  // Sync theme with <html class="dark">
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('sg_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('sg_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('sg_mastered', JSON.stringify(mastered));
  }, [mastered]);

  const audio = useGermanAudio();

  const currentPage = useMemo(
    () => bookData.pages.find((p) => p.page === currentPageNum) || bookData.pages[0],
    [currentPageNum]
  );

  // Reflect dynamic chapter accent color in CSS custom property
  useEffect(() => {
    document.documentElement.style.setProperty('--chapter-accent', currentPage.color);
  }, [currentPage.color]);

  const pagePhrases = useMemo(
    () =>
      currentPage.sections.flatMap((s) =>
        s.phrases.map((ph) => ({ ...ph, page: currentPage.page }))
      ),
    [currentPage]
  );

  const pageMasteredCount = useMemo(
    () => pagePhrases.filter((ph) => mastered.includes(ph.id)).length,
    [pagePhrases, mastered]
  );

  const pageMasteredPct = pagePhrases.length
    ? Math.round((pageMasteredCount / pagePhrases.length) * 100)
    : 0;

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return currentPage.sections
      .map((sec) => ({
        ...sec,
        phrases: sec.phrases.filter((ph) => {
          const matchesTag = tagFilter === 'الكل' || ph.tag === tagFilter;
          const matchesQuery =
            !q || ph.de.toLowerCase().includes(q) || ph.ar.toLowerCase().includes(q);
          return matchesTag && matchesQuery;
        }),
      }))
      .filter((sec) => sec.phrases.length > 0);
  }, [currentPage, searchQuery, tagFilter]);

  const filteredFlatPhrases = useMemo(
    () => filteredSections.flatMap((s) => s.phrases),
    [filteredSections]
  );

  const favoritePhrases = useMemo(
    () => ALL_PHRASES.filter((ph) => favorites.includes(ph.id)),
    [favorites]
  );

  const toggleFavorite = (id) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleMastered = (id) => {
    setMastered((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const goToPage = (num) => {
    audio.stopAudio();
    const target = Number(num);
    if (bookData.readyPages.includes(target)) {
      setCurrentPageNum(target);
      setJumpNotice(null);
      if (activeTab === 'toc' || activeTab === 'favorites') {
        setActiveTab('reader');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target >= 10 && target <= 167) {
      const ch = bookData.toc.find((c) => target >= c.startPage && target <= c.endPage);
      setJumpNotice(
        `صفحة ${target} (${ch ? ch.ar : 'من الكتاب'}) هتكون متاحة في النسخة الكاملة — التجربة الحالية مفعّلة لصفحات 10 إلى 19.`
      );
    } else {
      setJumpNotice('اكتب رقم صفحة بين 10 و 19 للتجربة الحالية (أو حتى 167 في الكتاب الكامل).');
    }
  };

  const cycleSpeed = () => {
    const order = [1.0, 0.9, 0.75];
    const next = order[(order.indexOf(audio.speed) + 1) % order.length];
    audio.setSpeed(next);
  };

  const activeShadowPhraseId =
    audio.shadowingState.active && filteredFlatPhrases[audio.shadowingState.currentIndex]
      ? filteredFlatPhrases[audio.shadowingState.currentIndex].id
      : null;

  const currentVoiceLabel = VOICE_SHORT_LABELS[audio.voice] || 'V3 (رجل)';

  const NAV_TABS = [
    { id: 'reader', label: 'الكتاب والصوتيات', shortLabel: 'الكتاب', icon: Headphones },
    { id: 'flashcards', label: 'فلاش كاردز', shortLabel: 'كاردز', icon: Layers },
    { id: 'quiz', label: 'اختبار سريع', shortLabel: 'اختبار', icon: Target },
    {
      id: 'favorites',
      label: `كشكولي (${favorites.length})`,
      shortLabel: 'كشكولي',
      icon: Star,
      badge: favorites.length,
    },
    { id: 'toc', label: 'فهرس الكتاب', shortLabel: 'الفهرس', icon: List },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden pb-32 md:pb-20">
      {/* Ultra-Clean Minimal Glass Header */}
      <header className="glass-bar sticky top-0 z-30 border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
          {/* Brand + Page Picker Trigger */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-amber-400 shadow-md ring-1 ring-white/10 sm:h-10 sm:w-10 sm:rounded-2xl">
              <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
              {/* Subtle German Tricolor accent dot */}
              <span className="absolute -bottom-0.5 -left-0.5 flex h-2.5 w-2.5 overflow-hidden rounded-full ring-2 ring-slate-950">
                <span className="h-full w-1/3 bg-slate-950" />
                <span className="h-full w-1/3 bg-rose-600" />
                <span className="h-full w-1/3 bg-amber-400" />
              </span>
            </div>

            <div className="hidden sm:block">
              <h1 className="text-ink text-base font-extrabold leading-tight tracking-tight">
                سوبر ألماني
              </h1>
              <p className="text-ink-muted text-[11px] font-medium">الرفيق الصوتي للكتاب</p>
            </div>

            {/* Interactive Page Picker Pill */}
            <button
              onClick={() => setPagePickerOpen(true)}
              className="surface-elevated text-ink inline-flex min-w-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition hover:border-amber-500/40 active:scale-95 sm:px-3"
            >
              <span
                className="inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[11px] font-extrabold text-white"
                style={{ backgroundColor: currentPage.color }}
              >
                ص {currentPage.page}
              </span>
              <span className="max-w-[96px] truncate sm:max-w-[160px]">{currentPage.chapterAr}</span>
              <ChevronDown className="text-ink-muted h-3.5 w-3.5 shrink-0" />
            </button>
          </div>

          {/* Right Quick Actions: Audio Settings + Streak + Theme */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setAudioSheetOpen(true)}
              className="surface-elevated text-ink inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition hover:border-amber-500/40 active:scale-95 sm:px-3"
              title="إعدادات الصوت والسرعة"
            >
              <Volume2 className="h-3.5 w-3.5 text-amber-500" />
              <span className="hidden xs:inline sm:inline">{currentVoiceLabel}</span>
              <span className="font-de text-[11px] text-emerald-500">{audio.speed}x</span>
            </button>

            <div
              title="أيام المذاكرة المتتالية"
              className="hidden items-center gap-1 rounded-xl border border-amber-500/25 bg-amber-500/10 px-2.5 py-2 text-xs font-extrabold text-amber-600 sm:inline-flex dark:text-amber-300"
            >
              <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span>{streak}</span>
            </div>

            <button
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="تبديل الوضع النهاري والليلي"
              className="surface-elevated text-ink flex h-9 w-9 items-center justify-center rounded-xl transition hover:border-amber-500/40 active:scale-90"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-5xl px-3 pt-4 sm:px-4 sm:pt-6">
        {/* Desktop Animated Pill Navigation */}
        <nav className="surface-card mb-6 hidden items-center justify-between gap-2 rounded-2xl p-1.5 md:flex">
          <div className="flex items-center gap-1">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    audio.stopAudio();
                    setActiveTab(tab.id);
                  }}
                  className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                    active ? 'text-slate-950' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeDesktopTab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-amber-500 shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="text-ink-muted flex items-center gap-2 pl-3 text-xs font-bold">
            <span>التقدم الكلي:</span>
            <span className="text-emerald-500">
              {mastered.length}/{ALL_PHRASES.length}
            </span>
          </div>
        </nav>

        {/* Animated View Switcher */}
        <AnimatePresence mode="wait">
          {/* TAB 1: BOOK READER + AUDIO */}
          {activeTab === 'reader' && (
            <motion.div
              key={`reader-${currentPage.page}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-5 sm:space-y-6"
            >
              {/* Compact Horizontal Page Strip */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {bookData.pages.map((p) => {
                  const isCurrent = p.page === currentPageNum;
                  return (
                    <button
                      key={p.page}
                      onClick={() => goToPage(p.page)}
                      className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                        isCurrent
                          ? 'border-transparent text-white shadow-md'
                          : 'surface-card text-ink-secondary hover:border-amber-500/40'
                      }`}
                      style={isCurrent ? { backgroundColor: p.color } : undefined}
                    >
                      ص {p.page}
                    </button>
                  );
                })}
              </div>

              {/* Editorial Chapter Hero Card with Circular Progress Ring */}
              <section
                className="relative overflow-hidden rounded-3xl p-5 text-white shadow-xl sm:p-6"
                style={{
                  background: `linear-gradient(135deg, ${currentPage.color} 0%, #111827 100%)`,
                }}
              >
                {/* Decorative soft glow */}
                <div className="pointer-events-none absolute -top-16 -left-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />

                <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <CircularProgress percent={pageMasteredPct} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur">
                          صفحة {currentPage.page} · الوحدة {currentPage.chapterId}
                        </span>
                        <span className="text-[11px] font-semibold text-white/80">
                          {pageMasteredCount} من {pagePhrases.length} جملة محفوظة
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-xl font-black tracking-tight sm:text-2xl">
                        {currentPage.chapterAr}
                      </h2>
                      <p className="font-de mt-0.5 text-xs font-semibold text-white/85 sm:text-sm">
                        {currentPage.chapterDe}
                      </p>
                      {currentPage.chapterIntro && (
                        <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/90 sm:text-sm">
                          {currentPage.chapterIntro}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Shadowing CTA */}
                  <div className="flex w-full shrink-0 flex-col gap-1.5 sm:w-auto sm:items-end">
                    {!audio.shadowingState.active ? (
                      <button
                        onClick={() => audio.startShadowing(filteredFlatPhrases)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-lg shadow-black/25 transition hover:bg-amber-300 active:scale-95 sm:w-auto sm:text-sm"
                      >
                        <Play className="h-4 w-4 fill-slate-950" />
                        وضع الترديد (اسمع وكرر)
                      </button>
                    ) : (
                      <button
                        onClick={audio.stopAudio}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-xs font-black text-white shadow-lg transition hover:bg-rose-500 sm:w-auto sm:text-sm"
                      >
                        <Square className="h-4 w-4 fill-white" />
                        إيقاف ({audio.shadowingState.currentIndex + 1}/{audio.shadowingState.total})
                      </button>
                    )}
                    <span className="text-center text-[11px] text-white/75 sm:text-left">
                      تشغيل متواصل + وقفة ترديد بصوتك
                    </span>
                  </div>
                </div>
              </section>

              {/* Smart Study Toolbar: Search + Study Blur Mask + Register Chips */}
              <div className="space-y-3">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="text-ink-muted pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث في الصفحة بالعربي أو بالألماني..."
                      className="surface-card text-ink placeholder:text-ink-muted w-full rounded-2xl py-2.5 pr-10 pl-4 text-sm focus:ring-2 focus:ring-amber-500/40 focus:outline-none"
                    />
                  </div>

                  {/* Study Mask Toggle (Self-Test Blur Mode) */}
                  <div className="surface-card grid grid-cols-3 gap-1 rounded-2xl p-1 text-xs sm:inline-flex">
                    {[
                      { id: 'none', label: 'الكل', icon: Eye },
                      { id: 'hide-ar', label: 'إخفاء العربي', icon: EyeOff },
                      { id: 'hide-de', label: 'إخفاء الألماني', icon: EyeOff },
                    ].map((m) => {
                      const MIcon = m.icon;
                      const active = studyMask === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => setStudyMask(m.id)}
                          className={`inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 font-bold transition ${
                            active
                              ? 'bg-amber-500 text-slate-950 shadow-sm'
                              : 'text-ink-muted hover:text-ink'
                          }`}
                        >
                          <MIcon className="h-3.5 w-3.5" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Linguistic Register Filters */}
                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {['الكل', 'رسمي', 'غير رسمي', 'عامي', 'تعبير مجازي', 'بذيء'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setTagFilter(tag)}
                      className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        tagFilter === tag
                          ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                          : 'surface-card text-ink-muted hover:text-ink'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sections & Editorial Phrase Cards */}
              {filteredSections.length === 0 ? (
                <div className="surface-card text-ink-muted rounded-3xl p-10 text-center">
                  مفيش جمل مطابقة للبحث أو الفلتر في صفحة {currentPage.page}.
                </div>
              ) : (
                filteredSections.map((section) => (
                  <section key={section.number} className="space-y-3">
                    {/* Clean Editorial Section Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-xl text-xs font-black text-white shadow-sm"
                          style={{ backgroundColor: currentPage.color }}
                        >
                          {section.number}
                        </span>
                        <h3 className="text-ink text-base font-extrabold">{section.ar}</h3>
                      </div>
                      <span className="font-de text-ink-muted text-xs font-semibold">
                        {section.de}
                      </span>
                    </div>

                    {/* "خلي بالك" Editorial Callout */}
                    {section.tip && (
                      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-800 dark:text-amber-200">
                        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                        <p className="font-semibold leading-relaxed">{section.tip}</p>
                      </div>
                    )}

                    {/* Phrase Cards Grid */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {section.phrases.map((phrase) => (
                        <PhraseCard
                          key={phrase.id}
                          phrase={phrase}
                          accentColor={currentPage.color}
                          studyMask={studyMask}
                          isPlaying={audio.playingId === phrase.id}
                          isShadowRepeat={
                            audio.shadowingState.active &&
                            audio.shadowingState.phase === 'repeat' &&
                            activeShadowPhraseId === phrase.id
                          }
                          isFavorite={favorites.includes(phrase.id)}
                          isMastered={mastered.includes(phrase.id)}
                          isRecording={audio.recordingId === phrase.id}
                          hasRecording={!!audio.recordedAudios[phrase.id]}
                          isPlayingRecording={audio.playingRecordingId === phrase.id}
                          onPlayNormal={(p) => audio.playPhrase(p)}
                          onPlaySlow={(p) => audio.playPhrase(p, 0.75)}
                          onToggleFavorite={toggleFavorite}
                          onToggleMastered={toggleMastered}
                          onToggleRecord={audio.toggleRecording}
                          onPlayRecording={audio.playRecording}
                        />
                      ))}
                    </div>
                  </section>
                ))
              )}

              {/* Page Footer Navigation */}
              <div
                className="flex flex-col gap-2.5 border-t pt-5 sm:flex-row sm:items-center sm:justify-between sm:pt-6"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="grid grid-cols-2 gap-2 sm:contents">
                  <button
                    onClick={() => goToPage(currentPageNum - 1)}
                    disabled={currentPageNum <= 10}
                    className="surface-card text-ink inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold transition hover:border-amber-500/40 disabled:opacity-40 sm:text-sm"
                  >
                    <ChevronRight className="h-4 w-4" />
                    صفحة {currentPageNum > 10 ? currentPageNum - 1 : 10}
                  </button>

                  <button
                    onClick={() => goToPage(currentPageNum + 1)}
                    disabled={currentPageNum >= 19}
                    className="surface-card text-ink inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold transition hover:border-amber-500/40 disabled:opacity-40 sm:order-3 sm:text-sm"
                  >
                    صفحة {currentPageNum < 19 ? currentPageNum + 1 : 19}
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>

                <button
                  onClick={() => setActiveTab('quiz')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/12 px-5 py-3 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-500/20 sm:order-2 sm:w-auto sm:py-2.5 sm:text-sm dark:text-emerald-300"
                >
                  <Sparkles className="h-4 w-4" />
                  اختبر نفسك في صفحة {currentPageNum}
                </button>
              </div>
            </motion.div>
          )}

          {/* TAB 2: 3D FLASHCARDS */}
          {activeTab === 'flashcards' && (
            <motion.div
              key="flashcards"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <FlashcardsView
                phrases={pagePhrases}
                pageLabel={`صفحة ${currentPage.page} (${currentPage.chapterAr})`}
                accentColor={currentPage.color}
                masteredIds={mastered}
                onToggleMastered={toggleMastered}
                onPlayNormal={(p) => audio.playPhrase(p)}
                onPlaySlow={(p) => audio.playPhrase(p, 0.75)}
              />
            </motion.div>
          )}

          {/* TAB 3: INTERACTIVE QUIZ */}
          {activeTab === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <QuizView
                phrases={pagePhrases}
                allPhrases={ALL_PHRASES}
                pageLabel={`صفحة ${currentPage.page}`}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                onPlayNormal={(p) => audio.playPhrase(p)}
              />
            </motion.div>
          )}

          {/* TAB 4: FAVORITES ("كشكولي") */}
          {activeTab === 'favorites' && (
            <motion.div
              key="favorites"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-ink text-xl font-black">كشكول الجمل المفضلة ⭐</h2>
                  <p className="text-ink-muted text-xs">
                    بديل رقمي لجزء «اكتب أهم الجمل هنا واستخدم الاستيكرز» مع النطق الألماني
                  </p>
                </div>
                {favoritePhrases.length > 0 && (
                  <button
                    onClick={() => audio.startShadowing(favoritePhrases)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow hover:bg-amber-400"
                  >
                    <Play className="h-3.5 w-3.5 fill-slate-950" />
                    ترديد كل المفضلة
                  </button>
                )}
              </div>

              {favoritePhrases.length === 0 ? (
                <div className="surface-card text-ink-muted rounded-3xl p-10 text-center">
                  لسه محفظتش أي جملة! اضغط على علامة النجمة ⭐ على أي جملة في الكتاب عشان تتحفظ هنا.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {favoritePhrases.map((phrase) => (
                    <PhraseCard
                      key={phrase.id}
                      phrase={phrase}
                      accentColor="#f59e0b"
                      isPlaying={audio.playingId === phrase.id}
                      isShadowRepeat={false}
                      isFavorite={true}
                      isMastered={mastered.includes(phrase.id)}
                      isRecording={audio.recordingId === phrase.id}
                      hasRecording={!!audio.recordedAudios[phrase.id]}
                      isPlayingRecording={audio.playingRecordingId === phrase.id}
                      onPlayNormal={(p) => audio.playPhrase(p)}
                      onPlaySlow={(p) => audio.playPhrase(p, 0.75)}
                      onToggleFavorite={toggleFavorite}
                      onToggleMastered={toggleMastered}
                      onToggleRecord={audio.toggleRecording}
                      onPlayRecording={audio.playRecording}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 5: FULL BOOK TOC */}
          {activeTab === 'toc' && (
            <motion.div
              key="toc"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TocView
                toc={bookData.toc}
                pages={bookData.pages}
                masteredIds={mastered}
                linguisticTags={bookData.linguisticTags}
                onSelectPage={goToPage}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Audio / Shadowing Mini Dock */}
      <ShadowingDock
        activePhrase={audio.activePhrase}
        isPlaying={!!audio.playingId}
        shadowingState={audio.shadowingState}
        speed={audio.speed}
        onCycleSpeed={cycleSpeed}
        onStop={audio.stopAudio}
      />

      {/* Quick Bottom Sheets / Modals */}
      <PagePickerSheet
        open={pagePickerOpen}
        onClose={() => setPagePickerOpen(false)}
        pages={bookData.pages}
        currentPageNum={currentPageNum}
        masteredIds={mastered}
        onSelectPage={goToPage}
        jumpNotice={jumpNotice}
        onClearNotice={() => setJumpNotice(null)}
      />

      <AudioSettingsSheet
        open={audioSheetOpen}
        onClose={() => setAudioSheetOpen(false)}
        voice={audio.voice}
        setVoice={audio.setVoice}
        speed={audio.speed}
        setSpeed={audio.setSpeed}
      />

      {/* Fixed Native-Feel Bottom Navigation Bar on Mobile */}
      <nav
        aria-label="التنقل السفلي"
        className="glass-bar fixed inset-x-0 bottom-0 z-40 border-t px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  audio.stopAudio();
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-bold transition ${
                  active ? 'text-amber-500' : 'text-ink-muted'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeMobileTab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-amber-500/12"
                  />
                )}
                <div className="relative z-10">
                  <Icon className="h-5 w-5" />
                  {tab.badge > 0 && (
                    <span className="absolute -top-1.5 -left-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-black text-slate-950">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className="relative z-10 truncate">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
