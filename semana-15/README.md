<div align="center">

# Semana 15 — Conexión Backend-Frontend
**Laboratorio 15 · Mini Marketplace con Node.js y Next.js**

[Volver al inicio](../README.md)

</div>

---

## Contenido
| Proyecto | Tipo | Descripción |
|---|---|---|
| [`backend-marketplace`](backend-marketplace) | Laboratorio | API REST de productos con Express 5, Sequelize y MySQL |
| [`frontend-marketplace`](frontend-marketplace) | Laboratorio | Catálogo, detalle y administración de productos en Next.js |

Stack: **Express 5 · Sequelize 6 · MySQL · Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4**.

---

## Laboratorio · Mini Marketplace

### Qué se implementó
| Parte | Qué se hizo | Archivos |
|---|---|---|
| **1. Base de datos** | Servicio MySQL en Railway; la conexión se configura con variables de entorno | `.env.example` |
| **2. Backend** | Conexión con Sequelize, modelo `Product`, controlador con las cinco operaciones, rutas, CORS y arranque con `sync` | `src/config`, `src/models`, `src/controllers`, `src/routes`, `src/app.js`, `src/server.js` |
| **3. Frontend** | Tipos, `Navbar`, `Footer`, layout, listado, detalle y administración (crear, editar, eliminar) | `src/types`, `src/components`, `src/app` |
| **Validación** | En el navegador (atributos HTML y revisión antes de enviar) y en el servidor (tipos, largos, rangos, id y JSON) | `src/validators/product.validator.js`, `src/app/admin/page.tsx` |

### Endpoints
| Método | Ruta | Acción |
|---|---|---|
| GET | `/api/products` | Listar productos |
| GET | `/api/products/:id` | Obtener un producto (400 si el id no es válido, 404 si no existe) |
| POST | `/api/products` | Crear (400 con el error de cada campo) |
| PUT | `/api/products/:id` | Actualizar solo los campos enviados |
| DELETE | `/api/products/:id` | Eliminar |

Todas las respuestas tienen la forma `{ success, message, data }`.

### Páginas
| Ruta | Contenido |
|---|---|
| `/` | Listado de productos |
| `/products/[id]` | Detalle de un producto |
| `/admin` | Formulario y tabla para administrar productos |

### Cómo ejecutarlo
```bash
# 1. Backend (puerto 3001)
cd backend-marketplace
cp .env.example .env      # completar con los datos de MySQL
npm install
npm run dev               # crea la tabla products
# ejecutar datos_prueba.sql en la base de datos

# 2. Frontend (puerto 3000), en otra terminal
cd frontend-marketplace
cp .env.example .env.local
npm install
npm run dev
```

### Ajustes respecto a la guía
- La guía menciona un script SQL adjunto; se escribió [`datos_prueba.sql`](backend-marketplace/datos_prueba.sql) para la tabla `products`.
- `engines` pasa de Node 18 (sin soporte) a Node 20 o superior, que es lo que pide Next.js 16.
- El controlador valida más: en la guía, actualizar con `precio: 0` se aceptaba.
- `decimalNumbers: true` para que el precio llegue como número y no como texto.
- La plantilla actual de Next.js activa `cacheComponents`; se quitó para que funcione el `fetch` con `cache: 'no-store'` de la guía.
- `params` se declara como `Promise`, como exige la versión actual de Next.js.

### Capturas
| Qué muestra | Captura |
|---|---|
| Endpoints del backend | <img src="capturas/01_endpoints.png" width="440"> |
| Validación del servidor | <img src="capturas/02_validacion_servidor.png" width="440"> |
| Tabla `products` | <img src="capturas/03_base_de_datos.png" width="440"> |
| Listado (`/`) | <img src="capturas/04_inicio.png" width="440"> |
| Detalle (`/products/5`) | <img src="capturas/05_detalle.png" width="440"> |
| Administración (`/admin`) | <img src="capturas/06_admin.png" width="440"> |
| Producto creado | <img src="capturas/07_admin_crear.png" width="440"> |
| Edición | <img src="capturas/08_admin_editar.png" width="440"> |
| Validación en el navegador | <img src="capturas/09_admin_validacion.png" width="440"> |
| Producto eliminado | <img src="capturas/10_admin_eliminar.png" width="440"> |
| Producto que no existe | <img src="capturas/11_producto_no_encontrado.png" width="440"> |
