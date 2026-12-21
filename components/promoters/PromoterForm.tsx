'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { ButtonCommon } from '@/components/common/ButtonCommon';
import {
  FormActionsCommon,
  FormCommon,
  FormGridCommon,
  FormSectionTitleCommon,
} from '@/components/common/FormCommon';
import { IconCommon } from '@/components/common/IconCommon';
import { PanelCommon } from '@/components/common/PanelCommon';
import { TextFieldCommon } from '@/components/common/TextFieldCommon';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import type { PromoterDraft } from '@/types/credit';
import { classNames } from '@/utils/common/classNames';
import {
  EMPTY_PROMOTER_DRAFT,
  PROMOTER_FIELD_ORDER,
  normalizePromoterDraft,
  validatePromoterForm,
  type PromoterField,
  type PromoterFormErrors,
} from '@/utils/promoters/promoterValidation';
import styles from '@/components/promoters/PromoterForm.module.css';

type TouchedFields = Partial<Record<PromoterField, boolean>>;

/** Keeps fields in the format the validators expect while typing. */
function sanitizeFieldValue(field: PromoterField, rawValue: string): string {
  if (field === 'curp') return rawValue.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 18);
  if (field === 'phone') return rawValue.replace(/\D/g, '').slice(0, 10);
  if (field === 'postalCode') return rawValue.replace(/\D/g, '').slice(0, 5);
  return rawValue;
}

function visibleFieldErrors(
  errors: PromoterFormErrors,
  touched: TouchedFields,
): PromoterFormErrors {
  const visible: PromoterFormErrors = {};
  for (const field of PROMOTER_FIELD_ORDER) {
    if (touched[field] && errors[field]) visible[field] = errors[field];
  }
  return visible;
}

export function PromoterForm() {
  const router = useRouter();
  const { today, createPromoter } = useCreditApp();
  const [values, setValues] = useState<PromoterDraft>(EMPTY_PROMOTER_DRAFT);
  const [touched, setTouched] = useState<TouchedFields>({});

  const errors = useMemo(() => validatePromoterForm(values, today), [values, today]);
  const isValid = Object.keys(errors).length === 0;
  const visibleErrors = visibleFieldErrors(errors, touched);
  const hasVisibleErrors = Object.keys(visibleErrors).length > 0;

  function handleChange(field: PromoterField, event: ChangeEvent<HTMLInputElement>) {
    const value = sanitizeFieldValue(field, event.target.value);
    setValues(current => ({ ...current, [field]: value }));
  }

  function handleBlur(field: PromoterField) {
    setTouched(current => (current[field] ? current : { ...current, [field]: true }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isValid) {
      // Keyboard submission can still reach here while the button is disabled.
      setTouched(Object.fromEntries(PROMOTER_FIELD_ORDER.map(field => [field, true])));
      const firstInvalid = PROMOTER_FIELD_ORDER.find(field => errors[field]);
      if (firstInvalid) event.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    if (createPromoter(normalizePromoterDraft(values))) {
      router.push('/promoters');
    }
  }

  const submitHint = isValid
    ? 'Todo listo para registrar al ejecutivo.'
    : hasVisibleErrors
      ? 'Corrige los campos marcados para habilitar el registro.'
      : 'Completa todos los campos para habilitar el registro.';

  return (
    <PanelCommon aria-label="Registro de ejecutivo" className={styles.panel}>
      <FormCommon onSubmit={handleSubmit} noValidate aria-label="Registrar ejecutivo">
        <FormSectionTitleCommon>Datos personales</FormSectionTitleCommon>
        <FormGridCommon columns={6}>
          <div className={classNames(styles.cell, styles.span4)}>
            <TextFieldCommon
              label="Nombre completo"
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              placeholder="Ej. Ana Ruiz Mendoza"
              value={values.name}
              onChange={event => handleChange('name', event)}
              onBlur={() => handleBlur('name')}
              error={visibleErrors.name}
            />
          </div>
          <div className={classNames(styles.cell, styles.span2)}>
            <TextFieldCommon
              label="Fecha de nacimiento"
              name="birthDate"
              type="date"
              autoComplete="bday"
              min="1900-01-01"
              max={today}
              required
              value={values.birthDate}
              onChange={event => handleChange('birthDate', event)}
              onBlur={() => handleBlur('birthDate')}
              error={visibleErrors.birthDate}
            />
          </div>
          <div className={classNames(styles.cell, styles.span3)}>
            <TextFieldCommon
              label="CURP"
              name="curp"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              required
              maxLength={18}
              placeholder="Ej. RUMA900314MVZZRN05"
              hint="18 caracteres, con dígito verificador."
              value={values.curp}
              onChange={event => handleChange('curp', event)}
              onBlur={() => handleBlur('curp')}
              error={visibleErrors.curp}
            />
          </div>
          <div className={classNames(styles.cell, styles.span3)}>
            <TextFieldCommon
              label="Teléfono"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              required
              maxLength={10}
              placeholder="Ej. 9611234567"
              hint="10 dígitos, sin espacios."
              value={values.phone}
              onChange={event => handleChange('phone', event)}
              onBlur={() => handleBlur('phone')}
              error={visibleErrors.phone}
            />
          </div>
        </FormGridCommon>

        <FormSectionTitleCommon>Dirección</FormSectionTitleCommon>
        <FormGridCommon columns={6}>
          <div className={classNames(styles.cell, styles.span4)}>
            <TextFieldCommon
              label="Calle"
              name="street"
              autoComplete="address-line1"
              required
              maxLength={120}
              placeholder="Ej. Av. Juárez 120"
              value={values.street}
              onChange={event => handleChange('street', event)}
              onBlur={() => handleBlur('street')}
              error={visibleErrors.street}
            />
          </div>
          <div className={classNames(styles.cell, styles.span2)}>
            <TextFieldCommon
              label="Código postal"
              name="postalCode"
              inputMode="numeric"
              autoComplete="postal-code"
              required
              maxLength={5}
              placeholder="Ej. 96700"
              hint="5 dígitos."
              value={values.postalCode}
              onChange={event => handleChange('postalCode', event)}
              onBlur={() => handleBlur('postalCode')}
              error={visibleErrors.postalCode}
            />
          </div>
          <div className={classNames(styles.cell, styles.span3)}>
            <TextFieldCommon
              label="Colonia"
              name="neighborhood"
              autoComplete="address-line2"
              required
              maxLength={100}
              placeholder="Ej. Centro"
              value={values.neighborhood}
              onChange={event => handleChange('neighborhood', event)}
              onBlur={() => handleBlur('neighborhood')}
              error={visibleErrors.neighborhood}
            />
          </div>
          <div className={classNames(styles.cell, styles.span3)}>
            <TextFieldCommon
              label="Municipio"
              name="municipality"
              autoComplete="address-level2"
              required
              maxLength={100}
              placeholder="Ej. Minatitlán"
              value={values.municipality}
              onChange={event => handleChange('municipality', event)}
              onBlur={() => handleBlur('municipality')}
              error={visibleErrors.municipality}
            />
          </div>
        </FormGridCommon>

        <FormActionsCommon>
          <p className={styles.submitHint} id="promoter-submit-hint" aria-live="polite" data-ready={isValid}>
            {isValid && <IconCommon name="check" size={15} className={styles.submitHintIcon} />}
            {submitHint}
          </p>
          <ButtonCommon
            type="submit"
            variant="primary"
            size="large"
            disabled={!isValid}
            aria-describedby="promoter-submit-hint"
          >
            Registrar ejecutivo
          </ButtonCommon>
        </FormActionsCommon>
      </FormCommon>
    </PanelCommon>
  );
}
