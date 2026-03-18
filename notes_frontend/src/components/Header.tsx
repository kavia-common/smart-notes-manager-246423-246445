import React from 'react';
import { Search, Plus, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onSearch: (query: string) => void;
  onCreateNote: () => void;
  onToggleSidebar: () => void;
}

export function Header({ onSearch, onCreateNote, onToggleSidebar }: HeaderProps) {
  return (
    <header className="h-16 flex items-center justify-between px-4 border-b-2 border-[var(--color-border)] bg-[var(--color-background)]">
      <div className="flex items-center gap-3 lg:hidden">
        <button onClick={onToggleSidebar} className="p-2 hover:bg-[var(--color-surface)] rounded">
          <Menu size={24} />
        </button>
      </div>

      <div className="flex-1 max-w-xl mx-auto px-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text)] opacity-50" size={18} />
          <input 
            type="text" 
            placeholder="Search notes..." 
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--color-surface)] border-b-2 border-transparent focus:border-[var(--color-primary)] outline-none transition-colors placeholder:text-[var(--color-text)]/40"
          />
        </div>
      </div>

      <div>
        <button 
          onClick={onCreateNote}
          className="retro-btn retro-btn-primary flex items-center gap-2 rounded-none hover:rotate-1 transition-transform"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">New Note</span>
        </button>
      </div>
    </header>
  );
}
