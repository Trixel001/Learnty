import { supabase } from './supabaseClient';

/**
 * Authentication Helper Functions
 * Core logic for handling authentication attempts
 */

export interface AuthResult {
    success: boolean;
    message: string;
    state: AuthState;
    data?: any;
}

export type AuthState =
    | 'PROMPT_EMAIL'
    | 'CHECKING_EMAIL'
    | 'PROMPT_PASSWORD_LOGIN'
    | 'PROMPT_PASSWORD_CREATE'
    | 'PROMPT_ACCOUNT_CHOICE'
    | 'AUTHENTICATING'
    | 'AUTHENTICATED'
    | 'ERROR';

/**
 * Validate email format
 */
export const validateEmailFormat = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Check if user exists in database
 */
export const checkUserExists = async (email: string): Promise<boolean> => {
    try {
        // Try to sign in with a dummy password to check if user exists
        // Supabase will return different errors for "user not found" vs "wrong password"
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password: '__check_user_exists__' // Dummy password
        });

        if (!error) {
            // This shouldn't happen with dummy password, but user exists
            return true;
        }

        // Check error message to determine if user exists
        if (error.message.includes('Invalid login credentials')) {
            // User exists but password is wrong
            return true;
        } else if (error.message.includes('Email not confirmed')) {
            // User exists but email not confirmed
            return true;
        } else {
            // User doesn't exist
            return false;
        }
    } catch (error) {
        console.error('Error checking user existence:', error);
        return false;
    }
};

/**
 * Handle authentication attempt
 * Main logic function that determines next step based on email check
 */
export const handleAuthIntent = async (email: string): Promise<AuthResult> => {
    // 1. Initial Email Validation
    if (!validateEmailFormat(email)) {
        return {
            success: false,
            message: 'That email format looks incorrect. Please try again.',
            state: 'PROMPT_EMAIL'
        };
    }

    // 2. Database Check
    const userExists = await checkUserExists(email);

    if (userExists) {
        // SCENARIO A: Email Exists (Existing User Logic)
        return {
            success: true,
            message: 'Welcome back! Please enter your password to log in.',
            state: 'PROMPT_PASSWORD_LOGIN'
        };
    } else {
        // SCENARIO B: Email Does Not Exist (New User Logic)
        return {
            success: true,
            message: 'Great! That email is available. Please set a secure password.',
            state: 'PROMPT_PASSWORD_CREATE'
        };
    }
};

/**
 * Handle password submission for login or signup
 */
export const handlePasswordSubmission = async (
    email: string,
    password: string,
    currentState: AuthState
): Promise<AuthResult> => {
    if (currentState === 'PROMPT_PASSWORD_LOGIN') {
        // LOGIN ATTEMPT
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) {
                return {
                    success: false,
                    message: 'Incorrect password. Would you like to try again or reset your password?',
                    state: 'ERROR'
                };
            }

            return {
                success: true,
                message: 'Login successful!',
                state: 'AUTHENTICATED',
                data: data.user
            };
        } catch (error: any) {
            return {
                success: false,
                message: error.message || 'An error occurred during login',
                state: 'ERROR'
            };
        }
    } else if (currentState === 'PROMPT_PASSWORD_CREATE') {
        // ACCOUNT CREATION ATTEMPT
        // Password strength validation is done in the UI component
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/#/home`
                }
            });

            if (error) {
                return {
                    success: false,
                    message: error.message || 'There was an error creating your account',
                    state: 'ERROR'
                };
            }

            return {
                success: true,
                message: 'Account created successfully!',
                state: 'AUTHENTICATED',
                data: data.user
            };
        } catch (error: any) {
            // Check if error is "User already registered"
            if (error.message.includes('already registered') || error.message.includes('already exists')) {
                return {
                    success: false,
                    message: 'It looks like you already have an account! Switching to login...',
                    state: 'PROMPT_PASSWORD_LOGIN' // Signal UI to switch state
                };
            }

            return {
                success: false,
                message: error.message || 'An error occurred during signup',
                state: 'ERROR'
            };
        }
    }

    return {
        success: false,
        message: 'Invalid state',
        state: 'ERROR'
    };
};
