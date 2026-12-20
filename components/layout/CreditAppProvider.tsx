'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useReducer, useState, type ReactNode } from 'react';
import { DEFAULT_ROLE_ID, ROLES } from '@/constants/common/roles';
import { findSectionKeyByPath, isSectionAllowed } from '@/constants/common/sections';
import { DEMO_CATALOG, DEMO_TODAY } from '@/data/demoData';
import { SAMPLE_CREDITS } from '@/data/sampleCredits';
import { CreditAppContext, type CreditAppContextValue, type Notice } from '@/hooks/common/creditAppContext';
import { creditAppReducer, initialCreditAppStore } from '@/hooks/common/creditAppReducer';
import type { ClientRequestInput, Credit, Payment, PaymentInput, Promoter, PromoterDraft } from '@/types/credit';
import type { RoleId } from '@/types/roles';
import {
  activateCredit,
  calculateInstallment,
  creditsForScope,
  filterByScope,
  getNextPaymentNumber,
  getPendingAmount,
  isBusinessDay,
  isValidCurp,
  isValidPhone,
  isValidPostalCode,
  nextPaymentDate,
  normalizeCurp,
} from '@/utils/credits/credit';

interface CreditAppProviderProps {
  children: ReactNode;
}

/**
 * Client-side demo store. It mimics the future server data layer: components
 * read scoped data and call actions instead of touching the store directly.
 */
