import { supabase } from './supabaseClient';
import { Database } from '../types/database';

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

/**
 * Create a new chat session
 */
export const createChatSession = async (title: string = "New Chat"): Promise<ChatSession | null> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await (supabase
            .from('chat_sessions') as any)
            .insert({
                user_id: user.id,
                title
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error creating chat session:', error);
        return null;
    }
};

/**
 * Get all chat sessions for the current user
 */
export const getChatSessions = async (): Promise<ChatSession[]> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await (supabase
            .from('chat_sessions') as any)
            .select('*')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error('Error getting chat sessions:', error);
        return [];
    }
};

/**
 * Get messages for a specific chat session
 */
export const getChatMessages = async (sessionId: string): Promise<ChatMessage[]> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await (supabase
            .from('chat_messages') as any)
            .select('*')
            .eq('session_id', sessionId)
            .eq('user_id', user.id)
            .order('created_at', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error('Error getting chat messages:', error);
        return [];
    }
};

/**
 * Add a message to a chat session
 */
export const addChatMessage = async (
    sessionId: string,
    content: string,
    role: 'user' | 'assistant' | 'system'
): Promise<ChatMessage | null> => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await (supabase
            .from('chat_messages') as any)
            .insert({
                session_id: sessionId,
                user_id: user.id,
                content,
                role
            })
            .select()
            .single();

        if (error) throw error;

        // Update session's updated_at timestamp
        await (supabase
            .from('chat_sessions') as any)
            .update({ updated_at: new Date().toISOString() })
            .eq('id', sessionId);

        return data;
    } catch (error) {
        console.error('Error adding chat message:', error);
        return null;
    }
};

/**
 * Update chat session title based on first user message
 */
export const updateChatSessionTitle = async (sessionId: string, title: string): Promise<boolean> => {
    try {
        const { data, error } = await (supabase
            .from('chat_sessions') as any)
            .update({ title: title.substring(0, 50) + (title.length > 50 ? '...' : '') })
            .eq('id', sessionId);

        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Error updating chat session title:', error);
        return false;
    }
};

/**
 * Delete a chat session and all its messages
 */
export const deleteChatSession = async (sessionId: string): Promise<boolean> => {
    try {
        const { error } = await (supabase
            .from('chat_sessions') as any)
            .delete()
            .eq('id', sessionId);

        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Error deleting chat session:', error);
        return false;
    }
};

/**
 * Clear all messages from a chat session (but keep the session)
 */
export const clearChatSession = async (sessionId: string): Promise<boolean> => {
    try {
        const { error } = await (supabase
            .from('chat_messages') as any)
            .delete()
            .eq('session_id', sessionId);

        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Error clearing chat session:', error);
        return false;
    }
};