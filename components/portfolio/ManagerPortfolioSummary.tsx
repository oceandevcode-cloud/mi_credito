import type { PortfolioSummary } from '@/utils/portfolio/summarizePortfolio';
import { formatCurrency } from '@/utils/common/formatCurrency';
import styles from '@/components/portfolio/ManagerPortfolioSummary.module.css';

export function ManagerPortfolioSummary({ summary }: { summary: PortfolioSummary }) {
  const healthyPercent = summary.totalBalance > 0 ? (summary.healthyBalance / summary.totalBalance) * 100 : 0;
  const overduePercent = summary.totalBalance > 0 ? 100 - healthyPercent : 0;
  const healthyShare = Math.round(healthyPercent);
  const overdueShare = summary.totalBalance > 0 ? 100 - healthyShare : 0;
  const balanceMixLabel = summary.totalBalance > 0
    ? `Distribución del saldo: ${healthyShare}% en cartera sana y ${overdueShare}% en mora`
    : 'Sin saldo de cartera';

  return (
    <section className={styles.summary} aria-label="Resumen de cartera">
      <dl className={styles.totals}>
        <div className={styles.pending}>
          <dt>Pagos pendientes</dt>
          <dd className={styles.amount}>{formatCurrency(summary.amountDueNow)}</dd>
          <dd className={styles.note}>Vencidos y de hoy</dd>
        </div>
        <div className={styles.total}>
          <dt>Cartera total</dt>
          <dd className={styles.amount}>{formatCurrency(summary.totalBalance)}</dd>
        </div>
      </dl>
      <div className={styles.health}>
        <dl>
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
        <div className={styles.balanceBar} role="img" aria-label={balanceMixLabel} title={balanceMixLabel}>
          <span className={styles.healthySegment} style={{ width: `${healthyPercent}%` }}>
            {healthyPercent >= 18 && `${healthyShare}%`}
          </span>
          <span className={styles.overdueSegment} style={{ width: `${overduePercent}%` }}>
            {overduePercent >= 18 && `${overdueShare}%`}
          </span>
        </div>
      </div>
    </section>
  );
}
