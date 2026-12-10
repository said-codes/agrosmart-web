import { useCallback, useEffect, useState } from 'react';
import { AppLayout } from './components/AppLayout';
import { ToastContainer } from './components/ToastContainer';
import { canAccessRoute, type AppPath } from './router/routes';
import { AuthProvider, useAuth } from './stores/AuthContext';
import { ToastProvider } from './stores/ToastContext';
import { ClimaView } from './views/ClimaView';
import { DatasetView } from './views/DatasetView';
import { DosisView } from './views/DosisView';
import { EnfermedadesView } from './views/EnfermedadesView';
import { LoginView } from './views/LoginView';
import { MapaView } from './views/MapaView';
import { ReportesView } from './views/ReportesView';
import { TableroView } from './views/TableroView';
import { UmbralesView } from './views/UmbralesView';
import { UsuariosView } from './views/UsuariosView';
import { VeredasView } from './views/VeredasView';

function resolvePath(raw: string): AppPath {
  if (raw === '/' || raw === '') return '/tablero';
  const valid: AppPath[] = [
    '/login',
    '/tablero',
    '/mapa',
    '/clima',
    '/reportes',
    '/dosis',
    '/enfermedades',
    '/veredas',
    '/dataset',
    '/usuarios',
    '/umbrales',
  ];
  return valid.includes(raw as AppPath) ? (raw as AppPath) : '/tablero';
}

function RouterShell() {
  const { user, loading } = useAuth();
  const [path, setPath] = useState<AppPath>(() =>
    resolvePath(window.location.pathname),
  );

  const navigate = useCallback((next: AppPath) => {
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setPath(next);
  }, []);

  useEffect(() => {
    const onPop = () => setPath(resolvePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (loading) return;
    const guard = canAccessRoute(path, user);
    if (!guard.allowed && guard.redirectTo && guard.redirectTo !== path) {
      navigate(guard.redirectTo);
    }
  }, [path, user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)]">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 rounded-full border-2 border-[var(--color-primary)] border-t-transparent animate-spin" />
          <p className="mt-3 text-xs font-medium text-[var(--color-muted)]">
            Cargando AgroSmart Curumaní...
          </p>
        </div>
      </div>
    );
  }

  if (!user || path === '/login') {
    return <LoginView onSuccess={() => navigate('/tablero')} />;
  }

  const renderView = () => {
    switch (path) {
      case '/tablero':
        return <TableroView onNavigate={navigate} />;
      case '/mapa':
        return <MapaView />;
      case '/clima':
        return <ClimaView />;
      case '/reportes':
        return <ReportesView />;
      case '/dosis':
        return <DosisView />;
      case '/enfermedades':
        return <EnfermedadesView />;
      case '/veredas':
        return <VeredasView />;
      case '/dataset':
        return <DatasetView />;
      case '/usuarios':
        return <UsuariosView />;
      case '/umbrales':
        return <UmbralesView />;
      default:
        return <TableroView onNavigate={navigate} />;
    }
  };

  return (
    <AppLayout currentPath={path} onNavigate={navigate}>
      {renderView()}
    </AppLayout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider
        onSessionExpired={() => {
          if (window.location.pathname !== '/login') {
            window.history.pushState({}, '', '/login');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
        }}
      >
        <RouterShell />
        <ToastContainer />
      </AuthProvider>
    </ToastProvider>
  );
}
