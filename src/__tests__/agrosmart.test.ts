import express from 'express';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'net';
import { createApiRouter } from '../../server';
import { DEFAULT_UMBRALES, evaluarRiesgoClimatico } from '../../server/data';
import { canAccessRoute, hasEffectiveRole } from '../router/routes';
import {
  applyOptimisticDecision,
  ejecutarDecisionConReversion,
  type ReportesState,
} from '../stores/reportesStore';
import { validarDosisForm, validarUmbralesForm } from '../utils/formatters';

describe('Guardas de rutas y roles', () => {
  it('redirige a /login cuando no hay sesión', () => {
    expect(canAccessRoute('/tablero', null)).toEqual({
      allowed: false,
      redirectTo: '/login',
    });
    expect(canAccessRoute('/umbrales', null)).toEqual({
      allowed: false,
      redirectTo: '/login',
    });
  });

  it('el rol admin hereda permisos de técnico', () => {
    expect(hasEffectiveRole('admin', 'tecnico')).toBe(true);
    expect(hasEffectiveRole('admin', 'admin')).toBe(true);
    expect(hasEffectiveRole('tecnico', 'admin')).toBe(false);
  });

  it('bloquea usuario desactivado aunque tenga rol', () => {
    const res = canAccessRoute('/tablero', {
      id: 'u1',
      nombre: 'Inactivo',
      correo: 'x@agrosmart.co',
      rol: 'tecnico',
      activo: false,
    });
    expect(res).toEqual({ allowed: false, redirectTo: '/login' });
  });
});

describe('Store de reportes: actualización optimista y reversión', () => {
  const baseState: ReportesState = {
    conteos: { todos: 1, pendiente: 1, confirmado: 0, descartado: 0 },
    nextCursor: null,
    items: [
      {
        id: 'REP-1',
        fecha: '2026-12-10T09:00:00-05:00',
        vereda_id: 'ver-san-sebastian',
        vereda_nombre: 'San Sebastián',
        cultivo: 'Cacao',
        enfermedad_modelo: 'Moniliasis',
        confianza: 0.92,
        estado: 'pendiente',
        autorizo_foto: true,
        foto_url: '/src/assets/images/cacao_moniliasis_pod_1796941590779.jpg',
        comentario_tecnico: '',
        revisado_por: null,
        revisado_en: null,
      },
    ],
  };

  it('actualiza estado y conteos de forma optimista', () => {
    const next = applyOptimisticDecision(
      baseState,
      'REP-1',
      'confirmado',
      'Validado',
      'Téc. Mateo',
    );
    expect(next.conteos.pendiente).toBe(0);
    expect(next.conteos.confirmado).toBe(1);
    expect(next.items[0].estado).toBe('confirmado');
    expect(next.items[0].revisado_por).toBe('Téc. Mateo');
  });

  it('revierte al estado original si falla la red', async () => {
    let current = baseState;
    const setState = (s: ReportesState) => {
      current = s;
    };

    const res = await ejecutarDecisionConReversion(
      baseState,
      setState,
      {
        id: 'REP-1',
        estado: 'descartado',
        comentario: 'Error de prueba',
        revisorNombre: 'Téc. Mateo',
      },
      async () => {
        throw new Error('Network Error');
      },
    );

    expect(res.ok).toBe(false);
    expect(current.items[0].estado).toBe('pendiente');
    expect(current.conteos.pendiente).toBe(1);
    expect(current.conteos.descartado).toBe(0);
  });
});

describe('Validaciones de negocio (Dosis y Umbrales)', () => {
  it('exige fuente obligatoria y hasta >= desde en dosis', () => {
    expect(
      validarDosisForm({
        producto: 'Cobre',
        dosis: '2',
        unidad: 'g/L',
        fuente: '',
        vigencia_desde: '2026-01-01',
        vigencia_hasta: '2026-12-31',
      }),
    ).toContain('fuente');

    expect(
      validarDosisForm({
        producto: 'Cobre',
        dosis: '2',
        unidad: 'g/L',
        fuente: 'Fedecacao',
        vigencia_desde: '2026-06-01',
        vigencia_hasta: '2026-05-01',
      }),
    ).toContain('Hasta');
  });

  it('valida temp_min < temp_max y rangos coherentes en umbrales', () => {
    const invalid = structuredClone(DEFAULT_UMBRALES);
    invalid[0].temp_min_c = 32;
    invalid[0].temp_max_c = 28;
    expect(validarUmbralesForm(invalid)).toContain('menor que la máxima');

    expect(validarUmbralesForm(DEFAULT_UMBRALES)).toBeNull();
  });

  it('recalcula el riesgo al cambiar umbrales', () => {
    const alto = evaluarRiesgoClimatico(88, 35, 26, DEFAULT_UMBRALES, ['Cacao']);
    expect(alto.nivel).toBe('alto');

    const masExigentes = structuredClone(DEFAULT_UMBRALES);
    masExigentes[0].humedad_min_pct = 95;
    masExigentes[0].lluvia_48h_mm = 80;
    const bajo = evaluarRiesgoClimatico(88, 35, 26, masExigentes, ['Cacao']);
    expect(bajo.nivel).not.toBe('alto');
  });
});

