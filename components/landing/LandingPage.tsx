'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  AnimatePresence,
} from 'motion/react';
import {
  FlowArrow,
  ArrowRight,
  ArrowDown,
  SquaresFour,
  DownloadSimple,
  Check,
  Code,
  Cursor,
} from '@phosphor-icons/react';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { NodeIcon } from '@/components/canvas/nodes/NodeIcon';
import { NODE_ICONS } from '@/lib/nodeIcons';

interface WorkflowStepInfo {
  step: string;
  title: string;
  description: string;
  codeHint: string;
}

const WORKFLOW_STEPS: WorkflowStepInfo[] = [
  {
    step: '01',
    title: 'Write Mermaid or drop your first entity',
    description:
      'Start in syntax or drag shapes directly onto the dotted canvas. Changes sync both ways on every keystroke.',
    codeHint: 'erDiagram → USER',
  },
  {
    step: '02',
    title: 'Connect nodes & inspect dimensions',
    description:
      'Press A to wire crow’s-foot or arrow connectors. Select any card to resize, rename, tint, or attach icons.',
    codeHint: 'USER ||--o{ ORDER : places',
  },
  {
    step: '03',
    title: 'Expand with ER tables & 32 infra icons',
    description:
      'Mix ER schemas, flowcharts, and infrastructure icons like Kafka, Redis, and Kubernetes in one diagram.',
    codeHint: 'ORDER }o--|| PRODUCT : has',
  },
  {
    step: '04',
    title: 'Auto-layout & export transparent SVG / PNG',
    description:
      'Snap to a 16px grid, run Dagre auto-layout with L, and download crisp transparent vector SVG or 2x PNG.',
    codeHint: 'Export SVG · 2x PNG · URL',
  },
];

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
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [iconCategory, setIconCategory] = useState<
    'all' | 'compute' | 'messaging' | 'data' | 'network'
  >('all');

  const { scrollYProgress } = useScroll({
    target: scrollTrackRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (latest < 0.25) setActiveStep(0);
    else if (latest < 0.55) setActiveStep(1);
    else if (latest < 0.8) setActiveStep(2);
    else setActiveStep(3);
  });

  // Scroll-driven transforms across the 4 workflow stages
  const railFillScaleY = useTransform(smoothProgress, [0, 1], [0.06, 1]);

  // Stage 1: schema.mmd -> dotted crimson arrow -> USER
  const schemaRotate = useTransform(smoothProgress, [0, 0.25], [-3.5, -2]);
  const arrow1Progress = useTransform(smoothProgress, [0.02, 0.22], [0, 1]);
  const userOpacity = useTransform(smoothProgress, [0.06, 0.22], [0.25, 1]);
  const userY = useTransform(smoothProgress, [0.06, 0.22], [18, 0]);

  // Stage 2: USER -> stepped crow's-foot -> ORDER (selected + cursor)
  const arrow2Progress = useTransform(smoothProgress, [0.24, 0.44], [0, 1]);
  const orderOpacity = useTransform(smoothProgress, [0.3, 0.48], [0, 1]);
  const orderScale = useTransform(smoothProgress, [0.3, 0.48], [0.92, 1]);
  const selectionOpacity = useTransform(smoothProgress, [0.38, 0.52], [0, 1]);
  const cursorX = useTransform(smoothProgress, [0.34, 0.54], [64, 0]);
  const cursorY = useTransform(smoothProgress, [0.34, 0.54], [38, 0]);

  // Stage 3: ORDER -> PRODUCT + Kafka/Redis branch
  const arrow3Progress = useTransform(smoothProgress, [0.54, 0.72], [0, 1]);
  const productOpacity = useTransform(smoothProgress, [0.58, 0.76], [0, 1]);
  const productY = useTransform(smoothProgress, [0.58, 0.76], [20, 0]);

  const arrow4Progress = useTransform(smoothProgress, [0.64, 0.82], [0, 1]);
  const infraOpacity = useTransform(smoothProgress, [0.68, 0.86], [0, 1]);
  const infraY = useTransform(smoothProgress, [0.68, 0.86], [18, 0]);

  // Stage 4: Export Ready badge
  const exportBadgeOpacity = useTransform(smoothProgress, [0.82, 0.96], [0, 1]);
  const exportBadgeScale = useTransform(smoothProgress, [0.82, 0.96], [0.9, 1]);

  // Code lines reveal count
  const codeReveal = useTransform(smoothProgress, [0, 0.7], [3, 8]);
  const [visibleLines, setVisibleLines] = useState(4);
  useMotionValueEvent(codeReveal, 'change', (v) => {
    setVisibleLines(Math.max(3, Math.min(8, Math.round(v))));
  });

  const filteredIcons =
    iconCategory === 'all'
      ? NODE_ICONS
      : NODE_ICONS.filter((i) => i.category === iconCategory);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative selection:bg-[#e11d48]/20">
      {/* Subtle architectural dot backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(var(--border) 1.25px, transparent 1.25px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[#e11d48] shadow-xs">
              <FlowArrow size={19} weight="bold" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-tight">
                Mermaid Studio
              </span>
              <span className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
                v1.0
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[var(--text-muted)]">
            <a href="#workflow-scroll" className="hover:text-[var(--text)] transition-colors">
              Live Workflow
            </a>
            <a href="#icons" className="hover:text-[var(--text)] transition-colors">
              32 Icons
            </a>
            <Link href="/editor?templates=1" className="hover:text-[var(--text)] transition-colors">
              Templates
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeSwitcher />
            <Link
              href="/editor"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#e11d48] text-white font-semibold text-xs hover:bg-[#be123c] transition-colors shadow-sm"
            >
              <span>Open Studio</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* COMPACT HERO INTRO */}
        <section className="max-w-5xl mx-auto px-5 pt-14 pb-8 text-center space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text-muted)]"
          >
            <span className="w-2 h-2 rounded-full bg-[#e11d48]" />
            <span>Code ↔ Canvas Diagram Studio</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="text-4xl sm:text-6xl font-bold tracking-[-0.04em] leading-[1.06] max-w-3xl mx-auto"
          >
            Scroll to build your diagram workflow.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl mx-auto leading-relaxed"
          >
            Write Mermaid syntax or drag shapes and 32 architecture icons onto a live
            canvas. Auto-layout with Dagre and export transparent vector SVG or 2x PNG.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[#10b981] text-sm font-medium text-[var(--text)] transition-colors"
            >
              <SquaresFour size={16} className="text-[#10b981]" weight="bold" />
              <span>Browse 10 Templates</span>
            </Link>
          </motion.div>

          <div className="pt-4 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
            <ArrowDown size={14} className="animate-bounce text-[#e11d48]" />
            <span>Scroll down to watch the workflow construct step by step</span>
          </div>
        </section>

        {/* VERTICAL SCROLL-BUILT WORKFLOW TRACK */}
        <section
          id="workflow-scroll"
          ref={scrollTrackRef}
          className="relative max-w-6xl mx-auto px-4 sm:px-6 min-h-[280vh] pb-16"
        >
          <div className="sticky top-16 h-[calc(100vh-4.5rem)] flex items-center">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left Vertical Step Progress Rail */}
              <div className="lg:col-span-4 space-y-3 order-2 lg:order-1 hidden lg:block">
                <div className="relative pl-5 space-y-4">
                  {/* Track Line */}
                  <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-[var(--border)] rounded-full overflow-hidden">
                    <motion.div
                      style={{ scaleY: railFillScaleY, transformOrigin: 'top' }}
                      className="w-full h-full bg-[#e11d48]"
                    />
                  </div>

                  {WORKFLOW_STEPS.map((item, idx) => {
                    const isCurrent = activeStep === idx;
                    const isDone = activeStep > idx;
                    return (
                      <div
                        key={item.step}
                        className={`relative rounded-xl border p-3.5 transition-all duration-200 ${
                          isCurrent
                            ? 'border-[#e11d48]/60 bg-[var(--surface)] shadow-lg'
                            : 'border-[var(--border)] bg-[var(--surface)]/55 opacity-70'
                        }`}
                      >
                        <span
                          className={`absolute -left-[19px] top-4 w-2.5 h-2.5 rounded-full border-2 transition-colors ${
                            isCurrent
                              ? 'bg-[#e11d48] border-[var(--bg)]'
                              : isDone
                                ? 'bg-[#10b981] border-[var(--bg)]'
                                : 'bg-[var(--surface)] border-[var(--border)]'
                          }`}
                        />
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-mono text-[10px] font-semibold text-[#e11d48]">
                            STEP {item.step}
                          </span>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-muted)]">
                            {item.codeHint}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-[var(--text)]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Interactive Scroll-Driven Diagram Stage */}
              <div className="lg:col-span-8 order-1 lg:order-2">
                {/* Mobile Step Banner */}
                <div className="lg:hidden mb-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] text-[#e11d48] font-semibold">
                      STEP {WORKFLOW_STEPS[activeStep].step}
                    </span>
                    <div className="text-xs font-semibold">
                      {WORKFLOW_STEPS[activeStep].title}
                    </div>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-muted)] shrink-0">
                    {WORKFLOW_STEPS[activeStep].codeHint}
                  </span>
                </div>

                {/* Aspect-Matched Coordinate Stage (760 x 560) */}
                <div
                  className="relative w-full aspect-[760/560] rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-sm shadow-2xl overflow-hidden"
                  style={{
                    backgroundImage:
                      'radial-gradient(var(--border) 1.1px, transparent 1.1px)',
                    backgroundSize: '18px 18px',
                  }}
                >
                  {/* SVG Connectors Overlay (exact 760 x 560 coordinate system) */}
                  <svg
                    viewBox="0 0 760 560"
                    className="absolute inset-0 w-full h-full pointer-events-none"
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
                    {/* Crow's-foot ticks on USER -> ORDER */}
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
                      <span className="font-mono text-[9px] text-zinc-400">
                        schema.mmd
                      </span>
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

                  {/* Node 2: ORDER ER Card (Selected with Bounding Box + Handles + Cursor) */}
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
                    {/* Crimson selection frame + corner handles */}
                    <motion.div
                      style={{ opacity: selectionOpacity }}
                      className="pointer-events-none absolute -inset-2 border border-[#e11d48] rounded-sm"
                    >
                      <span className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-[#e11d48]" />
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-[#e11d48]" />
                      <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-[#e11d48]" />
                      <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-[#e11d48]" />

                      <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#e11d48] text-white font-mono text-[9px] font-semibold whitespace-nowrap shadow">
                        316 × 250
                      </span>
                    </motion.div>

                    {/* Card body */}
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden relative">
                      <div className="bg-[#e11d48] text-white px-3 py-1.5 text-[10px] sm:text-xs font-bold tracking-wide flex items-center justify-between">
                        <span>ORDER</span>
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

                      {/* Animated Pointer Cursor */}
                      <motion.div
                        style={{ x: cursorX, y: cursorY, opacity: selectionOpacity }}
                        className="pointer-events-none absolute top-1.5 right-6 drop-shadow-md"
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

                  {/* Node 4: Live Architecture Icon Branch (Kafka + Redis) */}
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
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 32 ARCHITECTURE ICONS GALLERY */}
        <section id="icons" className="max-w-6xl mx-auto px-5 py-16 border-t border-[var(--border)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                32 Architecture & Infrastructure Icons
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-1.5">
                Kafka, Redis, Kubernetes, Containers, AI / LLM, Gateways, and more—ready
                to drop onto your canvas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-[var(--surface)] p-1 rounded-xl border border-[var(--border)]">
              {(['all', 'compute', 'messaging', 'data', 'network'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setIconCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                    iconCategory === cat
                      ? 'bg-[#e11d48] text-white font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <motion.div
            layout
            className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5"
          >
            <AnimatePresence mode="popLayout">
              {filteredIcons.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.18 }}
                >
                  <Link
                    href="/editor"
                    title={item.description}
                    className="group flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[#e11d48] transition-colors text-center"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] group-hover:border-[#e11d48]/60 flex items-center justify-center text-[var(--text)] group-hover:text-[#e11d48] transition-colors">
                      <NodeIcon icon={item.id} size={17} />
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text)] truncate w-full">
                      {item.label}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* CLOSING CTA */}
        <section className="max-w-6xl mx-auto px-5 py-16">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#10b981]">
                <Code size={14} weight="bold" />
                <span>Flowchart · Sequence · ER · Class</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Ready to build your diagram?
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Open the canvas studio—zero sign-up, instant transparent SVG/PNG export.
              </p>
            </div>
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#e11d48] text-white font-semibold text-sm hover:bg-[#be123c] transition-colors shadow-lg shadow-[#e11d48]/20 shrink-0"
            >
              <span>Open Studio</span>
              <ArrowRight size={16} weight="bold" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-6 px-5 text-xs text-[var(--text-muted)]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Mermaid Studio — Low-Code Visual Diagram Editor</span>
          <Link href="/editor" className="hover:text-[var(--text)] transition-colors">
            Launch Editor
          </Link>
        </div>
      </footer>
    </div>
  );
}
