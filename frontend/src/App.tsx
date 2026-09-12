import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './features/auth/LoginPage';
import { AppNav } from './components/layout/AppNav';
import { RosterPage } from './features/roster/RosterPage';
import { TournamentPage } from './features/tournament/TournamentPage';
import { TournamentDetailPage } from './features/tournament/TournamentDetailPage';
import { MatchesPage } from './features/match/MatchesPage';
import { MatchDetailPage } from './features/match/MatchDetailPage';
import { StatsPage } from './features/stats/StatsPage';
import { ImportPage } from './features/import/ImportPage';
import { CardsPage } from './features/cards/CardsPage';
import { PlayerDetailPage } from './features/player-detail/PlayerDetailPage';

/** Redirects non-managers (viewers) away from MANAGER-only routes. */
function ManagerRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== 'MANAGER') return <Navigate to="/roster" replace />;
  return <>{children}</>;
}

function ManagerLayout() {
  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <Outlet />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <Routes>
          {/* Login — standalone, no AppNav */}
          <Route path="/login" element={<LoginPage />} />
          {/* Player detail — standalone, dual-auth (session for managers, token for external) */}
          <Route path="/players/:id" element={<PlayerDetailPage />} />
          {/* Tournaments list/detail — standalone, dual-auth (93-01 D-11): moved out of
              ProtectedRoute/ManagerLayout so a token holder can reach them with no session.
              Each page self-renders its own chrome (AppNav for managers, PlayerViewHeader for
              token users) since it no longer has ManagerLayout's <Outlet /> above it. */}
          <Route path="/tournaments" element={<TournamentPage />} />
          <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
          {/* Manager shell — has AppNav, requires auth */}
          <Route element={<ProtectedRoute><ManagerLayout /></ProtectedRoute>}>
            <Route path="/" element={<Navigate to="/roster" replace />} />
            <Route path="/roster" element={<RosterPage />} />
            <Route path="/matches" element={<MatchesPage />} />
            {/* /matches/:id stays inside ProtectedRoute — VIEW-09's fourth line of defence: a
                token user typing this URL directly is bounced to /login (93-01 D-15). */}
            <Route path="/matches/:id" element={<MatchDetailPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/cards" element={<CardsPage />} />
            <Route path="/import" element={<ManagerRoute><ImportPage /></ManagerRoute>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
