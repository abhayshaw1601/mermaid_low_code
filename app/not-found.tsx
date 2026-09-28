import Link from 'next/link';
import { FlowArrow } from '@phosphor-icons/react/dist/ssr';

export default function NotFound() {
  return (
    <div className="h-screen w-screen flex items-center justify-center p-6 bg-[var(--bg)] text-[var(--text)] select-none">
      <div className="w-full max-w-sm p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--accent)] mx-auto flex items-center justify-center">
          <FlowArrow size={28} weight="bold" />
        </div>

        <div className="space-y-1">
          <div className="text-2xl font-bold font-mono text-[var(--accent)]">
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
          href="/"
          className="inline-flex items-center justify-center w-full py-2 px-3 rounded-lg bg-[var(--accent)] text-[var(--bg)] font-semibold text-xs hover:opacity-90 transition-opacity"
        >
          Return to Canvas Editor
        </Link>
      </div>
    </div>
  );
}
