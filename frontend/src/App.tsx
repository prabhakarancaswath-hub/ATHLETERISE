import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};
import { AuthProvider } from './context/AuthContext';
import { AppUIProvider } from './context/AppUIContext';
import { SmartBandProvider } from './context/SmartBandContext';
import { EcosystemProvider } from './context/EcosystemContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { SponsorsPage } from './pages/SponsorsPage';
import { TrainingPage } from './pages/TrainingPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { NetworkPage } from './pages/NetworkPage';
import { ProfilePage } from './pages/ProfilePage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { SportsPage } from './pages/SportsPage';
import { AICoachPage } from './pages/AICoachPage';
import { CompetitionsPage } from './pages/CompetitionsPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { ScholarshipsPage } from './pages/ScholarshipsPage';
import { SDGImpactPage } from './pages/SDGImpactPage';
import { SmartBandPage } from './pages/SmartBandPage';
import { PerformanceLabPage } from './pages/PerformanceLabPage';
import { MentorsPage } from './pages/MentorsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <AppUIProvider>
        <SmartBandProvider>
          <EcosystemProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Layout>
                <Routes>
                  {/* 8 Core Reference Screens */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/dashboard" element={<HomePage />} />
                  <Route path="/explore" element={<ExplorePage />} />
                  <Route path="/discover" element={<ExplorePage />} />
                  <Route path="/leaderboard" element={<LeaderboardPage />} />
                  <Route path="/sponsors" element={<SponsorsPage />} />
                  <Route path="/guarantors" element={<SponsorsPage />} />
                  <Route path="/training" element={<TrainingPage />} />
                  <Route path="/training-programs" element={<TrainingPage />} />
                  <Route path="/opportunities" element={<OpportunitiesPage />} />
                  <Route path="/facilities" element={<FacilitiesPage />} />
                  <Route path="/network" element={<NetworkPage />} />
                  <Route path="/profile" element={<ProfilePage />} />

                  {/* Preserved Ecosystem Modules */}
                  <Route path="/p/:slug" element={<PublicProfilePage />} />
                  <Route path="/mentors" element={<MentorsPage />} />
                  <Route path="/sports" element={<SportsPage />} />
                  <Route path="/competitions" element={<CompetitionsPage />} />
                  <Route path="/scholarships" element={<ScholarshipsPage />} />
                  <Route path="/marketplace" element={<MarketplacePage />} />
                  <Route path="/performance-lab" element={<PerformanceLabPage />} />
                  <Route path="/ai-coach" element={<AICoachPage />} />
                  <Route path="/smartband" element={<SmartBandPage />} />
                  <Route path="/sdg10-impact" element={<SDGImpactPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </EcosystemProvider>
        </SmartBandProvider>
      </AppUIProvider>
    </AuthProvider>
  );
}
