// Eventos y funciones principales de IT Student Shop.
const state = AppState;
const productGrid = document.querySelector("#product-grid");
let pendingAction = "";
let pendingProductId = null;
let pendingAuthUser = null;
let captchaAnswer = 0;
let demoCode = "";
let editingProductId = null;
let selectedImages = [];
let detailImageIndex = 0;
let draggingImageIndex = null;
let processingImages = false;
let imageUploadGeneration = 0;
let galleryTouchStartX = null;
const MAX_PRODUCT_IMAGES = 5;

function seleccionar(selector) {
  return document.querySelector(selector);
}

function escapar(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, function (caracter) {
    const caracteres = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return caracteres[caracter];
  });
}

function formatoPrecio(precio) {
  return "$" + Number(precio).toLocaleString("es-MX") + " MXN";
}

function mostrarMensaje(texto) {
  const mensaje = document.createElement("div");
  mensaje.className = "toast";
  mensaje.textContent = texto;
  seleccionar("#toast-region").appendChild(mensaje);
  setTimeout(function () {
    mensaje.remove();
  }, 3000);
}

function obtenerIniciales(nombre) {
  return nombre.trim().split(/\s+/).slice(0, 2).map(function (palabra) {
    return palabra.charAt(0);
  }).join("").toUpperCase();
}

function imagenesProducto(producto) {
  if (Array.isArray(producto.images) && producto.images.length) return producto.images;
  return producto.image ? [producto.image] : [];
}

function mostrarPrevisualizacionImagenes() {
  const contenedor = seleccionar("#sell-image-preview");
  contenedor.innerHTML = selectedImages.map(function (imagen, indice) {
    return '<div class="sell-image-item" draggable="true" data-image-index="' + indice + '">' +
      '<img src="' + escapar(imagen) + '" alt="Vista previa de imagen ' + (indice + 1) + '">' +
      '<span class="sell-image-name">' + (indice === 0 ? "Principal · " : "") + "Imagen " + (indice + 1) + "</span>" +
      '<span class="sell-image-actions">' +
      '<button type="button" data-image-action="up" data-image-index="' + indice + '" aria-label="Mover imagen ' + (indice + 1) + ' hacia arriba"' + (indice === 0 ? " disabled" : "") + '>↑</button>' +
      '<button type="button" data-image-action="down" data-image-index="' + indice + '" aria-label="Mover imagen ' + (indice + 1) + ' hacia abajo"' + (indice === selectedImages.length - 1 ? " disabled" : "") + '>↓</button>' +
      '<button type="button" data-image-action="remove" data-image-index="' + indice + '" aria-label="Quitar imagen ' + (indice + 1) + '">×</button>' +
      "</span></div>";
  }).join("");
}

