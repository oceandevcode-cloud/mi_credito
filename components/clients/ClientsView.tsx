'use client';

import { PageHeaderCommon } from '@/components/common/PageHeaderCommon';
import { ClientsTable } from '@/components/clients/ClientsTable';
import { useClientSearch } from '@/hooks/clients/useClientSearch';
import { useCreditApp } from '@/hooks/common/useCreditApp';

export function ClientsView() {
  const { clients } = useCreditApp();
  const { searchQuery, setSearchQuery } = useClientSearch();

  return (
    <>
      <PageHeaderCommon
        title="Todos los clientes"
        description="Directorio de clientes de todos los promotores y bancos."
      />
      <ClientsTable clients={clients} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
    </>
  );
}
