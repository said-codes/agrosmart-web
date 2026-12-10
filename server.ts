import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  DEFAULT_UMBRALES,
  INITIAL_DATASET,
  INITIAL_DOSIS,
  INITIAL_ENFERMEDADES,
  INITIAL_PRODUCTORES,
  INITIAL_REPORTES,
  INITIAL_STAFF_ACCOUNTS,
  INITIAL_VEREDAS,
  evaluarRiesgoClimatico,
  generarSerieClima,
  hashPassword,
  type StaffAccount,
  type VeredaSeed,
} from './server/data';
import type {
  ApiError,
  AuthUser,
  Cultivo,
  DatasetItem,
  DosisItem,
  EnfermedadCatalogo,
  EstadoReporte,
  EtiquetaDataset,
  ReporteCaso,
  RolUsuario,
  UmbralEnfermedad,
  UsuarioGestion,
} from './src/types/api';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TOKEN_SECRET =
  process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

interface TokenPayload {
  sub: string;
  rol: RolUsuario;
  tipo: 'access' | 'refresh';
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSec: number): string {
  const full: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSec,
  };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(body)
    .digest('base64url');
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as TokenPayload;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sendError(
  res: Response,
  status: number,
  codigo: string,
  mensaje: string,
  detalle?: string,
) {
  const payload: ApiError = { codigo, mensaje, ...(detalle ? { detalle } : {}) };
  return res.status(status).json(payload);
}

// Mutable in-memory state (demo seeded; acts as live P1 backend)
const staffAccounts: StaffAccount[] = structuredClone(INITIAL_STAFF_ACCOUNTS);
const productores: UsuarioGestion[] = structuredClone(INITIAL_PRODUCTORES);
const veredas: VeredaSeed[] = structuredClone(INITIAL_VEREDAS);
const reportes: ReporteCaso[] = structuredClone(INITIAL_REPORTES);
const dosisCatalogo: DosisItem[] = structuredClone(INITIAL_DOSIS);
const enfermedadesCatalogo: EnfermedadCatalogo[] = structuredClone(
  INITIAL_ENFERMEDADES,
);
const datasetItems: DatasetItem[] = structuredClone(INITIAL_DATASET);
let umbrales: UmbralEnfermedad[] = structuredClone(DEFAULT_UMBRALES);
const revokedRefreshTokens = new Set<string>();

interface AuthedRequest extends Request {
  user?: AuthUser;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return sendError(
      res,
      401,
      'NO_AUTENTICADO',
      'Sesión requerida para acceder a este recurso.',
    );
  }
  const token = header.slice(7);
  const payload = verifyToken(token);
  if (!payload || payload.tipo !== 'access') {
    return sendError(
      res,
      401,
      'TOKEN_EXPIRADO',
      'El token de acceso es inválido o ha expirado.',
    );
  }
  const account = staffAccounts.find((u) => u.id === payload.sub);
  if (!account) {
    return sendError(res, 401, 'USUARIO_NO_ENCONTRADO', 'Cuenta no válida.');
  }
  if (!account.activo) {
    return sendError(
      res,
      403,
      'USUARIO_DESACTIVADO',
      'Esta cuenta fue desactivada por el administrador.',
    );
  }
  const { passwordHash: _omit, ...publicUser } = account;
  req.user = publicUser;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.rol !== 'admin') {
    return sendError(
      res,
      403,
      'SOLO_ADMIN',
      'Esta acción requiere rol de administrador.',
      'Los usuarios con rol técnico no pueden ejecutar esta operación.',
    );
  }
  next();
}

function recomputeVeredaRisk(vereda: VeredaSeed) {
  return evaluarRiesgoClimatico(
    vereda.humedad_base,
    vereda.lluvia_48h_base,
    vereda.temp_base,
    umbrales,
    vereda.cultivos,
  );
}

