import { useState, useEffect } from 'react';
import { AdminTeacherView } from './components/AdminTeacherView';
import { DashboardView } from './components/DashboardView';
import { EssayModuleView } from './components/EssayModuleView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ReadingView } from './components/ReadingView';
import { RunnerGameView } from './components/RunnerGameView';
import { UnitsView } from './components/UnitsView';
import { VocabularyFlashcardsView } from './components/VocabularyFlashcardsView';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_STUDENTS,
  INITIAL_UNITS,
  INITIAL_VOCABULARY,
} from './data/curriculum';
import {
  AppNotification,
  Language,
  RouteId,
  StudentRecord,
  UnitItem,
  VocabWord,
  WordStatus,
} from './types/wordrun';

const STORAGE_KEY_VOCAB = 'wordrun_dim_vocab_v1';
const STORAGE_KEY_XP = 'wordrun_dim_xp_v1';

export default function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');
  const [lang, setLang] = useState<Language>('az');
  const [selectedUnitId, setSelectedUnitId] = useState<number>(4);
  const [vocabUnitFilter, setVocabUnitFilter] = useState<number | 'all'>('all');
  const [runnerStageId, setRunnerStageId] = useState<number>(4);

  const [xp, setXp] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_XP);
      return saved ? Number(saved) || 2450 : 2450;
    } catch {
      return 2450;
    }
  });
  const [streakDays] = useState<number>(14);
  const [dailyTargetDone, setDailyTargetDone] = useState<number>(18);
  const [runnerBestScore, setRunnerBestScore] = useState<number>(8420);
  const [latestEssayScore, setLatestEssayScore] = useState<number>(28);

  const [units, setUnits] = useState<UnitItem[]>(INITIAL_UNITS);
  const [words, setWords] = useState<VocabWord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VOCAB);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_VOCABULARY;
  });
  const [students] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_VOCAB, JSON.stringify(words));
      localStorage.setItem(STORAGE_KEY_XP, String(xp));
    } catch {
      // ignore storage errors
    }
  }, [words, xp]);

  const handleNavigate = (
    route: RouteId,
    options?: { unitId?: number; stageId?: number }
  ) => {
    setActiveRoute(route);
    if (options?.unitId !== undefined) {
      setSelectedUnitId(options.unitId);
      setVocabUnitFilter(options.unitId);
    } else if (route === 'vocabulary-flashcards') {
      setVocabUnitFilter('all');
    }
    if (options?.stageId !== undefined) {
      setRunnerStageId(options.stageId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateWordStatus = (wordId: string, status: WordStatus) => {
    setWords((prev) =>
      prev.map((w) => {
        if (w.id !== wordId) return w;
        if (status === 'learned' && w.status !== 'learned') {
          setXp((x) => x + 15);
          setDailyTargetDone((d) => Math.min(25, d + 1));
        }
        return { ...w, status };
      })
    );
  };

  const handleToggleFavorite = (wordId: string) => {
    setWords((prev) =>
      prev.map((w) => (w.id === wordId ? { ...w, favorited: !w.favorited } : w))
    );
  };

  const handleAddWord = (newWord: VocabWord) => {
    setWords((prev) => [newWord, ...prev]);
  };

  const handleRunnerScore = (xpDelta: number, bestScore: number) => {
    setXp((prev) => prev + xpDelta);
    setRunnerBestScore((prev) => Math.max(prev, bestScore));
    setDailyTargetDone((d) => Math.min(25, d + 1));
  };

  const handleCompleteUnitQuiz = (unitId: number, correctCount: number) => {
    setXp((prev) => prev + correctCount * 25);
    setUnits((prev) =>
      prev.map((u) => {
        if (u.id === unitId) {
          const nextMastery = Math.min(100, u.masteryPercent + correctCount * 5);
          return { ...u, masteryPercent: nextMastery };
        }
        return u;
      })
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fcf9f8] text-[#1b1c1c]">
      <Header
        activeRoute={activeRoute}
        onNavigate={(r) => handleNavigate(r)}
        lang={lang}
        onChangeLang={setLang}
        streakDays={streakDays}
        xp={xp}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
      />

      <main className="flex-1 w-full pt-[124px]">
        {activeRoute === 'dashboard' && (
          <DashboardView
            lang={lang}
            units={units}
            words={words}
            students={students}
            streakDays={streakDays}
            dailyTargetDone={dailyTargetDone}
            dailyTargetTotal={25}
            runnerBestScore={runnerBestScore}
            latestEssayScore={latestEssayScore}
            onNavigate={handleNavigate}
            onUpdateWordStatus={handleUpdateWordStatus}
          />
        )}

        {activeRoute === 'units' && (
          <UnitsView
            lang={lang}
            units={units}
            words={words}
            selectedUnitId={selectedUnitId}
            onSelectUnit={setSelectedUnitId}
            onNavigate={handleNavigate}
            onCompleteUnitQuiz={handleCompleteUnitQuiz}
          />
        )}

        {activeRoute === 'vocabulary-flashcards' && (
          <VocabularyFlashcardsView
            lang={lang}
            words={words}
            units={units}
            initialUnitFilter={vocabUnitFilter}
            onUpdateStatus={handleUpdateWordStatus}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeRoute === 'runner-game' && (
          <RunnerGameView
            lang={lang}
            initialStageId={runnerStageId}
            onScoreEarned={handleRunnerScore}
          />
        )}

        {activeRoute === 'reading-comprehension' && (
          <ReadingView
            lang={lang}
            initialUnitId={selectedUnitId}
            onEarnXp={(delta) => setXp((prev) => prev + delta)}
          />
        )}

        {activeRoute === 'essay-ai-evaluation' && (
          <EssayModuleView
            lang={lang}
            onReportUpdated={(score) => {
              setLatestEssayScore(score);
              setXp((prev) => prev + 60);
            }}
          />
        )}

        {activeRoute === 'admin-teacher-panel' && (
          <AdminTeacherView
            lang={lang}
            students={students}
            words={words}
            onAddWord={handleAddWord}
          />
        )}
      </main>

      <Footer onNavigate={(r) => handleNavigate(r)} lang={lang} />
    </div>
  );
}
