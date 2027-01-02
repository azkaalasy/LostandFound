import { NotificationsPage } from './pages/NotificationsPage';
import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { ProfilePage } from './pages/ProfilePage';
import { AuthPages } from './pages/AuthPages';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { ReportPage } from './pages/ReportPage';
import { ReportSuccessPage } from './pages/ReportSuccessPage';
import { ClaimPage } from './pages/ClaimPage';
import { ClaimSuccessPage } from './pages/ClaimSuccessPage';
import { VerificationPage } from './pages/VerificationPage';
import { HandoverPage } from './pages/HandoverPage';

function AppRouter({ onLogout }: { onLogout: () => void }) {
  const { route } = useApp();

  const hideBottomNav =
    route.name === 'notifications' ||
    route.name === 'report' ||
    route.name === 'detail' ||
    route.name === 'claim' ||
    route.name === 'claim-success' ||
    route.name === 'report-success' ||
    route.name === 'handover';

  const renderScreen = () => {
    switch (route.name) {
      case 'notifications':
        return <NotificationsPage />;
      case 'profile':
        return <ProfilePage onLogout={onLogout} />;
      case 'home':
        return <HomePage />;
      case 'search':
        return <SearchPage initialCategory={route.initialCategory} />;
      case 'detail':
        return <ItemDetailPage itemId={route.itemId} />;
      case 'report':
        return <ReportPage initialType={route.initialType} />;
      case 'report-success':
        return <ReportSuccessPage itemId={route.itemId} />;
      case 'claim':
        return <ClaimPage itemId={route.itemId} />;
      case 'claim-success':
        return <ClaimSuccessPage claimId={route.claimId} />;
      case 'verification':
        return <VerificationPage initialVerifSubTab={route.verifSubTab} />;
      case 'handover':
        return <HandoverPage claimId={route.claimId} />;
    }
  };

  return <AppShell showBottomNav={!hideBottomNav}>{renderScreen()}</AppShell>;
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  if (!loggedIn) return <AuthPages onEnter={() => setLoggedIn(true)} />;

  return (
    <AppProvider>
      <AppRouter onLogout={() => setLoggedIn(false)} />
    </AppProvider>
  );
}