function procesarArchivoImagen(archivo) {
  return new Promise(function (resolve, reject) {
    if (!archivo.type.startsWith("image/")) {
      reject(new Error("Selecciona únicamente archivos de imagen."));
      return;
    }
    if (archivo.size > 10 * 1024 * 1024) {
      reject(new Error("Cada imagen debe pesar menos de 10 MB."));
      return;
    }

    const lector = new FileReader();
    lector.onerror = function () { reject(new Error("No se pudo leer uno de los archivos seleccionados.")); };
    lector.onload = function () {
      const imagen = new Image();
      imagen.onerror = function () { reject(new Error("Uno de los archivos seleccionados no es una imagen válida.")); };
      imagen.onload = function () {
        const escala = Math.min(1, 1200 / Math.max(imagen.width, imagen.height));
        const lienzo = document.createElement("canvas");
        lienzo.width = Math.max(1, Math.round(imagen.width * escala));
        lienzo.height = Math.max(1, Math.round(imagen.height * escala));
        const contexto = lienzo.getContext("2d");
        if (!contexto) {
          reject(new Error("El navegador no pudo procesar la imagen."));
          return;
        }
        contexto.fillStyle = "#fff";
        contexto.fillRect(0, 0, lienzo.width, lienzo.height);
        contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
        resolve(lienzo.toDataURL("image/jpeg", 0.78));
      };
      imagen.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}

function esPropietario(producto) {
  return Boolean(state.user && producto.seller_email === state.user.email);
}

function filtrarProductos() {
  let productos = state.products.filter(function (producto) {
    const coincideCategoria = state.category === "Todos" || producto.category === state.category;
    const textoProducto = (producto.title + " " + producto.description + " " + producto.category).toLowerCase();
    return coincideCategoria && textoProducto.includes(state.query.toLowerCase());
  });

  if (state.sort === "price-low") {
    productos.sort(function (a, b) { return a.price - b.price; });
  } else if (state.sort === "price-high") {
    productos.sort(function (a, b) { return b.price - a.price; });
  } else {
    productos.sort(function (a, b) {
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }
  return productos;
}

function mostrarProductos() {
  const productos = filtrarProductos();
  seleccionar("#results-count").textContent = productos.length + " artículos disponibles";
  seleccionar("#empty-state").classList.toggle("hidden", productos.length > 0);
  productGrid.classList.toggle("hidden", productos.length === 0);

  productGrid.innerHTML = productos.map(function (producto) {
    const favorito = state.favorites.includes(producto.id);
    const esPropio = esPropietario(producto);
    const imagenPrincipal = imagenesProducto(producto)[0];
    const imagen = imagenPrincipal
      ? '<img src="' + escapar(imagenPrincipal) + '" alt="" loading="lazy">'
      : '<span class="product-emoji" aria-hidden="true">' + escapar(producto.emoji || "✳") + "</span>";

    return '<article class="product-card" data-product-id="' + escapar(producto.id) + '" tabindex="0">' +
      '<div class="product-image">' + imagen +
      '<span class="product-badge' + (esPropio ? " own-product" : "") + '">' + (esPropio ? "Tu publicación" : escapar(producto.category)) + "</span>" +
      '<button class="favorite-button' + (favorito ? " active" : "") + '" data-favorite="' + escapar(producto.id) + '" aria-label="Cambiar favorito">' + (favorito ? "♥" : "♡") + "</button></div>" +
      '<div class="product-info"><span class="product-category">' + escapar(producto.category) + "</span>" +
      "<h3>" + escapar(producto.title) + "</h3>" +
      '<p class="product-description">' + escapar(producto.description) + "</p>" +
      '<div class="product-meta"><strong class="product-price">' + formatoPrecio(producto.price) + "</strong>" +
      '<span class="seller-meta"><i class="seller-initial">' + escapar(producto.initials) + "</i>" + escapar(producto.seller) + "</span></div></div></article>";
  }).join("");
}

function mostrarDetalle(id) {
  const producto = state.products.find(function (item) {
    return String(item.id) === String(id);
  });
  if (!producto) return;

  const imagenes = imagenesProducto(producto);
  detailImageIndex = 0;
  const imagen = imagenes.length
    ? '<img data-detail-image src="' + escapar(imagenes[0]) + '" alt="Imagen 1 de ' + imagenes.length + '">'
    : escapar(producto.emoji || "✳");
  const galeria = imagenes.length > 1
    ? '<button type="button" class="gallery-step previous" data-image-step="-1" aria-label="Imagen anterior">‹</button>' +
      '<button type="button" class="gallery-step next" data-image-step="1" aria-label="Imagen siguiente">›</button>' +
      '<span class="gallery-count" data-image-count>1 / ' + imagenes.length + "</span>"
    : "";
  const acciones = esPropietario(producto)
    ? '<div class="detail-actions"><button class="button button-outline" data-edit-product="' + escapar(producto.id) + '">Editar publicación</button>' +
      '<button class="button button-danger" data-delete-product="' + escapar(producto.id) + '">Eliminar publicación</button></div>'
    : '<button class="button button-primary submit-button" data-order="' + escapar(producto.id) + '">' +
      (state.user ? "Agregar a mis pedidos" : "Inicia sesión para comprar") + " <span>→</span></button>";
  seleccionar("#product-modal-content").innerHTML =
    '<div class="product-detail"><div class="product-detail-image" data-detail-gallery data-product-id="' + escapar(producto.id) + '" data-image-total="' + imagenes.length + '">' + imagen + galeria + "</div>" +
    '<div class="eyebrow eyebrow-dark">' + escapar(producto.category) + "</div>" +
    '<h2 id="product-modal-title">' + escapar(producto.title) + "</h2>" +
    '<strong class="detail-price">' + formatoPrecio(producto.price) + "</strong>" +
    "<p>" + escapar(producto.description) + "</p>" +
    '<div class="detail-seller">Publicado por <strong>' + escapar(producto.seller) + "</strong> · Modo de prueba</div>" +
    acciones + "</div></div>";
  seleccionar("#product-modal").showModal();
}

function desplazarImagenDetalle(direccion) {
  const galeria = seleccionar("[data-detail-gallery]");
  if (!galeria) return;
  const producto = state.products.find(function (item) {
    return String(item.id) === galeria.dataset.productId;
  });
  if (!producto) return;
  const imagenes = imagenesProducto(producto);
  if (imagenes.length < 2) return;

  detailImageIndex = (detailImageIndex + direccion + imagenes.length) % imagenes.length;
  const imagen = galeria.querySelector("[data-detail-image]");
  imagen.src = imagenes[detailImageIndex];
  imagen.alt = "Imagen " + (detailImageIndex + 1) + " de " + imagenes.length;
  galeria.querySelector("[data-image-count]").textContent = (detailImageIndex + 1) + " / " + imagenes.length;
}

seleccionar("#sell-image-preview").addEventListener("click", function (event) {
  const boton = event.target.closest("[data-image-action]");
  if (!boton || boton.disabled) return;
  const indice = Number(boton.dataset.imageIndex);
  const accion = boton.dataset.imageAction;

  if (accion === "remove") selectedImages.splice(indice, 1);
  if (accion === "up" && indice > 0) {
    selectedImages.splice(indice - 1, 0, selectedImages.splice(indice, 1)[0]);
  }
  if (accion === "down" && indice < selectedImages.length - 1) {
    selectedImages.splice(indice + 1, 0, selectedImages.splice(indice, 1)[0]);
  }
  mostrarPrevisualizacionImagenes();
});

seleccionar("#sell-image-preview").addEventListener("dragstart", function (event) {
  const elemento = event.target.closest("[data-image-index]");
  if (!elemento) return;
  draggingImageIndex = Number(elemento.dataset.imageIndex);
  elemento.classList.add("dragging");
  event.dataTransfer.effectAllowed = "move";
});

seleccionar("#sell-image-preview").addEventListener("dragend", function (event) {
  const elemento = event.target.closest("[data-image-index]");
  if (elemento) elemento.classList.remove("dragging");
  draggingImageIndex = null;
});

seleccionar("#sell-image-preview").addEventListener("dragover", function (event) {
  if (event.target.closest("[data-image-index]")) event.preventDefault();
});

seleccionar("#sell-image-preview").addEventListener("drop", function (event) {
  const destino = event.target.closest("[data-image-index]");
  if (!destino || draggingImageIndex === null) return;
  event.preventDefault();
  const indiceDestino = Number(destino.dataset.imageIndex);
  const imagen = selectedImages.splice(draggingImageIndex, 1)[0];
  selectedImages.splice(indiceDestino, 0, imagen);
  draggingImageIndex = null;
  mostrarPrevisualizacionImagenes();
});

seleccionar("#sell-images").addEventListener("change", async function (event) {
  const entrada = event.currentTarget;
  const generacion = imageUploadGeneration;
  const archivos = Array.from(entrada.files);
  const error = seleccionar("#sell-error");
  const boton = seleccionar('#sell-form button[type="submit"]');
  error.classList.add("hidden");

  if (selectedImages.length + archivos.length > MAX_PRODUCT_IMAGES) {
    error.textContent = "Puedes agregar hasta " + MAX_PRODUCT_IMAGES + " imágenes por publicación.";
    error.classList.remove("hidden");
    entrada.value = "";
    return;
  }

  if (!archivos.length) return;
  processingImages = true;
  boton.disabled = true;
  entrada.disabled = true;
  try {
    const imagenes = await Promise.all(archivos.map(procesarArchivoImagen));
    if (generacion !== imageUploadGeneration) return;
    selectedImages = selectedImages.concat(imagenes);
    mostrarPrevisualizacionImagenes();
  } catch (errorImagen) {
    if (generacion !== imageUploadGeneration) return;
    error.textContent = errorImagen.message;
    error.classList.remove("hidden");
  } finally {
    if (generacion === imageUploadGeneration) {
      entrada.value = "";
      processingImages = false;
      boton.disabled = false;
      entrada.disabled = false;
    }
  }
});

seleccionar("#product-modal-content").addEventListener("click", function (event) {
  const control = event.target.closest("[data-image-step]");
  if (control) desplazarImagenDetalle(Number(control.dataset.imageStep));
});

seleccionar("#product-modal").addEventListener("click", function (event) {
  const modal = event.currentTarget;
  const limites = modal.getBoundingClientRect();
  const clicFuera = event.clientX < limites.left || event.clientX > limites.right ||
    event.clientY < limites.top || event.clientY > limites.bottom;
  if (clicFuera) modal.close();
});

seleccionar("#product-modal-content").addEventListener("touchstart", function (event) {
  if (event.target.closest("[data-detail-gallery]")) galleryTouchStartX = event.changedTouches[0].clientX;
}, { passive: true });

seleccionar("#product-modal-content").addEventListener("touchend", function (event) {
  const inicio = galleryTouchStartX;
  galleryTouchStartX = null;
  if (inicio === null || !event.target.closest("[data-detail-gallery]")) return;
  const desplazamiento = event.changedTouches[0].clientX - inicio;
  if (Math.abs(desplazamiento) > 40) desplazarImagenDetalle(desplazamiento < 0 ? 1 : -1);
}, { passive: true });

function mostrarPedidos() {
  const pedidosUsuario = state.user
    ? state.orders.filter(function (pedido) { return pedido.buyer_email === state.user.email; })
    : [];
  seleccionar("#orders-count").textContent = pedidosUsuario.length;
  const lista = seleccionar("#orders-list");

  if (pedidosUsuario.length === 0) {
    lista.innerHTML = '<div class="empty-state"><span>✳</span><h3>Aún no tienes pedidos</h3>' +
      '<p>Abre un artículo y agrégalo a tus pedidos para probar esta sección.</p>' +
      '<button class="button button-outline" data-view="catalogo">Explorar artículos</button></div>';
    return;
  }

  lista.innerHTML = pedidosUsuario.map(function (pedido) {
    const producto = state.products.find(function (item) {
      return String(item.id) === String(pedido.product_id);
    });
    const nombre = producto ? producto.title : "Artículo de prueba";
    return '<article class="order-card"><div><h3>' + escapar(nombre) + "</h3>" +
      "<p>Pedido de prueba · " + new Date(pedido.created_at).toLocaleDateString("es-MX") + "</p></div>" +
      '<span class="order-status">● Guardado</span></article>';
  }).join("");
}

function actualizarPerfil() {
  const boton = seleccionar("#profile-button");
  boton.textContent = state.user ? "Mi cuenta" : "Iniciar sesión";
  boton.setAttribute("aria-label", state.user ? "Cuenta de " + state.user.name : "Iniciar sesión");
  seleccionar("#login-panel").classList.toggle("hidden", Boolean(state.user));
  seleccionar("#account-panel").classList.toggle("hidden", !state.user);
  seleccionar("#profile-title").textContent = state.user ? "Tu cuenta." : "Inicia sesión.";
  seleccionar("#account-details").textContent = state.user
    ? state.user.name + " · " + state.user.email
    : "";
}

function actualizarResumen() {
  seleccionar("#stat-products").textContent = state.products.length;
  seleccionar("#stat-orders").textContent = state.orders.length;
}

function abrirSeccion(nombre) {
  if (nombre === "pedidos" && !state.user) {
    iniciarSesion("pedidos");
    mostrarMensaje("Inicia sesión para consultar tus pedidos.");
    return;
  }

  const mostrarPedidosSeccion = nombre === "pedidos";
  seleccionar("#pedidos").classList.toggle("hidden", !mostrarPedidosSeccion);
  seleccionar("#catalogo").classList.toggle("hidden", mostrarPedidosSeccion);
  seleccionar("#analitica").classList.toggle("hidden", mostrarPedidosSeccion);

  document.querySelectorAll(".nav-link").forEach(function (enlace) {
    enlace.classList.toggle("active", enlace.dataset.view === nombre);
  });

  if (mostrarPedidosSeccion) mostrarPedidos();
  const destino = mostrarPedidosSeccion
    ? seleccionar("#pedidos")
    : nombre === "analitica" ? seleccionar("#analitica") : seleccionar("#catalogo");
  destino.scrollIntoView({ behavior: "smooth", block: "start" });
}

function iniciarSesion(accion, productoId) {
  pendingAction = accion || "";
  pendingProductId = productoId || null;
  seleccionar("#login-error").classList.add("hidden");
  seleccionar("#profile-modal").showModal();
}

function cambiarFavorito(id) {
  const favorito = state.favorites.includes(id);
  state.favorites = favorito
    ? state.favorites.filter(function (item) { return item !== id; })
    : state.favorites.concat(id);
  state.save("favoritos", state.favorites);
  mostrarProductos();
}

function agregarPedido(id) {
  const producto = state.products.find(function (item) {
    return String(item.id) === String(id);
  });
  if (!producto || !state.user) return;

  state.orders.unshift({
    id: Date.now(),
    product_id: producto.id,
    buyer_email: state.user.email,
    created_at: new Date().toISOString()
  });
  state.save("pedidos", state.orders);
  mostrarPedidos();
  actualizarResumen();
  mostrarMensaje("Artículo agregado a tus pedidos de prueba.");
}

function continuarDespuesDeLogin() {
  const accion = pendingAction;
  const productoId = pendingProductId;
  pendingAction = "";
  pendingProductId = null;

  if (accion === "compra") agregarPedido(productoId);
  if (accion === "venta") {
    prepararFormulario(null);
    seleccionar("#sell-modal").showModal();
  }
  if (accion === "pedidos") abrirSeccion("pedidos");
  if (accion === "favorito") cambiarFavorito(productoId);
}

function correoUASValido(email) {
  return email.endsWith("@uas.edu.mx") || email.endsWith("@info.uas.edu.mx");
}

function mostrarCaptcha() {
  const primero = Math.floor(Math.random() * 8) + 1;
  const segundo = Math.floor(Math.random() * 8) + 1;
  captchaAnswer = primero + segundo;
  seleccionar("#captcha-question").textContent = "Verificación de prueba: " + primero + " + " + segundo + " = ?";
}

function iniciarVerificacion(user) {
  pendingAuthUser = user;
  demoCode = String(Math.floor(100000 + Math.random() * 900000));
  seleccionar("#demo-code").textContent = demoCode;
  seleccionar("#two-factor-error").classList.add("hidden");
  seleccionar("#two-factor-form").reset();
  seleccionar("#two-factor-modal").showModal();
}

function prepararFormulario(producto) {
  const formulario = seleccionar("#sell-form");
  const boton = formulario.querySelector('button[type="submit"]');
  editingProductId = producto ? producto.id : null;
  imageUploadGeneration += 1;
  processingImages = false;
  formulario.reset();
  selectedImages = producto ? imagenesProducto(producto).slice() : [];
  mostrarPrevisualizacionImagenes();
  seleccionar("#sell-error").classList.add("hidden");

  if (producto) {
    formulario.elements.title.value = producto.title;
    formulario.elements.price.value = producto.price;
    formulario.elements.category.value = producto.category;
    formulario.elements.description.value = producto.description;
    seleccionar("#sell-title").textContent = "Edita tu publicación.";
    seleccionar("#sell-modal .modal-intro").textContent = "Actualiza los datos de tu artículo.";
    boton.innerHTML = "Guardar cambios <span>→</span>";
  } else {
    seleccionar("#sell-title").textContent = "Publica tu artículo.";
    seleccionar("#sell-modal .modal-intro").textContent = "Cuéntale a la comunidad qué tienes para ofrecer.";
    boton.innerHTML = "Publicar artículo <span>→</span>";
  }
  seleccionar("#sell-images").disabled = false;
}

function editarProducto(id) {
  const producto = state.products.find(function (item) {
    return String(item.id) === String(id);
  });
  if (!producto || !esPropietario(producto)) {
    mostrarMensaje("Solo puedes editar tus propias publicaciones.");
    return;
  }

  seleccionar("#product-modal").close();
  prepararFormulario(producto);
  seleccionar("#sell-modal").showModal();
}

function eliminarProducto(id) {
  const producto = state.products.find(function (item) {
    return String(item.id) === String(id);
  });
  if (!producto || !esPropietario(producto)) {
    mostrarMensaje("Solo puedes eliminar tus propias publicaciones.");
    return;
  }
  if (!window.confirm("¿Eliminar la publicación \"" + producto.title + "\"?")) return;

  state.products = state.products.filter(function (item) { return String(item.id) !== String(id); });
  state.customProducts = state.customProducts.filter(function (item) { return String(item.id) !== String(id); });
  state.favorites = state.favorites.filter(function (item) { return String(item) !== String(id); });
  state.save("productos", state.customProducts);
  state.save("favoritos", state.favorites);
  seleccionar("#product-modal").close();
  mostrarProductos();
  actualizarResumen();
  mostrarMensaje("Publicación eliminada.");
}

function limpiarFiltros() {
  state.category = "Todos";
  state.query = "";
  state.sort = "recent";
  seleccionar("#search-input").value = "";
  seleccionar("#sort-select").value = "recent";

  document.querySelectorAll(".filter-chip").forEach(function (boton) {
    boton.classList.toggle("selected", boton.dataset.category === "Todos");
  });
  mostrarProductos();
}

seleccionar("#category-filters").addEventListener("click", function (event) {
  const boton = event.target.closest("[data-category]");
  if (!boton) return;

  state.category = boton.dataset.category;
  document.querySelectorAll(".filter-chip").forEach(function (filtro) {
    filtro.classList.toggle("selected", filtro === boton);
  });
  mostrarProductos();
});

seleccionar("#search-input").addEventListener("input", function (event) {
  state.query = event.target.value.trim();
  mostrarProductos();
});

seleccionar("#sort-select").addEventListener("change", function (event) {
  state.sort = event.target.value;
  mostrarProductos();
});

seleccionar("#clear-filters").addEventListener("click", limpiarFiltros);
seleccionar("#reset-search").addEventListener("click", limpiarFiltros);

productGrid.addEventListener("click", function (event) {
  const botonFavorito = event.target.closest("[data-favorite]");
  if (botonFavorito) {
    if (!state.user) {
      iniciarSesion("favorito", Number(botonFavorito.dataset.favorite));
      mostrarMensaje("Inicia sesión para guardar favoritos.");
      return;
    }

    const id = Number(botonFavorito.dataset.favorite);
    cambiarFavorito(id);
    return;
  }

  const tarjeta = event.target.closest("[data-product-id]");
  if (tarjeta) mostrarDetalle(tarjeta.dataset.productId);
});

productGrid.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && event.target.matches(".product-card")) {
    mostrarDetalle(event.target.dataset.productId);
  }
});

document.addEventListener("click", function (event) {
  const botonEditar = event.target.closest("[data-edit-product]");
  if (botonEditar) {
    editarProducto(botonEditar.dataset.editProduct);
    return;
  }

  const botonEliminar = event.target.closest("[data-delete-product]");
  if (botonEliminar) {
    eliminarProducto(botonEliminar.dataset.deleteProduct);
    return;
  }

  const botonPedido = event.target.closest("[data-order]");
  if (botonPedido) {
    seleccionar("#product-modal").close();
    if (!state.user) {
      iniciarSesion("compra", botonPedido.dataset.order);
      return;
    }
    agregarPedido(botonPedido.dataset.order);
  }

  const enlaceSeccion = event.target.closest("[data-view]");
  if (enlaceSeccion) {
    event.preventDefault();
    abrirSeccion(enlaceSeccion.dataset.view);
  }
});

seleccionar("#profile-button").addEventListener("click", function () {
  pendingAction = "";
  pendingProductId = null;
  actualizarPerfil();
  seleccionar("#profile-modal").showModal();
});

seleccionar("#profile-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const datos = new FormData(event.currentTarget);
  const nombre = String(datos.get("name")).trim();
  const email = String(datos.get("email")).trim().toLowerCase();
  const password = String(datos.get("password"));
  const error = seleccionar("#login-error");

  if (!nombre || !correoUASValido(email) || password.length < 4) {
    error.textContent = "Completa tu nombre, usa un correo UAS y escribe una contraseña de prueba de 4 caracteres o más.";
    error.classList.remove("hidden");
    return;
  }

  const user = { name: nombre, email: email };
  event.currentTarget.reset();
  error.classList.add("hidden");
  seleccionar("#profile-modal").close();
  iniciarVerificacion(user);
});

seleccionar("#open-register").addEventListener("click", function () {
  seleccionar("#profile-modal").close();
  seleccionar("#register-form").reset();
  seleccionar("#register-error").classList.add("hidden");
  mostrarCaptcha();
  seleccionar("#register-modal").showModal();
});

seleccionar("#register-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const datos = new FormData(event.currentTarget);
  const nombre = String(datos.get("name")).trim();
  const email = String(datos.get("email")).trim().toLowerCase();
  const password = String(datos.get("password"));
  const respuesta = Number(datos.get("captcha"));
  const error = seleccionar("#register-error");

  if (!correoUASValido(email) || password.length < 4) {
    error.textContent = "Usa un correo UAS y una contraseña de prueba de al menos 4 caracteres.";
    error.classList.remove("hidden");
    return;
  }
  if (respuesta !== captchaAnswer) {
    error.textContent = "La respuesta del CAPTCHA no coincide. Inténtalo otra vez.";
    error.classList.remove("hidden");
    mostrarCaptcha();
    event.currentTarget.elements.captcha.value = "";
    return;
  }

  const user = {
    name: nombre,
    email: email,
    phone: String(datos.get("phone")).trim()
  };
  event.currentTarget.reset();
  error.classList.add("hidden");
  seleccionar("#register-modal").close();
  iniciarVerificacion(user);
});

