'use client';

import { useState, useEffect } from 'react';
import { Category, Product, ApiResponse } from '@/types/product';
import ProductImage from '@/components/ProductImage';
import { CLASE_CAMPO as CAMPO } from '@/components/Campo';
import { API_URL } from '@/lib/api';
import { borrarToken, leerToken } from '@/lib/auth-client';

const FORM_VACIO = { nombre: '', precio: '', descripcion: '', categoryId: '', imageUrl: '' };

// Cada petición lleva el token; si la sesión venció se vuelve al login
async function pedir<T>(ruta: string, opciones: RequestInit = {}) {
  const res = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${leerToken()}` },
  });
  if (res.status === 401) {
    borrarToken();
    // Recarga completa a propósito: la sesión cambió y el servidor debe volver a leer la cookie
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/login?next=/admin');
  }
  const data: ApiResponse<T> = await res.json();
  return { ok: res.ok, data };
}

type Aviso = { tipo: 'ok' | 'error'; texto: string } | null;

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState(FORM_VACIO);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [aviso, setAviso] = useState<Aviso>(null);

  const fetchProducts = async () => {
    try {
      const [productos, categorias] = await Promise.all([
        pedir<Product[]>('/products'),
        pedir<Category[]>('/categories'),
      ]);
      if (productos.ok) setProducts(productos.data.data);
      if (categorias.ok) setCategories(categorias.data.data);
    } catch (error) {
      console.error('Error:', error);
      setAviso({ tipo: 'error', texto: 'No se pudo conectar con el backend' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Carga inicial de la tabla
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validación en el navegador; el backend vuelve a validar
    if (formData.nombre.trim().length < 2) {
      setAviso({ tipo: 'error', texto: 'El nombre debe tener al menos 2 caracteres' });
      return;
    }

    if (!formData.categoryId) {
      setAviso({ tipo: 'error', texto: 'Elige una categoría' });
      return;
    }
    if (formData.imageUrl && !formData.imageUrl.trim().startsWith('https://')) {
      setAviso({ tipo: 'error', texto: 'La dirección de la imagen debe empezar con https://' });
      return;
    }

    const ruta = editingId ? `/products/${editingId}` : '/products';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const { ok, data } = await pedir<Product | null>(ruta, {
        method,
        body: JSON.stringify({
          nombre: formData.nombre.trim(),
          precio: parseFloat(formData.precio),
          descripcion: formData.descripcion.trim(),
          categoryId: Number(formData.categoryId),
          imageUrl: formData.imageUrl.trim(),
        }),
      });
      setAviso({ tipo: ok ? 'ok' : 'error', texto: data.message });

      if (ok) {
        setFormData(FORM_VACIO);
        setEditingId(null);
        fetchProducts();
      }
    } catch (error) {
      console.error('Error:', error);
      setAviso({ tipo: 'error', texto: 'No se pudo conectar con el backend' });
    }
  };

  const handleEdit = (product: Product) => {
    setFormData({
      nombre: product.nombre,
      precio: product.precio.toString(),
      descripcion: product.descripcion || '',
      categoryId: product.categoryId ? String(product.categoryId) : '',
      imageUrl: product.imageUrl || '',
    });
    setEditingId(product.id);
    setAviso(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro?')) return;

    try {
      const { ok, data } = await pedir<null>(`/products/${id}`, { method: 'DELETE' });
      setAviso({ tipo: ok ? 'ok' : 'error', texto: data.message });
      if (ok) fetchProducts();
    } catch (error) {
      console.error('Error:', error);
      setAviso({ tipo: 'error', texto: 'No se pudo conectar con el backend' });
    }
  };

  const handleCancel = () => {
    setFormData(FORM_VACIO);
    setEditingId(null);
    setAviso(null);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center text-gray-500">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Administración de Productos
      </h1>

      {aviso && (
        <p
          role="alert"
          className={`mb-6 rounded-md border px-4 py-3 text-sm ${
            aviso.tipo === 'ok'
              ? 'border-green-300 bg-green-50 text-green-800'
              : 'border-red-300 bg-red-50 text-red-800'
          }`}
        >
          {aviso.texto}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingId ? 'Editar Producto' : 'Crear Producto'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                <input
                  id="nombre"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={formData.nombre}
                  onChange={(e) =>
                    setFormData({ ...formData, nombre: e.target.value })
                  }
                  className={CAMPO}
                />
              </div>

              <div>
                <label htmlFor="precio" className="block text-sm font-medium text-gray-700 mb-1">
                  Precio
                </label>
                <input
                  id="precio"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="99999999.99"
                  required
                  value={formData.precio}
                  onChange={(e) =>
                    setFormData({ ...formData, precio: e.target.value })
                  }
                  className={CAMPO}
                />
              </div>

              <div>
                <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-1">
                  Categoría
                </label>
                <select
                  id="categoryId"
                  required
                  value={formData.categoryId}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                  className={`${CAMPO} bg-white`}
                >
                  <option value="">Elige una categoría</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">
                  Imagen (dirección https)
                </label>
                <input
                  id="imageUrl"
                  type="url"
                  pattern="https://.+"
                  maxLength={500}
                  placeholder="https://images.unsplash.com/…"
                  value={formData.imageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  className={CAMPO}
                />
                {formData.imageUrl.startsWith('https://') && (
                  <ProductImage src={formData.imageUrl} alt="Vista previa" className="mt-2 aspect-video rounded-md" />
                )}
              </div>

              <div>
                <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  id="descripcion"
                  rows={3}
                  maxLength={1000}
                  value={formData.descripcion}
                  onChange={(e) =>
                    setFormData({ ...formData, descripcion: e.target.value })
                  }
                  className={CAMPO}
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-gray-900 text-white py-2 rounded-md hover:bg-gray-800 transition-colors"
                >
                  {editingId ? 'Actualizar' : 'Crear'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Nombre
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Categoría
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Precio
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="flex items-center gap-3">
                        <ProductImage src={product.imageUrl} alt="" className="size-12 shrink-0 rounded-md" />
                        {product.nombre}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {product.category?.nombre ?? '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 whitespace-nowrap">
                      S/ {Number(product.precio).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-right whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-gray-600 hover:text-gray-900 mr-4"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
