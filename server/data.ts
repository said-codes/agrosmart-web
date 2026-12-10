import crypto from 'crypto';
import type {
  AuthUser,
  ClimaLectura,
  DatasetItem,
  DosisItem,
  EnfermedadCatalogo,
  EnfermedadNombre,
  NivelRiesgo,
  ReporteCaso,
  UmbralEnfermedad,
  UsuarioGestion,
  VeredaContacto,
} from '../src/types/api';

export interface StaffAccount extends AuthUser {
  passwordHash: string;
}

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export const INITIAL_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: 'usr-adm-01',
    nombre: 'Ing. Carolina Mendoza',
    correo: 'admin@agrosmart.co',
    rol: 'admin',
    activo: true,
    vereda_asignada: 'Cabecera Municipal — Curumaní',
    passwordHash: hashPassword('AdminCurumani2026!'),
  },
  {
    id: 'usr-tec-01',
    nombre: 'Téc. Mateo Villalobos',
    correo: 'tecnico@agrosmart.co',
    rol: 'tecnico',
    activo: true,
    vereda_asignada: 'San Sebastián y Champán',
    passwordHash: hashPassword('Curumani2026!'),
  },
];

export interface VeredaSeed extends VeredaContacto {
  lat: number;
  lng: number;
  poligono: Array<[number, number]>;
  cultivos: Array<'Cacao' | 'Plátano'>;
  humedad_base: number;
  temp_base: number;
  lluvia_48h_base: number;
}

