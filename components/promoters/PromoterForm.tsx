'use client';

import type { FormEvent } from 'react';
import { ButtonCommon } from '@/components/common/ButtonCommon';
import { ButtonLinkCommon } from '@/components/common/ButtonLinkCommon';
import {
  FormActionsCommon,
  FormCommon,
  FormGridCommon,
  FormSectionTitleCommon,
} from '@/components/common/FormCommon';
import { PanelCommon } from '@/components/common/PanelCommon';
import { TextFieldCommon } from '@/components/common/TextFieldCommon';
import { useCreditApp } from '@/hooks/common/useCreditApp';

export function PromoterForm() {
  const { today, createPromoter } = useCreditApp();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const wasCreated = createPromoter({
      name: String(formData.get('name') ?? ''),
      birthDate: String(formData.get('birthDate') ?? ''),
      curp: String(formData.get('curp') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      street: String(formData.get('street') ?? ''),
      neighborhood: String(formData.get('neighborhood') ?? ''),
      municipality: String(formData.get('municipality') ?? ''),
      postalCode: String(formData.get('postalCode') ?? ''),
    });

    if (wasCreated) form.reset();
  }

  return (
    <PanelCommon aria-label="Alta de ejecutivos">
      <FormCommon onSubmit={handleSubmit} aria-label="Alta de ejecutivos">
        <FormSectionTitleCommon>Datos personales</FormSectionTitleCommon>
        <FormGridCommon>
          <TextFieldCommon
            label="Nombre completo"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            placeholder="Ej. Ana Ruiz…"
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
          <TextFieldCommon
            label="Teléfono"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            required
            pattern="[0-9]{10}"
            maxLength={10}
            title="10 dígitos"
            hint="10 dígitos, sin espacios."
          />
        </FormGridCommon>

        <FormSectionTitleCommon>Dirección</FormSectionTitleCommon>
        <FormGridCommon>
          <TextFieldCommon label="Calle" name="street" autoComplete="address-line1" required maxLength={120} />
          <TextFieldCommon
            label="Colonia"
            name="neighborhood"
            autoComplete="address-line2"
            required
            maxLength={100}
          />
          <TextFieldCommon
            label="Municipio"
            name="municipality"
            autoComplete="address-level2"
            required
            maxLength={100}
          />
          <TextFieldCommon
            label="C.P."
            name="postalCode"
            inputMode="numeric"
            autoComplete="postal-code"
            required
            pattern="[0-9]{5}"
            maxLength={5}
            title="5 dígitos"
            hint="5 dígitos."
          />
        </FormGridCommon>

        <FormActionsCommon>
          <ButtonLinkCommon href="/">Cancelar</ButtonLinkCommon>
          <ButtonCommon type="submit" variant="primary">
            Registrar ejecutivo
          </ButtonCommon>
        </FormActionsCommon>
      </FormCommon>
    </PanelCommon>
  );
}
