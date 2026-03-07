import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppNav } from './components/layout/AppNav';
import { RosterPage } from './features/roster/RosterPage';
import { TournamentPage } from './features/tournament/TournamentPage';
import { TournamentDetailPage } from './features/tournament/TournamentDetailPage';
import { MatchesPage } from './features/match/MatchesPage';
import { MatchDetailPage } from './features/match/MatchDetailPage';
import { StatsPage } from './features/stats/StatsPage';
import { ImportPage } from './features/import/ImportPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        <AppNav />
        <Routes>
          <Route path="/" element={<Navigate to="/roster" replace />} />
          <Route path="/roster" element={<RosterPage />} />
          <Route path="/tournaments" element={<TournamentPage />} />
          <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/matches/:id" element={<MatchDetailPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/import" element={<ImportPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
