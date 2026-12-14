'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  FlowArrow,
  ArrowRight,
  SquaresFour,
  DownloadSimple,
  ArrowsOutCardinal,
  Code,
  Check,
  GridFour,
  ShareNetwork,
  Keyboard,
} from '@phosphor-icons/react';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { NodeIcon } from '@/components/canvas/nodes/NodeIcon';
import { NODE_ICONS } from '@/lib/nodeIcons';
import type { NodeIconId } from '@/types/graph';

interface DemoNode {
  id: string;
  label: string;
  icon?: NodeIconId;
  shape: 'rect' | 'round' | 'diamond' | 'stadium';
  x: number;
  y: number;
}

interface DemoEdge {
  id: string;
  from: string;
  to: string;
  dashed?: boolean;
  label?: string;
}

interface DemoPreset {
  id: string;
  title: string;
  badge: string;
  nodes: DemoNode[];
  edges: DemoEdge[];
  mermaid: string[];
}

const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'events',
    title: 'Event Pipeline',
    badge: 'flowchart TD',
    nodes: [
      { id: 'client', label: 'Client', icon: 'client', shape: 'rect', x: 34, y: 36 },
      { id: 'gateway', label: 'API Gateway', icon: 'gateway', shape: 'rect', x: 240, y: 36 },
      { id: 'kafka', label: 'Kafka', icon: 'kafka', shape: 'rect', x: 132, y: 152 },
      { id: 'worker', label: 'Worker', icon: 'worker', shape: 'rect', x: 34, y: 266 },
      { id: 'redis', label: 'Redis', icon: 'redis', shape: 'rect', x: 244, y: 266 },
    ],
    edges: [
      { id: 'e1', from: 'client', to: 'gateway', label: 'HTTPS' },
      { id: 'e2', from: 'gateway', to: 'kafka' },
      { id: 'e3', from: 'kafka', to: 'worker', dashed: true },
      { id: 'e4', from: 'kafka', to: 'redis' },
    ],
    mermaid: [
      'flowchart TD',
      '  client["Client"] -->|HTTPS| gateway["API Gateway"]',
      '  gateway --> kafka["Kafka"]',
      '  kafka -.-> worker["Worker"]',
      '  kafka --> redis["Redis"]',
    ],
  },
  {
    id: 'auth',
    title: 'Auth Flow',
    badge: 'flowchart TD',
    nodes: [
      { id: 'browser', label: 'Web App', icon: 'browser', shape: 'stadium', x: 132, y: 28 },
      { id: 'auth', label: 'Auth / IAM', icon: 'auth', shape: 'rect', x: 132, y: 132 },
      { id: 'server', label: 'Server', icon: 'server', shape: 'rect', x: 34, y: 256 },
      { id: 'logs', label: 'Logs / CLI', icon: 'logs', shape: 'rect', x: 242, y: 256 },
    ],
    edges: [
      { id: 'a1', from: 'browser', to: 'auth', label: 'JWT' },
      { id: 'a2', from: 'auth', to: 'server', label: 'allow' },
      { id: 'a3', from: 'auth', to: 'logs', dashed: true, label: 'audit' },
    ],
    mermaid: [
      'flowchart TD',
      '  browser(["Web App"]) -->|JWT| auth["Auth / IAM"]',
      '  auth -->|allow| server["Server"]',
      '  auth -. "audit" .-> logs["Logs / CLI"]',
    ],
  },
  {
    id: 'ai',
    title: 'AI Retrieval',
    badge: 'flowchart TD',
    nodes: [
      { id: 'api', label: 'REST / GraphQL', icon: 'api', shape: 'rect', x: 24, y: 36 },
      { id: 'ai', label: 'AI / LLM', icon: 'ai', shape: 'rect', x: 240, y: 36 },
      { id: 'search', label: 'Search Engine', icon: 'search', shape: 'rect', x: 132, y: 152 },
      { id: 'db', label: 'Database', icon: 'database', shape: 'rect', x: 34, y: 266 },
      { id: 'k8s', label: 'Kubernetes', icon: 'kubernetes', shape: 'rect', x: 236, y: 266 },
    ],
    edges: [
      { id: 'i1', from: 'api', to: 'ai' },
      { id: 'i2', from: 'ai', to: 'search', label: 'query' },
      { id: 'i3', from: 'search', to: 'db' },
      { id: 'i4', from: 'ai', to: 'k8s', dashed: true },
    ],
    mermaid: [
      'flowchart TD',
      '  api["REST / GraphQL"] --> ai["AI / LLM"]',
      '  ai -->|query| search["Search Engine"]',
      '  search --> db["Database"]',
      '  ai -.-> k8s["Kubernetes"]',
    ],
  },
];

