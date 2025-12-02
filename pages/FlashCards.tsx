import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { ArrowLeftIcon, LayersIcon, ChevronLeftIcon, ChevronRightIcon, RotateCcwIcon, BrainIcon } from '../components/Icons';
import { playSound } from '../utils/sound';
import { Flashcard } from '../types';
import { generateFlashcards } from '../utils/aiService';

const FlashCards = () => {
    const navigate = useNavigate();
    const [currentCard, setCurrentCard] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [cards, setCards] = useState<Flashcard[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch cards from AI on mount
    useEffect(() => {
        const fetchCards = async () => {
            setLoading(true);
            setError(null);

            // Using a hardcoded topic for now until the navigation from history/topics is set up
            const TOPIC = "Core Computer Science Concepts";

            try {
                const response = await generateFlashcards(TOPIC);

                if (response.error) {
                    throw new Error(response.error);
                }

                if (response.flashcards && response.flashcards.length > 0) {
                    setCards(response.flashcards);
                } else {
                    throw new Error("AI returned no flashcards.");
                }

            } catch (err: any) {
                console.error("Flashcard generation failed:", err);
                setError(err.message || "Failed to generate flashcards. Please check the AI service.");
            } finally {
                setLoading(false);
            }
        };

        fetchCards();
    }, []);

    const handleNext = () => {
        if (currentCard < cards.length - 1) {
            playSound('select');
            setIsFlipped(false);
            setTimeout(() => setCurrentCard(prev => prev + 1), 200);
        }
    };

    const handlePrev = () => {
        if (currentCard > 0) {
            playSound('select');
            setIsFlipped(false);
            setTimeout(() => setCurrentCard(prev => prev - 1), 200);
        }
    };

    const handleFlip = () => {
        if (loading || cards.length === 0) return;
        playSound('pop');
        setIsFlipped(!isFlipped);
    };

    const currentCardData = cards[currentCard];

    // --- Loading State ---
    if (loading) {
        return (
            <div className="relative w-full h-[100dvh] flex flex-col items-center justify-center overflow-hidden bg-[var(--bg-primary)]">
                <GalaxyBackground />
                <div className="flex flex-col items-center z-10 animate-[fadeUp_0.5s]">
                    <div className="w-16 h-16 border-4 border-[#0d9488] border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[#0d9488] mt-4 font-bold">Generating Neural Deck...</p>
                </div>
            </div>
        );
    }

    // --- Error State ---
    if (error || cards.length === 0) {
        return (
            <div className="relative w-full h-[100dvh] flex flex-col items-center justify-center overflow-hidden bg-[var(--bg-primary)]">
                <GalaxyBackground />
                <div className="w-full max-w-md text-center p-8 bg-red-900/60 backdrop-blur-xl border border-red-500/50 rounded-2xl z-20 relative animate-[pop-in_0.5s]">
                    <BrainIcon className="w-8 h-8 text-red-400 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-red-400 mb-4">Error Loading Cards</h2>
                    <p className="text-red-200 text-sm mb-6 leading-relaxed">
                        {error || "No cards were returned for the topic."}
                    </p>
                    <button onClick={() => navigate('/home')} className="w-full py-3.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-white font-bold transition-transform active:scale-95">
                        Return to Home
                    </button>
                </div>
            </div>
        );
    }

    // --- Main Content ---
    return (
        <div className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[var(--bg-primary)] transition-colors duration-300">
            <style>{`
                .perspective-1000 { perspective: 1000px; }
                .transform-style-3d { transform-style: preserve-3d; }
                .backface-hidden { backface-visibility: hidden; }
                .rotate-y-180 { transform: rotateY(180deg); }
            `}</style>
            <GalaxyBackground />

            {/* Header */}
            <header className="w-full p-6 flex items-center justify-between z-30 bg-[var(--bg-card)] backdrop-blur-sm border-b border-[var(--border-color)]">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => { playSound('click'); navigate('/history/topics'); }}
                        className="p-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <h1 className="text-xl font-bold font-['Space_Grotesk'] flex items-center gap-2 text-[var(--text-primary)]">
                        <LayersIcon className="w-5 h-5 text-[#0d9488]" />
                        Flash Cards
                    </h1>
                </div>
                <div className="text-sm font-mono text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-3 py-1 rounded-full border border-[var(--border-color)]">
                    {currentCard + 1} / {cards.length}
                </div>
            </header>

            {/* Card Area */}
            <main className="flex-1 flex items-center justify-center p-6 relative z-10">
                <div
                    className="w-full max-w-md aspect-[3/4] md:aspect-[4/3] perspective-1000 cursor-pointer group"
                    onClick={handleFlip}
                >
                    <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>

                        {/* Front */}
                        <div className="absolute inset-0 w-full h-full bg-[var(--bg-card)] backdrop-blur-xl border border-[var(--border-color)] rounded-3xl shadow-2xl p-8 flex flex-col items-center justify-center text-center backface-hidden">
                            <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-[#0d9488]">Question</span>
                            <h2 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] leading-snug">
                                {currentCardData.front}
                            </h2>
                            <div className="absolute bottom-6 text-[var(--text-muted)] text-sm flex items-center gap-2">
                                <RotateCcwIcon className="w-4 h-4" /> Tap to flip
                            </div>
                        </div>

                        {/* Back */}
                        <div className="absolute inset-0 w-full h-full bg-[var(--bg-secondary)] backdrop-blur-xl border-2 border-[#0d9488] rounded-3xl shadow-2xl p-8 flex flex-col items-center justify-center text-center backface-hidden rotate-y-180">
                            <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-[#0d9488]">Answer</span>
                            <p className="text-xl md:text-2xl font-medium text-[var(--text-primary)] leading-relaxed">
                                {currentCardData.back}
                            </p>
                        </div>

                    </div>
                </div>
            </main>

            {/* Footer Controls */}
            <footer className="p-6 z-30 bg-[var(--bg-glass)] backdrop-blur-md border-t border-[var(--border-color)]">
                <div className="flex items-center justify-between max-w-md mx-auto">
                    <button
                        onClick={handlePrev}
                        disabled={currentCard === 0}
                        className={`p-4 rounded-2xl transition-all ${currentCard === 0 ? 'opacity-30 cursor-not-allowed text-[var(--text-muted)]' : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[#0d9488] hover:text-white shadow-lg'}`}
                    >
                        <ChevronLeftIcon className="w-6 h-6" />
                    </button>

                    <button
                        onClick={handleFlip}
                        className="flex items-center gap-2 px-6 py-4 bg-[#0d9488] hover:bg-[#0f766e] rounded-2xl text-white font-bold shadow-[0_0_20px_rgba(13,148,136,0.4)] transition-transform active:scale-95"
                    >
                        <RotateCcwIcon className="w-5 h-5" />
                        Flip Card
                    </button>

                    <button
                        onClick={handleNext}
                        disabled={currentCard === cards.length - 1}
                        className={`p-4 rounded-2xl transition-all ${currentCard === cards.length - 1 ? 'opacity-30 cursor-not-allowed text-[var(--text-muted)]' : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[#0d9488] hover:text-white shadow-lg'}`}
                    >
                        <ChevronRightIcon className="w-6 h-6" />
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default FlashCards;