describe('API /api/v1 integración de reglas y privacidad', () => {
  let server: ReturnType<express.Express['listen']>;
  let baseUrl = '';
  let tecnicoToken = '';
  let adminToken = '';
  let tecnicoRefresh = '';

  beforeAll(async () => {
    const app = express();
    app.use('/api/v1', createApiRouter());
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
        resolve();
      });
    });

    const resTec = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        correo: 'tecnico@agrosmart.co',
        password: 'Curumani2026!',
      }),
    });
    const dataTec = await resTec.json();
    tecnicoToken = dataTec.access_token;
    tecnicoRefresh = dataTec.refresh_token;

    const resAdm = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        correo: 'admin@agrosmart.co',
        password: 'AdminCurumani2026!',
      }),
    });
    const dataAdm = await resAdm.json();
    adminToken = dataAdm.access_token;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('renueva el access_token mediante /auth/refresh', async () => {
    const res = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: tecnicoRefresh }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.access_token).toBeTruthy();
    tecnicoToken = body.access_token;
  });

  it('oculta foto_url en /reportes cuando autorizo_foto es false', async () => {
    const res = await fetch(`${baseUrl}/reportes`, {
      headers: { Authorization: `Bearer ${tecnicoToken}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    const noAutorizado = body.items.find(
      (r: { autorizo_foto: boolean }) => !r.autorizo_foto,
    );
    expect(noAutorizado).toBeDefined();
    expect(noAutorizado.foto_url).toBeNull();
  });

  it('impide guardar dosis sin fuente y crear veredas sin rol admin', async () => {
    const resDosis = await fetch(`${baseUrl}/dosis`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tecnicoToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        producto: 'Prueba',
        dosis: '1',
        unidad: 'g/L',
        fuente: '',
        vigencia_desde: '2026-01-01',
        vigencia_hasta: '2026-12-31',
      }),
    });
    expect(resDosis.status).toBe(400);
    const errDosis = await resDosis.json();
    expect(errDosis.codigo).toBe('FUENTE_OBLIGATORIA');

    const resVeredaTec = await fetch(`${baseUrl}/veredas`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tecnicoToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nombre: 'La Raya',
        ubicacion_aprox: 'Zona norte',
      }),
    });
    expect(resVeredaTec.status).toBe(403);

    const resVeredaAdm = await fetch(`${baseUrl}/veredas`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nombre: 'La Raya',
        ubicacion_aprox: 'Zona norte',
      }),
    });
    expect(resVeredaAdm.status).toBe(201);
  });

  it('publicar nueva versión de enfermedad conserva intactas las anteriores', async () => {
    const antes = await (
      await fetch(`${baseUrl}/enfermedades`, {
        headers: { Authorization: `Bearer ${tecnicoToken}` },
      })
    ).json();
    const moniAntes = antes.items[0];
    const v1Antes = moniAntes.versiones[0].pasos;

    const resPub = await fetch(`${baseUrl}/enfermedades/${moniAntes.id}/publicar`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tecnicoToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nombre_cientifico: moniAntes.nombre_cientifico,
        sintomas: moniAntes.sintomas,
        recomendaciones_borrador: ['Paso nuevo de prueba'],
      }),
    });
    expect(resPub.status).toBe(201);
    const moniDespues = await resPub.json();
    expect(moniDespues.version_publicada).toBe(moniAntes.version_publicada + 1);
    expect(moniDespues.versiones[0].pasos).toEqual(v1Antes);
  });
});
