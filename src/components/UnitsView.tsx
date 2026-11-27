import React, { useState } from 'react';
import { Language, RouteId, UnitItem, VocabWord } from '../types/wordrun';

interface UnitsViewProps {
  lang: Language;
  units: UnitItem[];
  words: VocabWord[];
  selectedUnitId: number;
  onSelectUnit: (id: number) => void;
  onNavigate: (route: RouteId, options?: { unitId?: number; stageId?: number }) => void;
  onCompleteUnitQuiz: (unitId: number, correctCount: number) => void;
}

export const UnitsView: React.FC<UnitsViewProps> = ({
  lang,
  units,
  words,
  selectedUnitId,
  onSelectUnit,
  onNavigate,
  onCompleteUnitQuiz,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<number, boolean>>({});

  const filteredUnits = units.filter((u) => {
    if (filter === 'active') return u.statusType === 'active' || u.statusType === 'needs-review';
    if (filter === 'completed') return u.statusType === 'completed';
    return true;
  });

  const activeUnit = units.find((u) => u.id === selectedUnitId) || units[3] || units[0];
  const unitWords = words.filter((w) => w.unitId === activeUnit.id);

  const handleSelectOption = (qId: string, idx: number) => {
    if (quizSubmitted[activeUnit.id]) return;
    setQuizAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  const handleSubmitQuiz = () => {
    const correct = activeUnit.quiz.reduce(
      (acc, q) => acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    setQuizSubmitted((prev) => ({ ...prev, [activeUnit.id]: true }));
    onCompleteUnitQuiz(activeUnit.id, correct);
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-10 py-8 flex flex-col gap-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b-2 border-[#121212]">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#424754] mb-1">
            <span className="bg-[#121212] text-white px-2 py-0.5 text-[11px] font-bold uppercase">
              DİM 11-ci Sinif Kurikulumu
            </span>
            <span aria-hidden="true">·</span>
            <span>Units 1–6</span>
          </div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#121212]">
            {lang === 'az'
              ? 'Bölmələr, Qrammatika və Sınaq Testləri'
              : 'Разделы, грамматика и пробные тесты'}
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#f0eded] border border-[#E2E2E6] shrink-0">
          {(
            [
              ['all', lang === 'az' ? 'Hamısı (6)' : 'Все (6)'],
              ['active', lang === 'az' ? 'Aktiv & Təkrar' : 'Активные'],
              ['completed', lang === 'az' ? 'Tamamlanan' : 'Завершённые'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === key
                  ? 'bg-[#121212] text-white'
                  : 'text-[#424754] hover:text-[#121212]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Unit Selector List (4 Cols) + Active Unit Workspace (8 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {filteredUnits.map((unit) => {
            const isSelected = unit.id === activeUnit.id;
            const isLocked = unit.statusType === 'locked';
            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => onSelectUnit(unit.id)}
                className={`w-full text-left p-4 border transition-all cursor-pointer flex flex-col gap-1.5 ${
                  isSelected
                    ? 'bg-[#121212] text-white border-[#121212] shadow-md'
                    : 'bg-white text-[#121212] border-[#E2E2E6] hover:bg-[#F9F9FB]'
                } ${isLocked && !isSelected ? 'opacity-75' : ''}`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                  <span className={isSelected ? 'text-[#FFB800]' : 'text-[#0056bf]'}>
                    {unit.code} · {unit.cefr}
                  </span>
                  <span className="tabular-nums">
                    {isLocked ? 'Kilidli' : `${unit.masteryPercent}%`}
                  </span>
                </div>
                <div className="font-serif-editorial text-[17px] font-semibold leading-snug">
                  {unit.title}
                </div>
                <div
                  className={`text-[12px] ${
                    isSelected ? 'text-[#c2c6d7]' : 'text-[#424754]'
                  }`}
                >
                  {unit.grammarFocus}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Workspace */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-white border border-[#E2E2E6] p-6 shadow-sm flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E2E2E6]">
              <div>
                <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#0056bf]">
                  <span>{activeUnit.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeUnit.cefr}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#bb0402]">{activeUnit.badgeText}</span>
                </div>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#121212] mt-1">
                  {activeUnit.title}
                </h2>
                <p className="text-[15px] text-[#424754] mt-2">
                  {lang === 'az' ? activeUnit.descriptionAz : activeUnit.descriptionRu}
                </p>
              </div>
              <div className="bg-[#F4F4F6] border border-[#E2E2E6] px-4 py-2 text-right tabular-nums shrink-0">
                <div className="text-[11px] font-bold uppercase text-[#727786]">Ustalıq</div>
                <div className="font-serif-editorial text-2xl font-bold text-[#121212]">
                  {activeUnit.masteryPercent}%
                </div>
              </div>
            </div>

            {/* Quick Launch Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                disabled={activeUnit.statusType === 'locked'}
                onClick={() => onNavigate('vocabulary-flashcards', { unitId: activeUnit.id })}
                className="bg-[#0056bf] disabled:bg-[#c2c6d7] text-white py-2.5 px-4 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#004398] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px]">style</span>
                <span>Lüğət Kartları ({unitWords.length})</span>
              </button>
              <button
                type="button"
                disabled={activeUnit.statusType === 'locked'}
                onClick={() =>
                  onNavigate('runner-game', { stageId: activeUnit.id >= 4 ? 8 : 4 })
                }
                className="bg-[#121212] disabled:bg-[#c2c6d7] text-white py-2.5 px-4 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#303030] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px] text-[#FFB800]">
                  sports_esports
                </span>
                <span>Runner Oyunu</span>
              </button>
              <button
                type="button"
                disabled={activeUnit.statusType === 'locked'}
                onClick={() => onNavigate('reading-comprehension', { unitId: activeUnit.id })}
                className="bg-[#F9F9FB] disabled:opacity-60 border border-[#E2E2E6] text-[#121212] py-2.5 px-4 text-[13px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#F4F4F6] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px]">auto_stories</span>
                <span>Oxu Mətni</span>
              </button>
            </div>

            {/* Grammar Notes */}
            <div className="bg-[#F9F9FB] border border-[#E2E2E6] p-5 flex flex-col gap-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#bb0402]">
                DİM Qrammatika Konspekti · {activeUnit.grammarFocus}
              </div>
              <ul className="flex flex-col gap-2 text-[14px] text-[#121212] mt-1">
                {activeUnit.grammarNotesAz.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono-code font-bold text-[#0056bf] text-[12px] mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Unit Mini Quiz */}
            <div className="flex flex-col gap-4 pt-2">
              <div className="flex items-center justify-between border-b border-[#E2E2E6] pb-2">
                <h3 className="font-serif-editorial text-xl font-bold text-[#121212]">
                  Bölmə Sınaq Testi (DİM Formatı)
                </h3>
                <span className="text-[12px] font-semibold text-[#424754] tabular-nums">
                  {activeUnit.quiz.length} Sual
                </span>
              </div>

              {activeUnit.quiz.length === 0 ? (
                <div className="bg-[#F4F4F6] p-5 text-[14px] text-[#424754] flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#727786]">lock</span>
                  <span>
                    Bu bölmənin sınaq testləri Unit 4-də 80% ustalıq əldə edildikdə aktivləşəcək.
                  </span>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {activeUnit.quiz.map((q, qIdx) => {
                    const selectedIdx = quizAnswers[q.id];
                    const isSubmitted = !!quizSubmitted[activeUnit.id];
                    return (
                      <div
                        key={q.id}
                        className="bg-[#F9F9FB] border border-[#E2E2E6] p-4 flex flex-col gap-3"
                      >
                        <p className="text-[15px] font-semibold text-[#121212]">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isPicked = selectedIdx === optIdx;
                            const isRight = q.correctIndex === optIdx;
                            let style =
                              'bg-white border-[#E2E2E6] text-[#121212] hover:bg-[#F4F4F6]';
                            if (isSubmitted) {
                              if (isRight) {
                                style = 'bg-[#0056bf] border-[#0056bf] text-white font-semibold';
                              } else if (isPicked && !isRight) {
                                style = 'bg-[#bb0402] border-[#bb0402] text-white';
                              }
                            } else if (isPicked) {
                              style = 'bg-[#121212] border-[#121212] text-white font-semibold';
                            }

                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleSelectOption(q.id, optIdx)}
                                className={`px-3.5 py-2.5 text-left text-[14px] border transition-colors cursor-pointer ${style}`}
                              >
                                <span className="font-mono-code mr-2">
                                  {String.fromCharCode(65 + optIdx)})
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {isSubmitted && (
                          <p className="text-[13px] text-[#424754] bg-white p-2.5 border border-[#E2E2E6]">
                            <strong className="text-[#0056bf]">İzah:</strong> {q.explanationAz}
                          </p>
                        )}
                      </div>
                    );
                  })}

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={
                        Object.keys(quizAnswers).filter((k) =>
                          activeUnit.quiz.some((q) => q.id === k)
                        ).length < activeUnit.quiz.length || !!quizSubmitted[activeUnit.id]
                      }
                      className="bg-[#0056bf] disabled:bg-[#c2c6d7] hover:bg-[#004398] text-white px-6 py-2.5 text-[13px] font-bold uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed"
                    >
                      {quizSubmitted[activeUnit.id] ? 'Nəticə Yoxlanıldı' : 'Testi Yoxla'}
                    </button>

                    {quizSubmitted[activeUnit.id] && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSubmitted((prev) => ({ ...prev, [activeUnit.id]: false }));
                          const cleaned = { ...quizAnswers };
                          activeUnit.quiz.forEach((q) => delete cleaned[q.id]);
                          setQuizAnswers(cleaned);
                        }}
                        className="text-[13px] font-semibold text-[#0056bf] hover:underline cursor-pointer"
                      >
                        Yenidən işlə
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
