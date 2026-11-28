import type { Metadata } from 'next';
import RegisterForm from './RegisterForm';

export const metadata: Metadata = { title: 'Crear cuenta · ProductStore' };

export default function RegisterPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Crear cuenta</h1>
        <p className="mb-6 text-sm text-gray-600">Las cuentas nuevas tienen el rol Cliente.</p>
        <RegisterForm />
      </div>
    </div>
  );
}
