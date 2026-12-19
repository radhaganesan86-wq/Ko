/**
 * Indian Rupee formatting & student compounding math utilities.
 */

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return inrFormatter.format(safe);
}

export function formatCompactINR(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(abs >= 100000000 ? 1 : 2)} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(abs >= 1000000 ? 1 : 2)} L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export interface BudgetState {
  allowance: number;
  food: number;
  travel: number;
  savings: number;
  other: number;
}

export const DEFAULT_BUDGET: BudgetState = {
  allowance: 5000,
  food: 1500,
  travel: 800,
  savings: 1500,
  other: 700,
};

export const BUDGET_PRESETS: Array<{ label: string; subtitle: string; values: BudgetState }> = [
  {
    label: 'School Teen',
    subtitle: '₹2,000/mo',
    values: { allowance: 2000, food: 700, travel: 400, savings: 600, other: 200 },
  },
  {
    label: 'Daily Commuter',
    subtitle: '₹5,000/mo',
    values: { allowance: 5000, food: 1500, travel: 800, savings: 1500, other: 700 },
  },
  {
    label: 'College Hosteller',
    subtitle: '₹8,000/mo',
    values: { allowance: 8000, food: 3200, travel: 900, savings: 2000, other: 1200 },
  },
];

export interface SmartTip {
  id: string;
  category: string;
  title: string;
  description: string;
  impactLabel: string;
  actionLabel?: string;
  apply?: (current: BudgetState) => BudgetState;
}

export function computeFutureValue(
  monthlyAmount: number,
  annualRatePercent: number,
  years: number,
  annualStepUpPercent = 0,
): { totalValue: number; totalInvested: number; wealthGained: number } {
  const months = Math.max(0, Math.round(years * 12));
  const monthlyRate = annualRatePercent / 100 / 12;
  let balance = 0;
  let totalInvested = 0;
  let currentMonthly = Math.max(0, monthlyAmount);

  for (let m = 1; m <= months; m++) {
    // Monthly SIP deposited at start of month for standard annuity-due convention
    balance = (balance + currentMonthly) * (1 + monthlyRate);
    totalInvested += currentMonthly;
    if (annualStepUpPercent > 0 && m % 12 === 0 && m < months) {
      currentMonthly *= 1 + annualStepUpPercent / 100;
    }
  }

  return {
    totalValue: Math.round(balance),
    totalInvested: Math.round(totalInvested),
    wealthGained: Math.max(0, Math.round(balance - totalInvested)),
  };
}

export interface YearlyPoint {
  year: number;
  invested: number;
  totalValue: number;
  wealthGained: number;
}

export function computeYearlySeries(
  monthlyAmount: number,
  annualRatePercent: number,
  maxYears: number,
  annualStepUpPercent = 0,
): YearlyPoint[] {
  const points: YearlyPoint[] = [{ year: 0, invested: 0, totalValue: 0, wealthGained: 0 }];
  for (let y = 1; y <= maxYears; y++) {
    const res = computeFutureValue(monthlyAmount, annualRatePercent, y, annualStepUpPercent);
    points.push({
      year: y,
      invested: res.totalInvested,
      totalValue: res.totalValue,
      wealthGained: res.wealthGained,
    });
  }
  return points;
}

export function monthsToReachGoal(
  targetAmount: number,
  monthlyAmount: number,
  annualRatePercent: number,
  annualStepUpPercent = 0,
): number | null {
  if (targetAmount <= 0 || monthlyAmount <= 0) return null;
  const monthlyRate = annualRatePercent / 100 / 12;
  let balance = 0;
  let currentMonthly = monthlyAmount;

  for (let m = 1; m <= 600; m++) {
    balance = (balance + currentMonthly) * (1 + monthlyRate);
    if (balance >= targetAmount) return m;
    if (annualStepUpPercent > 0 && m % 12 === 0) {
      currentMonthly *= 1 + annualStepUpPercent / 100;
    }
  }
  return null;
}

