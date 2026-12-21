'use client';

import { PromotersTable } from '@/components/promoters/PromotersTable';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import { usePromoterDirectory } from '@/hooks/promoters/usePromoterDirectory';
import { filterPromoters, getPromoterFilterOptions } from '@/utils/promoters/promoterDirectory';
import styles from '@/components/promoters/PromotersView.module.css';

export function PromotersView() {
  const { promoters } = useCreditApp();
  const { filters, setQuery, setMunicipality } = usePromoterDirectory();
  const visiblePromoters = filterPromoters(promoters, filters);
  const { municipalities } = getPromoterFilterOptions(promoters);

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>Ejecutivos</h1>
      </header>
      <PromotersTable
        promoters={visiblePromoters}
        totalCount={promoters.length}
        searchQuery={filters.query}
        onSearchChange={setQuery}
        municipalityFilter={filters.municipality}
        municipalities={municipalities}
        onMunicipalityChange={setMunicipality}
      />
    </>
  );
}
