import { PanelBodyCommon, PanelCommon, PanelHeaderCommon } from '@/components/common/PanelCommon';
import type { ClientReference, Credit } from '@/types/credit';
import { formatLongDate } from '@/utils/common/formatDate';
import { formatPhone } from '@/utils/common/formatPhone';
import styles from '@/components/clients/ClientDetail.module.css';

function displayValue(value: string | undefined): string {
  return value?.trim() ? value : 'Sin registro';
}

function ReferenceList({ references }: { references: ClientReference[] | undefined }) {
  if (!references || references.length === 0) {
    return <span className={styles.mutedValue}>Sin registro</span>;
  }

  return (
    <ul className={styles.referenceList}>
      {references.map((reference, index) => (
        <li key={`${reference.name}-${index}`}>
          <span className={styles.referenceName}>{reference.name}</span>
          <span className={styles.referencePhone}>{formatPhone(reference.phone)}</span>
        </li>
      ))}
    </ul>
  );
}

export function ClientProfileCard({ credit }: { credit: Credit }) {
  return (
    <PanelCommon aria-label="Datos del cliente" className={styles.panel}>
      <PanelHeaderCommon title="Datos del cliente" description="Información capturada en su solicitud." />
      <PanelBodyCommon>
        <div className={styles.profileGrid}>
          <div className={styles.profileGroup}>
            <h3 className={styles.groupTitle}>Contacto</h3>
            <dl className={styles.dataList}>
              <div>
                <dt>Teléfono</dt>
                <dd>
                  {credit.phone ? (
                    <a className={styles.phoneLink} href={`tel:${credit.phone}`}>
                      {formatPhone(credit.phone)}
                    </a>
                  ) : 'Sin registro'}
                </dd>
              </div>
              <div>
                <dt>Fecha de nacimiento</dt>
                <dd>
                  {credit.birthDate ? (
                    <time dateTime={credit.birthDate}>{formatLongDate(credit.birthDate)}</time>
                  ) : 'Sin registro'}
                </dd>
              </div>
              <div>
                <dt>CURP</dt>
                <dd className={styles.curp}>{displayValue(credit.curp)}</dd>
              </div>
            </dl>
          </div>

          <div className={styles.profileGroup}>
            <h3 className={styles.groupTitle}>Domicilio</h3>
            <dl className={styles.dataList}>
              <div>
                <dt>Calle</dt>
                <dd>{displayValue(credit.street)}</dd>
              </div>
              <div>
                <dt>Número de casa</dt>
                <dd>{displayValue(credit.houseNumber)}</dd>
              </div>
              <div>
                <dt>Colonia</dt>
                <dd>{displayValue(credit.neighborhood)}</dd>
              </div>
              <div>
                <dt>Código postal</dt>
                <dd>{displayValue(credit.postalCode)}</dd>
              </div>
            </dl>
          </div>

          <div className={styles.profileGroup}>
            <h3 className={styles.groupTitle}>Referencias</h3>
            <dl className={styles.dataList}>
              <div>
                <dt>Referencias de la casa</dt>
                <dd>{displayValue(credit.houseReferences)}</dd>
              </div>
              <div>
                <dt>Referencias personales</dt>
                <dd>
                  <ReferenceList references={credit.references} />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </PanelBodyCommon>
    </PanelCommon>
  );
}
