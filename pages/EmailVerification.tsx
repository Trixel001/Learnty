import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../utils/supabaseClient';
import GalaxyBackground from '../components/GalaxyBackground';

const EmailVerification = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
    const [message, setMessage] = useState('Verifying your email...');

    useEffect(() => {
        const verifyEmail = async () => {
            const token = searchParams.get('token');
            const type = searchParams.get('type');

            if (!token || type !== 'signup') {
                setStatus('error');
                setMessage('Invalid verification link');
                return;
            }

            try {
                const { error } = await supabase.auth.verifyOtp({
                    token_hash: token,
                    type: 'signup'
                });

                if (error) {
                    setStatus('error');
                    setMessage(error.message || 'Verification failed');
                } else {
                    setStatus('success');
                    setMessage('Email verified successfully!');

                    // Redirect to home after 2 seconds
                    setTimeout(() => {
                        navigate('/home');
                    }, 2000);
                }
            } catch (error: any) {
                setStatus('error');
                setMessage(error.message || 'An error occurred');
            }
        };

        verifyEmail();
    }, [searchParams, navigate]);

    return (
        <div className="relative w-full h-screen flex flex-col bg-[#0f172a] text-white font-['Inter']">
            <GalaxyBackground />

            <div className="flex-1 flex items-center justify-center p-6 z-10">
                <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 text-center">
                    {/* Icon */}
                    <div className="mb-6 flex justify-center">
                        {status === 'verifying' && (
                            <div className="w-16 h-16 border-4 border-[#0d9488] border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {status === 'success' && (
                            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                                <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        )}
                        {status === 'error' && (
                            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center">
                                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>
                        )}
                    </div>

                    {/* Message */}
                    <h1 className="text-2xl font-bold mb-2">
                        {status === 'verifying' && 'Verifying Email'}
                        {status === 'success' && 'Email Verified!'}
                        {status === 'error' && 'Verification Failed'}
                    </h1>
                    <p className="text-slate-400 mb-6">{message}</p>

                    {/* Actions */}
                    {status === 'success' && (
                        <p className="text-sm text-slate-500">Redirecting to home...</p>
                    )}
                    {status === 'error' && (
                        <button
                            onClick={() => navigate('/auth')}
                            className="w-full bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold py-3 rounded-xl transition-colors"
                        >
                            Back to Login
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmailVerification;