seleccionar("#two-factor-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const code = String(new FormData(event.currentTarget).get("code")).trim();
  const error = seleccionar("#two-factor-error");

  if (code !== demoCode || !pendingAuthUser) {
    error.textContent = "El código no coincide. Revisa el código de prueba mostrado arriba.";
    error.classList.remove("hidden");
    return;
  }

  state.user = pendingAuthUser;
  pendingAuthUser = null;
  demoCode = "";
  state.save("usuario", state.user);
  actualizarPerfil();
  mostrarProductos();
  mostrarPedidos();
  seleccionar("#two-factor-modal").close();
  mostrarMensaje("Verificación de prueba completada. Ya puedes comprar y vender.");
  continuarDespuesDeLogin();
});

seleccionar("#open-recovery").addEventListener("click", function () {
  seleccionar("#profile-modal").close();
  seleccionar("#recovery-form").reset();
  seleccionar("#recovery-result").classList.add("hidden");
  seleccionar("#recovery-modal").showModal();
});

seleccionar("#recovery-form").addEventListener("submit", function (event) {
  event.preventDefault();
  seleccionar("#recovery-result").textContent =
    "Si el correo o teléfono corresponde a una cuenta, recibirías instrucciones. Esta demo no envía mensajes.";
  seleccionar("#recovery-result").classList.remove("hidden");
});

