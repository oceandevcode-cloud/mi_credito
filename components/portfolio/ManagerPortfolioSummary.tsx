import type { PortfolioSummary } from '@/utils/portfolio/summarizePortfolio';
import { formatCurrency } from '@/utils/common/formatCurrency';
import styles from '@/components/portfolio/ManagerPortfolioSummary.module.css';

export function ManagerPortfolioSummary({ summary }: { summary: PortfolioSummary }) {
  return (
    <section className={styles.summary} aria-label="Resumen de cartera">
      <dl className={styles.totals}>
        <div className={styles.pending}>
          <dt>Pagos pendientes</dt>
          <dd className={styles.amount}>{formatCurrency(summary.amountDueNow)}</dd>
          <dd className={styles.note}>Vencidos y de hoy</dd>
        </div>
        <div>
          <dt>Cartera total</dt>
          <dd className={styles.amount}>{formatCurrency(summary.totalBalance)}</dd>
        </div>
      </dl>
      <dl className={styles.healthy}>
        <div>
          <dt>Cartera sana</dt>
          <dd className={styles.amount}>{formatCurrency(summary.healthyBalance)}</dd>
        </div>
        <div className={styles.count}>
          <dt>Clientes sanos</dt>
          <dd>{summary.healthyCredits}</dd>
        </div>
      </dl>
      <dl className={styles.overdue}>
        <div>
          <dt>Cartera en mora</dt>
          <dd className={styles.amount}>{formatCurrency(summary.overdueBalance)}</dd>
        </div>
        <div className={styles.count}>
          <dt>Clientes en mora</dt>
          <dd>{summary.overdueCredits}</dd>
        </div>
      </dl>
    </section>
  );
}
