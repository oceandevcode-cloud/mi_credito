import type { Credit } from '@/types/credit';
// Pure utils are also executed directly by `node --test`, so values use explicit relative paths.
import { getCreditStatus, getPendingAmount } from '../credits/credit.ts';

export interface PortfolioSummary {
  totalBalance: number;
  /** Pending installments that are due today or already overdue. */
  amountDueNow: number;
  dueNowCount: number;
  overdueAmount: number;
  dueTodayAmount: number;
  scheduledAmount: number;
  /** Share of the active balance in each bucket (0–1), used by the collection bar. */
  overdueShare: number;
  dueTodayShare: number;
  scheduledShare: number;
  totalCredits: number;
  settledCredits: number;
}

export function summarizePortfolio(credits: Credit[], today: string): PortfolioSummary {
  const summary: PortfolioSummary = {
    totalBalance: 0,
    amountDueNow: 0,
    dueNowCount: 0,
    overdueAmount: 0,
    dueTodayAmount: 0,
    scheduledAmount: 0,
    overdueShare: 0,
    dueTodayShare: 0,
    scheduledShare: 0,
    totalCredits: credits.length,
    settledCredits: 0,
  };

  for (const credit of credits) {
    summary.totalBalance += credit.balance;

    const status = getCreditStatus(credit, today);
    if (status === 'settled') {
      summary.settledCredits += 1;
      continue;
    }

    const pendingAmount = getPendingAmount(credit);
    if (status === 'overdue') {
      summary.overdueAmount += pendingAmount;
      summary.dueNowCount += 1;
    } else if (status === 'due') {
      summary.dueTodayAmount += pendingAmount;
      summary.dueNowCount += 1;
    } else {
      summary.scheduledAmount += pendingAmount;
    }
  }

  summary.amountDueNow = summary.overdueAmount + summary.dueTodayAmount;

  const totalPending = summary.overdueAmount + summary.dueTodayAmount + summary.scheduledAmount;
  if (totalPending > 0) {
    summary.overdueShare = summary.overdueAmount / totalPending;
    summary.dueTodayShare = summary.dueTodayAmount / totalPending;
    summary.scheduledShare = summary.scheduledAmount / totalPending;
  }

  return summary;
}
