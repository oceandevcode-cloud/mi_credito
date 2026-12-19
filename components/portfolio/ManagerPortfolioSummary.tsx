import type { PortfolioSummary } from '@/utils/portfolio/summarizePortfolio';
import { formatCurrency } from '@/utils/common/formatCurrency';
import { IconCommon } from '@/components/common/IconCommon';
import styles from '@/components/portfolio/ManagerPortfolioSummary.module.css';

export function ManagerPortfolioSummary({ summary }: { summary: PortfolioSummary }) {
  const healthyPercent = summary.totalBalance > 0 ? (summary.healthyBalance / summary.totalBalance) * 100 : 0;
  const overduePercent = summary.totalBalance > 0 ? 100 - healthyPercent : 0;
  const healthyShare = Math.round(healthyPercent);
  const activeClients = summary.totalCredits - summary.settledCredits;
  const healthGroups = [
    {
      label: 'Cartera sana',
      balance: summary.healthyBalance,
      clients: summary.healthyCredits,
      percent: healthyPercent,
      share: healthyShare,
      className: styles.healthy,
    },
    {
      label: 'Cartera en mora',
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
        <div className={styles.total}>
          <dt className={styles.metricLabel}><IconCommon name="portfolio" size={15} /> Cartera total</dt>
          <dd className={styles.amount}>{formatCurrency(summary.totalBalance)}</dd>
          <dd className={styles.note}>{activeClients} {activeClients === 1 ? 'cliente activo' : 'clientes activos'}</dd>
          <dd className={styles.composition} aria-hidden="true">
            <span className={styles.healthyFill} style={{ width: `${healthyPercent}%` }} />
            <span className={styles.overdueFill} style={{ width: `${overduePercent}%` }} />
          </dd>
        </div>
        <div className={styles.pending}>
          <dt className={styles.metricLabel}><IconCommon name="clock" size={15} /> Pagos pendientes</dt>
          <dd className={styles.amount}>{formatCurrency(summary.amountDueNow)}</dd>
          <dd className={styles.note}>Vencidos y de hoy</dd>
        </div>
      </dl>
      <div className={styles.health}>
        {healthGroups.map(group => (
          <dl key={group.label} className={group.className}>
            <div>
              <dt className={styles.metricLabel}><span className={styles.dot} aria-hidden="true" />{group.label}</dt>
              <dd className={styles.amount}>{formatCurrency(group.balance)}</dd>
              <dd className={styles.distribution}>
                <span>{group.clients} {group.clients === 1 ? 'cliente' : 'clientes'}</span>
                <span className={styles.share}>{group.share}%</span>
              </dd>
              <dd className={styles.track} aria-hidden="true">
                <span className={styles.fill} style={{ width: `${group.percent}%` }} />
              </dd>
            </div>
          </dl>
        ))}
      </div>
    </section>
  );
}
