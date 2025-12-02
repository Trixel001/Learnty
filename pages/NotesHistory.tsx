import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { ArrowLeftIcon, NoteIcon, SearchIcon, ArrowRightIcon, ClockIcon } from '../components/Icons';
import { playSound } from '../utils/sound';
import { useAuth } from '../context/AuthContext';
import { getNotes, deleteNote } from '../utils/supabaseClient';
import { Database } from '../utils/supabaseClient';

type Note = Database['public']['Tables']['notes']['Row'];

const NotesHistory = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [search, setSearch] = useState("");
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotes = async () => {
            if (!user) return;
            setLoading(true);
            try {
                const fetchedNotes = await getNotes(user.id);
                if (fetchedNotes) {
                    setNotes(fetchedNotes);
                }
            } catch (error) {
                console.error("Failed to fetch notes:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNotes();
    }, [user]);

    const handleDelete = async (e: React.MouseEvent, noteId: string) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this note?")) {
            playSound('delete');
            const success = await deleteNote(noteId);
            if (success) {
                setNotes(prev => prev.filter(n => n.id !== noteId));
            } else {
                alert("Failed to delete note.");
            }
        }
    };

    const filteredNotes = notes.filter(n => n.title?.toLowerCase().includes(search.toLowerCase()) || n.content?.toLowerCase().includes(search.toLowerCase()));

    // Helper to strip HTML tags for preview
    const getPreview = (htmlContent: string | null) => {
        if (!htmlContent) return "";
        const tmp = document.createElement("DIV");
        tmp.innerHTML = htmlContent;
        return tmp.textContent || tmp.innerText || "";
    };

    // Helper for relative time
    const getTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (seconds < 60) return "Just now";
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes} mins ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours} hours ago`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days} days ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[var(--bg-primary)] transition-colors duration-300">
            <GalaxyBackground />

            {/* Header */}
            <header className="w-full p-6 flex flex-col gap-4 z-30 bg-[var(--bg-card)] backdrop-blur-sm border-b border-[var(--border-color)]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => { playSound('click'); navigate('/home'); }}
                            className="p-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                        >
                            <ArrowLeftIcon className="w-5 h-5" />
                        </button>
                        <h1 className="text-xl font-bold font-['Space_Grotesk'] flex items-center gap-2 text-[var(--text-primary)]">
                            <NoteIcon className="w-5 h-5 text-[#38bdf8]" />
                            Saved Notes
                        </h1>
                    </div>
                    <button
                        onClick={() => { playSound('click'); navigate('/notes'); }}
                        className="px-4 py-2 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-lg font-bold text-sm transition-colors shadow-lg"
                    >
                        + New Note
                    </button>
                </div>

                {/* Search Bar */}
                <div className="w-full max-w-2xl mx-auto relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                        <SearchIcon className="w-4 h-4 text-[var(--text-muted)]" />
                    </div>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search your notes..."
                        className="w-full py-3 pl-10 pr-4 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]/50 transition-all text-sm shadow-sm"
                    />
                </div>
            </header>

            {/* List Content */}
            <main className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar relative z-10">
                <div className="max-w-2xl mx-auto space-y-3">
                    {loading ? (
                        <div className="text-center py-20 text-[var(--text-muted)] animate-pulse">
                            Loading your neural notes...
                        </div>
                    ) : filteredNotes.length > 0 ? (
                        filteredNotes.map((item, idx) => (
                            <div
                                key={item.id}
                                className="group bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] backdrop-blur-md border border-[var(--border-color)] hover:border-[#38bdf8]/50 rounded-2xl p-5 transition-all duration-300 hover:shadow-lg cursor-pointer animate-[fadeUp_0.4s_ease-out]"
                                style={{ animationDelay: `${idx * 0.05}s`, animationFillMode: 'backwards' }}
                                onClick={() => { playSound('click'); navigate(`/notes?id=${item.id}`); }}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[#38bdf8] transition-colors truncate pr-4">
                                        {item.title || "Untitled Note"}
                                    </h3>
                                    <span className="text-[10px] font-bold uppercase px-2 py-1 rounded bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-color)]">
                                        Note
                                    </span>
                                </div>

                                <p className="text-[var(--text-secondary)] text-sm line-clamp-2 mb-4 leading-relaxed">
                                    {getPreview(item.content)}
                                </p>

                                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-color)]">
                                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                                        <ClockIcon className="w-3 h-3" />
                                        <span>Edited {getTimeAgo(item.updated_at)}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={(e) => handleDelete(e, item.id)}
                                            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                        >
                                            <i className="fas fa-trash text-sm"></i>
                                        </button>
                                        <button className="text-xs font-bold text-[#38bdf8] group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                            Open <ArrowRightIcon className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-20 text-[var(--text-muted)]">
                            <p>No notes found. Create one to get started!</p>
                        </div>
                    )}
                </div>

                <div className="h-20"></div>
            </main>
        </div>
    );
};

export default NotesHistory;