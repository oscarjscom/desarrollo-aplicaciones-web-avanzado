'use client';

import { useState } from 'react';
import Link from 'next/link';
import Campo from '@/components/Campo';
import { API_URL } from '@/lib/api';
import { guardarToken } from '@/lib/auth-client';
import { destinoSeguro } from '@/lib/session';
import { ApiResponse } from '@/types/product';

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm({ destino, avisoInicial }: { destino?: string; avisoInicial?: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState(avisoInicial ?? '');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAviso('');

    // Validación en el navegador; el backend vuelve a validar
    const nuevos: Record<string, string> = {};
    if (!CORREO.test(email.trim())) nuevos.email = 'Escribe un correo válido';
    if (!password) nuevos.password = 'Escribe tu contraseña';
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setEnviando(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data: ApiResponse<{ token: string } | null> = await res.json();
      if (!res.ok || !data.data) {
        setErrores(data.errors ?? {});
        setAviso(data.message);
        setEnviando(false);
        return;
      }
      guardarToken(data.data.token);
      // Recarga completa a propósito: la sesión cambió y el servidor debe volver a leer la cookie
      window.location.assign(destinoSeguro(destino));
    } catch (error) {
      console.error('Error:', error);
      setAviso('No se pudo conectar con el servidor. Intenta de nuevo en un momento.');
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {aviso && (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {aviso}
        </p>
      )}
      <Campo id="email" etiqueta="Correo" type="email" autoComplete="username" maxLength={120} required
        value={email} onChange={(e) => setEmail(e.target.value)} error={errores.email} />
      <Campo id="password" etiqueta="Contraseña" type="password" autoComplete="current-password" maxLength={72} required
        value={password} onChange={(e) => setPassword(e.target.value)} error={errores.password} />
      <button type="submit" disabled={enviando}
        className="w-full bg-gray-900 text-white py-2 rounded-md hover:bg-gray-800 transition-colors disabled:opacity-60">
        {enviando ? 'Ingresando…' : 'Ingresar'}
      </button>
      <p className="text-center text-sm text-gray-600">
        ¿No tienes cuenta? <Link href="/register" className="font-medium text-gray-900 underline">Regístrate</Link>
      </p>
    </form>
  );
}
