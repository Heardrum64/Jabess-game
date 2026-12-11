
// ==================================
// SIPHA APOLOGY LOGIN
// ==================================

// Change this password before publishing.
// This is a demonstration-only client-side login.
const LOGIN_NAME = "Sipha";
const LOGIN_PASSWORD = "sipha123";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const username = document.getElementById("username")
    .value.trim();

  const password = document.getElementById("password")
    .value;

  const error = document.getElementById("loginError");

  if (
    username.toLowerCase() === LOGIN_NAME.toLowerCase() &&
    password === LOGIN_PASSWORD
  ) {

    document.getElementById("loginPage")
      .classList.add("hidden");

    document.getElementById("apologyPage")
      .classList.remove("hidden");

    error.textContent = "";

  } else {

    error.textContent =
      "Incorrect details. Please try again ❤️";

  }
});


// ==================================
// WHATSAPP RESPONSE
// ==================================

const responseForm =
  document.getElementById("responseForm");

responseForm.addEventListener("submit", function(event) {

  event.preventDefault();

  const feeling =
    document.getElementById("feeling").value;

  const response =
    document.getElementById("response").value.trim();

  const nextStep =
    document.getElementById("nextStep").value;

  if (!response) return;

  const message = `
Hello JABESS ❤️

Here is my response, Sipha's message:

MY FEELINGS:
${feeling}

MY MESSAGE:
${response}

WHAT I WANT NEXT:
${nextStep}

❤️
`;

  const phoneNumber = "250792790939";

  const whatsappURL =
    "https://wa.me/" + phoneNumber +
    "?text=" + encodeURIComponent(message);

  window.open(whatsappURL, "_blank");

});
