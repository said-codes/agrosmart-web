import type { AuthUser, RolUsuario } from '../types/api';

export type GrupoMenu = 'PANEL' | 'CONTENIDO' | 'DATOS' | 'ADMINISTRACIÓN';

export type AppPath =
  | '/login'
  | '/tablero'
  | '/mapa'
  | '/clima'
  | '/reportes'
  | '/dosis'
  | '/enfermedades'
  | '/veredas'
  | '/dataset'
  | '/usuarios'
  | '/umbrales';

export interface RouteMeta {
  path: AppPath;
  label: string;
  titulo: string;
  subtitulo: string;
  grupo?: GrupoMenu;
  rolesPermitidos: RolUsuario[];
  requiereAuth: boolean;
}

export const APP_ROUTES: RouteMeta[] = [
  {
    path: '/login',
    label: 'Acceso',
    titulo: 'Iniciar sesión',
    subtitulo: 'Panel Técnico y Administrativo',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: false,
  },
  {
    path: '/tablero',
    label: 'Tablero',
    titulo: 'Tablero de vigilancia',
    subtitulo: 'Resumen fitosanitario semanal de Curumaní',
    grupo: 'PANEL',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/mapa',
    label: 'Mapa de casos',
    titulo: 'Mapa veredal de casos',
    subtitulo: 'Distribución por vereda sin datos personales',
    grupo: 'PANEL',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/clima',
    label: 'Clima y riesgo',
    titulo: 'Clima y riesgo fitosanitario',
    subtitulo: 'Monitoreo agroclimático por vereda',
    grupo: 'PANEL',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/reportes',
    label: 'Reportes de casos',
    titulo: 'Revisión de reportes',
    subtitulo: 'Validación técnica de diagnósticos enviados por la app',
    grupo: 'CONTENIDO',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/dosis',
    label: 'Dosis vigentes',
    titulo: 'Catálogo de dosis',
    subtitulo: 'Fuente única oficial para cálculos de la app móvil',
    grupo: 'CONTENIDO',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/enfermedades',
    label: 'Enfermedades',
    titulo: 'Enfermedades y recomendaciones',
    subtitulo: 'Guías técnicas versionadas para cacao y plátano',
    grupo: 'CONTENIDO',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/veredas',
    label: 'Veredas y contactos',
    titulo: 'Veredas y contactos técnicos',
    subtitulo: 'Directorio territorial sincronizado con la app móvil',
    grupo: 'CONTENIDO',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/dataset',
    label: 'Dataset',
    titulo: 'Dataset de entrenamiento',
    subtitulo: 'Etiquetado experto de imágenes autorizadas',
    grupo: 'DATOS',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/usuarios',
    label: 'Usuarios',
    titulo: 'Gestión de usuarios',
    subtitulo: 'Productores y personal técnico autorizado',
    grupo: 'ADMINISTRACIÓN',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
  {
    path: '/umbrales',
    label: 'Umbrales clima',
    titulo: 'Umbrales climáticos de riesgo',
    subtitulo: 'Parámetros que activan alertas tempranas en el backend',
    grupo: 'ADMINISTRACIÓN',
    rolesPermitidos: ['tecnico', 'admin'],
    requiereAuth: true,
  },
];

/**
 * El rol administrador hereda todos los permisos del técnico.
 */
export function hasEffectiveRole(
  userRole: RolUsuario | undefined,
  requiredRole: RolUsuario,
): boolean {
  if (!userRole) return false;
  if (userRole === 'admin') return true;
  return userRole === requiredRole;
}

export function canAccessRoute(
  path: string,
  user: AuthUser | null,
): { allowed: boolean; redirectTo?: AppPath } {
  const route = APP_ROUTES.find((r) => r.path === path);
  if (!route) {
    return user
      ? { allowed: false, redirectTo: '/tablero' }
      : { allowed: false, redirectTo: '/login' };
  }

  if (!route.requiereAuth) {
    if (user && path === '/login') {
      return { allowed: false, redirectTo: '/tablero' };
    }
    return { allowed: true };
  }

  if (!user || !user.activo) {
    return { allowed: false, redirectTo: '/login' };
  }

  const ok = route.rolesPermitidos.some((role) =>
    hasEffectiveRole(user.rol, role),
  );
  if (!ok) {
    return { allowed: false, redirectTo: '/tablero' };
  }

  return { allowed: true };
}
