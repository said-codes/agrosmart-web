import { Plus, Search, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { formatApiError } from '../api/client';
import { usuariosApi } from '../api/recursos';
import { AppButton } from '../components/AppButton';
import { AppChip } from '../components/AppChip';
import { CampoFormulario, INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { DataTable, type TableColumn } from '../components/DataTable';
import { ModalFormulario } from '../components/ModalFormulario';
import { useAuth } from '../stores/AuthContext';
import { useToast } from '../stores/ToastContext';
import type { RolUsuario, UsuarioGestion } from '../types/api';
import { formatFechaCorta, formatNumero } from '../utils/formatters';

export function UsuariosView() {
  const { user, hasRole } = useAuth();
  const { notifySuccess, notifyApiError } = useToast();
  const esAdmin = hasRole('admin');

  const [tipo, setTipo] = useState<'productor' | 'personal'>('productor');
  const [busqueda, setBusqueda] = useState('');
  const [items, setItems] = useState<UsuarioGestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<RolUsuario>('tecnico');
  const [veredaAsignada, setVeredaAsignada] = useState('San Sebastián');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await usuariosApi.listar({ tipo, q: busqueda });
      setItems(res.items);
    } catch (err) {
      const e = formatApiError(err);
      setError(`[${e.codigo}] ${e.mensaje}`);
    } finally {
      setLoading(false);
    }
  }, [tipo, busqueda]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleToggleEstado = async (u: UsuarioGestion) => {
    setTogglingId(u.id);
    try {
      await usuariosApi.cambiarEstado(u.id, !u.activo);
      notifySuccess(
        u.activo ? 'Cuenta desactivada' : 'Cuenta activada',
        `${u.nombre} ${!u.activo ? 'puede iniciar sesión nuevamente' : 'no podrá iniciar sesión en la app o panel'}.`,
      );
      await cargar();
    } catch (err) {
      notifyApiError(formatApiError(err));
    } finally {
      setTogglingId(null);
    }
  };

  const handleCrearPersonal = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!nombre.trim() || !correo.trim() || password.length < 8) {
      setFormError(
        'Completa nombre, correo y contraseña de al menos 8 caracteres.',
      );
      return;
    }
    setSaving(true);
    try {
      await usuariosApi.crearPersonal({
        nombre,
        correo,
        password,
        rol,
        vereda_asignada: veredaAsignada,
      });
      notifySuccess('Personal creado', `${nombre} (${rol})`);
      setModalAbierto(false);
      setNombre('');
      setCorreo('');
      setPassword('');
      setTipo('personal');
      await cargar();
    } catch (err) {
      const apiErr = formatApiError(err);
      setFormError(`[${apiErr.codigo}] ${apiErr.mensaje}`);
      notifyApiError(apiErr);
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumn<UsuarioGestion>[] = [
    {
      key: 'nombre',
      header: tipo === 'productor' ? 'Identificador' : 'Nombre y correo',
      render: (u) => (
        <div>
          <p className="text-sm font-semibold text-[var(--color-ink)]">
            {u.nombre}
          </p>
          {u.correo && (
            <p className="text-xs text-[var(--color-muted)]">{u.correo}</p>
          )}
        </div>
      ),
    },
    {
      key: 'vereda',
      header: 'Vereda',
      render: (u) => <span className="text-sm">{u.vereda_nombre}</span>,
    },
    {
      key: 'cultivos',
      header: 'Cultivos / Rol',
      render: (u) => (
        <div className="flex flex-wrap gap-1">
          {u.tipo === 'personal' && u.rol ? (
            <AppChip tone={u.rol === 'admin' ? 'info' : 'success'}>
              {u.rol === 'admin' ? 'Administrador' : 'Técnico'}
            </AppChip>
          ) : (
            u.cultivos.map((c) => (
              <AppChip key={c} tone={c === 'Cacao' ? 'cacao' : 'success'}>
                {c}
              </AppChip>
            ))
          )}
        </div>
      ),
    },
    {
      key: 'registro',
      header: 'Registro',
      width: '115px',
      render: (u) => (
        <span className="text-xs text-[var(--color-muted)] tabular-nums">
          {formatFechaCorta(u.fecha_registro)}
        </span>
      ),
    },
    {
      key: 'ultimo_uso',
      header: 'Último uso',
      width: '115px',
      render: (u) => (
        <span className="text-xs text-[var(--color-muted)] tabular-nums">
          {formatFechaCorta(u.ultimo_uso)}
        </span>
      ),
    },
    {
      key: 'diagnosticos',
      header: 'Diagnósticos',
      align: 'right',
      width: '110px',
      render: (u) => (
        <span className="font-semibold tabular-nums">
          {formatNumero(u.total_diagnosticos)}
        </span>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      width: '105px',
      render: (u) => (
        <AppChip tone={u.activo ? 'success' : 'danger'}>
          {u.activo ? 'Activo' : 'Inactivo'}
        </AppChip>
      ),
    },
    {
      key: 'acciones',
      header: 'Acción',
      width: '115px',
      align: 'right',
      render: (u) => {
        const disabled =
          togglingId === u.id ||
          (u.tipo === 'personal' && (!esAdmin || u.id === user?.id));
        return (
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleToggleEstado(u)}
            className={`text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              u.activo
                ? 'text-[var(--color-danger)] hover:underline'
                : 'text-[var(--color-primary)] hover:underline'
            }`}
          >
            {u.activo ? 'Desactivar' : 'Activar'}
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl border border-[#CBE2CD] bg-[var(--color-primary-soft)] px-5 py-3.5 text-xs text-[var(--color-primary-dark)]">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <p className="font-medium">
          Protección de privacidad: los productores se muestran con código
          asociativo sin números de teléfono, fotografías personales ni
          ubicación GPS de finca. Un usuario desactivado no puede iniciar sesión
          en la app.
        </p>
      </div>

      <div className="agro-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTipo('productor')}
              className={`rounded-[50px] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                tipo === 'productor'
                  ? 'bg-[var(--primary)] text-white border border-[var(--primary)]'
                  : 'bg-[var(--surface)] text-[var(--muted)] border border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              Productores
            </button>
            <button
              type="button"
              onClick={() => setTipo('personal')}
              className={`rounded-[50px] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                tipo === 'personal'
                  ? 'bg-[var(--primary)] text-white border border-[var(--primary)]'
                  : 'bg-[var(--surface)] text-[var(--muted)] border border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              Personal técnico
            </button>
          </div>

          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--muted)]" />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o vereda..."
              className={`${INPUT_BASE_CLASS} pl-10`}
            />
          </div>
        </div>

        {esAdmin && (
          <AppButton variant="primario" onClick={() => setModalAbierto(true)}>
            <Plus className="h-4 w-4" />
            <span>Alta de personal</span>
          </AppButton>
        )}
      </div>

      <DataTable
        columns={columns}
        rows={items}
        rowKey={(u) => u.id}
        loading={loading}
        error={error}
        onRetry={cargar}
        emptyTitle="Sin usuarios encontrados"
        emptyDescription="Ajusta la búsqueda o cambia entre Productores y Personal técnico."
      />

      <ModalFormulario
        abierto={modalAbierto}
        titulo="Registrar nuevo miembro del personal"
        subtitulo="Solo los administradores pueden dar de alta técnicos o administradores."
        onCerrar={() => setModalAbierto(false)}
        onSubmit={handleCrearPersonal}
        submitLabel="Crear cuenta"
        loading={saving}
        error={formError}
      >
        <CampoFormulario label="Nombre completo" htmlFor="per-nom" required>
          <input
            id="per-nom"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className={INPUT_BASE_CLASS}
            placeholder="Ej: Ing. Laura Quintero"
          />
        </CampoFormulario>

        <CampoFormulario label="Correo electrónico" htmlFor="per-cor" required>
          <input
            id="per-cor"
            type="email"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className={INPUT_BASE_CLASS}
            placeholder="laura@agrosmart.co"
          />
        </CampoFormulario>

        <CampoFormulario
          label="Contraseña inicial"
          htmlFor="per-pass"
          required
          hint="Mínimo 8 caracteres."
        >
          <input
            id="per-pass"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={INPUT_BASE_CLASS}
          />
        </CampoFormulario>

        <div className="grid grid-cols-2 gap-3">
          <CampoFormulario label="Rol" htmlFor="per-rol" required>
            <select
              id="per-rol"
              value={rol}
              onChange={(e) => setRol(e.target.value as RolUsuario)}
              className={INPUT_BASE_CLASS}
            >
              <option value="tecnico">Técnico</option>
              <option value="admin">Administrador</option>
            </select>
          </CampoFormulario>

          <CampoFormulario label="Zona asignada" htmlFor="per-ver" required>
            <input
              id="per-ver"
              required
              value={veredaAsignada}
              onChange={(e) => setVeredaAsignada(e.target.value)}
              className={INPUT_BASE_CLASS}
            />
          </CampoFormulario>
        </div>
      </ModalFormulario>
    </div>
  );
}
