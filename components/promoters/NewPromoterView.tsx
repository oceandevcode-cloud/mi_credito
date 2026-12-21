'use client';

import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import { PromoterForm } from '@/components/promoters/PromoterForm';
import styles from '@/components/promoters/PromoterForm.module.css';

export function NewPromoterView() {
  return (
    <div className={styles.page}>
      <div className={styles.frame}>
        <div className={styles.topBar}>
          <ButtonLinkCommon
            href="/promoters"
            variant="ghost"
            size="small"
            icon="arrowLeft"
            className={styles.back}
          >
            Regresar
          </ButtonLinkCommon>
        </div>
        <header className={styles.heading}>
          <h1 className={styles.title}>Nuevo ejecutivo</h1>
        </header>
        <PromoterForm />
      </div>
    </div>
  );
}
