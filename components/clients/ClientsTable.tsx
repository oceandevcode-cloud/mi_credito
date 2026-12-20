'use client';

import type { Credit } from '@/types/credit';
import { classNames } from '@/utils/common/classNames';
import { PanelCommon, PanelHeaderCommon } from '@/components/common/PanelCommon';
import { PersonCellCommon } from '@/components/common/PersonCellCommon';
import { SearchFieldCommon } from '@/components/common/SearchFieldCommon';
import { TableCommon } from '@/components/common/TableCommon';
import { ClientStatusBadge } from '@/components/clients/ClientStatusBadge';
import styles from '@/components/clients/ClientsTable.module.css';

interface ClientsTableProps {
  clients: Credit[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  managerView?: boolean;
}

export function ClientsTable({ clients, searchQuery, onSearchChange, managerView = false }: ClientsTableProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleClients = clients.filter(client =>
    [client.name, client.id, client.promoter ?? '', client.bank ?? '', client.phone ?? ''].some(value =>
      value.toLowerCase().includes(normalizedQuery),
    ),
  );

  return (
    <PanelCommon aria-label="Directorio de clientes" className={managerView ? styles.managerPanel : undefined}>
      {managerView ? <h1 className={styles.visuallyHidden}>Directorio de clientes</h1> : (
        <PanelHeaderCommon
          title="Directorio de clientes"
          description={`${clients.length} ${clients.length === 1 ? 'cliente registrado' : 'clientes registrados'} en tu alcance`}
        />
      )}

      <div className={classNames(styles.toolbar, managerView && styles.managerToolbar)}>
        <SearchFieldCommon
          label="Buscar en el directorio"
          placeholder={managerView ? 'Cliente o folio…' : 'Nombre, folio, ejecutivo o banco…'}
          value={searchQuery}
          onChange={onSearchChange}
          className={managerView ? styles.managerSearch : undefined}
        />
      </div>

      <TableCommon
        label="Directorio de clientes"
        scrollable={managerView}
        className={managerView ? styles.managerTable : undefined}
        isEmpty={visibleClients.length === 0}
        emptyMessage="No hay clientes que coincidan con la búsqueda."
        footer={`Mostrando ${visibleClients.length} de ${clients.length} clientes`}
        header={
          <tr>
            <th scope="col">Cliente</th>
            <th scope="col">Teléfono</th>
            <th scope="col">{managerView ? 'Sucursal' : 'Banco'}</th>
            <th scope="col">Ejecutivo</th>
            <th scope="col">Producto</th>
            {managerView && <th scope="col">Plazo</th>}
            <th scope="col">Estado del crédito</th>
          </tr>
        }
      >
        {visibleClients.map(client => (
          <tr key={client.id}>
            <td>
              <PersonCellCommon name={client.name} meta={client.id} />
            </td>
            <td data-label="Teléfono">{client.phone ?? 'Sin registro'}</td>
            <td data-label={managerView ? 'Sucursal' : 'Banco'}>{client.bank ?? 'Sin banco'}</td>
            <td data-label="Ejecutivo">{client.promoter ?? 'Sin ejecutivo'}</td>
            <td data-label="Producto">{client.product}</td>
            {managerView && <td data-label="Plazo">{client.term ?? '—'}</td>}
            <td data-label="Estado del crédito">
              <ClientStatusBadge credit={client} />
            </td>
          </tr>
        ))}
      </TableCommon>
    </PanelCommon>
  );
}
