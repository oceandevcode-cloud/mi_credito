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
  const { role, clients, promoters, banks, products, today, createClientRequest } = useCreditApp();

  const [selectedProductName, setSelectedProductName] = useState(products[0]?.name ?? '');
  const [enteredPrincipal, setEnteredPrincipal] = useState('');

  const selectedProduct = products.find(product => product.name === selectedProductName) ?? products[0];
  const isManager = role.scope.type === 'all';
  const promoterName = role.scope.promoterName ?? 'Sin ejecutivo asignado';
  const bankName = role.scope.bank ?? 'Sin banco asignado';
  const advisorNames = Array.from(
    new Set(
      [...clients.map(client => client.promoter), ...promoters.map(promoter => promoter.name)].filter(
        (name): name is string => Boolean(name),
      ),
    ),
  ).sort((first, second) => first.localeCompare(second, 'es-MX'));

  const singleRate = selectedProduct.ratesPerThousand.length === 1 ? selectedProduct.ratesPerThousand[0] : null;
  const principalAmount = Number(enteredPrincipal);
  const computedInstallment =
    singleRate !== null && Number.isFinite(principalAmount) && principalAmount > 0
      ? calculateInstallment(principalAmount, singleRate)
      : 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const promoterField = formData.get('promoter');
    const bankField = formData.get('bank');

    createClientRequest({
      name: String(formData.get('name') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      birthDate: String(formData.get('birthDate') ?? ''),
      curp: String(formData.get('curp') ?? ''),
      street: String(formData.get('street') ?? ''),
      houseNumber: String(formData.get('houseNumber') ?? ''),
      postalCode: String(formData.get('postalCode') ?? ''),
      neighborhood: String(formData.get('neighborhood') ?? ''),
      houseReferences: String(formData.get('houseReferences') ?? ''),
      reference1Name: String(formData.get('reference1Name') ?? ''),
      reference1Phone: String(formData.get('reference1Phone') ?? ''),
      reference2Name: String(formData.get('reference2Name') ?? ''),
      reference2Phone: String(formData.get('reference2Phone') ?? ''),
      promoter: promoterField === null ? undefined : String(promoterField),
      bank: bankField === null ? undefined : String(bankField),
      product: selectedProduct.name,
      term: String(formData.get('term') ?? ''),
      principal: String(formData.get('principal') ?? ''),
      rate: formData.get('rate') === null ? null : String(formData.get('rate')),
      startDate: String(formData.get('startDate') ?? ''),
    });
  }

  return (
    <PanelCommon aria-label="Registro de cliente y crédito">
      <FormCommon onSubmit={handleSubmit} aria-label="Registro de cliente y crédito">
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
          <TextFieldCommon
            label="Fecha de nacimiento"
            name="birthDate"
            type="date"
            autoComplete="bday"
            min="1900-01-01"
            max={today}
            required
          />
          <TextFieldCommon
            label="CURP"
            name="curp"
            autoComplete="off"
            spellCheck={false}
            required
            minLength={18}
            maxLength={18}
            pattern="[A-Za-z]{4}[0-9]{6}[HMhm][A-Za-z]{5}[A-Za-z0-9][0-9]"
            title="18 caracteres: 4 letras, 6 dígitos de fecha, H o M, 5 letras y 2 caracteres alfanuméricos"
            hint="18 caracteres. Se guarda en mayúsculas."
          />
          {isManager ? (
            <>
              <SelectFieldCommon label="Ejecutivo" name="promoter" required defaultValue="">
                <option value="" disabled>
                  Selecciona un ejecutivo
                </option>
                {advisorNames.map(name => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </SelectFieldCommon>
              <SelectFieldCommon label="Sucursal" name="bank" required defaultValue="">
                <option value="" disabled>
                  Selecciona una sucursal
                </option>
                {banks.map(bank => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </SelectFieldCommon>
            </>
          ) : (
            <>
              <TextFieldCommon label="Ejecutivo" value={promoterName} readOnly />
              <TextFieldCommon label="Banco" value={bankName} readOnly />
            </>
          )}
        </FormGridCommon>

        <FormSectionTitleCommon>Dirección</FormSectionTitleCommon>
        <FormGridCommon>
          <TextFieldCommon
            label="Calle"
            name="street"
            autoComplete="address-line1"
            required
            maxLength={120}
            placeholder="Ej. Independencia"
          />
          <TextFieldCommon
            label="Número de casa"
            name="houseNumber"
            required
            maxLength={20}
            placeholder="Ej. 214"
          />
          <TextFieldCommon
            label="Código postal"
            name="postalCode"
            inputMode="numeric"
            autoComplete="postal-code"
            required
            pattern="[0-9]{5}"
            maxLength={5}
            title="5 dígitos"
            hint="5 dígitos."
          />
          <TextFieldCommon
            label="Colonia"
            name="neighborhood"
            autoComplete="address-line2"
            required
            maxLength={100}
            placeholder="Ej. Centro"
          />
          <TextFieldCommon
            label="Referencias de la casa"
            name="houseReferences"
            required
            maxLength={160}
            placeholder="Ej. Casa propia, 6 años viviendo ahí."
          />
        </FormGridCommon>

        <FormSectionTitleCommon>Referencias personales</FormSectionTitleCommon>
        <FormGridCommon>
          <TextFieldCommon
            label="Nombre de la referencia 1"
            name="reference1Name"
            required
            maxLength={100}
            placeholder="Ej. Rosa Torres"
          />
          <TextFieldCommon
            label="Teléfono de la referencia 1"
            name="reference1Phone"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            title="10 dígitos"
            hint="10 dígitos, sin espacios."
            required
          />
          <TextFieldCommon
            label="Nombre de la referencia 2"
            name="reference2Name"
            required
            maxLength={100}
            placeholder="Ej. Miguel Torres"
          />
          <TextFieldCommon
            label="Teléfono de la referencia 2"
            name="reference2Phone"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            title="10 dígitos"
            hint="10 dígitos, sin espacios."
            required
          />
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
          <ButtonLinkCommon href="/clients">Cancelar</ButtonLinkCommon>
          <ButtonCommon type="submit" variant="primary">
            Guardar y solicitar activación
          </ButtonCommon>
        </FormActionsCommon>
      </FormCommon>
    </PanelCommon>
  );
}
