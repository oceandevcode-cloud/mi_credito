'use client';

import { PageHeaderCommon } from '@/components/common/PageHeaderCommon';
import { ClientsTable, type ClientFilters } from '@/components/clients/ClientsTable';
import { useClientDirectory } from '@/hooks/clients/useClientDirectory';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import { buildDirectorySearch, filterDirectoryClients } from '@/utils/clients/clientDirectory';
import styles from '@/components/clients/ClientsView.module.css';

function uniqueSorted(values: Array<string | null | undefined>): string[] {
  return Array.from(new Set(values.filter((value): value is string => Boolean(value))))
    .sort((first, second) => first.localeCompare(second, 'es-MX'));
}

export function ClientsView() {
  const { clients, role } = useCreditApp();
  const { filters, setQuery, setStatus, setAdvisor, setBranch, setProduct } = useClientDirectory();

  const isManager = role.scope.type === 'all';
  const visibleClients = filterDirectoryClients(clients, filters, isManager);
  const directorySearch = buildDirectorySearch(filters);

  const tableFilters: ClientFilters = {
    advisors: uniqueSorted(clients.map(client => client.promoter)),
    branches: uniqueSorted(clients.map(client => client.bank)),
    products: uniqueSorted(clients.map(client => client.product)),
    statusFilter: filters.status,
    advisorFilter: filters.advisor,
    branchFilter: filters.branch,
    productFilter: filters.product,
    onStatusChange: setStatus,
    onAdvisorChange: setAdvisor,
    onBranchChange: setBranch,
    onProductChange: setProduct,
  };

  return (
    <>
      {isManager ? (
        <header className={styles.header}>
          <h1 className={styles.title}>Clientes</h1>
        </header>
      ) : (
        <PageHeaderCommon
          title="Clientes"
          description={`${role.scope.promoterName}, banco ${role.scope.bank}.`}
        />
      )}
      <ClientsTable
        clients={visibleClients}
        totalCount={clients.length}
        searchQuery={filters.query}
        onSearchChange={setQuery}
        managerView={isManager}
        filters={isManager ? tableFilters : undefined}
        directorySearch={directorySearch}
      />
    </>
  );
}
