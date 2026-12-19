import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import {
  BUDGET_PRESETS,
  BudgetState,
  DEFAULT_BUDGET,
  formatINR,
  generateSmartTips,
} from '../lib/finance';

interface BudgeterTabProps {
  budget: BudgetState;
  onChange: (next: BudgetState) => void;
  onExploreCompounding: (monthlyAmount: number) => void;
}

interface ChartSegment {
  key: 'food' | 'travel' | 'other' | 'savings' | 'leftover';
  label: string;
  amount: number;
  color: string;
  description: string;
}

const DONUT_SIZE = 248;
const STROKE_WIDTH = 28;
const RADIUS = (DONUT_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function BudgeterTab({
  budget,
  onChange,
  onExploreCompounding,
}: BudgeterTabProps) {
  const [hoveredKey, setHoveredKey] = useState<ChartSegment['key'] | null>(null);
  const [appliedTipId, setAppliedTipId] = useState<string | null>(null);

  const totalAllocated = budget.food + budget.travel + budget.savings + budget.other;
  const leftover = budget.allowance - totalAllocated;
  const isOverBudget = leftover < 0;
  const safeBase = Math.max(budget.allowance, totalAllocated, 1);

  const savingsRate = budget.allowance > 0 ? Math.round((budget.savings / budget.allowance) * 100) : 0;
  const needsTotal = budget.food + budget.travel;
  const needsPct = budget.allowance > 0 ? Math.round((needsTotal / budget.allowance) * 100) : 0;
  const wantsPct = budget.allowance > 0 ? Math.round((budget.other / budget.allowance) * 100) : 0;
  const dailySafeSpend = budget.allowance > 0 ? Math.max(0, Math.round((budget.allowance - budget.savings) / 30)) : 0;

  const segments: ChartSegment[] = useMemo(() => {
    const base: ChartSegment[] = [
      {
        key: 'food',
        label: 'Food & Canteen',
        amount: budget.food,
        color: '#F59E0B',
        description: 'Meals, snacks & UPI drinks',
      },
      {
        key: 'travel',
        label: 'Travel & Commute',
        amount: budget.travel,
        color: '#38BDF8',
        description: 'Metro, bus, auto & fuel',
      },
      {
        key: 'other',
        label: 'Fun & Other',
        amount: budget.other,
        color: '#A78BFA',
        description: 'Hangouts, apps & shopping',
      },
      {
        key: 'savings',
        label: 'Savings Goal',
        amount: budget.savings,
        color: '#10B981',
        description: 'Pay yourself first',
      },
    ];
    if (leftover > 0) {
      base.push({
        key: 'leftover',
        label: 'Unallocated',
        amount: leftover,
        color: '#3B4843',
        description: 'Flexible monthly buffer',
      });
    }
    return base;
  }, [budget.food, budget.travel, budget.other, budget.savings, leftover]);

  const activeSegments = useMemo(() => {
    let offset = 0;
    return segments
      .filter((s) => s.amount > 0)
      .map((s) => {
        const fraction = s.amount / safeBase;
        const length = Math.max(0, fraction * CIRCUMFERENCE);
        const startOffset = offset;
        offset += length;
        return {
          ...s,
          pct: Math.round((s.amount / Math.max(budget.allowance, 1)) * 100),
          dashArray: `${Math.max(0, length - 2)} ${CIRCUMFERENCE}`,
          dashOffset: -startOffset,
        };
      });
  }, [segments, safeBase, budget.allowance]);

  const focusedSegment = activeSegments.find((s) => s.key === hoveredKey) ?? null;
  const tips = useMemo(() => generateSmartTips(budget), [budget]);

  const updateField = (key: keyof BudgetState, raw: number) => {
    const clean = Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
    onChange({ ...budget, [key]: clean });
  };

  const handleApplyTip = (tipId: string, fn: (curr: BudgetState) => BudgetState) => {
    onChange(fn(budget));
    setAppliedTipId(tipId);
    window.setTimeout(() => setAppliedTipId((curr) => (curr === tipId ? null : curr)), 1600);
  };

  const sliderMax = Math.max(1000, Math.ceil(Math.max(budget.allowance, 2000) / 500) * 500);

  return (
    <div className="tab-panel-enter space-y-8">
      {/* Intro row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-emerald-400">
            Pocket Money Budgeter · Monthly Planner
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#F2F6F4] sm:text-3xl">
            Map every rupee before it disappears
          </h1>
          <p className="max-w-xl text-sm text-[#94A39D] sm:text-[15px]">
            Adjust your monthly allowance and expenses below to see your live breakdown, 50/30/20 score, and tailored student saving tips.
          </p>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2">
          {BUDGET_PRESETS.map((preset) => {
            const isActive =
              budget.allowance === preset.values.allowance &&
              budget.food === preset.values.food &&
              budget.travel === preset.values.travel;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange(preset.values)}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-left text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'bg-[#121816] text-[#B7C4BF] ring-1 ring-white/[0.08] hover:bg-[#18201D] hover:text-[#F2F6F4]'
                }`}
              >
                <span className="font-semibold">{preset.label}</span>
                <span className="ml-1.5 font-mono text-[11px] opacity-80">{preset.subtitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-column split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Input Controls */}
        <section
          aria-label="Monthly budget inputs"
          className="rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <Wallet className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[#F2F6F4]">Your Monthly Numbers</h2>
            </div>
            <button
              type="button"
              onClick={() => onChange(DEFAULT_BUDGET)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#94A39D] transition-colors hover:bg-white/[0.05] hover:text-[#F2F6F4] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="mt-5 space-y-5">
            {/* Monthly Allowance */}
            <SliderInputRow
              id="allowance"
              label="Monthly Allowance"
              helper="Pocket money, stipend, or tutoring income"
              value={budget.allowance}
              min={500}
              max={25000}
              step={100}
              sliderClass="mw-slider mw-slider-gold"
              accentText="text-[#F5C451]"
              onChange={(v) => updateField('allowance', v)}
            />

            <div className="border-t border-white/[0.06] pt-4 space-y-5">
              {/* Food */}
              <SliderInputRow
                id="food"
                label="Food & Canteen"
                helper="Snacks, tiffin, coffee & delivery apps"
                value={budget.food}
                min={0}
                max={sliderMax}
                step={50}
                dotColor="#F59E0B"
                sliderClass="mw-slider mw-slider-slate"
                accentText="text-[#F2F6F4]"
                onChange={(v) => updateField('food', v)}
              />

              {/* Travel */}
              <SliderInputRow
                id="travel"
                label="Travel & Commute"
                helper="Metro card, bus pass, auto & petrol"
                value={budget.travel}
                min={0}
                max={sliderMax}
                step={50}
                dotColor="#38BDF8"
                sliderClass="mw-slider mw-slider-slate"
                accentText="text-[#F2F6F4]"
                onChange={(v) => updateField('travel', v)}
              />

              {/* Savings */}
              <SliderInputRow
                id="savings"
                label="Savings Goal"
                helper="Set aside on Day 1 for future goals"
                value={budget.savings}
                min={0}
                max={sliderMax}
                step={50}
                dotColor="#10B981"
                sliderClass="mw-slider"
                accentText="text-emerald-300"
                onChange={(v) => updateField('savings', v)}
              />

              {/* Fun / Other */}
              <SliderInputRow
                id="other"
                label="Fun, Recharge & Other"
                helper="Mobile plan, OTT, outings & shopping"
                value={budget.other}
                min={0}
                max={sliderMax}
                step={50}
                dotColor="#A78BFA"
                sliderClass="mw-slider mw-slider-slate"
                accentText="text-[#F2F6F4]"
                onChange={(v) => updateField('other', v)}
              />
            </div>
          </div>

          {/* Allocation health footer */}
          <div
            className={`mt-6 flex items-start gap-2.5 rounded-xl p-3.5 text-xs sm:text-[13px] ${
              isOverBudget
                ? 'bg-red-500/10 text-red-200 ring-1 ring-red-500/25'
                : leftover === 0
                  ? 'bg-emerald-500/10 text-emerald-200 ring-1 ring-emerald-500/25'
                  : 'bg-[#18201D] text-[#C8D3CE] ring-1 ring-white/[0.06]'
            }`}
          >
            {isOverBudget ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            )}
            <div className="flex-1">
              {isOverBudget ? (
                <span>
                  <strong className="font-semibold text-red-300">Over budget by {formatINR(Math.abs(leftover))}.</strong>{' '}
                  Allocated {formatINR(totalAllocated)} out of {formatINR(budget.allowance)}.
                </span>
              ) : leftover === 0 ? (
                <span>
                  <strong className="font-semibold text-emerald-300">Zero-based budget balanced.</strong>{' '}
                  Every rupee of your {formatINR(budget.allowance)} has a clear job.
                </span>
              ) : (
                <span>
                  <strong className="font-semibold text-[#F2F6F4]">{formatINR(leftover)} unallocated buffer</strong>{' '}
                  left after expenses and savings.
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Right: Visual Breakdown */}
        <section
          aria-label="Visual budget breakdown"
          className="flex flex-col justify-between gap-6 rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] sm:p-6 lg:col-span-7"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
              <h2 className="text-base font-semibold text-[#F2F6F4]">Visual Breakdown</h2>
              <span className="text-xs font-medium text-[#94A39D] tabular-nums">
                Allowance: <span className="font-mono text-[#F5C451]">{formatINR(budget.allowance)}</span> · Daily safe spend:{' '}
                <span className="font-mono text-[#F2F6F4]">{formatINR(dailySafeSpend)}/day</span>
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
              {/* SVG Donut Chart */}
              <div className="flex justify-center sm:col-span-5">
                <div className="relative h-[248px] w-[248px] select-none">
                  <svg
                    width={DONUT_SIZE}
                    height={DONUT_SIZE}
                    viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}
                    className="-rotate-90"
                    role="img"
                    aria-label="Donut chart of monthly pocket money breakdown"
                  >
                    <circle
                      cx={DONUT_SIZE / 2}
                      cy={DONUT_SIZE / 2}
                      r={RADIUS}
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth={STROKE_WIDTH}
                    />
                    {activeSegments.map((seg) => {
                      const isHovered = hoveredKey === seg.key;
                      const isDimmed = hoveredKey !== null && !isHovered;
                      return (
                        <circle
                          key={seg.key}
                          cx={DONUT_SIZE / 2}
                          cy={DONUT_SIZE / 2}
                          r={RADIUS}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={isHovered ? STROKE_WIDTH + 5 : STROKE_WIDTH}
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                          strokeLinecap="butt"
                          className="cursor-pointer transition-all duration-200"
                          style={{ opacity: isDimmed ? 0.35 : 1 }}
                          onMouseEnter={() => setHoveredKey(seg.key)}
                          onMouseLeave={() => setHoveredKey(null)}
                          onClick={() => setHoveredKey((prev) => (prev === seg.key ? null : seg.key))}
                        />
                      );
                    })}
                  </svg>

                  {/* Center KPI readout */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                    <span className="text-[11px] font-medium tracking-wide text-[#94A39D]">
                      {focusedSegment ? focusedSegment.label : isOverBudget ? 'Total Planned' : 'Savings Rate'}
                    </span>
                    <span
                      className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                        focusedSegment
                          ? 'text-[#F2F6F4]'
                          : isOverBudget
                            ? 'text-red-300'
                            : savingsRate >= 20
                              ? 'text-emerald-300'
                              : 'text-[#F5C451]'
                      }`}
                    >
                      {focusedSegment
                        ? formatINR(focusedSegment.amount)
                        : isOverBudget
                          ? formatINR(totalAllocated)
                          : `${savingsRate}%`}
                    </span>
                    <span className="mt-0.5 text-xs text-[#94A39D] tabular-nums">
                      {focusedSegment
                        ? `${focusedSegment.pct}% of allowance`
                        : isOverBudget
                          ? `Exceeds by ${formatINR(Math.abs(leftover))}`
                          : `${formatINR(budget.savings)} saved/mo`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean legend rows */}
              <div className="sm:col-span-7">
                <div className="divide-y divide-white/[0.06]">
                  {segments.map((seg) => {
                    const pct = budget.allowance > 0 ? Math.round((seg.amount / budget.allowance) * 100) : 0;
                    const isHovered = hoveredKey === seg.key;
                    return (
                      <button
                        key={seg.key}
                        type="button"
                        onMouseEnter={() => setHoveredKey(seg.key)}
                        onMouseLeave={() => setHoveredKey(null)}
                        onClick={() => setHoveredKey((prev) => (prev === seg.key ? null : seg.key))}
                        className={`flex w-full items-center justify-between gap-3 py-3 text-left transition-colors cursor-pointer rounded-md px-2 -mx-2 ${
                          isHovered ? 'bg-white/[0.04]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-sm"
                            style={{ backgroundColor: seg.color }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#F2F6F4]">{seg.label}</p>
                            <p className="truncate text-xs text-[#8C9B95]">{seg.description}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-sm font-semibold text-[#F2F6F4] tabular-nums">
                            {formatINR(seg.amount)}
                          </p>
                          <p className="font-mono text-xs text-[#94A39D] tabular-nums">{pct}%</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 50 / 30 / 20 Benchmark Comparison */}
          <div className="border-t border-white/[0.08] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#D6DFDB]">
                Your Split vs. 50 / 30 / 20 Rule
              </p>
              <span className="text-xs text-[#94A39D] tabular-nums">
                Target: 50% Needs · 30% Wants · 20% Savings
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {/* User bar */}
              <div className="flex items-center gap-3">
                <span className="w-12 shrink-0 text-xs text-[#94A39D]">You</span>
                <div className="flex h-3 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full bg-[#38BDF8] transition-all duration-300"
                    style={{ width: `${Math.min(100, needsPct)}%` }}
                    title={`Needs: ${needsPct}%`}
                  />
                  <div
                    className="h-full bg-[#A78BFA] transition-all duration-300"
                    style={{ width: `${Math.min(Math.max(0, 100 - needsPct), wantsPct)}%` }}
                    title={`Wants: ${wantsPct}%`}
                  />
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.min(Math.max(0, 100 - needsPct - wantsPct), savingsRate)}%` }}
                    title={`Savings: ${savingsRate}%`}
                  />
                </div>
                <span className="w-24 shrink-0 text-right font-mono text-xs text-[#D6DFDB] tabular-nums">
                  {needsPct}/{wantsPct}/{savingsRate}
                </span>
              </div>

              {/* Ideal bar */}
              <div className="flex items-center gap-3">
                <span className="w-12 shrink-0 text-xs text-[#94A39D]">Goal</span>
                <div className="flex h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06] opacity-75">
                  <div className="h-full w-[50%] bg-[#38BDF8]" />
                  <div className="h-full w-[30%] bg-[#A78BFA]" />
                  <div className="h-full w-[20%] bg-emerald-500" />
                </div>
                <span className="w-24 shrink-0 text-right font-mono text-xs text-[#94A39D] tabular-nums">
                  50/30/20
                </span>
              </div>
            </div>

            {/* Flow CTA to Compounding */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-[#94A39D]">
                See how saving <span className="font-mono text-emerald-300 tabular-nums">{formatINR(Math.max(500, budget.savings))}/mo</span> grows over 5, 10 &amp; 20 years.
              </p>
              <button
                type="button"
                onClick={() => onExploreCompounding(Math.max(100, budget.savings || 500))}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#06130E] transition-colors hover:bg-emerald-400 cursor-pointer whitespace-nowrap shrink-0"
              >
                Project Growth
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Smart Saving Tips */}
      <section aria-label="Smart saving tips" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-[#F5C451]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#F2F6F4]">Smart Saving Tips</h2>
          </div>
          <span className="text-xs text-[#94A39D]">Updated live from your budget</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {tips.map((tip) => {
            const wasApplied = appliedTipId === tip.id;
            return (
              <article
                key={tip.id}
                className="flex flex-col justify-between gap-4 rounded-2xl bg-[#121816] p-5 ring-1 ring-white/[0.08] transition-colors hover:ring-white/[0.14]"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#F5C451]">{tip.category}</span>
                    <span className="font-mono text-[#94A39D] tabular-nums">{tip.impactLabel}</span>
                  </div>
                  <h3 className="text-[15px] font-semibold text-[#F2F6F4] leading-snug">
                    {tip.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#9FB0A9]">{tip.description}</p>
                </div>

                {tip.actionLabel && tip.apply && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleApplyTip(tip.id, tip.apply!)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        wasApplied
                          ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                          : 'bg-[#18201D] text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/15'
                      }`}
                    >
                      {wasApplied ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Applied
                        </>
                      ) : (
                        <>
                          {tip.actionLabel}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

interface SliderInputRowProps {
  id: string;
  label: string;
  helper: string;
  value: number;
  min: number;
  max: number;
  step: number;
  dotColor?: string;
  sliderClass: string;
  accentText: string;
  onChange: (value: number) => void;
}

function SliderInputRow({
  id,
  label,
  helper,
  value,
  min,
  max,
  step,
  dotColor,
  sliderClass,
  accentText,
  onChange,
}: SliderInputRowProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="min-w-0">
          <span className="flex items-center gap-2 text-sm font-medium text-[#F2F6F4]">
            {dotColor && (
              <span
                className="h-2 w-2 shrink-0 rounded-sm"
                style={{ backgroundColor: dotColor }}
                aria-hidden="true"
              />
            )}
            <span className="truncate">{label}</span>
          </span>
          <span className="block text-xs text-[#8C9B95] truncate">{helper}</span>
        </label>

        <div className="relative flex shrink-0 items-center">
          <span className="pointer-events-none absolute left-3 font-mono text-sm text-[#8C9B95]">
            ₹
          </span>
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={0}
            max={1000000}
            value={value === 0 ? '' : value}
            placeholder="0"
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            className={`w-[108px] rounded-lg bg-[#18201D] py-2 pl-7 pr-3 text-right font-mono text-sm font-semibold tabular-nums ring-1 ring-white/[0.1] transition-colors focus:outline-none focus:ring-emerald-500/60 ${accentText}`}
          />
        </div>
      </div>

      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={Math.min(Math.max(value, min), max)}
        onChange={(e) => onChange(Number(e.target.value))}
        className={sliderClass}
      />
    </div>
  );
}
