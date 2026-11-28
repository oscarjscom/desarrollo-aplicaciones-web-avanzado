// Manejo del token en el navegador. Se guarda en una cookie para que el middleware
// de Next.js pueda leerlo; la seguridad real la aplica el backend en cada petición.
import { TOKEN_COOKIE, TOKEN_MAX_AGE } from './session';

export function guardarToken(token: string) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${TOKEN_COOKIE}=${token}; Path=/; Max-Age=${TOKEN_MAX_AGE}; SameSite=Lax${secure}`;
}

export function leerToken(): string {
  const par = document.cookie.split('; ').find((c) => c.startsWith(`${TOKEN_COOKIE}=`));
  return par ? par.slice(TOKEN_COOKIE.length + 1) : '';
}

export function borrarToken() {
  document.cookie = `${TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}
