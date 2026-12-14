import { CanvasPage } from '@/components/canvas/CanvasPage';

interface EditorPageProps {
  searchParams: Promise<{ templates?: string }>;
}

export default async function EditorPage({ searchParams }: EditorPageProps) {
  const params = await searchParams;
  return <CanvasPage openTemplatesInitially={params.templates === '1'} />;
}
