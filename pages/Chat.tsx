import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { ArrowLeftIcon, BrainIcon, ClockIcon, MessageSquareIcon, MicIcon, PlusIcon, SendIcon, TrashIcon, UserIcon } from '../components/Icons';
import { playSound } from '../utils/sound';
import { getAIChatResponse, isAIServiceAvailable, AIResponse } from '../utils/aiService';
import { ChatSession, ChatMessage } from '../types';
import { createChatSession, getChatSessions, getChatMessages, addChatMessage, updateChatSessionTitle, deleteChatSession } from '../utils/chatStorage';

const ChatSidebar = ({
    isOpen,
    onClose,
    onNewChat,
    onLoadChat,
    sessions,
    currentSessionId
}: {
    isOpen: boolean;
    onClose: () => void;
    onNewChat: () => void;
    onLoadChat: (sessionId: string) => void;
    sessions: ChatSession[];
    currentSessionId: string | null;
}) => {
    if (!isOpen) return null;

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} mins ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    };

    const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this chat?')) {
            await deleteChatSession(sessionId);
            window.location.reload(); // Simple refresh for now
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"></div>
            <div className="relative w-[75%] max-w-sm h-full bg-[var(--bg-glass)] border-l border-[var(--border-color)] shadow-2xl flex flex-col animate-[slide-in-right_0.3s_ease-out] backdrop-blur-xl">
                <style>{`@keyframes slide-in-right { from { transform: translateX(100%); } to { transform: translateX(0); } }`}</style>
                <div className="p-6 flex items-center justify-between border-b border-[var(--border-color)]">
                    <h2 className="text-xl font-bold font-['Space_Grotesk'] text-[var(--text-primary)]">History</h2>
                    <button onClick={onClose} className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                        <i className="fas fa-times text-xl"></i>
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {sessions.length === 0 ? (
                        <div className="text-center text-[var(--text-secondary)] py-8">
                            <MessageSquareIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>No chat history yet</p>
                        </div>
                    ) : (
                        sessions.map(session => (
                            <div
                                key={session.id}
                                onClick={() => { onLoadChat(session.id); onClose(); }}
                                className={`group p-4 rounded-2xl border transition-all cursor-pointer shadow-sm relative ${session.id === currentSessionId
                                    ? 'bg-[#0d9488]/20 border-[#0d9488]/50'
                                    : 'bg-[var(--bg-secondary)] border-[var(--border-color)] hover:bg-[#0d9488]/10 hover:border-[#0d9488]/30'
                                    }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-1">
                                            <MessageSquareIcon className="w-4 h-4 text-[#0d9488] flex-shrink-0" />
                                            <h3 className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[#0d9488] truncate">
                                                {session.title}
                                            </h3>
                                        </div>
                                        <span className="text-xs text-[var(--text-secondary)] pl-7">
                                            {formatTimeAgo(session.updated_at)}
                                        </span>
                                    </div>
                                    <button
                                        onClick={(e) => handleDeleteSession(session.id, e)}
                                        className="opacity-0 group-hover:opacity-100 p-1 text-[var(--text-secondary)] hover:text-red-400 transition-all"
                                    >
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                <div className="p-6 border-t border-[var(--border-color)] bg-[var(--bg-primary)]/50">
                    <button onClick={() => { onNewChat(); onClose(); }}
                        className="w-full py-3.5 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(13,148,136,0.3)] active:scale-95 transition-all">
                        <PlusIcon className="w-5 h-5" />
                        Start New Chat
                    </button>
                </div>
            </div>
        </div>
    );
};

const MessageBubble: React.FC<{ text: string; sender: string }> = ({ text, sender }) => {
    const isBot = sender === 'bot';
    return (
        <div className={`flex w-full mb-6 animate-[slide-up_0.3s_ease-out] ${isBot ? 'justify-start' : 'justify-end'}`}>
            {isBot && (
                <div className="flex-shrink-0 mr-3 mt-1">
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-[#0d9488]/20 border border-[#0d9488]/50 flex items-center justify-center shadow-[0_0_15px_rgba(13,148,136,0.2)]">
                        <BrainIcon className="w-5 h-5 text-[#2dd4bf]" />
                    </div>
                </div>
            )}
            <div className={`
                relative max-w-[75%] px-5 py-3.5 rounded-2xl text-sm md:text-base leading-relaxed shadow-lg backdrop-blur-md border
                ${isBot
                    ? 'bg-[var(--bg-card)] border-[var(--border-color)] text-[var(--text-primary)] rounded-tl-none'
                    : 'bg-[#0d9488] border-[#0d9488] text-white rounded-tr-none shadow-[#0d9488]/20'
                }
            `}>
                {isBot ? (
                    <MarkdownRenderer content={text} className="text-[var(--text-primary)]" />
                ) : (
                    <div className="text-white">{text}</div>
                )}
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
};

const Chat = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState<{ id: string; text: string; sender: string }[]>([]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [headerText, setHeaderText] = useState("Learnie");
    const [sessions, setSessions] = useState<ChatSession[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [isProcessingMessage, setIsProcessingMessage] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const abortControllerRef = useRef<AbortController | null>(null);
    const messageIdRef = useRef<string | null>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    useEffect(() => {
        const interval = setInterval(() => {
            setHeaderText(prev => prev === "Learnie" ? "New Chat" : "Learnie");
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        loadChatSessions();
    }, []);

    const loadChatSessions = async () => {
        const chatSessions = await getChatSessions();
        setSessions(chatSessions);
    };

    const startNewChat = useCallback(async () => {
        // Cancel any ongoing request
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        playSound('reset');

        const newSession = await createChatSession("New Chat");
        if (newSession) {
            setCurrentSessionId(newSession.id);
            setMessages([{
                id: newSession.id,
                text: "Hello! I'm Learnie. What's that one thing you find hard to understand?",
                sender: 'bot'
            }]);

            // Add the welcome message to database
            await addChatMessage(newSession.id, "Hello! I'm Learnie. What topic should we transform into a game today?", 'assistant');
        } else {
            // Fallback if database fails
            setMessages([{
                id: Date.now().toString(),
                text: "Hello! I'm Learnie. What topic should we transform into a game today?",
                sender: 'bot'
            }]);
        }

        setSidebarOpen(false);
        await loadChatSessions(); // Refresh sessions list
    }, []);

    const loadChatSession = useCallback(async (sessionId: string) => {
        // Cancel any ongoing request
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        const chatMessages = await getChatMessages(sessionId);
        const formattedMessages = chatMessages.map(msg => ({
            id: msg.id,
            text: msg.content,
            sender: msg.role === 'assistant' ? 'bot' : 'user'
        }));

        // If no messages, add welcome message
        if (formattedMessages.length === 0) {
            formattedMessages.push({
                id: sessionId,
                text: "Hello! I'm Learnie. What topic should we transform into a game today?",
                sender: 'bot'
            });
            await addChatMessage(sessionId, "Hello! I'm Learnie. What topic should we transform into a game today?", 'assistant');
        }

        setMessages(formattedMessages);
        setCurrentSessionId(sessionId);
        setIsTyping(false);
        setIsProcessingMessage(false);
    }, []);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isProcessingMessage) return;

        const currentInput = input.trim();
        setInput("");
        setIsProcessingMessage(true);
        playSound('send');

        const userMsg = {
            id: Date.now().toString(),
            text: currentInput,
            sender: 'user'
        };

        // Add user message to UI immediately
        setMessages(prev => [...prev, userMsg]);

        // Create session if none exists
        let sessionId = currentSessionId;
        if (!sessionId) {
            const newSession = await createChatSession(currentInput.substring(0, 30) + (currentInput.length > 30 ? '...' : ''));
            if (newSession) {
                sessionId = newSession.id;
                setCurrentSessionId(sessionId);
            }
        }

        // Add user message to database
        if (sessionId) {
            await addChatMessage(sessionId, currentInput, 'user');
        }

        // Cancel any ongoing request and create new abort controller
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        const abortController = new AbortController();
        abortControllerRef.current = abortController;
        setIsTyping(true);

        try {
            let response: AIResponse;

            // Prepare conversation history for context
            const conversationHistory = messages.map(msg => ({
                role: msg.sender === 'user' ? 'user' : 'assistant',
                content: msg.text
            }));

            if (isAIServiceAvailable()) {
                response = await getAIChatResponse(currentInput, abortController.signal, conversationHistory);
            } else {
                // Fallback responses
                const fallbackResponses = [
                    "I'm currently in demo mode. To enable full AI capabilities, please configure the Gemini API key in your environment variables.",
                    "Hey there! I'm **Learnie**, your AI learning companion. 🌟\n\nHere are some features I can help with:\n\n- **Create quizzes** from any topic\n- *Generate flashcards* for review\n- Build interactive learning games\n- Provide detailed explanations\n\nTry asking me about: `#Physics`, `#History`, or `#Programming`!",
                    "Ready to turn any topic into an engaging learning experience! What would you like to explore?",
                    "Here's an example of what I can do:\n\n| Subject | Difficulty | Duration |\n|---------|------------|----------|\n| Math    | Easy       | 10 min   |\n| Science | Medium     | 15 min   |\n| History | Hard       | 20 min   |\n\n*Interactive and fun!* What subject interests you?"
                ];

                // Simulate AI delay for fallback responses
                await new Promise(resolve => setTimeout(resolve, 1000));
                response = { text: fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)] };
            }

            // Check if request was cancelled
            if (abortController.signal.aborted) {
                return;
            }

            const botMessageId = (Date.now() + 1).toString();
            const responseText = response.error || response.text || "I'm having trouble processing that request right now.";

            // Add bot response to UI
            const botMessage = {
                id: botMessageId,
                text: responseText,
                sender: 'bot' as const
            };

            setMessages(prev => [...prev, botMessage]);

            // Add bot response to database
            if (sessionId) {
                await addChatMessage(sessionId, responseText, 'assistant');

                // Update session title if it's the first message
                const messageCount = messages.filter(m => m.sender === 'user').length + 1;
                if (messageCount === 1 && currentInput.length > 0) {
                    await updateChatSessionTitle(sessionId, currentInput);
                    loadChatSessions(); // Refresh sessions list
                }
            }

            playSound('receive');

        } catch (error) {
            console.error('Chat error:', error);

            // Don't show error if request was cancelled
            if (error instanceof Error && error.name !== 'AbortError') {
                const errorMessageId = (Date.now() + 1).toString();
                const errorMsg = "Oops! Something went wrong. Please try again in a moment.";

                const errorMessage = {
                    id: errorMessageId,
                    text: errorMsg,
                    sender: 'bot' as const
                };

                setMessages(prev => [...prev, errorMessage]);

                if (sessionId) {
                    await addChatMessage(sessionId, errorMsg, 'assistant');
                }

                playSound('receive');
            }
        } finally {
            setIsTyping(false);
            setIsProcessingMessage(false);
            if (abortControllerRef.current === abortController) {
                abortControllerRef.current = null;
            }
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            messageIdRef.current = null;
        };
    }, []);

    return (
        <div className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[var(--bg-primary)] transition-colors duration-300">
            <GalaxyBackground />
            <ChatSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                onNewChat={startNewChat}
                onLoadChat={loadChatSession}
                sessions={sessions}
                currentSessionId={currentSessionId}
            />

            <header className="absolute top-0 left-0 w-full h-28 z-30 pointer-events-none flex items-start justify-between px-6 py-6 bg-gradient-to-b from-[var(--bg-primary)] to-transparent">
                <button onClick={() => navigate('/home')} className="pointer-events-auto p-3 rounded-full hover:bg-[var(--bg-secondary)] transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)] backdrop-blur-sm border border-transparent hover:border-[var(--border-color)]">
                    <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <div className="pointer-events-auto flex flex-col items-center mt-2 cursor-pointer group" onClick={startNewChat}>
                    <div className="relative">
                        <div className="absolute inset-0 bg-[#0d9488] blur-xl opacity-30 rounded-full animate-[pulse_3s_infinite] group-hover:opacity-60 transition-opacity"></div>
                        <BrainIcon className="w-10 h-10 text-[#2dd4bf] relative z-10 drop-shadow-[0_0_10px_rgba(45,212,191,0.8)] transition-transform group-hover:rotate-12 group-active:scale-90" />
                    </div>
                    <div className="relative h-4 w-24 mt-2 text-center overflow-hidden">
                        <span key={headerText} className="absolute inset-0 flex items-center justify-center text-[10px] font-['Space_Grotesk'] tracking-[0.2em] text-[#2dd4bf] uppercase opacity-90 animate-[fadeUp_4s_infinite]">
                            {headerText}
                        </span>
                    </div>
                </div>
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="pointer-events-auto p-3 rounded-full hover:bg-[var(--bg-secondary)] transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)] backdrop-blur-sm border border-transparent hover:border-[var(--border-color)]"
                >
                    <ClockIcon className="w-6 h-6" />
                </button>
            </header>

            <main className="flex-1 overflow-y-auto p-6 pt-32 pb-4 relative z-10 custom-scrollbar">
                <div className="max-w-3xl mx-auto flex flex-col justify-end min-h-full">
                    {messages.map(msg => <MessageBubble key={msg.id} text={msg.text} sender={msg.sender} />)}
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
                    <div ref={messagesEndRef} />
                </div>
            </main>

            <footer className="flex-shrink-0 p-4 md:p-6 relative z-20 bg-[var(--bg-glass)] backdrop-blur-xl border-t border-[var(--border-color)]">
                <form onSubmit={handleSend} className="max-w-3xl mx-auto relative flex items-end gap-3">
                    <button type="button" onClick={() => playSound('mic')} className="flex-shrink-0 w-12 h-12 rounded-2xl bg-[var(--input-bg)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[#0d9488] hover:border-[#0d9488]/50 hover:bg-[#0d9488]/10 transition-all active:scale-95">
                        <MicIcon className="w-6 h-6" />
                    </button>
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask Learnie anything..."
                            disabled={isProcessingMessage}
                            className="w-full h-12 pl-5 pr-4 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-2xl text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] transition-all shadow-inner disabled:opacity-50"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={!input.trim() || isProcessingMessage}
                        className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all active:scale-95 ${input.trim() && !isProcessingMessage
                            ? 'bg-[#0d9488] hover:bg-[#0f766e] shadow-[0_0_15px_rgba(13,148,136,0.5)]'
                            : 'bg-slate-700 border border-slate-600 text-slate-400 cursor-not-allowed'
                            }`}
                    >
                        <SendIcon className={`w-5 h-5 ${input.trim() && !isProcessingMessage ? 'translate-x-0.5 translate-y-0.5' : ''}`} />
                    </button>
                </form>
            </footer>
        </div>
    );
};

export default Chat;