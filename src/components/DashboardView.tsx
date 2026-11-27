import React, { useState } from 'react';
import { DIM_EXAM_RULES } from '../data/curriculum';
import {
  Language,
  RouteId,
  StudentRecord,
  UnitItem,
  VocabWord,
  WordStatus,
} from '../types/wordrun';
import { speakEnglishWord } from '../utils/speech';

interface DashboardViewProps {
  lang: Language;
  units: UnitItem[];
  words: VocabWord[];
  students: StudentRecord[];
  streakDays: number;
  dailyTargetDone: number;
  dailyTargetTotal: number;
  runnerBestScore: number;
  latestEssayScore: number;
  onNavigate: (route: RouteId, options?: { unitId?: number; stageId?: number }) => void;
  onUpdateWordStatus: (wordId: string, status: WordStatus) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  units,
  words,
  students,
  streakDays,
  dailyTargetDone,
  dailyTargetTotal,
  runnerBestScore,
  latestEssayScore,
  onNavigate,
  onUpdateWordStatus,
}) => {
  const [rulesModalOpen, setRulesModalOpen] = useState(false);

  const wordOfDay =
    words.find((w) => w.word.toLowerCase() === 'inevitable') || words[0];

  const learnedCount = words.filter((w) => w.status === 'learned').length;
  const repeatCount = words.filter((w) => w.status === 'repeat').length;
  const dailyPct = Math.min(100, Math.round((dailyTargetDone / dailyTargetTotal) * 100));

  const sortedLeaderboard = [...students]
    .map((s) =>
      s.isCurrentUser ? { ...s, runnerScore: Math.max(s.runnerScore, runnerBestScore) } : s
    )
    .sort((a, b) => b.runnerScore - a.runnerScore)
    .slice(0, 3);

  const ayanRank =
    [...students]
      .map((s) =>
        s.isCurrentUser ? { ...s, runnerScore: Math.max(s.runnerScore, runnerBestScore) } : s
      )
      .sort((a, b) => b.runnerScore - a.runnerScore)
      .findIndex((s) => s.isCurrentUser) + 1;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-10 py-8 flex flex-col gap-8">
      {/* Top Editorial Notice Bar */}
      <div className="bg-[#F9F9FB] p-4 flex flex-wrap items-center justify-between gap-3 border border-[#E2E2E6]">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[11px] font-bold bg-[#bb0402] text-white px-2.5 py-0.5 uppercase tracking-wider">
            {lang === 'az' ? 'DİM Rəsmi Qrafik' : 'График ГИА (DİM)'}
          </span>
          <span className="text-[13px] font-semibold text-[#121212]">
            {lang === 'az'
              ? 'Buraxılış İmtahanına Qalan Vaxt:'
              : 'До выпускного экзамена:'}{' '}
            <span className="text-[#bb0402] font-bold tabular-nums">
              {lang === 'az' ? '54 Gün' : '54 Дня'}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-4 text-[#424754] text-[13px] font-medium">
          <span>
            {lang === 'az'
              ? 'Kurikulum: 11-ci Sinif Dövlət Standartı'
              : 'Учебная программа: Госстандарт 11 класса'}
          </span>
          <span className="hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="text-[#121212] font-semibold tabular-nums">
            {lang === 'az' ? 'Tədris ili: 2024–2025' : 'Учебный год: 2024–2025'}
          </span>
        </div>
      </div>

      {/* Editorial Hero Showcase (BBC Inspired Asymmetry) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white p-6 lg:p-10 shadow-sm border border-[#E2E2E6]">
        {/* Left Content */}
        <div className="lg:col-span-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#424754]">
              <span className="text-[#0056bf] font-bold uppercase tracking-wider">
                Abituriyent Portalı
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#121212]">DİM Leksika &amp; Qrammatika</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#7a5300] font-bold">B1–B2 CEFR Standartı</span>
            </div>

            <h1 className="font-serif-editorial text-4xl sm:text-5xl text-[#121212] font-bold tracking-tight leading-[1.12] [text-wrap:balance]">
              Xoş Gəldin, Ayan!{' '}
              <span className="text-xl sm:text-2xl font-normal text-[#424754] italic block lg:inline">
                / Добро пожаловать!
              </span>
            </h1>

            <p className="font-serif-editorial text-[19px] sm:text-[21px] text-[#121212] leading-relaxed max-w-3xl">
              {lang === 'az' ? (
                <>
                  DİM 11-ci sinif İngilis dili buraxılış və qəbul imtahanına hazırlıq:{' '}
                  <strong className="font-bold text-[#0056bf]">Hədəf 100% nəticə!</strong> İmtahan
                  formatında leksika, qapalı və açıq tipli testlər, esse rubrikləri və
                  oyunlaşdırılmış leksika sürəti.
                </>
              ) : (
                <>
                  Подготовка к выпускному и вступительному экзамену ГИА по английскому языку:{' '}
                  <strong className="font-bold text-[#0056bf]">Цель — 100% результат!</strong>{' '}
                  Лексика, тесты, ИИ-оценка эссе и скоростная игра.
                </>
              )}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('units', { unitId: 4 })}
              className="group bg-[#0056bf] text-white px-6 py-3.5 text-[14px] font-semibold tracking-wide uppercase flex items-center gap-2 shadow-sm transition-colors hover:bg-[#004398] cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[20px]">play_circle</span>
              <span>
                {lang === 'az'
                  ? 'Öyrənməyə Davam Et: Unit 4 – Science & Breakthroughs'
                  : 'Продолжить: Unit 4 – Science & Breakthroughs'}
              </span>
              <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-1">
                arrow_forward
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('runner-game')}
              className="bg-[#F9F9FB] border border-[#E2E2E6] text-[#121212] hover:bg-[#F4F4F6] px-4 py-3.5 text-[13px] font-semibold tracking-wider uppercase flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[20px] text-[#FFB800]">
                local_fire_department
              </span>
              <span>
                {streakDays}{' '}
                {lang === 'az' ? 'Günlük Alışqanlıq Zolağı' : 'Дней непрерывной серии'}
              </span>
            </button>
          </div>
        </div>

        {/* Right Visual Widget: Live Daily Target Card */}
        <div className="lg:col-span-4 bg-[#F4F4F6] p-6 flex flex-col justify-between gap-4 border border-[#E2E2E6]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#424754]">
              {lang === 'az' ? 'Gündəlik Tapşırıq Statusu' : 'Дневной прогресс'}
            </span>
            <span className="text-[11px] font-bold bg-[#FFB800] text-[#121212] px-2 py-0.5 uppercase">
              {lang === 'az' ? 'Aktiv' : 'Активно'}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between tabular-nums">
              <span className="font-serif-editorial text-5xl text-[#121212] font-bold">
                {dailyTargetDone}
                <span className="text-xl text-[#727786] font-normal">/{dailyTargetTotal}</span>
              </span>
              <span className="font-serif-editorial text-xl font-bold text-[#0056bf]">
                {dailyPct}%
              </span>
            </div>
            <span className="text-[13px] font-medium text-[#424754]">
              {lang === 'az'
                ? 'Bugünkü DİM açar söz hədəfi tamamlanır'
                : 'Выполнение дневной нормы ключевых слов'}
            </span>
            <div className="w-full h-3 bg-[#eae7e7] overflow-hidden mt-1">
              <div
                className="h-full bg-[#0056bf] transition-all duration-500"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>

          <div className="bg-white p-3 flex items-center justify-between border border-[#E2E2E6]">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#bb0402] text-[20px]">timer</span>
              <span className="text-[13px] font-medium text-[#121212]">
                {lang === 'az' ? 'Fokus Vaxtı:' : 'Фокус:'} <strong>42 dəq</strong>
              </span>
            </div>
            <span className="text-[11px] text-[#0056bf] uppercase font-bold tabular-nums">
              +120 XP
            </span>
          </div>
        </div>
      </section>

      {/* Quick Stats Grid (4 Columns) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stat 1 */}
        <div className="bg-white p-6 flex flex-col justify-between border border-[#E2E2E6] hover:shadow-sm transition-shadow">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#424754]">
              01. Hədəf &amp; Zolaq
            </span>
            <span className="material-symbols-outlined text-[20px] text-[#FFB800]">
              local_fire_department
            </span>
          </div>
          <div className="my-4">
            <div className="font-serif-editorial text-4xl font-semibold text-[#121212] leading-tight tabular-nums">
              {streakDays} GÜN
            </div>
            <p className="text-[14px] text-[#424754] mt-1">
              Fasiləsiz öyrənmə aktivliyi. Sabahkı hədəfi tamamla və {streakDays + 1}-ci gün
              nişanını aç!
            </p>
          </div>
          <div className="bg-[#F9F9FB] px-3 py-2 flex items-center justify-between text-[#121212] border-t border-[#E2E2E6]">
            <span className="text-[11px] font-bold uppercase">Bonus Multiplier</span>
            <span className="text-[13px] font-bold text-[#bb0402] tabular-nums">x1.5 XP</span>
          </div>
        </div>

        {/* Stat 2 */}
        <button
          type="button"
          onClick={() => onNavigate('vocabulary-flashcards')}
          className="bg-white p-6 flex flex-col justify-between border border-[#E2E2E6] hover:shadow-sm transition-shadow text-left cursor-pointer"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#424754]">
              02. DİM Lüğət Fondu
            </span>
            <span className="material-symbols-outlined text-[20px] text-[#0056bf]">menu_book</span>
          </div>
          <div className="my-4">
            <div className="font-serif-editorial text-4xl font-semibold text-[#121212] leading-tight tabular-nums">
              {474 + learnedCount}{' '}
              <span className="text-xl font-normal text-[#727786]">/ 600</span>
            </div>
            <p className="text-[14px] text-[#424754] mt-1">
              {Math.round(((474 + learnedCount) / 600) * 100)}% tam mənimsənilib.{' '}
              <span className="text-[#bb0402] font-semibold">
                {15 + repeatCount} çətin söz
              </span>{' '}
              təkrar növbəsindədir.
            </p>
          </div>
          <div className="bg-[#F9F9FB] px-3 py-2 flex items-center justify-between w-full border-t border-[#E2E2E6]">
            <span className="text-[11px] font-bold uppercase text-[#121212]">Təkrar Siyahısı</span>
            <span className="text-[11px] font-bold bg-[#bb0402] text-white px-2 py-0.5 tabular-nums">
              {15 + repeatCount} Söz Hazır
            </span>
          </div>
        </button>

        {/* Stat 3 */}
        <button
          type="button"
          onClick={() => onNavigate('runner-game')}
          className="bg-white p-6 flex flex-col justify-between border border-[#E2E2E6] hover:shadow-sm transition-shadow text-left cursor-pointer"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#424754]">
              03. WordRun Runner
            </span>
            <span className="material-symbols-outlined text-[20px] text-[#121212]">
              sports_esports
            </span>
          </div>
          <div className="my-4">
            <div className="font-serif-editorial text-4xl font-semibold text-[#121212] leading-tight tabular-nums">
              {runnerBestScore.toLocaleString()}{' '}
              <span className="text-[14px] text-[#727786] font-normal">pts</span>
            </div>
            <p className="text-[14px] text-[#424754] mt-1">
              94% dəqiqlik səviyyəsi. Son açılan mərhələ:{' '}
              <strong className="text-[#121212]">Səviyyə 8: Cyber Metropolis</strong>.
            </p>
          </div>
          <div className="bg-[#F9F9FB] px-3 py-2 flex items-center justify-between w-full border-t border-[#E2E2E6]">
            <span className="text-[11px] font-bold uppercase text-[#121212]">Məktəb Reytinqi</span>
            <span className="text-[13px] font-bold text-[#0056bf] tabular-nums">
              #{ayanRank} Yer
            </span>
          </div>
        </button>

        {/* Stat 4 */}
        <button
          type="button"
          onClick={() => onNavigate('essay-ai-evaluation')}
          className="bg-white p-6 flex flex-col justify-between border border-[#E2E2E6] hover:shadow-sm transition-shadow text-left cursor-pointer"
        >
          <div className="flex items-start justify-between w-full">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#424754]">
              04. DİM Oxu &amp; Esse
            </span>
            <span className="material-symbols-outlined text-[20px] text-[#bb0402]">
              rate_review
            </span>
          </div>
          <div className="my-4">
            <div className="font-serif-editorial text-4xl font-semibold text-[#121212] leading-tight tabular-nums">
              {latestEssayScore}{' '}
              <span className="text-xl font-normal text-[#727786]">/ 30</span>
            </div>
            <p className="text-[14px] text-[#424754] mt-1">
              AI yoxlanışı və müəllim rəyi: DİM meyarları üzrə yüksək leksik dəqiqlik.
            </p>
          </div>
          <div className="bg-[#F9F9FB] px-3 py-2 flex items-center justify-between w-full border-t border-[#E2E2E6]">
            <span className="text-[11px] font-bold uppercase text-[#121212]">Son İnşa</span>
            <span className="text-[11px] font-bold bg-[#121212] text-white px-2 py-0.5">
              AI Qiymətləndirildi
            </span>
          </div>
        </button>
      </section>

      {/* Main Content Section: 2-Column BBC Editorial Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 Cols): Aktiv Bölmələr & Tədris Xəritəsi */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          <div className="bg-[#121212] text-white p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#bb0402] text-[24px]">
                view_column
              </span>
              <h2 className="font-serif-editorial text-xl tracking-tight text-white uppercase font-semibold">
                {lang === 'az'
                  ? 'Aktiv Bölmələr & Tədris Xəritəsi'
                  : 'Активные разделы и карта обучения'}
              </h2>
            </div>
            <span className="text-[11px] bg-white text-[#121212] px-2.5 py-1 uppercase font-bold tracking-wider">
              11-ci Sinif Kurikulumu (Units 1–6)
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {units.map((unit) => {
              const isLocked = unit.statusType === 'locked';
              const isActive = unit.statusType === 'active';
              const isReview = unit.statusType === 'needs-review';

              return (
                <div
                  key={unit.id}
                  className={`bg-white p-6 border transition-shadow ${
                    isActive
                      ? 'border-[#0056bf] shadow-md'
                      : 'border-[#E2E2E6] shadow-xs hover:shadow-sm'
                  } ${isLocked ? 'opacity-80' : ''}`}
                >
                  {/* Top Metadata Line (clean unboxed text with separators + status badge) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span
                        className={`text-[11px] font-bold uppercase px-2 py-0.5 ${
                          isActive
                            ? 'bg-[#0056bf] text-white'
                            : isLocked
                            ? 'bg-[#727786] text-white'
                            : 'bg-[#121212] text-white'
                        }`}
                      >
                        {unit.code}
                      </span>
                      <span className="font-semibold text-[#424754]">{unit.cefr}</span>
                      <span aria-hidden="true" className="text-[#727786]">
                        ·
                      </span>
                      <span
                        className={`font-semibold ${
                          isReview
                            ? 'text-[#bb0402]'
                            : isActive
                            ? 'text-[#0056bf]'
                            : 'text-[#424754]'
                        }`}
                      >
                        {unit.badgeText}
                      </span>
                    </div>

                    <div
                      className={`flex items-center gap-1 text-[13px] font-bold tabular-nums ${
                        isLocked
                          ? 'text-[#727786]'
                          : isReview
                          ? 'text-[#bb0402]'
                          : isActive
                          ? 'text-[#0056bf]'
                          : 'text-[#7a5300]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {isLocked
                          ? 'lock'
                          : isReview
                          ? 'warning'
                          : isActive
                          ? 'trending_up'
                          : 'verified'}
                      </span>
                      <span>
                        {isLocked
                          ? unit.essayScoreLabel
                          : isActive
                          ? `${unit.masteryPercent}% İrəliləyiş`
                          : `${unit.masteryPercent}% Ustalıq`}
                      </span>
                    </div>
                  </div>

                  {/* Body & Actions */}
                  {isLocked ? (
                    <div className="mt-1">
                      <h3 className="font-serif-editorial text-xl font-semibold text-[#424754]">
                        {unit.title}
                      </h3>
                      <p className="text-[14px] text-[#727786] mt-1">
                        {lang === 'az' ? unit.descriptionAz : unit.descriptionRu}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-2 items-center">
                      <div className="md:col-span-8 flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigate('units', { unitId: unit.id })}
                          className="text-left font-serif-editorial text-2xl font-semibold text-[#121212] hover:text-[#0056bf] transition-colors cursor-pointer"
                        >
                          {unit.title}
                        </button>
                        <p className="text-[14px] text-[#424754]">
                          {lang === 'az' ? unit.descriptionAz : unit.descriptionRu}
                        </p>

                        {isActive && (
                          <div className="w-full h-2 bg-[#eae7e7] overflow-hidden my-1">
                            <div
                              className="h-full bg-[#0056bf]"
                              style={{ width: `${unit.masteryPercent}%` }}
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4 mt-1 text-[#424754] text-[13px] font-medium tabular-nums">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px] text-[#0056bf]">
                              menu_book
                            </span>
                            {unit.wordsMastered}/{unit.wordsTotal} Lüğət
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px] text-[#FFB800]">
                              videogame_asset
                            </span>
                            {unit.runnerLevelLabel}
                          </span>
                          {unit.weakWordsCount > 0 && isReview ? (
                            <span className="flex items-center gap-1 text-[#bb0402] font-bold">
                              <span className="material-symbols-outlined text-[16px]">
                                priority_high
                              </span>
                              {unit.weakWordsCount} Zəif Söz
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">
                                edit_note
                              </span>
                              {unit.essayScoreLabel}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Quick Launch Buttons */}
                      <div className="md:col-span-4 flex flex-col gap-2">
                        {isActive ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onNavigate('runner-game', { stageId: 8 })}
                              className="w-full bg-[#0056bf] hover:bg-[#004398] text-white py-2 px-3 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-between transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[18px]">
                                  sports_esports
                                </span>
                                <span>Runner: Səviyyə 8</span>
                              </span>
                              <span className="material-symbols-outlined text-[16px]">
                                play_arrow
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate('vocabulary-flashcards', { unitId: 4 })
                              }
                              className="w-full bg-[#121212] hover:bg-[#303030] text-white py-2 px-3 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-between transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[18px]">
                                  style
                                </span>
                                <span>Lüğət &amp; Kartlar</span>
                              </span>
                              <span className="text-[11px] bg-white text-[#121212] px-1.5 font-bold">
                                35 Qaldı
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate('essay-ai-evaluation')}
                              className="w-full bg-[#F9F9FB] hover:bg-[#F4F4F6] text-[#121212] border border-[#E2E2E6] py-2 px-3 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-between transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[18px]">
                                  edit_note
                                </span>
                                <span>Esse: AI Ethics</span>
                              </span>
                              <span className="material-symbols-outlined text-[16px]">
                                arrow_forward
                              </span>
                            </button>
                          </>
                        ) : isReview ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate('vocabulary-flashcards', { unitId: unit.id })
                              }
                              className="w-full bg-[#bb0402] hover:bg-[#930000] text-white py-2 px-4 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                autorenew
                              </span>
                              <span>Sözləri Düzəlt</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate('reading-comprehension', { unitId: unit.id })
                              }
                              className="w-full bg-[#F9F9FB] hover:bg-[#F4F4F6] border border-[#E2E2E6] text-[#121212] py-2 px-4 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                auto_stories
                              </span>
                              <span>Oxu Mətni</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate('vocabulary-flashcards', { unitId: unit.id })
                              }
                              className="w-full bg-[#F9F9FB] hover:bg-[#F4F4F6] border border-[#E2E2E6] text-[#121212] py-2 px-4 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">style</span>
                              <span>Lüğət Kartları</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate('units', { unitId: unit.id })}
                              className="w-full bg-[#121212] hover:bg-[#303030] text-white py-2 px-4 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                visibility
                              </span>
                              <span>Testlərə Bax</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (4 Cols): Word of the Day, DİM Exam Tips, Class Leaderboard */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Widget 1: Günün Çətin Sözü */}
          {wordOfDay && (
            <div className="bg-white border border-[#E2E2E6] shadow-sm overflow-hidden">
              <div className="bg-[#121212] text-white p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#bb0402] text-[20px]">
                    spellcheck
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Günün Çətin Sözü
                  </span>
                </div>
                <span className="text-[11px] bg-[#FFB800] text-[#121212] px-2 py-0.5 font-bold uppercase">
                  DİM 2024
                </span>
              </div>

              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-serif-editorial text-3xl text-[#121212] font-bold tracking-tight">
                      {wordOfDay.word.toLowerCase()}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 text-[14px] text-[#424754]">
                      <span className="italic font-mono-code">{wordOfDay.ipa}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[12px] font-bold uppercase">
                        {wordOfDay.pos}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakEnglishWord(wordOfDay.word, 'us')}
                    title="Tələffüzü dinlə"
                    className="w-10 h-10 bg-[#F9F9FB] hover:bg-[#F4F4F6] border border-[#E2E2E6] text-[#0056bf] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[22px]">volume_up</span>
                  </button>
                </div>

                <div className="bg-[#F9F9FB] p-3.5 flex flex-col gap-1.5 border border-[#E2E2E6]">
                  <div className="text-[14px]">
                    <span className="font-bold text-[#121212] uppercase mr-1.5">AZ:</span>
                    <span className="font-semibold text-[#121212]">{wordOfDay.meaningAz}</span>
                  </div>
                  <div className="text-[13px]">
                    <span className="font-bold text-[#727786] uppercase mr-1.5">RU:</span>
                    <span className="text-[#424754]">{wordOfDay.meaningRu}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#727786]">
                    DİM Mətn Nümunəsi (Context):
                  </span>
                  <p className="font-serif-editorial text-[16px] text-[#121212] italic leading-relaxed bg-[#F4F4F6] p-3.5">
                    “{wordOfDay.contextEn}”
                  </p>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#727786]">
                    Sinonimlər &amp; Antonimlər:
                  </span>
                  <div className="text-[13px] text-[#121212] flex flex-wrap gap-x-3 gap-y-1">
                    <span>
                      <strong>syn:</strong> {wordOfDay.synonyms.join(', ')}
                    </span>
                    <span className="text-[#bb0402]">
                      <strong>ant:</strong> {wordOfDay.antonyms.join(', ')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onUpdateWordStatus(wordOfDay.id, 'learned')}
                    className={`py-2.5 px-3 text-[12px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      wordOfDay.status === 'learned'
                        ? 'bg-[#004398] text-white'
                        : 'bg-[#0056bf] text-white hover:bg-[#004398]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">check</span>
                    <span>
                      {wordOfDay.status === 'learned' ? 'Öyrənildi' : 'Öyrəndim'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateWordStatus(wordOfDay.id, 'repeat')}
                    className={`py-2.5 px-3 text-[12px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 border border-[#E2E2E6] transition-colors cursor-pointer ${
                      wordOfDay.status === 'repeat'
                        ? 'bg-[#bb0402] text-white border-[#bb0402]'
                        : 'bg-[#F9F9FB] text-[#121212] hover:bg-[#F4F4F6]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">repeat</span>
                    <span>Zəif Sözlərə At</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Widget 2: DİM İmtahan Məsləhəti */}
          <div className="bg-white border border-[#E2E2E6] shadow-sm p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E2E6]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#bb0402] text-[22px]">
                  lightbulb
                </span>
                <h4 className="font-serif-editorial text-lg text-[#121212] font-bold">
                  DİM İmtahan Məsləhəti
                </h4>
              </div>
              <span className="text-[11px] font-bold bg-[#121212] text-white px-2 py-0.5">
                Rubrika #4
              </span>
            </div>

            <div className="bg-[#F9F9FB] p-4 flex flex-col gap-1.5 border border-[#E2E2E6]">
              <span className="text-[11px] text-[#bb0402] font-bold uppercase tracking-wider">
                Oxu Qaydası (Reading Strategy)
              </span>
              <h5 className="font-serif-editorial text-[17px] text-[#121212] font-semibold">
                Mətndəki Sinonim Tələlərindən Necə Qorunmalı?
              </h5>
              <p className="text-[14px] text-[#424754] leading-relaxed mt-1">
                DİM buraxılış imtahanında sual kökündəki söz çox vaxt mətndə eyni şəkildə
                verilmir, sinonimi ilə əvəzlənir. Məsələn, mətndə <em>“crucial”</em> işləndikdə,
                test variantında <em>“essential”</em> və ya <em>“vital”</em> tələb olunur.
              </p>
            </div>

            <ul className="flex flex-col gap-2.5 text-[14px] text-[#121212]">
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[#0056bf] text-[18px] shrink-0 mt-0.5">
                  check_box
                </span>
                <span>
                  <strong>Açıq tipli suallarda:</strong> Cümləni birbaşa mətndən köçürməyin;
                  sinonim və strukturu dəyişin (paraphrasing).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[#0056bf] text-[18px] shrink-0 mt-0.5">
                  check_box
                </span>
                <span>
                  <strong>Zaman uzlaşması:</strong> Mürəkkəb cümlələrdə keçmiş və indiki zaman
                  formalarının qovuşmasına diqqət edin.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[#0056bf] text-[18px] shrink-0 mt-0.5">
                  check_box
                </span>
                <span>
                  <strong>Esse həcmi:</strong> Minimum 150–200 söz tələbini mütləq gözləyin, əks
                  halda meyarlar üzrə bal silinir.
                </span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="bg-[#121212] hover:bg-[#303030] text-white py-2.5 px-4 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Bütün İmtahan Qaydalarını Oxu</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>

          {/* Widget 3: Sinif Üzrə Runner Reytinqi */}
          <div className="bg-[#F4F4F6] border border-[#E2E2E6] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-[#121212] font-bold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#FFB800] text-[18px]">
                  leaderboard
                </span>
                Sinif Üzrə Runner Reytinqi
              </span>
              <span className="text-[11px] text-[#0056bf] font-bold">11A Sinfi</span>
            </div>

            <div className="flex flex-col gap-2">
              {sortedLeaderboard.map((st, idx) => {
                const isSelf = st.isCurrentUser;
                return (
                  <div
                    key={st.id}
                    className={`p-3 flex items-center justify-between border ${
                      isSelf
                        ? 'bg-[#0056bf] text-white border-[#0056bf]'
                        : 'bg-white text-[#121212] border-[#E2E2E6]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-serif-editorial text-xl font-bold tabular-nums ${
                          idx === 0 || isSelf ? 'text-[#FFB800]' : 'text-[#727786]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <div>
                        <div className="text-[13px] font-bold">
                          {st.name} {isSelf ? '(Siz)' : ''}
                        </div>
                        <div
                          className={`text-[11px] font-semibold tabular-nums ${
                            isSelf ? 'text-[#d9e2ff]' : 'text-[#727786]'
                          }`}
                        >
                          Level {st.runnerLevel} · {st.runnerScore.toLocaleString()} pts
                        </div>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        idx === 0 || isSelf ? 'text-[#FFB800]' : 'text-[#727786]'
                      }`}
                    >
                      {idx === 0 ? 'emoji_events' : isSelf ? 'stars' : 'military_tech'}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('runner-game')}
              className="w-full bg-[#FFB800] text-[#121212] hover:bg-[#e5a600] py-2.5 text-[13px] uppercase tracking-wider font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">sports_esports</span>
              <span>Runner-ə Başla və Reytinqi Artır</span>
            </button>
          </div>
        </div>
      </section>

      {/* DİM Rules Modal */}
      {rulesModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border-2 border-[#121212] max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="bg-[#121212] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFB800]">
                  DİM 11-ci Sinif Yaddaş Kitabçası
                </span>
                <h3 className="font-serif-editorial text-xl font-bold">
                  Əsas İmtahan Qaydaları və Tipik Tələlər
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                className="p-1.5 hover:bg-[#303030] text-white cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex flex-col gap-3">
              {DIM_EXAM_RULES.map((rule) => (
                <div key={rule.title} className="bg-[#F9F9FB] border border-[#E2E2E6] p-4">
                  <h4 className="font-serif-editorial font-bold text-[#121212] text-[16px]">
                    {rule.title}
                  </h4>
                  <p className="text-[14px] text-[#424754] mt-1">{rule.detail}</p>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-[#E2E2E6] flex justify-end bg-[#F4F4F6]">
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                className="bg-[#121212] text-white px-5 py-2 text-[13px] font-bold uppercase cursor-pointer"
              >
                Bağla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