export const INITIAL_VEREDAS: VeredaSeed[] = [
  {
    id: 'ver-san-sebastian',
    nombre: 'San Sebastián',
    productores_activos: 42,
    ubicacion_aprox: 'Zona nororiental · Piedemonte Perijá',
    casos_30d: 8,
    contacto_tecnico: 'Téc. Mateo Villalobos',
    whatsapp_tecnico: '+57 315 000 1024',
    horario_atencion: 'Lun–Vie 07:00–16:00',
    riesgo_actual: 'alto',
    es_ejemplo: true,
    lat: 9.242,
    lng: -73.492,
    poligono: [
      [9.259, -73.512],
      [9.261, -73.474],
      [9.231, -73.469],
      [9.224, -73.504],
    ],
    cultivos: ['Cacao', 'Plátano'],
    humedad_base: 89,
    temp_base: 26.8,
    lluvia_48h_base: 42.5,
  },
  {
    id: 'ver-champan',
    nombre: 'Champán',
    productores_activos: 31,
    ubicacion_aprox: 'Corredor oriental · Cuenca Quebrada Anime',
    casos_30d: 6,
    contacto_tecnico: 'Téc. Mateo Villalobos',
    whatsapp_tecnico: '+57 315 000 1024',
    horario_atencion: 'Mar y Jue 08:00–15:00',
    riesgo_actual: 'alto',
    es_ejemplo: true,
    lat: 9.214,
    lng: -73.471,
    poligono: [
      [9.228, -73.492],
      [9.230, -73.452],
      [9.198, -73.450],
      [9.196, -73.488],
    ],
    cultivos: ['Cacao'],
    humedad_base: 86,
    temp_base: 27.4,
    lluvia_48h_base: 36.2,
  },
  {
    id: 'ver-santa-isabel',
    nombre: 'Santa Isabel',
    productores_activos: 28,
    ubicacion_aprox: 'Sector suroriental · Vía Chiriguaná',
    casos_30d: 5,
    contacto_tecnico: 'Ing. Laura Quintero',
    whatsapp_tecnico: '+57 312 000 4418',
    horario_atencion: 'Lun–Mié 07:30–16:30',
    riesgo_actual: 'medio',
    es_ejemplo: true,
    lat: 9.168,
    lng: -73.498,
    poligono: [
      [9.188, -73.520],
      [9.189, -73.478],
      [9.152, -73.476],
      [9.150, -73.516],
    ],
    cultivos: ['Plátano', 'Cacao'],
    humedad_base: 81,
    temp_base: 28.6,
    lluvia_48h_base: 21.0,
  },
  {
    id: 'ver-sabanagrande',
    nombre: 'Sabanagrande',
    productores_activos: 35,
    ubicacion_aprox: 'Zona centro-occidental · Valle del Cesar',
    casos_30d: 4,
    contacto_tecnico: null,
    whatsapp_tecnico: null,
    horario_atencion: null,
    riesgo_actual: 'medio',
    es_ejemplo: true,
    lat: 9.192,
    lng: -73.575,
    poligono: [
      [9.210, -73.598],
      [9.212, -73.554],
      [9.174, -73.552],
      [9.172, -73.594],
    ],
    cultivos: ['Plátano'],
    humedad_base: 79,
    temp_base: 29.4,
    lluvia_48h_base: 18.4,
  },
  {
    id: 'ver-guaimaral',
    nombre: 'Guaimaral',
    productores_activos: 22,
    ubicacion_aprox: 'Sector norte · Troncal del Caribe',
    casos_30d: 2,
    contacto_tecnico: 'Ing. Laura Quintero',
    whatsapp_tecnico: '+57 312 000 4418',
    horario_atencion: 'Jue–Vie 08:00–16:00',
    riesgo_actual: 'bajo',
    es_ejemplo: true,
    lat: 9.254,
    lng: -73.556,
    poligono: [
      [9.272, -73.578],
      [9.274, -73.536],
      [9.236, -73.534],
      [9.234, -73.574],
    ],
    cultivos: ['Cacao', 'Plátano'],
    humedad_base: 72,
    temp_base: 31.2,
    lluvia_48h_base: 7.5,
  },
  {
    id: 'ver-el-carmen',
    nombre: 'El Carmen',
    productores_activos: 19,
    ubicacion_aprox: 'Corredor sur · Microcuenca San Pedro',
    casos_30d: 1,
    contacto_tecnico: null,
    whatsapp_tecnico: null,
    horario_atencion: null,
    riesgo_actual: 'bajo',
    es_ejemplo: true,
    lat: 9.148,
    lng: -73.552,
    poligono: [
      [9.164, -73.572],
      [9.166, -73.532],
      [9.132, -73.530],
      [9.130, -73.568],
    ],
    cultivos: ['Cacao'],
    humedad_base: 70,
    temp_base: 31.8,
    lluvia_48h_base: 5.2,
  },
];

export const DEFAULT_UMBRALES: UmbralEnfermedad[] = [
  {
    id: 'umb-moniliasis',
    enfermedad: 'Moniliasis',
    cultivo: 'Cacao',
    humedad_min_pct: 84,
    lluvia_48h_mm: 28,
    temp_min_c: 22,
    temp_max_c: 30,
    actualizado_en: '2026-12-01T09:15:00-05:00',
    actualizado_por: 'Ing. Carolina Mendoza',
  },
  {
    id: 'umb-sigatoka',
    enfermedad: 'Sigatoka negra',
    cultivo: 'Plátano',
    humedad_min_pct: 82,
    lluvia_48h_mm: 24,
    temp_min_c: 23,
    temp_max_c: 31,
    actualizado_en: '2026-12-01T09:15:00-05:00',
    actualizado_por: 'Ing. Carolina Mendoza',
  },
];

