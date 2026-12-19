import { useMemo, useState } from 'react';
import { RotateCcw, Target, TrendingUp } from 'lucide-react';
import {
  computeFutureValue,
  computeYearlySeries,
  formatCompactINR,
  formatINR,
  formatMonthsDuration,
  monthsToReachGoal,
} from '../lib/finance';

interface CalculatorTabProps {
  monthlySaving: number;
  onMonthlySavingChange: (amount: number) => void;
}

const AMOUNT_PRESETS = [500, 1000, 2000, 5000];

const RATE_PRESETS = [
  { label: 'Savings A/c', rate: 3.5 },
  { label: 'Bank RD / FD', rate: 7 },
  { label: 'Index SIP', rate: 12 },
  { label: 'High Growth', rate: 15 },
];

const DREAM_GOALS = [
  { label: 'Earbuds', amount: 3000 },
  { label: 'Phone', amount: 25000 },
  { label: 'Goa / Trip', amount: 40000 },
  { label: 'Laptop', amount: 65000 },
  { label: 'First Bike', amount: 120000 },
];

const TABLE_YEARS = [1, 3, 5, 10, 15, 20];

// SVG geometry
const CHART_W = 720;
const CHART_H = 300;
const PAD_L = 62;
const PAD_R = 22;
const PAD_T = 22;
const PAD_B = 38;
const PLOT_W = CHART_W - PAD_L - PAD_R;
const PLOT_H = CHART_H - PAD_T - PAD_B;

