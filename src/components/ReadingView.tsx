import React, { useState } from 'react';
import { READING_LIBRARY_IMAGE, READING_PASSAGES } from '../data/curriculum';
import { Language } from '../types/wordrun';
import { speakEnglishWord } from '../utils/speech';

interface ReadingViewProps {
  lang: Language;
  initialUnitId: number | 'all';
  onEarnXp: (delta: number) => void;
}

export const ReadingView: React.FC<ReadingViewProps> = ({
  lang,
  initialUnitId,
  onEarnXp,
}) => {
  const initialPassage =
    READING_PASSAGES.find((p) => p.unitId === initialUnitId) || READING_PASSAGES[0];
  const [selectedId, setSelectedId] = useState<string>(initialPassage.id);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [openAnswers, setOpenAnswers] = useState<Record<string, string>>({});
  const [checkedPassages, setCheckedPassages] = useState<Record<string, boolean>>({});
  const [highlightedPara, setHighlightedPara] = useState<number | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const passage =
    READING_PASSAGES.find((p) => p.id === selectedId) || READING_PASSAGES[0];
  const isChecked = !!checkedPassages[passage.id];

  const handleCheckAnswers = () => {
    if (isChecked) return;
    setCheckedPassages((prev) => ({ ...prev, [passage.id]: true }));
    onEarnXp(40);
  };

  const mcqList = passage.questions.filter((q) => q.type === 'mcq');
  const mcqScore = mcqList.reduce(
    (acc, q) => acc + (mcqAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-10 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b-2 border-[#121212]">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#424754] mb-1">
            <span className="bg-[#bb0402] text-white px-2 py-0.5 text-[11px] font-bold uppercase">
              DİM Oxu Mətnləri
            </span>
            <span aria-hidden="true">·</span>
            <span>Qapalı və Açıq Tipli Suallar</span>
          </div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#121212]">
            {lang === 'az'
              ? 'Akademik Oxu Laboratoriyası (Reading Comprehension)'
              : 'Лаборатория академического чтения (Reading)'}
          </h1>
        </div>

        {/* Passage Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#f0eded] border border-[#E2E2E6]">
          {READING_PASSAGES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedId(p.id);
                setHighlightedPara(null);
              }}
              className={`px-3 py-1.5 text-[12px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                p.id === passage.id
                  ? 'bg-[#121212] text-white'
                  : 'text-[#424754] hover:text-[#121212]'
              }`}
            >
              Mətn #{idx + 1} · Unit {p.unitId}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Passage Reader (7 Cols) + Questions & DİM Traps (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Editorial Passage */}
        <article className="lg:col-span-7 bg-white border border-[#E2E2E6] shadow-sm overflow-hidden">
          <div className="relative h-52 w-full bg-[#121212]">
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent z-10" />
            {!imgFailed && (
              <img
                src={READING_LIBRARY_IMAGE}
                alt={passage.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute bottom-4 left-6 right-6 z-20 text-white">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFB800]">
                {passage.unitTitle} · {passage.cefr} · {passage.readTimeMin} dəq oxu
              </div>
              <h2 className="font-serif-editorial text-2xl font-bold leading-snug mt-1">
                {passage.title}
              </h2>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col gap-5">
            <div className="text-[12px] font-semibold text-[#424754] pb-3 border-b border-[#E2E2E6] flex items-center justify-between flex-wrap gap-2">
              <span>{passage.subtitle}</span>
              <button
                type="button"
                onClick={() => speakEnglishWord(passage.paragraphs[0], 'uk')}
                className="inline-flex items-center gap-1 text-[#0056bf] hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">volume_up</span>
                <span>1-ci Abzası Dinlə (Audio)</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {passage.paragraphs.map((para, pIdx) => {
                const isHighlighted = highlightedPara === pIdx;
                return (
                  <div
                    key={pIdx}
                    className={`p-4 transition-colors border ${
                      isHighlighted
                        ? 'bg-[#d9e2ff]/45 border-[#0056bf]'
                        : 'bg-[#F9F9FB] border-transparent'
                    }`}
                  >
                    <div className="text-[11px] font-mono-code font-bold text-[#727786] uppercase mb-1">
                      Paragraph 0{pIdx + 1}
                    </div>
                    <p className="font-serif-editorial text-[17px] text-[#121212] leading-[1.75]">
                      {para}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Key Words Bar */}
            <div className="bg-[#F4F4F6] p-4 border border-[#E2E2E6]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#121212] mb-2">
                Mətndəki Açar DİM Sözləri
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
                {passage.keyWords.map((kw) => (
                  <div key={kw.word} className="bg-white p-2.5 border border-[#E2E2E6]">
                    <strong className="text-[#0056bf]">{kw.word}</strong> — {kw.meaningAz}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>

        {/* Right: DİM Exam Questions */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-[#121212] text-white p-4 flex items-center justify-between">
            <span className="font-serif-editorial text-lg font-bold">
              İmtahan Tapşırıqları
            </span>
            {isChecked && (
              <span className="bg-[#FFB800] text-[#121212] text-[12px] font-bold px-2.5 py-0.5 tabular-nums">
                Qapalı Nəticə: {mcqScore}/{mcqList.length}
              </span>
            )}
          </div>

          {passage.questions.map((q, qIdx) => {
            const picked = mcqAnswers[q.id];
            return (
              <div
                key={q.id}
                className="bg-white border border-[#E2E2E6] p-5 flex flex-col gap-3 shadow-2xs"
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase">
                  <span className={q.type === 'open' ? 'text-[#bb0402]' : 'text-[#0056bf]'}>
                    {q.type === 'open' ? 'Açıq Tipli Sual (Paraphrase)' : 'Qapalı Test Sualı'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setHighlightedPara(
                        highlightedPara === q.evidenceParagraphIndex
                          ? null
                          : q.evidenceParagraphIndex
                      )
                    }
                    className="text-[#424754] hover:text-[#0056bf] underline cursor-pointer"
                  >
                    Sübut: Paraqraf 0{q.evidenceParagraphIndex + 1}
                  </button>
                </div>

                <div>
                  <p className="text-[14px] font-bold text-[#121212]">
                    {qIdx + 1}. {q.promptAz}
                  </p>
                  <p className="font-serif-editorial italic text-[14px] text-[#424754] mt-0.5">
                    {q.promptEn}
                  </p>
                </div>

                {q.type === 'mcq' && q.options ? (
                  <div className="flex flex-col gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = picked === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      let btnStyle =
                        'bg-[#F9F9FB] border-[#E2E2E6] text-[#121212] hover:bg-[#F4F4F6]';
                      if (isChecked) {
                        if (isCorrect) {
                          btnStyle = 'bg-[#0056bf] border-[#0056bf] text-white font-semibold';
                        } else if (isSelected && !isCorrect) {
                          btnStyle = 'bg-[#bb0402] border-[#bb0402] text-white';
                        }
                      } else if (isSelected) {
                        btnStyle = 'bg-[#121212] border-[#121212] text-white font-semibold';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isChecked}
                          onClick={() =>
                            setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`text-left px-3.5 py-2.5 text-[13px] border transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <textarea
                      rows={3}
                      value={openAnswers[q.id] || ''}
                      onChange={(e) =>
                        setOpenAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder="Cavabınızı İngilis dilində parafraz edərək yazın..."
                      className="w-full p-3 text-[13px] bg-[#F9F9FB] border border-[#121212] focus:bg-white outline-none"
                    />
                    {isChecked && q.sampleAnswerEn && (
                      <div className="bg-[#d9e2ff]/40 border border-[#0056bf] p-3 text-[13px]">
                        <strong className="text-[#0056bf] block mb-0.5">
                          Nümunə DİM Parafraz Cavabı:
                        </strong>
                        <span className="text-[#121212] italic">{q.sampleAnswerEn}</span>
                      </div>
                    )}
                  </div>
                )}

                {isChecked && (
                  <div className="bg-[#F4F4F6] p-3 text-[12px] text-[#424754] border border-[#E2E2E6]">
                    <strong className="text-[#bb0402]">İmtahan İzahı:</strong> {q.dimTrapAz}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCheckAnswers}
              disabled={isChecked}
              className="flex-1 bg-[#0056bf] disabled:bg-[#727786] hover:bg-[#004398] text-white py-3 text-[13px] font-bold uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed"
            >
              {isChecked ? 'Cavablar Yoxlanıldı (+40 XP)' : 'Cavabları Yoxla'}
            </button>
            {isChecked && (
              <button
                type="button"
                onClick={() => {
                  setCheckedPassages((prev) => ({ ...prev, [passage.id]: false }));
                  setHighlightedPara(null);
                }}
                className="px-4 py-3 bg-white border border-[#121212] text-[#121212] text-[13px] font-bold uppercase cursor-pointer"
              >
                Sıfırla
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
