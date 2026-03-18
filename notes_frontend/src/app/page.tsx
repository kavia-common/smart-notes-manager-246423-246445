'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { api } from '@/lib/api';
import { Note, UpdateNoteDto } from '@/lib/types';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { NoteList } from '@/components/NoteList';
import { NoteEditor } from '@/components/NoteEditor';
import { cn } from '@/lib/utils';

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'favorites', 'tag:...'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load notes on mount
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await api.getNotes();
      setNotes(data);
    } catch (error) {
      console.error("Failed to load notes", error);
    }
  };

  const handleCreateNote = async () => {
    const newNote = await api.createNote({
      title: '',
      content: '',
      tags: [],
      is_pinned: false,
      is_favorite: false,
    });
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
  };

  const handleUpdateNote = async (id: string, updates: UpdateNoteDto) => {
    // Optimistic update
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
    
    try {
      await api.updateNote(id, updates);
    } catch (error) {
      console.error("Failed to update note", error);
      // Revert if needed (omitted for brevity)
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    setNotes(prev => prev.filter(n => n.id !== id));
    if (selectedNoteId === id) setSelectedNoteId(null);
    
    try {
      await api.deleteNote(id);
    } catch (error) {
      console.error("Failed to delete note", error);
    }
  };

  // Derived state
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach(note => note.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags).sort();
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter(note => {
        // Search filter
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          if (!note.title.toLowerCase().includes(q) && !note.content.toLowerCase().includes(q)) {
            return false;
          }
        }
        // Category filter
        if (filter === 'favorites' && !note.is_favorite) return false;
        if (filter.startsWith('tag:')) {
          const tag = filter.replace('tag:', '');
          if (!note.tags.includes(tag)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Sort by pinned first, then updated_at
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      });
  }, [notes, searchQuery, filter]);

  const selectedNote = notes.find(n => n.id === selectedNoteId);

  return (
    <main className="flex h-screen w-full bg-[var(--color-background)] text-[var(--color-text)] overflow-hidden">
      
      {/* Sidebar */}
      <Sidebar 
        tags={allTags}
        selectedFilter={filter}
        onSelectFilter={(f) => { setFilter(f); setIsSidebarOpen(false); }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative">
        <Header 
          onSearch={setSearchQuery} 
          onCreateNote={handleCreateNote}
          onToggleSidebar={() => setIsSidebarOpen(true)}
        />

        <div className="flex-1 flex overflow-hidden">
          {/* Note List Panel */}
          <div className={cn(
            "w-full lg:w-80 flex flex-col border-r-2 border-[var(--color-border)] bg-[var(--color-background)] transition-all",
            selectedNoteId ? "hidden lg:flex" : "flex"
          )}>
            <NoteList 
              notes={filteredNotes} 
              selectedNoteId={selectedNoteId} 
              onSelectNote={(n) => setSelectedNoteId(n.id)} 
            />
          </div>

          {/* Editor Panel */}
          <div className={cn(
            "flex-1 bg-[var(--color-surface)]",
            selectedNoteId ? "flex" : "hidden lg:flex"
          )}>
            {selectedNote ? (
              <NoteEditor 
                note={selectedNote} 
                onUpdate={handleUpdateNote} 
                onDelete={handleDeleteNote}
                onCloseMobile={() => setSelectedNoteId(null)}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center opacity-30 flex-col">
                <span className="text-6xl mb-4 font-serif">NOTES</span>
                <p>Select a note to edit</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
