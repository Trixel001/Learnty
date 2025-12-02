import React from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { ArrowLeftIcon, GamepadIcon, ClockIcon, ArrowRightIcon, LayersIcon } from '../components/Icons';
import { playSound } from '../utils/sound';

const TopicHistory = () => {
    const navigate = useNavigate();

    const historyData = [
        { id: 1, topic: "Intro to Python", date: "2 hours ago", score: 92, depth: "Quick", color: "#2dd4bf" },
        { id: 2, topic: "Photosynthesis", date: "Yesterday", score: 78, depth: "Standard", color: "#f59e0b" },
        { id: 3, topic: "Roman Empire", date: "3 days ago", score: 100, depth: "Deep", color: "#ef4444" },
        { id: 4, topic: "Quantum Mechanics", date: "Last Week", score: 45, depth: "Standard", color: "#a855f7" },
    ];

    return (
        <div className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[var(--bg-primary)] transition-colors duration-300">
            <GalaxyBackground />

            {/* Header */}
            <header className="w-full p-6 flex items-center justify-between z-30 bg-[var(--bg-card)] backdrop-blur-sm border-b border-[var(--border-color)]">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => { playSound('click'); navigate('/home'); }}
                        className="p-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <h1 className="text-xl font-bold font-['Space_Grotesk'] flex items-center gap-2 text-[var(--text-primary)]">
                        <ClockIcon className="w-5 h-5 text-[#0d9488]" />
                        Quest History
                    </h1>
                </div>
            </header>

            {/* List Content */}
            <main className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar relative z-10">
                <div className="max-w-2xl mx-auto space-y-4">
                    {historyData.map((item, idx) => (
                        <div
                            key={item.id}
                            className="group bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] backdrop-blur-md border border-[var(--border-color)] hover:border-[#0d9488]/50 rounded-2xl p-5 flex items-center justify-between transition-all duration-300 hover:shadow-lg hover:translate-x-1 animate-[fadeUp_0.4s_ease-out]"
                            style={{ animationDelay: `${idx * 0.1}s`, animationFillMode: 'backwards' }}
                            onClick={() => { playSound('pop'); navigate('/game'); }}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border border-[var(--border-color)] bg-[var(--bg-primary)] shadow-sm`} style={{ color: item.color }}>
                                    <GamepadIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[#2dd4bf] transition-colors">
                                        {item.topic}
                                    </h3>
                                    <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] mt-1">
                                        <span className="flex items-center gap-1">
                                            <ClockIcon className="w-3 h-3" /> {item.date}
                                        </span>
                                        <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]"></span>
                                        <span className="font-mono text-[#2dd4bf]">{item.depth} Mode</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        playSound('click');
                                        navigate('/flashcards');
                                    }}
                                    className="p-2 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[#0d9488] hover:text-white border border-[var(--border-color)] transition-all"
                                    title="Practice Flashcards"
                                >
                                    <LayersIcon className="w-5 h-5" />
                                </button>

                                <div className="text-right hidden md:block">
                                    <div className="text-xs text-[var(--text-muted)] uppercase font-bold tracking-wider">Mastery</div>
                                    <div className={`font-mono font-bold text-lg ${item.score >= 90 ? 'text-yellow-400' : item.score >= 70 ? 'text-[#2dd4bf]' : 'text-[var(--text-muted)]'}`}>
                                        {item.score}%
                                    </div>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--text-secondary)] group-hover:bg-[#0d9488] group-hover:text-white transition-all">
                                    <ArrowRightIcon className="w-4 h-4" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Empty State Padding */}
                <div className="h-20"></div>
            </main>
        </div>
    );
};

export default TopicHistory;