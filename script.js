const canvas = document.getElementById("artCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth * 0.8;
canvas.height = window.innerHeight * 0.6;

let shapes = [];
let mouse = { x: canvas.width / 2, y: canvas.height / 2 };

// Read controls
function getSettings() {
  return {
    count: parseInt(document.getElementById("shapeCount").value),
    glow: parseInt(document.getElementById("glow").value),
    size: parseInt(document.getElementById("size").value)
  };
}

// Shape constructor
class Shape {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = Math.random() * getSettings().size;
    this.angle = Math.random() * Math.PI * 2;
    this.speed = Math.random() * 0.5;
    this.hue = Math.floor(Math.random() * 360);
    this.type = ["circle", "triangle", "line"][Math.floor(Math.random() * 3)];
  }

  update() {
    this.angle += 0.01;
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // Mouse repulsion
    const dx = this.x - mouse.x;
    const dy = this.y - mouse.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 100) {
      this.x += dx / dist;
      this.y += dy / dist;
    }
  }

  draw() {
    const settings = getSettings();

    if (settings.glow > 0) {
      ctx.shadowBlur = settings.glow;
      ctx.shadowColor = `hsla(${this.hue},100%,60%,1)`;
    } else {
      ctx.shadowBlur = 0;
      ctx.shadowColor = "transparent";
    }

    ctx.fillStyle = `hsla(${this.hue},100%,50%,0.7)`;

    ctx.beginPath();
    if (this.type === "circle") {
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    } else if (this.type === "triangle") {
      ctx.moveTo(this.x, this.y - this.radius);
      ctx.lineTo(this.x - this.radius, this.y + this.radius);
      ctx.lineTo(this.x + this.radius, this.y + this.radius);
      ctx.closePath();
    } else if (this.type === "line") {
      ctx.moveTo(this.x - this.radius, this.y);
      ctx.lineTo(this.x + this.radius, this.y);
    }
    ctx.fill();
  }
}

// Generate shapes
function generateArt() {
  shapes = [];
  const settings = getSettings();
  for (let i = 0; i < settings.count; i++) {
    shapes.push(new Shape(Math.random() * canvas.width, Math.random() * canvas.height));
  }
}

// Animate loop
function animate() {
  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  shapes.forEach(shape => {
    shape.update();
    shape.draw();
  });
  requestAnimationFrame(animate);
}

// Mouse tracking
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

// Buttons
document.getElementById("regenBtn").addEventListener("click", generateArt);
document.getElementById("downloadBtn").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "generative-art.png";
  link.href = canvas.toDataURL();
  link.click();
});

// Sliders should trigger regeneration
document.getElementById("shapeCount").addEventListener("input", generateArt);
document.getElementById("size").addEventListener("input", generateArt);

// Initialize
generateArt();
animate();