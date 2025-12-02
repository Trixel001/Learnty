# Quick Redeploy Guide

## The Fix
I've fixed the edge function error by:
- ✅ Changed `getModel()` to `getGenerativeModel()` (correct API method)
- ✅ Updated model to `gemini-1.5-flash` (stable, available model)
- ✅ Enhanced Learnie's personality prompt for better educational responses

## Redeploy Steps

### Option 1: Using Supabase CLI (Recommended)
```bash
supabase functions deploy ai-processor
```

### Option 2: Using Supabase Dashboard
1. Go to your Supabase Dashboard
2. Navigate to **Edge Functions**
3. Click on **ai-processor** (or create new if doesn't exist)
4. Copy the entire content from `supabase/functions/ai-processor/index.ts`
5. Paste it into the dashboard editor
6. Click **Deploy**

## Test the Chatbot
After redeploying:
1. Open your app at `http://localhost:3000`
2. Go to the Chat page
3. Send a message like "Hello Learnie!"
4. You should get an AI-powered response instead of an error!

## What Changed
- **Before**: `genAI.getModel()` → ❌ Not a function error
- **After**: `genAI.getGenerativeModel()` → ✅ Works correctly
