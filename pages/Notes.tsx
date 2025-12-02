import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { BrainIcon, CloseIcon } from '../components/Icons';
import { NoteElement, NoteHistoryState } from '../types';
import { playSound } from '../utils/sound';
import { supabase } from '../utils/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { createNote, updateNote } from '../utils/supabaseClient';
import { toggleBold, toggleItalic, insertText, insertHTML, getSelectedText, isSelectionEmpty } from '../utils/textUtils';

const HistoryModal = ({ history, currentIndex, onClose, onRestore }: { history: NoteHistoryState[], currentIndex: number, onClose: () => void, onRestore: (i: number) => void }) => (
    <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
        <div className="w-full max-w-md bg-[var(--bg-primary)] border-t md:border border-[var(--border-color)] md:rounded-2xl p-6 shadow-2xl animate-[slide-up_0.3s_ease-out]" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold font-['Space_Grotesk'] text-[var(--text-primary)]">Time Machine</h3>
                <button onClick={onClose} className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><CloseIcon className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                {history.map((state, idx) => (
                    <button key={state.timestamp} onClick={() => onRestore(idx)} className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${idx === currentIndex ? 'bg-[#0d9488]/20 border-[#0d9488]' : 'bg-[var(--bg-secondary)] border-[var(--border-color)]'}`}>
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-[var(--text-primary)]">{new Date(state.timestamp).toLocaleTimeString()}</span>
                            <span className="text-xs text-[var(--text-secondary)] uppercase">{state.reason || 'Auto-save'}</span>
                        </div>
                        {idx === currentIndex && <i className="fas fa-check text-[#0d9488]"></i>}
                    </button>
                ))}
            </div>
        </div>
    </div>
);

const AIReviewModal = ({ type, originalText, onClose, onCommit }: any) => {
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const generate = async () => {
            try {
                const getActionForType = (aiType: string): 'note_fix' | 'note_expand' => {
                    switch (aiType) {
                        case 'Fix Grammar':
                        case 'Simplify':
                            return 'note_fix';
                        case 'Summarize':
                        case 'Expand':
                            return 'note_expand';
                        default:
                            return 'note_fix';
                    }
                };

                const action = getActionForType(type);

                const { data, error } = await supabase.functions.invoke('ai-processor', {
                    body: {
                        action,
                        prompt: originalText
                    }
                });

                if (error) {
                    throw new Error(error.message || 'AI processing failed');
                }

                if (data && data.text) {
                    setResult(data.text);
                } else {
                    throw new Error('No response from AI processor');
                }

            } catch (e) {
                console.error('AI Processing Error:', e);
                setTimeout(() => {
                    const prompts: Record<string, string> = {
                        'Fix Grammar': "Corrected: " + originalText.charAt(0).toUpperCase() + originalText.slice(1),
                        'Summarize': "Executive Summary: Key insights extracted from the text.",
                        'Expand': "Detailed Analysis: Expanding on the concepts mentioned in your note...",
                        'Simplify': "Simply put: " + originalText.substring(0, Math.min(originalText.length, 50)) + "..."
                    };
                    setResult(prompts[type] || "AI processing failed. Please try again.");
                }, 1000);
            } finally {
                setLoading(false);
            }
        };
        generate();
    }, [type, originalText]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="w-full max-w-md bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden animate-[pop-in_0.2s]" onClick={e => e.stopPropagation()}>
                <div className="px-6 py-4 border-b border-[var(--border-color)] flex justify-between items-center">
                    <div className="flex items-center gap-2 text-[#0d9488] font-bold"><BrainIcon className="w-5 h-5" /> <span>AI Processor</span></div>
                    <button onClick={onClose}><CloseIcon className="w-5 h-5 text-[var(--text-secondary)]" /></button>
                </div>
                <div className="p-6">
                    {loading ? <div className="text-center py-8 text-[#0d9488]"><i className="fas fa-circle-notch fa-spin text-2xl"></i></div> :
                        <div className="bg-[var(--bg-secondary)] p-4 rounded border border-[var(--border-color)] text-[var(--text-secondary)] text-sm whitespace-pre-wrap">{result}</div>}
                </div>
                <div className="flex p-4 gap-2 bg-[var(--bg-secondary)]">
                    <button onClick={() => onCommit(result, 'replace')} className="flex-1 py-2 rounded bg-slate-700 text-white hover:bg-slate-600">Replace</button>
                    <button onClick={() => onCommit(result, 'insert')} className="flex-1 py-2 rounded bg-[#0d9488] text-white hover:bg-[#0f766e]">Insert</button>
                </div>
            </div>
        </div>
    );
};

const Notes = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [elements, setElements] = useState<NoteElement[]>([]);
    const [history, setHistory] = useState<NoteHistoryState[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [isDrawingMode, setIsDrawingMode] = useState(false);
    const [tool, setTool] = useState<'select' | 'pen' | 'rect' | 'circle'>('pen');
    const [selectedElement, setSelectedElement] = useState<NoteElement | null>(null);
    const [showHistory, setShowHistory] = useState(false);
    const [selectionBounds, setSelectionBounds] = useState<{ top: number, left: number } | null>(null);
    const [selectedText, setSelectedText] = useState("");
    const [aiFeature, setAiFeature] = useState<string | null>(null);
    const [aiMenuOpen, setAiMenuOpen] = useState(false);
    const [canvasSize, setCanvasSize] = useState({ width: 1000, height: 1000 });
    const [currentNoteId, setCurrentNoteId] = useState<string | null>(null);
    const [noteTitle, setNoteTitle] = useState("Untitled Neural Note");
    const [saveStatus, setSaveStatus] = useState<string>('');
    const [isSaving, setIsSaving] = useState(false);

    const action = useRef('none');
    const startPos = useRef({ x: 0, y: 0 });
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const editorRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef('<h1>Learnty Fusion</h1><p>Type notes here. Select text for AI. Switch mode to draw resizable shapes!</p>');

    // Load note from URL if ID exists
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const noteId = params.get('id');

        if (noteId) {
            const loadNote = async () => {
                const { getNote } = await import('../utils/supabaseClient');
                const note = await getNote(noteId);
                if (note) {
                    setCurrentNoteId(note.id);
                    setNoteTitle(note.title);
                    contentRef.current = note.content;
                    if (editorRef.current) {
                        editorRef.current.innerHTML = note.content;
                    }
                    if (note.elements) {
                        try {
                            const parsedElements = typeof note.elements === 'string' ? JSON.parse(note.elements) : note.elements;
                            setElements(parsedElements);
                        } catch (e) {
                            console.error("Failed to parse note elements:", e);
                        }
                    }
                }
            };
            loadNote();
        }
    }, []);

    // UPDATED saveState function to handle DB persistence and prevent duplicates
    const saveState = async (reason = 'Edit', manualSave = false) => {
        if (!user) {
            if (manualSave) alert("You must be logged in to save your note.");
            return;
        }

        if (isSaving) return;
        setIsSaving(true);
        setSaveStatus('Saving...');

        try {
            if (editorRef.current) {
                contentRef.current = editorRef.current.innerHTML;
            }

            const noteContent = contentRef.current;
            const noteElements = JSON.stringify(elements);
            const title = noteTitle.trim() || "Untitled Note";

            if (currentNoteId) {
                // Existing note: UPDATE
                const updated = await updateNote(currentNoteId, {
                    title,
                    content: noteContent,
                    elements: noteElements,
                });

                if (updated) {
                    setSaveStatus('Saved');
                    setTimeout(() => setSaveStatus(''), 2000);
                }
            } else {
                // New note: CREATE
                const newNote = await createNote({
                    user_id: user.id,
                    title,
                    content: noteContent,
                    elements: noteElements,
                });

                if (newNote) {
                    setCurrentNoteId(newNote.id);
                    setNoteTitle(newNote.title);
                    // Update URL without reloading
                    window.history.replaceState(null, '', `?id=${newNote.id}`);
                    setSaveStatus('Saved');
                    setTimeout(() => setSaveStatus(''), 2000);
                } else {
                    if (manualSave) alert("Failed to save note to database.");
                    setSaveStatus('Error');
                }
            }

            // Save local history state
            const state = { content: noteContent, elements: JSON.parse(noteElements), timestamp: Date.now(), reason };
            const newHistory = history.slice(0, historyIndex + 1);
            newHistory.push(state);
            if (newHistory.length > 20) newHistory.shift();
            setHistory(newHistory);
            setHistoryIndex(newHistory.length - 1);

        } catch (error) {
            console.error("Save failed:", error);
            setSaveStatus('Error');
        } finally {
            setIsSaving(false);
        }
    };

    const restoreState = (i: number) => {
        const s = history[i];
        if (!s) return;
        contentRef.current = s.content;
        if (editorRef.current) { editorRef.current.innerHTML = s.content; }
        setElements(s.elements);
        setHistoryIndex(i);
    };

    // Auto-save debounced effect
    useEffect(() => {
        const autoSaveInterval = setInterval(() => {
            if (editorRef.current) {
                if (editorRef.current.innerHTML !== contentRef.current) {
                    saveState('Auto-save');
                }
            }
        }, 15000);

        return () => clearInterval(autoSaveInterval);
    }, [noteTitle, currentNoteId, elements, user]);


    useEffect(() => {
        if (history.length === 0) saveState('Initial');
        if (editorRef.current) { editorRef.current.innerHTML = contentRef.current; }
    }, []);

    useEffect(() => {
        if (!containerRef.current) return;
        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) {
                const { width, height } = entry.contentRect;
                setCanvasSize({ width: width, height: Math.max(height, 800) });
            }
        });
        resizeObserver.observe(containerRef.current);
        return () => resizeObserver.disconnect();
    }, []);

    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = canvasSize.width * dpr;
        canvas.height = canvasSize.height * dpr;
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';

        elements.forEach(el => {
            const isSelected = selectedElement?.id === el.id;
            ctx.strokeStyle = isSelected ? '#2dd4bf' : el.color;
            ctx.lineWidth = isSelected ? 3 : 2;
            ctx.beginPath();
            if (el.type === 'pen' && el.points && el.points.length > 1) {
                ctx.moveTo(el.points[0].x, el.points[0].y);
                for (let i = 1; i < el.points.length; i++) ctx.lineTo(el.points[i].x, el.points[i].y);
            }
            else if (el.type === 'rect') { ctx.rect(el.x, el.y, el.width, el.height); }
            else if (el.type === 'circle') { ctx.ellipse(el.x + el.width / 2, el.y + el.height / 2, Math.abs(el.width) / 2, Math.abs(el.height) / 2, 0, 0, 2 * Math.PI); }
            ctx.stroke();
            if (isSelected && el.type !== 'pen') {
                ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(128,128,128,0.5)'; ctx.lineWidth = 1;
                ctx.strokeRect(el.x - 5, el.y - 5, el.width + 10, el.height + 10);
                ctx.setLineDash([]); ctx.fillStyle = '#fff'; ctx.fillRect(el.x + el.width - 5, el.y + el.height - 5, 10, 10); ctx.restore();
            }
        });
    }, [elements, selectedElement, canvasSize]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const getPoint = (e: any) => {
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const rect = canvas.getBoundingClientRect();
            return { x: clientX - rect.left, y: clientY - rect.top };
        };

        const handleStart = (e: any) => {
            if (!isDrawingMode) return;
            if (e.cancelable) e.preventDefault();
            const { x, y } = getPoint(e);
            startPos.current = { x, y };

            if (tool === 'select') {
                const hit = elements.slice().reverse().find(el => {
                    if (el.type === 'rect') return x >= el.x && x <= el.x + el.width && y >= el.y && y <= el.y + el.height;
                    if (el.type === 'circle') { const cx = el.x + el.width / 2, cy = el.y + el.height / 2; return Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2)) < Math.abs(el.width) / 2; }
                    if (el.type === 'pen' && el.points) return el.points.some(p => Math.abs(p.x - x) < 10 && Math.abs(p.y - y) < 10);
                    return false;
                });
                if (hit) { setSelectedElement(hit); action.current = 'moving'; playSound('select'); }
                else { setSelectedElement(null); action.current = 'none'; }
            } else {
                const id = Date.now();
                const newEl: NoteElement = { id, type: tool as any, x, y, width: 0, height: 0, points: [{ x, y }], color: '#0d9488' };
                setElements(p => [...p, newEl]); setSelectedElement(newEl); action.current = 'drawing';
            }
        };

        const handleMove = (e: any) => {
            if (!isDrawingMode || action.current === 'none') return;
            if (e.cancelable) e.preventDefault();
            const { x, y } = getPoint(e);
            setElements(prev => {
                const next = [...prev];
                const idx = next.findIndex(el => el.id === (selectedElement ? selectedElement.id : next[next.length - 1].id));
                if (idx === -1) return prev;
                const el = { ...next[idx] };
                if (action.current === 'drawing') {
                    if (el.type === 'pen') el.points = [...(el.points || []), { x, y }];
                    else { el.width = x - el.x; el.height = y - el.y; }
                } else if (action.current === 'moving') {
                    const dx = x - startPos.current.x; const dy = y - startPos.current.y;
                    el.x += dx; el.y += dy;
                    if (el.type === 'pen' && el.points) el.points = el.points.map(p => ({ x: p.x + dx, y: p.y + dy }));
                    startPos.current = { x, y };
                }
                next[idx] = el;
                if (selectedElement && selectedElement.id === el.id) setSelectedElement(el);
                return next;
            });
        };

        const handleEnd = () => { if (action.current !== 'none') { saveState('Draw'); action.current = 'none'; } };

        canvas.addEventListener('touchstart', handleStart, { passive: false });
        canvas.addEventListener('touchmove', handleMove, { passive: false });
        canvas.addEventListener('touchend', handleEnd);
        canvas.addEventListener('mousedown', handleStart);
        canvas.addEventListener('mousemove', handleMove);
        canvas.addEventListener('mouseup', handleEnd);
        return () => {
            canvas.removeEventListener('touchstart', handleStart);
            canvas.removeEventListener('touchmove', handleMove);
            canvas.removeEventListener('touchend', handleEnd);
            canvas.removeEventListener('mousedown', handleStart);
            canvas.removeEventListener('mousemove', handleMove);
            canvas.removeEventListener('mouseup', handleEnd);
        };
    }, [isDrawingMode, tool, elements, selectedElement, saveState]);

    useEffect(() => {
        const handleSelection = () => {
            if (isDrawingMode) return;
            if (isSelectionEmpty()) { setSelectionBounds(null); return; }
            const sel = window.getSelection();
            if (!sel || !sel.rangeCount) { setSelectionBounds(null); return; }
            const range = sel.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            if (rect.width > 0) { setSelectionBounds({ top: rect.top - 55, left: rect.left + (rect.width / 2) }); setSelectedText(getSelectedText()); }
        };
        const handleScroll = () => { if (selectionBounds) setSelectionBounds(null); };
        document.addEventListener('selectionchange', handleSelection);
        window.addEventListener('scroll', handleScroll, true);
        return () => { document.removeEventListener('selectionchange', handleSelection); window.removeEventListener('scroll', handleScroll, true); };
    }, [isDrawingMode, selectionBounds]);

    return (
        <div className={`flex flex-col h-[100dvh] w-full relative ${isDrawingMode ? 'cursor-crosshair' : ''} bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300 overflow-hidden`}>
            <style>{`.editor-content { outline: none; min-height: 60vh; position: relative; z-index: 10; white-space: pre-wrap; line-height: 1.8; font-size: 1.1rem; color: var(--text-primary); padding-bottom: 200px; } .editor-content h1 { font-size: 2rem; color: var(--accent); font-weight: 700; } .drawing-canvas { position: absolute; top: 0; left: 0; z-index: 20; pointer-events: none; } ${isDrawingMode ? '.drawing-canvas { pointer-events: auto; } .editor-content { pointer-events: none; opacity: 0.6; filter: blur(0.5px); }' : ''}`}</style>
            <GalaxyBackground />
            {showHistory && <HistoryModal history={history} currentIndex={historyIndex} onClose={() => setShowHistory(false)} onRestore={(i) => { restoreState(i); setShowHistory(false); }} />}
            {aiFeature && <AIReviewModal type={aiFeature} originalText={selectedText} onClose={() => setAiFeature(null)} onCommit={(text: string, mode: string) => {
                if (mode === 'replace') {
                    insertText(text, true);
                } else {
                    insertHTML(`<br/><div class="p-4 bg-[var(--bg-secondary)] border-l-4 border-[#0d9488] my-2 rounded-r">${text}</div><br/>`);
                }
                saveState('AI', true); playSound('save');
                setAiFeature(null); setSelectionBounds(null);
            }} />}
            {selectionBounds && !isDrawingMode && !aiFeature && (
                <div className="fixed z-[9999] flex items-center gap-1 bg-slate-800 p-1.5 rounded-lg shadow-2xl border border-slate-600 animate-[fadeUp_0.15s]" style={{ top: selectionBounds.top, left: selectionBounds.left, transform: 'translateX(-50%)' }} onMouseDown={e => e.preventDefault()}>
                    <button onClick={() => { navigator.clipboard.writeText(selectedText); playSound('save'); }} className="px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-700 rounded">Copy</button>
                    <div className="w-px h-4 bg-slate-600"></div>
                    <button onClick={() => setAiFeature('Fix Grammar')} className="px-3 py-1.5 text-xs font-bold text-[#2dd4bf] hover:bg-slate-700 rounded flex items-center gap-1"><i className="fas fa-magic"></i> Fix</button>
                    <button onClick={() => setAiFeature('Summarize')} className="px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-700 rounded">Summarize</button>
                </div>
            )}
            <header className="h-24 flex flex-col justify-center px-4 bg-[var(--bg-card)] backdrop-blur border-b border-[var(--border-color)] z-30">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate('/home')} className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><CloseIcon className="w-6 h-6" /></button>
                        <h1 className="font-['Space_Grotesk'] font-bold text-lg hidden md:block">Neural Note</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setShowHistory(true)} className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] hover:bg-[var(--bg-primary)] text-[var(--text-secondary)] flex items-center justify-center transition-all border border-[var(--border-color)]"><i className="fas fa-history"></i></button>
                        {saveStatus && <span className="text-sm text-[#0d9488] font-medium animate-pulse">{saveStatus}</span>}
                        <button onClick={() => { saveState('Manual', true); playSound('save'); }} className="px-5 py-2 rounded-full bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold text-sm shadow-lg flex items-center gap-2"><i className="fas fa-save"></i> Save</button>
                    </div>
                </div>
                <input
                    type="text"
                    placeholder="Enter Note Title"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className="w-full text-xl font-bold font-['Space_Grotesk'] bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-0 mt-2 px-3"
                />
            </header>
            <main className="flex-1 relative flex overflow-hidden">
                <aside className="w-16 md:w-20 bg-[var(--bg-card)] border-r border-[var(--border-color)] flex flex-col items-center py-4 gap-4 z-30 backdrop-blur-sm">
                    <div className="bg-[var(--bg-secondary)] p-1 rounded-xl border border-[var(--border-color)] flex flex-col gap-1">
                        <button onClick={() => { setIsDrawingMode(false); playSound('click'); }} className={`p-3 rounded-lg transition-all ${!isDrawingMode ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow' : 'text-[var(--text-secondary)]'}`}><i className="fas fa-keyboard"></i></button>
                        <button onClick={() => { setIsDrawingMode(true); playSound('click'); }} className={`p-3 rounded-lg transition-all ${isDrawingMode ? 'bg-[#0d9488] text-white shadow-lg' : 'text-[var(--text-secondary)]'}`}><i className="fas fa-pen-nib"></i></button>
                    </div>
                    <div className="w-8 h-px bg-[var(--border-color)]"></div>
                    {isDrawingMode ? (
                        <div className="flex flex-col gap-2 animate-[pop-in_0.2s]">
                            {[{ id: 'select', i: 'mouse-pointer' }, { id: 'pen', i: 'pencil-alt' }, { id: 'rect', i: 'square' }, { id: 'circle', i: 'circle' }].map(t => (
                                <button key={t.id} onClick={() => { setTool(t.id as any); setSelectedElement(null); playSound('click'); }} className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${tool === t.id ? 'text-[#0d9488] bg-[#0d9488]/20 border border-[#0d9488]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'}`}><i className={`fas fa-${t.i}`}></i></button>
                            ))}
                            {selectedElement && <button onClick={() => { setElements(p => p.filter(e => e.id !== selectedElement.id)); setSelectedElement(null); saveState('Delete', true); playSound('delete'); }} className="w-10 h-10 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all animate-[pop-in_0.2s]"><i className="fas fa-trash"></i></button>}
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2 animate-[pop-in_0.2s]">
                            <button onClick={() => toggleBold()} className="w-10 h-10 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"><i className="fas fa-bold"></i></button>
                            <button onClick={() => toggleItalic()} className="w-10 h-10 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"><i className="fas fa-italic"></i></button>
                        </div>
                    )}
                </aside>
                <div className="flex-1 relative overflow-y-auto custom-scrollbar overflow-x-hidden">
                    <div className="min-h-full max-w-4xl mx-auto relative p-6 md:p-12">
                        <div ref={containerRef} className="relative bg-[var(--bg-card)] backdrop-blur-md border border-[var(--border-color)] rounded-3xl shadow-2xl min-h-[80vh] w-full">
                            <canvas ref={canvasRef} className="drawing-canvas absolute inset-0 rounded-3xl" style={{ width: canvasSize.width, height: canvasSize.height }} />
                            <div ref={editorRef} className="editor-content p-8 md:p-10" contentEditable={!isDrawingMode} suppressContentEditableWarning={true}></div>
                        </div>
                    </div>
                </div>
            </main>
            <div className="absolute bottom-8 right-8 flex flex-col-reverse items-end gap-4 z-50">
                <button onClick={() => { setAiMenuOpen(!aiMenuOpen); playSound('click'); }} className={`w-16 h-16 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(13,148,136,0.5)] transition-all duration-300 ${aiMenuOpen ? 'bg-white text-[#0d9488] rotate-12' : 'bg-[#0d9488] text-white hover:scale-110'}`}>
                    {aiMenuOpen ? <i className="fas fa-times text-xl"></i> : <BrainIcon className="w-8 h-8" />}
                </button>
                {aiMenuOpen && (
                    <div className="flex flex-col gap-2 mb-2 animate-[slide-up_0.2s]">
                        {['Expand', 'Simplify', 'Fix Grammar', 'Summarize'].map((f, i) => (
                            <button key={f} onClick={() => { setAiFeature(f); setAiMenuOpen(false); playSound('click'); }} className="bg-slate-800 border border-slate-700 text-white px-5 py-3 rounded-xl shadow-xl hover:bg-[#0d9488] hover:border-[#0d9488] transition-all text-sm font-medium flex items-center justify-between min-w-[160px] group" style={{ animationDelay: `${i * 0.05}s` }}>
                                {f} <i className="fas fa-chevron-left opacity-0 group-hover:opacity-100 transition-opacity text-xs"></i>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notes;