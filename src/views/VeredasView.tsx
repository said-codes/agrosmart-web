import { Plus } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { formatApiError } from '../api/client';
import { veredasApi } from '../api/recursos';
import { AppButton } from '../components/AppButton';
import { AppChip } from '../components/AppChip';
import { CampoFormulario, INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { DataTable, type TableColumn } from '../components/DataTable';
import { ModalFormulario } from '../components/ModalFormulario';
import { useAuth } from '../stores/AuthContext';
import { useToast } from '../stores/ToastContext';
import type { VeredaContacto } from '../types/api';
import { formatNumero } from '../utils/formatters';

export function VeredasView() {
  const { hasRole } = useAuth();
  const { notifySuccess, notifyApiError } = useToast();
  const esAdmin = hasRole('admin');

  const [items, setItems] = useState<VeredaContacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editing, setEditing] = useState<VeredaContacto | null>(null);
  const [nombre, setNombre] = useState('');
  const [ubicacionAprox, setUbicacionAprox] = useState('');
  const [productoresActivos, setProductoresActivos] = useState(0);
  const [contacto, setContacto] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [horario, setHorario] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await veredasApi.listar();
      setItems(list);
    } catch (err) {
      const e = formatApiError(err);
      setError(`[${e.codigo}] ${e.mensaje}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const abrirNueva = () => {
    setEditing(null);
    setNombre('');
    setUbicacionAprox('');
    setProductoresActivos(0);
    setContacto('');
    setWhatsapp('');
    setHorario('');
    setFormError(null);
    setModalAbierto(true);
  };

  const abrirEditar = (v: VeredaContacto) => {
    setEditing(v);
    setNombre(v.nombre);
    setUbicacionAprox(v.ubicacion_aprox);
    setProductoresActivos(v.productores_activos);
    setContacto(v.contacto_tecnico || '');
    setWhatsapp(v.whatsapp_tecnico || '');
    setHorario(v.horario_atencion || '');
    setFormError(null);
    setModalAbierto(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      if (editing) {
        await veredasApi.actualizar(editing.id, {
          ubicacion_aprox: ubicacionAprox,
          contacto_tecnico: contacto,
          whatsapp_tecnico: whatsapp,
          horario_atencion: horario,
        });
        notifySuccess(
          'Contacto actualizado',
          `${editing.nombre} sincronizada con la app móvil.`,
        );
      } else {
        await veredasApi.crear({
          nombre,
          ubicacion_aprox: ubicacionAprox,
          productores_activos: productoresActivos,
          contacto_tecnico: contacto,
          whatsapp_tecnico: whatsapp,
          horario_atencion: horario,
        });
        notifySuccess('Vereda creada', `${nombre} agregada al directorio.`);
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

  const columns: TableColumn<VeredaContacto>[] = [
    {
      key: 'nombre',
      header: 'Vereda',
      render: (v) => (
        <div>
          <p className="text-sm font-semibold text-[var(--color-ink)]">
            {v.nombre}
          </p>
          <p className="text-xs text-[var(--color-muted)]">{v.ubicacion_aprox}</p>
        </div>
      ),
    },
    {
      key: 'productores',
      header: 'Productores',
      align: 'right',
      width: '105px',
      render: (v) => (
        <span className="tabular-nums font-medium">
          {formatNumero(v.productores_activos)}
        </span>
      ),
    },
    {
      key: 'casos',
      header: 'Casos 30d',
      align: 'right',
      width: '95px',
      render: (v) => (
        <span className="tabular-nums font-semibold">
          {formatNumero(v.casos_30d)}
        </span>
      ),
    },
    {
      key: 'contacto',
      header: 'Contacto técnico',
      render: (v) =>
        v.contacto_tecnico ? (
          <span className="text-sm text-[var(--color-ink)]">
            {v.contacto_tecnico}
          </span>
        ) : (
          <AppChip tone="warn">Por asignar</AppChip>
        ),
    },
    {
      key: 'whatsapp',
      header: 'WhatsApp',
      width: '145px',
      render: (v) =>
        v.whatsapp_tecnico ? (
          <span className="text-xs tabular-nums text-[var(--color-ink)]">
            {v.whatsapp_tecnico}
          </span>
        ) : (
          <AppChip tone="warn">Por asignar</AppChip>
        ),
    },
    {
      key: 'horario',
      header: 'Horario',
      render: (v) =>
        v.horario_atencion ? (
          <span className="text-xs text-[var(--color-muted)]">
            {v.horario_atencion}
          </span>
        ) : (
          <AppChip tone="warn">Por asignar</AppChip>
        ),
    },
    {
      key: 'acciones',
      header: 'Acciones',
      width: '95px',
      align: 'right',
      render: (v) => (
        <button
          type="button"
          onClick={() => abrirEditar(v)}
          className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
        >
          Editar
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-4">
        <div className="text-xs text-[var(--color-muted)]">
          <p className="font-medium text-[var(--color-ink)]">
            Sincronización con la app móvil [EJEMPLO – por validar]
          </p>
          <p className="mt-0.5">
            El contacto técnico y WhatsApp cargados aquí se muestran a los
            productores de cada vereda (o «Por asignar» si faltan).
          </p>
        </div>

        {esAdmin && (
          <AppButton variant="primario" onClick={abrirNueva}>
            <Plus className="h-4 w-4" />
            <span>Nueva vereda</span>
          </AppButton>
        )}
      </div>

      <DataTable
        columns={columns}
        rows={items}
        rowKey={(v) => v.id}
        loading={loading}
        error={error}
        onRetry={cargar}
        emptyTitle="No hay veredas registradas"
        emptyDescription="Solo un administrador puede crear nuevas veredas."
      />

      <ModalFormulario
        abierto={modalAbierto}
        titulo={
          editing
            ? `Editar contacto · ${editing.nombre}`
            : 'Registrar nueva vereda'
        }
        subtitulo="Los cambios se reflejan en la sección de ayuda de la app móvil."
        onCerrar={() => setModalAbierto(false)}
        onSubmit={handleSubmit}
        submitLabel={editing ? 'Guardar contacto' : 'Crear vereda'}
        loading={saving}
        error={formError}
      >
        {!editing && (
          <>
            <CampoFormulario label="Nombre de la vereda" htmlFor="ver-nom" required>
              <input
                id="ver-nom"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className={INPUT_BASE_CLASS}
                placeholder="Ej: La Raya"
              />
            </CampoFormulario>

            <CampoFormulario label="Productores estimados" htmlFor="ver-prod">
              <input
                id="ver-prod"
                type="number"
                min={0}
                value={productoresActivos}
                onChange={(e) => setProductoresActivos(Number(e.target.value))}
                className={INPUT_BASE_CLASS}
              />
            </CampoFormulario>
          </>
        )}

        <CampoFormulario
          label="Ubicación aproximada (sin coordenadas privadas)"
          htmlFor="ver-ubi"
          required
        >
          <input
            id="ver-ubi"
            required
            value={ubicacionAprox}
            onChange={(e) => setUbicacionAprox(e.target.value)}
            className={INPUT_BASE_CLASS}
            placeholder="Ej: Zona nororiental · Piedemonte Perijá"
          />
        </CampoFormulario>

        <CampoFormulario
          label="Contacto técnico asignado"
          htmlFor="ver-con"
          hint="Si queda vacío se mostrará el chip «Por asignar»."
        >
          <input
            id="ver-con"
            value={contacto}
            onChange={(e) => setContacto(e.target.value)}
            className={INPUT_BASE_CLASS}
            placeholder="Ej: Téc. Mateo Villalobos"
          />
        </CampoFormulario>

        <div className="grid grid-cols-2 gap-3">
          <CampoFormulario label="WhatsApp institucional" htmlFor="ver-wa">
            <input
              id="ver-wa"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className={INPUT_BASE_CLASS}
              placeholder="+57 315 000 1024"
            />
          </CampoFormulario>
          <CampoFormulario label="Horario de atención" htmlFor="ver-hor">
            <input
              id="ver-hor"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className={INPUT_BASE_CLASS}
              placeholder="Lun–Vie 07:00–16:00"
            />
          </CampoFormulario>
        </div>
      </ModalFormulario>
    </div>
  );
}
