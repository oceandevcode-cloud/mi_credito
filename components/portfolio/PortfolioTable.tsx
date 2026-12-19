'use client';

import type { Credit, CreditStatusFilter } from '@/types/credit';
import { ButtonCommon } from '@/components/common/ButtonCommon';
import { PanelCommon, PanelHeaderCommon } from '@/components/common/PanelCommon';
import { PersonCellCommon } from '@/components/common/PersonCellCommon';
import { SearchFieldCommon } from '@/components/common/SearchFieldCommon';
import { TableCommon } from '@/components/common/TableCommon';
import tableStyles from '@/components/common/TableCommon.module.css';
import { CreditStatusBadge } from '@/components/credits/CreditStatusBadge';
import { STATUS_LABELS, STATUS_OPTIONS } from '@/constants/credits/creditStatus';
import { formatCurrency } from '@/utils/common/formatCurrency';
import { formatLongDate, formatShortDate } from '@/utils/common/formatDate';
import { getCreditStatus, getPendingAmount } from '@/utils/credits/credit';
import styles from '@/components/portfolio/PortfolioTable.module.css';

interface PortfolioTableProps {
  credits: Credit[];
  totalCount: number;
  today: string;
  showBank: boolean;
  searchQuery: string;
  statusFilter: CreditStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: CreditStatusFilter) => void;
  onCollect: (credit: Credit) => void;
}

export function PortfolioTable({
  credits,
  totalCount,
  today,
  showBank,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onCollect,
}: PortfolioTableProps) {
  return (
    <PanelCommon aria-label="Créditos de clientes">
      <PanelHeaderCommon
        title="Créditos de clientes"
        description={`Vista de cartera al ${formatLongDate(today)}`}
      />

      <div className={styles.toolbar}>
        <SearchFieldCommon
          label="Buscar cliente o folio"
          placeholder="Buscar cliente o folio…"
          value={searchQuery}
          onChange={onSearchChange}
        />
        <select
          className={styles.filterSelect}
          aria-label="Filtrar por estado"
          value={statusFilter}
          onChange={event => onStatusChange(event.target.value as CreditStatusFilter)}
        >
          <option value="">Todos los estados</option>
          {STATUS_OPTIONS.map(status => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <TableCommon
        label="Créditos de clientes"
        isEmpty={credits.length === 0}
        emptyMessage="No hay créditos que coincidan con la búsqueda o el filtro."
        footer={`Mostrando ${credits.length} de ${totalCount} créditos`}
        header={
          <tr>
            <th scope="col">Cliente</th>
            <th scope="col">Producto</th>
            <th scope="col">Próximo pago</th>
            <th scope="col">Cuota</th>
            <th scope="col">Saldo</th>
            <th scope="col">Estado</th>
            <th scope="col">Acción</th>
          </tr>
        }
      >
        {credits.map(credit => {
          const status = getCreditStatus(credit, today);
          const hasPendingBalance = credit.balance > 0;

          return (
            <tr key={credit.id}>
              <td>
                <PersonCellCommon
                  name={credit.name}
                  meta={showBank ? `${credit.id} · ${credit.bank ?? 'Sin banco'}` : credit.id}
                />
              </td>
              <td data-label="Producto">{credit.product}</td>
              <td data-label="Próximo pago" className={tableStyles.numeric}>
                {hasPendingBalance && credit.dueDate ? formatShortDate(credit.dueDate) : '—'}
              </td>
              <td data-label="Cuota" className={tableStyles.numeric}>
                {formatCurrency(getPendingAmount(credit))}
              </td>
              <td data-label="Saldo" className={tableStyles.numeric}>
                <span className={tableStyles.cellMain}>{formatCurrency(credit.balance)}</span>
              </td>
              <td data-label="Estado">
                <CreditStatusBadge status={status} />
              </td>
              <td>
                {hasPendingBalance && (
                  <ButtonCommon
                    variant="ghost"
                    size="small"
                    icon="arrow"
                    iconPosition="end"
                    aria-label={`Cobrar a ${credit.name}`}
                    onClick={() => onCollect(credit)}
                  >
                    Cobrar
                  </ButtonCommon>
                )}
              </td>
            </tr>
          );
        })}
      </TableCommon>
    </PanelCommon>
  );
}
