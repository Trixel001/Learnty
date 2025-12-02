import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { ArrowLeftIcon, BrainIcon, SendIcon, StarIcon, UserIcon } from '../components/Icons';
import { playSound } from '../utils/sound';

const StarRating = ({ onRate }: { onRate: (stars: number) => void }) => {
    const [hover, setHover] = useState(0);

    return (
        <div className="flex gap-2 my-2">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    onMouseEnter={() => { playSound('select'); setHover(star); }}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => { playSound('level_up'); onRate(star); }}
                    className="transition-transform hover:scale-110 active:scale-90 focus:outline-none"
                >
                    <StarIcon
                        className={`w-8 h-8 transition-colors duration-200 ${
                            star <= hover ? 'text-yellow-400 fill-current' : 'text-[var(--text-muted)]'
                        }`}
                    />
                </button>
            ))}
        </div>
    );
};

const MessageBubble: React.FC<{ message: any; isBot: boolean }> = ({ message, isBot }) => (
    <div className={`flex w-full mb-6 animate-[slide-up_0.3s_ease-out] ${isBot ? 'justify-start' : 'justify-end'}`}>
        {isBot && (
            <div className="flex-shrink-0 mr-3 mt-1">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#0d9488]/20 border border-[#0d9488]/50 flex items-center justify-center shadow-[0_0_15px_rgba(13,148,136,0.2)]">
                    <BrainIcon className="w-5 h-5 text-[#2dd4bf]" />
                </div>
            </div>
        )}
        <div className={`
            relative max-w-[85%] px-5 py-3.5 rounded-2xl text-sm md:text-base leading-relaxed shadow-lg backdrop-blur-md border
            ${isBot
                ? 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-primary)] rounded-tl-none'
                : 'bg-[#0d9488] border-[#0d9488] text-white rounded-tr-none shadow-[#0d9488]/20'
            }
        `}>
            {message}
        </div>
        {!isBot && (
            <div className="flex-shrink-0 ml-3 mt-1">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-indigo-600 flex items-center justify-center border border-white/20 shadow-lg">
                     <UserIcon className="w-5 h-5 text-white" />
                </div>
            </div>
        )}
    </div>
);

const Review = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState<Array<{id: number, content: any, isBot: boolean}>>([
        { id: 1, content: "Hi there! 👋 I'm Learnie. I'm always trying to get smarter.", isBot: true },
        { id: 2, content: "How would you rate your experience with the app so far?", isBot: true }
    ]);
    const [stage, setStage] = useState<'rating' | 'feedback' | 'done'>('rating');
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const addBotMessage = (text: string, delay = 800) => {
        setIsTyping(true);
        setTimeout(() => {
            setIsTyping(false);
            setMessages(prev => [...prev, { id: Date.now(), content: text, isBot: true }]);
            playSound('receive');
        }, delay);
    };

    const handleRating = (stars: number) => {
        // User message (visual representation of rating)
        setMessages(prev => [...prev, {
            id: Date.now(),
            content: <div className="flex gap-1">{[...Array(stars)].map((_, i) => <StarIcon key={i} className="w-4 h-4 text-yellow-300 fill-current" />)}</div>,
            isBot: false
        }]);

        setStage('feedback');

        let response = "";
        if (stars === 5) response = "Wow, 5 stars! 🌟 You just made my circuits glow! What's your favorite feature?";
        else if (stars >= 3) response = "Thanks! That helps me calibrate. What could we do to make it a perfect 5?";
        else response = "I appreciate your honesty. I want to improve. What part of the app needs the most work?";

        addBotMessage(response);
    };

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        // User feedback
        setMessages(prev => [...prev, { id: Date.now(), content: input, isBot: false }]);
        setInput("");
        playSound('send');
        setStage('done');

        // Final response
        addBotMessage("Message received! 📨 I've encrypted this feedback and sent it directly to my developers. Thanks for helping us build a better brain!", 1200);
    };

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
                    <h1 className="text-xl font-bold font-['Space_Grotesk'] text-[var(--text-primary)]">
                        Feedback Channel
                    </h1>
                </div>
            </header>

            {/* Chat Area */}
            <main className="flex-1 overflow-y-auto p-6 custom-scrollbar relative z-10">
                <div className="max-w-2xl mx-auto flex flex-col justify-end min-h-full pb-4">
                    {messages.map(msg => (
                        <MessageBubble key={msg.id} message={msg.content} isBot={msg.isBot} />
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                        <div className="flex w-full mb-6 justify-start animate-[slide-up_0.3s_ease-out]">
                            <div className="flex-shrink-0 mr-3 mt-1">
                                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#0d9488]/20 border border-[#0d9488]/50 flex items-center justify-center">
                                    <BrainIcon className="w-5 h-5 text-[#2dd4bf] animate-pulse" />
                                </div>
                            </div>
                            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] px-4 py-4 rounded-2xl rounded-tl-none flex gap-1.5 items-center shadow-lg backdrop-blur-md">
                                <div className="w-2 h-2 bg-[#2dd4bf] rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-[#2dd4bf] rounded-full animate-bounce delay-100"></div>
                                <div className="w-2 h-2 bg-[#2dd4bf] rounded-full animate-bounce delay-200"></div>
                            </div>
                        </div>
                    )}

                    {/* Rating Interactive Element */}
                    {stage === 'rating' && !isTyping && (
                        <div className="flex justify-center w-full mb-8 animate-[fadeUp_0.5s]">
                            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-4 rounded-2xl shadow-2xl text-center">
                                <p className="text-sm text-[var(--text-secondary)] mb-1">Tap to rate</p>
                                <StarRating onRate={handleRating} />
                            </div>
                        </div>
                    )}

                    {/* Done State Actions */}
                    {stage === 'done' && !isTyping && (
                        <div className="flex justify-center w-full mb-8 animate-[fadeUp_0.5s] delay-500">
                            <button
                                onClick={() => { playSound('click'); navigate('/home'); }}
                                className="px-8 py-3 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-full font-bold shadow-lg transition-transform active:scale-95"
                            >
                                Return to Home
                            </button>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            </main>

            {/* Input Footer (Only show during feedback stage) */}
            {stage === 'feedback' && (
                <footer className="flex-shrink-0 p-4 md:p-6 relative z-20 bg-[var(--bg-glass)] backdrop-blur-xl border-t border-[var(--border-color)] animate-[slide-up_0.3s]">
                    <form onSubmit={handleSend} className="max-w-2xl mx-auto relative flex items-end gap-3">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={input}
                                autoFocus
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type your thoughts here..."
                                className="w-full h-12 pl-5 pr-4 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-2xl text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] transition-all shadow-inner"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={!input.trim()}
                            className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all active:scale-95 ${input.trim() ? 'bg-[#0d9488] hover:bg-[#0f766e] shadow-[0_0_15px_rgba(13,148,136,0.5)]' : 'bg-slate-700 border border-slate-600 text-slate-400 cursor-not-allowed'}`}
                        >
                            <SendIcon className={`w-5 h-5 ${input.trim() ? 'translate-x-0.5 translate-y-0.5' : ''}`} />
                        </button>
                    </form>
                </footer>
            )}
        </div>
    );
};

export default Review;