import type { Metadata } from 'next';
import { NewClientView } from '@/components/clients/NewClientView';

export const metadata: Metadata = {
  title: 'Capturar cliente',
};

export default function NewClientPage() {
  return <NewClientView />;
}
