import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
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
      <AuthProvider>
        <Routes>
          {/* Login — standalone, no AppNav */}
          <Route path="/login" element={<LoginPage />} />
          {/* Player detail — standalone, dual-auth (session for managers, token for external) */}
          <Route path="/players/:id" element={<PlayerDetailPage />} />
          {/* Manager shell — has AppNav, requires auth */}
          <Route element={<ProtectedRoute><ManagerLayout /></ProtectedRoute>}>
            <Route path="/" element={<Navigate to="/roster" replace />} />
            <Route path="/roster" element={<RosterPage />} />
            <Route path="/tournaments" element={<TournamentPage />} />
            <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/matches/:id" element={<MatchDetailPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/cards" element={<CardsPage />} />
            <Route path="/import" element={<ImportPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
