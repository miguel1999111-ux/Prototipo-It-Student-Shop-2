USE it_student_shop;

INSERT INTO users (full_name, email) VALUES
  ('Diego Ramírez', 'diego.ramirez@uas.edu.mx'),
  ('Ana López', 'ana.lopez@uas.edu.mx'),
  ('Marco Torres', 'marco.torres@uas.edu.mx'),
  ('Sofía Medina', 'sofia.medina@uas.edu.mx'),
  ('Luis Pérez', 'luis.perez@uas.edu.mx'),
  ('Carla Vega', 'carla.vega@uas.edu.mx'),
  ('José Álvarez', 'jose.alvarez@uas.edu.mx'),
  ('Elena García', 'elena.garcia@uas.edu.mx');

INSERT INTO products (seller_id, title, category, price, description, featured) VALUES
  (1, 'Teclado mecánico 60%', 'Tecnología', 850.00, 'Switches red, excelente estado. Ideal para programar.', TRUE),
  (2, 'Fundamentos de algoritmia', 'Libros', 280.00, 'Tercera edición. Sin anotaciones y muy bien cuidado.', FALSE),
  (3, 'Mouse inalámbrico Logitech', 'Tecnología', 390.00, 'M310, funciona perfecto. Incluye receptor USB.', FALSE),
  (4, 'Asesoría de cálculo', 'Servicios', 120.00, 'Sesión de una hora. Cálculo diferencial e integral.', TRUE),
  (5, 'Audífonos Bluetooth', 'Accesorios', 520.00, 'Batería duradera, estuche de carga incluido.', FALSE),
  (6, 'C++: Cómo programar', 'Libros', 340.00, 'Libro de Deitel. Algunas marcas a lápiz, buen estado.', FALSE),
  (7, 'Hub USB-C 6 en 1', 'Tecnología', 460.00, 'HDMI, USB 3.0 y lector SD. Compatible con Mac y PC.', FALSE),
  (8, 'Diseño de portafolio web', 'Servicios', 200.00, 'Te ayudo a montar tu portafolio personal desde cero.', FALSE);
