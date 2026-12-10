import { Info, Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { formatApiError } from '../api/client';
import { dosisApi } from '../api/recursos';
import { AppButton } from '../components/AppButton';
import { AppChip } from '../components/AppChip';
import { CampoFormulario, INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { DataTable, type TableColumn } from '../components/DataTable';
import { ModalFormulario } from '../components/ModalFormulario';
import { useToast } from '../stores/ToastContext';
import type { Cultivo, DosisItem, EnfermedadNombre } from '../types/api';
import { formatFechaCorta, validarDosisForm } from '../utils/formatters';

interface DosisFormState {
  producto: string;
  ingrediente_activo: string;
  cultivo: Cultivo;
  enfermedad: EnfermedadNombre;
  dosis: string;
  unidad: string;
  fuente: string;
  vigencia_desde: string;
  vigencia_hasta: string;
  notas: string;
}

const EMPTY_FORM: DosisFormState = {
  producto: '',
  ingrediente_activo: '',
  cultivo: 'Cacao',
  enfermedad: 'Moniliasis',
  dosis: '',
  unidad: 'g/L de agua',
  fuente: '',
  vigencia_desde: '2026-01-01',
  vigencia_hasta: '2026-12-31',
  notas: '',
};

export function DosisView() {
  const { notifySuccess, notifyApiError } = useToast();
  const [items, setItems] = useState<DosisItem[]>([]);
  const [cultivo, setCultivo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DosisFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dosisApi.listar({ cultivo, q: busqueda });
      setItems(res.items);
    } catch (err) {
      const e = formatApiError(err);
      setError(`[${e.codigo}] ${e.mensaje}`);
    } finally {
      setLoading(false);
    }
  }, [cultivo, busqueda]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const abrirNuevo = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalAbierto(true);
  };

  const abrirEditar = (item: DosisItem) => {
    setEditingId(item.id);
    setForm({
      producto: item.producto,
      ingrediente_activo: item.ingrediente_activo,
      cultivo: item.cultivo,
      enfermedad: item.enfermedad,
      dosis: item.dosis,
      unidad: item.unidad,
      fuente: item.fuente,
      vigencia_desde: item.vigencia_desde,
      vigencia_hasta: item.vigencia_hasta,
      notas: item.notas || '',
    });
    setFormError(null);
    setModalAbierto(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErr = validarDosisForm(form);
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      if (editingId) {
        await dosisApi.actualizar(editingId, form);
        notifySuccess('Dosis actualizada', `${form.producto} (${form.cultivo})`);
      } else {
        await dosisApi.crear(form);
        notifySuccess('Dosis registrada', `${form.producto} (${form.cultivo})`);
      }
      setModalAbierto(false);
      await cargar();
    } catch (err) {
      const apiErr = formatApiError(err);
      setFormError(`[${apiErr.codigo}] ${apiErr.mensaje}`);
      notifyApiError(apiErr);
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumn<DosisItem>[] = [
    {
      key: 'producto',
      header: 'Producto e ingrediente',
      render: (d) => (
        <div>
          <p className="text-sm font-semibold text-[var(--color-ink)]">
            {d.producto}
          </p>
          <p className="text-xs text-[var(--color-muted)]">
            {d.ingrediente_activo || 'Sin ingrediente especificado'}
          </p>
        </div>
      ),
    },
    {
      key: 'cultivo',
      header: 'Cultivo',
      width: '100px',
      render: (d) => (
        <AppChip tone={d.cultivo === 'Cacao' ? 'cacao' : 'success'}>
          {d.cultivo}
        </AppChip>
      ),
    },
    {
      key: 'enfermedad',
      header: 'Enfermedad',
      width: '135px',
      render: (d) => <span className="text-xs font-medium">{d.enfermedad}</span>,
    },
    {
      key: 'dosis',
      header: 'Dosis / Unidad',
      width: '140px',
      render: (d) => (
        <span className="text-sm font-semibold tabular-nums">
          {d.dosis} {d.unidad}
        </span>
      ),
    },
    {
      key: 'fuente',
      header: 'Fuente técnica',
      render: (d) => (
        <span className="text-xs text-[var(--color-muted)] line-clamp-2">
          {d.fuente}
        </span>
      ),
    },
    {
      key: 'vigencia',
      header: 'Vigencia',
      width: '165px',
      render: (d) => (
        <div className="space-y-1">
          <AppChip tone={d.vigente ? 'success' : 'neutral'}>
            {d.vigente ? 'Vigente' : 'Vencida'}
          </AppChip>
          <p className="text-[11px] text-[var(--color-muted)] tabular-nums">
            {formatFechaCorta(d.vigencia_desde)} –{' '}
            {formatFechaCorta(d.vigencia_hasta)}
          </p>
        </div>
      ),
    },
    {
      key: 'acciones',
      header: 'Acciones',
      width: '90px',
      align: 'right',
      render: (d) => (
        <button
          type="button"
          onClick={() => abrirEditar(d)}
          className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
        >
          Editar
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Aviso obligatorio W06 */}
      <div className="flex items-center gap-3 rounded-2xl border border-[#CBE2CD] bg-[var(--color-primary-soft)] px-5 py-3.5 text-xs text-[var(--color-primary-dark)]">
        <Info className="h-4 w-4 shrink-0" />
        <p className="font-medium">
          La app móvil solo calcula recomendaciones con las dosis cargadas aquí y
          que se encuentren vigentes. Toda dosis requiere fuente técnica oficial.
        </p>
      </div>

      {/* Filtros y botón */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--color-muted)]" />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar producto o fuente..."
              className={`${INPUT_BASE_CLASS} pl-9`}
            />
          </div>

          <select
            aria-label="Filtrar por cultivo"
            value={cultivo}
            onChange={(e) => setCultivo(e.target.value)}
            className={`${INPUT_BASE_CLASS} !w-44`}
          >
            <option value="todos">Todos los cultivos</option>
            <option value="Cacao">Cacao</option>
            <option value="Plátano">Plátano</option>
          </select>
        </div>

        <AppButton variant="primario" onClick={abrirNuevo}>
          <Plus className="h-4 w-4" />
          <span>Registrar dosis</span>
        </AppButton>
      </div>

      <DataTable
        columns={columns}
        rows={items}
        rowKey={(d) => d.id}
        loading={loading}
        error={error}
        onRetry={cargar}
        emptyTitle="No hay dosis registradas para este filtro"
        emptyDescription="Registra una dosis respaldada por ICA, Fedecacao o AGROSAVIA."
        emptyAction={
          <AppButton variant="primario" size="sm" onClick={abrirNuevo}>
            Registrar primera dosis
          </AppButton>
        }
      />

      <ModalFormulario
        abierto={modalAbierto}
        titulo={editingId ? 'Editar dosis oficial' : 'Registrar nueva dosis'}
        subtitulo="Fuente técnica obligatoria y vigencia coherente (hasta ≥ desde)."
        onCerrar={() => setModalAbierto(false)}
        onSubmit={handleSubmit}
        submitLabel={editingId ? 'Guardar cambios' : 'Crear dosis'}
        loading={saving}
        error={formError}
      >
        <CampoFormulario label="Producto comercial" htmlFor="dos-prod" required>
          <input
            id="dos-prod"
            required
            value={form.producto}
            onChange={(e) => setForm({ ...form, producto: e.target.value })}
            className={INPUT_BASE_CLASS}
            placeholder="Ej: Oxicloruro de Cobre 50% WP"
          />
        </CampoFormulario>

        <CampoFormulario label="Ingrediente activo" htmlFor="dos-ing">
          <input
            id="dos-ing"
            value={form.ingrediente_activo}
            onChange={(e) =>
              setForm({ ...form, ingrediente_activo: e.target.value })
            }
            className={INPUT_BASE_CLASS}
            placeholder="Ej: Oxicloruro de Cobre"
          />
        </CampoFormulario>

        <div className="grid grid-cols-2 gap-3">
          <CampoFormulario label="Cultivo" htmlFor="dos-cul" required>
            <select
              id="dos-cul"
              value={form.cultivo}
              onChange={(e) =>
                setForm({ ...form, cultivo: e.target.value as Cultivo })
              }
              className={INPUT_BASE_CLASS}
            >
              <option value="Cacao">Cacao</option>
              <option value="Plátano">Plátano</option>
            </select>
          </CampoFormulario>
          <CampoFormulario label="Enfermedad" htmlFor="dos-enf" required>
            <select
              id="dos-enf"
              value={form.enfermedad}
              onChange={(e) =>
                setForm({
                  ...form,
                  enfermedad: e.target.value as EnfermedadNombre,
                })
              }
              className={INPUT_BASE_CLASS}
            >
              <option value="Moniliasis">Moniliasis</option>
              <option value="Sigatoka negra">Sigatoka negra</option>
            </select>
          </CampoFormulario>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <CampoFormulario label="Dosis" htmlFor="dos-val" required>
            <input
              id="dos-val"
              required
              value={form.dosis}
              onChange={(e) => setForm({ ...form, dosis: e.target.value })}
              className={INPUT_BASE_CLASS}
              placeholder="Ej: 3.5 - 4.0"
            />
          </CampoFormulario>
          <CampoFormulario label="Unidad" htmlFor="dos-uni" required>
            <input
              id="dos-uni"
              required
              value={form.unidad}
              onChange={(e) => setForm({ ...form, unidad: e.target.value })}
              className={INPUT_BASE_CLASS}
              placeholder="Ej: g/L de agua"
            />
          </CampoFormulario>
        </div>

        <CampoFormulario
          label="Fuente oficial"
          htmlFor="dos-fue"
          required
          hint="Obligatoria para habilitar el cálculo en la app móvil."
        >
          <input
            id="dos-fue"
            required
            value={form.fuente}
            onChange={(e) => setForm({ ...form, fuente: e.target.value })}
            className={INPUT_BASE_CLASS}
            placeholder="Ej: Fedecacao · Guía Técnica 2026 / Registro ICA"
          />
        </CampoFormulario>

        <div className="grid grid-cols-2 gap-3">
          <CampoFormulario label="Vigente desde" htmlFor="dos-desde" required>
            <input
              id="dos-desde"
              type="date"
              required
              value={form.vigencia_desde}
              onChange={(e) =>
                setForm({ ...form, vigencia_desde: e.target.value })
              }
              className={INPUT_BASE_CLASS}
            />
          </CampoFormulario>
          <CampoFormulario label="Vigente hasta" htmlFor="dos-hasta" required>
            <input
              id="dos-hasta"
              type="date"
              required
              value={form.vigencia_hasta}
              onChange={(e) =>
                setForm({ ...form, vigencia_hasta: e.target.value })
              }
              className={INPUT_BASE_CLASS}
            />
          </CampoFormulario>
        </div>
      </ModalFormulario>
    </div>
  );
}
