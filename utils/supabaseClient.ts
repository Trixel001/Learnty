import { createClient } from '@supabase/supabase-js';
import { UserProfile } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mock.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-anon-key';

// Check if running in mock mode
const isMockMode = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY;

if (isMockMode) {
    console.warn('⚠️ Supabase environment variables not found. Running in MOCK MODE.');
    console.warn('📝 Create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable authentication.');
    console.warn('📖 See SUPABASE_SETUP.md for setup instructions.');
}

// Database schema types
export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: UserProfile;
                Insert: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<UserProfile, 'id' | 'created_at'>>;
            };
            topics: {
                Row: {
                    id: string;
                    user_id: string;
                    title: string;
                    description?: string;
                    score?: number;
                    completed: boolean;
                    created_at: string;
                };
            };
            notes: {
                Row: {
                    id: string;
                    user_id: string;
                    title: string;
                    content: string;
                    elements: any;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id: string;
                    title: string;
                    content: string;
                    elements: any;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    title?: string;
                    content?: string;
                    elements?: any;
                    created_at?: string;
                    updated_at?: string;
                };
            };
        };
    };
}

// Type for profile updates
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
    },
});

// Helper functions for common operations
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
    if (isMockMode) {
        console.warn('Mock mode: getUserProfile called');
        return null;
    }

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) {
        console.error('Error fetching user profile:', error);
        return null;
    }

    return data;
};

export const createUserProfile = async (userId: string, email: string, username: string): Promise<UserProfile | null> => {
    if (isMockMode) {
        console.warn('Mock mode: createUserProfile called');
        return null;
    }

    const newProfile: Database['public']['Tables']['profiles']['Insert'] = {
        email,
        username,
        level: 1,
        xp: 0,
        streak: 0,
    };

    const { data, error } = await (supabase
        .from('profiles') as any)
        .insert(newProfile)
        .select()
        .single();

    if (error) {
        console.error('Error creating user profile:', error);
        return null;
    }

    return data;
};

export const updateUserProfile = async (userId: string, updates: ProfileUpdate): Promise<UserProfile | null> => {
    if (isMockMode) {
        console.warn('Mock mode: updateUserProfile called');
        return null;
    }

    const { data, error } = await (supabase
        .from('profiles') as any)
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

    if (error) {
        console.error('Error updating user profile:', error);
        return null;
    }

    return data;
};

export const uploadAvatar = async (file: File, userId: string): Promise<string | null> => {
    if (isMockMode) {
        console.warn('Mock mode: uploadAvatar called');
        return 'https://mock-avatar-storage.com/default_avatar.jpg';
    }

    const fileExt = file.name.split('.').pop();
    // Use the user ID as the bucket path, and a timestamp to ensure unique path
    const filePath = `${userId}/${Date.now()}.${fileExt}`;

    // 1. Upload to Storage 'avatars' bucket (ASSUMPTION: 'avatars' bucket exists)
    const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true,
        });

    if (uploadError) {
        console.error('Error uploading avatar:', uploadError);
        throw uploadError;
    }

    // 2. Get Public URL
    const { data: publicUrlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
};

// Note operations
export const createNote = async (noteData: {
    user_id: string;
    title: string;
    content: string;
    elements: string;
}): Promise<Database['public']['Tables']['notes']['Row'] | null> => {
    if (isMockMode) {
        console.warn('Mock mode: createNote called');
        return null;
    }

    const { data, error } = await (supabase
        .from('notes') as any)
        .insert({
            user_id: noteData.user_id,
            title: noteData.title,
            content: noteData.content,
            elements: noteData.elements,
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating note:', error);
        return null;
    }

    return data;
};

export const updateNote = async (
    noteId: string,
    updates: {
        title?: string;
        content?: string;
        elements?: string;
    }
): Promise<Database['public']['Tables']['notes']['Row'] | null> => {
    if (isMockMode) {
        console.warn('Mock mode: updateNote called');
        return null;
    }

    const { data, error } = await (supabase
        .from('notes') as any)
        .update(updates)
        .eq('id', noteId)
        .select()
        .single();

    if (error) {
        console.error('Error updating note:', error);
        return null;
    }

    return data;
};

export const getNotes = async (userId: string): Promise<Database['public']['Tables']['notes']['Row'][] | null> => {
    if (isMockMode) {
        console.warn('Mock mode: getNotes called');
        return [];
    }

    const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

    if (error) {
        console.error('Error fetching notes:', error);
        return null;
    }

    return data;
};

export const getNote = async (noteId: string): Promise<Database['public']['Tables']['notes']['Row'] | null> => {
    if (isMockMode) {
        console.warn('Mock mode: getNote called');
        return null;
    }

    const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('id', noteId)
        .single();

    if (error) {
        console.error('Error fetching note:', error);
        return null;
    }

    return data;
};

export const deleteNote = async (noteId: string): Promise<boolean> => {
    if (isMockMode) {
        console.warn('Mock mode: deleteNote called');
        return true;
    }

    const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', noteId);

    if (error) {
        console.error('Error deleting note:', error);
        return false;
    }

    return true;
};
