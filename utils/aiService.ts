import { supabase } from './supabaseClient';
import { AIQuizResponse, AIFlashcardsResponse } from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export interface AIRequest {
    action: 'chat' | 'note_fix' | 'note_expand' | 'generate_quiz' | 'generate_flashcards';
    prompt: string;
}

export interface AIResponse {
    text?: string;
    quizSteps?: AIQuizResponse['quizSteps'];
    flashcards?: AIFlashcardsResponse['flashcards'];
    error?: string;
}

/**
 * Send a request to the Supabase Edge Function for AI processing
 */
export const callAIFunction = async (request: AIRequest, abortSignal?: AbortSignal): Promise<AIResponse> => {
    try {
        // Check if Supabase is configured
        if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
            console.warn('Supabase not configured, returning fallback response');
            return {
                error: 'AI service not configured. Please check your environment variables.'
            };
        }

        // Check if request was aborted before starting
        if (abortSignal?.aborted) {
            return {
                error: 'Request was cancelled'
            };
        }

        // Route to different functions based on action
        let functionUrl = `${SUPABASE_URL}/functions/v1/`;
        let requestBody: any = request;

        if (request.action === 'chat') {
            // Use the dedicated chatbot-assistant function
            functionUrl += 'chatbot-assistant';
            // For chat, we need message and conversation history
            const conversationHistory = (window as any).__chatbot_conversation_history;
            requestBody = {
                message: request.prompt,
                conversationHistory: conversationHistory || []
            };
            // Clear the global variable after use
            delete (window as any).__chatbot_conversation_history;
        } else {
            // Use the general ai-processor function for other actions
            functionUrl += 'ai-processor';
        }

        const response = await fetch(functionUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify(requestBody),
            signal: abortSignal, // Add abort signal to the request
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('AI function error:', response.status, errorText);
            return {
                error: `AI service error: ${response.status} - ${errorText}`
            };
        }

        const data = await response.json();

        if (data.error) {
            console.error('AI function returned error:', data.error);
            return {
                error: data.error
            };
        }

        // --- FIX: Revert to expecting simple text for ALL actions ---
        // Since the Edge Function is now simple, the client must handle it.
        // We will pass the raw text back for all actions.
        const rawText = data.text || 'Sorry, I received an empty response.';

        // For actions that need structured data, we will attempt local parsing/handling
        switch (request.action) {
            case 'generate_quiz':
                try {
                    // Try to parse the raw text as JSON for quiz data
                    const jsonQuiz = JSON.parse(rawText);
                    return { quizSteps: jsonQuiz.quizSteps };
                } catch (e) {
                    console.warn("Quiz parsing failed. Returning raw text as error.");
                    return { error: `AI output failed to parse as quiz data. Raw: ${rawText.substring(0, 50)}...` };
                }
            case 'generate_flashcards':
                try {
                    // Try to parse the raw text as JSON for flashcard data
                    const jsonCards = JSON.parse(rawText);
                    return { flashcards: jsonCards.flashcards };
                } catch (e) {
                    console.warn("Flashcard parsing failed. Returning raw text as error.");
                    return { error: `AI output failed to parse as flashcard data. Raw: ${rawText.substring(0, 50)}...` };
                }
            default:
                // Chat and Note actions return plain text
                return { text: rawText };
        }
        // ----------------------------------------------------

    } catch (error) {
        // Handle abort errors gracefully
        if (error instanceof Error && error.name === 'AbortError') {
            console.log('Request was cancelled');
            return {
                error: 'Request was cancelled'
            };
        }

        console.error('Failed to call AI function:', error);
        return {
            error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
        };
    }
};

/**
 * Get AI chat response
 */
export const getAIChatResponse = async (message: string, abortSignal?: AbortSignal, conversationHistory?: Array<{ role: string, content: string }>): Promise<AIResponse> => {
    const request: AIRequest = {
        action: 'chat',
        prompt: message
    };

    // Store conversation history in a global variable for this request
    if (conversationHistory) {
        (window as any).__chatbot_conversation_history = conversationHistory;
    }

    return callAIFunction(request, abortSignal);
};

/**
 * Fix and improve a note using AI
 */
export const fixNote = async (noteContent: string, abortSignal?: AbortSignal): Promise<AIResponse> => {
    return callAIFunction({
        action: 'note_fix',
        prompt: noteContent
    }, abortSignal);
};

/**
 * Expand a topic with detailed information using AI
 */
export const expandTopic = async (topic: string, abortSignal?: AbortSignal): Promise<AIResponse> => {
    return callAIFunction({
        action: 'note_expand',
        prompt: topic
    }, abortSignal);
};

/**
 * Generate a full learning quiz from a topic
 */
export const generateQuiz = async (topic: string, depth: string, abortSignal?: AbortSignal): Promise<AIResponse> => {
    // Note: The prompt must instruct the simple Edge Function to return JSON data.
    const prompt = JSON.stringify({ topic, depth });
    return callAIFunction({
        action: 'generate_quiz',
        prompt: `Generate a JSON object with 'quizSteps' array for: ${topic} at ${depth} depth. Include answerKey and explanation.`
    }, abortSignal);
};

/**
 * Generate flashcards from a topic
 */
export const generateFlashcards = async (topic: string, abortSignal?: AbortSignal): Promise<AIResponse> => {
    // Note: The prompt must instruct the simple Edge Function to return JSON data.
    return callAIFunction({
        action: 'generate_flashcards',
        prompt: `Generate a JSON object with a 'flashcards' array for: ${topic}. Include front and back properties.`
    }, abortSignal);
};

/**
 * Check if AI service is available
 */
export const isAIServiceAvailable = (): boolean => {
    return !!(SUPABASE_URL && SUPABASE_ANON_KEY);
};