export function createApiRouter() {
  const api = express.Router();
  api.use(express.json({ limit: '1mb' }));

  // Auth
  api.post('/auth/login', (req: Request, res: Response) => {
    const correo = String(req.body?.correo || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!correo || !password) {
      return sendError(
        res,
        400,
        'CREDENCIALES_INCOMPLETAS',
        'Ingresa tu correo electrónico y contraseña.',
      );
    }

    const account = staffAccounts.find(
      (u) => u.correo.toLowerCase() === correo,
    );
    if (!account || account.passwordHash !== hashPassword(password)) {
      return sendError(
        res,
        401,
        'CREDENCIALES_INVALIDAS',
        'Correo o contraseña incorrectos.',
        'Verifica los datos e intenta nuevamente.',
      );
    }

    if (!account.activo) {
      return sendError(
        res,
        403,
        'USUARIO_DESACTIVADO',
        'Tu cuenta se encuentra desactivada.',
        'Contacta al administrador de AgroSmart Curumaní para habilitar el acceso.',
      );
    }

    const access_token = signToken(
      { sub: account.id, rol: account.rol, tipo: 'access' },
      900,
    );
    const refresh_token = signToken(
      { sub: account.id, rol: account.rol, tipo: 'refresh' },
      7 * 24 * 3600,
    );

    const { passwordHash: _omit, ...usuario } = account;
    return res.json({
      access_token,
      refresh_token,
      expires_in: 900,
      usuario,
    });
  });

  api.post('/auth/refresh', (req: Request, res: Response) => {
    const refreshToken = String(req.body?.refresh_token || '');
    if (!refreshToken || revokedRefreshTokens.has(refreshToken)) {
      return sendError(
        res,
        401,
        'REFRESH_INVALIDO',
        'Tu sesión expiró. Inicia sesión nuevamente.',
      );
    }
    const payload = verifyToken(refreshToken);
    if (!payload || payload.tipo !== 'refresh') {
      return sendError(
        res,
        401,
        'REFRESH_EXPIRADO',
        'La sesión ha expirado. Inicia sesión nuevamente.',
      );
    }
    const account = staffAccounts.find((u) => u.id === payload.sub);
    if (!account || !account.activo) {
      return sendError(
        res,
        403,
        'USUARIO_DESACTIVADO',
        'La cuenta ya no está activa.',
      );
    }

    revokedRefreshTokens.add(refreshToken);
    const access_token = signToken(
      { sub: account.id, rol: account.rol, tipo: 'access' },
      900,
    );
    const next_refresh = signToken(
      { sub: account.id, rol: account.rol, tipo: 'refresh' },
      7 * 24 * 3600,
    );
    const { passwordHash: _omit, ...usuario } = account;
    return res.json({
      access_token,
      refresh_token: next_refresh,
      expires_in: 900,
      usuario,
    });
  });

  api.post('/auth/logout', (req: Request, res: Response) => {
    const refreshToken = String(req.body?.refresh_token || '');
    if (refreshToken) revokedRefreshTokens.add(refreshToken);
    return res.status(204).send();
  });

  api.get('/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    return res.json({ usuario: req.user });
  });

  // W02 Tablero
  api.get('/tablero', requireAuth, (_req: AuthedRequest, res: Response) => {
    const confirmados = reportes.filter((r) => r.estado === 'confirmado').length;
    const pendientes = reportes.filter((r) => r.estado === 'pendiente').length;
    const riesgoVeredas = veredas.map((v) => {
      const ev = recomputeVeredaRisk(v);
      return {
        vereda_id: v.id,
        vereda: v.nombre,
        nivel: ev.nivel,
        humedad_actual: v.humedad_base,
        temp_actual: v.temp_base,
        lluvia_48h: v.lluvia_48h_base,
      };
    });

    const veredasRiesgoAlto = riesgoVeredas.filter(
      (v) => v.nivel === 'alto',
    ).length;

    const activosProductores = productores.filter((p) => p.activo).length;
    const activosPersonal = staffAccounts.filter((s) => s.activo).length;

    const casosPorVereda = veredas.map((v) => {
      const verReps = reportes.filter((r) => r.vereda_id === v.id);
      return {
        vereda: v.nombre,
        confirmados: verReps.filter((r) => r.estado === 'confirmado').length,
        reportados: verReps.length,
      };
    });

    return res.json({
      kpis: {
        diagnosticos_7d: 34,
        variacion_7d_pct: 18,
        casos_confirmados: confirmados,
        casos_pendientes: pendientes,
        veredas_riesgo_alto: veredasRiesgoAlto,
        total_veredas: veredas.length,
        usuarios_activos: activosProductores + activosPersonal,
      },
      diagnosticos_por_semana: [
        { semana: 'Sem 45', total: 19, confirmados: 7 },
        { semana: 'Sem 46', total: 24, confirmados: 9 },
        { semana: 'Sem 47', total: 22, confirmados: 8 },
        { semana: 'Sem 48', total: 29, confirmados: 12 },
        { semana: 'Sem 49', total: 34, confirmados: confirmados + 10 },
      ],
      casos_por_vereda_30d: casosPorVereda,
      riesgo_veredas: riesgoVeredas,
      ultimos_reportes: reportes.slice(0, 6).map((r) => ({
        id: r.id,
        fecha: r.fecha,
        vereda_nombre: r.vereda_nombre,
        cultivo: r.cultivo,
        enfermedad_modelo: r.enfermedad_modelo,
        estado: r.estado,
      })),
      nota_demo: '[EJEMPLO – por validar]',
    });
  });

  // W03 Mapa de casos
  api.get('/mapa/casos', requireAuth, (req: AuthedRequest, res: Response) => {
    const enfermedadFiltro = String(req.query.enfermedad || 'todas');
    const cultivoFiltro = String(req.query.cultivo || 'todos');
    const dias = Number(req.query.dias || 30);

    const ahora = new Date('2026-12-10T23:59:59-05:00').getTime();
    const limiteMs = ahora - dias * 24 * 60 * 60 * 1000;

    const filtrados = reportes.filter((r) => {
      if (new Date(r.fecha).getTime() < limiteMs) return false;
      if (
        enfermedadFiltro !== 'todas' &&
        r.enfermedad_modelo !== enfermedadFiltro
      ) {
        return false;
      }
      if (cultivoFiltro !== 'todos' && r.cultivo !== cultivoFiltro) {
        return false;
      }
      return true;
    });

    const veredasMapa = veredas
      .filter((v) =>
        cultivoFiltro === 'todos'
          ? true
          : v.cultivos.includes(cultivoFiltro as Cultivo),
      )
      .map((v) => {
        const reps = filtrados.filter((r) => r.vereda_id === v.id);
        const ev = recomputeVeredaRisk(v);
        return {
          id: v.id,
          nombre: v.nombre,
          lat: v.lat,
          lng: v.lng,
          poligono: v.poligono,
          riesgo: ev.nivel,
          confirmados: reps.filter((r) => r.estado === 'confirmado').length,
          pendientes: reps.filter((r) => r.estado === 'pendiente').length,
          reportados: reps.length,
          cultivos: v.cultivos,
          humedad_actual: v.humedad_base,
          lluvia_48h: v.lluvia_48h_base,
        };
      });

    return res.json({
      veredas: veredasMapa,
      periodo_dias: dias,
      nota_privacidad:
        'Agregación veredal sin coordenadas exactas de fincas ni datos personales de productores.',
      nota_demo: '[EJEMPLO – por validar]',
    });
  });

  // W04 Clima
  api.get('/clima', requireAuth, (req: AuthedRequest, res: Response) => {
    const veredaId = String(req.query.vereda_id || veredas[0]?.id);
    const rangoRaw = String(req.query.rango || '7d');
    const rango: '24h' | '7d' | '30d' =
      rangoRaw === '24h' || rangoRaw === '30d' ? rangoRaw : '7d';

    const vereda = veredas.find((v) => v.id === veredaId) || veredas[0];
    const serie = generarSerieClima(vereda, rango, umbrales);
    const evalHoy = recomputeVeredaRisk(vereda);

    return res.json({
      vereda_id: vereda.id,
      vereda_nombre: vereda.nombre,
      rango,
      riesgo_hoy: {
        nivel: evalHoy.nivel,
        puntaje: evalHoy.puntaje,
        enfermedad_critica: evalHoy.enfermedad_critica,
        regla_aplicada: evalHoy.regla_aplicada,
        temperatura_c: vereda.temp_base,
        humedad_pct: vereda.humedad_base,
        lluvia_48h_mm: vereda.lluvia_48h_base,
      },
      serie,
      ultimas_lecturas: [...serie].reverse().slice(0, 8),
      nota_demo: '[EJEMPLO – por validar]',
    });
  });

  // W05 Reportes de casos
  api.get('/reportes', requireAuth, (req: AuthedRequest, res: Response) => {
    const estadoFiltro = String(req.query.estado || 'todos');
    const q = String(req.query.q || '').trim().toLowerCase();
    const cursor = Number(req.query.cursor || 0);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));

    const conteos = {
      todos: reportes.length,
      pendiente: reportes.filter((r) => r.estado === 'pendiente').length,
      confirmado: reportes.filter((r) => r.estado === 'confirmado').length,
      descartado: reportes.filter((r) => r.estado === 'descartado').length,
    };

    const filtered = reportes
      .filter((r) => {
        if (estadoFiltro !== 'todos' && r.estado !== estadoFiltro) return false;
        if (
          q &&
          !r.vereda_nombre.toLowerCase().includes(q) &&
          !r.enfermedad_modelo.toLowerCase().includes(q) &&
          !r.id.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .map((r) => ({
        ...r,
        // Privacidad estricta: nunca exponer foto sin autorización
        foto_url: r.autorizo_foto ? r.foto_url : null,
      }));

    const items = filtered.slice(cursor, cursor + limit);
    const next_cursor =
      cursor + limit < filtered.length ? String(cursor + limit) : null;

    return res.json({
      items,
      next_cursor,
      total: filtered.length,
      conteos,
    });
  });

  api.patch(
    '/reportes/:id/decision',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const idx = reportes.findIndex((r) => r.id === req.params.id);
      if (idx === -1) {
        return sendError(
          res,
          404,
          'REPORTE_NO_ENCONTRADO',
          'No se encontró el reporte solicitado.',
        );
      }

      const decision = String(req.body?.estado || '') as EstadoReporte;
      const comentario = String(req.body?.comentario || '').trim();

      if (decision !== 'confirmado' && decision !== 'descartado') {
        return sendError(
          res,
          400,
          'DECISION_INVALIDA',
          'El estado debe ser confirmado o descartado.',
        );
      }

      const actual = reportes[idx];
      if (actual.estado !== 'pendiente' && !comentario) {
        return sendError(
          res,
          400,
          'COMENTARIO_REQUERIDO',
          'Para corregir una decisión previa debes dejar un comentario del técnico.',
        );
      }

      const actualizado: ReporteCaso = {
        ...actual,
        estado: decision,
        comentario_tecnico: comentario || actual.comentario_tecnico,
        revisado_por: req.user!.nombre,
        revisado_en: new Date().toISOString(),
      };
      reportes[idx] = actualizado;

      return res.json({
        ...actualizado,
        foto_url: actualizado.autorizo_foto ? actualizado.foto_url : null,
      });
    },
  );

  // W06 Dosis
  api.get('/dosis', requireAuth, (req: AuthedRequest, res: Response) => {
    const cultivo = String(req.query.cultivo || 'todos');
    const q = String(req.query.q || '').trim().toLowerCase();
    const items = dosisCatalogo.filter((d) => {
      if (cultivo !== 'todos' && d.cultivo !== cultivo) return false;
      if (
        q &&
        !d.producto.toLowerCase().includes(q) &&
        !d.ingrediente_activo.toLowerCase().includes(q) &&
        !d.fuente.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    return res.json({ items, total: items.length });
  });

  function validarDosisBody(body: Record<string, unknown>): ApiError | null {
    const producto = String(body.producto || '').trim();
    const fuente = String(body.fuente || '').trim();
    const dosis = String(body.dosis || '').trim();
    const unidad = String(body.unidad || '').trim();
    const desde = String(body.vigencia_desde || '').trim();
    const hasta = String(body.vigencia_hasta || '').trim();

    if (!producto || !dosis || !unidad) {
      return {
        codigo: 'CAMPOS_OBLIGATORIOS',
        mensaje: 'Producto, dosis y unidad son obligatorios.',
      };
    }
    if (!fuente) {
      return {
        codigo: 'FUENTE_OBLIGATORIA',
        mensaje: 'La fuente técnica o registro ICA/Fedecacao es obligatoria.',
        detalle:
          'La app móvil solo calcula con dosis respaldadas por una fuente oficial.',
      };
    }
    if (!desde || !hasta || hasta < desde) {
      return {
        codigo: 'VIGENCIA_INVALIDA',
        mensaje: 'La fecha de vigencia hasta debe ser mayor o igual que desde.',
      };
    }
    return null;
  }

  api.post('/dosis', requireAuth, (req: AuthedRequest, res: Response) => {
    const err = validarDosisBody(req.body || {});
    if (err) {
      return sendError(res, 400, err.codigo, err.mensaje, err.detalle);
    }

    const hoy = new Date().toISOString().slice(0, 10);
    const nueva: DosisItem = {
      id: `DOS-${String(dosisCatalogo.length + 1).padStart(3, '0')}`,
      producto: String(req.body.producto).trim(),
      ingrediente_activo: String(req.body.ingrediente_activo || '').trim(),
      cultivo: req.body.cultivo === 'Plátano' ? 'Plátano' : 'Cacao',
      enfermedad:
        req.body.enfermedad === 'Sigatoka negra'
          ? 'Sigatoka negra'
          : 'Moniliasis',
      dosis: String(req.body.dosis).trim(),
      unidad: String(req.body.unidad).trim(),
      fuente: String(req.body.fuente).trim(),
      vigencia_desde: String(req.body.vigencia_desde).trim(),
      vigencia_hasta: String(req.body.vigencia_hasta).trim(),
      vigente:
        String(req.body.vigencia_desde) <= hoy &&
        String(req.body.vigencia_hasta) >= hoy,
      notas: String(req.body.notas || '').trim(),
      es_ejemplo: false,
    };
    dosisCatalogo.unshift(nueva);
    return res.status(201).json(nueva);
  });

  api.put('/dosis/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const idx = dosisCatalogo.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      return sendError(res, 404, 'DOSIS_NO_ENCONTRADA', 'Registro no encontrado.');
    }
    const err = validarDosisBody(req.body || {});
    if (err) {
      return sendError(res, 400, err.codigo, err.mensaje, err.detalle);
    }
    const hoy = new Date().toISOString().slice(0, 10);
    const updated: DosisItem = {
      ...dosisCatalogo[idx],
      producto: String(req.body.producto).trim(),
      ingrediente_activo: String(req.body.ingrediente_activo || '').trim(),
      cultivo: req.body.cultivo === 'Plátano' ? 'Plátano' : 'Cacao',
      enfermedad:
        req.body.enfermedad === 'Sigatoka negra'
          ? 'Sigatoka negra'
          : 'Moniliasis',
      dosis: String(req.body.dosis).trim(),
      unidad: String(req.body.unidad).trim(),
      fuente: String(req.body.fuente).trim(),
      vigencia_desde: String(req.body.vigencia_desde).trim(),
      vigencia_hasta: String(req.body.vigencia_hasta).trim(),
      vigente:
        String(req.body.vigencia_desde) <= hoy &&
        String(req.body.vigencia_hasta) >= hoy,
      notas: String(req.body.notas || '').trim(),
    };
    dosisCatalogo[idx] = updated;
    return res.json(updated);
  });

  // W07 Enfermedades y recomendaciones
  api.get('/enfermedades', requireAuth, (_req: AuthedRequest, res: Response) => {
    return res.json({ items: enfermedadesCatalogo });
  });

  api.put(
    '/enfermedades/:id',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const idx = enfermedadesCatalogo.findIndex((e) => e.id === req.params.id);
      if (idx === -1) {
        return sendError(
          res,
          404,
          'ENFERMEDAD_NO_ENCONTRADA',
          'Enfermedad no encontrada.',
        );
      }
      const nombre_cientifico = String(req.body?.nombre_cientifico || '').trim();
      const sintomas = String(req.body?.sintomas || '').trim();
      const pasos = Array.isArray(req.body?.recomendaciones_borrador)
        ? req.body.recomendaciones_borrador
            .map((p: unknown) => String(p).trim())
            .filter(Boolean)
        : [];

      if (!nombre_cientifico || !sintomas || pasos.length === 0) {
        return sendError(
          res,
          400,
          'BORRADOR_INCOMPLETO',
          'Nombre científico, síntomas y al menos un paso de recomendación son requeridos.',
        );
      }

      enfermedadesCatalogo[idx] = {
        ...enfermedadesCatalogo[idx],
        nombre_cientifico,
        sintomas,
        recomendaciones_borrador: pasos,
      };
      return res.json(enfermedadesCatalogo[idx]);
    },
  );

  api.post(
    '/enfermedades/:id/publicar',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const idx = enfermedadesCatalogo.findIndex((e) => e.id === req.params.id);
      if (idx === -1) {
        return sendError(
          res,
          404,
          'ENFERMEDAD_NO_ENCONTRADA',
          'Enfermedad no encontrada.',
        );
      }
      const item = enfermedadesCatalogo[idx];
      const nombre_cientifico = String(
        req.body?.nombre_cientifico || item.nombre_cientifico,
      ).trim();
      const sintomas = String(req.body?.sintomas || item.sintomas).trim();
      const pasos = Array.isArray(req.body?.recomendaciones_borrador)
        ? req.body.recomendaciones_borrador
            .map((p: unknown) => String(p).trim())
            .filter(Boolean)
        : [...item.recomendaciones_borrador];

      if (!nombre_cientifico || !sintomas || pasos.length === 0) {
        return sendError(
          res,
          400,
          'PUBLICACION_INVALIDA',
          'Completa el nombre científico, los síntomas y al menos una recomendación antes de publicar.',
        );
      }

      const nuevaVersion = item.version_publicada + 1;
      const versionObj = {
        version: nuevaVersion,
        publicada_en: new Date().toISOString(),
        publicada_por: req.user!.nombre,
        nombre_cientifico,
        sintomas,
        pasos: [...pasos],
      };

      enfermedadesCatalogo[idx] = {
        ...item,
        nombre_cientifico,
        sintomas,
        recomendaciones_borrador: [...pasos],
        version_publicada: nuevaVersion,
        versiones: [...item.versiones, versionObj],
      };

      return res.status(201).json(enfermedadesCatalogo[idx]);
    },
  );

  // W08 Veredas y contactos
  api.get('/veredas', requireAuth, (_req: AuthedRequest, res: Response) => {
    const list = veredas.map((v) => {
      const ev = recomputeVeredaRisk(v);
      return {
        id: v.id,
        nombre: v.nombre,
        productores_activos: v.productores_activos,
        ubicacion_aprox: v.ubicacion_aprox,
        casos_30d: reportes.filter(
          (r) => r.vereda_id === v.id && r.estado === 'confirmado',
        ).length,
        contacto_tecnico: v.contacto_tecnico,
        whatsapp_tecnico: v.whatsapp_tecnico,
        horario_atencion: v.horario_atencion,
        riesgo_actual: ev.nivel,
        es_ejemplo: v.es_ejemplo,
      };
    });
    return res.json({ items: list });
  });

  api.post(
    '/veredas',
    requireAuth,
    requireAdmin,
    (req: AuthedRequest, res: Response) => {
      const nombre = String(req.body?.nombre || '').trim();
      const ubicacion_aprox = String(req.body?.ubicacion_aprox || '').trim();
      if (!nombre || !ubicacion_aprox) {
        return sendError(
          res,
          400,
          'VEREDA_INCOMPLETA',
          'El nombre de la vereda y su ubicación aproximada son obligatorios.',
        );
      }
      const slug = nombre
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-');
      const nueva: VeredaSeed = {
        id: `ver-${slug}-${veredas.length + 1}`,
        nombre,
        productores_activos: Number(req.body?.productores_activos || 0),
        ubicacion_aprox,
        casos_30d: 0,
        contacto_tecnico: String(req.body?.contacto_tecnico || '').trim() || null,
        whatsapp_tecnico: String(req.body?.whatsapp_tecnico || '').trim() || null,
        horario_atencion: String(req.body?.horario_atencion || '').trim() || null,
        riesgo_actual: 'bajo',
        es_ejemplo: false,
        lat: 9.205,
        lng: -73.53,
        poligono: [
          [9.215, -73.54],
          [9.215, -73.52],
          [9.195, -73.52],
          [9.195, -73.54],
        ],
        cultivos: ['Cacao', 'Plátano'],
        humedad_base: 76,
        temp_base: 29.0,
        lluvia_48h_base: 14.0,
      };
      veredas.push(nueva);
      return res.status(201).json(nueva);
    },
  );

  api.put('/veredas/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const idx = veredas.findIndex((v) => v.id === req.params.id);
    if (idx === -1) {
      return sendError(res, 404, 'VEREDA_NO_ENCONTRADA', 'Vereda no encontrada.');
    }
    const contacto_tecnico =
      String(req.body?.contacto_tecnico || '').trim() || null;
    const whatsapp_tecnico =
      String(req.body?.whatsapp_tecnico || '').trim() || null;
    const horario_atencion =
      String(req.body?.horario_atencion || '').trim() || null;
    const ubicacion_aprox = String(
      req.body?.ubicacion_aprox || veredas[idx].ubicacion_aprox,
    ).trim();

    veredas[idx] = {
      ...veredas[idx],
      ubicacion_aprox,
      contacto_tecnico,
      whatsapp_tecnico,
      horario_atencion,
    };
    return res.json(veredas[idx]);
  });

  // W09 Dataset
  api.get('/dataset', requireAuth, (req: AuthedRequest, res: Response) => {
    const estado = String(req.query.estado || 'pendiente');
    const cursor = Number(req.query.cursor || 0);
    const limit = Math.min(24, Math.max(1, Number(req.query.limit || 12)));

    // Solo mostrar imágenes autorizadas para dataset de entrenamiento
    const autorizadas = datasetItems.filter((d) => d.autorizo_uso_datos);

    const kpis = {
      recibidas: datasetItems.length,
      etiquetadas: autorizadas.filter((d) => d.etiqueta_real !== null).length,
      pendientes: autorizadas.filter((d) => d.etiqueta_real === null).length,
      autorizadas: autorizadas.length,
    };

    const filtered = autorizadas.filter((d) => {
      if (estado === 'pendiente') return d.etiqueta_real === null;
      if (estado === 'etiquetada') return d.etiqueta_real !== null;
      return true;
    });

    const items = filtered.slice(cursor, cursor + limit);
    const next_cursor =
      cursor + limit < filtered.length ? String(cursor + limit) : null;

    return res.json({
      items,
      next_cursor,
      total: filtered.length,
      kpis,
    });
  });

  api.patch(
    '/dataset/:id/etiqueta',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const idx = datasetItems.findIndex((d) => d.id === req.params.id);
      if (idx === -1) {
        return sendError(
          res,
          404,
          'IMAGEN_NO_ENCONTRADA',
          'Imagen no encontrada en el dataset.',
        );
      }
      if (!datasetItems[idx].autorizo_uso_datos) {
        return sendError(
          res,
          403,
          'SIN_AUTORIZACION_DATOS',
          'Esta captura no tiene autorización para entrenamiento.',
        );
      }
      const etiqueta = String(req.body?.etiqueta_real || '') as EtiquetaDataset;
      if (
        etiqueta !== 'Sana' &&
        etiqueta !== 'Moniliasis' &&
        etiqueta !== 'Sigatoka negra'
      ) {
        return sendError(
          res,
          400,
          'ETIQUETA_INVALIDA',
          'La etiqueta debe ser Sana, Moniliasis o Sigatoka negra.',
        );
      }

      datasetItems[idx] = {
        ...datasetItems[idx],
        etiqueta_real: etiqueta,
        etiquetado_por: req.user!.nombre,
        etiquetado_en: new Date().toISOString(),
      };
      return res.json(datasetItems[idx]);
    },
  );

  api.get(
    '/dataset/export',
    requireAuth,
    (_req: AuthedRequest, res: Response) => {
      const exportables = datasetItems.filter(
        (d) => d.autorizo_uso_datos && d.etiqueta_real !== null,
      );
      return res.json({
        generado_en: new Date().toISOString(),
        total_registros: exportables.length,
        politica_privacidad:
          'Solo incluye capturas con autorización explícita de uso científico, sin metadatos personales.',
        registros: exportables.map((d) => ({
          id: d.id,
          cultivo: d.cultivo,
          vereda: d.vereda_nombre,
          foto_url: d.foto_url,
          etiqueta_real: d.etiqueta_real,
          resultado_modelo: d.resultado_modelo,
          etiquetado_por: d.etiquetado_por,
          etiquetado_en: d.etiquetado_en,
        })),
      });
    },
  );

  // W10 Usuarios
  api.get('/usuarios', requireAuth, (req: AuthedRequest, res: Response) => {
    const tipo = String(req.query.tipo || 'productor');
    const q = String(req.query.q || '').trim().toLowerCase();

    const lista: UsuarioGestion[] =
      tipo === 'personal'
        ? staffAccounts.map((s) => ({
            id: s.id,
            nombre: s.nombre,
            correo: s.correo,
            tipo: 'personal',
            rol: s.rol,
            vereda_nombre: s.vereda_asignada || 'Curumaní',
            cultivos: ['Cacao', 'Plátano'],
            fecha_registro: '2026-01-10',
            ultimo_uso: '2026-12-10',
            total_diagnosticos: s.rol === 'admin' ? 14 : 38,
            activo: s.activo,
          }))
        : productores;

    const filtrados = lista.filter((u) => {
      if (!q) return true;
      return (
        u.nombre.toLowerCase().includes(q) ||
        u.vereda_nombre.toLowerCase().includes(q)
      );
    });

    return res.json({ items: filtrados, total: filtrados.length });
  });

  api.post(
    '/usuarios',
    requireAuth,
    requireAdmin,
    (req: AuthedRequest, res: Response) => {
      const nombre = String(req.body?.nombre || '').trim();
      const correo = String(req.body?.correo || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const rol: RolUsuario = req.body?.rol === 'admin' ? 'admin' : 'tecnico';
      const vereda_asignada = String(
        req.body?.vereda_asignada || 'Curumaní',
      ).trim();

      if (!nombre || !correo || password.length < 8) {
        return sendError(
          res,
          400,
          'DATOS_PERSONAL_INVALIDOS',
          'Nombre, correo válido y contraseña (mínimo 8 caracteres) son obligatorios.',
        );
      }

      if (staffAccounts.some((s) => s.correo.toLowerCase() === correo)) {
        return sendError(
          res,
          409,
          'CORREO_DUPLICADO',
          'Ya existe una cuenta de personal con ese correo electrónico.',
        );
      }

      const nuevo: StaffAccount = {
        id: `usr-${rol === 'admin' ? 'adm' : 'tec'}-${staffAccounts.length + 1}`,
        nombre,
        correo,
        rol,
        activo: true,
        vereda_asignada,
        passwordHash: hashPassword(password),
      };
      staffAccounts.push(nuevo);
      const { passwordHash: _omit, ...publico } = nuevo;
      return res.status(201).json(publico);
    },
  );

  api.patch(
    '/usuarios/:id/estado',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const activo = Boolean(req.body?.activo);
      const staffIdx = staffAccounts.findIndex((s) => s.id === req.params.id);
      if (staffIdx !== -1) {
        if (req.user?.rol !== 'admin') {
          return sendError(
            res,
            403,
            'SOLO_ADMIN',
            'Solo un administrador puede activar o desactivar personal.',
          );
        }
        if (staffAccounts[staffIdx].id === req.user.id && !activo) {
          return sendError(
            res,
            400,
            'AUTODESACTIVACION_BLOQUEADA',
            'No puedes desactivar tu propia cuenta mientras tienes sesión abierta.',
          );
        }
        staffAccounts[staffIdx] = { ...staffAccounts[staffIdx], activo };
        return res.json({ id: staffAccounts[staffIdx].id, activo });
      }

      const prodIdx = productores.findIndex((p) => p.id === req.params.id);
      if (prodIdx !== -1) {
        productores[prodIdx] = { ...productores[prodIdx], activo };
        return res.json(productores[prodIdx]);
      }

      return sendError(
        res,
        404,
        'USUARIO_NO_ENCONTRADO',
        'Usuario no encontrado.',
      );
    },
  );

  // W11 Umbrales climáticos
  function calcularConteosRiesgo30d() {
    let medio = 0;
    let alto = 0;
    for (const v of veredas) {
      const ev = recomputeVeredaRisk(v);
      if (ev.nivel === 'alto') alto += 1;
      else if (ev.nivel === 'medio') medio += 1;
    }
    return { medio, alto };
  }

  api.get('/umbrales', requireAuth, (_req: AuthedRequest, res: Response) => {
    return res.json({
      umbrales,
      conteo_riesgo_30d: calcularConteosRiesgo30d(),
      aviso: 'Valores de ejemplo, por validar con el agrónomo',
    });
  });

  api.put('/umbrales', requireAuth, (req: AuthedRequest, res: Response) => {
    const incoming = req.body?.umbrales;
    if (!Array.isArray(incoming) || incoming.length === 0) {
      return sendError(
        res,
        400,
        'UMBRALES_INVALIDOS',
        'Debes enviar la lista completa de umbrales.',
      );
    }

    for (const u of incoming) {
      const hum = Number(u.humedad_min_pct);
      const rain = Number(u.lluvia_48h_mm);
      const tMin = Number(u.temp_min_c);
      const tMax = Number(u.temp_max_c);

      if (hum < 40 || hum > 100) {
        return sendError(
          res,
          400,
          'HUMEDAD_FUERA_RANGO',
          `La humedad mínima de ${u.enfermedad} debe estar entre 40% y 100%.`,
        );
      }
      if (rain < 0 || rain > 300) {
        return sendError(
          res,
          400,
          'LLUVIA_FUERA_RANGO',
          `La lluvia 48 h de ${u.enfermedad} debe estar entre 0 y 300 mm.`,
        );
      }
      if (tMin < 10 || tMax > 45 || tMin >= tMax) {
        return sendError(
          res,
          400,
          'TEMPERATURA_INCOHERENTE',
          `En ${u.enfermedad}, la temperatura mínima (${tMin} °C) debe ser menor que la máxima (${tMax} °C) y estar entre 10 °C y 45 °C.`,
        );
      }
    }

    const ahora = new Date().toISOString();
    umbrales = incoming.map((u) => ({
      id: String(u.id),
      enfermedad: u.enfermedad === 'Sigatoka negra' ? 'Sigatoka negra' : 'Moniliasis',
      cultivo: u.cultivo === 'Plátano' ? 'Plátano' : 'Cacao',
      humedad_min_pct: Number(u.humedad_min_pct),
      lluvia_48h_mm: Number(u.lluvia_48h_mm),
      temp_min_c: Number(u.temp_min_c),
      temp_max_c: Number(u.temp_max_c),
      actualizado_en: ahora,
      actualizado_por: req.user!.nombre,
    }));

    return res.json({
      umbrales,
      conteo_riesgo_30d: calcularConteosRiesgo30d(),
      aviso: 'Valores de ejemplo, por validar con el agrónomo',
    });
  });

  api.post(
    '/umbrales/restablecer',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const ahora = new Date().toISOString();
      umbrales = structuredClone(DEFAULT_UMBRALES).map((u) => ({
        ...u,
        actualizado_en: ahora,
        actualizado_por: req.user!.nombre,
      }));
      return res.json({
        umbrales,
        conteo_riesgo_30d: calcularConteosRiesgo30d(),
        aviso: 'Valores de ejemplo, por validar con el agrónomo',
      });
    },
  );

  api.use((_req: Request, res: Response) => {
    return sendError(
      res,
      404,
      'ENDPOINT_NO_EXISTE',
      'Ruta de API no encontrada.',
    );
  });

  return api;
}

async function startServer() {
  const app = express();
  app.use('/api/v1', createApiRouter());

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AgroSmart Curumaní corriendo en http://0.0.0.0:${PORT}`);
  });
}

if (process.env.VITEST !== 'true') {
  startServer();
}
