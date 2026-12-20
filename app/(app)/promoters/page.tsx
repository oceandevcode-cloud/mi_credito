import type { Metadata } from 'next';
import { PromotersView } from '@/components/promoters/PromotersView';

export const metadata: Metadata = {
  title: 'Alta de ejecutivos',
};

export default function PromotersPage() {
  return <PromotersView />;
}