export function evaluarRiesgoClimatico(
  humedad: number,
  lluvia48h: number,
  temp: number,
  umbrales: UmbralEnfermedad[],
  cultivos: Array<'Cacao' | 'Plátano'> = ['Cacao', 'Plátano'],
): {
  nivel: NivelRiesgo;
  puntaje: number;
  enfermedad_critica: EnfermedadNombre;
  regla_aplicada: string;
} {
  let mejorPuntaje = 0;
  let enfermedadCritica: EnfermedadNombre = 'Moniliasis';
  let regla = 'Condiciones secas por debajo de los umbrales de esporulación.';

  for (const umbral of umbrales) {
    if (cultivos.length > 0 && !cultivos.includes(umbral.cultivo)) continue;
    const humOk = humedad >= umbral.humedad_min_pct;
    const rainOk = lluvia48h >= umbral.lluvia_48h_mm;
    const tempOk = temp >= umbral.temp_min_c && temp <= umbral.temp_max_c;

    let puntaje = 0;
    if (humOk) puntaje += 40;
    else if (humedad >= umbral.humedad_min_pct - 6) puntaje += 20;

    if (rainOk) puntaje += 35;
    else if (lluvia48h >= umbral.lluvia_48h_mm * 0.6) puntaje += 15;

    if (tempOk) puntaje += 25;

    if (puntaje >= mejorPuntaje) {
      mejorPuntaje = puntaje;
      enfermedadCritica = umbral.enfermedad;
      if (humOk && rainOk && tempOk) {
        regla = `Humedad ≥ ${umbral.humedad_min_pct}%, lluvia 48h ≥ ${umbral.lluvia_48h_mm} mm y temp ${umbral.temp_min_c}–${umbral.temp_max_c} °C para ${umbral.enfermedad}.`;
      } else if (humOk || rainOk) {
        regla = `Alerta moderada: ${humOk ? `humedad ≥ ${umbral.humedad_min_pct}%` : `lluvia cercana a ${umbral.lluvia_48h_mm} mm`} favorable para ${umbral.enfermedad}.`;
      } else {
        regla = `Riesgo bajo: humedad (${humedad}%) y lluvia 48h (${lluvia48h.toFixed(1)} mm) bajo umbral de ${umbral.enfermedad}.`;
      }
    }
  }

  const nivel: NivelRiesgo =
    mejorPuntaje >= 75 ? 'alto' : mejorPuntaje >= 40 ? 'medio' : 'bajo';

  return {
    nivel,
    puntaje: mejorPuntaje,
    enfermedad_critica: enfermedadCritica,
    regla_aplicada: regla,
  };
}

