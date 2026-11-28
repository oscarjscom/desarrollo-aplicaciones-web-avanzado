'use client';

import { borrarToken } from '@/lib/auth-client';

export default function LogoutButton() {
  const salir = () => {
    borrarToken();
    // Recarga completa a propósito: la sesión cambió y el servidor debe volver a leer la cookie
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/login');
  };

  return (
    <button
      type="button"
      onClick={salir}
      className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
    >
      Cerrar sesión
    </button>
  );
}
