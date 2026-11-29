import { useState, useMemo, useEffect } from 'react';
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
  Volume2,
  User,
  Sparkles,
} from 'lucide-react';
import bookData from './data/bookData.json';
import { useGermanAudio } from './hooks/useGermanAudio';
import { PhraseCard } from './components/PhraseCard';
import { FlashcardsView } from './components/FlashcardsView';
import { QuizView } from './components/QuizView';
import { TocView } from './components/TocView';

const VOICE_OPTIONS = [
  { id: 'el_male', label: 'V3 (رجل)', group: 'V3', activeClass: 'bg-amber-500 text-slate-950', idleClass: 'text-amber-300 hover:text-white' },
  { id: 'el_female', label: 'V3 (امرأة)', group: 'V3', activeClass: 'bg-amber-500 text-slate-950', idleClass: 'text-amber-300 hover:text-white' },
  { id: 'g31_male', label: 'Gemini 3.1 (رجل)', group: 'Google', activeClass: 'bg-violet-600 text-white', idleClass: 'text-violet-300 hover:text-white' },
  { id: 'g31_female', label: 'Gemini 3.1 (امرأة)', group: 'Google', activeClass: 'bg-violet-600 text-white', idleClass: 'text-violet-300 hover:text-white' },
  { id: 'chirp3_male', label: 'C3 (رجل)', group: 'C3', activeClass: 'bg-emerald-600 text-white', idleClass: 'text-emerald-300 hover:text-white' },
  { id: 'chirp3_female', label: 'C3 (امرأة)', group: 'C3', activeClass: 'bg-emerald-600 text-white', idleClass: 'text-emerald-300 hover:text-white' },
  { id: 'florian', label: 'Florian HD', group: 'Microsoft', activeClass: 'bg-blue-600 text-white', idleClass: 'text-blue-300 hover:text-white' },
  { id: 'seraphina', label: 'Seraphina HD', group: 'Microsoft', activeClass: 'bg-pink-600 text-white', idleClass: 'text-pink-300 hover:text-white' },
  { id: 'male', label: 'Christoph', group: 'Microsoft', activeClass: 'bg-slate-600 text-white', idleClass: 'text-slate-400 hover:text-white' },
  { id: 'female', label: 'Tanja', group: 'Microsoft', activeClass: 'bg-slate-600 text-white', idleClass: 'text-slate-400 hover:text-white' },
];