export const INITIAL_REPORTES: ReporteCaso[] = [
  {
    id: 'REP-2026-0148',
    fecha: '2026-12-10T09:42:00-05:00',
    vereda_id: 'ver-san-sebastian',
    vereda_nombre: 'San Sebastián',
    cultivo: 'Cacao',
    enfermedad_modelo: 'Moniliasis',
    confianza: 0.94,
    estado: 'pendiente',
    autorizo_foto: true,
    foto_url: '/src/assets/images/cacao_moniliasis_pod_1796941590779.jpg',
    comentario_tecnico: '',
    revisado_por: null,
    revisado_en: null,
  },
  {
    id: 'REP-2026-0147',
    fecha: '2026-12-10T08:15:00-05:00',
    vereda_id: 'ver-santa-isabel',
    vereda_nombre: 'Santa Isabel',
    cultivo: 'Plátano',
    enfermedad_modelo: 'Sigatoka negra',
    confianza: 0.91,
    estado: 'pendiente',
    autorizo_foto: true,
    foto_url: '/src/assets/images/platano_sigatoka_leaf_1796941592214.jpg',
    comentario_tecnico: '',
    revisado_por: null,
    revisado_en: null,
  },
  {
    id: 'REP-2026-0146',
    fecha: '2026-12-09T17:30:00-05:00',
    vereda_id: 'ver-champan',
    vereda_nombre: 'Champán',
    cultivo: 'Cacao',
    enfermedad_modelo: 'Moniliasis',
    confianza: 0.87,
    estado: 'pendiente',
    autorizo_foto: false,
    foto_url: null,
    comentario_tecnico: '',
    revisado_por: null,
    revisado_en: null,
  },
  {
    id: 'REP-2026-0145',
    fecha: '2026-12-09T14:10:00-05:00',
    vereda_id: 'ver-san-sebastian',
    vereda_nombre: 'San Sebastián',
    cultivo: 'Cacao',
    enfermedad_modelo: 'Moniliasis',
    confianza: 0.96,
    estado: 'confirmado',
    autorizo_foto: true,
    foto_url: '/src/assets/images/cacao_moniliasis_pod_1796941590779.jpg',
    comentario_tecnico: 'Confirmado en visita de campo. Esporulación blanca activa en frutos > 2 meses.',
    revisado_por: 'Téc. Mateo Villalobos',
    revisado_en: '2026-12-09T16:05:00-05:00',
  },
  {
    id: 'REP-2026-0144',
    fecha: '2026-12-08T11:20:00-05:00',
    vereda_id: 'ver-sabanagrande',
    vereda_nombre: 'Sabanagrande',
    cultivo: 'Plátano',
    enfermedad_modelo: 'Sigatoka negra',
    confianza: 0.89,
    estado: 'confirmado',
    autorizo_foto: true,
    foto_url: '/src/assets/images/platano_sigatoka_leaf_1796941592214.jpg',
    comentario_tecnico: 'Se recomienda deshoje sanitario inmediato en hojas bajeras.',
    revisado_por: 'Ing. Carolina Mendoza',
    revisado_en: '2026-12-08T15:40:00-05:00',
  },
  {
    id: 'REP-2026-0143',
    fecha: '2026-12-07T16:05:00-05:00',
    vereda_id: 'ver-guaimaral',
    vereda_nombre: 'Guaimaral',
    cultivo: 'Cacao',
    enfermedad_modelo: 'Moniliasis',
    confianza: 0.68,
    estado: 'descartado',
    autorizo_foto: true,
    foto_url: '/src/assets/images/cacao_sana_pod_1796941591684.jpg',
    comentario_tecnico: 'Daño mecánico leve sin presencia de micelio ni pudrición acuosa.',
    revisado_por: 'Téc. Mateo Villalobos',
    revisado_en: '2026-12-07T18:10:00-05:00',
  },
  {
    id: 'REP-2026-0142',
    fecha: '2026-12-06T10:35:00-05:00',
    vereda_id: 'ver-champan',
    vereda_nombre: 'Champán',
    cultivo: 'Cacao',
    enfermedad_modelo: 'Moniliasis',
    confianza: 0.92,
    estado: 'confirmado',
    autorizo_foto: false,
    foto_url: null,
    comentario_tecnico: 'Productor no autorizó foto; verificado por síntomas descritos y lote vecino.',
    revisado_por: 'Téc. Mateo Villalobos',
    revisado_en: '2026-12-06T15:20:00-05:00',
  },
  {
    id: 'REP-2026-0141',
    fecha: '2026-12-05T09:12:00-05:00',
    vereda_id: 'ver-santa-isabel',
    vereda_nombre: 'Santa Isabel',
    cultivo: 'Plátano',
    enfermedad_modelo: 'Sigatoka negra',
    confianza: 0.88,
    estado: 'confirmado',
    autorizo_foto: true,
    foto_url: '/src/assets/images/platano_sigatoka_leaf_1796941592214.jpg',
    comentario_tecnico: 'Estadio 4 en hojas 5 y 6. Plan de rotación de fungicida entregado.',
    revisado_por: 'Ing. Carolina Mendoza',
    revisado_en: '2026-12-05T13:50:00-05:00',
  },
  {
    id: 'REP-2026-0140',
    fecha: '2026-12-04T15:48:00-05:00',
    vereda_id: 'ver-el-carmen',
    vereda_nombre: 'El Carmen',
    cultivo: 'Plátano',
    enfermedad_modelo: 'Sana',
    confianza: 0.95,
    estado: 'descartado',
    autorizo_foto: true,
    foto_url: '/src/assets/images/platano_sana_leaf_1796941592574.jpg',
    comentario_tecnico: 'Tejido foliar sano sin estrías necróticas.',
    revisado_por: 'Téc. Mateo Villalobos',
    revisado_en: '2026-12-04T17:00:00-05:00',
  },
  {
    id: 'REP-2026-0139',
    fecha: '2026-12-03T11:25:00-05:00',
    vereda_id: 'ver-san-sebastian',
    vereda_nombre: 'San Sebastián',
    cultivo: 'Cacao',
    enfermedad_modelo: 'Moniliasis',
    confianza: 0.93,
    estado: 'confirmado',
    autorizo_foto: true,
    foto_url: '/src/assets/images/cacao_moniliasis_pod_1796941590779.jpg',
    comentario_tecnico: 'Remoción semanal de frutos enfermos iniciada con cuadrilla veredal.',
    revisado_por: 'Téc. Mateo Villalobos',
    revisado_en: '2026-12-03T16:10:00-05:00',
  },
];

