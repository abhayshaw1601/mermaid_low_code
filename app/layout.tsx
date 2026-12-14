import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ThemeScriptInject } from '@/components/theme/ThemeScriptInject';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Mermaid Studio — Low-Code Visual Canvas Editor',
  description:
    'Visual drag-and-drop canvas editor for Mermaid diagrams with bidirectional code sync, Dagre auto-layout, 7-theme palette engine, and vector SVG/PNG export.',
  keywords: [
    'mermaid',
    'mermaid-js',
    'diagrams',
    'low-code',
    'canvas',
    'flowchart',
    'react-flow',
    'svg',
    'visual editor',
  ],
  authors: [{ name: 'Mermaid Studio' }],
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#09090b',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <ThemeScriptInject />
      </head>
      <body className="min-h-full w-full overflow-x-hidden bg-[var(--bg)] text-[var(--text)] selection:bg-[var(--accent)]/20">
        {children}
      </body>
    </html>
  );
}
