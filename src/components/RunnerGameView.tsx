import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { RUNNER_STAGES } from '../data/curriculum';
import { Language } from '../types/wordrun';
import {
  playRunnerFeedbackSound,
  speakEnglishWord,
  startAmbientRunnerBeat,
  stopAmbientRunnerBeat,
} from '../utils/speech';

interface RunnerGameViewProps {
  lang: Language;
  initialStageId: number;
  onScoreEarned: (xpDelta: number, bestScore: number) => void;
}

type LaneChoice = {
  letter: 'A' | 'B' | 'C';
  word: string;
  ipa: string;
  pos: string;
  descAz: string;
  unitTag: string;
  isCorrect: boolean;
};

type GamePhase = 'PLAYING' | 'PAUSED' | 'STAGE_COMPLETE' | 'GAME_OVER';

const LANE_OFFSETS = [-240, 0, 240];
const LANE_TAGS = ['SOL [A]', 'MƏRKƏZ [B]', 'SAĞ [C]'];

export const RunnerGameView: React.FC<RunnerGameViewProps> = ({
  lang,
  initialStageId,
  onScoreEarned,
}) => {
  const [stageId, setStageId] = useState<number>(initialStageId);
  const stage = useMemo(
    () => RUNNER_STAGES.find((s) => s.id === stageId) || RUNNER_STAGES[0],
    [stageId]
  );

  const [questionIdx, setQuestionIdx] = useState(0);
  const [score, setScore] = useState(stageId === 4 ? 3240 : 4100);
  const [combo, setCombo] = useState(5);
  const [lives, setLives] = useState(3);
  const [phase, setPhase] = useState<GamePhase>('PLAYING');
  const [currentLane, setCurrentLane] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(8.0);
  const [musicOn, setMusicOn] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    leftText: string;
    rightText: string;
  }>({
    correct: true,
    leftText: '+200 XP! DƏQİQ TULLANIŞ (PERFECT LEAP) · Doğru cavab zolağını seçin',
    rightText: 'STREAK BOOST: AKTİV (x5)',
  });

  useEffect(() => {
    setStageId(initialStageId);
    setQuestionIdx(0);
    setLives(3);
    setCombo(5);
    setScore(initialStageId === 4 ? 3240 : 4100);
    setPhase('PLAYING');
    setTimeLeft(8.0);
    setBackdropFailed(false);
  }, [initialStageId]);

  useEffect(() => {
    if (musicOn && phase === 'PLAYING') {
      startAmbientRunnerBeat(true);
    } else {
      stopAmbientRunnerBeat();
    }
    return () => stopAmbientRunnerBeat();
  }, [musicOn, phase]);

  const currentQuestion = stage.questions[questionIdx % stage.questions.length];

  // Deterministic per-question lane arrangement so correct answer shifts between A, B, C
  const lanes: LaneChoice[] = useMemo(() => {
    const correctSlot = questionIdx % 3; // 0 -> A, 1 -> B, 2 -> C
    const letters: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
    const result: LaneChoice[] = [];
    let dIdx = 0;

    for (let i = 0; i < 3; i++) {
      if (i === correctSlot) {
        result.push({
          letter: letters[i],
          word: currentQuestion.word,
          ipa: currentQuestion.ipa,
          pos: currentQuestion.pos,
          descAz: currentQuestion.correctDescAz,
          unitTag: 'DİM 100% UYĞUN',
          isCorrect: true,
        });
      } else {
        const dist = currentQuestion.distractors[dIdx % currentQuestion.distractors.length];
        dIdx += 1;
        result.push({
          letter: letters[i],
          word: dist.word,
          ipa: dist.ipa,
          pos: dist.pos,
          descAz: dist.shortDescAz,
          unitTag: dist.unitTag,
          isCorrect: false,
        });
      }
    }
    return result;
  }, [currentQuestion, questionIdx]);

  const handleRestart = useCallback(() => {
    setQuestionIdx(0);
    setScore(stage.id === 4 ? 3240 : 4100);
    setCombo(5);
    setLives(3);
    setTimeLeft(8.0);
    setCurrentLane(0);
    setPhase('PLAYING');
    setFeedback({
      correct: true,
      leftText: 'YENİDƏN BAŞLADI! Doğru DİM qapısına tullanın.',
      rightText: 'STREAK BOOST: AKTİV (x5)',
    });
  }, [stage.id]);

  const handleSwitchStage = (nextId: number) => {
    setStageId(nextId);
    setQuestionIdx(0);
    setLives(3);
    setCombo(5);
    setScore(nextId === 4 ? 3240 : 4100);
    setTimeLeft(8.0);
    setCurrentLane(0);
    setPhase('PLAYING');
    setBackdropFailed(false);
  };

  const triggerLaneChoice = useCallback(
    (laneIdx: number) => {
      if (phase !== 'PLAYING') return;
      const chosen = lanes[laneIdx];
      if (!chosen) return;
      setCurrentLane(laneIdx);

      if (chosen.isCorrect) {
        const gained = 200;
        const newScore = score + gained;
        const newCombo = combo + 1;
        setScore(newScore);
        setCombo(newCombo);
        playRunnerFeedbackSound(true, sfxOn);
        onScoreEarned(50, newScore);

        setFeedback({
          correct: true,
          leftText: `+${gained} PTS! DƏQİQ TULLANIŞ · Doğru qapı ${chosen.letter} — "${chosen.word}"`,
          rightText: `STREAK BOOST: AKTİV (x${newCombo})`,
        });

        setShowCelebration(true);
        window.setTimeout(() => {
          setShowCelebration(false);
          if (questionIdx + 1 >= stage.questions.length) {
            setPhase('STAGE_COMPLETE');
          } else {
            setQuestionIdx((prev) => prev + 1);
            setTimeLeft(8.0);
          }
        }, 700);
      } else {
        const correctLane = lanes.find((l) => l.isCorrect);
        const nextLives = Math.max(0, lives - 1);
        const nextScore = Math.max(0, score - 50);
        setCombo(1);
        setLives(nextLives);
        setScore(nextScore);
        playRunnerFeedbackSound(false, sfxOn);

        setFeedback({
          correct: false,
          leftText: `SƏHV QAPI! -50 BAL · Düzgün cavab Qapı ${correctLane?.letter} ("${correctLane?.word}") idi.`,
          rightText: 'KOMBİNASİYA SIFIRLANDI',
        });

        if (nextLives === 0) {
          setPhase('GAME_OVER');
        } else {
          setTimeLeft(8.0);
        }
      }
    },
    [phase, lanes, score, combo, sfxOn, onScoreEarned, questionIdx, stage.questions.length, lives]
  );

  // Countdown Timer
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          // Timeout triggers a wrong lane penalty
          const wrongIdx = lanes.findIndex((l) => !l.isCorrect);
          triggerLaneChoice(wrongIdx >= 0 ? wrongIdx : 1);
          return 8.0;
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, lanes, triggerLaneChoice]);

  // Keyboard Controls
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === '1' || key === 'a' || key === 'arrowleft') {
        e.preventDefault();
        triggerLaneChoice(0);
      } else if (key === '2' || key === 'b' || key === 'arrowdown') {
        e.preventDefault();
        triggerLaneChoice(1);
      } else if (key === '3' || key === 'c' || key === 'arrowright') {
        e.preventDefault();
        triggerLaneChoice(2);
      } else if (key === ' ') {
        e.preventDefault();
        setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p));
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerLaneChoice]);

  const progressPct = Math.min(100, Math.round((score / stage.targetScore) * 100));
  const ptsNeeded = Math.max(0, stage.targetScore - score);
  const nextStageReady = ptsNeeded === 0;

  return (
    <div className="flex flex-col w-full">
      {/* Broadcast HUD Metrics Bar */}
      <section className="w-full bg-[#121212] text-white border-b border-[#303030]">
        <div className="max-w-7xl mx-auto px-4 sm:px-10 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-1.5 bg-[#303030] p-1">
              {RUNNER_STAGES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSwitchStage(st.id)}
                  className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                    stage.id === st.id
                      ? 'bg-[#bb0402] text-white'
                      : 'text-[#c2c6d7] hover:text-white'
                  }`}
                >
                  {st.stageCode}
                </button>
              ))}
            </div>

            <div className="flex flex-col">
              <span className="font-serif-editorial text-xl text-white font-bold leading-tight">
                {stage.title}
              </span>
              <span className="text-[11px] text-[#FFB800] uppercase tracking-widest font-bold">
                {lang === 'az' ? stage.subtitleAz : stage.subtitleRu}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Score */}
            <div className="flex flex-col bg-[#303030] px-4 py-1 min-w-[120px] border border-white/10">
              <span className="text-[10px] text-[#c2c6d7] uppercase font-bold">Xal / Score</span>
              <div className="flex items-baseline gap-1 tabular-nums">
                <span className="font-mono-code text-xl font-bold text-white">
                  {score.toLocaleString()}
                </span>
                <span className="text-[11px] text-[#FFB800] font-bold">PTS</span>
              </div>
            </div>

            {/* Combo */}
            <div className="flex flex-col bg-[#FFB800] text-[#121212] px-4 py-1 min-w-[115px]">
              <span className="text-[10px] uppercase font-bold opacity-80">Kombinasiya</span>
              <div className="flex items-center gap-1 tabular-nums">
                <span className="material-symbols-outlined text-[18px]">local_fire_department</span>
                <span className="font-mono-code text-lg font-bold">x{combo} COMBO</span>
              </div>
            </div>

            {/* Lives */}
            <div className="flex flex-col bg-[#303030] px-3.5 py-1 border border-white/10">
              <span className="text-[10px] text-[#c2c6d7] uppercase font-bold">Canlar / Lives</span>
              <div className="flex items-center gap-1 mt-0.5 text-[#bb0402]">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`material-symbols-outlined text-[20px] ${
                      i < lives ? 'text-[#bb0402]' : 'text-[#727786]/40'
                    }`}
                    style={{ fontVariationSettings: i < lives ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    favorite
                  </span>
                ))}
              </div>
            </div>

            {/* Audio Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMusicOn((prev) => !prev)}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-[#303030] hover:bg-white/10 text-white text-[11px] font-bold uppercase border border-white/10 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-[#FFB800]">
                  {musicOn ? 'music_note' : 'music_off'}
                </span>
                <span>Musiqi: {musicOn ? 'ON' : 'OFF'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSfxOn((prev) => !prev)}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-[#303030] hover:bg-white/10 text-white text-[11px] font-bold uppercase border border-white/10 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-[#FFB800]">
                  {sfxOn ? 'volume_up' : 'volume_off'}
                </span>
                <span>Səs: {sfxOn ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pacing Gauge & Progress Strip */}
      <section className="w-full bg-[#eae7e7] py-2 px-4 sm:px-10 border-b border-[#E2E2E6]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[11px] font-bold uppercase text-[#424754]">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[#bb0402]">CANLI QAÇIŞ REJİMİ</span>
            <span aria-hidden="true">/</span>
            <span>Sürət: {stage.speedKmh} km/s (DİM Sürətli Qapı Seçimi)</span>
            <span aria-hidden="true">/</span>
            <span className="tabular-nums">
              Hədəf Bal: {stage.targetScore.toLocaleString()} PTS · Sual {questionIdx + 1}/
              {stage.questions.length}
            </span>
          </div>
          <div className="flex items-center gap-2 w-72">
            <span className="text-[#121212]">Mərhələ Tərəqqisi:</span>
            <div className="flex-1 bg-[#e5e2e1] h-2.5 overflow-hidden">
              <div
                className="bg-[#0056bf] h-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[#121212] font-mono-code tabular-nums">{progressPct}%</span>
          </div>
        </div>
      </section>

      {/* Main Playable Runner Area */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-10 py-6 flex flex-col gap-6">
        <div className="relative w-full min-h-[520px] bg-[#121212] overflow-hidden shadow-xl border-4 border-[#121212] flex flex-col justify-between select-none">
          {/* Parallax Image Backdrop + Resilient Gradient Fallback */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#2b1f1a] via-[#1b1c1c] to-[#121212]"
            aria-hidden="true"
          />
          {!backdropFailed && (
            <img
              src={stage.backdropImage}
              alt={stage.title}
              referrerPolicy="no-referrer"
              onError={() => setBackdropFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-45 pointer-events-none"
            />
          )}
          <div className="absolute inset-0 pointer-events-none speed-lines opacity-20" />

          {/* Top Prompt Overlay */}
          <div className="relative z-20 w-full p-4 flex flex-col gap-2.5 bg-gradient-to-b from-[#121212]/95 via-[#121212]/75 to-transparent">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="bg-[#FFB800] text-[#121212] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                  Leksik Qapı #{String(questionIdx + 1).padStart(2, '0')}
                </span>
                <span className="text-white text-[12px] font-bold tracking-wider uppercase flex items-center gap-1">
                  <span className="material-symbols-outlined text-[#bb0402] text-[18px]">
                    travel_explore
                  </span>
                  DİM BURAXILIŞ VƏ QƏBUL PROQRAMI
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-black/80 px-3 py-1 border border-[#FFB800]/60 text-white text-[12px] font-bold">
                <span className="material-symbols-outlined text-[18px] text-[#FFB800]">timer</span>
                <span className="text-[#c2c6d7]">QALAN VAXT:</span>
                <span className="text-[#FFB800] text-[15px] font-mono-code tabular-nums">
                  {timeLeft.toFixed(1)}s
                </span>
              </div>
            </div>

            {/* Prompt Card */}
            <div className="bg-white text-[#121212] px-6 py-3.5 shadow-xl max-w-4xl mx-auto w-full text-center border border-[#E2E2E6]">
              <div className="flex items-center justify-center gap-1.5 text-[#bb0402] text-[11px] font-bold uppercase tracking-widest">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                <span>
                  {lang === 'az' ? 'AZƏRBAYCAN DİLİNDƏ MƏNA:' : 'ЗНАЧЕНИЕ НА РУССКОМ:'}
                </span>
              </div>
              <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#121212] mt-0.5">
                "{lang === 'az' ? currentQuestion.meaningAz : currentQuestion.meaningRu}"{' '}
                <span className="text-[#0056bf] italic">— Düzgün Qapıya Qaç!</span>
              </h1>
              <div className="mt-1 text-[#424754] text-[12px] font-semibold">
                KONTEKST: “{currentQuestion.contextSentence}”
              </div>
            </div>

            {/* Timer Bar */}
            <div className="w-full max-w-4xl mx-auto h-1.5 bg-black/60 overflow-hidden">
              <div
                className="bg-[#FFB800] h-full transition-all duration-100 ease-linear"
                style={{ width: `${(timeLeft / 8.0) * 100}%` }}
              />
            </div>
          </div>

          {/* 3D Gates & Perspective Track */}
          <div className="relative z-20 flex-1 flex flex-col justify-end items-center px-4 pt-2">
            {/* 3 Approaching Energy Gates */}
            <div className="w-full max-w-4xl grid grid-cols-3 gap-3 sm:gap-4 mb-2">
              {lanes.map((lane, idx) => {
                const isSelectedLane = currentLane === idx;
                return (
                  <button
                    key={lane.letter}
                    type="button"
                    onClick={() => triggerLaneChoice(idx)}
                    className={`gate-glow cursor-pointer transition-transform duration-150 hover:scale-[1.03] text-center p-3 border-2 ${
                      isSelectedLane
                        ? 'bg-gradient-to-b from-[#006def] to-[#0056bf] text-white border-[#FFB800] shadow-[0_0_24px_rgba(0,109,239,0.75)]'
                        : 'bg-gradient-to-b from-[#121212]/90 to-[#303030]/95 text-white border-white/30 hover:border-[#FFB800]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase mb-1">
                      <span className={isSelectedLane ? 'text-[#FFB800]' : 'text-[#c2c6d7]'}>
                        Qapı {lane.letter}
                      </span>
                      <span className="bg-black/50 px-1.5 py-0.5 text-white">
                        [{idx + 1}]
                      </span>
                    </div>
                    <span className="font-serif-editorial text-lg sm:text-2xl font-bold block tracking-wide truncate">
                      {lane.word}
                    </span>
                    <span className="text-[11px] text-white/80 italic font-mono-code">
                      {lane.ipa} · ({lane.pos})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Perspective Road & Runner Sprite */}
            <div className="relative w-full max-w-4xl h-36 flex items-end justify-center">
              <svg
                className="absolute inset-0 w-full h-full text-white/25 pointer-events-none"
                preserveAspectRatio="none"
                viewBox="0 0 800 160"
              >
                <defs>
                  <linearGradient id="roadGrad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#121212" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#202226" stopOpacity="0.92" />
                  </linearGradient>
                </defs>
                <polygon fill="url(#roadGrad)" points="110,0 690,0 790,160 10,160" />
                <line
                  stroke="currentColor"
                  strokeDasharray="10,8"
                  strokeWidth="3"
                  x1="300"
                  x2="265"
                  y1="0"
                  y2="160"
                />
                <line
                  stroke="currentColor"
                  strokeDasharray="10,8"
                  strokeWidth="3"
                  x1="500"
                  x2="535"
                  y1="0"
                  y2="160"
                />
                <line opacity="0.65" stroke="#FFB800" strokeWidth="4" x1="110" x2="10" y1="0" y2="160" />
                <line opacity="0.65" stroke="#FFB800" strokeWidth="4" x1="690" x2="790" y1="0" y2="160" />
              </svg>

              {/* Clickable Floor Zones */}
              <div className="absolute inset-0 grid grid-cols-3 z-10">
                <button
                  type="button"
                  aria-label="Sol zolaq A"
                  onClick={() => triggerLaneChoice(0)}
                  className="cursor-pointer hover:bg-[#0056bf]/10 transition-colors"
                />
                <button
                  type="button"
                  aria-label="Mərkəz zolaq B"
                  onClick={() => triggerLaneChoice(1)}
                  className="cursor-pointer hover:bg-[#FFB800]/10 transition-colors"
                />
                <button
                  type="button"
                  aria-label="Sağ zolaq C"
                  onClick={() => triggerLaneChoice(2)}
                  className="cursor-pointer hover:bg-[#bb0402]/10 transition-colors"
                />
              </div>

              {/* Runner Character Sprite */}
              <div
                className="relative z-20 flex flex-col items-center pb-2 transition-transform duration-200 ease-out pointer-events-none"
                style={{ transform: `translateX(${LANE_OFFSETS[currentLane]}px)` }}
              >
                <div className="relative flex flex-col items-center">
                  <div className="absolute -bottom-1 -left-3 w-3.5 h-3.5 rounded-full bg-[#FFB800]/70 dust-particle" />
                  <div className="absolute -bottom-1 -right-3 w-3 h-3 rounded-full bg-white/60 dust-particle" />
                  <div className="runner-bobbing relative w-14 h-14 bg-[#FFB800] rounded-full ring-4 ring-[#121212] shadow-lg flex items-center justify-center text-[#121212]">
                    <span className="material-symbols-outlined text-[32px]">directions_run</span>
                    <span className="absolute -top-3 bg-[#121212] text-[#FFB800] text-[10px] font-mono-code px-1.5 border border-[#FFB800] font-bold whitespace-nowrap">
                      {LANE_TAGS[currentLane]}
                    </span>
                  </div>
                  <div className="w-12 h-2.5 bg-black/80 rounded-full blur-[2px] mt-1" />
                </div>
              </div>
            </div>
          </div>

          {/* Instant Dynamic Feedback Strip */}
          <div
            className={`relative z-20 w-full py-2 px-4 sm:px-8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-white transition-colors ${
              feedback.correct ? 'bg-[#0056bf]' : 'bg-[#bb0402]'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#FFB800]">
                {feedback.correct ? 'bolt' : 'warning'}
              </span>
              <span>{feedback.leftText}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#FFB800]">
              <span className="material-symbols-outlined text-[16px]">
                {feedback.correct ? 'verified' : 'heart_broken'}
              </span>
              <span>{feedback.rightText}</span>
            </div>
          </div>

          {/* Celebration Overlay */}
          {showCelebration && (
            <div className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center bg-[#0056bf]/20">
              <div className="bg-[#121212] text-white border-2 border-[#FFB800] px-8 py-4 shadow-2xl flex flex-col items-center text-center">
                <span className="material-symbols-outlined text-[#FFB800] text-[40px]">
                  military_tech
                </span>
                <span className="font-serif-editorial text-2xl text-[#FFB800] font-bold mt-1">
                  DOĞRU QAPI! PERFECT LEAP!
                </span>
                <p className="text-[11px] uppercase tracking-wider text-white/90 mt-1">
                  +200 PTS · KOMBİNASİYA ARTIRILDI!
                </p>
              </div>
            </div>
          )}

          {/* Pause / Game Over / Stage Complete Overlay */}
          {phase !== 'PLAYING' && (
            <div className="absolute inset-0 z-40 bg-[#121212]/90 flex items-center justify-center p-6">
              <div className="bg-white text-[#121212] border-2 border-[#FFB800] max-w-md w-full p-6 text-center shadow-2xl flex flex-col gap-4">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#bb0402]">
                  {phase === 'PAUSED'
                    ? 'Oyun Fasilədədir'
                    : phase === 'STAGE_COMPLETE'
                    ? 'Mərhələ Uğurla Tamamlandı!'
                    : 'Canlar Bitdi'}
                </span>
                <h2 className="font-serif-editorial text-3xl font-bold">
                  {phase === 'PAUSED'
                    ? 'Fasilə Rejimi'
                    : phase === 'STAGE_COMPLETE'
                    ? `${stage.title} Keçildi`
                    : 'Sınaq Dayandırıldı'}
                </h2>
                <p className="text-[14px] text-[#424754] tabular-nums">
                  Toplam Xal: <strong className="text-[#121212]">{score.toLocaleString()} PTS</strong>{' '}
                  · Ən yüksək kombinasiya: <strong>x{combo}</strong>
                </p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
                  {phase === 'PAUSED' && (
                    <button
                      type="button"
                      onClick={() => setPhase('PLAYING')}
                      className="bg-[#0056bf] text-white px-5 py-2.5 text-[13px] font-bold uppercase cursor-pointer"
                    >
                      Davam Et
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="bg-[#121212] text-white px-5 py-2.5 text-[13px] font-bold uppercase cursor-pointer"
                  >
                    Yenidən Başla
                  </button>
                  {phase === 'STAGE_COMPLETE' && stage.id === 4 && (
                    <button
                      type="button"
                      onClick={() => handleSwitchStage(8)}
                      className="bg-[#FFB800] text-[#121212] px-5 py-2.5 text-[13px] font-bold uppercase cursor-pointer"
                    >
                      Səviyyə 8-ə Keç
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Running Lane Action Cards A, B, C */}
        <section className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-editorial text-xl text-[#121212] font-bold">
              Qaçış Zolağını Seçin (Select Your Runner Gate Lane):
            </h2>
            <span className="text-[11px] text-[#424754] uppercase font-semibold">
              Klaviatura ilə idarə: <strong className="text-[#121212]">[ 1 ] [ 2 ] [ 3 ]</strong>{' '}
              və ya <strong className="text-[#121212]">[ A ] [ B ] [ C ]</strong> / Ox düymələri
              [←] [↓] [→]
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-1">
            {lanes.map((lane, idx) => {
              const isSelected = currentLane === idx;
              return (
                <button
                  key={lane.letter}
                  type="button"
                  onClick={() => triggerLaneChoice(idx)}
                  className={`group bg-white p-5 text-left border-2 transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#0056bf] shadow-md'
                      : 'border-[#E2E2E6] hover:border-[#121212] hover:bg-[#F9F9FB]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <span
                        className={`w-10 h-10 flex items-center justify-center text-[15px] font-bold ${
                          isSelected
                            ? 'bg-[#0056bf] text-white'
                            : 'bg-[#121212] text-white'
                        }`}
                      >
                        {lane.letter}
                      </span>
                      <span className="text-[11px] font-bold uppercase text-[#424754]">
                        Zolaq 0{idx + 1} · {idx === 0 ? 'Sol' : idx === 1 ? 'Mərkəz' : 'Sağ'}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h3
                          className={`font-serif-editorial text-2xl font-bold ${
                            isSelected ? 'text-[#0056bf]' : 'text-[#121212]'
                          }`}
                        >
                          {lane.word}
                        </h3>
                        <span className="text-[#727786] text-[13px] font-mono-code italic">
                          {lane.ipa}
                        </span>
                      </div>
                      <p className="text-[14px] text-[#424754] mt-1.5 leading-normal">
                        {lane.descAz}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E2E2E6] flex items-center justify-between text-[11px] font-bold uppercase">
                    <span
                      className={`flex items-center gap-1 ${
                        isSelected
                          ? 'text-[#0056bf] group-hover:underline'
                          : 'text-[#424754] group-hover:text-[#121212]'
                      }`}
                    >
                      <span>{isSelected ? 'BU QAPIYA QAÇ' : 'ZOLAĞI DƏYİŞ'}</span>
                      <span className="material-symbols-outlined text-[16px]">
                        {isSelected ? 'arrow_forward' : 'shuffle'}
                      </span>
                    </span>
                    <span className="text-[#727786]">{lane.unitTag}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Educational DİM Exam Observation & RP Audio */}
        <section className="bg-[#F9F9FB] border border-[#E2E2E6] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="p-2.5 bg-[#0056bf] text-white shrink-0">
              <span className="material-symbols-outlined text-[26px]">school</span>
            </div>
            <div>
              <span className="text-[11px] text-[#bb0402] uppercase tracking-widest font-bold">
                DİM İmtahan Müşahidəsi &amp; Tipik Tələlər
              </span>
              <h4 className="font-serif-editorial text-xl text-[#121212] font-bold mt-0.5">
                Niyə “{currentQuestion.word}”?
              </h4>
              <p className="text-[15px] text-[#424754] mt-1 leading-relaxed">
                {currentQuestion.dimNoteAz}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => speakEnglishWord(currentQuestion.word, 'uk')}
            className="shrink-0 flex items-center gap-2 bg-white hover:bg-[#F4F4F6] border border-[#E2E2E6] px-4 py-2.5 text-[#121212] text-[13px] font-bold shadow-2xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[#0056bf] text-[20px]">volume_up</span>
            <span>Britaniya Tələffüzü (RP)</span>
            <span className="font-mono-code text-[11px] text-[#0056bf] bg-[#d9e2ff] px-1.5 py-0.5">
              {currentQuestion.ipa}
            </span>
          </button>
        </section>

        {/* Bottom 10 Target Words & Controls */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-4">
          {/* Target Words Bank */}
          <div className="lg:col-span-8 bg-white p-6 border border-[#E2E2E6] shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E2E6] flex-wrap gap-2">
              <div>
                <h3 className="font-serif-editorial text-xl font-bold text-[#121212]">
                  Bu Mərhələdə Hədəf Alınan DİM Sözləri
                </h3>
                <span className="text-[11px] font-bold text-[#727786] uppercase">
                  {stage.stageCode} Leksik Bankı · {stage.title}
                </span>
              </div>
              <span className="text-[11px] font-bold bg-[#bb0402] text-white px-2.5 py-1 uppercase tabular-nums">
                {stage.questions.length}/{stage.questions.length} AKTİV
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {stage.questions.map((q, idx) => {
                const isActiveWord = idx === questionIdx % stage.questions.length;
                return (
                  <div
                    key={q.id}
                    className={`flex items-center justify-between p-3 border ${
                      isActiveWord
                        ? 'bg-[#d9e2ff]/40 border-[#0056bf]'
                        : 'bg-[#F4F4F6] border-[#E2E2E6]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 bg-[#121212] text-white text-[11px] font-mono-code flex items-center justify-center font-bold tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="text-[15px] font-bold text-[#121212]">{q.word}</p>
                        <p className="text-[13px] text-[#424754]">{q.meaningAz}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglishWord(q.word, 'uk')}
                      title="Dinlə"
                      className="text-[#424754] hover:text-[#0056bf] transition-colors p-1.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">volume_up</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Game Controls Drawer */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-white p-6 border border-[#E2E2E6] shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#E2E2E6]">
                <h4 className="font-serif-editorial text-lg font-bold text-[#121212]">
                  Oyun İdarəetmə Paneli
                </h4>
                <span className="material-symbols-outlined text-[#727786]">tune</span>
              </div>
              <p className="text-[14px] text-[#424754]">
                Oyunu fasiləyə verə bilər, cari mərhələni yenidən başladaraq kombinasiyanı qoruya
                və ya hədəf balı topladıqda növbəti mərhələyə keçə bilərsiniz.
              </p>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p))
                  }
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white hover:bg-[#F4F4F6] border border-[#E2E2E6] text-[#121212] text-[13px] font-bold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {phase === 'PAUSED' ? 'play_arrow' : 'pause'}
                  </span>
                  <span>
                    {phase === 'PAUSED'
                      ? 'Davam et / Resume (Space)'
                      : 'Fasilə / Pause Game (Space)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white hover:bg-[#F4F4F6] border border-[#E2E2E6] text-[#121212] text-[13px] font-bold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">restart_alt</span>
                  <span>Yenidən Başla / Restart Level</span>
                </button>

                <button
                  type="button"
                  disabled={!nextStageReady}
                  onClick={() => handleSwitchStage(stage.id === 4 ? 8 : 4)}
                  className={`w-full flex items-center justify-between py-2.5 px-4 text-[13px] font-bold ${
                    nextStageReady
                      ? 'bg-[#bb0402] hover:bg-[#930000] text-white cursor-pointer'
                      : 'bg-[#e5e2e1] text-[#727786] cursor-not-allowed'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px]">
                      {nextStageReady ? 'lock_open' : 'lock'}
                    </span>
                    <span>
                      {stage.id === 4 ? 'Növbəti Mərhələ (Səv. 8)' : 'Mərhələ 4-ə Qayıt'}
                    </span>
                  </span>
                  <span className="text-[11px] font-mono-code tabular-nums">
                    {nextStageReady ? 'HAZIRDIR' : `${ptsNeeded} PTS`}
                  </span>
                </button>
              </div>
            </div>

            <div className="bg-[#121212] text-white p-5 flex items-start gap-3">
              <span className="material-symbols-outlined text-[#FFB800] text-[28px] shrink-0">
                verified_user
              </span>
              <div>
                <h5 className="text-[15px] font-bold">100% Rəsmi DİM Standartı</h5>
                <p className="text-[13px] text-[#c2c6d7] mt-1 leading-snug">
                  Bütün tapşırıqlar və lüğət tərkibi Azərbaycan Respublikası Elm və Təhsil Nazirliyi
                  və DİM 11-ci sinif buraxılış imtahanı çərçivə proqramına əsaslanır.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
