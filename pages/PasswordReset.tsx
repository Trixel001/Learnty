import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../utils/supabaseClient';
import GalaxyBackground from '../components/GalaxyBackground';
import PasswordStrengthIndicator from '../components/PasswordStrengthIndicator';
import { validatePasswordStrength } from '../utils/passwordValidation';

const PasswordReset = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [step, setStep] = useState<'request' | 'reset'>('request');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    // Check if we have a reset token in URL
    React.useEffect(() => {
        const token = searchParams.get('token');
        if (token) {
            setStep('reset');
        }
    }, [searchParams]);

    const handleRequestReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/#/reset-password`
            });

            if (error) throw error;

            setSuccess(true);
        } catch (err: any) {
            setError(err.message || 'Failed to send reset email');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Validate passwords match
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        // Validate password strength
        const strength = validatePasswordStrength(password);
        if (!strength.isValid) {
            setError('Please choose a stronger password');
            return;
        }

        setLoading(true);

        try {
            const { error } = await supabase.auth.updateUser({
                password: password
            });

            if (error) throw error;

            setSuccess(true);

            // Redirect to login after 2 seconds
            setTimeout(() => {
                navigate('/auth');
            }, 2000);
        } catch (err: any) {
            setError(err.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    const EyeIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );

    const EyeOffIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
            <line x1="2" x2="22" y1="2" y2="22" />
        </svg>
    );

    return (
        <div className="relative w-full h-screen flex flex-col bg-[#0f172a] text-white font-['Inter']">
            <GalaxyBackground />

            {/* Header */}
            <header className="w-full px-8 py-4 flex items-center gap-2 z-20">
                <div className="w-10 h-10 bg-[#0d9488] rounded-lg flex items-center justify-center shadow-[0_0_15px_#0d9488]">
                    <span className="font-bold text-white text-lg">L</span>
                </div>
                <span className="font-bold text-2xl tracking-wide text-white">Learnty</span>
            </header>

            <div className="flex-1 flex items-center justify-center p-6 z-10">
                <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8">

                    {success ? (
                        // Success Message
                        <div className="text-center">
                            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h1 className="text-2xl font-bold mb-2">
                                {step === 'request' ? 'Email Sent!' : 'Password Reset!'}
                            </h1>
                            <p className="text-slate-400">
                                {step === 'request'
                                    ? 'Check your email for a password reset link.'
                                    : 'Your password has been reset successfully. Redirecting to login...'}
                            </p>
                        </div>
                    ) : step === 'request' ? (
                        // Request Reset Form
                        <>
                            <div className="mb-8 text-center">
                                <h1 className="text-3xl font-bold mb-2">Reset Password</h1>
                                <p className="text-slate-400">Enter your email to receive a reset link</p>
                            </div>

                            {error && (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-200 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleRequestReset} className="space-y-4">
                                <div>
                                    <label className="text-xs font-medium text-slate-400 ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full bg-[#0f172a] border border-slate-700 focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-all"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#0d9488] hover:bg-[#0f766e] active:scale-[0.98] transition-all text-white font-bold py-3 rounded-xl shadow-[0_0_20px_rgba(13,148,136,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Sending...' : 'Send Reset Link'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate('/auth')}
                                    className="w-full text-slate-400 hover:text-white transition-colors text-sm"
                                >
                                    Back to Login
                                </button>
                            </form>
                        </>
                    ) : (
                        // Reset Password Form
                        <>
                            <div className="mb-8 text-center">
                                <h1 className="text-3xl font-bold mb-2">Set New Password</h1>
                                <p className="text-slate-400">Choose a strong password</p>
                            </div>

                            {error && (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-200 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleResetPassword} className="space-y-4">
                                <div>
                                    <label className="text-xs font-medium text-slate-400 ml-1">New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            className="w-full bg-[#0f172a] border border-slate-700 focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-all pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                        >
                                            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                                        </button>
                                    </div>
                                    <PasswordStrengthIndicator password={password} show={password.length > 0} />
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-slate-400 ml-1">Confirm Password</label>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        className="w-full bg-[#0f172a] border border-slate-700 focus:border-[#0d9488] focus:ring-1 focus:ring-[#0d9488] rounded-xl px-4 py-3 text-white placeholder-slate-600 outline-none transition-all"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#0d9488] hover:bg-[#0f766e] active:scale-[0.98] transition-all text-white font-bold py-3 rounded-xl shadow-[0_0_20px_rgba(13,148,136,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Resetting...' : 'Reset Password'}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PasswordReset;
