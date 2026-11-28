-- Datos de prueba para la tabla products.
-- Ejecutar después de iniciar el backend una vez (Sequelize crea la tabla).
-- En Railway: MySQL > Database > Data, o desde MySQL Workbench con los datos públicos de conexión.

INSERT INTO products (nombre, precio, descripcion, createdAt, updatedAt) VALUES
  ('Laptop Lenovo IdeaPad 5', 2899.00, 'Ryzen 7, 16 GB de RAM y SSD de 512 GB', UTC_TIMESTAMP(), UTC_TIMESTAMP()),
  ('Mouse inalámbrico Logitech M185', 49.90, 'Receptor USB y una pila AA para 12 meses', UTC_TIMESTAMP(), UTC_TIMESTAMP()),
  ('Teclado mecánico Redragon Kumara', 189.00, 'Switches rojos, formato compacto e iluminación LED', UTC_TIMESTAMP(), UTC_TIMESTAMP()),
  ('Monitor LG de 24 pulgadas', 549.00, 'Panel IPS Full HD a 100 Hz', UTC_TIMESTAMP(), UTC_TIMESTAMP()),
  ('Audífonos Sony WH-CH520', 199.00, 'Bluetooth y hasta 50 horas de batería', UTC_TIMESTAMP(), UTC_TIMESTAMP()),
  ('Cargador USB-C Anker 30 W', 89.90, 'Carga rápida para celular y tablet', UTC_TIMESTAMP(), UTC_TIMESTAMP()),
  ('Smartwatch Xiaomi Mi Band 8', 179.90, 'Pulsera con monitoreo de actividad y sueño', UTC_TIMESTAMP(), UTC_TIMESTAMP()),
  ('SSD Kingston NV2 de 1 TB', 259.00, 'Unidad M.2 NVMe para laptop y PC', UTC_TIMESTAMP(), UTC_TIMESTAMP());

SELECT id, nombre, precio FROM products;
