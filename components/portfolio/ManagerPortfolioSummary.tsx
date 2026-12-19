import type { PortfolioSummary } from '@/utils/portfolio/summarizePortfolio';
import { formatCurrency } from '@/utils/common/formatCurrency';
import styles from '@/components/portfolio/ManagerPortfolioSummary.module.css';

export function ManagerPortfolioSummary({ summary }: { summary: PortfolioSummary }) {
  return (
    <dl className={styles.summary} aria-label="Resumen de cartera">
      <div>
        <dt>Saldo de cartera</dt>
        <dd>{formatCurrency(summary.totalBalance)}</dd>
      </div>
      <div className={styles.due}>
        <dt>Vence hoy</dt>
        <dd>{formatCurrency(summary.dueTodayAmount)}</dd>
      </div>
      <div className={styles.overdue}>
        <dt>Cuotas vencidas</dt>
        <dd>{formatCurrency(summary.overdueAmount)}</dd>
      </div>
    </dl>
  );
}
