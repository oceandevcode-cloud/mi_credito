'use client';

import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import { ClientCreditHistory } from '@/components/clients/ClientCreditHistory';
import { ClientPaymentHistory } from '@/components/clients/ClientPaymentHistory';
import { ClientProfileCard } from '@/components/clients/ClientProfileCard';
import { ClientStatusBadge } from '@/components/clients/ClientStatusBadge';
import { CurrentCreditPanel } from '@/components/clients/CurrentCreditPanel';
import { useCreditApp } from '@/hooks/common/useCreditApp';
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
}

export function ClientDetailView({ clientId }: ClientDetailViewProps) {
  const { clients, payments, today, products, holidays, openPaymentDialog } = useCreditApp();
  const selected = clients.find(credit => credit.id === clientId);

  const related = selected ? getClientCredits(selected, clients) : [];
  const currentCredit = pickCurrentCredit(related);
  const creditHistory = currentCredit ? sortClientCredits(related, currentCredit.id) : [];
  const clientPayments = getPaymentsForCredits(creditHistory, payments);

  return (
    <div className={styles.page}>
      <ButtonLinkCommon href="/clients" variant="ghost" icon="arrowLeft" className={styles.back}>
        Volver a clientes
      </ButtonLinkCommon>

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
              today={today}
              products={products}
              holidays={holidays}
              onRegisterPayment={openPaymentDialog}
            />
            <div className={styles.columns}>
              <ClientPaymentHistory payments={clientPayments} creditCount={creditHistory.length} />
              <ClientCreditHistory
                credits={creditHistory}
                currentId={currentCredit.id}
                today={today}
                products={products}
                holidays={holidays}
              />
            </div>
            <ClientProfileCard credit={currentCredit} />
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
