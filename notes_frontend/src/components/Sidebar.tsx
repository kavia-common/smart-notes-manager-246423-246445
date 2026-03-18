import React from 'react';
import { Tag, Star, Layout, Hash } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  tags: string[];
  selectedFilter: string; // 'all', 'favorites', or 'tag:xyz'
  onSelectFilter: (filter: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ tags, selectedFilter, onSelectFilter, isOpen, onClose }: SidebarProps) {
  return (
    <aside 
      className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        "bg-[var(--color-surface)] border-r-2 border-[var(--color-border)] flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="p-4 border-b-2 border-[var(--color-border)] flex justify-between items-center lg:justify-center">
        <h1 className="text-xl font-bold tracking-tighter text-[var(--color-primary)]">RETRO NOTES</h1>
        <button onClick={onClose} className="lg:hidden text-[var(--color-text)]">✕</button>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-2 text-[var(--color-text-heading)] opacity-70">Library</h3>
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => onSelectFilter('all')}
                className={cn(
                  "w-full text-left flex items-center gap-2 px-3 py-2 rounded transition-colors",
                  selectedFilter === 'all' ? "bg-[var(--color-surface-highlight)] text-[var(--color-primary)] font-bold" : "hover:bg-[var(--color-background)]"
                )}
              >
                <Layout size={18} />
                All Notes
              </button>
            </li>
            <li>
              <button
                onClick={() => onSelectFilter('favorites')}
                className={cn(
                  "w-full text-left flex items-center gap-2 px-3 py-2 rounded transition-colors",
                  selectedFilter === 'favorites' ? "bg-[var(--color-surface-highlight)] text-[var(--color-accent)] font-bold" : "hover:bg-[var(--color-background)]"
                )}
              >
                <Star size={18} />
                Favorites
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-2 text-[var(--color-text-heading)] opacity-70">Tags</h3>
          {tags.length === 0 ? (
            <p className="text-sm italic opacity-50 px-3">No tags yet.</p>
          ) : (
            <ul className="space-y-1">
              {tags.map(tag => (
                <li key={tag}>
                  <button
                    onClick={() => onSelectFilter(`tag:${tag}`)}
                    className={cn(
                      "w-full text-left flex items-center gap-2 px-3 py-2 rounded transition-colors text-sm",
                      selectedFilter === `tag:${tag}` ? "bg-[var(--color-surface-highlight)] text-[var(--color-secondary)] font-bold" : "hover:bg-[var(--color-background)]"
                    )}
                  >
                    <Hash size={14} />
                    {tag}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </nav>

      <div className="p-4 border-t-2 border-[var(--color-border)] text-xs text-center opacity-50">
        v1.0.0 • Retro Edition
      </div>
    </aside>
  );
}