export const INITIAL_DOSIS: DosisItem[] = [
  {
    id: 'DOS-001',
    producto: 'Oxicloruro de Cobre 50% WP',
    ingrediente_activo: 'Oxicloruro de Cobre',
    cultivo: 'Cacao',
    enfermedad: 'Moniliasis',
    dosis: '3.5 - 4.0',
    unidad: 'g/L de agua',
    fuente: 'Fedecacao · Guía Técnica Manejo Moniliasis (2024) [EJEMPLO – por validar]',
    vigencia_desde: '2026-01-01',
    vigencia_hasta: '2026-12-31',
    vigente: true,
    notas: 'Aplicar dirigido a mazorcas jóvenes en rotación preventiva.',
    es_ejemplo: true,
  },
  {
    id: 'DOS-002',
    producto: 'Hidróxido de Cobre 77% WG',
    ingrediente_activo: 'Hidróxido de Cobre',
    cultivo: 'Cacao',
    enfermedad: 'Moniliasis',
    dosis: '2.5',
    unidad: 'g/L de agua',
    fuente: 'AGROSAVIA · Manual Fitosanitario Cacao Cesar [EJEMPLO – por validar]',
    vigencia_desde: '2026-02-01',
    vigencia_hasta: '2026-12-31',
    vigente: true,
    notas: 'Complementar siempre con remoción semanal de frutos enfermos.',
    es_ejemplo: true,
  },
  {
    id: 'DOS-003',
    producto: 'Mancozeb 80% WP + Aceite Agrícola',
    ingrediente_activo: 'Mancozeb',
    cultivo: 'Plátano',
    enfermedad: 'Sigatoka negra',
    dosis: '2.0',
    unidad: 'kg/ha',
    fuente: 'ICA · Resolución Fitosanitaria Musáceas [EJEMPLO – por validar]',
    vigencia_desde: '2026-01-15',
    vigencia_hasta: '2026-12-31',
    vigente: true,
    notas: 'Rotar con fungicida sistémico según nivel de severidad foliar.',
    es_ejemplo: true,
  },
  {
    id: 'DOS-004',
    producto: 'Azoxistrobina + Difenoconazol',
    ingrediente_activo: 'Azoxistrobina 20% + Difenoconazol 12.5%',
    cultivo: 'Plátano',
    enfermedad: 'Sigatoka negra',
    dosis: '400',
    unidad: 'mL/ha',
    fuente: 'Asohofrucol · Protocolo Sigatoka Negra [EJEMPLO – por validar]',
    vigencia_desde: '2025-01-01',
    vigencia_hasta: '2025-12-31',
    vigente: false,
    notas: 'Registro vencido pendiente de renovación técnica.',
    es_ejemplo: true,
  },
];

