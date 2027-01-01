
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

/* =================================
   FLOATING GOLD PARTICLES
================================= */

const particleContainer =
    document.getElementById("particles");

function createParticle() {

    const particle = document.createElement("div");

    particle.className = "particle";

    particle.style.left =
        Math.random() * 100 + "%";

    particle.style.animationDuration =
        (5 + Math.random() * 8) + "s";

    particle.style.animationDelay =
        Math.random() * 3 + "s";

    particle.style.opacity =
        Math.random();

    particleContainer.appendChild(particle);

    setTimeout(() => {
        particle.remove();
    }, 15000);

}

for (let i = 0; i < 35; i++) {
    createParticle();
}

setInterval(createParticle, 500);


/* =================================
   FIREWORKS ENGINE
================================= */

const canvas = document.getElementById("fireworks");

const ctx = canvas.getContext("2d");

let particles = [];

function resizeCanvas() {

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * dpr;

    canvas.height = window.innerHeight * dpr;

    canvas.style.width = window.innerWidth + "px";

    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);


function createFirework(x, y) {

    const colors = [
        "#d6b66e",
        "#f5dfaa",
        "#ffffff",
        "#c99b45"
    ];

    const color = colors[
        Math.floor(Math.random() * colors.length)
    ];

    for (let i = 0; i < 45; i++) {

        const angle = Math.random() * Math.PI * 2;

        const speed = 1 + Math.random() * 3;

        particles.push({

            x: x,

            y: y,

            vx: Math.cos(angle) * speed,

            vy: Math.sin(angle) * speed,

            alpha: 1,

            color: color,

            size: 1 + Math.random() * 2

        });

    }

}


function animateFireworks() {

    ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

    particles.forEach((p, index) => {

        p.x += p.vx;

        p.y += p.vy;

        p.vy += 0.025;

        p.alpha -= 0.012;

        ctx.globalAlpha = Math.max(0, p.alpha);

        ctx.fillStyle = p.color;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        if (p.alpha <= 0) {

            particles.splice(index, 1);

        }

    });

    ctx.globalAlpha = 1;

    requestAnimationFrame(animateFireworks);

}

animateFireworks();


/* Launch occasional fireworks */

setInterval(() => {

    createFirework(

        Math.random() * window.innerWidth,

        Math.random() * window.innerHeight * 0.55

    );

}, 1800);

