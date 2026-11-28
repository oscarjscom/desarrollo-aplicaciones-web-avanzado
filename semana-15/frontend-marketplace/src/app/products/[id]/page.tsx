import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import ProductImage from '@/components/ProductImage';
import { apiServidor } from '@/lib/auth-server';
import { Product } from '@/types/product';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { status, data: product } = await apiServidor<Product>(`/products/${encodeURIComponent(id)}`);

  if (status === 401) redirect('/login');
  if (status === 400 || status === 404) notFound();
  if (!product) {
    return (
      <p className="max-w-4xl mx-auto px-4 py-12 text-red-700">
        No se pudo cargar el producto. Intenta de nuevo en un momento.
      </p>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        href="/"
        className="inline-block mb-6 text-gray-600 hover:text-gray-900 transition-colors"
      >
        ← Volver a productos
      </Link>

      <div className="overflow-hidden bg-white border border-gray-200 rounded-lg">
        <ProductImage src={product.imageUrl} alt={product.nombre} className="aspect-video" />
        <div className="p-8">
          {product.category && (
            <Link
              href={`/?category=${product.category.id}`}
              className="mb-3 inline-block rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 hover:bg-gray-200"
            >
              {product.category.nombre}
            </Link>
          )}
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {product.nombre}
          </h1>

          <div className="text-3xl font-bold text-gray-900 mb-6">
            S/ {Number(product.precio).toFixed(2)}
          </div>

          {product.descripcion && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Descripción
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {product.descripcion}
              </p>
            </div>
          )}

          <div className="pt-6 border-t border-gray-200 text-sm text-gray-500">
            ID del producto: {product.id}
          </div>
        </div>
      </div>
    </div>
  );
}
