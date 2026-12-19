'use client';

import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import { PageHeaderCommon } from '@/components/common/PageHeaderCommon';
import { PortfolioHero } from '@/components/portfolio/PortfolioHero';
import { PortfolioStats } from '@/components/portfolio/PortfolioStats';
import { PortfolioTable } from '@/components/portfolio/PortfolioTable';
import { usePortfolioFilters } from '@/hooks/portfolio/usePortfolioFilters';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import { getCreditStatus } from '@/utils/credits/credit';
import { summarizePortfolio } from '@/utils/portfolio/summarizePortfolio';

export function PortfolioView() {
  const { role, portfolio, today, openPaymentDialog } = useCreditApp();
  const { searchQuery, statusFilter, setSearchQuery, setStatusFilter } = usePortfolioFilters();

  const summary = summarizePortfolio(portfolio, today);
  const isAllScope = role.scope.type === 'all';
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCredits = portfolio.filter(credit => {
    const matchesStatus = !statusFilter || getCreditStatus(credit, today) === statusFilter;
    const matchesQuery = `${credit.name} ${credit.id}`.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  const scopeDescription = isAllScope
    ? 'Créditos de todos los bancos y promotores.'
    : `${role.scope.promoterName}, banco ${role.scope.bank}.`;

  return (
    <>
      <PageHeaderCommon
        title={role.scopeLabel}
        description={scopeDescription}
        actions={
          role.can.createClient ? (
            <ButtonLinkCommon href="/clients/new" variant="primary" icon="plus">
              Capturar cliente
            </ButtonLinkCommon>
          ) : undefined
        }
      />
      <PortfolioHero summary={summary} today={today} />
      <PortfolioStats summary={summary} />
      <PortfolioTable
        credits={visibleCredits}
        totalCount={portfolio.length}
        today={today}
        showBank={isAllScope}
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        onSearchChange={setSearchQuery}
        onStatusChange={setStatusFilter}
        onCollect={openPaymentDialog}
      />
    </>
  );
}
