'use client';

import { useRouter } from 'next/navigation';
import { useState, type FocusEvent, type FormEvent } from 'react';
import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import { SearchFieldCommon } from '@/components/common/SearchFieldCommon';
import { ClientCreditHistory } from '@/components/clients/ClientCreditHistory';
import { ClientProfileCard } from '@/components/clients/ClientProfileCard';
import { ClientStatusBadge } from '@/components/clients/ClientStatusBadge';
import { CurrentCreditPanel } from '@/components/clients/CurrentCreditPanel';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import {
  filterDirectoryClients,
  buildDirectorySearch,
  parseDirectoryFilters,
} from '@/utils/clients/clientDirectory';
import {
  getClientCredits,
  getPaymentsForCredits,
  pickCurrentCredit,
  sortClientCredits,
} from '@/utils/clients/clientDetail';
import { getInitials } from '@/utils/common/getInitials';
import styles from '@/components/clients/ClientDetail.module.css';

interface ClientDetailViewProps {
  clientId: string;
  /** Normalized directory query (`?q=...&ejecutivo=...`) carried from the clients table. */
  directorySearch?: string;
}

interface DetailSearchProps {
  directorySearch: string;
  clients: ReturnType<typeof useCreditApp>['clients'];
  managerView: boolean;
}

function DetailSearch({ directorySearch, clients, managerView }: DetailSearchProps) {
  const router = useRouter();
  const filters = parseDirectoryFilters(new URLSearchParams(directorySearch));
  const [query, setQuery] = useState(filters.query);
  const [isOpen, setIsOpen] = useState(false);
  const directoryClients = filterDirectoryClients(clients, { ...filters, query: '' }, managerView);
  const matches = filterDirectoryClients(directoryClients, { ...filters, query }, managerView).slice(0, 7);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim()) return;
    if (matches[0]) {
      router.push(`/clients/${matches[0].id}${buildDirectorySearch({ ...filters, query })}`);
      setIsOpen(false);
      return;
    }
    router.push(buildDirectorySearch({ ...filters, query }) || '/clients');
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOpen(false);
  }

  function selectClient(id: string) {
    router.push(`/clients/${id}${buildDirectorySearch({ ...filters, query })}`);
    setIsOpen(false);
  }

  return (
    <form
      className={styles.detailSearchForm}
      onSubmit={handleSubmit}
      onFocus={() => setIsOpen(true)}
      onBlur={handleBlur}
      role="search"
    >
      <SearchFieldCommon
        label="Buscar otro cliente"
        placeholder="Buscar otro cliente…"
        value={query}
        onChange={setQuery}
        className={styles.detailSearch}
      />
      {isOpen && query.trim() && (
        <div className={styles.searchResults} role="listbox" aria-label="Clientes encontrados">
          <div className={styles.searchResultsHeader}>
            <span>Clientes encontrados</span>
            {matches.length > 0 && <small>{matches.length} resultado{matches.length === 1 ? '' : 's'}</small>}
          </div>
          {matches.length > 0 ? matches.map(client => (
              <button
                key={client.id}
                className={styles.searchResult}
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={event => event.preventDefault()}
                onClick={() => selectClient(client.id)}
              >
                <span className={styles.searchResultInitials} aria-hidden="true">
                  {getInitials(client.name)}
                </span>
                <span className={styles.searchResultInfo}>
                  <strong>{client.name}</strong>
                  <small>{client.id} · {client.phone ?? 'Sin teléfono'}</small>
                </span>
                <span className={styles.searchResultMeta}>
                  <span>{client.bank ?? 'Sin sucursal'}</span>
                  <span>{client.product} · {client.promoter ?? 'Sin ejecutivo'}</span>
                </span>
                <ClientStatusBadge credit={client} />
              </button>
            )) : (
              <p className={styles.searchEmpty}>No encontramos clientes con ese dato.</p>
            )}
        </div>
      )}
    </form>
  );
}

export function ClientDetailView({ clientId, directorySearch = '' }: ClientDetailViewProps) {
  const { clients, payments, today, products, holidays, role, openPaymentDialog } = useCreditApp();
  const selected = clients.find(credit => credit.id === clientId);

  const related = selected ? getClientCredits(selected, clients) : [];
  const currentCredit = pickCurrentCredit(related);
  const creditHistory = currentCredit ? sortClientCredits(related, currentCredit.id) : [];
  const clientPayments = getPaymentsForCredits(creditHistory, payments);
  const currentPayments = currentCredit
    ? clientPayments.filter(payment => payment.creditId === currentCredit.id)
    : [];

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <ButtonLinkCommon
          href={`/clients${directorySearch}`}
          variant="ghost"
          size="small"
          icon="arrowLeft"
          className={styles.back}
        >
          Volver a clientes
        </ButtonLinkCommon>
        <DetailSearch
          directorySearch={directorySearch}
          clients={clients}
          managerView={role.scope.type === 'all'}
        />
      </div>

      {selected && currentCredit ? (
        <>
          <header className={styles.profile}>
            <span className={styles.avatar} aria-hidden="true">
              {getInitials(currentCredit.name)}
            </span>
            <div className={styles.identity}>
              <div className={styles.nameLine}>
                <h1 className={styles.name}>{currentCredit.name}</h1>
                <ClientStatusBadge credit={currentCredit} />
              </div>
              <dl className={styles.profileMeta}>
                <div>
                  <dt>Folio</dt>
                  <dd>{currentCredit.id}</dd>
                </div>
                <div>
                  <dt>Producto</dt>
                  <dd>{currentCredit.product}</dd>
                </div>
                <div>
                  <dt>Sucursal</dt>
                  <dd>{currentCredit.bank ?? 'Sin asignar'}</dd>
                </div>
                <div>
                  <dt>Ejecutivo</dt>
                  <dd>{currentCredit.promoter ?? 'Sin asignar'}</dd>
                </div>
              </dl>
            </div>
          </header>

          <div className={styles.content}>
            <CurrentCreditPanel
              credit={currentCredit}
              payments={currentPayments}
              today={today}
              products={products}
              holidays={holidays}
              onRegisterPayment={openPaymentDialog}
            />
            <div className={styles.board}>
              <ClientCreditHistory
                credits={creditHistory}
                currentId={currentCredit.id}
                today={today}
                products={products}
                holidays={holidays}
              />
              <ClientProfileCard credit={currentCredit} />
            </div>
          </div>
        </>
      ) : (
        <section className={styles.missing} aria-labelledby="client-missing-title">
          <h1 id="client-missing-title" className={styles.missingTitle}>Cliente no encontrado</h1>
          <p className={styles.missingText}>
            No hay ningún cliente con el folio {clientId} en tu cartera. Revisa el folio o vuelve al directorio de clientes.
          </p>
        </section>
      )}
    </div>
  );
}
