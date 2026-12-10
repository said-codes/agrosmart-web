import { Lock, Mail, Sprout } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatApiError } from '../api/client';
import { AppButton } from '../components/AppButton';
import { CampoFormulario, INPUT_BASE_CLASS } from '../components/CampoFormulario';
import { useAuth } from '../stores/AuthContext';
import type { ApiError } from '../types/api';

interface LoginViewProps {
  onSuccess: () => void;
}

export function LoginView({ onSuccess }: LoginViewProps) {
  const { login } = useAuth();
  const [correo, setCorreo] = useState('tecnico@agrosmart.co');
  const [password, setPassword] = useState('Curumani2026!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(correo, password);
      onSuccess();
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[var(--color-bg)]">
      {/* Panel verde de marca a la izquierda */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden bg-[var(--color-primary-dark)] p-12 text-white">
        <img
          src="/src/assets/images/curumani_agro_hero_1796941591896.jpg"
          alt="Cultivos de cacao y plátano en Curumaní, Cesar"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#112E1B] via-[#1B4D2E]/80 to-[#14261B]/85" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]">
            <Sprout className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">
              AgroSmart Curumaní
            </p>
            <p className="text-xs text-[#C7DFCD]">
              Sistema Técnico Fitosanitario
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-5">
          <h2 className="text-3xl font-bold leading-tight tracking-tight [text-wrap:balance]">
            Vigilancia oportuna para cacao y plátano en nuestras veredas.
          </h2>
          <p className="text-sm leading-relaxed text-[#D7E9DC]">
            Centraliza la revisión técnica de reportes de la app móvil, las
            dosis oficiales por cultivo, las guías sanitarias y los umbrales
            agroclimáticos de riesgo para Moniliasis y Sigatoka negra.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/15 text-xs text-[#D7E9DC]">
            <div>
              <p className="font-semibold text-white">Cobertura veredal</p>
              <p className="mt-0.5 opacity-90">
                Agregación territorial sin datos personales
              </p>
            </div>
            <div>
              <p className="font-semibold text-white">Fuente única oficial</p>
              <p className="mt-0.5 opacity-90">
                Catálogo sincronizado con la app móvil
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#A8C9B2]">
          Curumaní, Cesar · Colombia
        </p>
      </div>

      {/* Tarjeta de acceso a la derecha */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-8">
          <div className="flex items-center gap-2.5 lg:hidden mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <span className="text-base font-bold text-[var(--color-ink)]">
              AgroSmart Curumaní
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Acceso al panel técnico
          </h1>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">
            Ingresa con tu cuenta de técnico o administrador.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-[#F8C6C6] bg-[var(--color-danger-soft)] p-3.5 text-xs text-[var(--color-danger)]"
            >
              <p className="font-semibold">
                [{error.codigo}] {error.mensaje}
              </p>
              {error.detalle && <p className="mt-1 opacity-90">{error.detalle}</p>}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <CampoFormulario label="Correo institucional" htmlFor="login-email" required>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--color-muted)]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className={`${INPUT_BASE_CLASS} pl-9`}
                  placeholder="nombre@agrosmart.co"
                />
              </div>
            </CampoFormulario>

            <CampoFormulario label="Contraseña" htmlFor="login-password" required>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--color-muted)]" />
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${INPUT_BASE_CLASS} pl-9`}
                  placeholder="••••••••"
                />
              </div>
            </CampoFormulario>

            <AppButton
              type="submit"
              variant="primario"
              loading={loading}
              className="w-full"
            >
              {loading ? 'Verificando acceso...' : 'Ingresar al panel'}
            </AppButton>
          </form>

          {/* Credenciales de demostración marcadas como [EJEMPLO – por validar] */}
          <div className="mt-6 rounded-xl border border-[var(--color-line)] bg-[var(--color-bg)] p-4">
            <p className="text-[11px] font-semibold text-[var(--color-ink)]">
              Cuentas de demostración [EJEMPLO – por validar]
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setCorreo('tecnico@agrosmart.co');
                  setPassword('Curumani2026!');
                  setError(null);
                }}
                className="rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-left text-xs hover:border-[var(--color-primary)] transition-colors cursor-pointer"
              >
                <span className="block font-semibold text-[var(--color-ink)]">
                  Técnico
                </span>
                <span className="block text-[11px] text-[var(--color-muted)] truncate">
                  tecnico@agrosmart.co
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCorreo('admin@agrosmart.co');
                  setPassword('AdminCurumani2026!');
                  setError(null);
                }}
                className="rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-left text-xs hover:border-[var(--color-primary)] transition-colors cursor-pointer"
              >
                <span className="block font-semibold text-[var(--color-ink)]">
                  Administrador
                </span>
                <span className="block text-[11px] text-[var(--color-muted)] truncate">
                  admin@agrosmart.co
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
