import React from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';

export interface IconProps {
    className?: string;
}

// ----------------------------------------------------
// AI Quiz and Flashcard Data Structures
// ----------------------------------------------------

export interface QuizStepData {
    id: number;
    type: 'Recall' | 'Multiple Choice' | 'Code Fill'; // Narrowing down types
    question: string;
    codeDisplay?: string; // CHANGED: Now expects a plain string from AI
    codeParts?: { id: number; text: string }[];
    options?: string[];
    correctId?: number;
    answerKey?: string;
    diagnosticHint?: string;
    explanation: string;
}

export interface AIQuizResponse {
    quizSteps: QuizStepData[];
}

export interface Flashcard {
    id: number;
    front: string;
    back: string;
}

export interface AIFlashcardsResponse {
    flashcards: Flashcard[];
}
// ----------------------------------------------------
// END AI Structures
// ----------------------------------------------------


export interface NoteElement {
    id: number;
    type: 'pen' | 'rect' | 'circle';
    x: number;
    y: number;
    width: number;
    height: number;
    points?: { x: number; y: number }[];
    color: string;
}

export interface NoteHistoryState {
    content: string;
    elements: NoteElement[];
    timestamp: number;
    reason: string;
}

// Auth & User Types
export interface UserProfile {
    id: string;
    email: string;
    username: string;
    avatar_url?: string;
    level: number;
    xp: number;
    streak: number;
    created_at: string;
    updated_at: string;
}

export interface AuthContextType {
    user: SupabaseUser | null;
    profile: UserProfile | null;
    loading: boolean;
    signUp: (email: string, password: string, username: string) => Promise<void>;
    signIn: (email: string, password: string) => Promise<void>;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
    updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
    checkEmailExists: (email: string) => Promise<boolean>;
    sendPasswordReset: (email: string) => Promise<void>;
    resendVerificationEmail: (email: string) => Promise<void>;
}

// Database Types
export interface Topic {
    id: string;
    user_id: string;
    title: string;
    description?: string;
    score?: number;
    completed: boolean;
    created_at: string;
}

export interface Note {
    id: string;
    user_id: string;
    title: string;
    content: string;
    elements: NoteElement[];
    created_at: string;
    updated_at: string;
}

export interface Achievement {
    id: string;
    user_id: string;
    title: string;
    description: string;
    icon: string;
    unlocked_at: string;
}

// Chat-related interfaces
export interface ChatSession {
    id: string;
    user_id: string;
    title: string;
    created_at: string;
    updated_at: string;
}

export interface ChatMessage {
    id: string;
    session_id: string;
    user_id: string;
    content: string;
    role: 'user' | 'assistant' | 'system';
    created_at: string;
}