const VOICE_COVERAGE_NOTE = {
  el_male: 'ص 10 كاملة (23 جملة بأحاسيس واقعية) · باقي الصفحات Florian HD',
  el_female: 'ص 10 كاملة (23 جملة بأحاسيس واقعية) · باقي الصفحات Seraphina HD',
  g31_male: 'ص 10: قسم 01 بالكامل + Guten Morgen + Was für eine Überraschung',
  g31_female: 'عينات ص 10: Wie geht es dir? / Wie geht es Ihnen?',
  chirp3_male: 'عينات ص 10: Hallo / Tagchen / Wie geht es dir? / Ihnen? / wie ist das Leben?',
  chirp3_female: 'عينات ص 10: Hallo / Tagchen',
  florian: 'مفعّل لكل الـ 10 صفحات (235 جملة كاملة)',
  seraphina: 'مفعّل لكل الـ 10 صفحات (235 جملة كاملة)',
  male: 'مفعّل لكل الـ 10 صفحات (235 جملة كاملة)',
  female: 'مفعّل لكل الـ 10 صفحات (235 جملة كاملة)',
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

export default function App() {
  const [activeTab, setActiveTab] = useState('reader'); // 'reader' | 'flashcards' | 'quiz' | 'favorites' | 'toc'
  const [currentPageNum, setCurrentPageNum] = useState(10);
  const [pageJumpInput, setPageJumpInput] = useState('10');
  const [jumpNotice, setJumpNotice] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('الكل');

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

  const pagePhrases = useMemo(
    () =>
      currentPage.sections.flatMap((s) =>
        s.phrases.map((ph) => ({ ...ph, page: currentPage.page }))
      ),
    [currentPage]
  );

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
      setPageJumpInput(String(target));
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

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    goToPage(pageJumpInput);
  };

  const activeShadowPhraseId =
    audio.shadowingState.active && filteredFlatPhrases[audio.shadowingState.currentIndex]
      ? filteredFlatPhrases[audio.shadowingState.currentIndex].id
      : null;

  const progressPercent = Math.round((mastered.length / ALL_PHRASES.length) * 100);

  return (
    <div className="min-h-screen bg-slate-950 pb-24 text-slate-100">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-black tracking-tight text-white">سوبر ألماني</h1>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                    نسخة تجريبية · ص 10–19
                  </span>
                </div>
                <p className="text-xs text-slate-400">الرفيق الصوتي بالأكسنت الألماني الأصلي</p>
              </div>
            </div>

            {/* Book Page Jump Form */}
            <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
              <label htmlFor="pageJump" className="text-xs font-bold text-slate-300">
                صفحة الكتاب:
              </label>
              <input
                id="pageJump"
                type="number"
                min={10}
                max={167}
                value={pageJumpInput}
                onChange={(e) => setPageJumpInput(e.target.value)}
                className="w-16 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-center text-sm font-extrabold text-white focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
              >
                انتقال
              </button>
            </form>
          </div>

          {jumpNotice && (
            <div className="mt-2.5 flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <span>{jumpNotice}</span>
              <button
                onClick={() => setJumpNotice(null)}
                className="mr-2 font-bold text-amber-400 hover:text-amber-300"
              >
                ✕
              </button>
            </div>
          )}

          {/* Native German Audio Settings Bar */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-3 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-300">
                <Volume2 className="h-3.5 w-3.5 text-blue-400" />
                الأكسنت الألماني:
              </span>
              <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-950 p-1 text-xs">
                {VOICE_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => audio.setVoice(v.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold transition ${
                      audio.voice === v.id ? v.activeClass : v.idleClass
                    }`}
                  >
                    {v.group !== 'Microsoft' ? (
                      <Sparkles className="h-3 w-3" />
                    ) : (
                      <User className="h-3 w-3" />
                    )}
                    {v.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-xl bg-slate-950 p-0.5 text-xs">
                <button
                  onClick={() => audio.setSpeed(1.0)}
                  className={`rounded-lg px-2.5 py-1 font-bold transition ${
                    audio.speed === 1.0
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  1.0x طبيعي
                </button>
                <button
                  onClick={() => audio.setSpeed(0.75)}
                  className={`rounded-lg px-2.5 py-1 font-bold transition ${
                    audio.speed === 0.75
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  0.75x بطيء
                </button>
              </div>
            </div>

            {/* Progress mini pill */}
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>حفظت {mastered.length}/{ALL_PHRASES.length}</span>
              <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
          {VOICE_COVERAGE_NOTE[audio.voice] && (
            <p className="mt-1.5 px-1 text-[11px] font-medium text-slate-400">
              🎧 {VOICE_COVERAGE_NOTE[audio.voice]}
            </p>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 pt-5">
        {/* Quick Page Strip (Pages 10 - 19) */}
        {activeTab !== 'toc' && activeTab !== 'favorites' && (
          <div className="mb-5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {bookData.pages.map((p) => {
                const isCurrent = p.page === currentPageNum;
                return (
                  <button
                    key={p.page}
                    onClick={() => goToPage(p.page)}
                    className={`flex shrink-0 flex-col items-center rounded-xl border px-3.5 py-2 text-xs transition ${
                      isCurrent
                        ? 'border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <span className="font-black">ص {p.page}</span>
                    <span
                      className={`mt-0.5 max-w-[78px] truncate text-[10px] ${
                        isCurrent ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {p.chapterAr}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="mb-6 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5">
          {[
            { id: 'reader', label: 'الكتاب والصوتيات', icon: Headphones },
            { id: 'flashcards', label: 'فلاش كاردز', icon: Layers },
            { id: 'quiz', label: 'اختبار سريع', icon: Target },
            { id: 'favorites', label: `كشكولي (${favorites.length})`, icon: Star },
            { id: 'toc', label: 'فهرس الكتاب', icon: List },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  audio.stopAudio();
                  setActiveTab(tab.id);
                }}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: BOOK READER + NATIVE AUDIO */}
        {activeTab === 'reader' && (
          <div className="space-y-6">
            {/* Chapter Hero Banner matching printed book colors */}
            <section
              className="relative overflow-hidden rounded-3xl p-6 text-white shadow-xl"
              style={{
                background: `linear-gradient(135deg, ${currentPage.color}, #0f172a 95%)`,
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">
                    صفحة {currentPage.page} من الكتاب · الوحدة {currentPage.chapterId}
                  </span>
                  <h2 className="mt-2.5 text-2xl font-black sm:text-3xl">
                    {currentPage.chapterAr}
                  </h2>
                  <p className="font-de mt-1 text-sm font-semibold text-white/85 sm:text-base">
                    {currentPage.chapterDe}
                  </p>
                  {currentPage.chapterIntro && (
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/90">
                      {currentPage.chapterIntro}
                    </p>
                  )}
                </div>

                {/* Shadowing Auto-Play CTA */}
                <div className="flex flex-col items-stretch gap-2 sm:items-end">
                  {!audio.shadowingState.active ? (
                    <button
                      onClick={() => audio.startShadowing(filteredFlatPhrases)}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-blue-50 active:scale-95"
                    >
                      <Play className="h-4 w-4 fill-slate-950" />
                      وضع الترديد (اسمع وكرر الصفحة)
                    </button>
                  ) : (
                    <button
                      onClick={audio.stopAudio}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-rose-500"
                    >
                      <Square className="h-4 w-4 fill-white" />
                      إيقاف الترديد ({audio.shadowingState.currentIndex + 1}/
                      {audio.shadowingState.total})
                    </button>
                  )}
                  <span className="text-[11px] text-white/80">
                    بيشغّل الجمل ورا بعض بوقفة ترديد زي فلسفة الكتاب (ص 4)
                  </span>
                </div>
              </div>
            </section>

            {/* Search & Linguistic Tag Filters */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في جمل الصفحة بالعربي أو بالألماني..."
                  className="w-full rounded-2xl border border-slate-800 bg-slate-900/90 py-2.5 pr-10 pl-4 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {['الكل', 'رسمي', 'غير رسمي', 'عامي', 'تعبير مجازي', 'بذيء'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setTagFilter(tag)}
                    className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      tagFilter === tag
                        ? 'border-blue-500 bg-blue-600 text-white'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Sections & Phrase Cards */}
            {filteredSections.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">
                مفيش جمل مطابقة للبحث أو الفلتر في صفحة {currentPage.page}.
              </div>
            ) : (
              filteredSections.map((section) => (
                <section key={section.number} className="space-y-3">
                  {/* Section Title Bar */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 px-4 py-3"
                    style={{
                      background: `linear-gradient(90deg, rgba(15,23,42,0.95), ${currentPage.color}33)`,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black text-white"
                        style={{ backgroundColor: currentPage.color }}
                      >
                        {section.number}
                      </span>
                      <h3 className="text-base font-extrabold text-white">{section.ar}</h3>
                    </div>
                    <span className="font-de text-xs font-semibold text-slate-300">
                      {section.de}
                    </span>
                  </div>

                  {/* Section Tip Box ("خلي بالك") */}
                  {section.tip && (
                    <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-100">
                      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                      <p className="font-semibold leading-relaxed">{section.tip}</p>
                    </div>
                  )}

                  {/* Phrase Grid */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {section.phrases.map((phrase) => (
                      <PhraseCard
                        key={phrase.id}
                        phrase={phrase}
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
            <div className="flex items-center justify-between border-t border-slate-800 pt-6">
              <button
                onClick={() => goToPage(currentPageNum - 1)}
                disabled={currentPageNum <= 10}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:bg-slate-800 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
                صفحة {currentPageNum > 10 ? currentPageNum - 1 : 10}
              </button>

              <button
                onClick={() => setActiveTab('quiz')}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600/20 px-4 py-2.5 text-xs font-extrabold text-emerald-300 ring-1 ring-emerald-500/40 hover:bg-emerald-600/30 sm:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                اختبر نفسك في صفحة {currentPageNum}
              </button>

              <button
                onClick={() => goToPage(currentPageNum + 1)}
                disabled={currentPageNum >= 19}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:bg-slate-800 disabled:opacity-40"
              >
                صفحة {currentPageNum < 19 ? currentPageNum + 1 : 19}
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: FLASHCARDS */}
        {activeTab === 'flashcards' && (
          <FlashcardsView
            phrases={pagePhrases}
            pageLabel={`صفحة ${currentPage.page} (${currentPage.chapterAr})`}
            masteredIds={mastered}
            onToggleMastered={toggleMastered}
            onPlayNormal={(p) => audio.playPhrase(p)}
            onPlaySlow={(p) => audio.playPhrase(p, 0.75)}
          />
        )}

        {/* TAB 3: QUIZ */}
        {activeTab === 'quiz' && (
          <QuizView
            phrases={pagePhrases}
            allPhrases={ALL_PHRASES}
            pageLabel={`صفحة ${currentPage.page}`}
            onPlayNormal={(p) => audio.playPhrase(p)}
          />
        )}

        {/* TAB 4: FAVORITES ("كشكولي") */}
        {activeTab === 'favorites' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-white">كشكول الجمل المفضلة ⭐</h2>
                <p className="text-xs text-slate-400">
                  بديل رقمي لجزء «اكتب أهم الجمل هنا واستخدم الاستيكرز» مع النطق الألماني
                </p>
              </div>
              {favoritePhrases.length > 0 && (
                <button
                  onClick={() => audio.startShadowing(favoritePhrases)}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  ترديد كل المفضلة
                </button>
              )}
            </div>

            {favoritePhrases.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-10 text-center text-slate-400">
                لسه محفظتش أي جملة! اضغط على علامة النجمة ⭐ على أي جملة في الكتاب عشان تتحفظ هنا.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {favoritePhrases.map((phrase) => (
                  <PhraseCard
                    key={phrase.id}
                    phrase={phrase}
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
          </div>
        )}

        {/* TAB 5: FULL BOOK TOC */}
        {activeTab === 'toc' && (
          <TocView
            toc={bookData.toc}
            linguisticTags={bookData.linguisticTags}
            onSelectPage={goToPage}
          />
        )}
      </main>
    </div>
  );
}
