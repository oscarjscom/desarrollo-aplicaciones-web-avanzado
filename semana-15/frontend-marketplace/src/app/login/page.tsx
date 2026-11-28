import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: 'Iniciar sesión · ProductStore' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Iniciar sesión</h1>
        <LoginForm
          destino={typeof next === 'string' ? next : undefined}
          avisoInicial={error === 'servidor' ? 'No se pudo contactar al servidor. Intenta de nuevo en un momento.' : undefined}
        />
      </div>
    </div>
  );
}
