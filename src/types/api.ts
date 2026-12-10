export interface ApiError {
  codigo: string;
  mensaje: string;
  detalle?: string;
}

export type RolUsuario = 'tecnico' | 'admin';
export type Cultivo = 'Cacao' | 'Plátano';
export type EnfermedadNombre = 'Moniliasis' | 'Sigatoka negra';
export type NivelRiesgo = 'bajo' | 'medio' | 'alto';
export type EstadoReporte = 'pendiente' | 'confirmado' | 'descartado';
export type EtiquetaDataset = 'Sana' | 'Moniliasis' | 'Sigatoka negra';

export interface AuthUser {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
  vereda_asignada?: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  usuario: AuthUser;
}

export interface CursorPage<T> {
  items: T[];
  next_cursor: string | null;
  total: number;
}

export interface ReporteResumen {
  id: string;
  fecha: string;
  vereda_nombre: string;
  cultivo: Cultivo;
  enfermedad_modelo: EnfermedadNombre | 'Sana';
  estado: EstadoReporte;
}

export interface TableroResponse {
  kpis: {
    diagnosticos_7d: number;
    variacion_7d_pct: number;
    casos_confirmados: number;
    casos_pendientes: number;
    veredas_riesgo_alto: number;
    total_veredas: number;
    usuarios_activos: number;
  };
  diagnosticos_por_semana: Array<{
    semana: string;
    total: number;
    confirmados: number;
  }>;
  casos_por_vereda_30d: Array<{
    vereda: string;
    confirmados: number;
    reportados: number;
  }>;
  riesgo_veredas: Array<{
    vereda_id: string;
    vereda: string;
    nivel: NivelRiesgo;
    humedad_actual: number;
    temp_actual: number;
    lluvia_48h: number;
  }>;
  ultimos_reportes: ReporteResumen[];
  nota_demo: string;
}

export interface VeredaMapa {
  id: string;
  nombre: string;
  lat: number;
  lng: number;
  poligono: Array<[number, number]>;
  riesgo: NivelRiesgo;
  confirmados: number;
  pendientes: number;
  reportados: number;
  cultivos: Cultivo[];
  humedad_actual: number;
  lluvia_48h: number;
}

export interface MapaCasosResponse {
  veredas: VeredaMapa[];
  periodo_dias: number;
  nota_privacidad: string;
  nota_demo: string;
}

export interface ClimaLectura {
  id: string;
  fecha: string;
  temperatura_c: number;
  humedad_pct: number;
  lluvia_mm: number;
  fuente: 'Open-Meteo' | 'IDEAM';
  riesgo: NivelRiesgo;
}

export interface ClimaResponse {
  vereda_id: string;
  vereda_nombre: string;
  rango: '24h' | '7d' | '30d';
  riesgo_hoy: {
    nivel: NivelRiesgo;
    puntaje: number;
    enfermedad_critica: EnfermedadNombre;
    regla_aplicada: string;
    temperatura_c: number;
    humedad_pct: number;
    lluvia_48h_mm: number;
  };
  serie: ClimaLectura[];
  ultimas_lecturas: ClimaLectura[];
  nota_demo: string;
}

export interface ReporteCaso {
  id: string;
  fecha: string;
  vereda_id: string;
  vereda_nombre: string;
  cultivo: Cultivo;
  enfermedad_modelo: EnfermedadNombre | 'Sana';
  confianza: number;
  estado: EstadoReporte;
  autorizo_foto: boolean;
  foto_url: string | null;
  comentario_tecnico: string;
  revisado_por: string | null;
  revisado_en: string | null;
}

export interface ReportesListResponse extends CursorPage<ReporteCaso> {
  conteos: {
    todos: number;
    pendiente: number;
    confirmado: number;
    descartado: number;
  };
}

export interface DosisItem {
  id: string;
  producto: string;
  ingrediente_activo: string;
  cultivo: Cultivo;
  enfermedad: EnfermedadNombre;
  dosis: string;
  unidad: string;
  fuente: string;
  vigencia_desde: string;
  vigencia_hasta: string;
  vigente: boolean;
  notas?: string;
  es_ejemplo: boolean;
}

export interface RecomendacionVersion {
  version: number;
  publicada_en: string;
  publicada_por: string;
  nombre_cientifico: string;
  sintomas: string;
  pasos: string[];
}

export interface EnfermedadCatalogo {
  id: string;
  nombre: EnfermedadNombre;
  cultivo: Cultivo;
  nombre_cientifico: string;
  sintomas: string;
  recomendaciones_borrador: string[];
  version_publicada: number;
  versiones: RecomendacionVersion[];
  es_ejemplo: boolean;
}

export interface VeredaContacto {
  id: string;
  nombre: string;
  productores_activos: number;
  ubicacion_aprox: string;
  casos_30d: number;
  contacto_tecnico: string | null;
  whatsapp_tecnico: string | null;
  horario_atencion: string | null;
  riesgo_actual: NivelRiesgo;
  es_ejemplo: boolean;
}

export interface DatasetItem {
  id: string;
  fecha_captura: string;
  vereda_nombre: string;
  cultivo: Cultivo;
  foto_url: string;
  autorizo_uso_datos: boolean;
  resultado_modelo: EtiquetaDataset;
  confianza: number;
  etiqueta_real: EtiquetaDataset | null;
  etiquetado_por: string | null;
  etiquetado_en: string | null;
}

export interface DatasetResponse extends CursorPage<DatasetItem> {
  kpis: {
    recibidas: number;
    etiquetadas: number;
    pendientes: number;
    autorizadas: number;
  };
}

export interface UsuarioGestion {
  id: string;
  nombre: string;
  correo?: string;
  tipo: 'productor' | 'personal';
  rol?: RolUsuario;
  vereda_nombre: string;
  cultivos: Cultivo[];
  fecha_registro: string;
  ultimo_uso: string;
  total_diagnosticos: number;
  activo: boolean;
}

export interface UmbralEnfermedad {
  id: string;
  enfermedad: EnfermedadNombre;
  cultivo: Cultivo;
  humedad_min_pct: number;
  lluvia_48h_mm: number;
  temp_min_c: number;
  temp_max_c: number;
  actualizado_en: string;
  actualizado_por: string;
}

export interface UmbralesResponse {
  umbrales: UmbralEnfermedad[];
  conteo_riesgo_30d: {
    medio: number;
    alto: number;
  };
  aviso: string;
}
