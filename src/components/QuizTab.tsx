import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { QUIZ_BADGES, QUIZ_QUESTIONS, getBadgeForScore } from '../data/quizData';

interface QuizTabProps {
  bestScore: number | null;
  onComplete: (score: number) => void;
  onNavigateTab: (tab: 'budgeter' | 'calculator') => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizTab({
  bestScore,
  onComplete,
  onNavigateTab,
}: QuizTabProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<number | null>>(
    () => Array(QUIZ_QUESTIONS.length).fill(null),
  );
  const [isFinished, setIsFinished] = useState(false);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const currentQ = QUIZ_QUESTIONS[currentIndex];
  const selectedOption = answers[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect = hasAnswered && selectedOption === currentQ.correctIndex;

  const score = answers.reduce<number>(
    (acc, ans, idx) => acc + (ans === QUIZ_QUESTIONS[idx].correctIndex ? 1 : 0),
    0,
  );

  const handleSelect = (optionIdx: number) => {
    if (hasAnswered || isFinished) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIdx;
      return next;
    });
  };

  const handleNext = () => {
    if (!hasAnswered) return;
    if (currentIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setIsFinished(true);
      onComplete(score);
    }
  };

  const handleRetake = () => {
    setAnswers(Array(QUIZ_QUESTIONS.length).fill(null));
    setCurrentIndex(0);
    setIsFinished(false);
  };