seleccionar("#logout-button").addEventListener("click", function () {
  state.user = null;
  state.save("usuario", null);
  actualizarPerfil();
  mostrarProductos();
  mostrarPedidos();
  seleccionar("#profile-modal").close();
  abrirSeccion("catalogo");
  mostrarMensaje("Cerraste tu sesión de prueba.");
});

seleccionar("#sell-button").addEventListener("click", function () {
  if (!state.user) {
    iniciarSesion("venta");
    mostrarMensaje("Inicia sesión para publicar un artículo.");
    return;
  }
  prepararFormulario(null);
  seleccionar("#sell-modal").showModal();
});

seleccionar("#sell-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const formulario = event.currentTarget;
  const datos = new FormData(formulario);
  const precio = Number(datos.get("price"));
  const textoImagen = String(datos.get("image")).trim();
  const error = seleccionar("#sell-error");

  if (processingImages) {
    error.textContent = "Espera a que terminen de cargarse las imágenes.";
    error.classList.remove("hidden");
    return;
  }

  if (!Number.isFinite(precio) || precio < 0 || precio > 100000) {
    error.textContent = "Escribe un precio entre $0 y $100,000 MXN.";
    error.classList.remove("hidden");
    return;
  }

  const estabaEditando = editingProductId !== null;
  let urlImagen = "";
  if (textoImagen) {
    try {
      const url = new URL(textoImagen);
      if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("URL no válida");
      urlImagen = url.href;
    } catch (errorImagen) {
      error.textContent = "La imagen debe tener una dirección web HTTP o HTTPS.";
      error.classList.remove("hidden");
      return;
    }
  }

  const imagenes = selectedImages.slice();
  if (urlImagen && !imagenes.includes(urlImagen)) imagenes.push(urlImagen);
  if (imagenes.length > MAX_PRODUCT_IMAGES) {
    error.textContent = "Puedes agregar hasta " + MAX_PRODUCT_IMAGES + " imágenes por publicación.";
    error.classList.remove("hidden");
    return;
  }

  const datosProducto = {
    title: String(datos.get("title")).trim(),
    price: precio,
    category: String(datos.get("category")),
    description: String(datos.get("description")).trim(),
    image: imagenes[0] || "",
    images: imagenes,
    emoji: "✳",
    seller: state.user.name,
    seller_email: state.user.email,
    initials: obtenerIniciales(state.user.name),
  };

  if (editingProductId !== null) {
    const indice = state.products.findIndex(function (item) {
      return String(item.id) === String(editingProductId);
    });
    const indicePropio = state.customProducts.findIndex(function (item) {
      return String(item.id) === String(editingProductId);
    });
    const existente = state.products[indice];

    if (!existente || !esPropietario(existente) || indicePropio === -1) {
      error.textContent = "No se encontró tu publicación para editar.";
      error.classList.remove("hidden");
      return;
    }

    const productoActualizado = Object.assign({}, existente, datosProducto);
    state.products[indice] = productoActualizado;
    state.customProducts[indicePropio] = productoActualizado;
  } else {
    const producto = Object.assign({
      id: Date.now(),
      created_at: new Date().toISOString()
    }, datosProducto);
    state.customProducts.unshift(producto);
    state.products.unshift(producto);
  }

  state.save("productos", state.customProducts);
  editingProductId = null;
  formulario.reset();
  selectedImages = [];
  mostrarPrevisualizacionImagenes();
  error.classList.add("hidden");
  seleccionar("#sell-modal").close();
  mostrarProductos();
  actualizarResumen();
  mostrarMensaje(estabaEditando ? "Tu publicación se actualizó." : "Tu publicación se guardó en esta demo.");
});

seleccionar("#reset-demo").addEventListener("click", function () {
  const confirmacion = window.confirm("¿Quieres borrar los cambios de prueba y empezar de nuevo?");
  if (!confirmacion) return;

  ["productos", "pedidos", "favoritos", "usuario"].forEach(function (nombre) {
    try {
      localStorage.removeItem("itStudentShop." + nombre);
    } catch (error) {
      console.warn("No se pudieron borrar los datos guardados.", error);
    }
  });
  window.location.reload();
});

document.addEventListener("keydown", function (event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    seleccionar("#search-input").focus();
  }
});

actualizarPerfil();
mostrarProductos();
mostrarPedidos();
actualizarResumen();
