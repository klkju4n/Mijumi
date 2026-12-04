// Compares the submitted credentials with the users saved in the browser.
const formulario = document.getElementById('login-form');

formulario.addEventListener('submit', function(event) {
  event.preventDefault();

  const control = document.getElementById("control").value.trim();
  const password = document.getElementById("password").value;
  let usuarios;

  try {
    usuarios = JSON.parse(localStorage.getItem("usuario") || "[]");
  } catch (error) {
    console.error("The saved users could not be read.", error);
    alert("The saved registration data could not be read.");
    return;
  }

  if (!Array.isArray(usuarios)) {
    alert("The saved user data has an unexpected format.");
    return;
  }

  const usuario = usuarios.find(
    usuario => usuario.control === control && usuario.password === password
  );

  if (!usuario) {
    alert("Incorrect student ID or password.");
    return;
  }

  sessionStorage.setItem("Usuario Activo", usuario.control);
  alert(`Welcome, ${usuario.nombre}!`);
  window.location.href = "inicio.html";
});