function getNodeCenter(node: DemoNode) {
  return { x: node.x + 76, y: node.y + 24 };
}

function buildEdgePath(from: DemoNode, to: DemoNode) {
  const a = getNodeCenter(from);
  const b = getNodeCenter(to);
  const dx = Math.abs(b.x - a.x);
  const dy = Math.abs(b.y - a.y);

  if (dy < 30 && dx > 40) {
    const startX = a.x + 76;
    const endX = b.x - 76;
    const midX = (startX + endX) / 2;
    return {
      d: `M ${startX} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${endX} ${b.y}`,
      mx: midX,
      my: (a.y + b.y) / 2,
    };
  }

  const startY = a.y + 24;
  const endY = b.y - 24;
  const midY = (startY + endY) / 2;
  return {
    d: `M ${a.x} ${startY} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${endY}`,
    mx: (a.x + b.x) / 2,
    my: midY,
  };
}

export function LandingPage() {
  const [activePresetId, setActivePresetId] = useState<string>('events');
  const [iconCategory, setIconCategory] = useState<
    'all' | 'compute' | 'messaging' | 'data' | 'network'
  >('all');
  const [snapDemoOn, setSnapDemoOn] = useState(true);

  const activePreset =
    DEMO_PRESETS.find((p) => p.id === activePresetId) || DEMO_PRESETS[0];

  const filteredIcons =
    iconCategory === 'all'
      ? NODE_ICONS
      : NODE_ICONS.filter((i) => i.category === iconCategory);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative selection:bg-[#10b981]/20">
      {/* Subtle architectural dot backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(var(--border) 1.25px, transparent 1.25px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[#10b981] shadow-xs">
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
            <a href="#features" className="hover:text-[var(--text)] transition-colors">
              Features
            </a>
            <a href="#icons" className="hover:text-[var(--text)] transition-colors">
              32 Icons
            </a>
            <a href="#workflow" className="hover:text-[var(--text)] transition-colors">
              Workflow
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeSwitcher />
            <Link
              href="/editor"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#10b981] text-zinc-950 font-semibold text-xs hover:bg-[#059669] hover:text-white transition-colors shadow-sm"
            >
              <span>Open Studio</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section className="max-w-6xl mx-auto px-5 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs text-[var(--text-muted)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10b981]" />
                </span>
                <span>Live visual canvas + Mermaid code sync</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-[1.08]">
                Draw architecture visually. Ship clean Mermaid.
              </h1>

              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-lg">
                Drag shapes and infrastructure icons onto an infinite canvas, wire edges
                with one click, auto-arrange with Dagre, and export crisp transparent
                SVG or 2x PNG—all synced to Mermaid syntax in real time.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/editor"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10b981] text-zinc-950 font-semibold text-sm hover:bg-[#059669] hover:text-white transition-colors shadow-lg shadow-[#10b981]/15"
                >
                  <span>Launch Canvas Editor</span>
                  <ArrowRight size={16} weight="bold" />
                </Link>

                <Link
                  href="/editor?templates=1"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[#f59e0b]/70 text-sm font-medium text-[var(--text)] transition-colors"
                >
                  <SquaresFour size={16} className="text-[#f59e0b]" weight="bold" />
                  <span>Browse 10 Templates</span>
                </Link>
              </div>

              {/* Keyboard hint row */}
              <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-[10px] text-[var(--text)]">
                    /
                  </kbd>
                  Shapes & Icons
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-[10px] text-[var(--text)]">
                    A
                  </kbd>
                  Connect Nodes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-[10px] text-[var(--text)]">
                    L
                  </kbd>
                  Auto-Layout
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] font-mono text-[10px] text-[var(--text)]">
                    Ctrl+Z
                  </kbd>
                  Undo
                </span>
              </div>
            </motion.div>

            {/* Right Interactive Animated Diagram Preview */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden">
                {/* Window Chrome + Interactive Tabs */}
                <div className="px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-500/40" />
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-500/40" />
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-500/40" />
                  </div>

                  <div className="flex items-center gap-1 bg-[var(--surface)] p-0.5 rounded-lg border border-[var(--border)]">
                    {DEMO_PRESETS.map((preset) => {
                      const isActive = preset.id === activePreset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setActivePresetId(preset.id)}
                          className={`relative px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'text-[var(--text)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="hero-demo-tab"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)]"
                            />
                          )}
                          <span className="relative z-10">{preset.title}</span>
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[#10b981]">
                    {activePreset.badge}
                  </span>
                </div>

                {/* Live Animated Mini-Canvas */}
                <div
                  className="relative h-[340px] bg-[var(--bg)] overflow-hidden"
                  style={{
                    backgroundImage:
                      'radial-gradient(var(--border) 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                  }}
                >
                  {/* Animated Edges SVG */}
                  <svg
                    viewBox="0 0 430 340"
                    className="w-full h-full pointer-events-none"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    <defs>
                      <marker
                        id="lp-arrow"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5.5"
                        markerHeight="5.5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--edge)" />
                      </marker>
                    </defs>

                    <AnimatePresence mode="wait">
                      <motion.g
                        key={activePreset.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        {activePreset.edges.map((edge, idx) => {
                          const fromNode = activePreset.nodes.find((n) => n.id === edge.from);
                          const toNode = activePreset.nodes.find((n) => n.id === edge.to);
                          if (!fromNode || !toNode) return null;
                          const { d, mx, my } = buildEdgePath(fromNode, toNode);
                          return (
                            <g key={edge.id}>
                              <motion.path
                                d={d}
                                fill="none"
                                stroke="var(--edge)"
                                strokeWidth="1.8"
                                strokeDasharray={edge.dashed ? '5 4' : undefined}
                                markerEnd="url(#lp-arrow)"
                                initial={{ pathLength: 0, opacity: 0.3 }}
                                animate={{ pathLength: 1, opacity: 1 }}
                                transition={{ duration: 0.55, delay: idx * 0.08 }}
                              />
                              {/* Traveling data pulse */}
                              <circle r="3" fill={edge.dashed ? '#f59e0b' : '#10b981'}>
                                <animateMotion
                                  dur={`${2.1 + idx * 0.35}s`}
                                  repeatCount="indefinite"
                                  path={d}
                                />
                              </circle>
                              {edge.label && (
                                <g>
                                  <rect
                                    x={mx - 24}
                                    y={my - 10}
                                    width="48"
                                    height="20"
                                    rx="10"
                                    fill="var(--surface)"
                                    stroke="var(--border)"
                                    strokeWidth="1"
                                  />
                                  <text
                                    x={mx}
                                    y={my + 3.5}
                                    textAnchor="middle"
                                    fill="var(--text-muted)"
                                    fontSize="9.5"
                                    fontFamily="var(--font-mono)"
                                  >
                                    {edge.label}
                                  </text>
                                </g>
                              )}
                            </g>
                          );
                        })}
                      </motion.g>
                    </AnimatePresence>
                  </svg>

                  {/* Animated Nodes Layer */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="relative w-[430px] h-[340px] max-w-full">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activePreset.id}
                          className="relative w-full h-full"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          {activePreset.nodes.map((node, idx) => (
                            <motion.div
                              key={node.id}
                              initial={{ opacity: 0, scale: 0.9, y: 8 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              transition={{
                                type: 'spring',
                                stiffness: 360,
                                damping: 26,
                                delay: idx * 0.05,
                              }}
                              whileHover={{ y: -2 }}
                              style={{ left: `${(node.x / 430) * 100}%`, top: `${(node.y / 340) * 100}%` }}
                              className={`pointer-events-auto absolute w-[148px] h-[46px] px-2.5 border border-[var(--border)] bg-[var(--surface)] shadow-lg flex items-center gap-2 transition-colors hover:border-[#10b981] ${
                                node.shape === 'stadium' ? 'rounded-full justify-center' : 'rounded-lg'
                              }`}
                            >
                              {node.icon && (
                                <span className="w-7 h-7 rounded-md bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--text)] shrink-0">
                                  <NodeIcon icon={node.icon} size={15} />
                                </span>
                              )}
                              <span className="text-[11.5px] font-medium text-[var(--text)] truncate">
                                {node.label}
                              </span>
                            </motion.div>
                          ))}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Live Synchronized Mermaid Code Strip */}
                <div className="border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 font-mono text-[11px] leading-relaxed overflow-x-auto">
                  <div className="flex items-center justify-between mb-1.5 text-[10px] text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Code size={12} className="text-[#10b981]" weight="bold" />
                      <span>Generated Mermaid Syntax</span>
                    </span>
                    <span className="text-[#10b981]">Synced</span>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.pre
                      key={activePreset.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-[var(--text)] whitespace-pre"
                    >
                      {activePreset.mermaid.join('\n')}
                    </motion.pre>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FEATURES BENTO */}
        <section id="features" className="max-w-6xl mx-auto px-5 py-14 border-t border-[var(--border)]">
          <div className="mb-10 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Built for fast architectural thinking
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-2">
              Every tool stays out of your way until you need it—floating rail controls,
              live code editing, and instant vector exports.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Card 1: Bidirectional Sync */}
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className="md:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[#10b981]">
                  <Code size={18} weight="bold" />
                </div>
                <h3 className="text-base font-semibold">Bidirectional Live Sync</h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  Edit visually on the canvas or write Mermaid syntax directly. Changes flow
                  both ways while preserving your custom node icons and colors.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-[11px] font-mono">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0">
                    <NodeIcon icon="kafka" size={14} />
                  </span>
                  <span className="truncate font-sans text-xs font-medium">Kafka Broker</span>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[var(--text-muted)] flex items-center justify-between">
                  <span className="truncate">kafka[&quot;Kafka Broker&quot;]</span>
                  <Check size={13} className="text-[#10b981] shrink-0" weight="bold" />
                </div>
              </div>
            </motion.div>

            {/* Card 2: Transparent Vector Exports */}
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className="md:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[#f59e0b]">
                  <DownloadSimple size={18} weight="bold" />
                </div>
                <h3 className="text-base font-semibold">Transparent SVG & 2x PNG</h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  Download directly from the canvas with transparent backgrounds and embedded
                  vector icons—ready for docs, slides, and READMEs.
                </p>
              </div>

              <div
                className="rounded-xl border border-[var(--border)] p-4 flex items-center justify-between gap-2"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, var(--surface-subtle) 25%, transparent 25%), linear-gradient(-45deg, var(--surface-subtle) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--surface-subtle) 75%), linear-gradient(-45deg, transparent 75%, var(--surface-subtle) 75%)',
                  backgroundSize: '14px 14px',
                  backgroundPosition: '0 0, 0 7px, 7px -7px, -7px 0px',
                }}
              >
                <span className="px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[11px] font-mono font-semibold shadow-sm">
                  .SVG Vector
                </span>
                <span className="px-2.5 py-1 rounded-md border border-[#10b981]/50 bg-[var(--surface)] text-[11px] font-mono font-semibold text-[#10b981] shadow-sm">
                  .PNG 2x
                </span>
              </div>
            </motion.div>

            {/* Card 3: Dagre Layout & 16px Snap */}
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className="md:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[#10b981]">
                  <GridFour size={18} weight="bold" />
                </div>
                <h3 className="text-base font-semibold">16px Grid Snap & Auto-Layout</h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  Toggle precision 16px snapping or run Dagre hierarchy auto-layout anytime
                  with a single keystroke.
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSnapDemoOn((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
                    snapDemoOn
                      ? 'bg-[var(--surface)] border-[#10b981] text-[var(--text)]'
                      : 'border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                >
                  <GridFour size={14} weight={snapDemoOn ? 'fill' : 'regular'} />
                  <span>Snap {snapDemoOn ? 'ON' : 'OFF'}</span>
                </button>
                <div className="flex items-center gap-2">
                  <motion.span
                    animate={{ y: snapDemoOn ? 0 : -4, rotate: snapDemoOn ? 0 : -3 }}
                    className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface)] text-[10px] font-mono"
                  >
                    Node A
                  </motion.span>
                  <motion.span
                    animate={{ y: snapDemoOn ? 0 : 4, rotate: snapDemoOn ? 0 : 2 }}
                    className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface)] text-[10px] font-mono"
                  >
                    Node B
                  </motion.span>
                </div>
              </div>
            </motion.div>

            {/* Card 4: Diagram Modes & Share */}
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className="md:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center text-[#f59e0b]">
                  <ShareNetwork size={18} weight="bold" />
                </div>
                <h3 className="text-base font-semibold">
                  4 Diagram Modes & Instant URL Sharing
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  Switch between Flowchart, Sequence, ER, and Class diagrams. Share
                  interactive state links or copy GitHub-ready Markdown fences.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {['Flowchart', 'Sequence', 'ER Diagram', 'Class Diagram', 'Undo / Redo'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-xs text-[var(--text)] font-medium"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </motion.div>
          </div>
        </section>

        {/* 32 ARCHITECTURE ICONS SECTION */}
        <section id="icons" className="max-w-6xl mx-auto px-5 py-14 border-t border-[var(--border)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                32 Architecture & Infrastructure Icons
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-1.5">
                Kafka, Redis, Kubernetes, Containers, AI / LLM, Gateways, and more—built
                for clean monochrome diagrams.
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
                      ? 'bg-[#10b981] text-zinc-950 font-semibold'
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
                    className="group flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[#10b981] transition-colors text-center"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] group-hover:border-[#10b981]/60 flex items-center justify-center text-[var(--text)] group-hover:text-[#10b981] transition-colors">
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

        {/* WORKFLOW SEQUENCE */}
        <section id="workflow" className="max-w-6xl mx-auto px-5 py-14 border-t border-[var(--border)]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Drop Shapes & Icons',
                desc: 'Press / to open the floating palette, drag nodes onto the grid, or load one of 10 architecture templates.',
                icon: <SquaresFour size={17} className="text-[#10b981]" weight="bold" />,
              },
              {
                step: '02',
                title: 'Connect & Auto-Layout',
                desc: 'Press A to link nodes with two clicks, double-click labels to rename, and press L for instant Dagre hierarchy.',
                icon: <ArrowsOutCardinal size={17} className="text-[#f59e0b]" weight="bold" />,
              },
              {
                step: '03',
                title: 'Export & Share',
                desc: 'Grab transparent SVG or 2x PNG directly from the canvas, copy Mermaid Markdown, or share an interactive URL.',
                icon: <Keyboard size={17} className="text-[#10b981]" weight="bold" />,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {item.step}
                  </span>
                  {item.icon}
                </div>
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="max-w-6xl mx-auto px-5 py-16">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Ready to map your next system?
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Jump straight into the visual canvas—no login, no setup, instant export.
              </p>
            </div>
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#10b981] text-zinc-950 font-semibold text-sm hover:bg-[#059669] hover:text-white transition-colors shadow-lg shadow-[#10b981]/15 shrink-0"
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
