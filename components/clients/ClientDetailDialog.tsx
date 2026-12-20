'use client';

import { useEffect, useRef } from 'react';
import { ButtonCommon } from '@/components/common/ButtonCommon';
import { ClientStatusBadge } from '@/components/clients/ClientStatusBadge';
import type { Credit } from '@/types/credit';
import { formatLongDate } from '@/utils/common/formatDate';
import styles from '@/components/clients/ClientDetailDialog.module.css';

interface ClientDetailDialogProps {
  client: Credit | undefined;
  onClose: () => void;
}

export function ClientDetailDialog({ client, onClose }: ClientDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (client && !dialog.open) dialog.showModal();
    if (!client && dialog.open) dialog.close();
  }, [client]);

  const references = client?.references ?? [];

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="client-detail-title" onClose={onClose}>
      {client && (
        <>
          <header className={styles.header}>
            <div>
              <p className={styles.reference}>Cliente {client.id}</p>
              <h2 id="client-detail-title">{client.name}</h2>
              <ClientStatusBadge credit={client} />
            </div>
            <form method="dialog">
              <ButtonCommon
                type="submit"
                variant="ghost"
                icon="close"
                className={styles.closeButton}
                aria-label="Cerrar detalle"
              />
            </form>
          </header>

          <dl className={styles.details}>
            <div>
              <dt>Teléfono</dt>
              <dd>{client.phone ?? 'Sin registro'}</dd>
            </div>
            <div>
              <dt>Fecha de nacimiento</dt>
              <dd>
                {client.birthDate ? (
                  <time dateTime={client.birthDate}>{formatLongDate(client.birthDate)}</time>
                ) : 'Sin registro'}
              </dd>
            </div>
            <div>
              <dt>CURP</dt>
              <dd className={styles.curp}>{client.curp ?? 'Sin registro'}</dd>
            </div>
            <div>
              <dt>Ejecutivo</dt>
              <dd>{client.promoter ?? 'Sin ejecutivo'}</dd>
            </div>
            <div>
              <dt>Sucursal</dt>
              <dd>{client.bank ?? 'Sin sucursal'}</dd>
            </div>
            <div>
              <dt>Producto</dt>
              <dd>{client.product}</dd>
            </div>
            <div>
              <dt>Calle</dt>
              <dd>{client.street ?? 'Sin registro'}</dd>
            </div>
            <div>
              <dt>Número de casa</dt>
              <dd>{client.houseNumber ?? 'Sin registro'}</dd>
            </div>
            <div>
              <dt>Código postal</dt>
              <dd>{client.postalCode ?? 'Sin registro'}</dd>
            </div>
            <div>
              <dt>Colonia</dt>
              <dd>{client.neighborhood ?? 'Sin registro'}</dd>
            </div>
            <div className={styles.wide}>
              <dt>Referencias de la casa</dt>
              <dd>{client.houseReferences ?? 'Sin registro'}</dd>
            </div>
            <div className={styles.wide}>
              <dt>Referencias personales</dt>
              <dd>
                {references.length > 0 ? (
                  <ul className={styles.references}>
                    {references.map((reference, index) => (
                      <li key={`${reference.name}-${index}`}>
                        <span>{reference.name}</span>
                        <span>{reference.phone}</span>
                      </li>
                    ))}
                  </ul>
                ) : 'Sin registro'}
              </dd>
            </div>
          </dl>
        </>
      )}
    </dialog>
  );
}
