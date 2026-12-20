'use client';

import { useState } from 'react';
import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import { PageHeaderCommon } from '@/components/common/PageHeaderCommon';
import { ClientsTable, type ClientFilters } from '@/components/clients/ClientsTable';
import { getClientStatus, type ClientStatus } from '@/constants/clients/clientStatus';
import { useClientSearch } from '@/hooks/clients/useClientSearch';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import styles from '@/components/clients/ClientsView.module.css';

function uniqueSorted(values: Array<string | null | undefined>): string[] {
  return Array.from(new Set(values.filter((value): value is string => Boolean(value))))
    .sort((first, second) => first.localeCompare(second, 'es-MX'));
}

export function ClientsView() {
  const { clients, role } = useCreditApp();
  const { searchQuery, setSearchQuery } = useClientSearch();
  const [statusFilter, setStatusFilter] = useState<ClientStatus | ''>('');
  const [advisorFilter, setAdvisorFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [productFilter, setProductFilter] = useState('');

  const isManager = role.scope.type === 'all';
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleClients = clients.filter(client => {
    const matchesQuery = [client.name, client.id, client.phone ?? ''].some(value =>
      value.toLowerCase().includes(normalizedQuery),
    );
    const matchesStatus = !isManager || !statusFilter || getClientStatus(client) === statusFilter;
    const matchesAdvisor = !isManager || !advisorFilter || client.promoter === advisorFilter;
    const matchesBranch = !isManager || !branchFilter || client.bank === branchFilter;
    const matchesProduct = !isManager || !productFilter || client.product === productFilter;
    return matchesQuery && matchesStatus && matchesAdvisor && matchesBranch && matchesProduct;
  });

  const filters: ClientFilters = {
    advisors: uniqueSorted(clients.map(client => client.promoter)),
    branches: uniqueSorted(clients.map(client => client.bank)),
    products: uniqueSorted(clients.map(client => client.product)),
    statusFilter,
    advisorFilter,
    branchFilter,
    productFilter,
    onStatusChange: setStatusFilter,
    onAdvisorChange: setAdvisorFilter,
    onBranchChange: setBranchFilter,
    onProductChange: setProductFilter,
  };

  const registerAction = role.can.createClient ? (
    <ButtonLinkCommon href="/clients/new" variant="primary" icon="plus">
      Registrar cliente
    </ButtonLinkCommon>
  ) : undefined;

  return (
    <>
      {isManager ? (
        <header className={styles.header}>
          <h1 className={styles.title}>Clientes</h1>
          {registerAction}
        </header>
      ) : (
        <PageHeaderCommon
          title="Clientes"
          description={`${role.scope.promoterName}, banco ${role.scope.bank}.`}
          actions={registerAction}
        />
      )}
      <ClientsTable
        clients={visibleClients}
        totalCount={clients.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        managerView={isManager}
        filters={isManager ? filters : undefined}
      />
    </>
  );
}
