'use client';

import { PageHeaderCommon } from '@/components/common/PageHeaderCommon';
import { NewClientForm } from '@/components/clients/NewClientForm';

export function NewClientView() {
  return (
    <>
      <PageHeaderCommon
        title="Capturar cliente"
        description="Registra al cliente y su crédito inicial. El gerente revisará la solicitud para activarla."
      />
      <NewClientForm />
    </>
  );
}