export function CreditAppProvider({ children }: CreditAppProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [store, dispatch] = useReducer(creditAppReducer, initialCreditAppStore);
  const [roleId, setRoleId] = useState<RoleId>(DEFAULT_ROLE_ID);
  const [noticeState, setNoticeState] = useState<(Notice & { pathname: string }) | null>(null);
  const [paymentTarget, setPaymentTarget] = useState<Credit | null>(null);

  const role = ROLES[roleId];
  const { active: portfolio, requests } = creditsForScope(store.clients, role.scope);
  const clients = filterByScope(store.clients, role.scope);
  const visibleClientIds = new Set(clients.map(client => client.id));
  const payments = store.payments.filter(payment => visibleClientIds.has(payment.creditId));
  const notice = noticeState && noticeState.pathname === pathname ? noticeState : null;

  function showNotice(message: string, tone: Notice['tone'], targetPathname: string = pathname) {
    setNoticeState({ message, tone, pathname: targetPathname });
  }

  function showError(message: string) {
    showNotice(message, 'error');
  }

  function switchRole(nextRoleId: RoleId) {
    if (nextRoleId === roleId) return;

    const nextRole = ROLES[nextRoleId];
    setRoleId(nextRoleId);
    setNoticeState(null);
    setPaymentTarget(null);

    if (!isSectionAllowed(nextRole, findSectionKeyByPath(pathname))) {
      router.push('/');
    }
  }

  function createClientRequest(input: ClientRequestInput): boolean {
    if (!role.can.createClient) {
      showError('No tienes permiso para capturar clientes.');
      return false;
    }

    const name = input.name.trim();
    if (!name) {
      showError('Escribe el nombre del cliente.');
      return false;
    }

    const phone = String(input.phone ?? '').trim();
    if (!isValidPhone(phone)) {
      showError('Ingresa un teléfono de 10 dígitos.');
      return false;
    }

    if (!input.birthDate || input.birthDate > DEMO_TODAY) {
      showError('Selecciona una fecha de nacimiento válida.');
      return false;
    }

    const curp = normalizeCurp(input.curp);
    if (!isValidCurp(curp)) {
      showError('Ingresa una CURP válida de 18 caracteres.');
      return false;
    }

    const street = input.street.trim();
    const houseNumber = input.houseNumber.trim();
    const neighborhood = input.neighborhood.trim();
    if (!street || !houseNumber || !neighborhood) {
      showError('Completa la calle, el número de casa y la colonia.');
      return false;
    }

    const postalCode = input.postalCode.trim();
    if (!isValidPostalCode(postalCode)) {
      showError('Ingresa un código postal de 5 dígitos.');
      return false;
    }

    const houseReferences = input.houseReferences.trim();
    if (!houseReferences) {
      showError('Escribe las referencias de la casa.');
      return false;
    }

    const reference1Name = input.reference1Name.trim();
    const reference2Name = input.reference2Name.trim();
    const reference1Phone = input.reference1Phone.trim();
    const reference2Phone = input.reference2Phone.trim();
    if (!reference1Name || !reference2Name || !isValidPhone(reference1Phone) || !isValidPhone(reference2Phone)) {
      showError('Completa las dos referencias personales con nombre y teléfono de 10 dígitos.');
      return false;
    }

    const promoter =
      role.scope.type === 'all' ? String(input.promoter ?? '').trim() : (role.scope.promoterName ?? null);
    const bank = role.scope.type === 'all' ? String(input.bank ?? '').trim() : (role.scope.bank ?? null);
    if (role.scope.type === 'all' && (!promoter || !bank)) {
      showError('Selecciona el ejecutivo y la sucursal.');
      return false;
    }

    const productPlan = DEMO_CATALOG.products.find(product => product.name === input.product);
    if (!productPlan) {
      showError('Selecciona un producto válido.');
      return false;
    }

    const principal = Number(input.principal);
    if (!Number.isFinite(principal) || principal <= 0) {
      showError('Ingresa un capital mayor a cero.');
      return false;
    }

    const term = Number(input.term);
    if (!productPlan.terms.includes(term)) {
      showError('Selecciona un plazo válido.');
      return false;
    }

    const rate =
      productPlan.ratesPerThousand.length === 1 ? productPlan.ratesPerThousand[0] : Number(input.rate);
    if (!productPlan.ratesPerThousand.includes(rate)) {
      showError('Selecciona un pago moda válido.');
      return false;
    }

    const installment = calculateInstallment(principal, rate);
    if (!Number.isFinite(installment) || installment <= 0) {
      showError('Ingresa un pago moda mayor a cero.');
      return false;
    }

    if (!input.startDate) {
      showError('Selecciona la fecha propuesta de desembolso.');
      return false;
    }

    const id = `MC-${1049 + store.clients.length - SAMPLE_CREDITS.length}`;
    dispatch({
      type: 'client/created',
      payload: {
        id,
        name,
        phone,
        birthDate: input.birthDate,
        curp,
        street,
        houseNumber,
        postalCode,
        neighborhood,
        houseReferences,
        references: [
          { name: reference1Name, phone: reference1Phone },
          { name: reference2Name, phone: reference2Phone },
        ],
        promoter,
        bank,
        product: productPlan.name,
        principal,
        installment,
        term,
        startDate: input.startDate,
        balance: Math.round(installment * term * 100) / 100,
        pending: true,
        dueDate: null,
      },
    });
    router.push('/requests');
    showNotice('Cliente registrado. La solicitud está pendiente de activación por el gerente.', 'success', '/requests');
    return true;
  }

  function createPromoter(input: PromoterDraft): boolean {
    if (!role.can.createPromoter) {
      showError('No tienes permiso para registrar ejecutivos.');
      return false;
    }

    const name = input.name.trim();
    if (!name) {
      showError('Escribe el nombre completo del ejecutivo.');
      return false;
    }

    if (!input.birthDate) {
      showError('Selecciona la fecha de nacimiento.');
      return false;
    }

    const curp = normalizeCurp(input.curp);
    if (!isValidCurp(curp)) {
      showError('Ingresa una CURP válida de 18 caracteres.');
      return false;
    }

    const phone = input.phone.trim();
    if (!isValidPhone(phone)) {
      showError('Ingresa un teléfono de 10 dígitos.');
      return false;
    }

    const street = input.street.trim();
    const neighborhood = input.neighborhood.trim();
    const municipality = input.municipality.trim();
    if (!street || !neighborhood || !municipality) {
      showError('Completa la calle, la colonia y el municipio.');
      return false;
    }

    const postalCode = input.postalCode.trim();
    if (!isValidPostalCode(postalCode)) {
      showError('Ingresa un código postal de 5 dígitos.');
      return false;
    }

    const promoter: Promoter = {
      id: `PR-${String(store.promoters.length + 1).padStart(3, '0')}`,
      name,
      birthDate: input.birthDate,
      curp,
      phone,
      street,
      neighborhood,
      municipality,
      postalCode,
    };
    dispatch({ type: 'promoter/created', payload: promoter });
    showNotice(`Ejecutivo ${name} registrado correctamente.`, 'success');
    return true;
  }

  function activateCreditRequest(creditId: string): boolean {
    if (!role.can.activateCredits) {
      showError('No tienes permiso para activar créditos.');
      return false;
    }

    const request = store.clients.find(credit => credit.id === creditId && credit.pending);
    if (!request) {
      showError('La solicitud ya no está pendiente.');
      return false;
    }

    const productPlan = DEMO_CATALOG.products.find(product => product.name === request.product);
    if (!productPlan) {
      showError('No se encontró el producto del crédito.');
      return false;
    }

    const activated = activateCredit(request, DEMO_TODAY, productPlan.intervalDays, DEMO_CATALOG.holidays);
    dispatch({ type: 'credit/activated', payload: activated });
    showNotice(`Crédito ${creditId} activado. Ya se puede cobrar desde la cartera.`, 'success');
    return true;
  }

  function openPaymentDialog(credit: Credit) {
    setPaymentTarget(credit);
    setNoticeState(null);
  }

  function closePaymentDialog() {
    setPaymentTarget(null);
  }

  function cancelPaymentDialog() {
    setNoticeState(null);
    setPaymentTarget(null);
  }

  function registerPayment(input: PaymentInput): boolean {
    if (!paymentTarget) return false;

    if (!isBusinessDay(input.date, DEMO_CATALOG.holidays)) {
      showError('Selecciona un día hábil, de lunes a viernes.');
      return false;
    }

    const currentCredit = store.clients.find(credit => credit.id === paymentTarget.id) ?? paymentTarget;
    const pendingAmount = getPendingAmount(currentCredit);
    const amount = Number(input.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > pendingAmount) {
      showError('Ingresa un importe mayor a cero y hasta el pago moda pendiente.');
      return false;
    }

    const balance = Math.round((currentCredit.balance - amount) * 100) / 100;
    const remainingAmount = Math.round((pendingAmount - amount) * 100) / 100;
    const productPlan = DEMO_CATALOG.products.find(product => product.name === currentCredit.product);
    const dueDate =
      remainingAmount === 0 && currentCredit.dueDate
        ? nextPaymentDate(currentCredit.dueDate, productPlan?.intervalDays ?? 1, DEMO_CATALOG.holidays)
        : currentCredit.dueDate;

    const payment: Payment = {
      id: `PAY-${String(store.payments.length + 1).padStart(3, '0')}`,
      creditId: currentCredit.id,
      clientName: currentCredit.name,
      date: input.date,
      amount,
      method: input.method,
    };

    dispatch({
      type: 'payment/registered',
      payload: {
        creditId: currentCredit.id,
        balance,
        dueDate,
        remainingInstallment: remainingAmount || currentCredit.installment,
        paymentNumber: getNextPaymentNumber(currentCredit, amount),
        payment,
      },
    });
    setPaymentTarget(null);
    showNotice('Pago registrado. El saldo del crédito se actualizó.', 'success');
    return true;
  }

  const contextValue: CreditAppContextValue = {
    roleId,
    role,
    today: DEMO_TODAY,
    products: DEMO_CATALOG.products,
    banks: DEMO_CATALOG.banks,
    holidays: DEMO_CATALOG.holidays,
    clients,
    portfolio,
    requests,
    payments,
    promoters: store.promoters,
    notice,
    paymentTarget,
    switchRole,
    createClientRequest,
    createPromoter,
    activateCreditRequest,
    openPaymentDialog,
    closePaymentDialog,
    cancelPaymentDialog,
    registerPayment,
  };

  return <CreditAppContext value={contextValue}>{children}</CreditAppContext>;
}
