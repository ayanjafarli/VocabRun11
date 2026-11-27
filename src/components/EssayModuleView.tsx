import React, { useState, useEffect } from 'react';
import {
  DEFAULT_ESSAY_TEXT,
  ESSAY_PROMPTS,
  INITIAL_ESSAY_REPORT,
} from '../data/curriculum';
import { EssayEvaluationReport, Language } from '../types/wordrun';

interface EssayModuleViewProps {
  lang: Language;
  onReportUpdated: (score: number) => void;
}

const LINKER_GROUPS = [
  {
    title: 'Mövqe və Baxış Bucaqları:',
    phrases: ['It is widely asserted that', 'From my perspective,', 'I firmly maintain that'],
  },
  {
    title: 'Təzad və Müqayisə (Contrast):',
    phrases: ['Nevertheless,', 'On the other hand,', 'In sharp contrast to', 'Whereas'],
  },
  {
    title: 'Nəticə və Səbəb (Cause & Effect):',
    phrases: ['Consequently,', 'This inevitably leads to', 'To recapitulate,'],
  },
];

const DRAFT_STORAGE_KEY = 'wordrun_dim_essay_draft_v1';

export const EssayModuleView: React.FC<EssayModuleViewProps> = ({
  lang,
  onReportUpdated,
}) => {
  const [selectedPromptId, setSelectedPromptId] = useState(ESSAY_PROMPTS[0].id);
  const [essayText, setEssayText] = useState<string>(() => {
    try {
      return localStorage.getItem(DRAFT_STORAGE_KEY) || DEFAULT_ESSAY_TEXT;
    } catch {
      return DEFAULT_ESSAY_TEXT;
    }
  });
  const [report, setReport] = useState<EssayEvaluationReport>(INITIAL_ESSAY_REPORT);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [expandedEditor, setExpandedEditor] = useState(false);
  const [linkersOpen, setLinkersOpen] = useState(true);
  const [saveMessage, setSaveMessage] = useState<string>(
    'Son yadda saxlanma: Avtomatik sinxron'
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activePrompt =
    ESSAY_PROMPTS.find((p) => p.id === selectedPromptId) || ESSAY_PROMPTS[0];

  const wordsCount = essayText.trim()
    ? essayText.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const paragraphsCount = essayText.trim()
    ? essayText.trim().split(/\n\s*\n/).filter(Boolean).length
    : 0;
  const charsCount = essayText.length;

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, essayText);
    } catch {
      // ignore storage errors
    }
  }, [essayText]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2800);
  };

  const handleCopyPhrase = (phrase: string) => {
    navigator.clipboard?.writeText(phrase).catch(() => {});
    showToast(`"${phrase}" kopyalandı — inşaya əlavə edə bilərsiniz.`);
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, essayText);
    } catch {
      // ignore
    }
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSaveMessage(`Qaralama yadda saxlandı (${now})`);
    showToast('İnşa qaralaması brauzer yaddaşına yazıldı.');
  };

  const handleApplyCorrection = (originalSnippet: string, suggestedSnippet: string) => {
    if (!originalSnippet || !essayText.includes(originalSnippet)) {
      showToast('Bu ifadə cari mətndə artıq dəyişdirilib və ya tapılmadı.');
      return;
    }
    setEssayText((prev) => prev.replace(originalSnippet, suggestedSnippet));
    showToast(`Düzəliş tətbiq edildi: "${originalSnippet}" → "${suggestedSnippet}"`);
  };

  const handleEvaluateWithGemini = async () => {
    setIsEvaluating(true);
    setApiError(null);
    try {
      const response = await fetch('/api/evaluate-essay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          essay: essayText,
          topic: `${activePrompt.title}: ${activePrompt.promptText}`,
          lang,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'AI qiymətləndirmə xətası baş verdi.');
      }

      const formattedDate = new Date().toLocaleDateString('az-AZ', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      const nextReport: EssayEvaluationReport = {
        totalScore: Number(data.totalScore) || 0,
        percentage: Number(data.percentage) || 0,
        levelLabel: String(data.levelLabel || 'DİM Qiymətləndirməsi'),
        vocabularyScore: Number(data.vocabularyScore) || 0,
        vocabularyNote: String(data.vocabularyNote || ''),
        grammarScore: Number(data.grammarScore) || 0,
        grammarNote: String(data.grammarNote || ''),
        cohesionScore: Number(data.cohesionScore) || 0,
        cohesionNote: String(data.cohesionNote || ''),
        corrections: Array.isArray(data.corrections) ? data.corrections : [],
        strengths: Array.isArray(data.strengths) ? data.strengths : [],
        nextStepRecommendation: String(data.nextStepRecommendation || ''),
        evaluatedAt: `Canlı Gemini AI Analizi · ${formattedDate}`,
      };

      setReport(nextReport);
      onReportUpdated(nextReport.totalScore);
      showToast(`DİM AI Qiymətləndirməsi tamamlandı! Nəticə: ${nextReport.totalScore}/30`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'AI qiymətləndirmə zamanı şəbəkə xətası baş verdi.';
      setApiError(msg);
    } finally {
      setIsEvaluating(false);
    }
  };

  const wordBadgeClass =
    wordsCount < 150
      ? 'text-[#ba1a1a] bg-[#ffdad6]'
      : wordsCount > 220
      ? 'text-[#bb0402] bg-[#ffdad4]'
      : 'text-[#0056bf] bg-[#d9e2ff]';

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-10 py-8 flex flex-col gap-6">
      {/* Broadsheet Header Ribbon */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b-2 border-[#121212]">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3 flex-wrap text-[12px]">
            <span className="bg-[#bb0402] text-white px-2.5 py-0.5 uppercase tracking-widest font-bold text-[11px]">
              DİM Blok &amp; Buraxılış Modulu
            </span>
            <span className="font-semibold text-[#121212]">
              Rəsmi İnşa Formatı: C11-2025
            </span>
            <span className="flex items-center gap-1 font-medium text-[#424754]">
              <span className="material-symbols-outlined text-[16px] text-[#FFB800]">
                verified
              </span>
              Dövlət İmtahan Mərkəzi Meyarları İlə 100% Sinxron
            </span>
          </div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#121212] tracking-tight">
            {lang === 'az'
              ? 'İnşa Yazı Laboratoriyası & Süni İntellekt Qiymətləndirməsi'
              : 'Лаборатория эссе и оценка искусственным интеллектом'}
          </h1>
          <p className="text-[15px] text-[#424754] max-w-3xl">
            11-ci sinif buraxılış və qəbul imtahanlarında tətbiq edilən analitik inşa tələblərinə
            uyğun dərhal süni intellekt analizi, lüğət müxtəlifliyi və qrammatik audit.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => setExpandedEditor((prev) => !prev)}
            className="px-4 py-2.5 bg-[#f0eded] hover:bg-[#e5e2e1] text-[#121212] text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">
              {expandedEditor ? 'close_fullscreen' : 'open_in_full'}
            </span>
            <span>{expandedEditor ? 'İkili Görünüş' : 'Paneli Genişlət'}</span>
          </button>

          <button
            type="button"
            disabled={isEvaluating}
            onClick={handleEvaluateWithGemini}
            className="px-5 py-2.5 bg-[#0056bf] hover:bg-[#006def] disabled:bg-[#727786] text-white text-[14px] font-bold flex items-center gap-2 shadow-[3px_3px_0px_0px_#121212] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer disabled:cursor-wait whitespace-nowrap"
          >
            <span
              className={`material-symbols-outlined text-[20px] text-[#FFB800] ${
                isEvaluating ? 'animate-spin' : ''
              }`}
            >
              {isEvaluating ? 'sync' : 'auto_fix_high'}
            </span>
            <span>{isEvaluating ? 'Analiz aparılır...' : 'DİM AI Qiymətləndir'}</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="bg-[#121212] text-white px-4 py-2.5 text-[13px] font-semibold flex items-center justify-between border-l-4 border-[#FFB800] no-print">
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-[#FFB800] font-bold text-[12px] cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {apiError && (
        <div className="bg-[#ffdad6] border border-[#ba1a1a] text-[#93000a] px-4 py-3 text-[14px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span>
              <strong>AI Qiymətləndirmə Xətası:</strong> {apiError}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setApiError(null)}
            className="text-[12px] font-bold underline cursor-pointer"
          >
            Bağla
          </button>
        </div>
      )}

      {/* Workspace Split Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Prompt & DİM Guidelines */}
        {!expandedEditor && (
          <section className="lg:col-span-5 flex flex-col gap-5 no-print">
            {/* Topic Switcher */}
            <div className="bg-white p-4 border border-[#E2E2E6] flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#424754]">
                DİM Mövzu Seçimi
              </span>
              <div className="flex flex-col gap-1.5">
                {ESSAY_PROMPTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPromptId(p.id)}
                    className={`text-left px-3 py-2 text-[13px] border transition-colors cursor-pointer flex items-center justify-between ${
                      p.id === activePrompt.id
                        ? 'bg-[#121212] text-white border-[#121212] font-semibold'
                        : 'bg-[#F9F9FB] text-[#121212] border-[#E2E2E6] hover:bg-[#F4F4F6]'
                    }`}
                  >
                    <span>{p.title}</span>
                    <span
                      className={`text-[11px] ${
                        p.id === activePrompt.id ? 'text-[#FFB800]' : 'text-[#727786]'
                      }`}
                    >
                      {p.genre}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt Card */}
            <article className="bg-white p-6 border border-[#E2E2E6] shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[11px] text-[#bb0402] font-bold tracking-widest uppercase">
                  {activePrompt.code}
                </span>
                <span className="text-[11px] font-semibold text-[#424754]">
                  {activePrompt.genre} · {activePrompt.unitTag}
                </span>
              </div>

              <div className="bg-[#F4F4F6] p-4 border border-[#E2E2E6]">
                <blockquote className="font-serif-editorial text-[18px] text-[#121212] italic leading-relaxed">
                  “{activePrompt.promptText}”
                </blockquote>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-[#E2E2E6] pb-1.5">
                  <span className="text-[12px] font-bold text-[#121212] uppercase tracking-wider">
                    DİM Qayda &amp; Struktur Standartı
                  </span>
                  <span className="text-[11px] text-[#0056bf] font-bold">
                    {activePrompt.wordTarget}
                  </span>
                </div>
                <ul className="flex flex-col gap-2 text-[#424754] text-[13px]">
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[#0056bf] text-[18px] shrink-0">
                      check_box
                    </span>
                    <span>
                      <strong>Paraqraf 1:</strong> Giriş (Mövzunun parafrazı və aydın mövqe -{' '}
                      <em>Thesis Statement</em>).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[#0056bf] text-[18px] shrink-0">
                      check_box
                    </span>
                    <span>
                      <strong>Paraqraf 2 &amp; 3:</strong> Əsas hissə (Hər abzasda 1 arqument +
                      faktiki izah və nümunə).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[#0056bf] text-[18px] shrink-0">
                      check_box
                    </span>
                    <span>
                      <strong>Paraqraf 4:</strong> Yekun nəticə (Mövqenin fərqli sözlərlə təkrarı).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[#0056bf] text-[18px] shrink-0">
                      check_box
                    </span>
                    <span>
                      <strong>Akademik Bağlayıcılar:</strong> Ən azı 5 fərqli rəsmi keçid sözünün
                      düzgün istifadəsi.
                    </span>
                  </li>
                </ul>
              </div>
            </article>

            {/* Collapsible Linkers Toolkit */}
            <article className="bg-white border border-[#E2E2E6] shadow-xs">
              <button
                type="button"
                onClick={() => setLinkersOpen((prev) => !prev)}
                className="p-4 w-full flex items-center justify-between text-left hover:bg-[#F9F9FB] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#121212] text-[20px]">
                    menu_book
                  </span>
                  <span className="text-[14px] font-bold text-[#121212]">
                    Faydalı İfadə və Birləşmələr (DİM C11 Toolkit)
                  </span>
                </div>
                <span className="material-symbols-outlined text-[#121212]">
                  {linkersOpen ? 'expand_less' : 'expand_more'}
                </span>
              </button>

              {linkersOpen && (
                <div className="p-4 border-t border-[#E2E2E6] flex flex-col gap-3 bg-[#fcf9f8]">
                  {LINKER_GROUPS.map((grp) => (
                    <div key={grp.title} className="flex flex-col gap-1.5">
                      <span className="text-[11px] text-[#bb0402] font-bold uppercase tracking-wider">
                        {grp.title}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {grp.phrases.map((phrase) => (
                          <button
                            key={phrase}
                            type="button"
                            onClick={() => handleCopyPhrase(phrase)}
                            className="px-2.5 py-1 bg-white border border-[#E2E2E6] text-[12px] font-medium text-[#121212] hover:bg-[#0056bf] hover:text-white transition-colors cursor-pointer"
                          >
                            {phrase}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <p className="text-[11px] text-[#727786] italic">
                    * İstənilən ifadəyə klikləyərək dərhal kopyalayın və inşanızda tətbiq edin.
                  </p>
                </div>
              )}
            </article>

            {/* Examiner Note */}
            <div className="bg-[#F9F9FB] p-4 border border-[#121212] flex gap-3 items-start">
              <span className="material-symbols-outlined text-[#bb0402] text-[22px] shrink-0">
                priority_high
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-[#121212] font-bold uppercase">
                  DİM İmtahan Ekspertinin Qeydi:
                </span>
                <p className="text-[13px] text-[#424754]">
                  150 sözdən az yazılmış inşalar qəbul edilərkən cərimə balı kəsilir (maksimal
                  baldan 3–5 bal aşağı). 200 sözdən xeyli artıq yazmaq isə vaxt itkisinə və
                  qrammatik səhv riskinə səbəb olur.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* RIGHT PANEL: Essay Editor & AI Evaluation Report */}
        <section
          className={`${
            expandedEditor ? 'lg:col-span-12' : 'lg:col-span-7'
          } flex flex-col gap-5`}
        >
          {/* Live Editor */}
          <article className="bg-white p-6 border border-[#E2E2E6] shadow-xs flex flex-col gap-4 no-print">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E2E6]">
              <div className="flex items-center gap-2.5">
                <span className="text-[15px] font-bold text-[#121212]">
                  İnşa Mətni (Editor)
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 bg-[#FFB800] text-[#121212] font-bold uppercase">
                  <span className="material-symbols-outlined text-[14px]">history_edu</span>
                  DİM QƏBUL REJİMİ
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[#424754] uppercase font-bold">
                    Söz sayı:
                  </span>
                  <span
                    className={`text-[14px] font-bold px-2 py-0.5 tabular-nums font-mono-code ${wordBadgeClass}`}
                  >
                    {wordsCount} / 200
                  </span>
                </div>
                <div className="h-4 w-[1px] bg-[#E2E2E6]" />
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="text-[13px] font-semibold text-[#424754] hover:text-[#121212] flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">save</span>
                  <span>Qaralama Saxla</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col">
              <textarea
                rows={12}
                value={essayText}
                onChange={(e) => setEssayText(e.target.value)}
                placeholder="İnşanızı bu sahəyə yazın və ya yapışdırın..."
                className="w-full font-serif-editorial text-[17px] text-[#121212] bg-[#F9F9FB] p-4 leading-relaxed border-2 border-[#121212] focus:outline-none focus:border-[#0056bf] focus:bg-white transition-colors resize-y"
              />
              <div className="flex items-center justify-between text-[#727786] text-[11px] font-semibold pt-2 tabular-nums">
                <span>{saveMessage}</span>
                <span>
                  Paraqraf sayı: {paragraphsCount} | Simvol: {charsCount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E2E6]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEssayText(DEFAULT_ESSAY_TEXT)}
                  className="px-3 py-1.5 text-[12px] font-semibold bg-[#f0eded] hover:bg-[#e5e2e1] text-[#121212] cursor-pointer"
                >
                  Nümunə Mətni Bərpa Et
                </button>
                <button
                  type="button"
                  onClick={() => setEssayText('')}
                  className="px-3 py-1.5 text-[12px] font-semibold bg-[#f0eded] hover:bg-[#e5e2e1] text-[#bb0402] cursor-pointer"
                >
                  Təmizlə
                </button>
              </div>

              <button
                type="button"
                disabled={isEvaluating}
                onClick={handleEvaluateWithGemini}
                className="px-4 py-2 bg-[#121212] hover:bg-[#303030] disabled:bg-[#727786] text-white text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">refresh</span>
                <span>{isEvaluating ? 'Analiz aparılır...' : 'Yenidən Analiz Et'}</span>
              </button>
            </div>
          </article>

          {/* AI EVALUATION REPORT */}
          <article className="bg-white p-6 border border-[#E2E2E6] border-t-4 border-t-[#0056bf] shadow-xs flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E2E6]">
              <div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="bg-[#0056bf] text-white px-2 py-0.5 font-bold uppercase">
                    DİM AI HESABATI
                  </span>
                  <span className="text-[#727786] font-semibold">{report.evaluatedAt}</span>
                </div>
                <h2 className="font-serif-editorial text-2xl font-bold text-[#121212] mt-1">
                  İnşa Nəticəsi &amp; Analitik Rəy
                </h2>
              </div>

              <div className="flex items-center gap-4 bg-[#F4F4F6] px-4 py-2 border-2 border-[#121212] tabular-nums">
                <div className="flex flex-col text-right">
                  <span className="text-[10px] uppercase text-[#424754] font-bold">
                    Yekun Bal
                  </span>
                  <span className="text-[13px] text-[#bb0402] font-bold">
                    {report.levelLabel}
                  </span>
                </div>
                <div className="flex items-baseline">
                  <span className="font-serif-editorial text-4xl text-[#121212] font-bold leading-none">
                    {report.totalScore}
                  </span>
                  <span className="text-lg text-[#727786] font-normal">/30</span>
                </div>
              </div>
            </div>

            {/* 3-Criteria Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#F9F9FB] p-4 border border-[#E2E2E6] border-t-2 border-t-[#bb0402] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase text-[#424754] font-bold">
                    Lüğət Ehtiyatı
                  </span>
                  <span className="text-[14px] font-bold text-[#121212] tabular-nums">
                    {report.vocabularyScore} / 10
                  </span>
                </div>
                <div className="w-full bg-[#e5e2e1] h-1.5 overflow-hidden">
                  <div
                    className="bg-[#bb0402] h-full"
                    style={{ width: `${report.vocabularyScore * 10}%` }}
                  />
                </div>
                <p className="text-[13px] text-[#424754]">{report.vocabularyNote}</p>
              </div>

              <div className="bg-[#F9F9FB] p-4 border border-[#E2E2E6] border-t-2 border-t-[#FFB800] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase text-[#424754] font-bold">
                    Qrammatik Dəqiqlik
                  </span>
                  <span className="text-[14px] font-bold text-[#121212] tabular-nums">
                    {report.grammarScore} / 10
                  </span>
                </div>
                <div className="w-full bg-[#e5e2e1] h-1.5 overflow-hidden">
                  <div
                    className="bg-[#FFB800] h-full"
                    style={{ width: `${report.grammarScore * 10}%` }}
                  />
                </div>
                <p className="text-[13px] text-[#424754]">{report.grammarNote}</p>
              </div>

              <div className="bg-[#F9F9FB] p-4 border border-[#E2E2E6] border-t-2 border-t-[#0056bf] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase text-[#424754] font-bold">
                    Struktur &amp; Əlaqə
                  </span>
                  <span className="text-[14px] font-bold text-[#121212] tabular-nums">
                    {report.cohesionScore} / 10
                  </span>
                </div>
                <div className="w-full bg-[#e5e2e1] h-1.5 overflow-hidden">
                  <div
                    className="bg-[#0056bf] h-full"
                    style={{ width: `${report.cohesionScore * 10}%` }}
                  />
                </div>
                <p className="text-[13px] text-[#424754]">{report.cohesionNote}</p>
              </div>
            </div>

            {/* Inline Error Highlighting & Corrections */}
            <div className="flex flex-col gap-3">
              <span className="text-[14px] font-bold text-[#121212] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#bb0402] text-[20px]">
                  troubleshoot
                </span>
                DİM Tələbləri Üzrə Düzəlişlər və Üslub Təklifləri ({report.corrections.length}{' '}
                Qeyd)
              </span>

              <div className="flex flex-col gap-3">
                {report.corrections.map((c, idx) => (
                  <div
                    key={idx}
                    className="bg-[#F4F4F6] p-4 border border-[#E2E2E6] flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] px-2 py-0.5 font-bold uppercase ${
                            idx === 0
                              ? 'bg-[#bb0402] text-white'
                              : 'bg-[#FFB800] text-[#121212]'
                          }`}
                        >
                          {c.category}
                        </span>
                        <span className="text-[12px] font-semibold text-[#727786]">
                          {c.location}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleApplyCorrection(c.originalSnippet, c.suggestedSnippet)
                        }
                        className="text-[#0056bf] hover:underline text-[13px] font-bold cursor-pointer no-print"
                      >
                        Mətnə Tətbiq Et
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[15px]">
                      <span className="line-through text-[#ba1a1a]">{c.originalSnippet}</span>
                      <span className="material-symbols-outlined text-[15px] text-[#727786]">
                        arrow_forward
                      </span>
                      <span className="text-[#0056bf] font-bold">{c.suggestedSnippet}</span>
                    </div>

                    <p className="text-[13px] text-[#424754]">{c.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Next Step */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#F9F9FB] p-4 border border-[#E2E2E6] flex flex-col gap-2">
                <span className="text-[11px] text-[#0056bf] font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  Əsas Üstünlüklər
                </span>
                <ul className="text-[13px] text-[#424754] flex flex-col gap-1.5 list-disc pl-4">
                  {report.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F9F9FB] p-4 border border-[#E2E2E6] flex flex-col gap-2">
                <span className="text-[11px] text-[#bb0402] font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                  Növbəti Addım Üçün Tövsiyə
                </span>
                <p className="text-[13px] text-[#424754]">{report.nextStepRecommendation}</p>
              </div>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-3 pt-3 border-t border-[#E2E2E6]">
              <div className="flex items-center gap-1.5 text-[#727786] text-[12px] font-semibold">
                <span className="material-symbols-outlined text-[16px]">cloud_done</span>
                <span>İnşa nəticəsi şəxsi portfolioya və müəllim monitorinqinə göndərildi.</span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 bg-white border-2 border-[#121212] text-[#121212] text-[13px] font-bold hover:bg-[#f0eded] transition-colors flex items-center gap-1.5 cursor-pointer no-print"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                <span>PDF / Çap Hesabatı</span>
              </button>
            </div>
          </article>
        </section>
      </div>

      {/* Bottom Peer Benchmark Stats */}
      <section className="pt-6 border-t-2 border-[#121212] flex flex-col gap-4 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] text-[#bb0402] uppercase font-bold tracking-widest">
              Abituriyent Statistikası
            </span>
            <h3 className="font-serif-editorial text-xl font-bold text-[#121212]">
              Respublika Üzrə DİM Leksika və İnşa Reytinqi
            </h3>
          </div>
          <div className="flex items-center gap-3 text-[13px] text-[#424754] tabular-nums">
            <span>
              Sizin Ümumi Ortalamanız: <strong className="text-[#121212]">26.4 / 30</strong>
            </span>
            <span aria-hidden="true">|</span>
            <span>Top 5% Şagird Sırasında</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 border border-[#E2E2E6] flex flex-col gap-1">
            <span className="text-[11px] text-[#727786] uppercase font-bold">Yazılmış İnşalar</span>
            <span className="font-serif-editorial text-2xl font-bold text-[#121212] tabular-nums">
              18 Esse
            </span>
            <span className="text-[13px] text-[#424754]">DİM standartında 100% tamamlanma</span>
          </div>
          <div className="bg-white p-4 border border-[#E2E2E6] flex flex-col gap-1">
            <span className="text-[11px] text-[#727786] uppercase font-bold">
              Ortalama Söz Ehtiyatı
            </span>
            <span className="font-serif-editorial text-2xl font-bold text-[#121212] tabular-nums">
              192 Söz
            </span>
            <span className="text-[13px] text-[#0056bf] font-medium">
              Tələb olunan limit daxilində
            </span>
          </div>
          <div className="bg-white p-4 border border-[#E2E2E6] flex flex-col gap-1">
            <span className="text-[11px] text-[#727786] uppercase font-bold">
              Ən Çox Edilən Qüsur
            </span>
            <span className="font-serif-editorial text-2xl font-bold text-[#bb0402]">
              Articles (a/the)
            </span>
            <span className="text-[13px] text-[#424754]">Son 3 inşada 42% azalma</span>
          </div>
          <div className="bg-white p-4 border border-[#E2E2E6] flex flex-col gap-1">
            <span className="text-[11px] text-[#727786] uppercase font-bold">
              Tövsiyə Olunan Növbəti Mövzu
            </span>
            <span className="font-serif-editorial text-xl font-bold text-[#121212] truncate">
              Artificial Intelligence &amp; Ethics
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedPromptId('prompt-5');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left text-[13px] text-[#0056bf] font-semibold underline cursor-pointer"
            >
              Sınağa başla →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
