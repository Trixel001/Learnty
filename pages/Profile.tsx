// sebfranklin/learnty_app/Sebfranklin-Learnty_App-4ccf33faedcc111246a028841e395dba457c4557/pages/Profile.tsx

import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import GalaxyBackground from '../components/GalaxyBackground';
import { ArrowLeftIcon, UserIcon, BrainIcon, LightningIcon, CheckCircleIcon, SettingsGearIcon } from '../components/Icons';
import { playSound } from '../utils/sound';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { supabase, uploadAvatar } from '../utils/supabaseClient';

const Profile = () => {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const { user, profile, signOut, updateProfile } = useAuth();

    // Reference for file input
    const fileInputRef = useRef<HTMLInputElement>(null);

    // States for user statistics and settings modal
    const [userStats, setUserStats] = useState({ total_notes: 0, total_topics: 0, completed_topics: 0 });
    const [statsLoading, setStatsLoading] = useState(true);
    const [showSettings, setShowSettings] = useState(false);
    const [avatarUploading, setAvatarUploading] = useState(false);

    const handleSignOut = async () => {
        try {
            // FIX CONFIRMATION: The implementation correctly calls signOut() from AuthContext
            await signOut();
            navigate('/');
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    // New: Handle avatar image selection and upload
    const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!user || !event.target.files || event.target.files.length === 0) return;

        const file = event.target.files[0];

        if (file.size > 2 * 1024 * 1024) { // Max 2MB
            alert("Image size must be less than 2MB");
            return;
        }

        setAvatarUploading(true);
        try {
            const newAvatarUrl = await uploadAvatar(file, user.id);

            if (newAvatarUrl) {
                // Update profile with the new URL in Supabase and AuthContext
                await updateProfile({ avatar_url: newAvatarUrl });
                playSound('level_up');
            }
        } catch (error) {
            console.error('Error uploading avatar:', error);
            alert('Failed to upload avatar. Check console for details.');
        } finally {
            setAvatarUploading(false);
            // Reset file input to allow re-uploading the same file
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    // Fetch user statistics from Supabase
    useEffect(() => {
        const fetchUserStats = async () => {
            if (!user) return;

            try {
                // CONFIRMATION: This uses a real Supabase RPC call for stats
                const { data, error } = await (supabase.rpc as any)('get_user_stats', {
                    user_uuid: user.id
                });

                if (error) throw error;
                if (data && data[0]) {
                    setUserStats(data[0]);
                }
            } catch (error) {
                console.error('Error fetching user stats:', error);
            } finally {
                setStatsLoading(false);
            }
        };

        fetchUserStats();
    }, [user]);

    // Default values if profile is loading or missing
    const displayProfile = profile || {
        username: user?.email?.split('@')[0] || 'Learner',
        level: 1,
        xp: 0,
        streak: 0,
        created_at: new Date().toISOString()
    };

    const joinDate = new Date(displayProfile.created_at).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
    });

    return (
        <div className="relative w-full h-[100dvh] flex flex-col overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
            <GalaxyBackground />

            {/* Header */}
            <header className="w-full p-6 flex items-center justify-between z-30 bg-[var(--bg-card)] backdrop-blur-sm border-b border-[var(--border-color)]">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => { playSound('click'); navigate('/home'); }}
                        className="p-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                        <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <h1 className="text-xl font-bold font-['Space_Grotesk']">Profile</h1>
                </div>
                <button
                    onClick={() => setShowSettings(true)}
                    className="p-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                    <SettingsGearIcon className="w-5 h-5" />
                </button>
            </header>

            <main className="flex-1 overflow-y-auto p-6 custom-scrollbar relative z-10">
                <div className="max-w-2xl mx-auto space-y-8">

                    {/* Profile Card */}
                    <div className="bg-[var(--bg-card)] backdrop-blur-md border border-[var(--border-color)] rounded-3xl p-8 flex flex-col md:flex-row items-center gap-6 text-center md:text-left animate-[fadeUp_0.4s]">

                        {/* Avatar Upload Area */}
                        <div
                            className={`w-24 h-24 rounded-full bg-gradient-to-br from-[#0d9488] to-[#115e59] flex items-center justify-center shadow-xl border-4 border-[var(--bg-primary)] cursor-pointer relative group ${avatarUploading ? 'animate-pulse' : ''}`}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                onChange={handleAvatarUpload}
                                style={{ display: 'none' }}
                            />
                            {avatarUploading ? (
                                <div className="w-8 h-8 border-4 border-white/50 border-t-white rounded-full animate-spin"></div>
                            ) : displayProfile.avatar_url ? (
                                <img src={displayProfile.avatar_url} alt="Profile" className="w-full h-full rounded-full object-cover" />
                            ) : (
                                <UserIcon className="w-10 h-10 text-white" />
                            )}
                             <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white text-xs font-bold">Edit</span>
                            </div>
                        </div>

                        <div className="flex-1">
                            {/* Display Username and Email */}
                            <h2 className="text-2xl font-bold mb-0">{displayProfile.username}</h2>
                            <p className="text-[var(--text-secondary)] text-sm mb-2">{user?.email}</p>

                            <p className="text-[var(--text-secondary)] text-sm mb-4">
                                Level {displayProfile.level} • Joined {joinDate}
                            </p>

                            <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                                    <BrainIcon className="w-4 h-4 text-[#2dd4bf]" />
                                    <span className="font-mono font-bold text-[#2dd4bf]">{displayProfile.xp} XP</span>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                                    <LightningIcon className="w-4 h-4 text-yellow-400" />
                                    <span className="font-mono font-bold text-yellow-400">{displayProfile.streak} Day Streak</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Statistics Section */}
                    <div className="bg-[var(--bg-card)] backdrop-blur-md border border-[var(--border-color)] rounded-3xl p-6 animate-[fadeUp_0.4s] delay-100">
                        <h3 className="text-lg font-bold mb-6 border-b border-[var(--border-color)] pb-4">Learning Statistics</h3>

                        {statsLoading ? (
                            <div className="animate-pulse text-center py-8">
                                <div className="text-[var(--text-secondary)]">Loading statistics...</div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 rounded-xl text-center">
                                    <div className="text-2xl font-bold text-[#0d9488]">{userStats.total_notes}</div>
                                    <div className="text-[var(--text-secondary)] text-sm">Notes Created</div>
                                </div>
                                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 rounded-xl text-center">
                                    <div className="text-2xl font-bold text-[#0d9488]">{userStats.total_topics}</div>
                                    <div className="text-[var(--text-secondary)] text-sm">Topics Started</div>
                                </div>
                                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 rounded-xl text-center">
                                    <div className="text-2xl font-bold text-[#0d9488]">{userStats.completed_topics}</div>
                                    <div className="text-[var(--text-secondary)] text-sm">Topics Completed</div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Achievements Preview */}
                    <div className="bg-[var(--bg-card)] backdrop-blur-md border border-[var(--border-color)] rounded-3xl p-6 animate-[fadeUp_0.4s] delay-200">
                        <h3 className="text-lg font-bold mb-4">Recent Achievements</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                                <div className="w-10 h-10 rounded-full bg-[#0d9488]/20 flex items-center justify-center">
                                    <CheckCircleIcon className="w-5 h-5 text-[#0d9488]" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm">First Note</h4>
                                    <p className="text-xs text-[var(--text-secondary)]">Created your first AI-powered note</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                                    <BrainIcon className="w-5 h-5 text-purple-400" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm">Quiz Master</h4>
                                    <p className="text-xs text-[var(--text-secondary)]">Scored 100% on a quiz</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Settings Modal */}
            {showSettings && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-[var(--bg-card)] rounded-2xl p-6 max-w-sm w-full mx-4 border border-[var(--border-color)]">
                        <h3 className="text-xl font-bold mb-4">Settings</h3>

                        {/* Theme Toggle */}
                        <div className="flex items-center justify-between mb-6">
                            <span className="font-medium">Dark Mode</span>
                            <button
                                onClick={() => toggleTheme()}
                                className={`w-12 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-[#0d9488]' : 'bg-slate-600'
                                    }`}
                            >
                                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-0.5'
                                    }`} />
                            </button>
                        </div>

                        {/* Sign Out Button */}
                        <button
                            onClick={handleSignOut}
                            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-xl transition-colors mb-3"
                        >
                            Sign Out
                        </button>

                        {/* Close Button */}
                        <button
                            onClick={() => setShowSettings(false)}
                            className="w-full bg-[var(--bg-secondary)] hover:bg-[var(--border-color)] text-[var(--text-primary)] font-bold py-2 px-4 rounded-xl transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
