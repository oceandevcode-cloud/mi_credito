'use client';

import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import { PromoterForm } from '@/components/promoters/PromoterForm';
import styles from '@/components/promoters/PromoterForm.module.css';

export function NewPromoterView() {
  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        <header className={styles.heading}>
          <ButtonLinkCommon
            href="/promoters"
            variant="ghost"
            size="default"
            icon="arrowLeft"
            aria-label="Regresar a Ejecutivos"
            title="Regresar a Ejecutivos"
            className={styles.back}
          >
            <span className={styles.srOnly}>Regresar</span>
          </ButtonLinkCommon>
          <h1 className={styles.title}>Nuevo ejecutivo</h1>
        </header>
        <PromoterForm />
      </div>
    </div>
  );
}
