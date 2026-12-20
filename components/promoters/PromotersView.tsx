'use client';

import { PageHeaderCommon } from '@/components/common/PageHeaderCommon';
import { PromoterForm } from '@/components/promoters/PromoterForm';
import { PromotersTable } from '@/components/promoters/PromotersTable';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import styles from '@/components/promoters/PromotersView.module.css';

export function PromotersView() {
  const { promoters } = useCreditApp();

  return (
    <>
      <PageHeaderCommon
        title="Alta de ejecutivos"
        description="Registra los datos personales y de contacto del nuevo ejecutivo."
      />
      <div className={styles.stack}>
        <PromoterForm />
        {promoters.length > 0 && <PromotersTable promoters={promoters} />}
      </div>
    </>
  );
}
