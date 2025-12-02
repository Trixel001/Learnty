import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { BookLockIcon, BrainIcon, GamepadIcon, NoteIcon, StarIcon, UserIcon, ClockIcon } from '../components/Icons';
import { playSound } from '../utils/sound';

const FeatureCard = ({ title, description, icon: Icon, color, isLocked, onClick, onHistory }: any) => {
    return (
        <div
            onClick={onClick}
            className={`
                relative
                w-[260px] h-[320px]
                rounded-3xl p-6 flex flex-col justify-between
                transition-all duration-300 transform
                border border-[var(--border-color)] backdrop-blur-lg bg-[var(--bg-card)]
                group cursor-pointer select-none
                hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]
                ${isLocked ? 'grayscale opacity-60 cursor-not-allowed' : 'hover:scale-[1.02] hover:bg-[var(--bg-secondary)] hover:border-[var(--text-secondary)]'}
            `}
        >
            <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"
                style={{ background: `radial-gradient(circle at top right, ${color}, transparent 70%)` }}></div>

            {!isLocked && onHistory && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        playSound('click');
                        onHistory();
                    }}
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:text-[var(--text-primary)] hover:bg-[#0d9488] hover:border-[#0d9488] transition-all z-20 shadow-lg active:scale-95"
                    title="View History"
                >
                    <ClockIcon className="w-4 h-4" />
                </button>
            )}

            <div className="relative z-10 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                    <div className={`p-3.5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] shadow-inner`}>
                        <Icon className="w-8 h-8" />
                    </div>
                    {isLocked && (
                        <span className="text-[11px] font-black uppercase tracking-wider text-[var(--text-secondary)] bg-[var(--bg-primary)] px-3 py-1 rounded-full border border-[var(--border-color)]">
                            Locked
                        </span>
                    )}
                </div>

                <div className="mt-auto">
                    <h3 className="text-2xl font-bold font-['Space_Grotesk'] leading-tight mb-2 text-[var(--text-primary)]">
                        {title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] font-medium leading-snug mb-4 opacity-90 group-hover:opacity-100 transition-opacity">
                        {description}
                    </p>
                    <div className="h-1.5 w-10 rounded-full transition-all duration-300 group-hover:w-full" style={{ backgroundColor: color }}></div>
                </div>
            </div>
        </div>
    );
};

const ReviewButton = () => {
    const navigate = useNavigate();
    const [isExpanded, setIsExpanded] = useState(false);
    const [textIndex, setTextIndex] = useState(0);
    const messages = ["Wanna rate us?", "Drop a review", "We need feedback", "Loving Learnty?"];

    useEffect(() => {
        const cycle = setInterval(() => {
            setIsExpanded(true);
            setTimeout(() => {
                setIsExpanded(false);
                setTimeout(() => {
                    setTextIndex(prev => (prev + 1) % messages.length);
                }, 500);
            }, 3000);
        }, 8000);
        return () => clearInterval(cycle);
    }, []);

    return (
        <div className="fixed bottom-8 right-6 z-50 flex items-center justify-end pointer-events-auto">
            <button
                onClick={() => { playSound('click'); navigate('/review'); }}
                className="group flex items-center relative outline-none"
            >
                <div className={`
                        absolute right-full mr-4
                        flex items-center justify-end overflow-hidden
                        transition-all duration-500 ease-out
                        ${isExpanded ? 'w-40 opacity-100' : 'w-0 opacity-0'}
                    `}
                >
                    <div className="bg-[var(--bg-card)] backdrop-blur border border-[var(--border-color)] text-[var(--text-secondary)] text-sm font-bold py-2.5 px-4 rounded-xl whitespace-nowrap shadow-xl">
                        {messages[textIndex]}
                    </div>
                </div>

                <div className="w-14 h-14 bg-[#0d9488] hover:bg-[#0f766e] rounded-full flex items-center justify-center shadow-[0_0_20px_#0d9488] transition-transform group-hover:scale-110 group-active:scale-90 z-10">
                    <StarIcon className="w-6 h-6 text-white group-hover:rotate-[72deg] transition-transform duration-500" />
                </div>
            </button>
        </div>
    );
};

