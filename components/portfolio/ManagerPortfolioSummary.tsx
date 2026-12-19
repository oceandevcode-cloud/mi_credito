import type { PortfolioSummary } from '@/utils/portfolio/summarizePortfolio';
import { formatCurrency } from '@/utils/common/formatCurrency';
import styles from '@/components/portfolio/ManagerPortfolioSummary.module.css';

export function ManagerPortfolioSummary({ summary }: { summary: PortfolioSummary }) {
  const healthyPercent = summary.totalBalance > 0 ? (summary.healthyBalance / summary.totalBalance) * 100 : 0;
  const overduePercent = summary.totalBalance > 0 ? 100 - healthyPercent : 0;
  const healthyShare = Math.round(healthyPercent);
  const healthGroups = [
    {
      label: 'Cartera sana',
      clientLabel: 'Clientes sanos',
      balance: summary.healthyBalance,
      clients: summary.healthyCredits,
      percent: healthyPercent,
      share: healthyShare,
      className: styles.healthy,
    },
    {
      label: 'Cartera en mora',
      clientLabel: 'Clientes en mora',
      balance: summary.overdueBalance,
      clients: summary.overdueCredits,
      percent: overduePercent,
      share: summary.totalBalance > 0 ? 100 - healthyShare : 0,
      className: styles.overdue,
    },
  ];

  return (
    <section className={styles.summary} aria-label="Resumen de cartera">
      <dl className={styles.totals}>
        <div>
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
        {healthGroups.map(group => (
          <dl key={group.label} className={group.className}>
            <div>
              <dt>{group.label}</dt>
              <dd className={styles.amount}>{formatCurrency(group.balance)}</dd>
              <dd className={styles.distribution}>
                <span className={styles.track} aria-hidden="true">
                  <span className={styles.fill} style={{ width: `${group.percent}%` }} />
                </span>
                <span className={styles.share}>{group.share}%</span>
              </dd>
            </div>
            <div className={styles.count}>
              <dt>{group.clientLabel}</dt>
              <dd>{group.clients}</dd>
            </div>
          </dl>
        ))}
      </div>
    </section>
  );
}
