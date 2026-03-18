import React, { useState, useEffect, useRef } from 'react';
import { Note, UpdateNoteDto } from '@/lib/types';
import { Star, Trash2, Pin, Save, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NoteEditorProps {
  note: Note;
  onUpdate: (id: string, updates: UpdateNoteDto) => void;
  onDelete: (id: string) => void;
  onCloseMobile: () => void;
}

export function NoteEditor({ note, onUpdate, onDelete, onCloseMobile }: NoteEditorProps) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [tagsInput, setTagsInput] = useState(note.tags.join(', '));
  const [isSaving, setIsSaving] = useState(false);

  // Debounce logic for autosave
  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
    setTagsInput(note.tags.join(', '));
  }, [note.id]); // Only reset when switching notes, not on every prop update which might be caused by autosave response

  const debouncedSaveRef = useRef<NodeJS.Timeout | null>(null);

  const handleChange = (field: 'title' | 'content' | 'tags', value: string) => {
    if (field === 'title') setTitle(value);
    if (field === 'content') setContent(value);
    if (field === 'tags') setTagsInput(value);

    if (debouncedSaveRef.current) {
      clearTimeout(debouncedSaveRef.current);
    }

    setIsSaving(true);
    debouncedSaveRef.current = setTimeout(() => {
      let updates: UpdateNoteDto = {};
      if (field === 'title') updates.title = value;
      if (field === 'content') updates.content = value;
      if (field === 'tags') updates.tags = value.split(',').map(t => t.trim()).filter(Boolean);

      // We actually want to send current state of all fields to be safe, 
      // but for granular updates we can just send what changed or everything.
      // Let's send everything to ensure consistency.
      const currentTags = (field === 'tags' ? value : tagsInput).split(',').map(t => t.trim()).filter(Boolean);
      
      onUpdate(note.id, {
        title: field === 'title' ? value : title,
        content: field === 'content' ? value : content,
        tags: currentTags
      });
      setIsSaving(false);
    }, 1000); // 1 second debounce
  };

  const togglePin = () => onUpdate(note.id, { is_pinned: !note.is_pinned });
  const toggleFavorite = () => onUpdate(note.id, { is_favorite: !note.is_favorite });

  return (
    <div className="h-full flex flex-col bg-white lg:rounded-tl-xl border-l-2 border-[var(--color-border)]">
      {/* Editor Toolbar */}
      <div className="p-4 border-b-2 border-[var(--color-border)] flex justify-between items-center bg-[var(--color-surface)]">
        <div className="flex items-center gap-2">
           <button onClick={onCloseMobile} className="lg:hidden mr-2">
             <X size={20} />
           </button>
           <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-text)]">
             {isSaving ? 'Saving...' : 'All changes saved'}
           </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={togglePin}
            className={cn("p-2 rounded hover:bg-[var(--color-background)] transition-colors", note.is_pinned && "text-[var(--color-secondary)]")}
            title="Pin Note"
          >
            <Pin size={20} className={cn(note.is_pinned && "fill-current")} />
          </button>
          <button 
            onClick={toggleFavorite}
            className={cn("p-2 rounded hover:bg-[var(--color-background)] transition-colors", note.is_favorite && "text-[var(--color-accent)]")}
            title="Favorite"
          >
            <Star size={20} className={cn(note.is_favorite && "fill-current")} />
          </button>
          <div className="h-6 w-px bg-[var(--color-border)] mx-1"></div>
          <button 
            onClick={() => onDelete(note.id)}
            className="p-2 rounded hover:bg-red-50 text-red-500 transition-colors"
            title="Delete Note"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="flex-1 flex flex-col p-6 overflow-y-auto">
        <input
          type="text"
          value={title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Note Title"
          className="text-4xl font-serif font-bold text-[var(--color-text-heading)] bg-transparent border-none focus:outline-none placeholder:opacity-30 mb-4"
        />
        
        <div className="flex items-center gap-2 mb-6">
          <span className="text-sm font-bold text-[var(--color-primary)]">#</span>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => handleChange('tags', e.target.value)}
            placeholder="tags, comma, separated"
            className="flex-1 bg-transparent border-b border-[var(--color-border)] focus:border-[var(--color-primary)] outline-none text-sm font-mono py-1"
          />
        </div>

        <textarea
          value={content}
          onChange={(e) => handleChange('content', e.target.value)}
          placeholder="Start typing your note..."
          className="flex-1 w-full bg-transparent resize-none border-none focus:outline-none text-lg leading-relaxed font-mono text-[var(--color-text)]"
        />
      </div>
    </div>
  );
}
