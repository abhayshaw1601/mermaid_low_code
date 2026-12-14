'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
} from 'motion/react';
import {
  ArrowRight,
  SquaresFour,
  DownloadSimple,
  Check,
  Cursor,
  Code,
  GridFour,
  ShareNetwork,
  CaretDown,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { NodeIcon } from '@/components/canvas/nodes/NodeIcon';
import { NODE_ICONS } from '@/lib/nodeIcons';
import { DIAGRAM_TEMPLATES } from '@/lib/templates';

const SCHEMA_LINES = [
  { num: 1, text: 'erDiagram', accent: 'rose' },
  { num: 2, text: '  USER ||--o{ ORDER : places', accent: 'plain' },
  { num: 3, text: '  ORDER }o--|| PRODUCT : has', accent: 'plain' },
  { num: 4, text: '  USER {', accent: 'emerald' },
  { num: 5, text: '    int id PK', accent: 'amber' },
  { num: 6, text: '    string email', accent: 'emerald' },
  { num: 7, text: '    string name', accent: 'emerald' },
  { num: 8, text: '  }', accent: 'emerald' },
] as const;

export function LandingPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [openMenu, setOpenMenu] = useState<'diagrams' | 'templates' | 'icons' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedTemplates = trimmedQuery
    ? DIAGRAM_TEMPLATES.filter((t) =>
      `${t.title} ${t.category} ${t.diagramType}`.toLowerCase().includes(trimmedQuery)
    ).slice(0, 3)
    : [];
  const matchedIcons = trimmedQuery
    ? NODE_ICONS.filter((i) =>
      `${i.label} ${i.description}`.toLowerCase().includes(trimmedQuery)
    ).slice(0, 4)
    : [];

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  // Background diagram scroll-driven assembly across page scroll
  const stageScale = useTransform(smoothProgress, [0, 0.55, 1], [0.96, 1.02, 1]);
  const stageOpacity = useTransform(smoothProgress, [0, 0.2, 0.8, 1], [0.54, 0.74, 0.68, 0.54]);

  // Hazy color wash drift
  const roseBlobY = useTransform(smoothProgress, [0, 1], ['-6%', '14%']);
  const emeraldBlobY = useTransform(smoothProgress, [0, 1], ['10%', '-10%']);

  // Stage 1: schema.mmd -> dotted crimson arrow -> USER
  const schemaRotate = useTransform(smoothProgress, [0, 0.3], [-4, -2]);
  const arrow1Progress = useTransform(smoothProgress, [0, 0.2], [0, 1]);
  const userOpacity = useTransform(smoothProgress, [0.02, 0.2], [0.45, 1]);
  const userY = useTransform(smoothProgress, [0.02, 0.2], [14, 0]);

  // Stage 2: USER -> stepped crow's-foot -> ORDER (selected + cursor)
  const arrow2Progress = useTransform(smoothProgress, [0.18, 0.4], [0, 1]);
  const orderOpacity = useTransform(smoothProgress, [0.22, 0.42], [0, 1]);
  const orderScale = useTransform(smoothProgress, [0.22, 0.42], [0.92, 1]);
  const selectionOpacity = useTransform(smoothProgress, [0.32, 0.5], [0, 1]);
  const cursorX = useTransform(smoothProgress, [0.3, 0.52], [68, 0]);
  const cursorY = useTransform(smoothProgress, [0.3, 0.52], [42, 0]);

  // Stage 3: ORDER -> PRODUCT + Kafka/Redis branch
  const arrow3Progress = useTransform(smoothProgress, [0.46, 0.68], [0, 1]);
  const productOpacity = useTransform(smoothProgress, [0.5, 0.72], [0, 1]);
  const productY = useTransform(smoothProgress, [0.5, 0.72], [18, 0]);

  const arrow4Progress = useTransform(smoothProgress, [0.56, 0.78], [0, 1]);
  const infraOpacity = useTransform(smoothProgress, [0.6, 0.82], [0, 1]);
  const infraY = useTransform(smoothProgress, [0.6, 0.82], [16, 0]);

  // Stage 4: Export Ready badge
  const exportBadgeOpacity = useTransform(smoothProgress, [0.72, 0.9], [0, 1]);
  const exportBadgeScale = useTransform(smoothProgress, [0.72, 0.9], [0.9, 1]);

  // Code lines reveal count
  const codeReveal = useTransform(smoothProgress, [0, 0.65], [4, 8]);
  const [visibleLines, setVisibleLines] = useState(4);
  useMotionValueEvent(codeReveal, 'change', (v) => {
    setVisibleLines(Math.max(4, Math.min(8, Math.round(v))));
  });

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative selection:bg-[#e11d48]/20"
    >
      {/* FIXED HAZY SCROLL-ANIMATED WORKFLOW BACKGROUND */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden flex items-center justify-center"
      >
        {/* Drafting Dot Grid */}
        <div
          className="absolute inset-0"
          style={{
            opacity: 'var(--landing-dot-opacity)',
            backgroundImage:
              'radial-gradient(var(--border) 1.2px, transparent 1.2px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Hazy Warm Color Washes (Crimson / Emerald / Amber) */}
        <motion.div
          style={{ y: roseBlobY }}
          className="absolute -top-24 -left-24 w-[580px] h-[580px] rounded-full bg-[#e11d48]/14 blur-[130px]"
        />
        <motion.div
          style={{ y: emeraldBlobY }}
          className="absolute -bottom-24 -right-20 w-[620px] h-[620px] rounded-full bg-[#10b981]/12 blur-[130px]"
        />
        <div className="absolute bottom-10 left-1/4 w-[460px] h-[460px] rounded-full bg-[#f59e0b]/9 blur-[140px]" />

        {/* Full-Background Scroll-Built Workflow Canvas */}
        <motion.div
          style={{ scale: stageScale, opacity: stageOpacity }}
          className="relative w-full max-w-5xl mx-auto mt-64 px-4 aspect-[760/560]"
        >
          {/* SVG Connectors Overlay */}
          <svg
            viewBox="0 0 760 560"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
          >
            {/* 1. Curved dotted crimson arrow: schema.mmd -> USER */}
            <motion.path
              d="M 294 134 C 330 148, 344 108, 376 112"
              fill="none"
              stroke="#e11d48"
              strokeWidth="2.5"
              strokeDasharray="5 5"
              strokeLinecap="round"
              style={{ pathLength: arrow1Progress }}
            />
            <motion.path
              d="M 368 105 L 378 112 L 368 119"
              fill="none"
              stroke="#e11d48"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: arrow1Progress }}
            />

            {/* 2. Stepped crow's-foot connector: USER -> ORDER */}
            <motion.path
              d="M 482 186 L 482 220 L 351 220 L 351 246"
              fill="none"
              stroke="#e11d48"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pathLength: arrow2Progress }}
            />
            <motion.g style={{ opacity: arrow2Progress }}>
              <line x1="475" y1="196" x2="489" y2="196" stroke="#e11d48" strokeWidth="2" />
              <line x1="475" y1="202" x2="489" y2="202" stroke="#e11d48" strokeWidth="2" />
              <path
                d="M 344 235 L 351 246 L 358 235"
                fill="none"
                stroke="#e11d48"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </motion.g>

            {/* 3. Stepped crow's-foot connector: ORDER -> PRODUCT */}
            <motion.path
              d="M 466 336 L 482 336 L 482 460 L 494 460"
              fill="none"
              stroke="#e11d48"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pathLength: arrow3Progress }}
            />
            <motion.g style={{ opacity: arrow3Progress }}>
              <path
                d="M 476 329 L 466 336 L 476 343"
                fill="none"
                stroke="#e11d48"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line x1="487" y1="452" x2="487" y2="468" stroke="#e11d48" strokeWidth="2" />
            </motion.g>

            {/* 4. Stepped emerald branch: ORDER -> Kafka / Redis */}
            <motion.path
              d="M 236 336 L 122 336 L 122 374"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.2"
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pathLength: arrow4Progress }}
            />
            <motion.path
              d="M 116 365 L 122 375 L 128 365"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: arrow4Progress }}
            />
          </svg>

          {/* Node 0: Tilted Dark Code Card (schema.mmd) */}
          <motion.div
            style={{
              left: '3.2%',
              top: '3.2%',
              width: '36.2%',
              rotate: schemaRotate,
            }}
            className="absolute rounded-xl bg-[#11131b] text-zinc-100 border border-zinc-800 shadow-[0_18px_38px_rgba(0,0,0,0.35)] overflow-hidden"
          >
            <div className="px-3 py-1.5 border-b border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-zinc-600" />
                <span className="w-2 h-2 rounded-full bg-zinc-600" />
                <span className="w-2 h-2 rounded-full bg-zinc-600" />
              </div>
              <span className="font-mono text-[9px] text-zinc-400">schema.mmd</span>
            </div>
            <div className="p-2.5 sm:p-3 font-mono text-[8.5px] sm:text-[10.5px] leading-[1.45] space-y-0.5">
              {SCHEMA_LINES.slice(0, visibleLines).map((line) => (
                <div
                  key={line.num}
                  className={
                    line.accent === 'rose'
                      ? 'text-[#f43f5e] font-semibold'
                      : line.accent === 'amber'
                        ? 'text-[#f59e0b]'
                        : line.accent === 'emerald'
                          ? 'text-[#10b981]'
                          : 'text-zinc-200'
                  }
                >
                  {line.text}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Node 1: USER ER Card */}
          <motion.div
            style={{
              left: '50%',
              top: '6.8%',
              width: '27%',
              opacity: userOpacity,
              y: userY,
            }}
            className="absolute rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl overflow-hidden"
          >
            <div className="bg-[#e11d48] text-white px-3 py-1.5 text-[10px] sm:text-xs font-bold tracking-wide">
              USER
            </div>
            <div className="divide-y divide-[var(--border)] text-[9px] sm:text-[11px]">
              <div className="px-3 py-1.5 flex items-center justify-between">
                <span className="font-semibold">id</span>
                <span className="flex items-center gap-1.5 font-mono text-[var(--text-muted)]">
                  <span>int</span>
                  <span className="px-1 py-0.2 rounded bg-[#e11d48]/15 text-[#e11d48] font-bold text-[8px]">
                    PK
                  </span>
                </span>
              </div>
              <div className="px-3 py-1.5 flex items-center justify-between">
                <span className="font-medium">email</span>
                <span className="font-mono text-[var(--text-muted)]">string</span>
              </div>
              <div className="px-3 py-1.5 flex items-center justify-between">
                <span className="font-medium">name</span>
                <span className="font-mono text-[var(--text-muted)]">string</span>
              </div>
            </div>
          </motion.div>

          {/* Node 2: ORDER ER Card (Selected + Cursor) */}
          <motion.div
            style={{
              left: '31%',
              top: '44.5%',
              width: '30.2%',
              opacity: orderOpacity,
              scale: orderScale,
            }}
            className="absolute"
          >
            <motion.div
              style={{ opacity: selectionOpacity }}
              className="absolute -inset-2 border border-[#e11d48] rounded-sm"
            >
              <span className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-[#e11d48]" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-[#e11d48]" />
              <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-[#e11d48]" />
              <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-[#e11d48]" />
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#e11d48] text-white font-mono text-[9px] font-semibold whitespace-nowrap shadow">
                316 × 250
              </span>
            </motion.div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden relative">
              <div className="bg-[#e11d48] text-white px-3 py-1.5 text-[10px] sm:text-xs font-bold tracking-wide">
                ORDER
              </div>
              <div className="divide-y divide-[var(--border)] text-[9px] sm:text-[11px]">
                <div className="px-3 py-1.5 flex items-center justify-between">
                  <span className="font-semibold">id</span>
                  <span className="flex items-center gap-1.5 font-mono text-[var(--text-muted)]">
                    <span>int</span>
                    <span className="px-1 py-0.2 rounded bg-[#e11d48]/15 text-[#e11d48] font-bold text-[8px]">
                      PK
                    </span>
                  </span>
                </div>
                <div className="px-3 py-1.5 flex items-center justify-between">
                  <span className="font-medium">user_id</span>
                  <span className="flex items-center gap-1.5 font-mono text-[var(--text-muted)]">
                    <span>int</span>
                    <span className="px-1 py-0.2 rounded bg-[#f59e0b]/15 text-[#f59e0b] font-bold text-[8px]">
                      FK
                    </span>
                  </span>
                </div>
                <div className="px-3 py-1.5 flex items-center justify-between">
                  <span className="font-medium">product_id</span>
                  <span className="flex items-center gap-1.5 font-mono text-[var(--text-muted)]">
                    <span>int</span>
                    <span className="px-1 py-0.2 rounded bg-[#f59e0b]/15 text-[#f59e0b] font-bold text-[8px]">
                      FK
                    </span>
                  </span>
                </div>
                <div className="px-3 py-1.5 flex items-center justify-between">
                  <span className="font-medium">total</span>
                  <span className="font-mono text-[var(--text-muted)]">decimal</span>
                </div>
              </div>

              <motion.div
                style={{ x: cursorX, y: cursorY, opacity: selectionOpacity }}
                className="absolute top-1.5 right-6 drop-shadow-md"
              >
                <Cursor
                  size={22}
                  weight="fill"
                  className="text-zinc-950 stroke-white stroke-[12]"
                />
              </motion.div>
            </div>
          </motion.div>

          {/* Node 3: PRODUCT ER Card */}
          <motion.div
            style={{
              left: '65.2%',
              top: '68.8%',
              width: '28.2%',
              opacity: productOpacity,
              y: productY,
            }}
            className="absolute rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl overflow-hidden"
          >
            <div className="bg-[#e11d48] text-white px-3 py-1.5 text-[10px] sm:text-xs font-bold tracking-wide">
              PRODUCT
            </div>
            <div className="divide-y divide-[var(--border)] text-[9px] sm:text-[11px]">
              <div className="px-3 py-1.5 flex items-center justify-between">
                <span className="font-semibold">id</span>
                <span className="flex items-center gap-1.5 font-mono text-[var(--text-muted)]">
                  <span>int</span>
                  <span className="px-1 py-0.2 rounded bg-[#e11d48]/15 text-[#e11d48] font-bold text-[8px]">
                    PK
                  </span>
                </span>
              </div>
              <div className="px-3 py-1.5 flex items-center justify-between">
                <span className="font-medium">title</span>
                <span className="font-mono text-[var(--text-muted)]">string</span>
              </div>
              <div className="px-3 py-1.5 flex items-center justify-between">
                <span className="font-medium">price</span>
                <span className="font-mono text-[var(--text-muted)]">decimal</span>
              </div>
            </div>
          </motion.div>

          {/* Node 4: Infra Icons Branch (Kafka + Redis) */}
          <motion.div
            style={{
              left: '4%',
              top: '67.5%',
              width: '23.8%',
              opacity: infraOpacity,
              y: infraY,
            }}
            className="absolute space-y-2"
          >
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 shadow-md flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <NodeIcon icon="kafka" size={14} />
              </span>
              <span className="text-[10px] sm:text-xs font-medium truncate">
                Kafka Events
              </span>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 shadow-md flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <NodeIcon icon="redis" size={14} />
              </span>
              <span className="text-[10px] sm:text-xs font-medium truncate">
                Redis Cache
              </span>
            </div>
          </motion.div>

          {/* Stage 4: Export Ready Pill */}
          <motion.div
            style={{
              right: '4%',
              top: '56%',
              opacity: exportBadgeOpacity,
              scale: exportBadgeScale,
            }}
            className="absolute rounded-xl border border-[#10b981]/60 bg-[var(--surface)]/95 px-3 py-2 shadow-xl flex items-center gap-2"
          >
            <DownloadSimple size={14} className="text-[#10b981]" weight="bold" />
            <span className="text-[10px] sm:text-xs font-semibold">
              Transparent SVG · 2x PNG
            </span>
            <Check size={13} className="text-[#10b981]" weight="bold" />
          </motion.div>
        </motion.div>

        {/* Soft Hazy Radial Veil keeping foreground typography legible */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, var(--landing-veil-center) 0%, var(--landing-veil-mid) 58%, transparent 100%)',
          }}
        />
      </div>

      {/* Full-Width Studio Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--bg)]/88 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Left: Geometric Multi-Tone Mark + Brand + Inline Menu */}
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <svg
                width="20"
                height="24"
                viewBox="0 0 20 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect x="2" y="1" width="7.5" height="7" rx="3.5" fill="#e11d48" />
                <rect x="10.5" y="1" width="7.5" height="7" rx="3.5" fill="#fb7185" />
                <rect x="2" y="8.5" width="7.5" height="7" rx="3.5" fill="#f59e0b" />
                <circle cx="14.25" cy="12" r="3.5" fill="#10b981" />
                <path
                  d="M2 19.5C2 17.567 3.567 16 5.5 16H9.5V19.5C9.5 21.433 7.933 23 6 23C3.791 23 2 21.433 2 19.5Z"
                  fill="#e11d48"
                />
              </svg>
              <span className="font-semibold text-[15px] tracking-tight text-[var(--text)] whitespace-nowrap">
                Mermaid Studio
              </span>
            </Link>

            <nav
              onMouseLeave={() => setOpenMenu(null)}
              className="hidden lg:flex items-center gap-5 text-[13px] font-medium text-[var(--text)]/80"
            >
              <Link
                href="/editor"
                className="hover:text-[var(--text)] transition-colors whitespace-nowrap py-2"
              >
                Canvas
              </Link>

              {/* Diagrams Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setOpenMenu('diagrams')}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(openMenu === 'diagrams' ? null : 'diagrams')
                  }
                  className="inline-flex items-center gap-1 py-2 hover:text-[var(--text)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Diagrams</span>
                  <CaretDown size={11} weight="bold" className="opacity-70" />
                </button>
                {openMenu === 'diagrams' && (
                  <div className="absolute left-0 top-full pt-1 w-56">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl p-1.5 space-y-0.5">
                      {[
                        { label: 'Flowchart', desc: 'Process & system flows' },
                        { label: 'Sequence Diagram', desc: 'Service lifelines & calls' },
                        { label: 'ER Schema', desc: 'Tables, PK/FK & crow’s-foot' },
                        { label: 'Class Diagram', desc: 'Entities & relationships' },
                      ].map((mode) => (
                        <Link
                          key={mode.label}
                          href="/editor"
                          onClick={() => setOpenMenu(null)}
                          className="block px-3 py-2 rounded-lg hover:bg-[var(--surface-subtle)] transition-colors"
                        >
                          <div className="text-xs font-semibold text-[var(--text)]">
                            {mode.label}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {mode.desc}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Templates Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setOpenMenu('templates')}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(openMenu === 'templates' ? null : 'templates')
                  }
                  className="inline-flex items-center gap-1 py-2 hover:text-[var(--text)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Templates</span>
                  <CaretDown size={11} weight="bold" className="opacity-70" />
                </button>
                {openMenu === 'templates' && (
                  <div className="absolute left-0 top-full pt-1 w-64">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl p-1.5 space-y-0.5">
                      {DIAGRAM_TEMPLATES.slice(0, 4).map((tpl) => (
                        <Link
                          key={tpl.id}
                          href="/editor?templates=1"
                          onClick={() => setOpenMenu(null)}
                          className="block px-3 py-2 rounded-lg hover:bg-[var(--surface-subtle)] transition-colors"
                        >
                          <div className="text-xs font-semibold text-[var(--text)] truncate">
                            {tpl.title}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {tpl.category}
                          </div>
                        </Link>
                      ))}
                      <Link
                        href="/editor?templates=1"
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center justify-between px-3 py-2 mt-1 border-t border-[var(--border)] text-xs font-semibold text-[#e11d48] hover:bg-[var(--surface-subtle)] rounded-lg transition-colors"
                      >
                        <span>Browse all 10 templates</span>
                        <ArrowRight size={12} weight="bold" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Infra Icons + New Pill Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setOpenMenu('icons')}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenMenu(openMenu === 'icons' ? null : 'icons')
                  }
                  className="inline-flex items-center gap-1.5 py-2 hover:text-[var(--text)] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Icons</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#10b981] text-white text-[10px] font-semibold leading-none">
                    New
                  </span>
                  <CaretDown size={11} weight="bold" className="opacity-70" />
                </button>
                {openMenu === 'icons' && (
                  <div className="absolute left-0 top-full pt-1 w-60">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl p-2 space-y-1">
                      <div className="grid grid-cols-2 gap-1">
                        {NODE_ICONS.filter((n) =>
                          ['kafka', 'redis', 'kubernetes', 'ai', 'database', 'cloud'].includes(
                            n.id
                          )
                        ).map((ic) => (
                          <Link
                            key={ic.id}
                            href="/editor"
                            onClick={() => setOpenMenu(null)}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--surface-subtle)] text-xs text-[var(--text)] transition-colors"
                          >
                            <NodeIcon icon={ic.id} size={13} />
                            <span className="truncate">{ic.label}</span>
                          </Link>
                        ))}
                      </div>
                      <a
                        href="#icons"
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center justify-between px-2.5 py-1.5 border-t border-[var(--border)] text-xs font-semibold text-[#10b981] hover:bg-[var(--surface-subtle)] rounded-lg transition-colors"
                      >
                        <span>View all 32 icons</span>
                        <ArrowRight size={12} weight="bold" />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <a
                href="#features"
                className="hover:text-[var(--text)] transition-colors whitespace-nowrap py-2"
              >
                Features
              </a>

              <a
                href="#features"
                className="hover:text-[var(--text)] transition-colors whitespace-nowrap py-2"
              >
                Exports
              </a>
            </nav>
          </div>

          {/* Right: Pill Search + Theme Toggle + Outlined Studio Button */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="relative hidden md:block">
              <MagnifyingGlass
                size={14}
                weight="bold"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                placeholder="Search"
                aria-label="Search templates and icons"
                className="w-44 xl:w-56 h-8.5 pl-8 pr-3 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)]/70 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#e11d48]/60 transition-colors"
              />

              {searchFocused && trimmedQuery.length > 0 && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl p-1.5 space-y-1 z-50">
                  {matchedTemplates.map((tpl) => (
                    <Link
                      key={tpl.id}
                      href="/editor?templates=1"
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[var(--surface-subtle)] text-xs text-[var(--text)]"
                    >
                      <span className="truncate font-medium">{tpl.title}</span>
                      <span className="text-[10px] text-[var(--text-muted)] ml-2 shrink-0">
                        Template
                      </span>
                    </Link>
                  ))}
                  {matchedIcons.map((ic) => (
                    <Link
                      key={ic.id}
                      href="/editor"
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--surface-subtle)] text-xs text-[var(--text)]"
                    >
                      <NodeIcon icon={ic.id} size={13} />
                      <span className="truncate font-medium">{ic.label}</span>
                      <span className="ml-auto text-[10px] text-[var(--text-muted)]">
                        Icon
                      </span>
                    </Link>
                  ))}
                  {matchedTemplates.length === 0 && matchedIcons.length === 0 && (
                    <div className="px-2.5 py-2 text-[11px] text-[var(--text-muted)]">
                      No templates or icons match &ldquo;{searchQuery}&rdquo;
                    </div>
                  )}
                </div>
              )}
            </div>

            <ThemeSwitcher />

            <Link
              href="/editor"
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg border border-[var(--text)]/25 bg-[var(--surface)] text-[var(--text)] hover:bg-[#e11d48] hover:text-white hover:border-[#e11d48] font-semibold text-xs transition-all whitespace-nowrap"
            >
              <span>Open Studio</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* HERO OVER HAZY BACKGROUND */}
        <section className="max-w-5xl mx-auto px-5 pt-36 pb-28 sm:pt-35 sm:pb-36 flex flex-col items-center justify-center text-center space-y-5">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-[-0.04em] leading-[1.06]"
          >
            <span className="block">Draw architecture visually.</span>
            <span className="block">
              Ship clean <span className="text-[#e11d48]">Mermaid.</span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="text-sm sm:text-[15px] text-[var(--text)]/75 max-w-lg leading-relaxed"
          >
            Canvas &amp; Mermaid code in sync · Dagre layout · Transparent SVG &amp; PNG.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="flex flex-wrap items-center justify-center gap-3 pt-1"
          >
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e11d48] text-white font-semibold text-sm hover:bg-[#be123c] transition-colors shadow-lg shadow-[#e11d48]/20"
            >
              <span>Launch Canvas Editor</span>
              <ArrowRight size={16} weight="bold" />
            </Link>

            <Link
              href="/editor?templates=1"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-sm hover:border-[#10b981] text-sm font-medium text-[var(--text)] transition-colors"
            >
              <SquaresFour size={16} className="text-[#10b981]" weight="bold" />
              <span>Browse 10 Templates</span>
            </Link>
          </motion.div>
        </section>

        {/* DUAL-TRACK ICON MARQUEE (No Heavy Header) */}
        <section id="icons" className="relative pt-4 pb-16 sm:pt-6 sm:pb-20">
          <div className="max-w-6xl mx-auto px-5">
            <div className="space-y-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] py-1">
              {/* Track 1 */}
              <div className="flex w-max gap-3 animate-marquee-left [animation:marquee-left_34s_linear_infinite] hover:[animation-play-state:paused]">
                {[...NODE_ICONS.slice(0, 16), ...NODE_ICONS.slice(0, 16)].map((item, idx) => (
                  <Link
                    key={`t1-${item.id}-${idx}`}
                    href="/editor"
                    title={item.description}
                    className="glass-card group shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/55 backdrop-blur-xl hover:border-[#e11d48] shadow-sm transition-colors"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[var(--surface-subtle)]/80 border border-[var(--border)] group-hover:border-[#e11d48]/60 flex items-center justify-center text-[var(--text)] group-hover:text-[#e11d48] transition-colors shrink-0">
                      <NodeIcon icon={item.id} size={15} />
                    </span>
                    <span className="text-xs font-medium text-[var(--text)] whitespace-nowrap">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>

              {/* Track 2 */}
              <div className="flex w-max gap-3 animate-marquee-right [animation:marquee-right_38s_linear_infinite] hover:[animation-play-state:paused]">
                {[...NODE_ICONS.slice(16), ...NODE_ICONS.slice(16)].map((item, idx) => (
                  <Link
                    key={`t2-${item.id}-${idx}`}
                    href="/editor"
                    title={item.description}
                    className="glass-card group shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/55 backdrop-blur-xl hover:border-[#10b981] shadow-sm transition-colors"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[var(--surface-subtle)]/80 border border-[var(--border)] group-hover:border-[#10b981]/60 flex items-center justify-center text-[var(--text)] group-hover:text-[#10b981] transition-colors shrink-0">
                      <NodeIcon icon={item.id} size={15} />
                    </span>
                    <span className="text-xs font-medium text-[var(--text)] whitespace-nowrap">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* GLASSMORPHIC FEATURE CARDS */}
        <section id="features" className="relative max-w-6xl mx-auto px-5 pt-16 pb-20 sm:pt-24 sm:pb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                icon: <Code size={18} weight="bold" className="text-[#e11d48]" />,
                title: 'Bidirectional Live Sync',
                body: 'Edit nodes visually on the canvas or write Mermaid syntax directly—changes stay synced in real time while preserving icons and colors.',
              },
              {
                icon: <DownloadSimple size={18} weight="bold" className="text-[#10b981]" />,
                title: 'Transparent SVG & 2x PNG',
                body: 'Download crisp vector SVGs with embedded icons or high-res transparent PNGs straight from the canvas for docs, slides, and READMEs.',
              },
              {
                icon: <GridFour size={18} weight="bold" className="text-[#f59e0b]" />,
                title: 'Dagre Auto-Layout & 16px Snap',
                body: 'Arrange complex flows cleanly with one keystroke (L) or toggle 16px grid snapping (G) for pixel-aligned architecture diagrams.',
              },
              {
                icon: <ShareNetwork size={18} weight="bold" className="text-[#e11d48]" />,
                title: '4 Diagram Modes & Share Links',
                body: 'Switch between Flowchart, Sequence, ER, and Class diagrams, undo/redo edits cleanly, and share interactive URLs with zero sign-up.',
              },
            ].map((feat, idx) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="glass-card rounded-2xl border border-[var(--border)]/80 bg-[var(--surface)]/45 backdrop-blur-xl p-6 shadow-[0_10px_35px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.06)] space-y-2.5"
              >
                <div className="w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)]/70 flex items-center justify-center">
                  {feat.icon}
                </div>
                <h3 className="text-base font-semibold tracking-tight text-[var(--text)]">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  {feat.body}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* STYLED SIGNATURE SIGN-OFF AFTER SCROLL */}
        <section className="relative max-w-4xl mx-auto px-5 pt-4 pb-16 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.45 }}
            className="inline-flex flex-col items-center gap-2"
          >
            <svg
              width="128"
              height="34"
              viewBox="0 0 128 34"
              fill="none"
              aria-hidden="true"
              className="text-[#e11d48]"
            >
              <motion.path
                d="M 6 24 C 16 10, 22 26, 30 16 C 36 8, 40 24, 48 18 C 56 12, 62 22, 74 15 C 84 9, 92 20, 104 14 C 110 11, 117 15, 122 12"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.2 }}
                whileInView={{ pathLength: 1, opacity: 0.9 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <p className="text-xs italic tracking-wide text-[var(--text-muted)] font-serif">
              sketch fast, ship clean —{' '}
              <span className="not-italic font-mono text-[11px] text-[var(--text)]">
                mermaid studio
              </span>
            </p>
          </motion.div>
        </section>

        <footer className="border-t border-[var(--border)]/70 py-6 px-5 text-xs text-[var(--text-muted)]">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>Mermaid Studio — Low-Code Visual Diagram Editor</span>
            <Link href="/editor" className="hover:text-[var(--text)] transition-colors">
              Launch Editor
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
