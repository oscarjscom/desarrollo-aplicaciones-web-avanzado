<div align="center">

# Semana 15 — Conexión Backend-Frontend
**Laboratorio 15 · Mini Marketplace con Node.js y Next.js**

[Volver al inicio](../README.md)

</div>

---

## Contenido
| Proyecto | Tipo | Descripción |
|---|---|---|
| [`backend-marketplace`](backend-marketplace) | Laboratorio y Tarea | API REST de productos con Express 5, Sequelize y MySQL; en la tarea, usuarios, roles, categorías y CORS |
| [`frontend-marketplace`](frontend-marketplace) | Laboratorio y Tarea | Catálogo, detalle y administración en Next.js; en la tarea, login, registro, middleware y filtro por categorías |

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

---

## Tarea · Autenticación, categorías, despliegue y CORS

### Qué se implementó
| Requerimiento | Qué se hizo | Archivos |
|---|---|---|
| **Usuarios y roles** | Tablas `users` y `roles` (`ADMIN`, `CUSTOMER`), contraseñas con bcrypt y sesión con JWT de 2 horas. El registro público siempre crea clientes | `models/User.js`, `models/Role.js`, `controllers/auth.controller.js` |
| **Rutas según rol (backend)** | `autenticar` revisa el token y `autorizar` el rol: 401 sin sesión y 403 sin permiso | `middlewares/auth.js`, `routes/` |
| **Login y registro (frontend)** | Páginas `/login` y `/register` con errores por campo | `app/login`, `app/register` |
| **Middleware de rutas** | Matriz de la tarea; sin sesión envía al login y vuelve a la página pedida | `src/proxy.ts` |
| **Categorías e imágenes** | Tabla `categories`; `categoryId` e `imageUrl` en `products` | `models/Category.js`, `models/Product.js` |
| **Filtro por categorías** | Botones en el inicio que consultan `/api/products?category=id` | `app/page.tsx` |
| **CORS** | Solo los dominios de la variable `CORS_ORIGIN` | `app.js`, `config/env.js` |
| **Datos iniciales** | `npm run seed` crea categorías, productos con imagen y los dos usuarios de prueba | `seed.js`, `seed-data.js` |

### Matriz de rutas
| Rol | Páginas |
|---|---|
| CUSTOMER | `/`, `/products/[id]` |
| ADMIN | `/`, `/products/[id]`, `/admin` |

> Desde Next.js 16 el archivo `middleware.ts` se llama **`proxy.ts`**.

### Endpoints
| Método | Ruta | Quién |
|---|---|---|
| POST | `/api/auth/register` | Público (crea un cliente) |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/me` | Con sesión |
| GET | `/api/categories` | Con sesión |
| GET | `/api/products`, `/api/products/:id` | Cliente y administrador (filtro `?category=`) |
| POST, PUT, DELETE | `/api/products` | Solo administrador |

### Validación
| Dónde | Qué se revisa |
|---|---|
| Navegador | Campos obligatorios, formato de correo, largos, contraseña con letras y números, confirmación, categoría e imagen `https` |
| Servidor | Todo lo anterior otra vez, tipos de datos, que la categoría exista, correo repetido (409) y que el rol no se pueda elegir al registrarse |

### Seguridad
- El token se guarda en una cookie para que el middleware pueda leerlo; **quien decide los permisos es el backend** en cada petición.
- El middleware valida el token contra `/api/auth/me`, así el frontend no necesita el secreto.
- El login responde igual si el correo no existe o la contraseña está mal.
- Los índices únicos tienen nombre fijo: con `unique` en el campo, `sync({ alter: true })` crea un índice nuevo en cada arranque.

### Variables de entorno
| Dónde | Variables |
|---|---|
| Backend (Render) | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CUSTOMER_EMAIL`, `CUSTOMER_PASSWORD` |
| Frontend (Vercel) | `NEXT_PUBLIC_API_URL` |

### Capturas
| Qué muestra | Captura |
|---|---|
| Inicio de sesión | <img src="capturas/12_login.png" width="440"> |
| Contraseña incorrecta | <img src="capturas/13_login_incorrecto.png" width="440"> |
| Validación del registro | <img src="capturas/14_registro_validacion.png" width="440"> |
| Correo repetido | <img src="capturas/15_registro_repetido.png" width="440"> |
| Registro correcto | <img src="capturas/16_registro_exitoso.png" width="440"> |
| Inicio como cliente | <img src="capturas/17_cliente_inicio.png" width="440"> |
| Filtro por categoría | <img src="capturas/18_filtro_categoria.png" width="440"> |
| Detalle como cliente | <img src="capturas/19_cliente_detalle.png" width="440"> |
| Cliente sin permiso para `/admin` | <img src="capturas/20_cliente_sin_permiso.png" width="440"> |
| Administración | <img src="capturas/21_admin.png" width="440"> |
| Producto con categoría e imagen | <img src="capturas/22_admin_formulario.png" width="440"> |
| Producto creado | <img src="capturas/23_admin_creado.png" width="440"> |
| Inicio como administrador | <img src="capturas/24_admin_inicio.png" width="440"> |
| Vista en celular | <img src="capturas/25_movil.png" width="220"> |
| Permisos en la API | <img src="capturas/26_permisos_api.png" width="440"> |
| CORS | <img src="capturas/27_cors.png" width="440"> |
| Tablas y datos | <img src="capturas/28_tablas.png" width="440"> |