export const INITIAL_ENFERMEDADES: EnfermedadCatalogo[] = [
  {
    id: 'ENF-MONILIASIS',
    nombre: 'Moniliasis',
    cultivo: 'Cacao',
    nombre_cientifico: 'Moniliophthora roreri',
    sintomas:
      'Deformación o gibas en mazorcas jóvenes (1–3 meses), manchas achocolatadas irregulares de avance rápido y aparición de micelio blanco cremoso que produce millones de esporas dispersadas por viento y lluvia.',
    recomendaciones_borrador: [
      'Realizar ronda sanitaria semanal para cortar y retirar todas las mazorcas con gibas, manchas café o micelio blanco antes de la esporulación.',
      'Depositar los frutos enfermos en el suelo bajo hojarasca o cubrir con cal agrícola; nunca lanzarlos a quebradas ni dejarlos colgando en el árbol.',
      'Ejecutar podas de mantenimiento y regulación de sombrío para mejorar ventilación y reducir humedad relativa dentro del cacaotal.',
      'Desinfectar tijeras y podadoras entre árboles con solución desinfectante agrícola.',
    ],
    version_publicada: 2,
    es_ejemplo: true,
    versiones: [
      {
        version: 1,
        publicada_en: '2026-09-12T10:00:00-05:00',
        publicada_por: 'Ing. Carolina Mendoza',
        nombre_cientifico: 'Moniliophthora roreri',
        sintomas: 'Manchas oscuras y polvo blanco en frutos de cacao.',
        pasos: [
          'Cortar frutos enfermos semanalmente.',
          'Regular sombra en el cultivo.',
        ],
      },
      {
        version: 2,
        publicada_en: '2026-11-18T14:20:00-05:00',
        publicada_por: 'Ing. Carolina Mendoza',
        nombre_cientifico: 'Moniliophthora roreri',
        sintomas:
          'Deformación o gibas en mazorcas jóvenes (1–3 meses), manchas achocolatadas irregulares de avance rápido y aparición de micelio blanco cremoso.',
        pasos: [
          'Realizar ronda sanitaria semanal para cortar mazorcas con gibas o manchas antes de esporular.',
          'Cubrir frutos enfermos en el suelo con hojarasca o cal agrícola.',
          'Podar ramas entrecruzadas para favorecer aireación.',
        ],
      },
    ],
  },
  {
    id: 'ENF-SIGATOKA',
    nombre: 'Sigatoka negra',
    cultivo: 'Plátano',
    nombre_cientifico: 'Pseudocercospora fijiensis',
    sintomas:
      'Pizcas café rojizas en el envés de hojas jóvenes que evolucionan a estrías oscuras paralelas a las nervaduras y finalmente manchas necróticas negras con halo clorótico amarillo, reduciendo el área fotosintética.',
    recomendaciones_borrador: [
      'Ejecutar cirugía o despunte foliar semanal retirando únicamente las porciones o láminas foliares con más del 50% de necrosis.',
      'Mantener canales de drenaje limpios para evitar encharcamientos que eleven la humedad microclimática del lote.',
      'Controlar malezas oportunamente y garantizar fertilización balanceada en potasio y boro.',
      'Si el técnico confirma alta presión de inóculo, aplicar rotación de protectantes y sistémicos según dosis vigentes en catálogo.',
    ],
    version_publicada: 1,
    es_ejemplo: true,
    versiones: [
      {
        version: 1,
        publicada_en: '2026-10-05T11:30:00-05:00',
        publicada_por: 'Ing. Carolina Mendoza',
        nombre_cientifico: 'Pseudocercospora fijiensis',
        sintomas:
          'Pizcas café rojizas que evolucionan a estrías negras con halo amarillo en hojas de plátano.',
        pasos: [
          'Realizar deshoje y despunte sanitario semanal.',
          'Mantener drenajes limpios para bajar humedad.',
          'Aplicar manejo químico solo bajo dosis vigente y rotación técnica.',
        ],
      },
    ],
  },
];

