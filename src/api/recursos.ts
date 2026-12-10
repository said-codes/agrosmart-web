import { apiClient } from './client';
import type {
  AuthUser,
  ClimaResponse,
  DatasetResponse,
  DosisItem,
  EnfermedadCatalogo,
  EstadoReporte,
  EtiquetaDataset,
  LoginResponse,
  MapaCasosResponse,
  ReporteCaso,
  ReportesListResponse,
  RolUsuario,
  TableroResponse,
  UmbralEnfermedad,
  UmbralesResponse,
  UsuarioGestion,
  VeredaContacto,
} from '../types/api';

export const authApi = {
  login: async (correo: string, password: string) => {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', {
      correo,
      password,
    });
    return data;
  },
  logout: async (refresh_token: string) => {
    await apiClient.post('/auth/logout', { refresh_token });
  },
  me: async () => {
    const { data } = await apiClient.get<{ usuario: AuthUser }>('/auth/me');
    return data.usuario;
  },
};

export const tableroApi = {
  obtener: async () => {
    const { data } = await apiClient.get<TableroResponse>('/tablero');
    return data;
  },
};

export const mapaApi = {
  obtenerCasos: async (params: {
    enfermedad: string;
    cultivo: string;
    dias: number;
  }) => {
    const { data } = await apiClient.get<MapaCasosResponse>('/mapa/casos', {
      params,
    });
    return data;
  },
};

export const climaApi = {
  obtener: async (vereda_id: string, rango: '24h' | '7d' | '30d') => {
    const { data } = await apiClient.get<ClimaResponse>('/clima', {
      params: { vereda_id, rango },
    });
    return data;
  },
};

export const reportesApi = {
  listar: async (params: {
    estado?: string;
    q?: string;
    cursor?: string | null;
    limit?: number;
  }) => {
    const { data } = await apiClient.get<ReportesListResponse>('/reportes', {
      params,
    });
    return data;
  },
  decidir: async (
    id: string,
    payload: { estado: Extract<EstadoReporte, 'confirmado' | 'descartado'>; comentario: string },
  ) => {
    const { data } = await apiClient.patch<ReporteCaso>(
      `/reportes/${id}/decision`,
      payload,
    );
    return data;
  },
};

export const dosisApi = {
  listar: async (params: { cultivo?: string; q?: string }) => {
    const { data } = await apiClient.get<{ items: DosisItem[]; total: number }>(
      '/dosis',
      { params },
    );
    return data;
  },
  crear: async (payload: Omit<DosisItem, 'id' | 'vigente' | 'es_ejemplo'>) => {
    const { data } = await apiClient.post<DosisItem>('/dosis', payload);
    return data;
  },
  actualizar: async (
    id: string,
    payload: Omit<DosisItem, 'id' | 'vigente' | 'es_ejemplo'>,
  ) => {
    const { data } = await apiClient.put<DosisItem>(`/dosis/${id}`, payload);
    return data;
  },
};

export const enfermedadesApi = {
  listar: async () => {
    const { data } = await apiClient.get<{ items: EnfermedadCatalogo[] }>(
      '/enfermedades',
    );
    return data.items;
  },
  guardarBorrador: async (
    id: string,
    payload: {
      nombre_cientifico: string;
      sintomas: string;
      recomendaciones_borrador: string[];
    },
  ) => {
    const { data } = await apiClient.put<EnfermedadCatalogo>(
      `/enfermedades/${id}`,
      payload,
    );
    return data;
  },
  publicarVersion: async (
    id: string,
    payload: {
      nombre_cientifico: string;
      sintomas: string;
      recomendaciones_borrador: string[];
    },
  ) => {
    const { data } = await apiClient.post<EnfermedadCatalogo>(
      `/enfermedades/${id}/publicar`,
      payload,
    );
    return data;
  },
};

export const veredasApi = {
  listar: async () => {
    const { data } = await apiClient.get<{ items: VeredaContacto[] }>(
      '/veredas',
    );
    return data.items;
  },
  crear: async (payload: {
    nombre: string;
    ubicacion_aprox: string;
    productores_activos: number;
    contacto_tecnico: string;
    whatsapp_tecnico: string;
    horario_atencion: string;
  }) => {
    const { data } = await apiClient.post<VeredaContacto>('/veredas', payload);
    return data;
  },
  actualizar: async (
    id: string,
    payload: {
      ubicacion_aprox: string;
      contacto_tecnico: string;
      whatsapp_tecnico: string;
      horario_atencion: string;
    },
  ) => {
    const { data } = await apiClient.put<VeredaContacto>(
      `/veredas/${id}`,
      payload,
    );
    return data;
  },
};

export const datasetApi = {
  listar: async (params: {
    estado: 'pendiente' | 'etiquetada' | 'todas';
    cursor?: string | null;
    limit?: number;
  }) => {
    const { data } = await apiClient.get<DatasetResponse>('/dataset', {
      params,
    });
    return data;
  },
  etiquetar: async (id: string, etiqueta_real: EtiquetaDataset) => {
    const { data } = await apiClient.patch(`/dataset/${id}/etiqueta`, {
      etiqueta_real,
    });
    return data;
  },
  exportar: async () => {
    const { data } = await apiClient.get('/dataset/export');
    return data;
  },
};

export const usuariosApi = {
  listar: async (params: { tipo: 'productor' | 'personal'; q?: string }) => {
    const { data } = await apiClient.get<{
      items: UsuarioGestion[];
      total: number;
    }>('/usuarios', { params });
    return data;
  },
  crearPersonal: async (payload: {
    nombre: string;
    correo: string;
    password: string;
    rol: RolUsuario;
    vereda_asignada: string;
  }) => {
    const { data } = await apiClient.post<AuthUser>('/usuarios', payload);
    return data;
  },
  cambiarEstado: async (id: string, activo: boolean) => {
    const { data } = await apiClient.patch<{ id: string; activo: boolean }>(
      `/usuarios/${id}/estado`,
      { activo },
    );
    return data;
  },
};

export const umbralesApi = {
  obtener: async () => {
    const { data } = await apiClient.get<UmbralesResponse>('/umbrales');
    return data;
  },
  guardar: async (umbrales: UmbralEnfermedad[]) => {
    const { data } = await apiClient.put<UmbralesResponse>('/umbrales', {
      umbrales,
    });
    return data;
  },
  restablecer: async () => {
    const { data } = await apiClient.post<UmbralesResponse>(
      '/umbrales/restablecer',
    );
    return data;
  },
};
