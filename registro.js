// Validates registration details and saves the user in localStorage.
const formularioRegistro = document.getElementById('registroForm');
const mensajeRegistro = document.getElementById('registroMensaje');

formularioRegistro.addEventListener('submit', function(event) {
  event.preventDefault();
  mensajeRegistro.textContent = '';
  mensajeRegistro.className = 'mt-3';

  const control = document.getElementById("control").value.trim();
  const password = document.getElementById("password").value;
  const nombre = document.getElementById("nombre").value.trim();
  const apellidoPaterno = document.getElementById("apellidoPaterno").value.trim();
  const apellidoMaterno = document.getElementById("apellidoMaterno").value.trim();
  const semestre = document.getElementById("semestre").value;
  const grupo = document.getElementById("grupo").value.trim();
  const turno = document.getElementById("turno").value;
  const especialidad = document.getElementById("especialidad").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (password !== confirmPassword) {
    mostrarMensaje("Passwords do not match.", false);
    return;
  }
  if (password.length < 8) {
    mostrarMensaje("The password must contain at least 8 characters.", false);
    return;
  }

  let usuarios;
  try {
    usuarios = JSON.parse(localStorage.getItem("usuario") || "[]");
  } catch (error) {
    console.error("The saved users could not be read.", error);
    mostrarMensaje("The saved records could not be read. Check the browser data.", false);
    return;
  }

  if (!Array.isArray(usuarios)) {
    mostrarMensaje("The saved user data has an unexpected format.", false);
    return;
  }

  const existeUsuario = usuarios.some(usuario => usuario.control === control);

  if (existeUsuario) {
    mostrarMensaje("This student ID is already registered.", false);
    return;
  }

  const nuevoUsuario = {
    control,
    password,
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    semestre,
    grupo,
    turno,
    especialidad
  };

  usuarios.push(nuevoUsuario);
  try {
    localStorage.setItem("usuario", JSON.stringify(usuarios));
  } catch (error) {
    console.error("The user could not be saved.", error);
    mostrarMensaje("The registration could not be saved in this browser.", false);
    return;
  }

  mostrarMensaje("Registration successful. You can now log in.", true);
  formularioRegistro.reset();
});

function mostrarMensaje(texto, exito) {
  mensajeRegistro.textContent = texto;
  mensajeRegistro.className = exito
    ? 'alert alert-success mt-3'
    : 'alert alert-danger mt-3';
}
