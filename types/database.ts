// TypeScript type declarations for Supabase tables
// This file provides type definitions for custom tables not auto-generated

export interface Database {
    public: {
        Tables: {
            chat_sessions: {
                Row: {
                    id: string;
                    user_id: string;
                    title: string;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    title: string;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    title?: string;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            chat_messages: {
                Row: {
                    id: string;
                    session_id: string;
                    user_id: string;
                    content: string;
                    role: 'user' | 'assistant' | 'system';
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    session_id: string;
                    user_id: string;
                    content: string;
                    role: 'user' | 'assistant' | 'system';
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    session_id?: string;
                    user_id?: string;
                    content?: string;
                    role?: 'user' | 'assistant' | 'system';
                    created_at?: string;
                };
            };
        };
    };
}