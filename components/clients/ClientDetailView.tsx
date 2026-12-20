'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import { IconCommon } from '@/components/common/IconCommon';
import { SearchFieldCommon } from '@/components/common/SearchFieldCommon';
import { ClientCreditHistory } from '@/components/clients/ClientCreditHistory';
import { ClientProfileCard } from '@/components/clients/ClientProfileCard';
import { ClientStatusBadge } from '@/components/clients/ClientStatusBadge';
import { CurrentCreditPanel } from '@/components/clients/CurrentCreditPanel';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import {
  filterDirectoryClients,
  buildDirectorySearch,
  getClientPeers,
  parseDirectoryFilters,
  type ClientPeers,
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

interface ClientPagerProps {
  peers: ClientPeers;
  previousName: string;
  nextName: string;
  directorySearch: string;
}

interface DetailSearchProps {
  directorySearch: string;
}

function DetailSearch({ directorySearch }: DetailSearchProps) {
  const router = useRouter();
  const filters = parseDirectoryFilters(new URLSearchParams(directorySearch));
  const [query, setQuery] = useState(filters.query);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(buildDirectorySearch({ ...filters, query }) || '/clients');
  }

  return (
    <form className={styles.detailSearchForm} onSubmit={handleSubmit} role="search">
      <SearchFieldCommon
        label="Buscar otro cliente"
        placeholder="Buscar otro cliente…"
        value={query}
        onChange={setQuery}
        className={styles.detailSearch}
      />
      <button className={styles.detailSearchButton} type="submit">
        Buscar
      </button>
    </form>
  );
}

function ClientPager({ peers, previousName, nextName, directorySearch }: ClientPagerProps) {
  if (peers.total === 0) return null;

  return (
    <nav className={styles.pager} aria-label="Cambiar de cliente">
      {peers.previousId ? (
        <Link
          href={`/clients/${peers.previousId}${directorySearch}`}
          className={styles.pagerButton}
          aria-label={`Cliente anterior: ${previousName}`}
          title={`Anterior: ${previousName}`}
        >
          <IconCommon name="arrowLeft" size={16} />
          <span className={styles.pagerLabel}>Anterior</span>
        </Link>
      ) : (
        <span className={styles.pagerButtonDisabled} aria-hidden="true">
          <IconCommon name="arrowLeft" size={16} />
          <span className={styles.pagerLabel}>Anterior</span>
        </span>
      )}
      <span className={styles.pagerCount} title={`Cliente ${peers.position + 1} de ${peers.total}`}>
        {peers.position + 1} de {peers.total}
      </span>
      {peers.nextId ? (
        <Link
          href={`/clients/${peers.nextId}${directorySearch}`}
          className={styles.pagerButton}
          aria-label={`Siguiente cliente: ${nextName}`}
          title={`Siguiente: ${nextName}`}
        >
          <span className={styles.pagerLabel}>Siguiente</span>
          <IconCommon name="arrow" size={16} />
        </Link>
      ) : (
        <span className={styles.pagerButtonDisabled} aria-hidden="true">
          <span className={styles.pagerLabel}>Siguiente</span>
          <IconCommon name="arrow" size={16} />
        </span>
      )}
    </nav>
  );
}

export function ClientDetailView({ clientId, directorySearch = '' }: ClientDetailViewProps) {
  const { clients, payments, today, products, holidays, role, openPaymentDialog } = useCreditApp();
  const selected = clients.find(credit => credit.id === clientId);

  const directoryFilters = parseDirectoryFilters(new URLSearchParams(directorySearch));
  const visibleClients = filterDirectoryClients(clients, directoryFilters, role.scope.type === 'all');
  const peers = selected
    ? getClientPeers(clients, visibleClients, selected.id)
    : { position: -1, total: 0, previousId: null, nextId: null };

  const related = selected ? getClientCredits(selected, clients) : [];
  const currentCredit = pickCurrentCredit(related);
  const creditHistory = currentCredit ? sortClientCredits(related, currentCredit.id) : [];
  const clientPayments = getPaymentsForCredits(creditHistory, payments);
  const currentPayments = currentCredit
    ? clientPayments.filter(payment => payment.creditId === currentCredit.id)
    : [];

  const clientName = (id: string | null): string => {
    if (!id) return '';
    const credit = clients.find(candidate => candidate.id === id);
    if (!credit) return '';
    return pickCurrentCredit(getClientCredits(credit, clients))?.name ?? credit.name;
  };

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
        <DetailSearch directorySearch={directorySearch} />
        {selected && currentCredit && (
          <ClientPager
            peers={peers}
            previousName={clientName(peers.previousId)}
            nextName={clientName(peers.nextId)}
            directorySearch={directorySearch}
          />
        )}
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
