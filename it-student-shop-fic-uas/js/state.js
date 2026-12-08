// Datos de ejemplo y datos que el navegador guarda para la demo.
const productosDeEjemplo = [
  { id: 1, title: "Teclado mecánico 60%", category: "Tecnología", price: 850, description: "Switches red, excelente estado. Ideal para programar.", seller: "Diego R.", initials: "DR", image: "../images/tecladomec.webp", featured: true, created_at: "2026-11-18" },
  { id: 2, title: "Fundamentos de algoritmia", category: "Libros", price: 280, description: "Tercera edición. Sin anotaciones y muy bien cuidado.", seller: "Ana L.", initials: "AL", image: "../images/algoritmia.webp", featured: false, created_at: "2026-11-20" },
  { id: 3, title: "Mouse inalámbrico Logitech", category: "Tecnología", price: 390, description: "M310, funciona perfecto. Incluye receptor USB.", seller: "Marco T.", initials: "MT", image: "../images/logitech.webp", featured: false, created_at: "2026-11-19" },
  { id: 4, title: "Asesoría de cálculo", category: "Servicios", price: 120, description: "Sesión de una hora. Cálculo diferencial e integral.", seller: "Sofía M.", initials: "SM", image: "../images/Curso calculo.webp", featured: true, created_at: "2026-11-21" },
  { id: 5, title: "Audífonos Bluetooth", category: "Accesorios", price: 520, description: "Batería duradera, estuche de carga incluido.", seller: "Luis P.", initials: "LP", image: "../images/audifonosB.webp", featured: false, created_at: "2026-11-17" },
  { id: 6, title: "C++: Cómo programar", category: "Libros", price: 340, description: "Libro de Deitel. Algunas marcas a lápiz, buen estado.", seller: "Carla V.", initials: "CV", image: "../images/c++.webp", featured: false, created_at: "2026-11-16" },
  { id: 7, title: "Hub USB-C 6 en 1", category: "Tecnología", price: 460, description: "HDMI, USB 3.0 y lector SD. Compatible con Mac y PC.", seller: "José A.", initials: "JA", image: "../images/hubc.webp", featured: false, created_at: "2026-11-20" },
  { id: 8, title: "Diseño de portafolio web", category: "Servicios", price: 200, description: "Te ayudo a montar tu portafolio personal desde cero.", seller: "Elena G.", initials: "EG",image: "../images/diseño.webp", featured: false, created_at: "2026-11-15" }
];

function cargarDato(nombre, valorInicial) {
  try {
    const dato = localStorage.getItem("itStudentShop." + nombre);
    return dato ? JSON.parse(dato) : valorInicial;
  } catch (error) {
    console.warn("El navegador no pudo leer los datos guardados.", error);
    return valorInicial;
  }
}

function guardarDato(nombre, valor) {
  try {
    localStorage.setItem("itStudentShop." + nombre, JSON.stringify(valor));
  } catch (error) {
    console.warn("El navegador no pudo guardar los cambios de la demo.", error);
  }
}

function cargarUsuario() {
  const usuario = cargarDato("usuario", null);
  if (usuario && usuario.name && usuario.email) return usuario;
  return null;
}

const AppState = {
  customProducts: cargarDato("productos", []),
  products: productosDeEjemplo.concat(cargarDato("productos", [])),
  orders: cargarDato("pedidos", []),
  favorites: cargarDato("favoritos", []),
  user: cargarUsuario(),
  category: "Todos",
  query: "",
  sort: "recent",
  save: guardarDato
};
