import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// FIX: Use direct npm specifier to prevent bundling errors
import { GoogleGenerativeAI } from "npm:@google/generative-ai";
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

// Function to remove duplicate sentences
function removeDuplicateSentences(text: string): string {
  // Split into sentences
  const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);

  // Use Set to track unique sentences (case-insensitive)
  const uniqueSentences = new Set<string>();
  const result: string[] = [];

  for (const sentence of sentences) {
    const lowerSentence = sentence.toLowerCase();
    if (!uniqueSentences.has(lowerSentence)) {
      uniqueSentences.add(lowerSentence);
      result.push(sentence);
    }
  }

  // Join sentences back with proper punctuation
  return result.map((sentence, index) => {
    if (index === result.length - 1) {
      return sentence + (text.endsWith('.') || text.endsWith('!') || text.endsWith('?') ? text.slice(-1) : '.');
    }
    return sentence + '.';
  }).join(' ');
}
serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders
    });
  }
  try {
    const { action, prompt } = await req.json();
    // Get API key from environment variables
    const apiKey = Deno.env.get('GEMINI_API_KEY') || "";
    if (!apiKey) {
      return new Response(JSON.stringify({
        error: 'Gemini API key not configured'
      }), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        },
        status: 500
      });
    }
    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use the correct method (getGenerativeModel) and model name
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite"
    });
    let finalPrompt = "";
    // Route different AI actions to appropriate prompts
    if (action === 'chat') {
      finalPrompt = `You are Learnie, a helpful AI learning assistant. Please respond to this question: "${prompt}"

Important guidelines:
- Be concise and informative
- Avoid repeating the same information
- Do not use repetitive sentence structures
- If explaining concepts, use varied wording
- Keep responses focused and relevant`;
    } else if (action === 'note_fix') {
      finalPrompt = `Fix grammar, improve clarity, and enhance this note while maintaining the original meaning. IMPORTANT: Do not repeat any sentences or phrases:

"${prompt}"

Provide a corrected, improved version with unique sentences.`;
    } else if (action === 'note_expand') {
      finalPrompt = `Expand on this topic with 3 detailed bullet points. IMPORTANT: Each point must be unique and non-repetitive:

"${prompt}"

Provide exactly 3 different, detailed points without repeating information.`;
    } else {
      return new Response(JSON.stringify({
        error: 'Invalid action'
      }), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        },
        status: 400
      });
    }
    // Generate content with configuration to reduce repetition
    const result = await model.generateContent(finalPrompt, {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 512,
    });
    const response = await result.response;
    let text = response.text();

    // Post-process to remove duplicate sentences
    text = removeDuplicateSentences(text);

    return new Response(JSON.stringify({
      text
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('AI Processor Error:', error);
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : 'AI processing failed'
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: 500
    });
  }
});
