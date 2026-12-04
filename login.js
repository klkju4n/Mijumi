//COMENTARIO DE MILENA//
//agarra lo que escribiste , lo compara con los usuarios guardados en el navegador, y si coinciden te dejan entrar a inicio.html,si no te dice que esta mal.//
const formulario = document.getElementById('login-form');

formulario.addEventListener('submit', function(event) {
  event.preventDefault();

  const control = document.getElementById("control").value.trim();
  const password = document.getElementById("password").value;
  let usuarios;

  try {
    usuarios = JSON.parse(localStorage.getItem("usuario") || "[]");
  } catch (error) {
    console.error("No se pudieron leer los usuarios guardados.", error);
    alert("No se pudieron leer los registros guardados.");
    return;
  }

  if (!Array.isArray(usuarios)) {
    alert("Los datos de usuarios guardados no tienen el formato esperado.");
    return;
  }

  const usuario = usuarios.find(
    usuario => usuario.control === control && usuario.password === password
  );

  if (!usuario) {
    alert("Número de control o contraseña incorrectos.");
    return;
  }

  sessionStorage.setItem("Usuario Activo", usuario.control);
  alert(`¡Bienvenido, ${usuario.nombre}!`);
  window.location.href = "inicio.html";
});