export const INITIAL_DATASET: DatasetItem[] = [
  {
    id: 'IMG-901',
    fecha_captura: '2026-12-10T09:42:00-05:00',
    vereda_nombre: 'San Sebastián',
    cultivo: 'Cacao',
    foto_url: '/src/assets/images/cacao_moniliasis_pod_1796941590779.jpg',
    autorizo_uso_datos: true,
    resultado_modelo: 'Moniliasis',
    confianza: 0.94,
    etiqueta_real: null,
    etiquetado_por: null,
    etiquetado_en: null,
  },
  {
    id: 'IMG-902',
    fecha_captura: '2026-12-10T08:15:00-05:00',
    vereda_nombre: 'Santa Isabel',
    cultivo: 'Plátano',
    foto_url: '/src/assets/images/platano_sigatoka_leaf_1796941592214.jpg',
    autorizo_uso_datos: true,
    resultado_modelo: 'Sigatoka negra',
    confianza: 0.91,
    etiqueta_real: null,
    etiquetado_por: null,
    etiquetado_en: null,
  },
  {
    id: 'IMG-903',
    fecha_captura: '2026-12-09T16:10:00-05:00',
    vereda_nombre: 'Guaimaral',
    cultivo: 'Cacao',
    foto_url: '/src/assets/images/cacao_sana_pod_1796941591684.jpg',
    autorizo_uso_datos: true,
    resultado_modelo: 'Sana',
    confianza: 0.96,
    etiqueta_real: null,
    etiquetado_por: null,
    etiquetado_en: null,
  },
  {
    id: 'IMG-904',
    fecha_captura: '2026-12-09T11:20:00-05:00',
    vereda_nombre: 'El Carmen',
    cultivo: 'Plátano',
    foto_url: '/src/assets/images/platano_sana_leaf_1796941592574.jpg',
    autorizo_uso_datos: true,
    resultado_modelo: 'Sana',
    confianza: 0.95,
    etiqueta_real: null,
    etiquetado_por: null,
    etiquetado_en: null,
  },
  {
    id: 'IMG-905',
    fecha_captura: '2026-12-08T14:55:00-05:00',
    vereda_nombre: 'Champán',
    cultivo: 'Cacao',
    foto_url: '/src/assets/images/cacao_moniliasis_pod_1796941590779.jpg',
    autorizo_uso_datos: true,
    resultado_modelo: 'Moniliasis',
    confianza: 0.96,
    etiqueta_real: 'Moniliasis',
    etiquetado_por: 'Téc. Mateo Villalobos',
    etiquetado_en: '2026-12-08T16:30:00-05:00',
  },
  {
    id: 'IMG-906',
    fecha_captura: '2026-12-07T10:15:00-05:00',
    vereda_nombre: 'Sabanagrande',
    cultivo: 'Plátano',
    foto_url: '/src/assets/images/platano_sigatoka_leaf_1796941592214.jpg',
    autorizo_uso_datos: true,
    resultado_modelo: 'Sigatoka negra',
    confianza: 0.89,
    etiqueta_real: 'Sigatoka negra',
    etiquetado_por: 'Ing. Carolina Mendoza',
    etiquetado_en: '2026-12-07T12:00:00-05:00',
  },
  {
    id: 'IMG-907',
    fecha_captura: '2026-12-06T09:05:00-05:00',
    vereda_nombre: 'Guaimaral',
    cultivo: 'Cacao',
    foto_url: '/src/assets/images/cacao_sana_pod_1796941591684.jpg',
    autorizo_uso_datos: true,
    resultado_modelo: 'Moniliasis',
    confianza: 0.68,
    etiqueta_real: 'Sana',
    etiquetado_por: 'Téc. Mateo Villalobos',
    etiquetado_en: '2026-12-06T11:40:00-05:00',
  },
  {
    id: 'IMG-908',
    fecha_captura: '2026-12-05T15:30:00-05:00',
    vereda_nombre: 'San Sebastián',
    cultivo: 'Plátano',
    foto_url: '/src/assets/images/platano_sana_leaf_1796941592574.jpg',
    autorizo_uso_datos: false,
    resultado_modelo: 'Sana',
    confianza: 0.93,
    etiqueta_real: null,
    etiquetado_por: null,
    etiquetado_en: null,
  },
];

