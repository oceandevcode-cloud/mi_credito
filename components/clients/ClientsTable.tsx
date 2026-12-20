'use client';

import { useState } from 'react';
import type { Credit } from '@/types/credit';
import { classNames } from '@/utils/common/classNames';
import { getInitials } from '@/utils/common/getInitials';
import { PanelCommon } from '@/components/common/PanelCommon';
import { SearchFieldCommon } from '@/components/common/SearchFieldCommon';
import { TableCommon } from '@/components/common/TableCommon';
import tableStyles from '@/components/common/TableCommon.module.css';
import { ClientDetailDialog } from '@/components/clients/ClientDetailDialog';
import { ClientStatusBadge } from '@/components/clients/ClientStatusBadge';
import { PortfolioSelectFilter } from '@/components/portfolio/PortfolioSelectFilter';
import { CLIENT_STATUS_LABELS, CLIENT_STATUS_OPTIONS, type ClientStatus } from '@/constants/clients/clientStatus';
import styles from '@/components/clients/ClientsTable.module.css';

export interface ClientFilters {
  advisors: string[];
  branches: string[];
  products: string[];
  statusFilter: ClientStatus | '';
  advisorFilter: string;
  branchFilter: string;
  productFilter: string;
  onStatusChange: (value: ClientStatus | '') => void;
  onAdvisorChange: (value: string) => void;
  onBranchChange: (value: string) => void;
  onProductChange: (value: string) => void;
}

interface ClientsTableProps {
  clients: Credit[];
  totalCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  managerView?: boolean;
  filters?: ClientFilters;
}

export function ClientsTable({
  clients,
  totalCount,
  searchQuery,
  onSearchChange,
  managerView = false,
  filters,
}: ClientsTableProps) {
  const [detailId, setDetailId] = useState<string | null>(null);
  const detailClient = clients.find(client => client.id === detailId);

  return (
    <PanelCommon aria-label="Clientes" className={managerView ? styles.managerPanel : undefined}>
      <div className={classNames(styles.toolbar, managerView && styles.managerToolbar)}>
        <SearchFieldCommon
          label="Buscar cliente o folio"
          placeholder="Cliente o folio…"
          value={searchQuery}
          onChange={onSearchChange}
          className={managerView ? styles.managerSearch : undefined}
        />
        {managerView && filters && (
          <>
            <PortfolioSelectFilter
              name="estado"
              label="Estado"
              value={filters.statusFilter}
              onChange={value => filters.onStatusChange(value as ClientStatus | '')}
            >
              {CLIENT_STATUS_OPTIONS.map(status => (
                <option key={status} value={status}>
                  {CLIENT_STATUS_LABELS[status]}
                </option>
              ))}
            </PortfolioSelectFilter>
            <PortfolioSelectFilter
              name="ejecutivo"
              label="Ejecutivo"
              value={filters.advisorFilter}
              onChange={filters.onAdvisorChange}
            >
              {filters.advisors.map(advisor => <option key={advisor}>{advisor}</option>)}
            </PortfolioSelectFilter>
            <PortfolioSelectFilter
              name="sucursal"
              label="Sucursal"
              value={filters.branchFilter}
              onChange={filters.onBranchChange}
            >
              {filters.branches.map(branch => <option key={branch}>{branch}</option>)}
            </PortfolioSelectFilter>
            <PortfolioSelectFilter
              name="producto"
              label="Producto"
              value={filters.productFilter}
              onChange={filters.onProductChange}
            >
              {filters.products.map(product => <option key={product}>{product}</option>)}
            </PortfolioSelectFilter>
          </>
        )}
      </div>

      <TableCommon
        label="Clientes"
        scrollable={managerView}
        className={classNames(styles.clientsTable, managerView && styles.managerTable)}
        isEmpty={clients.length === 0}
        emptyMessage="No hay clientes que coincidan con la búsqueda o los filtros."
        footer={`Mostrando ${clients.length} de ${totalCount} clientes`}
        header={
          <tr>
            <th scope="col">Cliente</th>
            <th scope="col">Teléfono</th>
            <th scope="col">{managerView ? 'Sucursal' : 'Banco'}</th>
            <th scope="col">Ejecutivo</th>
            <th scope="col">Producto</th>
            {managerView && <th scope="col">Plazo</th>}
            <th scope="col">Estado</th>
          </tr>
        }
      >
        {clients.map(client => (
          <tr key={client.id}>
            <td>
              <button
                type="button"
                className={styles.rowButton}
                aria-haspopup="dialog"
                title="Ver datos del cliente"
                onClick={() => setDetailId(client.id)}
              >
                <span className={styles.initials} aria-hidden="true">{getInitials(client.name)}</span>
                <span className={styles.clientInfo}>
                  <span className={tableStyles.cellMain}>{client.name}</span>
                  <small className={tableStyles.cellMuted}>{client.id}</small>
                </span>
              </button>
            </td>
            <td data-label="Teléfono">{client.phone ?? 'Sin registro'}</td>
            <td data-label={managerView ? 'Sucursal' : 'Banco'}>{client.bank ?? 'Sin banco'}</td>
            <td data-label="Ejecutivo">{client.promoter ?? 'Sin ejecutivo'}</td>
            <td data-label="Producto">{client.product}</td>
            {managerView && (
              <td data-label="Plazo" className={tableStyles.numeric}>
                {client.term ?? '—'}
              </td>
            )}
            <td data-label="Estado">
              <ClientStatusBadge credit={client} />
            </td>
          </tr>
        ))}
      </TableCommon>
      <ClientDetailDialog client={detailClient} onClose={() => setDetailId(null)} />
    </PanelCommon>
  );
}
