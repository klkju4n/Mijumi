//cOMENTARIO DE Juan, esta aprte del codigo agarra todos los datos del formulario revisa que las contraseñas coincidan y tengan 8 caracteres, luego busca en el localstorage si ya existe un usuario con ese numero de controlpara no registarlo 2 veces//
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
    mostrarMensaje("Las contraseñas no coinciden.", false);
    return;
  }
  if (password.length < 8) {
    mostrarMensaje("La contraseña debe tener al menos 8 caracteres.", false);
    return;
  }

  let usuarios;
  try {
    usuarios = JSON.parse(localStorage.getItem("usuario") || "[]"); 
  } catch (error) {
    console.error("No se pudieron leer los usuarios guardados.", error);
    mostrarMensaje("No se pudieron leer los registros guardados. Revisa los datos del navegador.", false);
    return;
  }

  if (!Array.isArray(usuarios)) {
    mostrarMensaje("Los datos de usuarios guardados no tienen el formato esperado.", false);
    return;
  }
//Aqui en esta funcion hace verificar que los datos esten puestos//
  const existeUsuario = usuarios.some(usuario => usuario.control === control);

  if (existeUsuario) {
    mostrarMensaje("El número de control ya está registrado.", false);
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
//Ya aqui ya es la parte en donde te alerta si pudiste entrar o no//
  usuarios.push(nuevoUsuario);
  try {
    localStorage.setItem("usuario", JSON.stringify(usuarios));
  } catch (error) {
    console.error("No se pudo guardar el usuario.", error);
    mostrarMensaje("No se pudo guardar el registro en este navegador.", false);
    return;
  }

  mostrarMensaje("Registro exitoso. Ya puedes iniciar sesión.", true);
  formularioRegistro.reset();
});

function mostrarMensaje(texto, exito) {
  mensajeRegistro.textContent = texto;
  mensajeRegistro.className = exito
    ? 'alert alert-success mt-3'
    : 'alert alert-danger mt-3';
}
