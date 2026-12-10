import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiError, LoginResponse } from '../types/api';

const STORAGE_KEY = 'agrosmart_session_v1';

export interface StoredSession {
  access_token: string;
  refresh_token: string;
  usuario: LoginResponse['usuario'];
}

export function getStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}

export function setStoredSession(session: StoredSession | null): void {
  if (!session) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }
}

let unauthorizedHandler: (() => void) | null = null;
export function registerUnauthorizedHandler(fn: () => void) {
  unauthorizedHandler = fn;
}

export const apiClient = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const session = getStoredSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function renewAccessToken(): Promise<string | null> {
  const session = getStoredSession();
  if (!session?.refresh_token) return null;

  try {
    const res = await axios.post<LoginResponse>('/api/v1/auth/refresh', {
      refresh_token: session.refresh_token,
    });
    const nextSession: StoredSession = {
      access_token: res.data.access_token,
      refresh_token: res.data.refresh_token,
      usuario: res.data.usuario,
    };
    setStoredSession(nextSession);
    return nextSession.access_token;
  } catch {
    setStoredSession(null);
    return null;
  }
}

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const original = error.config as RetryableConfig | undefined;
    const isAuthRoute =
      original?.url?.includes('/auth/login') ||
      original?.url?.includes('/auth/refresh');

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthRoute
    ) {
      original._retry = true;
      if (!refreshPromise) {
        refreshPromise = renewAccessToken().finally(() => {
          refreshPromise = null;
        });
      }
      const newToken = await refreshPromise;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original);
      }
      if (unauthorizedHandler) unauthorizedHandler();
    }

    return Promise.reject(error);
  },
);

export function formatApiError(err: unknown): ApiError {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as Partial<ApiError> | undefined;
    if (data && data.codigo && data.mensaje) {
      return {
        codigo: data.codigo,
        mensaje: data.mensaje,
        detalle: data.detalle,
      };
    }
    return {
      codigo: err.code || 'ERROR_RED',
      mensaje:
        err.message === 'Network Error'
          ? 'Sin conexión con el servidor.'
          : 'Ocurrió un error al comunicarse con el servidor.',
    };
  }
  if (err instanceof Error) {
    return { codigo: 'ERROR_APLICACION', mensaje: err.message };
  }
  return { codigo: 'ERROR_DESCONOCIDO', mensaje: 'Error inesperado.' };
}
