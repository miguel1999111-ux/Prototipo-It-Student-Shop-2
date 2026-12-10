# IT Student Shop

Proyecto de prueba para la entrega de un proyecto final de emprendimiento. La página simula un mercado para estudiantes de la Facultad de Informática.

## Abrir la demo

1. Abre la carpeta del proyecto.
2. Entra a `html`.
3. Abre `index.html` con doble clic.

No necesitas instalar programas, iniciar un servidor ni conectarte a internet. Al abrir la página puedes recorrer el catálogo como vista previa. Para probar compras, favoritos o publicaciones, pulsa **Iniciar sesión** y completa el acceso de prueba. Los artículos publicados, favoritos, pedidos y el perfil se guardan en el almacenamiento local del navegador. Usa **Cerrar sesión** para salir y **Restablecer demo** para borrar los cambios.

El registro incluye un CAPTCHA aritmético de ejemplo. El inicio de sesión pide un segundo código, que se muestra en pantalla para poder probarlo. También puedes probar la solicitud de recuperación con correo o celular. Estos tres pasos son simulaciones locales: no validan cuentas, no envían email/SMS y no cambian contraseñas. El sitio no guarda la contraseña. No uses una clave real. La demo no crea cuentas reales ni procesa pagos; las publicaciones y pedidos solo se ven en el navegador donde se hicieron.

## Qué puedes probar

- Buscar artículos y filtrar por categoría.
- Ordenar los resultados por precio o fecha.
- Iniciar sesión para guardar favoritos, publicar, editar o eliminar tus artículos y agregar productos a pedidos. Al publicar, puedes cargar hasta cinco imágenes desde tu dispositivo, reordenarlas y desplazarte por ellas en el detalle del artículo.
- Cerrar y volver a abrir la página para comprobar los datos guardados.

## Base de datos opcional: MySQL

Los archivos de la carpeta `sql` son un ejercicio de base de datos independiente; la página de prueba no se conecta a MySQL.

Para probarlos con MySQL 8 y MySQL Workbench:

1. Abre `sql/schema.sql` y ejecútalo para crear la base y las tablas.
2. Abre `sql/seed.sql` y ejecútalo una sola vez para agregar los datos de ejemplo.
3. Abre `sql/queries_analytics.sql` para consultar artículos, pedidos y reseñas.

Las tablas usan relaciones con claves foráneas: una publicación pertenece a un estudiante, un pedido relaciona un artículo y un comprador, y las reseñas y preguntas hacen referencia a sus autores y artículos.

## Archivos principales

```text
html/index.html          Página de la demo
css/variables.css        Colores y fuentes del diseño
css/styles.css           Estilos y diseño adaptable
js/state.js              Productos iniciales y almacenamiento del navegador
js/app.js                Búsqueda, filtros, publicaciones y pedidos de prueba
sql/schema.sql           Tablas para MySQL 8
sql/seed.sql             Datos iniciales para MySQL
sql/queries_analytics.sql Consultas de ejemplo para MySQL
```
