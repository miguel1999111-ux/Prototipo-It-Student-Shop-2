USE it_student_shop;

-- Cuenta los artículos que siguen disponibles en cada categoría.
SELECT category, COUNT(*) AS available_items
FROM products
WHERE status = 'Disponible'
GROUP BY category
ORDER BY available_items DESC;

-- Calcula una comisión del 5 % en pedidos completados.
SELECT COALESCE(ROUND(SUM(products.price * 0.05), 2), 0) AS example_commission
FROM orders
JOIN products ON products.id = orders.product_id
WHERE orders.status = 'Completado';

-- Muestra la calificación promedio de cada estudiante que recibió reseñas.
SELECT users.full_name, ROUND(AVG(reviews.rating), 1) AS average_rating,
       COUNT(reviews.id) AS review_count
FROM users
JOIN products ON products.seller_id = users.id
JOIN reviews ON reviews.product_id = products.id
GROUP BY users.id, users.full_name
ORDER BY average_rating DESC;

-- Compara cuántos pedidos tiene cada categoría.
SELECT products.category, COUNT(orders.id) AS order_count
FROM products
LEFT JOIN orders ON orders.product_id = products.id
GROUP BY products.category
ORDER BY order_count DESC;
