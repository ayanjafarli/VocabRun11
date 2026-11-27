import React, { useState, useEffect, useMemo } from 'react';
import { Language, PartOfSpeech, UnitItem, VocabWord, WordStatus } from '../types/wordrun';
import { speakEnglishWord } from '../utils/speech';

interface VocabularyFlashcardsViewProps {
  lang: Language;
  words: VocabWord[];
  units: UnitItem[];
  initialUnitFilter: number | 'all';
  onUpdateStatus: (wordId: string, status: WordStatus) => void;
  onToggleFavorite: (wordId: string) => void;
}

export const VocabularyFlashcardsView: React.FC<VocabularyFlashcardsViewProps> = ({
  lang,
  words,
  units,
  initialUnitFilter,
  onUpdateStatus,
  onToggleFavorite,
}) => {
  const [unitFilter, setUnitFilter] = useState<number | 'all'>(initialUnitFilter);
  const [studyMode, setStudyMode] = useState<'structured' | 'free'>('structured');
  const [posFilter, setPosFilter] = useState<'all' | PartOfSpeech>('all');
  const [highWeightOnly, setHighWeightOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRevealed, setIsRevealed] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    setUnitFilter(initialUnitFilter);
    setActiveIndex(0);
  }, [initialUnitFilter]);

  const filteredWords = useMemo(() => {
    const base = words.filter((w) => {
      if (unitFilter !== 'all' && w.unitId !== unitFilter) return false;
      if (posFilter !== 'all' && w.pos !== posFilter) return false;
      if (highWeightOnly && !w.examWeightHigh) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${w.word} ${w.meaningAz} ${w.meaningRu} ${w.pos}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return studyMode === 'structured' ? base.slice(0, 10) : base;
  }, [words, unitFilter, posFilter, highWeightOnly, searchQuery, studyMode]);

  const safeIndex =
    filteredWords.length === 0 ? 0 : Math.min(activeIndex, filteredWords.length - 1);
  const currentWord = filteredWords[safeIndex] || words[0];

  const learnedTotal = words.filter((w) => w.status === 'learned').length;
  const learnedPct = Math.round((learnedTotal / Math.max(1, words.length)) * 100);

  const nounCount = words.filter((w) => w.pos === 'Noun').length;
  const verbCount = words.filter((w) => w.pos === 'Verb').length;
  const adjCount = words.filter((w) => w.pos === 'Adjective').length;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsRevealed((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          filteredWords.length > 0 ? (prev + 1) % filteredWords.length : 0
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          filteredWords.length > 0
            ? (prev - 1 + filteredWords.length) % filteredWords.length
            : 0
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filteredWords.length]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2400);
  };

  const handleShareWord = () => {
    if (!currentWord) return;
    const text = `${currentWord.word} (${currentWord.ipa}) — ${currentWord.meaningAz}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast('Söz kartı mübadilə buferinə kopyalandı.');
  };

  const handleExportCsv = () => {
    const header = ['No', 'Word', 'POS', 'IPA', 'Azerbaijani', 'Russian', 'Exam Weight', 'Status'];
    const rows = filteredWords.map((w) => [
      w.number,
      w.word,
      w.pos,
      w.ipa,
      `"${w.meaningAz.replace(/"/g, '""')}"`,
      `"${w.meaningRu.replace(/"/g, '""')}"`,
      `"${w.examWeight.replace(/"/g, '""')}"`,
      w.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wordrun-dim-vocabulary.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('DİM lüğət siyahısı CSV kimi endirildi.');
  };

  const activeUnitObj =
    unitFilter === 'all' ? null : units.find((u) => u.id === unitFilter) || null;

  return (
    <div className="flex flex-col w-full">
      {/* Sub-header Unit & Mode Strip */}
      <div className="w-full bg-[#f6f3f2] py-3 px-4 sm:px-10 border-b border-[#E2E2E6]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <select
              aria-label="Bölmə seçin"
              value={unitFilter}
              onChange={(e) => {
                const val = e.target.value;
                setUnitFilter(val === 'all' ? 'all' : Number(val));
                setActiveIndex(0);
              }}
              className="bg-[#121212] text-white text-[12px] font-bold uppercase px-3 py-1.5 cursor-pointer"
            >
              <option value="all">Bütün Bölmələr ({words.length} Söz)</option>
              {units
                .filter((u) => u.statusType !== 'locked')
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit 0{u.id}: {u.title.replace(/^Unit \d+:\s*/, '')}
                  </option>
                ))}
            </select>
            <span className="font-serif-editorial text-[19px] font-semibold text-[#121212]">
              {activeUnitObj
                ? activeUnitObj.title
                : 'DİM 11-ci Sinif Tam Lüğət Bankı'}
            </span>
            <span className="text-[11px] font-bold text-[#0056bf] uppercase">
              CEFR B1–B2 · DİM BURAXILIŞ 2025
            </span>
          </div>

          <div className="flex items-center bg-white p-1 border border-[#E2E2E6] shrink-0">
            <button
              type="button"
              onClick={() => {
                setStudyMode('structured');
                setActiveIndex(0);
              }}
              className={`px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                studyMode === 'structured'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#424754] hover:text-[#121212]'
              }`}
            >
              Strukturlaşdırılmış (5–10 Söz)
            </button>
            <button
              type="button"
              onClick={() => {
                setStudyMode('free');
                setActiveIndex(0);
              }}
              className={`px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                studyMode === 'free'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#424754] hover:text-[#121212]'
              }`}
            >
              Sərbəst Öyrənmə
            </button>
          </div>
        </div>
      </div>

      {/* POS Filter & Mastery Strip */}
      <div className="w-full bg-white px-4 sm:px-10 py-3 border-b border-[#E2E2E6] shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="text-[11px] font-bold text-[#424754] mr-1 uppercase tracking-wider whitespace-nowrap">
              Nitq hissəsi:
            </span>
            {(
              [
                ['all', `Hamısı (${words.length})`],
                ['Noun', `İsim (Noun ${nounCount})`],
                ['Verb', `Feil (Verb ${verbCount})`],
                ['Adjective', `Sifət (Adj ${adjCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setPosFilter(key);
                  setActiveIndex(0);
                }}
                className={`px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  posFilter === key
                    ? 'bg-[#121212] text-white'
                    : 'bg-[#f0eded] text-[#1b1c1c] hover:bg-[#e5e2e1]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 text-[#424754] text-[13px] tabular-nums">
              <span
                className="material-symbols-outlined text-[18px] text-[#FFB800]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                bolt
              </span>
              <span>
                Öyrənilənlər:{' '}
                <strong className="text-[#121212] font-bold">
                  {learnedTotal} / {words.length}
                </strong>
              </span>
            </div>
            <div className="w-28 bg-[#f0eded] h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#0056bf] h-full transition-all duration-300"
                style={{ width: `${learnedPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-10 py-8 flex flex-col gap-10">
        {toastMsg && (
          <div className="bg-[#121212] text-white px-4 py-2.5 text-[13px] font-semibold flex items-center justify-between max-w-4xl mx-auto w-full border-l-4 border-[#FFB800]">
            <span>{toastMsg}</span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="text-[#FFB800] text-[12px] font-bold cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* Active Flashcard Container */}
        {currentWord ? (
          <div className="w-full max-w-4xl mx-auto">
            <div className="bg-white shadow-lg border border-[#E2E2E6] relative">
              <div className="w-full h-1.5 bg-[#bb0402]" />
              <div className="p-6 md:p-10 flex flex-col gap-6">
                {/* Top Card Status Row */}
                <div className="flex items-center justify-between gap-4 flex-wrap bg-[#f6f3f2] px-4 py-2 border border-[#E2E2E6]">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-[11px] bg-[#121212] text-white px-2.5 py-1 font-bold tabular-nums uppercase">
                      SÖZ {String(safeIndex + 1).padStart(2, '0')} /{' '}
                      {String(filteredWords.length).padStart(2, '0')}
                    </span>
                    {currentWord.examWeightHigh && (
                      <span className="text-[11px] bg-[#FFB800] text-[#121212] px-2.5 py-1 font-bold flex items-center gap-1 uppercase">
                        <span className="material-symbols-outlined text-[14px]">stars</span>
                        DİM TEZ-TEZ DÜŞƏN
                      </span>
                    )}
                    <span className="text-[11px] text-[#424754] font-semibold uppercase">
                      {currentWord.cefr}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(currentWord.id)}
                      title="Ulduzlu siyahıya əlavə et"
                      className="p-1.5 text-[#424754] hover:text-[#FFB800] transition-colors cursor-pointer"
                    >
                      <span
                        className={`material-symbols-outlined text-[24px] ${
                          currentWord.favorited ? 'text-[#FFB800]' : ''
                        }`}
                        style={{
                          fontVariationSettings: currentWord.favorited ? "'FILL' 1" : "'FILL' 0",
                        }}
                      >
                        grade
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareWord}
                      title="Məlumatı kopyala"
                      className="p-1.5 text-[#424754] hover:text-[#121212] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">share</span>
                    </button>
                  </div>
                </div>

                {/* Headword & Pronunciation */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] bg-[#0056bf] text-white px-2.5 py-1 uppercase tracking-wider font-bold">
                        {lang === 'az' ? currentWord.posLabelAz : currentWord.posLabelRu}
                      </span>
                      <span className="text-[13px] font-medium text-[#424754]">
                        Syllables: {currentWord.syllables}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#bb0402] font-bold uppercase tracking-wider">
                      İmtahan Fokus Kodu: {currentWord.dimCode}
                    </span>
                  </div>

                  <h1 className="font-serif-editorial text-4xl sm:text-5xl text-[#121212] tracking-tight font-bold">
                    {currentWord.word}
                  </h1>

                  <div className="flex items-center gap-4 flex-wrap pt-1">
                    <span className="font-mono-code text-lg text-[#424754] italic">
                      {currentWord.ipa}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakEnglishWord(currentWord.word, 'uk')}
                        className="flex items-center gap-1 px-3 py-1 bg-[#f0eded] hover:bg-[#e5e2e1] text-[#121212] text-[13px] font-bold transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px] text-[#0056bf]">
                          volume_up
                        </span>
                        <span>UK</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglishWord(currentWord.word, 'us')}
                        className="flex items-center gap-1 px-3 py-1 bg-[#f0eded] hover:bg-[#e5e2e1] text-[#121212] text-[13px] font-bold transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px] text-[#bb0402]">
                          volume_up
                        </span>
                        <span>US</span>
                      </button>
                    </div>
                    <span className="text-[12px] text-[#424754] font-medium">
                      {currentWord.frequencyLabel}
                    </span>
                  </div>
                </div>

                {/* Toggle Disclosure Button */}
                <div className="w-full flex justify-center py-1">
                  <button
                    type="button"
                    onClick={() => setIsRevealed((prev) => !prev)}
                    className="w-full sm:w-auto px-8 py-2.5 bg-[#121212] hover:bg-[#303030] text-white text-[14px] font-semibold flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px] text-[#FFB800]">
                      {isRevealed ? 'visibility_off' : 'visibility'}
                    </span>
                    <span>
                      {isRevealed
                        ? 'İzahı Gizlət / Hide Details'
                        : 'Tərcüməni və Geniş İzahı Göstər'}
                    </span>
                    <span className="text-[10px] font-bold bg-[#e5e2e1] text-[#121212] px-1.5 py-0.5 uppercase">
                      BOŞLUQ / SPACE
                    </span>
                  </button>
                </div>

                {/* Translation & Deep Details Disclosure */}
                {isRevealed && (
                  <div className="flex flex-col gap-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F4F4F6] p-4 border border-[#E2E2E6]">
                      <div className="flex flex-col gap-1">
                        <span className="text-[11px] font-bold text-[#0056bf] uppercase tracking-wider">
                          Azərbaycan Dili (DİM İzahı)
                        </span>
                        <p className="font-serif-editorial text-xl text-[#121212] font-semibold">
                          {currentWord.meaningAz}
                        </p>
                        <p className="text-[14px] text-[#424754]">{currentWord.explanationAz}</p>
                      </div>
                      <div className="flex flex-col gap-1 bg-white p-3.5 border border-[#E2E2E6]">
                        <span className="text-[11px] font-bold text-[#bb0402] uppercase tracking-wider">
                          Русский Язык
                        </span>
                        <p className="font-serif-editorial text-xl text-[#121212] font-semibold">
                          {currentWord.meaningRu}
                        </p>
                        <p className="text-[14px] text-[#424754]">{currentWord.explanationRu}</p>
                      </div>
                    </div>

                    {/* Context Sentence */}
                    <div className="flex flex-col gap-2 bg-[#f6f3f2] p-4 border border-[#E2E2E6]">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase font-bold text-[#424754] tracking-wider">
                          Nümunə Cümlə · Context in Academic English
                        </span>
                        <span className="text-[11px] font-semibold text-[#121212]">
                          DİM Mətn Standartı
                        </span>
                      </div>
                      <blockquote className="font-serif-editorial text-[19px] text-[#121212] leading-relaxed italic p-3 bg-white border border-[#E2E2E6]">
                        “{currentWord.contextEn}”
                      </blockquote>
                      <div className="text-[14px] text-[#424754]">
                        <strong className="text-[#121212]">AZ:</strong> {currentWord.contextAz}
                      </div>
                    </div>

                    {/* 3-Column Word Family, Collocations, Synonyms */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-[#F9F9FB] border border-[#E2E2E6] flex flex-col gap-1.5">
                        <span className="text-[11px] text-[#0056bf] uppercase font-bold tracking-wider">
                          Word Family (Kök Sözlər)
                        </span>
                        <ul className="text-[13px] text-[#121212] space-y-1">
                          {currentWord.wordFamily.map((wf) => (
                            <li key={wf.label}>
                              <strong className="font-semibold">{wf.label}:</strong> {wf.value}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-4 bg-[#F9F9FB] border border-[#E2E2E6] flex flex-col gap-1.5">
                        <span className="text-[11px] text-[#bb0402] uppercase font-bold tracking-wider">
                          DİM Collocations
                        </span>
                        <ul className="text-[13px] text-[#121212] space-y-1">
                          {currentWord.collocations.map((c) => (
                            <li key={c.phrase}>
                              · <span className="font-semibold">{c.phrase}</span> ({c.meaningAz})
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-4 bg-[#F9F9FB] border border-[#E2E2E6] flex flex-col gap-1.5">
                        <span className="text-[11px] text-[#121212] uppercase font-bold tracking-wider">
                          Sinonimlər &amp; Antonimlər
                        </span>
                        <div className="text-[13px] space-y-1.5">
                          <div>
                            <span className="text-[10px] bg-[#d9e2ff] text-[#001a43] px-1.5 py-0.5 font-bold mr-1.5">
                              SYN
                            </span>
                            <span className="text-[#121212]">
                              {currentWord.synonyms.join(', ')}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] bg-[#ffdad4] text-[#410000] px-1.5 py-0.5 font-bold mr-1.5">
                              ANT
                            </span>
                            <span className="text-[#121212]">
                              {currentWord.antonyms.join(', ')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-[13px] text-[#424754] bg-[#F4F4F6] px-4 py-2.5 border border-[#E2E2E6]">
                      <strong className="text-[#bb0402]">DİM İmtahan Qeydi:</strong>{' '}
                      {currentWord.dimTrapNoteAz}
                    </div>
                  </div>
                )}

                {/* Bottom Card Controls */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 bg-[#f0eded] p-3 border border-[#E2E2E6]">
                  <div className="flex items-center gap-2 justify-between sm:justify-start">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) =>
                          filteredWords.length > 0
                            ? (prev - 1 + filteredWords.length) % filteredWords.length
                            : 0
                        )
                      }
                      className="px-4 py-2 bg-white hover:bg-[#eae7e7] text-[#121212] text-[13px] font-semibold flex items-center gap-1 border border-[#E2E2E6] cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                      <span>Əvvəlki</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglishWord(currentWord.word, 'uk')}
                      className="px-4 py-2 bg-white hover:bg-[#eae7e7] text-[#121212] text-[13px] font-semibold flex items-center gap-1 border border-[#E2E2E6] cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px] text-[#0056bf]">
                        volume_up
                      </span>
                      <span className="hidden md:inline">Audio Dinlə</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 justify-between sm:justify-end flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(currentWord.id, 'repeat');
                        showToast(`"${currentWord.word}" təkrar siyahısına əlavə edildi.`);
                      }}
                      className={`px-4 py-2 text-[13px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                        currentWord.status === 'repeat'
                          ? 'bg-[#930000] text-white'
                          : 'bg-[#bb0402] hover:bg-[#e02a1b] text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">sync_problem</span>
                      <span>Təkrar Lazımdır</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(currentWord.id, 'learned');
                        showToast(`"${currentWord.word}" öyrənilmiş kimi qeyd edildi (+15 XP).`);
                      }}
                      className={`px-4 py-2 text-[13px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                        currentWord.status === 'learned'
                          ? 'bg-[#004398] text-white'
                          : 'bg-[#0056bf] hover:bg-[#006def] text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                      <span>
                        {currentWord.status === 'learned' ? 'Öyrənildi ✓' : 'Öyrənildi'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) =>
                          filteredWords.length > 0 ? (prev + 1) % filteredWords.length : 0
                        )
                      }
                      className="px-4 py-2 bg-[#121212] hover:bg-[#303030] text-white text-[13px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Növbəti</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#E2E2E6] p-8 text-center max-w-2xl mx-auto">
            <p className="text-[15px] text-[#424754]">
              Seçilmiş filtrlərə uyğun söz tapılmadı. Axtarış və ya bölmə filtrini sıfırlayın.
            </p>
          </div>
        )}

        {/* Vocabulary Registry Table */}
        <div className="w-full bg-white p-6 border border-[#E2E2E6] shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E2E2E6]">
            <div>
              <span className="text-[11px] text-[#bb0402] uppercase font-bold tracking-wider">
                DİM Leksika Reyestri
              </span>
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#121212]">
                Bölmə Üzrə Bütün Lüğət Siyahısı
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 w-full lg:w-auto">
              <div className="relative w-full sm:w-72">
                <span className="material-symbols-outlined absolute left-3 top-2 text-[#424754] text-[20px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Söz və ya tərcümə axtar..."
                  className="w-full pl-10 pr-4 py-2 bg-[#f0eded] text-[#121212] text-[14px] border border-transparent focus:border-[#121212] focus:bg-white outline-none transition-colors"
                />
              </div>
              <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setHighWeightOnly((prev) => !prev);
                    setActiveIndex(0);
                  }}
                  className={`px-3.5 py-2 text-[13px] font-semibold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                    highWeightOnly
                      ? 'bg-[#121212] text-white'
                      : 'bg-[#f0eded] text-[#121212] hover:bg-[#e5e2e1]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">filter_list</span>
                  <span>DİM Süzgəci</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-3.5 py-2 text-[13px] font-semibold bg-[#f0eded] text-[#121212] hover:bg-[#e5e2e1] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]">file_download</span>
                  <span>CSV Çıxarış</span>
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-[14px] border-collapse">
              <thead>
                <tr className="bg-[#eae7e7] text-[#121212] text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-4">№</th>
                  <th className="py-2.5 px-4">İngilis Dili</th>
                  <th className="py-2.5 px-4">Nitq Hissəsi</th>
                  <th className="py-2.5 px-4">IPA Tələffüz</th>
                  <th className="py-2.5 px-4">Azərbaycan Tərcüməsi</th>
                  <th className="py-2.5 px-4">DİM İmtahan Çəkisi</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                  <th className="py-2.5 px-4 text-right">Fəaliyyət</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0eded]">
                {filteredWords.map((w, idx) => {
                  const isCurrent = currentWord?.id === w.id;
                  return (
                    <tr
                      key={w.id}
                      className={`transition-colors ${
                        isCurrent ? 'bg-[#F4F4F6] font-medium' : 'hover:bg-[#f6f3f2]'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono-code tabular-nums font-bold text-[#0056bf]">
                        {w.number}
                      </td>
                      <td className="py-3 px-4 font-serif-editorial text-[17px] font-bold text-[#121212]">
                        {w.word}
                      </td>
                      <td className="py-3 px-4 text-[12px] font-semibold text-[#424754]">
                        {w.pos}
                      </td>
                      <td className="py-3 px-4 text-[#424754] font-mono-code text-[13px]">
                        {w.ipa}
                      </td>
                      <td className="py-3 px-4 text-[#121212]">{w.meaningAz}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 ${
                            w.examWeightHigh
                              ? 'bg-[#FFB800] text-[#121212]'
                              : 'bg-[#f0eded] text-[#424754]'
                          }`}
                        >
                          {w.examWeight}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-[11px] font-bold uppercase ${
                            w.status === 'learned'
                              ? 'text-[#0056bf]'
                              : w.status === 'repeat'
                              ? 'text-[#bb0402]'
                              : 'text-[#727786]'
                          }`}
                        >
                          {w.status === 'learned'
                            ? 'Öyrənildi'
                            : w.status === 'repeat'
                            ? 'Təkrar Lazım'
                            : 'Gözləmədə'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveIndex(idx);
                            window.scrollTo({ top: 100, behavior: 'smooth' });
                          }}
                          className="text-[#0056bf] hover:text-[#121212] text-[13px] font-semibold underline underline-offset-4 cursor-pointer"
                        >
                          {isCurrent ? 'Aktiv Kart' : 'Karta Keç'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
