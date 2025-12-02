import React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import ActiveSession from './pages/ActiveSession';
import Chat from './pages/Chat';
import Home from './pages/Home';
import Landing from './pages/Landing';
import Notes from './pages/Notes';
import TopicGame from './pages/TopicGame';
import TopicHistory from './pages/TopicHistory';
import NotesHistory from './pages/NotesHistory';
import Profile from './pages/Profile';
import Review from './pages/Review';
import FlashCards from './pages/FlashCards';
import AuthPage from './pages/AuthPage';
import EmailVerification from './pages/EmailVerification';
import PasswordReset from './pages/PasswordReset';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';

const App = () => {
    return (
        <AuthProvider>
            <ThemeProvider>
                <HashRouter>
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<PublicOnlyRoute><Landing /></PublicOnlyRoute>} />
                        <Route path="/auth" element={<PublicOnlyRoute><AuthPage /></PublicOnlyRoute>} />
                        <Route path="/verify-email" element={<EmailVerification />} />
                        <Route path="/reset-password" element={<PasswordReset />} />

                        {/* Protected Routes */}
                        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
                        <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                        <Route path="/game" element={<ProtectedRoute><TopicGame /></ProtectedRoute>} />
                        <Route path="/quiz" element={<ProtectedRoute><ActiveSession /></ProtectedRoute>} />
                        <Route path="/notes" element={<ProtectedRoute><Notes /></ProtectedRoute>} />
                        <Route path="/history/topics" element={<ProtectedRoute><TopicHistory /></ProtectedRoute>} />
                        <Route path="/history/notes" element={<ProtectedRoute><NotesHistory /></ProtectedRoute>} />
                        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                        <Route path="/review" element={<ProtectedRoute><Review /></ProtectedRoute>} />
                        <Route path="/flashcards" element={<ProtectedRoute><FlashCards /></ProtectedRoute>} />
                    </Routes>
                </HashRouter>
            </ThemeProvider>
        </AuthProvider>
    );
};

export default App;