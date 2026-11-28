import Link from 'next/link';
import LogoutButton from './LogoutButton';
import { obtenerSesion } from '@/lib/auth-server';
import { NOMBRE_ROL } from '@/lib/session';

const ENLACE = 'text-gray-600 hover:text-gray-900 transition-colors';

export default async function Navbar() {
  const user = await obtenerSesion();

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 min-h-16 py-3 items-center">
          <Link href="/" className="text-xl font-semibold text-gray-900">
            ProductStore
          </Link>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {user ? (
              <>
                <Link href="/" className={ENLACE}>Productos</Link>
                {user.rol === 'ADMIN' && (
                  <Link href="/admin" className={ENLACE}>Admin</Link>
                )}
                <span className="text-sm text-gray-700">
                  {user.nombre}
                  <span className="ml-2 rounded-full bg-gray-900 px-2 py-0.5 text-xs text-white">
                    {NOMBRE_ROL[user.rol]}
                  </span>
                </span>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/login" className={ENLACE}>Iniciar sesión</Link>
                <Link href="/register" className={ENLACE}>Crear cuenta</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