export const INITIAL_PRODUCTORES: UsuarioGestion[] = [
  {
    id: 'PRD-001',
    nombre: 'Productor #104 (Asociación Cacaotera)',
    tipo: 'productor',
    vereda_nombre: 'San Sebastián',
    cultivos: ['Cacao', 'Plátano'],
    fecha_registro: '2026-04-12',
    ultimo_uso: '2026-12-10',
    total_diagnosticos: 19,
    activo: true,
  },
  {
    id: 'PRD-002',
    nombre: 'Productor #118 (Finca La Esperanza)',
    tipo: 'productor',
    vereda_nombre: 'Champán',
    cultivos: ['Cacao'],
    fecha_registro: '2026-05-03',
    ultimo_uso: '2026-12-09',
    total_diagnosticos: 14,
    activo: true,
  },
  {
    id: 'PRD-003',
    nombre: 'Productor #127 (Parcela El Progreso)',
    tipo: 'productor',
    vereda_nombre: 'Santa Isabel',
    cultivos: ['Plátano', 'Cacao'],
    fecha_registro: '2026-06-21',
    ultimo_uso: '2026-12-10',
    total_diagnosticos: 11,
    activo: true,
  },
  {
    id: 'PRD-004',
    nombre: 'Productor #139 (Comité Platanero)',
    tipo: 'productor',
    vereda_nombre: 'Sabanagrande',
    cultivos: ['Plátano'],
    fecha_registro: '2026-07-15',
    ultimo_uso: '2026-12-08',
    total_diagnosticos: 9,
    activo: true,
  },
  {
    id: 'PRD-005',
    nombre: 'Productor #142 (Asociación Norte)',
    tipo: 'productor',
    vereda_nombre: 'Guaimaral',
    cultivos: ['Cacao'],
    fecha_registro: '2026-08-04',
    ultimo_uso: '2026-11-29',
    total_diagnosticos: 4,
    activo: false,
  },
];

export function generarSerieClima(
  vereda: VeredaSeed,
  rango: '24h' | '7d' | '30d',
  umbrales: UmbralEnfermedad[],
): ClimaLectura[] {
  const puntos = rango === '24h' ? 12 : rango === '7d' ? 14 : 15;
  const pasoMs =
    rango === '24h'
      ? 2 * 60 * 60 * 1000
      : rango === '7d'
        ? 12 * 60 * 60 * 1000
        : 48 * 60 * 60 * 1000;

  const ahora = new Date('2026-12-10T14:00:00-05:00').getTime();
  const serie: ClimaLectura[] = [];

  for (let i = puntos - 1; i >= 0; i--) {
    const t = new Date(ahora - i * pasoMs);
    const wave = Math.sin((i + vereda.nombre.length) * 0.65);
    const wave2 = Math.cos((i + vereda.id.length) * 0.45);
    const temperatura_c = Number((vereda.temp_base + wave * 1.9).toFixed(1));
    const humedad_pct = Math.min(
      98,
      Math.max(55, Math.round(vereda.humedad_base + wave2 * 5)),
    );
    const lluvia_mm = Number(
      Math.max(0, vereda.lluvia_48h_base * 0.35 + wave2 * 6.5).toFixed(1),
    );
    const evalRiesgo = evaluarRiesgoClimatico(
      humedad_pct,
      vereda.lluvia_48h_base + wave2 * 4,
      temperatura_c,
      umbrales,
      vereda.cultivos,
    );

    serie.push({
      id: `CLM-${vereda.id}-${i}`,
      fecha: t.toISOString(),
      temperatura_c,
      humedad_pct,
      lluvia_mm,
      fuente: i % 3 === 0 ? 'IDEAM' : 'Open-Meteo',
      riesgo: evalRiesgo.nivel,
    });
  }

  return serie;
}