const InfiniteCarousel = ({ items }: { items: any[] }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [offset, setOffset] = useState(0);
    const offsetRef = useRef(0);
    const [isDragging, setIsDragging] = useState(false);

    const lastX = useRef(0);
    const velocity = useRef(-0.5);
    const dragStartPos = useRef(0);

    const displayItems = [...items, ...items, ...items];
    const itemWidth = 260 + 32;
    const totalSetWidth = items.length * itemWidth;

    useEffect(() => {
        let animationFrameId: number;

        const loop = () => {
            if (!isDragging) {
                let next = offsetRef.current + velocity.current;
                if (next <= -totalSetWidth) next += totalSetWidth;
                if (next > 0) next -= totalSetWidth;

                offsetRef.current = next;
                setOffset(next);
            }
            animationFrameId = requestAnimationFrame(loop);
        };
        loop();
        return () => cancelAnimationFrame(animationFrameId);
    }, [isDragging, totalSetWidth]);

    const handleStart = (clientX: number) => {
        setIsDragging(true);
        lastX.current = clientX;
        dragStartPos.current = clientX;
        velocity.current = 0;
    };

    const handleMove = (clientX: number) => {
        if (!isDragging) return;
        const delta = clientX - lastX.current;
        lastX.current = clientX;
        offsetRef.current += delta;
        setOffset(offsetRef.current);
    };

    const handleEnd = () => {
        setIsDragging(false);
        velocity.current = -0.5;
    };

    const handleCardClick = (item: any, e: React.MouseEvent) => {
        const dragDistance = Math.abs(lastX.current - dragStartPos.current);
        if (dragDistance < 5 && !item.isLocked) {
            playSound('pop');
            item.action();
        }
    };

    return (
        <div
            className="w-full h-full overflow-hidden flex items-center cursor-grab active:cursor-grabbing touch-none relative z-10"
            onMouseDown={(e) => handleStart(e.clientX)}
            onMouseMove={(e) => handleMove(e.clientX)}
            onMouseUp={handleEnd}
            onMouseLeave={() => { if (isDragging) handleEnd(); }}
            onTouchStart={(e) => handleStart(e.touches[0].clientX)}
            onTouchMove={(e) => handleMove(e.touches[0].clientX)}
            onTouchEnd={handleEnd}
        >
            <div
                ref={containerRef}
                className="flex gap-8 pl-8 pointer-events-none"
                style={{ transform: `translateX(${offset}px)`, willChange: 'transform' }}
            >
                {displayItems.map((feature, index) => (
                    <div key={`${feature.id}-${index}`} className="shrink-0 pointer-events-auto">
                        <FeatureCard
                            {...feature}
                            onClick={(e: any) => handleCardClick(feature, e)}
                        />
                    </div>
                ))}
            </div>
            <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[var(--bg-primary)] to-transparent pointer-events-none z-20"></div>
            <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-[var(--bg-primary)] to-transparent pointer-events-none z-20"></div>
        </div>
    );
};

const Home = () => {
    const navigate = useNavigate();

    const features = [
        {
            id: 1,
            title: "Learnie AI",
            description: "Smart interactive learning buddy",
            icon: BrainIcon,
            color: "#2dd4bf",
            isLocked: false,
            action: () => navigate('/chat'),
        },
        {
            id: 2,
            title: "Topic to Game",
            description: "Transform topics to games",
            icon: GamepadIcon,
            color: "#a855f7",
            isLocked: true,
            action: () => { }
        },
        {
            id: 3,
            title: "AI Note",
            description: "Faster, smarter and easier note taking",
            icon: NoteIcon,
            color: "#38bdf8",
            isLocked: true,
            action: () => { }
        },
        {
            id: 4,
            title: "Book to Game",
            description: "Turn books into games",
            icon: BookLockIcon,
            color: "#f59e0b",
            isLocked: true,
            action: () => { }
        },
    ];

    return (
        <div className="relative w-full h-[100dvh] flex flex-col overflow-hidden select-none bg-[var(--bg-primary)] transition-colors duration-300">
            <GalaxyBackground />
            <header className="w-full p-6 md:p-8 flex justify-between items-center z-30">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#0d9488] rounded-xl flex items-center justify-center shadow-[0_0_15px_#0d9488]">
                        <span className="font-bold text-white text-xl font-['Space_Grotesk']">L</span>
                    </div>
                    <span className="font-bold text-xl tracking-wide text-[var(--text-primary)] font-['Space_Grotesk']">Learnty</span>
                </div>
                <button
                    onClick={() => { playSound('click'); navigate('/profile'); }}
                    className="w-10 h-10 bg-[var(--bg-card)] backdrop-blur rounded-full flex items-center justify-center border border-[var(--border-color)] hover:border-[#0d9488] transition-colors hover:bg-[var(--bg-secondary)]"
                >
                    <UserIcon className="w-5 h-5 text-[var(--text-secondary)]" />
                </button>
            </header>
            <main className="flex-1 relative flex flex-col justify-center">
                <InfiniteCarousel items={features} />
            </main>
            <ReviewButton />
        </div>
    );
};

export default Home;