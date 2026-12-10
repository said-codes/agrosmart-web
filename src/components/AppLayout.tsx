import {
  BookOpen,
  CloudSun,
  Database,
  FileCheck2,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  MapPin,
  Menu,
  SlidersHorizontal,
  Sprout,
  Users,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  APP_ROUTES,
  type AppPath,
  type GrupoMenu,
  type RouteMeta,
} from '../router/routes';
import { useAuth } from '../stores/AuthContext';

interface AppLayoutProps {
  currentPath: AppPath;
  onNavigate: (path: AppPath) => void;
  children: ReactNode;
}

const ICONS: Record<AppPath, ReactNode> = {
  '/login': null,
  '/tablero': <LayoutDashboard className="h-4 w-4" />,
  '/mapa': <MapIcon className="h-4 w-4" />,
  '/clima': <CloudSun className="h-4 w-4" />,
  '/reportes': <FileCheck2 className="h-4 w-4" />,
  '/dosis': <FlaskConical className="h-4 w-4" />,
  '/enfermedades': <BookOpen className="h-4 w-4" />,
  '/veredas': <MapPin className="h-4 w-4" />,
  '/dataset': <Database className="h-4 w-4" />,
  '/usuarios': <Users className="h-4 w-4" />,
  '/umbrales': <SlidersHorizontal className="h-4 w-4" />,
};

const GRUPOS: GrupoMenu[] = [
  'PANEL',
  'CONTENIDO',
  'DATOS',
  'ADMINISTRACIÓN',
];

function getInitials(nombre: string): string {
  const parts = nombre
    .replace(/^(Ing\.|Téc\.)\s*/i, '')
    .trim()
    .split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function AppLayout({
  currentPath,
  onNavigate,
  children,
}: AppLayoutProps) {
  const { user, logout, hasRole } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeRoute: RouteMeta =
    APP_ROUTES.find((r) => r.path === currentPath) || APP_ROUTES[1];

  const handleSelect = (path: AppPath) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[var(--sidebar-bg)] text-white">
      <div className="flex h-[72px] items-center gap-3 border-b border-white/10 px-5 shrink-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white shrink-0">
          <Sprout className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold tracking-tight text-white truncate">
            AgroSmart
          </p>
          <p className="text-xs text-[#A8C4B0] truncate">
            Curumaní · Cesar
          </p>
        </div>
      </div>

      <nav
        aria-label="Navegación principal"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {GRUPOS.map((grupo) => {
          const items = APP_ROUTES.filter(
            (r) =>
              r.grupo === grupo &&
              r.rolesPermitidos.some((rol) => hasRole(rol)),
          );
          if (items.length === 0) return null;

          return (
            <div key={grupo}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold tracking-[0.5px] text-[#82A38C] uppercase">
                {grupo}
              </p>
              <ul className="space-y-1">
                {items.map((item) => {
                  const isActive = item.path === currentPath;
                  return (
                    <li key={item.path}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.path)}
                        className={`flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          isActive
                            ? 'bg-[var(--primary)] text-white font-semibold'
                            : 'text-[#D6E4DA] hover:bg-[var(--color-sidebar-hover)] hover:text-white'
                        }`}
                      >
                        <span className="shrink-0">{ICONS[item.path]}</span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-4 py-3 text-[11px] text-[#92B09B]">
        <p className="font-medium text-[#D6E4DA]">
          Datos demo [EJEMPLO – por validar]
        </p>
        <p className="mt-0.5 text-[10px] opacity-80">
          Privacidad activa: sin datos personales de fincas
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg)]">
      {/* Barra lateral escritorio 240px */}
      <aside className="hidden lg:block w-[240px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Drawer móvil */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[240px] h-full">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-5 rounded-lg p-1.5 text-white/80 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Columna principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior 72px */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-[var(--line)] bg-[var(--surface)] px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="rounded-lg border border-[var(--line)] p-2 text-[var(--ink)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight text-[var(--ink)] truncate">
                {activeRoute.titulo}
              </h1>
              <p className="text-[14px] text-[var(--muted)] truncate">
                {activeRoute.subtitulo}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {user && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary-soft)] text-xs font-bold text-[var(--primary-dark)] shrink-0"
                  >
                    {getInitials(user.nombre)}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-semibold text-[var(--ink)] whitespace-nowrap leading-tight">
                      {user.nombre}
                    </p>
                    <p className="text-xs text-[var(--muted)] whitespace-nowrap">
                      {user.rol === 'admin'
                        ? 'Administrador'
                        : 'Técnico de campo'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    onNavigate('/login');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[14px] border border-[var(--line)] bg-transparent px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg)] whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span>Salir</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <div className="mx-auto max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
