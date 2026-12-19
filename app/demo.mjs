export function isBusinessDay(date, holidays) {
  const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
  return weekday >= 1 && weekday <= 5 && !holidays.includes(date);
}

export function calculateInstallment(principal, ratePerThousand) {
  return Math.round((Math.round(principal * 100) * ratePerThousand) / 1000) / 100;
}

export function nextPaymentDate(date, intervalDays, holidays) {
  const nextDate = new Date(date + 'T00:00:00Z');
  nextDate.setUTCDate(nextDate.getUTCDate() + intervalDays);
  while (!isBusinessDay(nextDate.toISOString().slice(0, 10), holidays)) {
    nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  }
  return nextDate.toISOString().slice(0, 10);
}

export function creditsForRole(credits, promoterName) {
  const visibleCredits = credits.filter(credit => !promoterName || credit.promoter === promoterName);
  return {
    active: visibleCredits.filter(credit => !credit.pending),
    requests: visibleCredits.filter(credit => credit.pending),
  };
}

export function activateCredit(credit, promoterName, today, intervalDays, holidays) {
  if (promoterName || !credit.pending) return credit;
  const startDate = credit.startDate < today ? today : credit.startDate;
  return { ...credit, pending: false, dueDate: nextPaymentDate(startDate, intervalDays, holidays) };
}
