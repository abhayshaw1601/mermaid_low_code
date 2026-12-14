import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';

export default function NotFound() {
  return (
    <div className="h-screen w-screen flex items-center justify-center p-6 bg-[var(--bg)] text-[var(--text)] select-none">
      <div className="w-full max-w-sm p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl text-center space-y-4">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <div className="space-y-1">
          <div className="text-2xl font-bold font-mono text-[#e11d48]">
            404
          </div>
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Diagram Page Not Found
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            The canvas route you are looking for does not exist.
          </p>
        </div>

        <Link
          href="/editor"
          className="inline-flex items-center justify-center w-full py-2 px-3 rounded-lg bg-[#e11d48] text-white font-semibold text-xs hover:bg-[#be123c] transition-colors"
        >
          Return to Canvas Editor
        </Link>
      </div>
    </div>
  );
}
