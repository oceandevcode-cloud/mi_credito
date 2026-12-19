import type { Metadata } from 'next';
import { PromotersView } from '@/components/promoters/PromotersView';

export const metadata: Metadata = {
  title: 'Alta de promotores',
};

export default function PromotersPage() {
  return <PromotersView />;
}
