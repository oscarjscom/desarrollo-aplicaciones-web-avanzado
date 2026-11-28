// Peticiones a la API desde los componentes del servidor, con el token de la cookie.
import { cache } from 'react';
import { cookies } from 'next/headers';
import { ApiResponse } from '@/types/product';
import { API_URL } from './api';
import { TOKEN_COOKIE, SessionUser } from './session';

export async function apiServidor<T>(ruta: string): Promise<{ status: number; data: T | null }> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;

  try {
    const res = await fetch(`${API_URL}${ruta}`, {
      cache: 'no-store',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const body: ApiResponse<T> = await res.json();
    return { status: res.status, data: res.ok && body.success ? body.data : null };
  } catch (error) {
    console.error(`Error al consultar ${ruta}:`, error);
    return { status: 503, data: null };
  }
}

// Usuario de la sesión actual (una sola consulta por petición)
export const obtenerSesion = cache(async (): Promise<SessionUser | null> => {
  if (!(await cookies()).get(TOKEN_COOKIE)) return null;
  return (await apiServidor<SessionUser>('/auth/me')).data;
});
