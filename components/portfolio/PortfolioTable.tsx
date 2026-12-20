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
import { PortfolioSelectFilter } from '@/components/portfolio/PortfolioSelectFilter';
import { STATUS_LABELS, STATUS_OPTIONS } from '@/constants/credits/creditStatus';
import { formatCurrency } from '@/utils/common/formatCurrency';
import { formatLongDate, formatNumericDate, formatShortDate } from '@/utils/common/formatDate';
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
  getEndDate: (credit: Credit) => string | null;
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
  getEndDate,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onCollect,
}: PortfolioTableProps) {
  const [detailId, setDetailId] = useState<string | null>(null);
  const detailCredit = credits.find(credit => credit.id === detailId);
  const paymentLabel = 'Pago moda';
  const balanceLabel = 'Cartera actual';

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
          className={managerFilters ? styles.managerSearch : undefined}
        />
        <PortfolioSelectFilter
          name="estado"
          label="Estatus"
          value={statusFilter}
          onChange={value => onStatusChange(STATUS_OPTIONS.find(status => status === value) ?? '')}
        >
          {STATUS_OPTIONS.map(status => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </PortfolioSelectFilter>
        {managerFilters && (
          <>
            <PortfolioSelectFilter
              name="asesor"
              label="Ejecutivo"
              value={managerFilters.advisorFilter}
              onChange={managerFilters.setAdvisorFilter}
            >
              {managerFilters.advisors.map(advisor => <option key={advisor}>{advisor}</option>)}
            </PortfolioSelectFilter>
            <PortfolioSelectFilter
              name="sucursal"
              label="Sucursal"
              value={managerFilters.branchFilter}
              onChange={managerFilters.setBranchFilter}
            >
              {managerFilters.banks.map(bank => <option key={bank}>{bank}</option>)}
            </PortfolioSelectFilter>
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
            {managerFilters && <th scope="col">Ejecutivo</th>}
            {managerFilters && <th scope="col">Sucursal</th>}
            <th scope="col">Producto</th>
            {managerFilters && <th scope="col">Plazo</th>}
            {managerFilters && <th scope="col">Inicio / Fin</th>}
            <th scope="col">
              {managerFilters ? 'Fecha de pago' : 'Próximo pago'}
            </th>
            {managerFilters && <>
              <th scope="col">N.º de pago</th>
              <th scope="col">Días de atraso</th>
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
          const endDate = managerFilters ? getEndDate(credit) : null;

          return (
            <tr key={credit.id} data-overdue={managerFilters && status === 'overdue' ? true : undefined}>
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
                      <small className={tableStyles.cellMuted}>{credit.id}</small>
                    </span>
                  </button>
                ) : <PersonCellCommon name={credit.name} meta={credit.id} />}
              </td>
              {managerFilters && <td data-label="Ejecutivo">{credit.promoter ?? 'Sin asignar'}</td>}
              {managerFilters && <td data-label="Sucursal">{credit.bank ?? 'Sin asignar'}</td>}
              <td data-label="Producto">{credit.product}</td>
              {managerFilters && (
                <td data-label="Plazo" className={tableStyles.numeric}>
                  {credit.term ?? '—'}
                </td>
              )}
              {managerFilters && (
                <td data-label="Inicio / Fin" className={classNames(tableStyles.numeric, styles.termDates)}>
                  {credit.startDate ? <time dateTime={credit.startDate}>{formatNumericDate(credit.startDate)}</time> : <span>—</span>}
                  <span className={styles.endDate}>
                    {endDate ? (
                      <>
                        <span className={styles.dateArrow} aria-hidden="true">→</span>
                        <time dateTime={endDate}>{formatNumericDate(endDate)}</time>
                      </>
                    ) : '—'}
                  </span>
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
          endDate={detailCredit ? getEndDate(detailCredit) : null}
          onClose={() => setDetailId(null)}
          onCollect={onCollect}
        />
      )}
    </PanelCommon>
  );
}
