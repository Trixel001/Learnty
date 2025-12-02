import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { ArrowLeftIcon, ClockIcon, SearchIcon, SparkIcon, UnlockIcon, CloseIcon } from '../components/Icons';
import { playSound } from '../utils/sound';
import { generateQuiz } from '../utils/aiService';
import { AIQuizResponse } from '../types';

// The InputView component remains the same, providing topic and depth selection.
const InputView = ({ onGenerate }: { onGenerate: (t: string, d: string) => void }) => {
    const [topic, setTopic] = useState("");
    const [depth, setDepth] = useState("standard");
    const suggestions = ["Rocket Science", "Medieval History", "Python Basics", "Jazz Theory"];

    const depthOptions = [
        { id: 'quick', label: 'Quick Skim', time: '~15m' },
        { id: 'standard', label: 'Core Quest', time: '~45m' },
        { id: 'deep', label: 'Deep Dive', time: '~2h+' },
    ];

    return (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 relative z-10 animate-[pop-in_0.5s]">
            <div className="w-[90%] max-w-[600px] bg-[var(--bg-card)] backdrop-blur-xl border border-[var(--border-color)] rounded-3xl p-6 md:p-10 flex flex-col items-center text-center shadow-[var(--shadow-card)] relative overflow-hidden group">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-[#0d9488]/10 rounded-full flex items-center justify-center mb-4 md:mb-6 animate-[float-particle_3s_infinite_ease-in-out]">
                    <SparkIcon className="w-8 h-8 md:w-10 md:h-10 text-[#2dd4bf] drop-shadow-[0_0_10px_rgba(45,212,191,0.8)]" />
                </div>
                <h1 className="text-2xl md:text-4xl font-bold font-['Space_Grotesk'] mb-2 text-[var(--text-primary)]">
                    What do you want to <span className="text-[#2dd4bf]">master</span> today?
                </h1>
                <p className="text-[var(--text-secondary)] mb-6 md:mb-8 text-xs md:text-base max-w-[80%]">
                    Learnty transforms any topic into an active learning quest.
                </p>
                <div className="w-full relative mb-6 group-focus-within:scale-[1.02] transition-transform duration-300">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                        <SearchIcon className="w-5 h-5 text-[var(--text-muted)]" />
                    </div>
                    <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g. Astrophysics..."
                        className="w-full py-3 md:py-4 pl-12 pr-4 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-2xl text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/50 transition-all shadow-inner text-base md:text-lg"
                    />
                </div>
                <div className="w-full mb-6">
                    <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-3 block text-left ml-1">Select Quest Depth</label>
                    <div className="grid grid-cols-3 gap-2 md:gap-3 bg-[var(--bg-secondary)] p-1.5 rounded-xl border border-[var(--border-color)]">
                        {depthOptions.map(opt => (
                            <button key={opt.id} onClick={() => { playSound('click'); setDepth(opt.id); }}
                                className={`relative py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all ${depth === opt.id ? 'bg-[#0d9488] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)]'}`}>
                                {opt.label}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center justify-end mt-2 gap-1.5 text-xs font-mono text-[#2dd4bf]">
                        <ClockIcon className="w-3 h-3" />
                        <span>Est. Playtime: {depthOptions.find(d => d.id === depth)?.time}</span>
                    </div>
                </div>
                <button onClick={() => topic.trim() && onGenerate(topic, depth)} disabled={!topic.trim()}
                    className={`w-full py-3.5 md:py-4 rounded-xl font-bold text-base md:text-lg transition-all transform active:scale-95 ${topic.trim() ? 'bg-gradient-to-r from-[#0d9488] to-[#0f766e] text-white shadow-[0_0_20px_rgba(13,148,136,0.4)] hover:shadow-[0_0_30px_rgba(13,148,136,0.6)]' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}>
                    Generate Learning Quest
                </button>
                <div className="mt-6 md:mt-8 flex flex-wrap justify-center gap-2">
                    {suggestions.map((s) => (
                        <button key={s} onClick={() => setTopic(s)}
                            className="px-3 py-1.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-full text-[10px] md:text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                            {s}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Updated GeneratingView to drive the AI call
const GeneratingView = ({ topic, depth, onComplete, onError }: { topic: string; depth: string; onComplete: (quizSteps: AIQuizResponse['quizSteps']) => void; onError: (msg: string) => void }) => {
    const [progressSteps, setProgressSteps] = useState<{ id: number, title: string, type: string }[]>([]);
    const [statusText, setStatusText] = useState("INITIALIZING LINK...");
    const [quizSteps, setQuizSteps] = useState<AIQuizResponse['quizSteps'] | null>(null);
    const apiCalled = useRef(false);

    const depthSettings: any = {
        'quick': { count: 2, time: '~15m' },
        'standard': { count: 4, time: '~45m' },
        'deep': { count: 6, time: '~2h+' }
    };
    const config = depthSettings[depth] || depthSettings['standard'];
    const maxSteps = config.count;

    useEffect(() => {
        if (apiCalled.current) return;
        apiCalled.current = true;

        const fetchQuiz = async () => {
            setStatusText("DECONSTRUCTING TOPIC...");
            try {
                const response = await generateQuiz(topic, depth);

                if (response.error) {
                    throw new Error(response.error);
                }

                if (response.quizSteps && response.quizSteps.length > 0) {
                    setQuizSteps(response.quizSteps);
                    setStatusText("GAMIFYING DATA...");
                    // Simulate step-by-step display using a delayed loop
                    let step = 0;
                    const interval = setInterval(() => {
                        if (step >= response.quizSteps.length) {
                            clearInterval(interval);
                            setStatusText("READY TO LAUNCH");
                            setTimeout(() => onComplete(response.quizSteps!), 800);
                            return;
                        }

                        const currentStep = response.quizSteps![step];
                        const newItem = {
                            id: step + 1,
                            title: currentStep.question.substring(0, 30) + '...',
                            type: currentStep.type === 'Recall' ? 'recall' : 'module'
                        };

                        setProgressSteps(prev => [...prev, newItem]);
                        playSound('pop');
                        step++;
                    }, 800); // Shorter delay for responsive feel
                    return () => clearInterval(interval);
                } else {
                    throw new Error("AI returned no quiz steps.");
                }

            } catch (error: any) {
                console.error("Quiz generation failed:", error);
                onError(error.message || 'Failed to generate quiz. Check API key and function logs.');
            }
        };

        fetchQuiz();
    }, [topic, depth, onComplete, onError]);

    return (
        <div className="w-full h-full flex flex-col items-center pt-8 md:pt-12 pb-6 px-4 relative z-10">
            <style>{`
                .glitch-text { position: relative; color: #2dd4bf; }
                .glitch-text::before, .glitch-text::after { content: attr(data-text); position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: var(--bg-primary); opacity: 0.8; }
                .glitch-text::before { left: 2px; text-shadow: -1px 0 #ff00c1; clip-path: inset(44% 0 61% 0); animation: glitch-anim-1 2.5s infinite linear alternate-reverse; }
                .glitch-text::after { left: -2px; text-shadow: -1px 0 #00fff9; clip-path: inset(20% 0 50% 0); animation: glitch-anim-2 3s infinite linear alternate-reverse; }
                @keyframes glitch-anim-1 { 0% { clip-path: inset(20% 0 80% 0); } 20% { clip-path: inset(60% 0 10% 0); } 40% { clip-path: inset(40% 0 50% 0); } 60% { clip-path: inset(80% 0 5% 0); } 80% { clip-path: inset(10% 0 70% 0); } 100% { clip-path: inset(30% 0 20% 0); } }
                @keyframes glitch-anim-2 { 0% { clip-path: inset(10% 0 60% 0); } 20% { clip-path: inset(30% 0 10% 0); } 40% { clip-path: inset(70% 0 30% 0); } 60% { clip-path: inset(10% 0 80% 0); } 80% { clip-path: inset(50% 0 10% 0); } 100% { clip-path: inset(20% 0 40% 0); } }
                @keyframes beam-grow { from { height: 0; opacity: 0.5; } to { height: 100%; opacity: 1; } }
            `}</style>
            <div className="text-center mb-8 md:mb-10 relative">
                <h2 className="text-xl md:text-2xl font-bold font-['Space_Grotesk'] tracking-widest uppercase mb-2 glitch-text" data-text={statusText}>
                    {statusText}
                </h2>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] text-xs font-mono">
                    <ClockIcon className="w-3 h-3 text-[#2dd4bf]" />
                    <span>Estimated Time: <span className="text-[var(--text-primary)]">{config.time}</span></span>
                </div>
            </div>
            <div className="w-full max-w-[90%] md:max-w-md flex-1 overflow-y-auto custom-scrollbar relative pl-4">
                <div className="absolute left-[27px] top-4 bottom-0 w-1 bg-[var(--border-color)] rounded-full"></div>
                {progressSteps.map((step, index) => {
                    const isLast = index === progressSteps.length - 1;
                    const isBoss = index === (quizSteps?.length ?? maxSteps) - 1; // Boss is the last generated step
                    return (
                        <div key={step.id} className="relative flex items-start mb-6 md:mb-8 group animate-[pop-in_0.5s_cubic-bezier(0.17,0.67,0.83,0.67)]">
                            <div className="absolute left-[27px] -top-8 w-1 bg-[#0d9488] shadow-[0_0_10px_#0d9488]" style={{ height: '40px', animation: 'beam-grow 0.5s ease-out forwards' }}></div>
                            <div className={`relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center border-2 shadow-xl transition-all duration-500 shrink-0 ${isBoss ? 'bg-red-500/10 border-red-500 text-red-500 scale-110' : 'bg-[var(--bg-card)] border-[#0d9488] text-[#2dd4bf]'} ${isLast ? 'animate-pulse' : ''}`}>
                                {isBoss ? <SparkIcon className="w-8 h-8" /> : <UnlockIcon className="w-6 h-6" />}
                            </div>
                            <div className="ml-4 md:ml-6 flex-1 bg-[var(--bg-card)] backdrop-blur border border-[var(--border-color)] p-3 md:p-4 rounded-xl shadow-lg transform transition-all hover:scale-[1.02]">
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`text-[10px] font-bold tracking-wider uppercase ${isBoss ? 'text-red-500' : 'text-[#2dd4bf]'}`}>{isBoss ? 'Final Stage' : `Level 0${step.id}`}</span>
                                    <span className="bg-[var(--bg-secondary)] px-2 py-0.5 rounded text-[10px] text-[var(--text-secondary)]">{isBoss ? '1000 XP' : '250 XP'}</span>
                                </div>
                                <h3 className="text-[var(--text-primary)] font-bold text-base md:text-lg leading-tight">{step.title}</h3>
                            </div>
                        </div>
                    );
                })}
                {/* Fallback to original loading indicator if API fails to provide data before interval completes */}
                {(quizSteps === null || progressSteps.length < quizSteps.length) && (
                    <div className="relative flex items-start ml-[2px] opacity-50">
                        <div className="w-12 h-12 rounded-full border-2 border-dashed border-[var(--text-secondary)] flex items-center justify-center animate-spin shrink-0">
                            <div className="w-2 h-2 bg-[var(--text-secondary)] rounded-full"></div>
                        </div>
                        <div className="ml-7 mt-3 text-[var(--text-secondary)] text-sm font-mono animate-pulse">Decrypting...</div>
                    </div>
                )}
            </div>
        </div>
    );
};

const TopicGame = () => {
    const navigate = useNavigate();
    const [view, setView] = useState('input');
    const [selectedTopic, setSelectedTopic] = useState("");
    const [selectedDepth, setSelectedDepth] = useState("standard");
    const [showFocusAlert, setShowFocusAlert] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = (topic: string, depth: string) => {
        playSound('click');
        setSelectedTopic(topic);
        setSelectedDepth(depth);
        setView('generating');
        setError(null);
    };

    const handleQuizComplete = (quizSteps: AIQuizResponse['quizSteps']) => {
        // Navigate and pass quizSteps via state
        navigate('/quiz', { state: { quizSteps, topic: selectedTopic } });
    };

    const handleError = (msg: string) => {
        setError(msg);
        setView('error');
    };

    // Focus Meter Implementation - Attention Pillar for Topic Setup
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                // Penalize Digital Distraction even during setup to condition users
                playSound('wrong');
                setShowFocusAlert(true);
                // Alert persists until dismissed
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, []);

    const renderMainContent = () => {
        if (view === 'input') {
            return <InputView onGenerate={handleGenerate} />;
        }
        if (view === 'generating') {
            return <GeneratingView topic={selectedTopic} depth={selectedDepth} onComplete={handleQuizComplete} onError={handleError} />;
        }
        if (view === 'error') {
            return (
                <div className="w-full max-w-md text-center p-8 bg-red-900/60 backdrop-blur-xl border border-red-500/50 rounded-2xl z-20 relative animate-[pop-in_0.5s]">
                    <h2 className="text-2xl font-bold text-red-400 mb-4">Generation Failed!</h2>
                    <p className="text-red-200 text-sm mb-6 leading-relaxed">
                        The AI service encountered an error: {error}
                    </p>
                    <button onClick={() => setView('input')} className="w-full py-3.5 bg-[#0d9488] hover:bg-[#0f766e] rounded-xl text-white font-bold transition-transform active:scale-95">
                        Try a Different Topic
                    </button>
                </div>
            );
        }
    }

    return (
        <div className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[var(--bg-primary)] transition-colors duration-300">
            <GalaxyBackground />

            {showFocusAlert && (
                <div className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-red-500/90 text-white px-6 py-3 rounded-full shadow-xl z-[100] animate-[slide-up_0.3s] flex items-center gap-4 border border-white/20">
                    <div className="flex items-center gap-2">
                        <i className="fas fa-exclamation-triangle"></i>
                        <span className="font-bold tracking-wide">Focus Lost! Stay in the zone.</span>
                    </div>
                    <button onClick={() => setShowFocusAlert(false)} className="bg-white/20 hover:bg-white/30 rounded-full p-1 w-6 h-6 flex items-center justify-center transition-colors">
                        <CloseIcon className="w-3 h-3" />
                    </button>
                </div>
            )}

            <header className="absolute top-0 left-0 w-full p-6 flex items-center justify-between z-30 pointer-events-none">
                <button onClick={() => navigate('/home')} className="pointer-events-auto p-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
            </header>
            <main className="flex-1 relative flex items-center justify-center">
                {renderMainContent()}
            </main>
        </div>
    );
};

export default TopicGame;