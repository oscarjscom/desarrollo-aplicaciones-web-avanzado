// Validación del lado del servidor: nunca se confía en lo que manda el navegador.
const LIMITES = {
  nombreMin: 2,
  nombreMax: 100,
  precioMax: 99999999.99, // DECIMAL(10,2)
  descripcionMax: 1000,
  imagenMax: 500
};

// Devuelve el id como número entero positivo, o null si no es válido.
function leerId(valor) {
  return /^[1-9][0-9]{0,8}$/.test(String(valor)) ? Number(valor) : null;
}

function esHttps(valor) {
  try {
    return new URL(valor).protocol === 'https:';
  } catch {
    return false;
  }
}

// Revisa el cuerpo de la petición. Con parcial = true (actualizar) solo valida los campos enviados.
// Devuelve { datos, errores }: los datos ya limpios y los errores por campo.
function validarProducto(cuerpo, { parcial = false } = {}) {
  const body = cuerpo && typeof cuerpo === 'object' && !Array.isArray(cuerpo) ? cuerpo : {};
  const datos = {};
  const errores = {};

  if (!parcial || body.nombre !== undefined) {
    const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
    if (!nombre) {
      errores.nombre = 'El nombre es requerido';
    } else if (nombre.length < LIMITES.nombreMin || nombre.length > LIMITES.nombreMax) {
      errores.nombre = `El nombre debe tener entre ${LIMITES.nombreMin} y ${LIMITES.nombreMax} caracteres`;
    } else {
      datos.nombre = nombre;
    }
  }

  if (!parcial || body.precio !== undefined) {
    const precio = body.precio;
    if (precio === undefined || precio === null || precio === '') {
      errores.precio = 'El precio es requerido';
    } else if (typeof precio !== 'number' || !Number.isFinite(precio)) {
      errores.precio = 'El precio debe ser un número';
    } else if (precio <= 0) {
      errores.precio = 'El precio debe ser mayor a 0';
    } else if (precio > LIMITES.precioMax) {
      errores.precio = 'El precio es demasiado grande';
    } else if (Math.abs(precio * 100 - Math.round(precio * 100)) > 0.000001) {
      errores.precio = 'El precio admite máximo 2 decimales';
    } else {
      datos.precio = precio;
    }
  }

  if (body.descripcion !== undefined && body.descripcion !== null) {
    if (typeof body.descripcion !== 'string') {
      errores.descripcion = 'La descripción debe ser texto';
    } else if (body.descripcion.trim().length > LIMITES.descripcionMax) {
      errores.descripcion = `La descripción admite máximo ${LIMITES.descripcionMax} caracteres`;
    } else {
      datos.descripcion = body.descripcion.trim() || null;
    }
  }

  if (!parcial || body.categoryId !== undefined) {
    if (body.categoryId === undefined || body.categoryId === null || body.categoryId === '') {
      errores.categoryId = 'La categoría es requerida';
    } else if (!Number.isInteger(body.categoryId) || body.categoryId < 1) {
      errores.categoryId = 'La categoría no es válida';
    } else {
      datos.categoryId = body.categoryId;
    }
  }

  if (body.imageUrl !== undefined && body.imageUrl !== null) {
    const url = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : null;
    if (url === '') {
      datos.imageUrl = null;
    } else if (url === null || url.length > LIMITES.imagenMax || !esHttps(url)) {
      errores.imageUrl = `La imagen debe ser una dirección https de máximo ${LIMITES.imagenMax} caracteres`;
    } else {
      datos.imageUrl = url;
    }
  }

  return { datos, errores };
}

module.exports = { LIMITES, leerId, validarProducto };
