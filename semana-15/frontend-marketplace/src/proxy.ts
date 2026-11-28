// Middleware de rutas según el rol (desde Next.js 16 el archivo se llama proxy.ts).
//
//   Rol       Páginas
//   CUSTOMER  "/", "/products/[id]"
//   ADMIN     "/", "/products/[id]", "/admin"
//
// El token se valida contra el backend (/auth/me), así el frontend no necesita
// conocer el secreto con el que se firma.
import { NextResponse, type NextRequest } from 'next/server';
import { API_URL } from '@/lib/api';
import { TOKEN_COOKIE, type Rol, type SessionUser } from '@/lib/session';

const SIN_SESION = ['/login', '/register'];

function rolesPermitidos(ruta: string): Rol[] {
  if (ruta === '/admin' || ruta.startsWith('/admin/')) return ['ADMIN'];
  return ['CUSTOMER', 'ADMIN'];
}

async function consultarSesion(token: string): Promise<SessionUser | null | 'sin-servidor'> {
  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) return null;
    if (!res.ok) return 'sin-servidor';
    return (await res.json()).data;
  } catch {
    return 'sin-servidor';
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const sesion = token ? await consultarSesion(token) : null;
  const user = sesion === 'sin-servidor' ? null : sesion;

  // Login y registro: con sesión iniciada no tiene sentido mostrarlos
  if (SIN_SESION.includes(pathname)) {
    return user ? NextResponse.redirect(new URL('/', request.url)) : NextResponse.next();
  }

  if (!user) {
    const login = new URL('/login', request.url);
    if (pathname !== '/') login.searchParams.set('next', pathname + search);
    if (sesion === 'sin-servidor') login.searchParams.set('error', 'servidor');
    const respuesta = NextResponse.redirect(login);
    // Un token vencido o inválido se borra; si el servidor no responde, se conserva
    if (token && sesion === null) respuesta.cookies.delete(TOKEN_COOKIE);
    return respuesta;
  }

  if (!rolesPermitidos(pathname).includes(user.rol)) {
    return NextResponse.redirect(new URL('/?denegado=1', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/products/:path*', '/admin/:path*', '/login', '/register'],
};
