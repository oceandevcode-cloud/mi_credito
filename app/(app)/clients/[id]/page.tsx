import type { Metadata } from 'next';
import { ClientDetailView } from '@/components/clients/ClientDetailView';
import { SAMPLE_CREDITS } from '@/data/sampleCredits';

interface ClientDetailPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return SAMPLE_CREDITS.map(credit => ({ id: credit.id }));
}

export async function generateMetadata({ params }: ClientDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const client = SAMPLE_CREDITS.find(credit => credit.id === id);

  return {
    title: client ? client.name : 'Cliente no encontrado',
  };
}

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { id } = await params;

  return <ClientDetailView clientId={id} />;
}
