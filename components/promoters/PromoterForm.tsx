'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ButtonCommon } from '@/components/common/ButtonCommon';
import {
  FormActionsCommon,
  FormCommon,
  FormGridCommon,
  FormSectionCommon,
  FormSectionTitleCommon,
} from '@/components/common/FormCommon';
import { IconCommon } from '@/components/common/IconCommon';
import { PanelCommon } from '@/components/common/PanelCommon';
import { TextFieldCommon } from '@/components/common/TextFieldCommon';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import { useMediaQuery } from '@/hooks/common/useMediaQuery';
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
type Step = 1 | 2;

const PERSONAL_FIELDS: PromoterField[] = ['name', 'birthDate', 'curp', 'phone'];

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
  const isCompact = useMediaQuery('(max-width: 720px)');
  const [values, setValues] = useState<PromoterDraft>(EMPTY_PROMOTER_DRAFT);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [step, setStep] = useState<Step>(1);
  const formRef = useRef<HTMLDivElement>(null);
  const stepTwoRef = useRef<HTMLButtonElement>(null);

  const errors = useMemo(() => validatePromoterForm(values, today), [values, today]);
  const isValid = Object.keys(errors).length === 0;
  const personalValid = PERSONAL_FIELDS.every(field => !errors[field]);
  const visibleErrors = visibleFieldErrors(errors, touched);
  const hasVisibleErrors = Object.keys(visibleErrors).length > 0;

  useEffect(() => {
    if (isCompact && step === 2) stepTwoRef.current?.focus({ preventScroll: true });
  }, [isCompact, step]);

  function handleChange(field: PromoterField, event: ChangeEvent<HTMLInputElement>) {
    const value = sanitizeFieldValue(field, event.target.value);
    setValues(current => ({ ...current, [field]: value }));
  }

  function handleBlur(field: PromoterField) {
    setTouched(current => (current[field] ? current : { ...current, [field]: true }));
  }

  function markTouched(fields: PromoterField[]) {
    setTouched(current => {
      const next = { ...current };
      for (const field of fields) next[field] = true;
      return next;
    });
  }

  function focusField(field: PromoterField) {
    formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  }

  function handleContinue() {
    const firstInvalid = PERSONAL_FIELDS.find(field => errors[field]);
    if (firstInvalid) {
      markTouched(PERSONAL_FIELDS);
      window.setTimeout(() => focusField(firstInvalid), 0);
      return;
    }

    setStep(2);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // On mobile the first step has no submit button; Enter keeps the flow moving.
    if (isCompact && step === 1) {
      handleContinue();
      return;
    }

    if (!isValid) {
      // Keyboard submission can still reach here while the button is disabled.
      markTouched(PROMOTER_FIELD_ORDER);
      const firstInvalid = PROMOTER_FIELD_ORDER.find(field => errors[field]);
      if (firstInvalid) {
        if (isCompact && PERSONAL_FIELDS.includes(firstInvalid)) {
          setStep(1);
          window.setTimeout(() => focusField(firstInvalid), 0);
        } else {
          focusField(firstInvalid);
        }
      }
      return;
    }

    if (createPromoter(normalizePromoterDraft(values))) {
      router.push('/promoters');
    }
  }

  const submitHint = isValid
    ? 'Todo listo para registrar.'
    : hasVisibleErrors
      ? 'Corrige los campos marcados.'
      : 'Completa los campos para continuar.';

  return (
    <PanelCommon aria-label="Registro de ejecutivo" className={styles.panel}>
      <div ref={formRef}>
        <FormCommon onSubmit={handleSubmit} noValidate aria-label="Registrar ejecutivo">
          {isCompact && (
            <>
              <nav className={styles.steps} aria-label="Progreso del registro">
                <button
                  type="button"
                  className={styles.step}
                  aria-current={step === 1 ? 'step' : undefined}
                  onClick={() => setStep(1)}
                >
                  <span className={styles.stepNumber} aria-hidden="true">1</span>
                  <span>Datos personales</span>
                </button>
                <span className={styles.stepTrack} aria-hidden="true">
                  <span className={styles.stepProgress} data-step={step} />
                </span>
                <button
                  ref={stepTwoRef}
                  type="button"
                  className={styles.step}
                  aria-current={step === 2 ? 'step' : undefined}
                  disabled={!personalValid}
                  onClick={() => setStep(2)}
                >
                  <span className={styles.stepNumber} aria-hidden="true">2</span>
                  <span>Dirección</span>
                </button>
              </nav>
              <p className={styles.srOnly} aria-live="polite">
                Paso {step} de 2: {step === 1 ? 'Datos personales' : 'Dirección'}.
              </p>
            </>
          )}

          {(!isCompact || step === 1) && (
            <FormSectionCommon aria-label={isCompact ? 'Datos personales' : undefined}>
              {!isCompact && <FormSectionTitleCommon>Datos personales</FormSectionTitleCommon>}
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
            </FormSectionCommon>
          )}

          {(!isCompact || step === 2) && (
            <FormSectionCommon aria-label={isCompact ? 'Dirección' : undefined}>
              {!isCompact && <FormSectionTitleCommon>Dirección</FormSectionTitleCommon>}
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
            </FormSectionCommon>
          )}

          <FormActionsCommon>
            {isCompact && step === 1 ? (
              <ButtonCommon type="button" variant="primary" size="large" onClick={handleContinue}>
                Continuar
              </ButtonCommon>
            ) : (
              <>
                <p
                  className={styles.submitHint}
                  id="promoter-submit-hint"
                  aria-live="polite"
                  data-ready={isValid}
                >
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
              </>
            )}
          </FormActionsCommon>
        </FormCommon>
      </div>
    </PanelCommon>
  );
}