  // Keyboard shortcuts: 1-4 to pick an answer, Enter to advance
  useEffect(() => {
    if (isFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!hasAnswered && ['1', '2', '3', '4'].includes(e.key)) {
        handleSelect(Number(e.key) - 1);
      } else if (hasAnswered && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (isFinished) {
    const badge = getBadgeForScore(score);
    const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100);
    const isGold = badge.id === 'master';
    const isEmerald = badge.id === 'shield';

    return (
      <div className="tab-panel-enter space-y-8">
        {/* Badge Result Hero */}
        <section className="rounded-2xl bg-[#121816] p-6 ring-1 ring-white/[0.08] sm:p-8">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            {/* Generated metallic medallion badge */}
            <div className="flex justify-center md:col-span-4">
              <div
                className={`relative h-48 w-48 overflow-hidden rounded-2xl bg-[#0B0F0E] ring-1 sm:h-56 sm:w-56 ${
                  isGold
                    ? 'ring-[#EAB308]/50'
                    : isEmerald
                      ? 'ring-emerald-500/45'
                      : 'ring-white/[0.15]'
                }`}
              >
                {!imgFailed[badge.id] ? (
                  <img
                    src={badge.imageSrc}
                    alt={`${badge.title} achievement badge medallion`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed((prev) => ({ ...prev, [badge.id]: true }))}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#0E1513] p-6 text-center">
                    <Award
                      className="h-16 w-16"
                      style={{ color: badge.accentColor }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-[#F2F6F4]">{badge.title}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Score details */}
            <div className="space-y-4 text-center md:col-span-8 md:text-left">
              <p
                className={`text-xs font-semibold tracking-wide ${
                  isGold ? 'text-[#F5C451]' : isEmerald ? 'text-emerald-400' : 'text-[#94A39D]'
                }`}
              >
                Badge Unlocked · {badge.tierLabel}
              </p>

              <h1 className="text-3xl font-bold tracking-tight text-[#F2F6F4] sm:text-4xl">
                {badge.title}
              </h1>

              <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#A7B6B0] md:mx-0 sm:text-[15px]">
                {badge.description}
              </p>

              {/* Score strip */}
              <div className="flex flex-wrap items-center justify-center gap-8 border-y border-white/[0.08] py-4 md:justify-start">
                <div>
                  <span className="block text-xs text-[#8C9B95]">Final Score</span>
                  <span
                    className={`font-mono text-2xl font-bold tabular-nums ${
                      isGold ? 'text-[#F5C451]' : 'text-emerald-300'
                    }`}
                  >
                    {score} / {QUIZ_QUESTIONS.length}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#8C9B95]">Accuracy</span>
                  <span className="font-mono text-2xl font-bold text-[#F2F6F4] tabular-nums">
                    {pct}%
                  </span>
                </div>
                {bestScore !== null && (
                  <div>
                    <span className="block text-xs text-[#8C9B95]">Personal Best</span>
                    <span className="font-mono text-2xl font-bold text-[#D6DFDB] tabular-nums">
                      {Math.max(bestScore, score)} / {QUIZ_QUESTIONS.length}
                    </span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1 md:justify-start">
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06130E] transition-colors hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Retake Quiz
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('budgeter')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#18201D] px-4 py-2.5 text-sm font-medium text-[#F2F6F4] ring-1 ring-white/[0.1] transition-colors hover:bg-white/[0.08] cursor-pointer whitespace-nowrap"
                >
                  Open Budgeter
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('calculator')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#18201D] px-4 py-2.5 text-sm font-medium text-[#F2F6F4] ring-1 ring-white/[0.1] transition-colors hover:bg-white/[0.08] cursor-pointer whitespace-nowrap"
                >
                  Open Calculator
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Answer Review */}
        <section aria-label="Quiz answer review" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#F2F6F4]">Answer Review &amp; Key Rules</h2>
            <span className="text-xs text-[#94A39D]">5 questions covered</span>
          </div>

          <div className="divide-y divide-white/[0.07] rounded-2xl bg-[#121816] ring-1 ring-white/[0.08]">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const userAns = answers[idx];
              const right = userAns === q.correctIndex;
              return (
                <article key={q.id} className="space-y-2 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#F5C451]">
                      Q{idx + 1} · {q.topic}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        right ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {right ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Missed
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#F2F6F4] leading-snug">{q.question}</p>
                  <p className="text-xs text-emerald-300">
                    Correct answer: <span className="text-[#D6DFDB]">{q.options[q.correctIndex]}</span>
                  </p>
                  <p className="text-xs leading-relaxed text-[#94A39D]">{q.takeaway}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* All 3 Badge Tiers Preview */}
        <section aria-label="Badge tiers" className="space-y-4">
          <h2 className="text-base font-semibold text-[#F2F6F4]">MoneyWise Badge Tiers</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {(['learner', 'shield', 'master'] as const).map((tierKey) => {
              const tier = QUIZ_BADGES[tierKey];
              const unlocked = tier.id === badge.id;
              return (
                <div
                  key={tier.id}
                  className={`flex items-center gap-4 rounded-xl p-4 ring-1 transition-colors ${
                    unlocked
                      ? 'bg-[#16201C] ring-emerald-500/40'
                      : 'bg-[#121816] ring-white/[0.07] opacity-75'
                  }`}
                >
                  <img
                    src={tier.imageSrc}
                    alt={`${tier.title} badge preview`}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-white/[0.08]"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#F2F6F4]">{tier.title}</p>
                    <p className="truncate text-xs text-[#94A39D]">
                      {tier.tierLabel}
                      {unlocked ? ' · Earned' : ''}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // Active Quiz View
  const progressPct = ((currentIndex + (hasAnswered ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100;

  return (
    <div className="tab-panel-enter space-y-6">
      {/* Intro row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-emerald-400">
            Scam &amp; Finance Quiz · 5 Real-World Scenarios
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#F2F6F4] sm:text-3xl">
            Can you spot every UPI scam &amp; money trap?
          </h1>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#94A39D] tabular-nums">
          <span>
            Score: <strong className="font-mono text-[#F5C451]">{score}</strong> / {QUIZ_QUESTIONS.length}
          </span>
          {bestScore !== null && (
            <span>
              Best: <strong className="font-mono text-[#F2F6F4]">{bestScore}</strong> / {QUIZ_QUESTIONS.length}
            </span>
          )}
        </div>
      </div>

      {/* Slim Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#94A39D]">
          <span>
            Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
          </span>
          <span className="font-medium text-[#F5C451]">{currentQ.topic}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-[#EAB308] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <section
        aria-label={`Question ${currentIndex + 1}`}
        className="mx-auto max-w-3xl rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-8"
      >
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
          <h2 className="text-lg font-semibold leading-snug text-[#F2F6F4] sm:text-xl">
            {currentQ.question}
          </h2>
        </div>

        {/* Options */}
        <div className="mt-6 space-y-3">
          {currentQ.options.map((opt, optIdx) => {
            const isSelected = selectedOption === optIdx;
            const isRightOption = optIdx === currentQ.correctIndex;

            let optionStyle =
              'bg-[#18201D] text-[#E6ECE9] ring-white/[0.08] hover:bg-[#1E2824] hover:ring-emerald-500/35';

            if (hasAnswered) {
              if (isRightOption) {
                optionStyle = 'bg-emerald-500/15 text-emerald-100 ring-emerald-500/55';
              } else if (isSelected && !isRightOption) {
                optionStyle = 'bg-red-500/12 text-red-100 ring-red-500/45';
              } else {
                optionStyle = 'bg-[#151C19] text-[#7D8C86] ring-white/[0.05]';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelect(optIdx)}
                className={`flex min-h-[56px] w-full items-center gap-3.5 rounded-xl px-4 py-3 text-left text-sm ring-1 transition-all sm:text-[15px] ${
                  hasAnswered ? 'cursor-default' : 'cursor-pointer'
                } ${optionStyle}`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                    hasAnswered && isRightOption
                      ? 'bg-emerald-500 text-[#06130E]'
                      : hasAnswered && isSelected && !isRightOption
                        ? 'bg-red-500 text-white'
                        : 'bg-white/[0.06] text-[#B7C4BF]'
                  }`}
                >
                  {OPTION_LETTERS[optIdx]}
                </span>
                <span className="flex-1 leading-snug">{opt}</span>
                {hasAnswered && isRightOption && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                )}
                {hasAnswered && isSelected && !isRightOption && (
                  <XCircle className="h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {hasAnswered && (
          <div
            className={`mt-6 rounded-xl p-4 ring-1 ${
              isCorrect
                ? 'bg-emerald-500/10 text-emerald-100 ring-emerald-500/30'
                : 'bg-amber-500/10 text-amber-100 ring-amber-500/30'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              )}
              <div className="space-y-1 text-sm">
                <p className="font-semibold">
                  {isCorrect ? 'Correct! Smart move.' : 'Not quite — here is the safer rule.'}
                </p>
                <p className="text-[13px] leading-relaxed opacity-90">{currentQ.explanation}</p>
                <p className="pt-1 text-xs font-medium text-[#F5C451]">{currentQ.takeaway}</p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-[#06130E] transition-colors hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
              >
                {currentIndex < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'See My Score & Badge'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {!hasAnswered && (
          <p className="mt-5 text-center text-xs text-[#7F8E88]">
            Pick an option above (or press keys 1–4) to check your answer instantly.
          </p>
        )}
      </section>
    </div>
  );
}