export function formatMonthsDuration(totalMonths: number | null): string {
  if (totalMonths === null) return '50+ years';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years === 0) return `${months} ${months === 1 ? 'month' : 'months'}`;
  if (months === 0) return `${years} ${years === 1 ? 'year' : 'years'}`;
  return `${years} yr ${months} mo`;
}

export function generateSmartTips(budget: BudgetState): SmartTip[] {
  const tips: SmartTip[] = [];
  const allowance = Math.max(budget.allowance, 0);
  if (allowance === 0) {
    return [
      {
        id: 'enter-allowance',
        category: 'Getting Started',
        title: 'Enter your monthly pocket money first',
        description:
          'Even if your allowance varies by week, start with an average monthly estimate so we can map your spending ratios and saving potential.',
        impactLabel: 'Instant personalized plan',
      },
    ];
  }

  const totalAllocated = budget.food + budget.travel + budget.savings + budget.other;
  const leftover = allowance - totalAllocated;
  const foodPct = (budget.food / allowance) * 100;
  const travelPct = (budget.travel / allowance) * 100;
  const savingsPct = (budget.savings / allowance) * 100;
  const otherPct = (budget.other / allowance) * 100;

  if (leftover < 0) {
    const deficit = Math.abs(leftover);
    tips.push({
      id: 'over-budget',
      category: 'Priority Alert',
      title: `Your plan exceeds your allowance by ${formatINR(deficit)}`,
      description:
        'Trim non-essential food delivery or hangout spend first so you never have to borrow mid-month or break your emergency savings.',
      impactLabel: `Need ${formatINR(deficit)} trimmed to balance`,
      actionLabel: 'Auto-Balance',
      apply: (curr) => {
        let remaining = Math.max(0, curr.food + curr.travel + curr.savings + curr.other - curr.allowance);
        let nextOther = curr.other;
        let nextFood = curr.food;
        let nextTravel = curr.travel;

        const takeOther = Math.min(nextOther, remaining);
        nextOther -= takeOther;
        remaining -= takeOther;

        const takeFood = Math.min(Math.max(0, nextFood - Math.round(curr.allowance * 0.15)), remaining);
        nextFood -= takeFood;
        remaining -= takeFood;

        const takeTravel = Math.min(nextTravel, remaining);
        nextTravel -= takeTravel;
        remaining -= takeTravel;

        const nextSavings = Math.max(0, curr.savings - remaining);
        return { ...curr, food: nextFood, travel: nextTravel, other: nextOther, savings: nextSavings };
      },
    });
  }

  if (foodPct > 35) {
    const cut = Math.round(budget.food * 0.15);
    const fiveYr = computeFutureValue(cut, 12, 5).totalValue;
    tips.push({
      id: 'food-leak',
      category: 'Food & UPI Spends',
      title: `Food takes ${Math.round(foodPct)}% of your pocket money`,
      description:
        'Small UPI taps on momos, iced coffee, and late-night delivery fees quietly drain budgets. Packing tiffin 3 days a week or swapping 1 delivery order cuts real money.',
      impactLabel: `Save ${formatINR(cut)}/mo · ~${formatINR(fiveYr)} in 5 yrs`,
      actionLabel: 'Cut Food by 15%',
      apply: (curr) => ({
        ...curr,
        food: Math.max(0, curr.food - Math.round(curr.food * 0.15)),
        savings: curr.savings + Math.round(curr.food * 0.15),
      }),
    });
  } else {
    tips.push({
      id: 'upi-habit',
      category: 'Food & UPI Spends',
      title: 'Food spending is well controlled',
      description:
        'Keep a daily UPI cap or separate "snacks wallet" so surprise group hangouts never eat into your monthly savings goal.',
      impactLabel: `Currently ${Math.round(foodPct)}% of allowance`,
    });
  }

  if (savingsPct < 20) {
    const targetSavings = Math.round(allowance * 0.2);
    const delta = Math.max(100, targetSavings - budget.savings);
    const tenYr = computeFutureValue(targetSavings, 12, 10).totalValue;
    tips.push({
      id: 'boost-savings',
      category: 'Savings Habit',
      title: `Aim for the 20% rule (${formatINR(targetSavings)}/mo)`,
      description:
        'Pay yourself first the day your allowance arrives. Even parking ₹500/month in a student Recurring Deposit or goal jar builds an unbreakable habit.',
      impactLabel: `${formatINR(targetSavings)}/mo → ~${formatINR(tenYr)} in 10 yrs`,
      actionLabel: `Set Savings to ${formatINR(targetSavings)}`,
      apply: (curr) => ({
        ...curr,
        savings: Math.max(curr.savings, Math.round(curr.allowance * 0.2)),
      }),
    });
    void delta;
  } else {
    const tenYr = computeFutureValue(budget.savings, 12, 10).totalValue;
    tips.push({
      id: 'strong-saver',
      category: 'Compounding Edge',
      title: `Strong ${Math.round(savingsPct)}% savings rate`,
      description:
        'You are already beating the classic 20% student benchmark. Consider splitting savings into a short-term goal jar (6–12 mo) and a long-term compounding pot.',
      impactLabel: `~${formatINR(tenYr)} in 10 yrs at 12%`,
    });
  }

  if (travelPct > 22) {
    const cut = Math.round(budget.travel * 0.2);
    tips.push({
      id: 'travel-pass',
      category: 'Commute Optimization',
      title: 'Check student metro, bus, or carpool passes',
      description:
        'Daily solo auto/cab rides add up fast. Switching to a monthly student transit pass or splitting rides with classmates can trim commute costs sharply.',
      impactLabel: `Potential ${formatINR(cut)}/mo saved`,
      actionLabel: 'Save 20% on Travel',
      apply: (curr) => ({
        ...curr,
        travel: Math.max(0, curr.travel - Math.round(curr.travel * 0.2)),
        savings: curr.savings + Math.round(curr.travel * 0.2),
      }),
    });
  }

  if (otherPct > 25 && tips.length < 4) {
    const cut = Math.round(budget.other * 0.25);
    tips.push({
      id: 'rule-24h',
      category: 'Needs vs. Wants',
      title: 'Use the 24-hour rule on fun & shopping',
      description:
        'Before checking out on sale apps, sneakers, or streaming bundles, pause for 24 hours. Cancel unused auto-pay subscriptions on UPI.',
      impactLabel: `Trimming 25% frees ${formatINR(cut)}/mo`,
      actionLabel: 'Redirect 25% to Savings',
      apply: (curr) => ({
        ...curr,
        other: Math.max(0, curr.other - Math.round(curr.other * 0.25)),
        savings: curr.savings + Math.round(curr.other * 0.25),
      }),
    });
  }

  if (leftover > 0 && tips.length < 4) {
    const bonusTenYr = computeFutureValue(budget.savings + leftover, 12, 10).totalValue;
    tips.push({
      id: 'park-leftover',
      category: 'Unallocated Buffer',
      title: `Put your ${formatINR(leftover)} leftover cash to work`,
      description:
        'Unassigned pocket money usually disappears into impulse buys. Keep a tiny emergency buffer or move half directly into your monthly savings.',
      impactLabel: `All saved → ~${formatINR(bonusTenYr)} in 10 yrs`,
      actionLabel: `Add ${formatINR(Math.round(leftover / 2))} to Savings`,
      apply: (curr) => {
        const curLeftover = Math.max(0, curr.allowance - (curr.food + curr.travel + curr.savings + curr.other));
        return {
          ...curr,
          savings: curr.savings + Math.round(curLeftover / 2),
        };
      },
    });
  }

  return tips.slice(0, 4);
}
