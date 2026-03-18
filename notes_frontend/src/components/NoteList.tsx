import React from 'react';
import { Note } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { Star, Pin } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NoteListProps {
  notes: Note[];
  selectedNoteId: string | null;
  onSelectNote: (note: Note) => void;
}

export function NoteList({ notes, selectedNoteId, onSelectNote }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-[var(--color-text)] opacity-60">
        <p className="text-lg">No notes found.</p>
        <p className="text-sm">Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {notes.map(note => (
        <div 
          key={note.id}
          onClick={() => onSelectNote(note)}
          className={cn(
            "p-4 border-2 cursor-pointer transition-all relative group",
            selectedNoteId === note.id 
              ? "bg-[var(--color-surface)] border-[var(--color-primary)] retro-shadow translate-x-[-2px] translate-y-[-2px]" 
              : "bg-white border-[var(--color-border)] hover:border-[var(--color-text-heading)]"
          )}
        >
          <div className="flex justify-between items-start mb-1">
            <h3 className={cn("font-bold text-lg truncate pr-6", !note.title && "opacity-50 italic")}>
              {note.title || 'Untitled Note'}
            </h3>
            {note.is_pinned && <Pin size={16} className="text-[var(--color-secondary)] fill-current" />}
          </div>
          
          <p className="text-sm text-[var(--color-text)] line-clamp-2 mb-3 h-10">
            {note.content || <span className="italic opacity-50">No content</span>}
          </p>

          <div className="flex justify-between items-center text-xs opacity-70">
            <div className="flex gap-2">
              {note.tags.slice(0, 3).map(tag => (
                <span key={tag} className="bg-[var(--color-background)] px-1 border border-[var(--color-border)] rounded-sm">
                  #{tag}
                </span>
              ))}
            </div>
            <span className="whitespace-nowrap">
              {formatDistanceToNow(new Date(note.updated_at), { addSuffix: true })}
            </span>
          </div>

          {note.is_favorite && (
             <div className="absolute top-2 right-2 opacity-100">
               <Star size={12} className="text-[var(--color-accent)] fill-current" />
             </div>
          )}
        </div>
      ))}
    </div>
  );
}
