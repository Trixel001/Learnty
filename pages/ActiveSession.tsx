import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { BrainIcon, BulbIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, LightningIcon, SendIcon, PlayIcon, HelpCircleIcon, ThumbsUpIcon, PauseIcon } from '../components/Icons';
import { QuizStepData } from '../types';
import { playSound } from '../utils/sound';

// Add YouTube API types
declare global {
    interface Window {
        onYouTubeIframeAPIReady: () => void;
        YT: any;
    }
}

const StateCheck = ({ onComplete }: { onComplete: (state: string) => void }) => {
    const [energy, setEnergy] = useState(50);

    return (
        <div className="flex flex-col items-center justify-center h-full animate-[pop-in_0.5s] p-8 text-center w-full max-w-md z-20 relative">
            <h2 className="text-3xl font-bold mb-2 font-['Space_Grotesk'] text-[var(--text-primary)]">System Check</h2>
            <p className="text-[var(--text-secondary)] mb-10">Optimization requires calibration. What is your current energy level?</p>

            <div className="w-full relative h-64 flex items-end justify-center gap-1 mb-8 bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] overflow-hidden">
                {/* Visual Energy Meter */}
                <div
                    className={`absolute bottom-0 w-full transition-all duration-300 ${energy < 30 ? 'bg-red-500/40' : 'bg-[#0d9488]/40'}`}
                    style={{ height: `${energy}%` }}
                ></div>

                {/* Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between py-4 pointer-events-none opacity-20">
                    {[...Array(5)].map((_, i) => <div key={i} className="w-full h-px bg-white"></div>)}
                </div>

                <input
                    type="range" min="0" max="100" value={energy}
                    onChange={(e) => setEnergy(parseInt(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    style={{ writingMode: 'vertical-lr', direction: 'rtl' }} // Attempt vertical slider behavior
                />
                <div className="z-10 text-5xl font-bold text-white mb-8 drop-shadow-md">{energy}%</div>
            </div>

            <button
                onClick={() => {
                    if (energy < 30) playSound('wrong');
                    else playSound('select');
                    onComplete(energy < 30 ? 'low' : 'optimal');
                }}
                className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${energy < 30 ? 'bg-red-600 hover:bg-red-500 shadow-red-900/20' : 'bg-[#0d9488] hover:bg-[#0f766e] shadow-[0_0_20px_rgba(13,148,136,0.4)]'}`}
            >
                {energy < 30 ? 'Initiate Recovery Mode' : 'Calibrate & Begin'}
            </button>
        </div>
    );
};

const BreathIntro = ({ onComplete }: { onComplete: () => void }) => {
    const [phase, setPhase] = useState("Inhale");
    useEffect(() => {
        const t1 = setTimeout(() => setPhase("Hold"), 4000);
        const t2 = setTimeout(() => setPhase("Exhale"), 8000);
        const t3 = setTimeout(() => onComplete(), 12000);
        return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }, [onComplete]);

    return (
        <div className="flex flex-col items-center justify-center h-full z-20 relative animate-[pop-in_1s_ease-out] w-full">
            <div className={`
                w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-[#0d9488] to-blue-500 blur-2xl
                transition-all duration-[4000ms] ease-in-out
                ${phase === 'Inhale' ? 'scale-125 opacity-100' : ''}
                ${phase === 'Hold' ? 'scale-125 opacity-80 shadow-[0_0_60px_#0d9488]' : ''}
                ${phase === 'Exhale' ? 'scale-75 opacity-40' : ''}
            `}></div>
            <h2 className="mt-12 text-3xl md:text-4xl font-light tracking-[0.3em] uppercase text-[var(--text-primary)] transition-all duration-500">{phase}</h2>
            <p className="mt-4 text-sm text-[var(--text-secondary)] font-mono">Syncing Neural State...</p>
        </div>
    );
};

const VideoConsolidation = ({ onComplete, topic = "Learning" }: { onComplete: () => void, topic?: string }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [reaction, setReaction] = useState<'like' | 'understood' | 'confused' | null>(null);
    const [progress, setProgress] = useState(0);
    const [isPlayerReady, setIsPlayerReady] = useState(false);

    // This ID would come from an API search in the future based on the 'topic' prop
    // Currently using a placeholder Short/Video ID (Vertical aspect ratio works best)
    const [videoId] = useState("tgbNymZ7vqY");
    const playerRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Load YouTube IFrame API
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
        }

        const initPlayer = () => {
            if (window.YT && window.YT.Player) {
                playerRef.current = new window.YT.Player('youtube-player', {
                    height: '100%',
                    width: '100%',
                    videoId: videoId,
                    playerVars: {
                        'playsinline': 1,
                        'controls': 0, // Hide native controls
                        'modestbranding': 1,
                        'rel': 0,
                        'showinfo': 0,
                        'iv_load_policy': 3
                    },
                    events: {
                        'onReady': onPlayerReady,
                        'onStateChange': onPlayerStateChange
                    }
                });
            }
        };

        if (window.YT && window.YT.Player) {
            initPlayer();
        } else {
            window.onYouTubeIframeAPIReady = initPlayer;
        }

        return () => {
            if (playerRef.current) {
                try {
                    // Clean up if necessary
                } catch (e) { }
            }
        };
    }, [videoId]);

    // Progress bar interval
    useEffect(() => {
        let interval: any;
        if (isPlaying && playerRef.current && playerRef.current.getCurrentTime) {
            interval = setInterval(() => {
                const current = playerRef.current.getCurrentTime();
                const total = playerRef.current.getDuration();
                if (total > 0) setProgress((current / total) * 100);
            }, 500);
        }
        return () => clearInterval(interval);
    }, [isPlaying]);

    const onPlayerReady = (event: any) => {
        setIsPlayerReady(true);
    };

    const onPlayerStateChange = (event: any) => {
        if (event.data === window.YT.PlayerState.PLAYING) {
            setIsPlaying(true);
        } else if (event.data === window.YT.PlayerState.PAUSED || event.data === window.YT.PlayerState.ENDED) {
            setIsPlaying(false);
        }

        // Loop video functionality if desired, or stop at end
        if (event.data === window.YT.PlayerState.ENDED) {
            setIsPlaying(false);
            setProgress(100);
        }
    };

    const togglePlay = () => {
        if (!playerRef.current || !isPlayerReady) return;

        if (isPlaying) {
            playerRef.current.pauseVideo();
            playSound('click');
        } else {
            playerRef.current.playVideo();
            playSound('click');
        }
    };

    const handleReaction = (type: 'like' | 'understood' | 'confused') => {
        playSound('select');
        setReaction(type);
    };

    return (
        <div className="w-full max-w-md h-full flex flex-col items-center justify-center p-4 animate-[pop-in_0.5s]">
            <div className="text-center mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0d9488]/10 border border-[#0d9488]/30 text-[#0d9488] mb-2">
                    <BrainIcon className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">Neural Anchor</span>
                </div>
                <h2 className="text-2xl font-bold text-[var(--text-primary)]">Lock It In</h2>
                <p className="text-sm text-[var(--text-secondary)]">Consolidating {topic}...</p>
            </div>

            <div
                ref={containerRef}
                className="relative w-full aspect-[9/16] bg-black rounded-3xl overflow-hidden shadow-2xl border border-[var(--border-color)] group"
            >
                {/* YouTube Iframe Container - Hidden interactions via custom UI */}
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <div id="youtube-player" className="w-full h-full scale-[1.35]"></div>
                    {/* Scale 1.35 zooms in slightly to remove black bars on some videos and hide watermark edges */}
                </div>

                {/* Dark overlay for better UI visibility when paused */}
                {!isPlaying && (
                    <div className="absolute inset-0 bg-black/40 z-10 backdrop-blur-[1px] transition-all duration-300"></div>
                )}

                {/* Custom Controls Layer */}
                <div
                    className="absolute inset-0 z-20 flex items-center justify-center cursor-pointer"
                    onClick={togglePlay}
                >
                    {!isPlaying && isPlayerReady && (
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-xl animate-[pop-in_0.2s] group-hover:scale-110 transition-transform">
                            <PlayIcon className="w-8 h-8 text-white ml-1" />
                        </div>
                    )}
                    {isPlaying && (
                        <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity">
                            <PauseIcon className="w-8 h-8 text-white" />
                        </div>
                    )}

                    {!isPlayerReady && (
                        <div className="w-10 h-10 rounded-full border-2 border-t-transparent border-white animate-spin"></div>
                    )}
                </div>

                {/* Custom Progress Bar */}
                <div className="absolute bottom-0 left-0 w-full h-1.5 bg-white/20 z-20">
                    <div
                        className="h-full bg-[#0d9488] transition-all duration-300 ease-linear shadow-[0_0_10px_#0d9488]"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            </div>

            <div className="w-full mt-6 flex flex-col gap-4">
                <div className="flex justify-between gap-2">
                    <button
                        onClick={() => handleReaction('confused')}
                        className={`flex-1 py-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${reaction === 'confused' ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'}`}
                    >
                        <HelpCircleIcon className="w-6 h-6" />
                        <span className="text-[10px] font-bold uppercase">Hazy</span>
                    </button>
                    <button
                        onClick={() => handleReaction('understood')}
                        className={`flex-1 py-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${reaction === 'understood' ? 'bg-[#0d9488]/20 border-[#0d9488] text-[#2dd4bf]' : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'}`}
                    >
                        <CheckIcon className="w-6 h-6" />
                        <span className="text-[10px] font-bold uppercase">Got It</span>
                    </button>
                    <button
                        onClick={() => handleReaction('like')}
                        className={`flex-1 py-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${reaction === 'like' ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400' : 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'}`}
                    >
                        <ThumbsUpIcon className="w-6 h-6" />
                        <span className="text-[10px] font-bold uppercase">Love</span>
                    </button>
                </div>

                <button
                    onClick={onComplete}
                    className="w-full py-4 bg-gradient-to-r from-[#0d9488] to-[#0f766e] rounded-xl font-bold text-white shadow-[0_0_20px_rgba(13,148,136,0.4)] transition-all active:scale-95 hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                    Complete Session <ChevronRightIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

const DiagnosticModal = ({ hint, onRetry }: { hint: string, onRetry: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-[pop-in_0.3s]">
        <div className="w-full max-w-md bg-[var(--bg-card)] border border-yellow-500/30 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-full bg-yellow-500/20 text-yellow-400">
                    <BrainIcon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">Hold on...</h3>
            </div>
            <p className="text-[var(--text-secondary)] text-base mb-6 leading-relaxed">
                That's not quite it, but don't give up. <br /><br />
                <span className="text-[#2dd4bf] font-bold">Hint:</span> {hint}
            </p>
            <button
                onClick={onRetry}
                className="w-full py-3.5 bg-[#0d9488] hover:bg-[#0f766e] rounded-xl font-bold text-white transition-transform active:scale-95 shadow-lg"
            >
                Try Again
            </button>
        </div>
    </div>
);

const ResultModal = ({ isCorrect, explanation, onContinue }: any) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-[pop-in_0.3s_ease-out]">
        <div className={`w-full max-w-md border rounded-2xl p-6 shadow-2xl transform transition-all ${isCorrect ? 'bg-green-900/90 border-green-500/30' : 'bg-red-900/90 border-red-500/30'}`}>
            <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 rounded-full ${isCorrect ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {isCorrect ? <CheckIcon className="w-6 h-6" /> : <CloseIcon className="w-6 h-6" />}
                </div>
                <h3 className={`text-xl font-bold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                    {isCorrect ? "Correct!" : "Not Quite"}
                </h3>
            </div>
            <div className="bg-black/20 rounded-xl p-4 mb-6 border border-white/5">
                <div className="flex items-center gap-2 mb-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <BulbIcon className="w-4 h-4" /> Insight
                </div>
                <p className="text-slate-200 text-sm leading-relaxed">{explanation}</p>
            </div>
            <button onClick={onContinue} className="w-full py-3.5 bg-white hover:bg-slate-200 text-slate-900 rounded-xl font-bold shadow-lg transition-transform active:scale-95">
                Continue
            </button>
        </div>
    </div>
);


const MultipleChoiceStep: React.FC<{ data: QuizStepData, onNext: (s: any) => void, savedState: any }> = ({ data, onNext, savedState }) => {
    const [selectedOption, setSelectedOption] = useState<number | null>(savedState?.selectedOption ?? null);
    const [view, setView] = useState(savedState?.view ?? 'question');
    const [isCorrect, setIsCorrect] = useState(savedState?.isCorrect ?? false);
    const isReadOnly = !!savedState;

    const handleLock = () => {
        if (selectedOption === null) return;
        playSound('lock');
        const correct = selectedOption === data.correctId;

        if (!correct) {
            playSound('wrong');
            setView('diagnostic');
        } else {
            setIsCorrect(true);
            playSound('correct');
            setView('result');
        }
    };

    const handleRetry = () => {
        playSound('reset');
        setView('question');
        setSelectedOption(null); // Clear selection on retry
    };

    // Determine if an option should be highlighted in read-only mode
    const getOptionClass = (index: number) => {
        const isSelected = index === selectedOption;
        const isAnswer = index === data.correctId;

        if (!isReadOnly && view === 'question') {
            return isSelected ? 'border-[#0d9488] bg-[#0d9488]/10' : 'bg-[var(--bg-secondary)] border-[var(--border-color)] hover:border-[#0d9488]';
        }

        if (isReadOnly || view === 'result' || view === 'diagnostic') {
            if (isAnswer) return 'bg-green-500/20 border-green-500 text-green-400 font-bold'; // Correct Answer
            if (isSelected && !isCorrect) return 'bg-red-500/20 border-red-500 text-red-400 font-bold'; // Wrong Selected
        }
        return 'bg-[var(--bg-secondary)] border-[var(--border-color)]';
    };

    return (
        <>
            <div className={`w-full max-w-2xl flex flex-col items-center pb-24 md:pb-0 ${isReadOnly ? 'opacity-90' : 'animate-[pop-in_0.4s_ease-out]'}`}>
                <div className="text-center mb-8 md:mb-10">
                    <span className={`inline-block px-3 py-1 rounded text-[10px] font-bold tracking-[0.2em] uppercase mb-3 border bg-purple-500/10 text-purple-400 border-purple-500/30`}>Multiple Choice</span>
                    <h2 className="text-xl md:text-3xl font-bold text-[var(--text-primary)] leading-tight px-4">{data.question}</h2>
                </div>

                <div className="w-[90%] space-y-4">
                    {data.options?.map((option, index) => (
                        <button
                            key={index}
                            onClick={() => !isReadOnly && view === 'question' && setSelectedOption(index)}
                            disabled={isReadOnly || view !== 'question'}
                            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 active:scale-[0.98] ${getOptionClass(index)}`}
                        >
                            <span className="font-bold text-sm mr-3 text-[var(--text-secondary)]">{String.fromCharCode(65 + index)}.</span>
                            <span className="text-[var(--text-primary)] text-base">{option}</span>
                        </button>
                    ))}
                </div>

                <div className="fixed bottom-0 left-0 w-full p-4 bg-[var(--bg-card)] backdrop-blur-md border-t border-[var(--border-color)] flex justify-center md:relative md:bg-transparent md:border-0 md:p-0 mt-8">
                    <div className="w-full max-w-md">
                        {view === 'question' && !isReadOnly && (
                            <button onClick={handleLock} disabled={selectedOption === null} className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all ${selectedOption !== null ? 'bg-[#0d9488] hover:bg-[#0f766e] transform active:scale-95' : 'bg-slate-700 text-slate-400 cursor-not-allowed'}`}>
                                Verify Answer
                            </button>
                        )}
                        {isReadOnly && <div className="text-center text-[var(--text-secondary)] text-sm italic">Review Mode • Swipe Left to Return</div>}
                    </div>
                </div>
            </div>

            {view === 'diagnostic' && !isReadOnly && <DiagnosticModal hint={data.diagnosticHint || "Take a moment to review the concept."} onRetry={handleRetry} />}
            {view === 'result' && !isReadOnly && <ResultModal isCorrect={isCorrect} explanation={data.explanation} onContinue={() => onNext({ isCorrect, view: 'result', selectedOption })} />}
        </>
    );
};

// Re-integrated QuizStep to support Recall questions
const QuizStep: React.FC<{ data: QuizStepData, onNext: (s: any) => void, savedState: any }> = ({ data, onNext, savedState }) => {
    const [inputVal, setInputVal] = useState("");
    const [view, setView] = useState(savedState?.view ?? 'question');
    const [isCorrect, setIsCorrect] = useState(savedState?.isCorrect ?? false);
    const isReadOnly = !!savedState;
    const inputRef = useRef<HTMLInputElement>(null);

    // Auto-focus input on mount or view change
    useEffect(() => {
        if (view === 'question' && !isReadOnly && inputRef.current) {
            inputRef.current.focus();
        }
    }, [view, isReadOnly]);

    const handleLock = () => {
        if (!inputVal.trim()) return;
        playSound('lock');
        handleSubmitRecall();
    };

    const handleSubmitRecall = () => {
        const cleanInput = inputVal.toLowerCase().trim();
        const cleanAnswer = (data.answerKey || "").toLowerCase().trim();

        const correct = cleanInput === cleanAnswer;

        if (!correct) {
            playSound('wrong');
            setView('diagnostic'); // Socratic Feedback Loop
        } else {
            setIsCorrect(true);
            playSound('correct');
            setView('result');
        }
    };

    const handleRetry = () => {
        playSound('reset');
        setView('question');
    };

    // If it's a Multiple Choice question, delegate to MultipleChoiceStep
    if (data.type === 'Multiple Choice') {
        return <MultipleChoiceStep data={data} onNext={onNext} savedState={savedState} />;
    }

    // Renders Recall-type question logic
    return (
        <>
            <div className={`w-full max-w-2xl flex flex-col items-center pb-24 md:pb-0 ${isReadOnly ? 'opacity-90' : 'animate-[pop-in_0.4s_ease-out]'}`}>
                <div className="text-center mb-4 md:mb-6">
                    <span className={`inline-block px-3 py-1 rounded text-[10px] font-bold tracking-[0.2em] uppercase mb-3 border bg-[#0d9488]/10 text-[#2dd4bf] border-[#0d9488]/30`}>{data.type}</span>
                    <h2 className="text-xl md:text-3xl font-bold text-[var(--text-primary)] leading-tight px-4">{data.question}</h2>
                </div>

                {data.codeDisplay && (
                    <div className={`w-[90%] bg-[var(--bg-card)] backdrop-blur border border-[var(--border-color)] rounded-2xl p-6 md:p-8 mb-6 relative overflow-hidden font-mono text-base md:text-xl text-[var(--text-secondary)] transition-all duration-300 ${isReadOnly && !isCorrect ? 'border-red-500/30' : ''} ${isReadOnly && isCorrect ? 'border-green-500/30' : ''}`}>
                        <div className="whitespace-pre-wrap text-center break-words">{data.codeDisplay}</div>
                    </div>
                )}


                {/* ACTIVE RECALL INPUT - "Death of Multiple Choice" */}
                {!isReadOnly && view !== 'result' && (
                    <div className="w-[90%] mb-6">
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputVal}
                            onChange={(e) => setInputVal(e.target.value)}
                            placeholder="Type your answer..."
                            className="w-full p-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl text-xl font-mono text-center focus:border-[#0d9488] outline-none text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-all focus:ring-1 focus:ring-[#0d9488]"
                            onKeyDown={(e) => e.key === 'Enter' && handleLock()}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="off"
                            spellCheck="false"
                        />
                    </div>
                )}

                {/* Read Only Recall View (History) */}
                {(isReadOnly || view === 'result') && (
                    <div className={`w-[90%] mb-6 p-4 rounded-xl border font-mono text-center text-xl font-bold animate-[fadeUp_0.2s] ${isCorrect ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-red-500/20 border-red-500 text-red-400'}`}>
                        {data.answerKey}
                    </div>
                )}

                <div className="fixed bottom-0 left-0 w-full p-4 bg-[var(--bg-card)] backdrop-blur-md border-t border-[var(--border-color)] flex justify-center md:relative md:bg-transparent md:border-0 md:p-0">
                    <div className="w-full max-w-md">
                        {view === 'question' && !isReadOnly && (
                            <button onClick={handleLock} disabled={inputVal.trim().length === 0} className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all ${inputVal.trim().length > 0 ? 'bg-[#0d9488] hover:bg-[#0f766e] transform active:scale-95' : 'bg-slate-700 text-slate-400 cursor-not-allowed'}`}>
                                Verify Answer
                            </button>
                        )}
                        {isReadOnly && <div className="text-center text-[var(--text-secondary)] text-sm italic">Review Mode • Swipe Left to Return</div>}
                    </div>
                </div>
            </div>

            {view === 'diagnostic' && !isReadOnly && <DiagnosticModal hint={data.diagnosticHint || "Try breaking down the problem step by step."} onRetry={handleRetry} />}
            {view === 'result' && !isReadOnly && <ResultModal isCorrect={isCorrect} explanation={data.explanation} onContinue={() => onNext({ isCorrect, view: 'result' })} />}
        </>
    );
};


const ActiveSession = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Retrieve stepsData and topic from location.state
    const { quizSteps: dynamicStepsData, topic: quizTopic } = location.state as { quizSteps: QuizStepData[] | undefined, topic: string | undefined } || {};

    const stepsData = dynamicStepsData || [];
    const isReady = stepsData.length > 0;

    // Redirect if no quiz steps were loaded (e.g., if navigated directly)
    useEffect(() => {
        if (!isReady) {
            console.warn("No quiz data found. Redirecting to game setup.");
            navigate('/game', { replace: true });
        }
    }, [isReady, navigate]);

    const [stage, setStage] = useState('state-check'); // Changed from 'intro' to 'state-check'
    const [activeStepIndex, setActiveStepIndex] = useState(0);
    const [viewingStepIndex, setViewingStepIndex] = useState(0);
    const [history, setHistory] = useState<Record<number, any>>({});
    const [xp, setXp] = useState(1200);
    const [streak, setStreak] = useState(1);
    const [correctCount, setCorrectCount] = useState(0);
    const [showFocusAlert, setShowFocusAlert] = useState(false);

    // Focus Meter Implementation - The Attention Pillar
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                // Penalize Digital Distraction
                playSound('wrong');
                setStreak(0); // Reset streak to 0 as requested
                setShowFocusAlert(true);
                // Alert persists until dismissed
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, []);

    const touchStart = useRef<number | null>(null);
    const onTouchStart = (e: React.TouchEvent) => { touchStart.current = e.targetTouches[0].clientX; };
    const onTouchEnd = (e: React.TouchEvent) => {
        if (!touchStart.current) return;
        const dist = touchStart.current - e.changedTouches[0].clientX;
        // Allow swiping only between active steps
        if (dist > 50 && viewingStepIndex < activeStepIndex) setViewingStepIndex(p => p + 1);
        if (dist < -50 && viewingStepIndex > 0) setViewingStepIndex(p => p - 1);
    };

    const handleNextStep = (resultState: any) => {
        setHistory(prev => ({ ...prev, [activeStepIndex]: resultState }));
        if (resultState.isCorrect) { setXp(p => p + 150 + (streak * 10)); setStreak(p => p + 1); setCorrectCount(p => p + 1); } else setStreak(1);

        if (activeStepIndex < stepsData.length - 1) {
            const next = activeStepIndex + 1;
            setActiveStepIndex(next);
            setViewingStepIndex(next);
        } else {
            // End of Quiz
            setStage('consolidation');
        }
    };

    // If stepsData is not yet loaded, show a minimal loading/redirect screen
    if (!isReady) {
        return (
            <div className="w-full h-screen flex items-center justify-center bg-[var(--bg-primary)]">
                <div className="w-16 h-16 border-4 border-[#0d9488] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    // LevelUp component definition is moved inside ActiveSession to inherit 'navigate'
    const LevelUp = ({ accuracy, xp }: { accuracy: number, xp: number }) => {
        useEffect(() => playSound('level_up'), []);
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 backdrop-blur-xl animate-[pop-in_0.6s_ease-out] p-6 overflow-hidden text-center text-white">
                <style>{`@keyframes confetti-fall { 0% { transform: translateY(-100vh) rotate(0deg); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } }`}</style>
                {[...Array(30)].map((_, i) => (
                    <div key={i} className="absolute w-2 h-2 rounded-sm animate-[confetti-fall_3s_linear_infinite]" style={{ left: `${Math.random() * 100}%`, top: `-${Math.random() * 20}%`, backgroundColor: Math.random() > 0.5 ? '#0d9488' : '#fbbf24', animationDelay: `${Math.random() * 2}s`, animationDuration: `${2 + Math.random() * 3}s` }}></div>
                ))}
                <div className="relative z-10">
                    <BrainIcon className="w-24 h-24 mx-auto text-white mb-8 animate-bounce" />
                    <h1 className="text-4xl md:text-6xl font-black mb-2 text-yellow-400">LEGENDARY!</h1>
                    <p className="text-slate-300 mb-10">Neural pathways reinforced.</p>
                    <div className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/10">
                        <div className="flex justify-between mb-4 pb-4 border-b border-white/5"><span className="text-slate-400">Accuracy</span><span className="font-mono font-bold text-xl text-green-400">{accuracy}%</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Total XP</span><span className="text-[#2dd4bf] font-mono font-bold text-xl">+{xp}</span></div>
                    </div>
                    <button onClick={() => navigate('/home')} className="w-full py-4 bg-[#0d9488] rounded-xl font-bold text-white shadow-[0_0_30px_rgba(13,148,136,0.4)]">Continue Journey</button>
                </div>
            </div>
        );
    };


    return (
        <div className="relative w-full h-[100dvh] flex flex-col bg-[var(--bg-primary)] overflow-hidden transition-colors duration-300" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <GalaxyBackground />

            {showFocusAlert && (
                <div className="fixed top-24 left-1/2 transform -translate-x-1/2 bg-red-500/90 text-white px-6 py-3 rounded-full shadow-xl z-[100] animate-[slide-up_0.3s] flex items-center gap-4 border border-white/20">
                    <div className="flex items-center gap-2">
                        <i className="fas fa-exclamation-triangle"></i>
                        <span className="font-bold tracking-wide">Focus Lost! Streak Reset.</span>
                    </div>
                    <button onClick={() => setShowFocusAlert(false)} className="bg-white/20 hover:bg-white/30 rounded-full p-1 w-6 h-6 flex items-center justify-center transition-colors">
                        <CloseIcon className="w-3 h-3" />
                    </button>
                </div>
            )}

            {stage === 'game' && (
                <header className="fixed top-0 left-0 w-full px-6 py-4 z-40 flex flex-col gap-4 bg-gradient-to-b from-[var(--bg-primary)] to-transparent">
                    <div className="flex items-center justify-between">
                        <button onClick={() => navigate('/home')} className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center hover:bg-red-500/20 hover:text-red-500 text-[var(--text-secondary)]"><CloseIcon className="w-5 h-5" /></button>
                        <div className="flex items-center gap-3">
                            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 ${streak > 1 ? 'animate-pulse' : ''}`}><LightningIcon className="w-4 h-4 text-yellow-400" /><span className="text-xs font-bold text-yellow-500">{streak}x</span></div>
                            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#0d9488]/30 bg-[#0d9488]/10"><BrainIcon className="w-4 h-4 text-[#2dd4bf]" /><span className="text-xs font-bold text-[#0d9488]">{xp} XP</span></div>
                        </div>
                    </div>
                    <div className="w-full h-1.5 bg-[var(--bg-secondary)] rounded-full overflow-hidden"><div className="h-full bg-[#0d9488] transition-all duration-500 ease-out" style={{ width: `${((viewingStepIndex + 1) / stepsData.length) * 100}%` }}></div></div>
                </header>
            )}
            <main className="flex-1 flex flex-col items-center justify-center relative z-10 w-full h-full overflow-y-auto md:overflow-hidden pt-20 md:pt-0">
                {stage === 'state-check' && <StateCheck onComplete={() => setStage('intro')} />}
                {stage === 'intro' && <BreathIntro onComplete={() => setStage('game')} />}
                {stage === 'game' && stepsData[viewingStepIndex] && (
                    <>
                        <QuizStep key={viewingStepIndex} data={stepsData[viewingStepIndex]} onNext={handleNextStep} savedState={history[viewingStepIndex]} />
                        {viewingStepIndex < activeStepIndex && <div className="absolute right-4 top-1/2 animate-pulse text-[var(--text-secondary)] opacity-30"><ChevronRightIcon className="w-8 h-8" /></div>}
                        {viewingStepIndex > 0 && <div className="absolute left-4 top-1/2 text-[var(--text-secondary)] opacity-30"><ChevronLeftIcon className="w-8 h-8" /></div>}
                    </>
                )}
                {stage === 'consolidation' && <VideoConsolidation onComplete={() => setStage('victory')} topic={quizTopic} />}
                {stage === 'victory' && <LevelUp accuracy={Math.round((correctCount / stepsData.length) * 100)} xp={xp - 1200} />}
            </main>
        </div>
    );
};

export default ActiveSession;