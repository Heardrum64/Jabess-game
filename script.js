
// =============================
// KEVIN'S BIRTHDAY INTERACTIONS
// =============================

const celebrateBtn = document.getElementById("celebrateBtn");
const surprise = document.getElementById("surprise");

// Open birthday surprise
celebrateBtn.addEventListener("click", () => {

    surprise.classList.toggle("hidden");

    if (!surprise.classList.contains("hidden")) {
        celebrateBtn.innerHTML = "CLOSE SURPRISE ✦";
        launchConfetti();
    } else {
        celebrateBtn.innerHTML = "OPEN YOUR SURPRISE ✦";
    }

});

// Golden particle background
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createParticles() {
    particles = [];

    for (let i = 0; i < 55; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 0.5,
            speed: Math.random() * 0.5 + 0.1,
            opacity: Math.random()
        });
    }
}

createParticles();

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
        p.y -= p.speed;

        if (p.y < 0) {
            p.y = canvas.height;
            p.x = Math.random() * canvas.width;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(226, 183, 90, ${p.opacity})`;
        ctx.fill();
    });

    requestAnimationFrame(animateParticles);
}

animateParticles();

// Confetti celebration
function launchConfetti() {

    const colors = [
        "#d6ad55",
        "#f9e4a7",
        "#ffffff",
        "#b88a35"
    ];

    for (let i = 0; i < 100; i++) {

        const piece = document.createElement("div");

        piece.style.position = "fixed";
        piece.style.left = Math.random() * 100 + "vw";
        piece.style.top = "-20px";
        piece.style.width = "7px";
        piece.style.height = "12px";
        piece.style.background =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.zIndex = "10";
        piece.style.pointerEvents = "none";

        document.body.appendChild(piece);

        const fall = piece.animate([
            {
                transform: "translateY(0) rotate(0deg)",
                opacity: 1
            },
            {
                transform:
                    `translateY(${window.innerHeight + 50}px) rotate(720deg)`,
                opacity: 0
            }
        ], {
            duration: 2500 + Math.random() * 2000,
            easing: "linear"
        });

        fall.onfinish = () => piece.remove();
    }
}
