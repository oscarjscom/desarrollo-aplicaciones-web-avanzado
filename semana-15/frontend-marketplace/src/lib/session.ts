// Datos de la sesión compartidos entre el navegador, el servidor y el middleware.
export type Rol = 'ADMIN' | 'CUSTOMER';

export interface SessionUser {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
}

export const TOKEN_COOKIE = 'token';
export const TOKEN_MAX_AGE = 2 * 60 * 60; // igual que la vigencia del JWT

export const NOMBRE_ROL: Record<Rol, string> = {
  ADMIN: 'Administrador',
  CUSTOMER: 'Cliente',
};

// Solo se vuelve a rutas de la propia aplicación (evita redirecciones a otros sitios)
export function destinoSeguro(destino?: string | null): string {
  return destino && /^\/(?![/\\])/.test(destino) ? destino : '/';
}
