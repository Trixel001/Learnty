#!/usr/bin/env node

/**
 * Deployment script for Learnty AI Edge Functions
 * This script deploys the Supabase Edge Functions to your Supabase project
 */

import { execSync } from 'child_process';

console.log('🚀 Deploying Learnty AI Edge Functions...');

try {
    // Check if Supabase CLI is installed
    console.log('📋 Checking Supabase CLI...');
    execSync('supabase --version', { stdio: 'inherit' });

    // Deploy the ai-processor function
    console.log('🤖 Deploying ai-processor function...');
    execSync('supabase functions deploy ai-processor', { stdio: 'inherit' });

    // Deploy the new chatbot-assistant function
    console.log('💬 Deploying chatbot-assistant function...');
    execSync('supabase functions deploy chatbot-assistant', { stdio: 'inherit' });

    console.log('✅ Edge functions deployed successfully!');
    console.log('');
    console.log('📝 Next steps:');
    console.log('1. Set your GEMINI_API_KEY in Supabase Dashboard > Edge Functions > Environment Variables');
    console.log('2. Test the chatbot functionality in your app');
    console.log('');
    console.log('🔗 View your deployed functions at: https://supabase.com/dashboard/project/ebabhupduikvytbrmbruv/functions');

} catch (error) {
    console.error('❌ Deployment failed:', error.message);
    console.log('');
    console.log('📋 To deploy manually:');
    console.log('1. Install Supabase CLI: npm install -g supabase');
    console.log('2. Login: supabase login');
    console.log('3. Link project: supabase link --project-ref ebabhupduikvytbrmbruv');
    console.log('4. Deploy: supabase functions deploy ai-processor chatbot-assistant');
}