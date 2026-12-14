'use client';

import React, { useState } from 'react';
import {
  X,
  SquaresFour,
  MagnifyingGlass,
  ArrowRight,
  FolderSimple,
} from '@phosphor-icons/react';
import { DIAGRAM_TEMPLATES, type DiagramTemplate } from '@/lib/templates';
import { useGraphStore } from '@/stores/useGraphStore';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TemplatesModal({ isOpen, onClose }: TemplatesModalProps) {
  const { setNodes, setEdges, setDiagramType } = useGraphStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'DevOps & Cloud', 'Architecture', 'Security & Auth', 'State Machine', 'Database & Data', 'Engineering Workflow'];

  const filtered = DIAGRAM_TEMPLATES.filter((tpl) => {
    const matchesCategory = selectedCategory === 'All' || tpl.category === selectedCategory;
    const matchesQuery =
      tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.diagramType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const handleSelectTemplate = (template: DiagramTemplate) => {
    setDiagramType(template.diagramType);
    setNodes(template.nodes);
    setEdges(template.edges);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--editor-accent-soft)] border border-[var(--editor-accent)]/25 flex items-center justify-center text-[var(--editor-accent)] shadow-sm">
              <SquaresFour size={20} weight="bold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-[var(--text)]">
                  Diagram Templates Gallery
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-[var(--editor-accent)]/30 bg-[var(--editor-accent-soft)] text-[var(--editor-accent)] font-semibold">
                  10 Starter Presets
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Jumpstart your diagrams with production-ready architectures and workflows
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-[var(--border)] bg-[var(--surface)] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <MagnifyingGlass
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates or keywords..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs rounded-full whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[var(--editor-accent-solid)] text-white font-medium shadow-xs'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              onClick={() => handleSelectTemplate(tpl)}
              className="group p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] hover:shadow-lg transition-all flex flex-col justify-between cursor-pointer relative overflow-hidden"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
                    {tpl.category}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--accent)]">
                    <span>{tpl.nodes.length} nodes</span>
                    <span>•</span>
                    <span>{tpl.edges.length} edges</span>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                  {tpl.title}
                </h3>

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--border)]/60 flex items-center justify-between text-xs">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  {tpl.diagramType}
                </span>

                <div className="flex items-center gap-1 font-medium text-[var(--accent)] group-hover:translate-x-0.5 transition-transform">
                  <span>Load Preset</span>
                  <ArrowRight size={13} weight="bold" />
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center text-xs text-[var(--text-muted)] space-y-2">
              <FolderSimple size={32} className="mx-auto opacity-50" />
              <p>No diagram templates match your filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
