'use client';

import { useState } from 'react';
import type { Credit, CreditStatusFilter } from '@/types/credit';
import { ButtonCommon } from '@/components/common/ButtonCommon';
import { PanelCommon, PanelHeaderCommon } from '@/components/common/PanelCommon';
import { PersonCellCommon } from '@/components/common/PersonCellCommon';
import { SearchFieldCommon } from '@/components/common/SearchFieldCommon';
import { TableCommon } from '@/components/common/TableCommon';
import tableStyles from '@/components/common/TableCommon.module.css';
import { CreditStatusBadge } from '@/components/credits/CreditStatusBadge';
import { CreditDetailDialog } from '@/components/portfolio/CreditDetailDialog';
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
  const [detailId, setDetailId] = useState<string | null>(null);
  const detailCredit = credits.find(credit => credit.id === detailId);
  const paymentLabel = managerFilters ? 'Pago moda' : 'Cuota';
  const balanceLabel = managerFilters ? 'Cartera actual' : 'Saldo';

  return (
    <PanelCommon aria-label="Créditos de clientes" className={managerFilters ? styles.managerPanel : undefined}>
      {managerFilters ? <h1 className={styles.visuallyHidden}>Cartera de créditos</h1> : <PanelHeaderCommon
        title="Créditos de clientes"
        description={`Vista de cartera al ${formatLongDate(today)}`}
      />}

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
              aria-label="Filtrar por ejecutivo"
              value={managerFilters.advisorFilter}
              onChange={event => managerFilters.setAdvisorFilter(event.target.value)}
            >
              <option value="">Ejecutivos: todos</option>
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
        scrollable={Boolean(managerFilters)}
        isEmpty={credits.length === 0}
        emptyMessage="No hay créditos que coincidan con la búsqueda o el filtro."
        footer={`Mostrando ${credits.length} de ${totalCount} créditos`}
        header={
          <tr>
            <th scope="col">Cliente</th>
            {managerFilters && <th scope="col" className={styles.executiveColumn}>Ejecutivo</th>}
            <th scope="col" className={managerFilters ? styles.productColumn : undefined}>Producto</th>
            {managerFilters && <th scope="col" className={styles.countColumn}>Plazo</th>}
            <th scope="col" className={managerFilters ? styles.dateColumn : undefined}>
              {managerFilters ? 'Fecha de pago' : 'Próximo pago'}
            </th>
            {managerFilters && <>
              <th scope="col" className={styles.countColumn}>N.º de pago</th>
              <th scope="col" className={styles.countColumn}>Días de atraso</th>
            </>}
            <th scope="col" className={managerFilters ? styles.amount : undefined}>{paymentLabel}</th>
            <th scope="col" className={managerFilters ? styles.amount : undefined}>{balanceLabel}</th>
            {!managerFilters && <th scope="col">Estado</th>}
            {!managerFilters && <th scope="col">Acción</th>}
          </tr>
        }
      >
        {credits.map(credit => {
          const status = getCreditStatus(credit, today);
          const hasPendingBalance = credit.balance > 0;
          const daysOverdue = getDaysOverdue(credit, today);

          return (
            <tr key={credit.id}>
              <td>
                {managerFilters ? (
                  <button
                    type="button"
                    className={styles.rowButton}
                    aria-haspopup="dialog"
                    title={STATUS_LABELS[status]}
                    onClick={() => setDetailId(credit.id)}
                  >
                    <CreditStatusBadge status={status} variant="dot" className={styles.rowStatus} />
                    <span className={styles.clientInfo}>
                      <span className={tableStyles.cellMain}>{credit.name}</span>
                      <span className={tableStyles.cellMuted}>
                        {credit.id} · {credit.bank ?? 'Sin sucursal'}
                      </span>
                    </span>
                  </button>
                ) : <PersonCellCommon name={credit.name} meta={credit.id} />}
              </td>
              {managerFilters && <td data-label="Ejecutivo">{credit.promoter ?? 'Sin asignar'}</td>}
              <td data-label="Producto">{credit.product}</td>
              {managerFilters && (
                <td data-label="Plazo" className={tableStyles.numeric}>
                  {credit.term == null ? '—' : `${credit.term} pagos`}
                </td>
              )}
              <td data-label={managerFilters ? 'Fecha de pago' : 'Próximo pago'} className={tableStyles.numeric}>
                {hasPendingBalance && credit.dueDate ? (
                  <time dateTime={credit.dueDate}>{formatShortDate(credit.dueDate)}</time>
                ) : '—'}
              </td>
              {managerFilters && <>
                <td data-label="N.º de pago" className={tableStyles.numeric}>{credit.paymentNumber ?? '—'}</td>
                <td data-label="Días de atraso" className={classNames(tableStyles.numeric, (daysOverdue ?? 0) > 0 && styles.overdue)}>
                  {daysOverdue ?? '—'}
                </td>
              </>}
              <td data-label={paymentLabel} className={classNames(tableStyles.numeric, managerFilters && styles.amount)}>
                {formatCurrency(getPendingAmount(credit))}
              </td>
              <td data-label={balanceLabel} className={classNames(tableStyles.numeric, managerFilters && styles.amount)}>
                <span className={tableStyles.cellMain}>{formatCurrency(credit.balance)}</span>
              </td>
              {!managerFilters && <td data-label="Estado">
                <CreditStatusBadge status={status} />
              </td>}
              {!managerFilters && <td>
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
              </td>}
            </tr>
          );
        })}
      </TableCommon>
      {managerFilters && (
        <CreditDetailDialog
          credit={detailCredit}
          today={today}
          lastPaymentDate={detailId ? lastPaymentDates.get(detailId) : undefined}
          onClose={() => setDetailId(null)}
          onCollect={onCollect}
        />
      )}
    </PanelCommon>
  );
}
