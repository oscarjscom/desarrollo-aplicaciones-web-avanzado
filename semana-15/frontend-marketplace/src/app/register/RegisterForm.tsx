'use client';

import { useState } from 'react';
import Link from 'next/link';
import Campo from '@/components/Campo';
import { API_URL } from '@/lib/api';
import { guardarToken } from '@/lib/auth-client';
import { ApiResponse } from '@/types/product';

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORM_VACIO = { nombre: '', email: '', password: '', confirmacion: '' };

// Las mismas reglas que aplica el backend
function validar(form: typeof FORM_VACIO) {
  const errores: Record<string, string> = {};
  const nombre = form.nombre.trim();
  if (nombre.length < 2 || nombre.length > 80) errores.nombre = 'El nombre debe tener entre 2 y 80 caracteres';
  if (!CORREO.test(form.email.trim())) errores.email = 'Escribe un correo válido';
  if (form.password.length < 8 || form.password.length > 72) {
    errores.password = 'La contraseña debe tener entre 8 y 72 caracteres';
  } else if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
    errores.password = 'La contraseña debe incluir letras y números';
  }
  if (form.confirmacion !== form.password) errores.confirmacion = 'Las contraseñas no coinciden';
  return errores;
}

export default function RegisterForm() {
  const [form, setForm] = useState(FORM_VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo: keyof typeof FORM_VACIO) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [campo]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAviso('');
    const nuevos = validar(form);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setEnviando(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: form.nombre.trim(), email: form.email.trim(), password: form.password }),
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
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/');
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
      <Campo id="nombre" etiqueta="Nombre" type="text" autoComplete="name" minLength={2} maxLength={80} required
        value={form.nombre} onChange={cambiar('nombre')} error={errores.nombre} />
      <Campo id="email" etiqueta="Correo" type="email" autoComplete="email" maxLength={120} required
        value={form.email} onChange={cambiar('email')} error={errores.email} />
      <Campo id="password" etiqueta="Contraseña" type="password" autoComplete="new-password" minLength={8} maxLength={72} required
        value={form.password} onChange={cambiar('password')} error={errores.password} />
      <Campo id="confirmacion" etiqueta="Repite la contraseña" type="password" autoComplete="new-password" maxLength={72} required
        value={form.confirmacion} onChange={cambiar('confirmacion')} error={errores.confirmacion} />
      <button type="submit" disabled={enviando}
        className="w-full bg-gray-900 text-white py-2 rounded-md hover:bg-gray-800 transition-colors disabled:opacity-60">
        {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
      <p className="text-center text-sm text-gray-600">
        ¿Ya tienes cuenta? <Link href="/login" className="font-medium text-gray-900 underline">Inicia sesión</Link>
      </p>
    </form>
  );
}
