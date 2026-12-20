'use client';

import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import { PageHeaderCommon } from '@/components/common/PageHeaderCommon';
import { ClientsTable } from '@/components/clients/ClientsTable';
import { useClientSearch } from '@/hooks/clients/useClientSearch';
import { useCreditApp } from '@/hooks/common/useCreditApp';

export function ClientsView() {
  const { clients, role } = useCreditApp();
  const { searchQuery, setSearchQuery } = useClientSearch();

  return (
    <>
      {role.scope.type !== 'all' && (
        <PageHeaderCommon
          title="Clientes"
          description={`${role.scope.promoterName}, banco ${role.scope.bank}.`}
          actions={
            role.can.createClient ? (
              <ButtonLinkCommon href="/clients/new" variant="primary" icon="plus">
                Capturar cliente
              </ButtonLinkCommon>
            ) : undefined
          }
        />
      )}
      <ClientsTable clients={clients} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
    </>
  );
}
