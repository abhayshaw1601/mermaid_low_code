let mermaidPromise: Promise<(typeof import('mermaid'))['default']> | null = null;

export function getMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((mod) => mod.default);
  }
  return mermaidPromise;
}
