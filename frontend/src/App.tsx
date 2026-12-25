import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppUIProvider } from './context/AppUIContext';
import { SmartBandProvider } from './context/SmartBandContext';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { SportsPage } from './pages/SportsPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AICoachPage } from './pages/AICoachPage';
import { CompetitionsPage } from './pages/CompetitionsPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { ScholarshipsPage } from './pages/ScholarshipsPage';
import { SDGImpactPage } from './pages/SDGImpactPage';
import { ProfilePage } from './pages/ProfilePage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { SmartBandPage } from './pages/SmartBandPage';
import { PerformanceLabPage } from './pages/PerformanceLabPage';
import { SponsorsPage } from './pages/SponsorsPage';
import { MentorsPage } from './pages/MentorsPage';
import { TrainingProgramsPage } from './pages/TrainingProgramsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <AppUIProvider>
        <SmartBandProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/p/:slug" element={<PublicProfilePage />} />
                <Route path="/performance-lab" element={<PerformanceLabPage />} />
                <Route path="/smartband" element={<SmartBandPage />} />
                <Route path="/training-programs" element={<TrainingProgramsPage />} />
                <Route path="/sponsors" element={<SponsorsPage />} />
                <Route path="/mentors" element={<MentorsPage />} />
                <Route path="/sports" element={<SportsPage />} />
                <Route path="/facilities" element={<FacilitiesPage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/ai-coach" element={<AICoachPage />} />
                <Route path="/competitions" element={<CompetitionsPage />} />
                <Route path="/marketplace" element={<MarketplacePage />} />
                <Route path="/scholarships" element={<ScholarshipsPage />} />
                <Route path="/sdg10-impact" element={<SDGImpactPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </SmartBandProvider>
      </AppUIProvider>
    </AuthProvider>
  );
}
