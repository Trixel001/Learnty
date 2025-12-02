# 🚀 Quick Database Setup Guide

## Step-by-Step Instructions

### 1. Open Supabase Dashboard

1. Go to https://supabase.com/dashboard
2. Sign in to your account
3. Click on your project: **ebahupduikvytbrxmbrv**

### 2. Open SQL Editor

1. In the left sidebar, click on **"SQL Editor"**
2. Click **"New query"** button

### 3. Run the Setup Script

1. Open the file `supabase_complete_setup.sql` in your project folder
2. **Copy the ENTIRE contents** of that file
3. **Paste it** into the SQL Editor in Supabase
4. Click the **"Run"** button (or press Ctrl+Enter)

### 4. Verify Setup

After running the script, verify that everything was created:

1. Click on **"Table Editor"** in the left sidebar
2. You should see these tables:
   - ✅ `profiles`
   - ✅ `topics`
   - ✅ `notes`
   - ✅ `achievements`

### 5. Test Authentication

1. Go to your app: http://localhost:3000
2. Click "Continue" on the landing page
3. Click "Sign Up" on the auth page
4. Create a test account with:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `Test123!`
5. Click "Create Account"

### 6. Verify Profile Creation

1. Go back to Supabase Dashboard
2. Click on **"Table Editor"** → **"profiles"**
3. You should see your test user's profile automatically created!

## ✅ That's It!

Your authentication system is now fully functional with:
- ✅ User registration
- ✅ User login
- ✅ Automatic profile creation
- ✅ Secure data access (RLS)
- ✅ User-specific data storage

## 🎯 What the Script Does

The `supabase_complete_setup.sql` script:

1. **Creates 4 tables:**
   - `profiles` - User profile data (username, level, XP, streak)
   - `topics` - Learning topics for each user
   - `notes` - User notes with drawing elements
   - `achievements` - User achievements

2. **Enables Row Level Security (RLS):**
   - Users can only see and modify their own data
   - Automatic security enforcement

3. **Creates automatic triggers:**
   - Auto-updates `updated_at` timestamps
   - Auto-creates user profiles on signup

4. **Sets up helper functions:**
   - Profile creation function
   - Timestamp update function

## 🔧 Troubleshooting

**If you get an error:**
- Make sure you're in the correct project
- Try running the script again (it's safe to run multiple times)
- Check that you copied the ENTIRE script

**If tables already exist:**
- The script uses `CREATE TABLE IF NOT EXISTS`, so it's safe to run again
- It will skip creating tables that already exist

## 📝 Next Steps

After setup is complete:
1. Test creating an account
2. Test logging in
3. Check the Profile page to see your real user data
4. Start building features that use user-specific data!

## 🆘 Need Help?

If you encounter any issues:
1. Check the Supabase logs in the dashboard
2. Look at the browser console for errors
3. Verify your `.env` file has the correct credentials
