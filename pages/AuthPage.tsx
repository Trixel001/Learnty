import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { useAuth } from '../context/AuthContext';
import PasswordStrengthIndicator from '../components/PasswordStrengthIndicator';
import { EyeIcon, EyeOffIcon, ArrowRightIcon } from '../components/Icons';

// Local Google Icon
const GoogleLogo = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
);

const AuthPage = () => {
    const navigate = useNavigate();
    const { signIn, signUp, signInWithGoogle } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            if (isLogin) {
                await signIn(email, password);
                navigate('/home');
            } else {
                if (!username.trim()) throw new Error("Username is required");
                await signUp(email, password, username);
                navigate('/home');
            }
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative w-full h-screen flex flex-col bg-[#0f172a] text-white font-['Inter'] overflow-hidden">
            <GalaxyBackground />
            <header className="w-full p-6 flex items-center gap-2 z-20 absolute top-0">
                <div className="w-10 h-10 bg-[#0d9488] rounded-lg flex items-center justify-center shadow-[0_0_15px_#0d9488]">
                    <span className="font-bold text-white text-lg">L</span>
                </div>
                <span className="font-bold text-2xl tracking-wide">Learnty</span>
            </header>
            <main className="flex-1 flex items-center justify-center p-4 z-10">
                <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl animate-[fadeUp_0.5s]">
                    <div className="flex bg-slate-800/50 p-1 rounded-xl mb-8">
                        <button onClick={() => { setIsLogin(true); setError(null); }} className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${isLogin ? 'bg-[#0d9488] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Log In</button>
                        <button onClick={() => { setIsLogin(false); setError(null); }} className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${!isLogin ? 'bg-[#0d9488] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Sign Up</button>
                    </div>
                    <div className="text-center mb-6">
                        <h1 className="text-3xl font-bold mb-2">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
                        <p className="text-slate-400 text-sm">{isLogin ? 'Enter your credentials to access your mission.' : 'Join the neural network today.'}</p>
                    </div>
                    {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-200 text-sm text-center">{error}</div>}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <div className="space-y-1 animate-[slide-up_0.3s]">
                                <label className="text-xs font-medium text-slate-400 ml-1">Username</label>
                                <input type="text" placeholder="NeuralNinja" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-[#0f172a] border border-slate-700 focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-all" required={!isLogin} />
                            </div>
                        )}
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-400 ml-1">Email</label>
                            <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#0f172a] border border-slate-700 focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-all" required />
                        </div>
                        <div className="space-y-1">
                            <div className="flex justify-between ml-1"><label className="text-xs font-medium text-slate-400">Password</label>{isLogin && <button type="button" onClick={() => navigate('/reset-password')} className="text-xs text-[#0d9488] hover:text-[#2dd4bf]">Forgot?</button>}</div>
                            <div className="relative">
                                <input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#0f172a] border border-slate-700 focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-all pr-10" required />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">{showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}</button>
                            </div>
                            {!isLogin && <PasswordStrengthIndicator password={password} show={password.length > 0} />}
                        </div>
                        <button type="submit" disabled={loading} className="w-full bg-[#0d9488] hover:bg-[#0f766e] active:scale-[0.98] transition-all text-white font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(13,148,136,0.3)] flex items-center justify-center gap-2 mt-4">
                            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <>{isLogin ? 'Log In' : 'Create Account'} <ArrowRightIcon className="w-5 h-5" /></>}
                        </button>
                    </form>
                    <div className="relative flex items-center gap-4 my-6"><div className="flex-1 h-px bg-slate-800"></div><span className="text-xs text-slate-500 uppercase tracking-wider">Or</span><div className="flex-1 h-px bg-slate-800"></div></div>
                    <button onClick={signInWithGoogle} disabled={loading} className="w-full bg-white text-slate-900 hover:bg-slate-100 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-3 transition-colors"><GoogleLogo /><span>Continue with Google</span></button>
                </div>
            </main>
        </div>
    );
};
export default AuthPage;
