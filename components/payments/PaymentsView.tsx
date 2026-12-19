'use client';

import { PageHeaderCommon } from '@/components/common/PageHeaderCommon';
import { PanelCommon, PanelHeaderCommon } from '@/components/common/PanelCommon';
import { TableCommon } from '@/components/common/TableCommon';
import tableStyles from '@/components/common/TableCommon.module.css';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import { formatCurrency } from '@/utils/common/formatCurrency';
import { formatShortDate } from '@/utils/common/formatDate';

export function PaymentsView() {
  const { role, payments } = useCreditApp();
  const isAllScope = role.scope.type === 'all';

  return (
    <>
      <PageHeaderCommon
        title={isAllScope ? 'Movimientos' : 'Mis cobros'}
        description="Abonos registrados durante esta sesión de demostración."
      />
      <PanelCommon aria-label="Movimientos de cobranza">
        <PanelHeaderCommon
          title="Pagos registrados"
          description={`${payments.length} ${payments.length === 1 ? 'pago registrado' : 'pagos registrados'} en la sesión`}
        />
        <TableCommon
          label="Movimientos de cobranza"
          isEmpty={payments.length === 0}
          emptyMessage="Aún no hay pagos registrados. Registra un cobro desde la cartera."
          header={
            <tr>
              <th scope="col">Cliente</th>
              <th scope="col">Fecha</th>
              <th scope="col">Importe</th>
              <th scope="col">Método</th>
            </tr>
          }
        >
          {payments.map(payment => (
            <tr key={payment.id}>
              <td>
                <span className={tableStyles.cellMain}>{payment.clientName}</span>
                <span className={tableStyles.cellMuted}>
                  {payment.creditId} · {payment.id}
                </span>
              </td>
              <td data-label="Fecha" className={tableStyles.numeric}>
                {formatShortDate(payment.date)}
              </td>
              <td data-label="Importe" className={tableStyles.numeric}>
                <span className={tableStyles.cellMain}>{formatCurrency(payment.amount)}</span>
              </td>
              <td data-label="Método">{payment.method}</td>
            </tr>
          ))}
        </TableCommon>
      </PanelCommon>
    </>
  );
}
