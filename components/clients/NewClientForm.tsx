'use client';

import { useState, type FormEvent } from 'react';
import { ButtonCommon } from '@/components/common/ButtonCommon';
import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import {
  FormActionsCommon,
  FormCommon,
  FormGridCommon,
  FormNoteCommon,
  FormSectionTitleCommon,
} from '@/components/common/FormCommon';
import { PanelCommon } from '@/components/common/PanelCommon';
import { SelectFieldCommon } from '@/components/common/SelectFieldCommon';
import { TextFieldCommon } from '@/components/common/TextFieldCommon';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import { calculateInstallment } from '@/utils/credits/credit';
import { formatCurrency } from '@/utils/common/formatCurrency';

export function NewClientForm() {
  const { role, products, today, createClientRequest } = useCreditApp();

  const [selectedProductName, setSelectedProductName] = useState(products[0]?.name ?? '');
  const [enteredPrincipal, setEnteredPrincipal] = useState('');

  const selectedProduct = products.find(product => product.name === selectedProductName) ?? products[0];
  const promoterName = role.scope.promoterName ?? 'Sin ejecutivo asignado';
  const bankName = role.scope.bank ?? 'Sin banco asignado';

  const singleRate = selectedProduct.ratesPerThousand.length === 1 ? selectedProduct.ratesPerThousand[0] : null;
  const principalAmount = Number(enteredPrincipal);
  const computedInstallment =
    singleRate !== null && Number.isFinite(principalAmount) && principalAmount > 0
      ? calculateInstallment(principalAmount, singleRate)
      : 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    createClientRequest({
      name: String(formData.get('name') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      product: selectedProduct.name,
      term: String(formData.get('term') ?? ''),
      principal: String(formData.get('principal') ?? ''),
      rate: formData.get('rate') === null ? null : String(formData.get('rate')),
      startDate: String(formData.get('startDate') ?? ''),
    });
  }

  return (
    <PanelCommon aria-label="Captura de cliente y crédito">
      <FormCommon onSubmit={handleSubmit} aria-label="Captura de cliente y crédito">
        <FormSectionTitleCommon>Datos del cliente</FormSectionTitleCommon>
        <FormGridCommon>
          <TextFieldCommon
            label="Nombre completo"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            placeholder="Ej. María López…"
          />
          <TextFieldCommon
            label="Teléfono"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            pattern="[0-9]{10}"
            maxLength={10}
            hint="10 dígitos, sin espacios."
            title="10 dígitos"
            placeholder="9611234567"
            required
          />
          <TextFieldCommon label="Ejecutivo" value={promoterName} readOnly />
          <TextFieldCommon label="Banco" value={bankName} readOnly />
        </FormGridCommon>

        <FormSectionTitleCommon>Crédito inicial</FormSectionTitleCommon>
        <FormGridCommon>
          <SelectFieldCommon
            label="Producto"
            name="product"
            value={selectedProductName}
            onChange={event => setSelectedProductName(event.target.value)}
          >
            {products.map(product => (
              <option key={product.name} value={product.name}>
                {product.name}
              </option>
            ))}
          </SelectFieldCommon>
          <SelectFieldCommon label="Plazo" name="term" key={`${selectedProduct.name}-term`}>
            {selectedProduct.terms.map(term => (
              <option key={term} value={term}>
                {term} {selectedProduct.name === 'Diario' ? 'días hábiles' : 'pagos'}
              </option>
            ))}
          </SelectFieldCommon>
          <TextFieldCommon
            label="Capital (MXN)"
            name="principal"
            type="number"
            inputMode="decimal"
            min="1"
            max="1000000"
            step="0.01"
            value={enteredPrincipal}
            onChange={event => setEnteredPrincipal(event.target.value)}
            required
          />
          {selectedProduct.ratesPerThousand.length > 1 ? (
            <SelectFieldCommon
              label="Pago moda por cada $1,000"
              name="rate"
              key={`${selectedProduct.name}-rate`}
              defaultValue={String(selectedProduct.ratesPerThousand[0])}
            >
              {selectedProduct.ratesPerThousand.map(rate => (
                <option key={rate} value={rate}>
                  {formatCurrency(rate)}
                </option>
              ))}
            </SelectFieldCommon>
          ) : (
            <TextFieldCommon
              label={selectedProduct.name === 'Diario' ? 'Pago moda diario calculado' : 'Pago moda calculado'}
              value={computedInstallment > 0 ? formatCurrency(computedInstallment) : ''}
              placeholder={`${formatCurrency(selectedProduct.ratesPerThousand[0])} por cada $1,000`}
              readOnly
            />
          )}
          <TextFieldCommon
            label="Fecha propuesta de desembolso"
            name="startDate"
            type="date"
            defaultValue={today}
            min="2020-01-01"
            max="2099-12-31"
            required
          />
        </FormGridCommon>
        <FormNoteCommon>
          Los pagos se registran de lunes a viernes, excepto los festivos configurados.
        </FormNoteCommon>

        <FormActionsCommon>
          <ButtonLinkCommon href="/">Cancelar</ButtonLinkCommon>
          <ButtonCommon type="submit" variant="primary">
            Guardar y solicitar activación
          </ButtonCommon>
        </FormActionsCommon>
      </FormCommon>
    </PanelCommon>
  );
}
