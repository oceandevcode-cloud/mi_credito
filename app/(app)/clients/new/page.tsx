import type { Metadata } from 'next';
import { NewClientView } from '@/components/clients/NewClientView';

export const metadata: Metadata = {
  title: 'Registrar cliente',
};

export default function NewClientPage() {
  return <NewClientView />;
}
