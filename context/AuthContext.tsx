import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase, getUserProfile, updateUserProfile } from '../utils/supabaseClient';
import { AuthContextType, UserProfile } from '../types';
import { checkUserExists } from '../utils/authHelpers';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<SupabaseUser | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. 🛑 FAIL-SAFE: This timeout GUARANTEES setLoading(false) runs after 3 seconds.
        // It prevents the UI from deadlocking if the Supabase Auth internal network call stalls.
        const timeout = setTimeout(() => {
            setLoading(false);
            console.warn("Auth check timed out after 3s, unblocking UI. Check network for stalled requests.");
        }, 3000); // 3-second timeout

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            clearTimeout(timeout); // Clear the fallback timeout if the event fires normally

            if (session?.user) {
                setUser(session.user);

                // 2. Profile load is ASYNC (NOT AWAITED) to prevent blocking the main thread.
                loadUserProfile(session.user.id).catch(err => console.error("Async profile load failed:", err));

                // Handle URL hash cleanup for OAuth
                if (
                    window.location.hash &&
                    (window.location.hash.includes('access_token') || window.location.hash.includes('type=recovery'))
                ) {
                    window.history.replaceState(null, '', window.location.pathname);
                    window.location.hash = '/home';
                }

            } else {
                setUser(null);
                setProfile(null);
            }

            // 3. This runs as soon as the first auth event fires, or after the timeout.
            setLoading(false);
        });

        return () => {
            clearTimeout(timeout);
            subscription.unsubscribe();
        };
    }, []);

    const loadUserProfile = async (userId: string) => {
        const userProfile = await getUserProfile(userId);
        setProfile(userProfile);
    };

    // ... Keep the rest of your functions (signUp, signIn, signOut, etc.) ...

    const signUp = async (email: string, password: string, username: string) => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username,
                },
            },
        });

        if (error) throw error;
    };

    const signIn = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;
    };

    const signInWithGoogle = async () => {
        const redirectUrl = 'https://learnty-app.vercel.app/';

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: redirectUrl,
            },
        });

        if (error) throw error;
    };

    const signOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;

        setUser(null);
        setProfile(null);
    };

    const updateProfile = async (updates: Partial<UserProfile>) => {
        if (!user) throw new Error('No user logged in');

        const updatedProfile = await updateUserProfile(user.id, updates);
        if (updatedProfile) {
            setProfile(updatedProfile);
        }
    };

    const checkEmailExists = async (email: string): Promise<boolean> => {
        return await checkUserExists(email);
    };

    const sendPasswordReset = async (email: string) => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/#/reset-password`
        });
        if (error) throw error;
    };

    const resendVerificationEmail = async (email: string) => {
        const { error } = await supabase.auth.resend({
            type: 'signup',
            email: email
        });
        if (error) throw error;
    };

    const value: AuthContextType = {
        user,
        profile,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        updateProfile,
        checkEmailExists,
        sendPasswordReset,
        resendVerificationEmail,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
