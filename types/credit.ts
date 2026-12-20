export type CreditStatus = 'settled' | 'overdue' | 'due' | 'scheduled';

export type CreditStatusFilter = CreditStatus | '';

export type PaymentMethod = 'Efectivo' | 'Transferencia';

export interface ClientReference {
  name: string;
  phone: string;
}

export interface Credit {
  id: string;
  name: string;
  phone?: string;
  birthDate?: string;
  curp?: string;
  street?: string;
  houseNumber?: string;
  postalCode?: string;
  neighborhood?: string;
  houseReferences?: string;
  references?: ClientReference[];
  promoter: string | null;
  bank: string | null;
  product: string;
  principal: number;
  installment: number;
  balance: number;
  term?: number;
  startDate?: string;
  dueDate: string | null;
  pending?: boolean;
  remainingInstallment?: number;
  paymentNumber?: number;
}

export interface CreditProduct {
  name: string;
  terms: number[];
  intervalDays: number;
  ratesPerThousand: number[];
}

export interface Payment {
  id: string;
  creditId: string;
  clientName: string;
  date: string;
  amount: number;
  method: PaymentMethod;
}

export interface Promoter {
  id: string;
  name: string;
  birthDate: string;
  curp: string;
  phone: string;
  street: string;
  neighborhood: string;
  municipality: string;
  postalCode: string;
}

export interface PromoterDraft {
  name: string;
  birthDate: string;
  curp: string;
  phone: string;
  street: string;
  neighborhood: string;
  municipality: string;
  postalCode: string;
}

export interface ClientRequestInput {
  name: string;
  phone: string;
  birthDate: string;
  curp: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  neighborhood: string;
  houseReferences: string;
  reference1Name: string;
  reference1Phone: string;
  reference2Name: string;
  reference2Phone: string;
  promoter?: string;
  bank?: string;
  product: string;
  principal: string | number;
  term: string | number;
  rate?: string | number | null;
  startDate: string;
}

export interface PaymentInput {
  date: string;
  amount: number;
  method: PaymentMethod;
}

export interface DemoCatalog {
  banks: string[];
  holidays: string[];
  products: CreditProduct[];
}
