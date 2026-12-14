import { redirect } from 'next/navigation';
import { LandingPage } from '@/components/landing/LandingPage';

interface HomeProps {
  searchParams: Promise<{ state?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  if (params.state) {
    redirect(`/editor?state=${encodeURIComponent(params.state)}`);
  }

  return <LandingPage />;
}
