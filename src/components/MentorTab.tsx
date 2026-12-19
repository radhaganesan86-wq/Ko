import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  MENTOR_SCENARIOS,
  MentorScenario,
  analyzeCustomDilemma,
} from '../data/mentorData';

interface MentorTabProps {
  onNavigateTab: (tab: 'budgeter' | 'calculator' | 'quiz') => void;
}

const TONE_META = {
  safe: {
    badgeText: 'text-emerald-300',
    ring: 'ring-emerald-500/35',
    bg: 'bg-emerald-500/10',
    marker: '#10B981',
    icon: ShieldCheck,
    meterLabel: 'Low Risk · Safe',
  },
  caution: {
    badgeText: 'text-[#F5C451]',
    ring: 'ring-[#EAB308]/35',
    bg: 'bg-[#EAB308]/10',
    marker: '#EAB308',
    icon: AlertTriangle,
    meterLabel: 'Moderate · Caution',
  },
  risky: {
    badgeText: 'text-red-300',
    ring: 'ring-red-500/35',
    bg: 'bg-red-500/10',
    marker: '#EF4444',
    icon: ShieldAlert,
    meterLabel: 'High Risk · Danger',
  },
} as const;

export default function MentorTab({ onNavigateTab }: MentorTabProps) {
  const [selectedId, setSelectedId] = useState<string>(MENTOR_SCENARIOS[0].id);
  const [customScenario, setCustomScenario] = useState<MentorScenario | null>(null);
  const [customInput, setCustomInput] = useState<string>('');
  const [inputError, setInputError] = useState<string | null>(null);

  const activeScenario =
    selectedId === 'custom' && customScenario
      ? customScenario
      : MENTOR_SCENARIOS.find((s) => s.id === selectedId) ?? MENTOR_SCENARIOS[0];

  const tone = TONE_META[activeScenario.verdictTone];
  const VerdictIcon = tone.icon;

  const handleSelectPreset = (id: string) => {
    setSelectedId(id);
    setInputError(null);
  };

  const handleAnalyzeCustom = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (trimmed.length < 6) {
      setInputError('Enter a short dilemma (for example, "Should I buy a ₹2,000 watch on sale?").');
      return;
    }
    setInputError(null);
    const result = analyzeCustomDilemma(trimmed);
    setCustomScenario(result);
    setSelectedId('custom');
  };

  return (
    <div className="tab-panel-enter space-y-8">
      {/* Intro row */}
      <div className="space-y-1.5">
        <p className="text-xs font-medium tracking-wide text-emerald-400">
          AI Money Mentor · Decision Breakdown
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#F2F6F4] sm:text-3xl">
          Test a real-life money dilemma before you spend
        </h1>
        <p className="max-w-2xl text-sm text-[#94A39D] sm:text-[15px]">
          Pick a common student situation below—or type your own—for an instant step-by-step breakdown, Safe vs. Risky rating, and rupee-smart alternative.
        </p>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Dilemma Picker + Custom Dilemma Input */}
        <section
          aria-label="Choose a student dilemma"
          className="flex flex-col gap-5 lg:col-span-5"
        >
          <div className="rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-6">
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3.5">
              <Compass className="h-4 w-4 text-[#F5C451]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[#F2F6F4]">Student Dilemmas</h2>
            </div>

            <div className="mt-4 space-y-2.5">
              {MENTOR_SCENARIOS.map((scenario) => {
                const isSelected = selectedId === scenario.id;
                const sTone = TONE_META[scenario.verdictTone];
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => handleSelectPreset(scenario.id)}
                    className={`w-full rounded-xl p-3.5 text-left transition-all cursor-pointer ring-1 ${
                      isSelected
                        ? 'bg-[#18231F] ring-emerald-500/50'
                        : 'bg-[#161D1B] ring-white/[0.06] hover:bg-[#1B2421] hover:ring-white/[0.14]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-[#94A39D]">{scenario.category}</span>
                      <span className={`font-semibold ${sTone.badgeText}`}>
                        {scenario.verdictTone === 'safe'
                          ? 'Safe'
                          : scenario.verdictTone === 'caution'
                            ? 'Caution'
                            : 'Risky'}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-sm leading-snug ${
                        isSelected ? 'font-semibold text-[#F2F6F4]' : 'font-medium text-[#D6DFDB]'
                      }`}
                    >
                      {scenario.shortTitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Dilemma Box */}
          <form
            onSubmit={handleAnalyzeCustom}
            className="rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-6"
          >
            <label
              htmlFor="custom-dilemma"
              className="block text-sm font-semibold text-[#F2F6F4]"
            >
              Ask your own student dilemma
            </label>
            <p className="mt-0.5 text-xs text-[#8C9B95]">
              Instant smart check for EMI, UPI QR codes, splitting bills, flash sales, or saving.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                id="custom-dilemma"
                type="text"
                value={customInput}
                onChange={(e) => {
                  setCustomInput(e.target.value);
                  if (inputError) setInputError(null);
                }}
                placeholder="e.g., Buy ₹1,500 earbuds on sale or save?"
                className="min-w-0 flex-1 rounded-lg bg-[#18201D] px-3.5 py-2.5 text-sm text-[#F2F6F4] placeholder-[#6E7E78] ring-1 ring-white/[0.1] focus:outline-none focus:ring-emerald-500/60"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-[#06130E] transition-colors hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Analyze
              </button>
            </div>
            {inputError && (
              <p className="mt-2 text-xs text-amber-300">{inputError}</p>
            )}
          </form>
        </section>

        {/* Right: Step-by-Step Mentor Breakdown + Safe/Risky Meter */}
        <section
          aria-label="AI Mentor financial breakdown"
          className="flex flex-col justify-between gap-6 rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-7 lg:col-span-7"
        >
          <div className="space-y-6">
            {/* Prompt + Verdict Header */}
            <div className="space-y-3 border-b border-white/[0.08] pb-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#94A39D]">
                  {activeScenario.category} · Instant Breakdown
                </span>
                <span className={`inline-flex items-center gap-1.5 font-semibold ${tone.badgeText}`}>
                  <VerdictIcon className="h-4 w-4" aria-hidden="true" />
                  {activeScenario.verdictLabel}
                </span>
              </div>

              <h2 className="text-xl font-bold leading-snug text-[#F2F6F4] sm:text-2xl">
                “{activeScenario.prompt}”
              </h2>

              <p className="text-sm leading-relaxed text-[#B2C0BA]">
                {activeScenario.summary}
              </p>
            </div>

            {/* Safe / Risky Meter */}
            <div className="rounded-xl bg-[#18201D] p-4 ring-1 ring-white/[0.06] sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F2F6F4]">
                  Safe / Risky Meter
                </span>
                <span className={`font-mono text-xs font-semibold tabular-nums ${tone.badgeText}`}>
                  {tone.meterLabel} · {activeScenario.riskScore}/100 Risk
                </span>
              </div>

              {/* Gradient Gauge Track */}
              <div className="relative mt-4 pb-1 pt-2">
                <div className="h-3 w-full rounded-full bg-gradient-to-r from-emerald-500 via-[#EAB308] to-red-500 opacity-90" />
                <div
                  className="absolute top-0.5 -translate-x-1/2 transition-all duration-300"
                  style={{ left: `${Math.min(97, Math.max(3, activeScenario.riskScore))}%` }}
                  aria-hidden="true"
                >
                  <div
                    className="h-6 w-3 rounded-sm border-2 border-[#0B0F0E] shadow-md"
                    style={{ backgroundColor: tone.marker }}
                  />
                </div>
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#8C9B95]">
                <span>0 · Safe</span>
                <span>50 · Caution</span>
                <span>100 · Risky / Scam</span>
              </div>
            </div>

            {/* Money Impact Comparison */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#18201D] p-4 ring-1 ring-white/[0.06]">
                <span className="block text-xs text-[#8C9B95]">
                  {activeScenario.moneyImpact.leftLabel}
                </span>
                <span className="mt-1 block font-mono text-base font-bold text-[#F2F6F4] tabular-nums sm:text-lg">
                  {activeScenario.moneyImpact.leftValue}
                </span>
              </div>
              <div className="rounded-xl bg-[#131F1A] p-4 ring-1 ring-emerald-500/25">
                <span className="block text-xs text-emerald-300/90">
                  {activeScenario.moneyImpact.rightLabel}
                </span>
                <span className="mt-1 block font-mono text-base font-bold text-emerald-300 tabular-nums sm:text-lg">
                  {activeScenario.moneyImpact.rightValue}
                </span>
              </div>
            </div>

            {/* 4-Step Breakdown */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#F2F6F4]">Step-by-Step Breakdown</h3>
              <ol className="divide-y divide-white/[0.06] rounded-xl bg-[#161D1B] ring-1 ring-white/[0.06]">
                {activeScenario.steps.map((step, idx) => (
                  <li key={step.title} className="flex gap-3.5 p-4">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.07] font-mono text-xs font-semibold text-[#F5C451] tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-[#F2F6F4]">{step.title}</p>
                        {step.metric && (
                          <span className="font-mono text-xs text-emerald-300 tabular-nums">
                            {step.metric}
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-[#9FB0A9] sm:text-[13px]">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Smart Alternative */}
            <div className={`rounded-xl p-4 ring-1 ${tone.bg} ${tone.ring}`}>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${tone.badgeText}`} aria-hidden="true" />
                <div className="space-y-1">
                  <p className={`text-xs font-semibold ${tone.badgeText}`}>
                    Smarter Next Move
                  </p>
                  <p className="text-sm leading-relaxed text-[#E9EFEC]">
                    {activeScenario.smartAlternative}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer quick links + clear educational disclaimer */}
          <div className="space-y-4 border-t border-white/[0.08] pt-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigateTab('budgeter')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#18201D] px-3.5 py-2 text-xs font-medium text-[#D6DFDB] ring-1 ring-white/[0.08] transition-colors hover:bg-white/[0.08] hover:text-[#F2F6F4] cursor-pointer whitespace-nowrap"
              >
                Check in Budgeter
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('calculator')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#18201D] px-3.5 py-2 text-xs font-medium text-[#D6DFDB] ring-1 ring-white/[0.08] transition-colors hover:bg-white/[0.08] hover:text-[#F2F6F4] cursor-pointer whitespace-nowrap"
              >
                Simulate in Calculator
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('quiz')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#18201D] px-3.5 py-2 text-xs font-medium text-[#D6DFDB] ring-1 ring-white/[0.08] transition-colors hover:bg-white/[0.08] hover:text-[#F2F6F4] cursor-pointer whitespace-nowrap"
              >
                Test Scam Quiz
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-[#0E1311] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#8C9B95] ring-1 ring-white/[0.05]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C9B95]" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[#B7C4BF]">Educational purposes only:</strong>{' '}
                MoneyWise AI provides general financial literacy guidance for students, not personalized investment, legal, or tax advice. Always discuss real money decisions with a parent or trusted adult.
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
