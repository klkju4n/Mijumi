const carrito = new Map();
const MAX_CANTIDAD_POR_LIBRO = 1;
const lista = document.getElementById("lista");
const totalElemento = document.getElementById("total");
const btnComprar = document.getElementById("btnComprar");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");
const usuarioSesion = document.getElementById("usuarioSesion");

const especialidades = {
    computacion: "Programming",
    electronica: "Sales",
    mecanica: "Food and Beverages"
};

function cargarUsuarioActivo() {
    const controlActivo = sessionStorage.getItem("Usuario Activo");

    if (!controlActivo) {
        window.location.href = "login.html";
        return;
    }

    try {
        const usuarios = JSON.parse(localStorage.getItem("usuario") || "[]");
        const usuario = usuarios.find(registro => registro.control === controlActivo);

        if (!usuario) {
            sessionStorage.removeItem("Usuario Activo");
            window.location.href = "login.html";
            return;
        }

        const nombreCompleto = [
            usuario.nombre,
            usuario.apellidoPaterno,
            usuario.apellidoMaterno
        ].filter(Boolean).join(" ");
        const grupo = usuario.grupo ? `Group ${usuario.grupo}` : "Group not registered";
        const especialidad = especialidades[usuario.especialidad] || usuario.especialidad || "Specialty not registered";
        const turnos = {
            matutino: "Morning",
            vespertino: "Afternoon"
        };
        const turno = turnos[usuario.turno] || usuario.turno || "Shift not registered";

        const nombreElemento = document.createElement("strong");
        nombreElemento.textContent = nombreCompleto;

        const datosElemento = document.createElement("span");
        datosElemento.textContent = `${grupo} · ${turno} · ${especialidad}`;

        usuarioSesion.replaceChildren(nombreElemento, datosElemento);
    } catch (error) {
        console.error("Could not load session data.", error);
        usuarioSesion.textContent = "Unable to load profile.";
    }
}

cargarUsuarioActivo();

btnCerrarSesion.addEventListener("click", () => {
    const confirmar = window.confirm("Are you sure you want to log out?");
    if (!confirmar) return;

    sessionStorage.removeItem("Usuario Activo");
    window.location.href = "login.html";
});

function agregar(nombre, precio) {
    if (carrito.has(nombre)) {
        window.alert("You can only add one copy of each book.");
        return;
    }

    carrito.set(nombre, { precio, cantidad: 1 });
    actualizarCarrito();
}

function cambiarCantidad(nombre, cambio) {
    const producto = carrito.get(nombre);

    if (!producto) return;
    if (cambio > 0 && producto.cantidad >= MAX_CANTIDAD_POR_LIBRO) return;

    producto.cantidad += cambio;

    if (producto.cantidad <= 0) {
        carrito.delete(nombre);
    }

    actualizarCarrito();
}

function eliminar(nombre) {
    carrito.delete(nombre);
    actualizarCarrito();
}

function actualizarCarrito() {
    lista.replaceChildren();
    let total = 0;

    carrito.forEach((producto, nombre) => {
        const subtotal = producto.precio * producto.cantidad;
        total += subtotal;

        const elemento = document.createElement("li");
        elemento.className = "item-carrito";

        const nombreElemento = document.createElement("span");
        nombreElemento.className = "nombre-producto";
        nombreElemento.textContent = nombre;

        const controles = document.createElement("div");
        controles.className = "controles-cantidad";

        const botonMenos = document.createElement("button");
        botonMenos.type = "button";
        botonMenos.textContent = "−";
        botonMenos.setAttribute("aria-label", `Decrease quantity of ${nombre}`);
        botonMenos.addEventListener("click", () => cambiarCantidad(nombre, -1));

        const cantidad = document.createElement("span");
        cantidad.className = "cantidad";
        cantidad.textContent = producto.cantidad;

        const botonMas = document.createElement("button");
        botonMas.type = "button";
        botonMas.textContent = "+";
        botonMas.setAttribute("aria-label", `Increase quantity of ${nombre}`);
        botonMas.disabled = producto.cantidad >= MAX_CANTIDAD_POR_LIBRO;
        botonMas.addEventListener("click", () => cambiarCantidad(nombre, 1));

        const subtotalElemento = document.createElement("strong");
        subtotalElemento.textContent = `$${subtotal}.00`;

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.className = "btn-eliminar";
        botonEliminar.textContent = "Remove";
        botonEliminar.addEventListener("click", () => eliminar(nombre));

        controles.append(botonMenos, cantidad, botonMas);
        elemento.append(nombreElemento, controles, subtotalElemento, botonEliminar);
        lista.appendChild(elemento);
    });

    if (carrito.size === 0) {
        const vacio = document.createElement("li");
        vacio.className = "carrito-vacio";
        vacio.textContent = "Your cart is empty.";
        lista.appendChild(vacio);
    }

    totalElemento.textContent = total;
    btnComprar.disabled = carrito.size === 0;
}

btnComprar.addEventListener("click", () => {
    if (carrito.size === 0) return;

    const total = totalElemento.textContent;
    const confirmado = window.confirm(`Confirm your purchase for $${total}.00?`);

    if (confirmado) {
        carrito.clear();
        actualizarCarrito();
        window.alert("Purchase completed successfully!");
    }
});

actualizarCarrito();
