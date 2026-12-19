'use client';

import type { Credit } from '@/types/credit';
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
}

export function ClientsTable({ clients, searchQuery, onSearchChange }: ClientsTableProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleClients = clients.filter(client =>
    [client.name, client.id, client.promoter ?? '', client.bank ?? '', client.phone ?? ''].some(value =>
      value.toLowerCase().includes(normalizedQuery),
    ),
  );

  return (
    <PanelCommon aria-label="Directorio de clientes">
      <PanelHeaderCommon
        title="Directorio de clientes"
        description={`${clients.length} ${clients.length === 1 ? 'cliente registrado' : 'clientes registrados'} en tu alcance`}
      />

      <div className={styles.toolbar}>
        <SearchFieldCommon
          label="Buscar en el directorio"
          placeholder="Nombre, folio, promotor o banco…"
          value={searchQuery}
          onChange={onSearchChange}
        />
      </div>

      <TableCommon
        label="Directorio de clientes"
        isEmpty={visibleClients.length === 0}
        emptyMessage="No hay clientes que coincidan con la búsqueda."
        footer={`Mostrando ${visibleClients.length} de ${clients.length} clientes`}
        header={
          <tr>
            <th scope="col">Cliente</th>
            <th scope="col">Teléfono</th>
            <th scope="col">Banco</th>
            <th scope="col">Promotor</th>
            <th scope="col">Producto</th>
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
            <td data-label="Banco">{client.bank ?? 'Sin banco'}</td>
            <td data-label="Promotor">{client.promoter ?? 'Sin promotor'}</td>
            <td data-label="Producto">{client.product}</td>
            <td data-label="Estado del crédito">
              <ClientStatusBadge credit={client} />
            </td>
          </tr>
        ))}
      </TableCommon>
    </PanelCommon>
  );
}
