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
import { classNames } from '@/utils/common/classNames';
import { getCreditStatus, getDaysOverdue, getPendingAmount } from '@/utils/credits/credit';
import styles from '@/components/portfolio/PortfolioTable.module.css';

interface ManagerFilters {
  advisors: string[];
  banks: string[];
  advisorFilter: string;
  branchFilter: string;
  setAdvisorFilter: (value: string) => void;
  setBranchFilter: (value: string) => void;
}

interface PortfolioTableProps {
  credits: Credit[];
  totalCount: number;
  today: string;
  managerFilters?: ManagerFilters;
  lastPaymentDates: ReadonlyMap<string, string>;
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
  managerFilters,
  lastPaymentDates,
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
        description={managerFilters ? undefined : `Vista de cartera al ${formatLongDate(today)}`}
      />

      <div className={classNames(styles.toolbar, managerFilters && styles.managerToolbar)}>
        <SearchFieldCommon
          label="Buscar cliente o folio"
          placeholder={managerFilters ? 'Cliente o folio…' : 'Buscar cliente o folio…'}
          value={searchQuery}
          onChange={onSearchChange}
        />
        <select
          className={styles.filterSelect}
          name="estado"
          aria-label="Filtrar por estado"
          value={statusFilter}
          onChange={event => onStatusChange(event.target.value as CreditStatusFilter)}
        >
          <option value="">{managerFilters ? 'Estados: todos' : 'Todos los estados'}</option>
          {STATUS_OPTIONS.map(status => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        {managerFilters && (
          <>
            <select
              className={styles.filterSelect}
              name="asesor"
              aria-label="Filtrar por asesor"
              value={managerFilters.advisorFilter}
              onChange={event => managerFilters.setAdvisorFilter(event.target.value)}
            >
              <option value="">Asesores: todos</option>
              {managerFilters.advisors.map(advisor => <option key={advisor}>{advisor}</option>)}
            </select>
            <select
              className={styles.filterSelect}
              name="sucursal"
              aria-label="Filtrar por sucursal"
              value={managerFilters.branchFilter}
              onChange={event => managerFilters.setBranchFilter(event.target.value)}
            >
              <option value="">Sucursales: todas</option>
              {managerFilters.banks.map(bank => <option key={bank}>{bank}</option>)}
            </select>
          </>
        )}
      </div>

      <TableCommon
        label="Créditos de clientes"
        className={managerFilters ? styles.managerTable : undefined}
        isEmpty={credits.length === 0}
        emptyMessage="No hay créditos que coincidan con la búsqueda o el filtro."
        footer={`Mostrando ${credits.length} de ${totalCount} créditos`}
        header={
          <tr>
            <th scope="col">Cliente</th>
            <th scope="col">{managerFilters ? 'Asesor' : 'Producto'}</th>
            <th scope="col">{managerFilters ? 'Fecha de pago' : 'Próximo pago'}</th>
            {managerFilters && <>
              <th scope="col" className={styles.amount}>Días de atraso</th>
              <th scope="col" className={styles.amount}>N.º de pago</th>
            </>}
            <th scope="col" className={managerFilters ? styles.amount : undefined}>Cuota</th>
            <th scope="col" className={managerFilters ? styles.amount : undefined}>Saldo</th>
            <th scope="col">Estado</th>
            <th scope="col">Acción</th>
          </tr>
        }
      >
        {credits.map(credit => {
          const status = getCreditStatus(credit, today);
          const hasPendingBalance = credit.balance > 0;
          const daysOverdue = getDaysOverdue(credit, today);
          const lastPaymentDate = lastPaymentDates.get(credit.id);

          return (
            <tr key={credit.id}>
              <td>
                <PersonCellCommon
                  name={credit.name}
                  showInitials={!managerFilters}
                  meta={managerFilters
                    ? `${credit.id} · ${credit.bank ?? 'Sin sucursal'} · ${credit.product}`
                    : credit.id}
                />
              </td>
              <td data-label={managerFilters ? 'Asesor' : 'Producto'}>
                {managerFilters ? credit.promoter ?? 'Sin asesor' : credit.product}
              </td>
              <td data-label={managerFilters ? 'Fecha de pago' : 'Próximo pago'} className={tableStyles.numeric}>
                {hasPendingBalance && credit.dueDate ? (
                  <time dateTime={credit.dueDate}>{formatShortDate(credit.dueDate)}</time>
                ) : '—'}
                {managerFilters && lastPaymentDate && (
                  <span className={tableStyles.cellMuted}>
                    Último: <time dateTime={lastPaymentDate}>{formatShortDate(lastPaymentDate)}</time>
                  </span>
                )}
              </td>
              {managerFilters && <>
                <td data-label="Días de atraso" className={classNames(tableStyles.numeric, styles.amount)}>
                  <span className={(daysOverdue ?? 0) > 0 ? styles.late : undefined}>{daysOverdue ?? '—'}</span>
                </td>
                <td data-label="N.º de pago" className={classNames(tableStyles.numeric, styles.amount)}>
                  {credit.paymentNumber ?? '—'}
                </td>
              </>}
              <td data-label="Cuota" className={classNames(tableStyles.numeric, managerFilters && styles.amount)}>
                {formatCurrency(getPendingAmount(credit))}
              </td>
              <td data-label="Saldo" className={classNames(tableStyles.numeric, managerFilters && styles.amount)}>
                <span className={tableStyles.cellMain}>{formatCurrency(credit.balance)}</span>
              </td>
              <td data-label={managerFilters ? undefined : 'Estado'} className={managerFilters ? styles.statusCell : undefined}>
                <CreditStatusBadge status={status} />
              </td>
              <td className={managerFilters ? styles.actionCell : undefined}>
                {hasPendingBalance && (
                  <ButtonCommon
                    variant="ghost"
                    size="small"
                    icon={managerFilters ? undefined : 'arrow'}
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
