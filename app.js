
/* ==================================
   NEW YEAR 2027
   JavaScript Functionality
================================== */

// Your WhatsApp number
const WHATSAPP_NUMBER = "250792790939";

// Open the message form
function openMessage() {

    const section = document.getElementById("messageSection");

    section.style.display = "block";

    section.scrollIntoView({
        behavior: "smooth"
    });

}

// Handle message submission
const messageForm = document.getElementById("messageForm");

messageForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Collect visitor information
    const sender = document.getElementById("sender").value.trim();

    const category = document.getElementById("category").value;

    const message = document.getElementById("message").value.trim();

    // Validate message
    if (!message) {

        alert("Please write a message first.");

        return;

    }

    // Build WhatsApp message
    const whatsappMessage = `
🎆 NEW YEAR 2027 🎆

Someone has shared something with you!

👤 From: ${sender || "Anonymous"}

📌 Category: ${category}

💌 Message:

${message}

✨ Sent through your New Year 2027 website.
    `;

    // Encode message
    const encodedMessage = encodeURIComponent(whatsappMessage);

    // Create WhatsApp URL
    const whatsappURL =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

    // Open WhatsApp
    window.open(
        whatsappURL,
        "_blank"
    );

});

// Welcome message in console
console.log("NEW YEAR 2027 website loaded successfully 🎆");
