
import { userManager } from '../authConfig';

import type {
  Envio,
  EnvioFallback,
  Necesidad,
  NuevoEnvio,
  NuevaNecesidad,
  Donacion,
  NuevaDonacion,
} from '../types';

// ─── URL BASE AWS API GATEWAY ────────────────────────────────

const API_BASE = (
  import.meta.env.VITE_API_GATEWAY_URL ||
  'https://ocgu833ylc.execute-api.us-east-1.amazonaws.com'
).replace(/\/+$/, '');

// ─── TOKEN JWT DE AMAZON COGNITO ─────────────────────────────

async function getAccessToken(): Promise<string | null> {
  try {
    const user = await userManager.getUser();

    if (!user || user.expired) {
      return null;
    }

    return user.access_token;
  } catch {
    return null;
  }
}

// ─── CLIENTE HTTP BASE ───────────────────────────────────────

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const token = await getAccessToken();

  if (!token) {
    throw {
      timestamp: new Date().toISOString(),
      status: 401,
      error: 'Unauthorized',
      message: 'Tu sesión no es válida. Inicia sesión nuevamente.',
      path,
    };
  }

  const headers = new Headers(options?.headers);

  if (options?.body) {
    headers.set('Content-Type', 'application/json');
  }

  headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);

    throw {
      timestamp: body?.timestamp || new Date().toISOString(),
      status: res.status,
      error: body?.error || res.statusText,
      message: body?.message || 'Error inesperado. Intenta nuevamente.',
      path: body?.path || url,
    };
  }

  if (res.status === 204 || res.status === 205) {
    return undefined as T;
  }

  const responseText = await res.text();

  if (!responseText.trim()) {
    return undefined as T;
  }

  return JSON.parse(responseText) as T;
}

// ─── LOGÍSTICA ──────────────────────────────────────────────

export const logisticaApi = {
  getEnvios: (): Promise<Envio[] | EnvioFallback[]> =>
    apiFetch('/api/bff/logistica/envios'),

  crearEnvio: (data: NuevoEnvio): Promise<Envio> =>
    apiFetch('/api/bff/logistica/envios', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  actualizarEstado: (id: number, estado: string): Promise<Envio> =>
    apiFetch(`/api/bff/logistica/envios/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),
};

// ─── NECESIDADES ────────────────────────────────────────────

export const necesidadesApi = {
  getNecesidades: (): Promise<Necesidad[]> =>
    apiFetch('/api/bff/necesidades'),

  crearNecesidad: (data: NuevaNecesidad): Promise<Necesidad> =>
    apiFetch('/api/bff/necesidades', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  atenderNecesidad: (id: number): Promise<{ id: number; estado: string }> =>
    apiFetch(`/api/bff/necesidades/${id}/atender`, {
      method: 'PATCH',
    }),
};

// ─── DONACIONES ─────────────────────────────────────────────

export const donacionesApi = {
  listarDonaciones: (): Promise<Donacion[]> =>
    apiFetch('/api/bff/donaciones'),

  crearDonacion: (data: NuevaDonacion): Promise<Donacion> =>
    apiFetch('/api/bff/donaciones', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  completarDonacion: (id: number): Promise<{ id: number; estado: string }> =>
    apiFetch(`/api/bff/donaciones/${id}/completar`, {
      method: 'PATCH',
    }),
};
