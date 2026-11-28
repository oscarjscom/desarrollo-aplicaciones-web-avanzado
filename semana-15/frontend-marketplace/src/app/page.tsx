import Link from 'next/link';
import { redirect } from 'next/navigation';
import ProductImage from '@/components/ProductImage';
import { apiServidor } from '@/lib/auth-server';
import { Category, Product } from '@/types/product';

// La página consulta la API en cada visita (no se genera al compilar)
export const dynamic = 'force-dynamic';

const chip = (activo: boolean) =>
  `rounded-full border px-4 py-1.5 text-sm transition-colors ${
    activo ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-gray-900'
  }`;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[]; denegado?: string }>;
}) {
  const { category, denegado } = await searchParams;
  const seleccionada = typeof category === 'string' && /^[1-9][0-9]*$/.test(category) ? category : '';

  const [categorias, productos] = await Promise.all([
    apiServidor<Category[]>('/categories'),
    apiServidor<Product[]>(seleccionada ? `/products?category=${seleccionada}` : '/products'),
  ]);

  if (productos.status === 401) redirect('/login');
  const products = productos.data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Productos</h1>

      {denegado && (
        <p role="alert" className="mb-6 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Tu rol no tiene permiso para entrar a la administración.
        </p>
      )}

      {/* Filtro por categorías */}
      <nav aria-label="Categorías" className="mb-8 flex flex-wrap gap-2">
        <Link href="/" className={chip(!seleccionada)}>Todas</Link>
        {categorias.data?.map((c) => (
          <Link key={c.id} href={`/?category=${c.id}`} className={chip(seleccionada === String(c.id))}>
            {c.nombre}
          </Link>
        ))}
      </nav>

      {!products ? (
        <div className="text-center py-12 bg-white rounded-lg border border-red-200">
          <p className="text-red-700">No se pudieron cargar los productos. Intenta de nuevo en un momento.</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">No hay productos disponibles</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="flex flex-col overflow-hidden bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow"
            >
              <ProductImage src={product.imageUrl} alt={product.nombre} className="aspect-4/3" />
              <div className="p-5">
                {product.category && (
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">{product.category.nombre}</p>
                )}
                <h2 className="text-lg font-semibold text-gray-900 mb-2">{product.nombre}</h2>
                <p className="text-2xl font-bold text-gray-900 mb-2">S/ {Number(product.precio).toFixed(2)}</p>
                {product.descripcion && (
                  <p className="text-gray-600 text-sm line-clamp-2">{product.descripcion}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