export default function CalculatorTab({
  monthlySaving,
  onMonthlySavingChange,
}: CalculatorTabProps) {
  const [annualRate, setAnnualRate] = useState<number>(12);
  const [stepUp, setStepUp] = useState<number>(0);
  const [goalAmount, setGoalAmount] = useState<number>(65000);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const series = useMemo(
    () => computeYearlySeries(monthlySaving, annualRate, 20, stepUp),
    [monthlySaving, annualRate, stepUp],
  );

  const horizons = useMemo(() => {
    return [5, 10, 20].map((years) => {
      const stats = computeFutureValue(monthlySaving, annualRate, years, stepUp);
      const multiplier = stats.totalInvested > 0 ? stats.totalValue / stats.totalInvested : 0;
      const investedPct = stats.totalValue > 0 ? Math.round((stats.totalInvested / stats.totalValue) * 100) : 100;
      return { years, ...stats, multiplier, investedPct };
    });
  }, [monthlySaving, annualRate, stepUp]);

  const maxY = useMemo(() => {
    const rawMax = Math.max(...series.map((p) => p.totalValue), 10000);
    return Math.ceil(rawMax / 10000) * 10000 * 1.06;
  }, [series]);

  const xForYear = (year: number) => PAD_L + (year / 20) * PLOT_W;
  const yForValue = (val: number) => PAD_T + PLOT_H - (val / Math.max(maxY, 1)) * PLOT_H;

  const valueLinePath = useMemo(
    () =>
      series
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xForYear(p.year).toFixed(1)} ${yForValue(p.totalValue).toFixed(1)}`)
        .join(' '),
    [series, maxY],
  );

  const valueAreaPath = useMemo(() => {
    if (series.length === 0) return '';
    return `${valueLinePath} L ${xForYear(20).toFixed(1)} ${(PAD_T + PLOT_H).toFixed(1)} L ${xForYear(0).toFixed(1)} ${(PAD_T + PLOT_H).toFixed(1)} Z`;
  }, [valueLinePath, series.length]);

  const investedLinePath = useMemo(
    () =>
      series
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xForYear(p.year).toFixed(1)} ${yForValue(p.invested).toFixed(1)}`)
        .join(' '),
    [series, maxY],
  );

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => maxY * frac);

  const inspectedPoint = selectedYear !== null ? series[selectedYear] : series[20];
  const dailyCost = Math.max(1, Math.round(monthlySaving / 30));

  const goalMonthsCompounded = useMemo(
    () => monthsToReachGoal(goalAmount, monthlySaving, annualRate, stepUp),
    [goalAmount, monthlySaving, annualRate, stepUp],
  );
  const goalMonthsCash = useMemo(
    () => monthsToReachGoal(goalAmount, monthlySaving, 0, stepUp),
    [goalAmount, monthlySaving, stepUp],
  );
  const monthsSaved =
    goalMonthsCompounded !== null && goalMonthsCash !== null
      ? Math.max(0, goalMonthsCash - goalMonthsCompounded)
      : 0;

  const handleReset = () => {
    onMonthlySavingChange(500);
    setAnnualRate(12);
    setStepUp(0);
    setGoalAmount(65000);
    setSelectedYear(null);
  };

  return (
    <div className="tab-panel-enter space-y-8">
      {/* Header row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-[#F5C451]">
            Goal &amp; Compounding Calculator · 5 / 10 / 20 Year View
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#F2F6F4] sm:text-3xl">
            Watch {formatINR(monthlySaving)}/month snowball over time
          </h1>
          <p className="max-w-xl text-sm text-[#94A39D] sm:text-[15px]">
            Just <span className="font-mono text-[#F2F6F4] tabular-nums">{formatINR(dailyCost)}/day</span> — less than a canteen snack — compounds into serious wealth when you start early.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[40px] self-start items-center gap-1.5 rounded-lg bg-[#121816] px-3.5 py-2 text-xs font-medium text-[#B7C4BF] ring-1 ring-white/[0.08] transition-colors hover:bg-[#18201D] hover:text-[#F2F6F4] md:self-auto cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset to ₹500/mo
        </button>
      </div>

      {/* Hero 5 / 10 / 20 Year Comparison Row */}
      <section aria-label="5, 10, and 20 year compounding projections" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {horizons.map((h) => {
          const isTwenty = h.years === 20;
          return (
            <button
              key={h.years}
              type="button"
              onClick={() => setSelectedYear(h.years)}
              className={`group flex flex-col justify-between gap-4 rounded-2xl p-5 text-left transition-all cursor-pointer ${
                isTwenty
                  ? 'bg-[#131C18] ring-1 ring-[#EAB308]/40 hover:ring-[#EAB308]/65'
                  : 'bg-[#121816] ring-1 ring-white/[0.08] hover:ring-emerald-500/35'
              } ${selectedYear === h.years ? 'ring-2 ring-emerald-400/70' : ''}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className={`text-xs font-semibold tracking-wide ${isTwenty ? 'text-[#F5C451]' : 'text-emerald-400'}`}>
                  After {h.years} Years
                </span>
                <span className="font-mono text-xs text-[#94A39D] tabular-nums">
                  {h.multiplier.toFixed(1)}× your money
                </span>
              </div>

              <div>
                <p
                  className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${
                    isTwenty ? 'text-[#F5C451]' : 'text-[#F2F6F4]'
                  }`}
                >
                  {formatINR(h.totalValue)}
                </p>
                <p className="mt-1 text-xs text-[#94A39D] tabular-nums">
                  You saved <span className="font-mono text-[#D6DFDB]">{formatINR(h.totalInvested)}</span> · Growth{' '}
                  <span className="font-mono text-emerald-300">+{formatINR(h.wealthGained)}</span>
                </p>
              </div>

              {/* Invested vs Compounding bar */}
              <div className="space-y-1.5">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full bg-[#4A5A54] transition-all duration-300"
                    style={{ width: `${h.investedPct}%` }}
                  />
                  <div
                    className={`h-full transition-all duration-300 ${isTwenty ? 'bg-[#EAB308]' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.max(0, 100 - h.investedPct)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[#8C9B95] tabular-nums">
                  <span>{h.investedPct}% Principal</span>
                  <span>{Math.max(0, 100 - h.investedPct)}% Interest Earned</span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Main 2-column split: Controls + Curve */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <section
          aria-label="Calculator parameters"
          className="flex flex-col justify-between gap-6 rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-6 lg:col-span-4"
        >
          <div className="space-y-6">
            {/* Monthly Amount */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="monthly-saving" className="text-sm font-medium text-[#F2F6F4]">
                  Monthly Saving
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3 font-mono text-sm text-[#8C9B95]">₹</span>
                  <input
                    id="monthly-saving"
                    type="number"
                    inputMode="numeric"
                    min={100}
                    max={50000}
                    value={monthlySaving === 0 ? '' : monthlySaving}
                    onChange={(e) => onMonthlySavingChange(Math.max(0, Math.round(Number(e.target.value) || 0)))}
                    className="w-[108px] rounded-lg bg-[#18201D] py-2 pl-7 pr-3 text-right font-mono text-sm font-semibold text-emerald-300 tabular-nums ring-1 ring-white/[0.1] focus:outline-none focus:ring-emerald-500/60"
                  />
                </div>
              </div>

              <input
                type="range"
                aria-label="Monthly saving amount slider"
                min={100}
                max={10000}
                step={100}
                value={Math.min(Math.max(monthlySaving, 100), 10000)}
                onChange={(e) => onMonthlySavingChange(Number(e.target.value))}
                className="mw-slider"
              />

              <div className="grid grid-cols-4 gap-1.5">
                {AMOUNT_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => onMonthlySavingChange(amt)}
                    className={`min-h-[36px] rounded-lg font-mono text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      monthlySaving === amt
                        ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                        : 'bg-[#18201D] text-[#94A39D] ring-1 ring-white/[0.06] hover:text-[#F2F6F4]'
                    }`}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {/* Annual Return Rate */}
            <div className="space-y-3 border-t border-white/[0.06] pt-5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="return-rate" className="text-sm font-medium text-[#F2F6F4]">
                  Expected Return (p.a.)
                </label>
                <span className="font-mono text-sm font-semibold text-[#F5C451] tabular-nums">
                  {annualRate.toFixed(1)}%
                </span>
              </div>

              <input
                id="return-rate"
                type="range"
                min={1}
                max={18}
                step={0.5}
                value={annualRate}
                onChange={(e) => setAnnualRate(Number(e.target.value))}
                className="mw-slider mw-slider-gold"
              />

              <div className="grid grid-cols-2 gap-1.5">
                {RATE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setAnnualRate(preset.rate)}
                    className={`min-h-[36px] rounded-lg px-2.5 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      annualRate === preset.rate
                        ? 'bg-[#EAB308]/15 text-[#F5C451] ring-1 ring-[#EAB308]/40'
                        : 'bg-[#18201D] text-[#94A39D] ring-1 ring-white/[0.06] hover:text-[#F2F6F4]'
                    }`}
                  >
                    {preset.label} <span className="font-mono opacity-80">{preset.rate}%</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Annual Step-Up */}
            <div className="space-y-2.5 border-t border-white/[0.06] pt-5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="step-up" className="text-sm font-medium text-[#F2F6F4]">
                  Yearly Top-Up
                </label>
                <span className="font-mono text-sm font-semibold text-[#D6DFDB] tabular-nums">
                  +{stepUp}% / yr
                </span>
              </div>
              <input
                id="step-up"
                type="range"
                min={0}
                max={15}
                step={1}
                value={stepUp}
                onChange={(e) => setStepUp(Number(e.target.value))}
                className="mw-slider mw-slider-slate"
              />
              <p className="text-xs text-[#8C9B95]">
                Increase your monthly saving slightly each year as your allowance or stipend grows.
              </p>
            </div>
          </div>

          <p className="border-t border-white/[0.06] pt-4 text-[11px] leading-relaxed text-[#84948E]">
            Illustrative compounding math for student learning. Real bank FDs are fixed; market index funds fluctuate year to year.
          </p>
        </section>

        {/* Growth Curve Chart */}
        <section
          aria-label="20-year compounding growth chart"
          className="flex flex-col justify-between gap-4 rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-6 lg:col-span-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-[#F2F6F4]">Compounding vs. Cash Piggy Bank</h2>
              </div>
              <p className="mt-0.5 text-xs text-[#94A39D]">
                Hover or tap any year marker to inspect principal vs. growth.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#94A39D]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[#EAB308]" aria-hidden="true" />
                Total Value
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3 bg-[#7D9088]" aria-hidden="true" />
                Cash Saved
              </span>
            </div>
          </div>

          {/* Interactive Readout Bar */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 rounded-xl bg-[#18201D] px-4 py-3 ring-1 ring-white/[0.05]">
            <div>
              <span className="text-xs text-[#94A39D]">
                Year {inspectedPoint.year} Snapshot
              </span>
              <p className="font-mono text-xl font-bold text-[#F5C451] tabular-nums">
                {formatINR(inspectedPoint.totalValue)}
              </p>
            </div>
            <div className="flex items-center gap-6 text-right">
              <div>
                <span className="block text-[11px] text-[#8C9B95]">Money Put In</span>
                <span className="font-mono text-sm font-semibold text-[#D6DFDB] tabular-nums">
                  {formatINR(inspectedPoint.invested)}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[#8C9B95]">Free Growth</span>
                <span className="font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                  +{formatINR(inspectedPoint.wealthGained)}
                </span>
              </div>
            </div>
          </div>

          {/* Responsive SVG Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${CHART_W} ${CHART_H}`}
              className="w-full min-w-[320px] select-none"
              role="img"
              aria-label="Line chart comparing compounded wealth against cash saved over 20 years"
            >
              <defs>
                <linearGradient id="mwGoldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EAB308" stopOpacity="0.28" />
                  <stop offset="70%" stopColor="#10B981" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Y Gridlines */}
              {yTicks.map((tick, idx) => {
                const y = yForValue(tick);
                return (
                  <g key={idx}>
                    <line
                      x1={PAD_L}
                      y1={y}
                      x2={CHART_W - PAD_R}
                      y2={y}
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="1"
                    />
                    <text
                      x={PAD_L - 10}
                      y={y + 4}
                      textAnchor="end"
                      fill="#8C9B95"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {formatCompactINR(tick)}
                    </text>
                  </g>
                );
              })}

              {/* X-axis milestone markers (5, 10, 15, 20) */}
              {[0, 5, 10, 15, 20].map((yr) => {
                const x = xForYear(yr);
                const isKey = yr === 5 || yr === 10 || yr === 20;
                return (
                  <g key={yr}>
                    {isKey && (
                      <line
                        x1={x}
                        y1={PAD_T}
                        x2={x}
                        y2={PAD_T + PLOT_H}
                        stroke="rgba(234,179,8,0.16)"
                        strokeDasharray="4 4"
                        strokeWidth="1"
                      />
                    )}
                    <text
                      x={x}
                      y={CHART_H - 12}
                      textAnchor="middle"
                      fill={isKey ? '#D6DFDB' : '#8C9B95'}
                      fontSize="11"
                      fontWeight={isKey ? 600 : 400}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {yr === 0 ? 'Now' : `Yr ${yr}`}
                    </text>
                  </g>
                );
              })}

              {/* Area fill */}
              <path d={valueAreaPath} fill="url(#mwGoldGrad)" />

              {/* Principal dashed line */}
              <path
                d={investedLinePath}
                fill="none"
                stroke="#7D9088"
                strokeWidth="2"
                strokeDasharray="5 5"
              />

              {/* Total Compounded Value line */}
              <path
                d={valueLinePath}
                fill="none"
                stroke="#F5C451"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Selected active indicator */}
              {inspectedPoint && (
                <g>
                  <line
                    x1={xForYear(inspectedPoint.year)}
                    y1={PAD_T}
                    x2={xForYear(inspectedPoint.year)}
                    y2={PAD_T + PLOT_H}
                    stroke="rgba(16,185,129,0.5)"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx={xForYear(inspectedPoint.year)}
                    cy={yForValue(inspectedPoint.invested)}
                    r="4"
                    fill="#7D9088"
                    stroke="#0B0F0E"
                    strokeWidth="2"
                  />
                  <circle
                    cx={xForYear(inspectedPoint.year)}
                    cy={yForValue(inspectedPoint.totalValue)}
                    r="6"
                    fill="#F5C451"
                    stroke="#0B0F0E"
                    strokeWidth="2.5"
                  />
                </g>
              )}

              {/* Key dots at Yr 5, 10, 20 */}
              {[5, 10, 20].map((yr) => {
                const pt = series[yr];
                if (!pt) return null;
                return (
                  <circle
                    key={`dot-${yr}`}
                    cx={xForYear(yr)}
                    cy={yForValue(pt.totalValue)}
                    r={inspectedPoint.year === yr ? 6 : 4}
                    fill="#10B981"
                    stroke="#0B0F0E"
                    strokeWidth="2"
                  />
                );
              })}

              {/* Invisible interactive hit zones per year */}
              {series.map((pt) => {
                const x = xForYear(pt.year);
                const bandW = PLOT_W / 20;
                return (
                  <rect
                    key={`hit-${pt.year}`}
                    x={x - bandW / 2}
                    y={PAD_T}
                    width={bandW}
                    height={PLOT_H}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setSelectedYear(pt.year)}
                    onClick={() => setSelectedYear(pt.year)}
                  />
                );
              })}
            </svg>
          </div>
        </section>
      </div>

      {/* Dream Goal Timeline + Milestone Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Dream Goal Checker */}
        <section
          aria-label="Dream goal timeline"
          className="rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2 border-b border-white/[0.08] pb-4">
            <Target className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#F2F6F4]">Student Dream Goal Checker</h2>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {DREAM_GOALS.map((g) => (
              <button
                key={g.label}
                type="button"
                onClick={() => setGoalAmount(g.amount)}
                className={`min-h-[36px] rounded-lg px-3 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  goalAmount === g.amount
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'bg-[#18201D] text-[#94A39D] ring-1 ring-white/[0.06] hover:text-[#F2F6F4]'
                }`}
              >
                {g.label} · {formatCompactINR(g.amount)}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <label htmlFor="goal-amount" className="text-xs font-medium text-[#94A39D]">
              Or enter custom goal amount
            </label>
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute left-3 font-mono text-sm text-[#8C9B95]">₹</span>
              <input
                id="goal-amount"
                type="number"
                inputMode="numeric"
                min={500}
                max={10000000}
                value={goalAmount === 0 ? '' : goalAmount}
                onChange={(e) => setGoalAmount(Math.max(0, Math.round(Number(e.target.value) || 0)))}
                className="w-[126px] rounded-lg bg-[#18201D] py-2 pl-7 pr-3 text-right font-mono text-sm font-semibold text-[#F2F6F4] tabular-nums ring-1 ring-white/[0.1] focus:outline-none focus:ring-emerald-500/60"
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#18201D] p-4 ring-1 ring-white/[0.06]">
            <p className="text-xs text-[#94A39D]">
              Saving <span className="font-mono text-[#F2F6F4]">{formatINR(monthlySaving)}/mo</span> at{' '}
              <span className="font-mono text-[#F5C451]">{annualRate}%</span> hits{' '}
              <span className="font-mono text-[#F2F6F4]">{formatINR(goalAmount)}</span> in:
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
              {formatMonthsDuration(goalMonthsCompounded)}
            </p>
            <p className="mt-1.5 text-xs text-[#94A39D]">
              {monthsSaved > 0
                ? `Compounding gets you there ${formatMonthsDuration(monthsSaved)} faster than keeping cash at 0%.`
                : `Keeping cash at 0% takes ${formatMonthsDuration(goalMonthsCash)}.`}
            </p>
          </div>
        </section>

        {/* Milestone Table */}
        <section
          aria-label="Year-by-year compounding milestone table"
          className="rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h2 className="text-base font-semibold text-[#F2F6F4]">Milestone Breakdown</h2>
            <span className="text-xs text-[#94A39D] tabular-nums">
              {formatINR(monthlySaving)}/mo · {annualRate}% p.a.{stepUp > 0 ? ` · +${stepUp}%/yr` : ''}
            </span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[440px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs text-[#8C9B95]">
                  <th className="py-2.5 pr-3 font-medium">Horizon</th>
                  <th className="py-2.5 px-3 text-right font-medium">Total Saved</th>
                  <th className="py-2.5 px-3 text-right font-medium">Growth Earned</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Final Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] font-mono tabular-nums">
                {TABLE_YEARS.map((yr) => {
                  const pt = series[yr];
                  const isHighlight = yr === 5 || yr === 10 || yr === 20;
                  return (
                    <tr
                      key={yr}
                      onClick={() => setSelectedYear(yr)}
                      className={`cursor-pointer transition-colors hover:bg-white/[0.04] ${
                        selectedYear === yr ? 'bg-emerald-500/10' : ''
                      }`}
                    >
                      <td className={`py-3 pr-3 font-sans text-sm ${isHighlight ? 'font-semibold text-[#F2F6F4]' : 'text-[#B7C4BF]'}`}>
                        {yr} {yr === 1 ? 'Year' : 'Years'}
                      </td>
                      <td className="py-3 px-3 text-right text-[#C8D3CE]">{formatINR(pt.invested)}</td>
                      <td className="py-3 px-3 text-right text-emerald-300">+{formatINR(pt.wealthGained)}</td>
                      <td className={`py-3 pl-3 text-right font-semibold ${yr === 20 ? 'text-[#F5C451]' : 'text-[#F2F6F4]'}`}>
                        {formatINR(pt.totalValue)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
