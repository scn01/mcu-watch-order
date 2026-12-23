// starfield background
{
const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let stars = [];

let lastWidth = 0;
function resize() {
  canvas.height = innerHeight * devicePixelRatio;
  if (innerWidth === lastWidth) return;   // height-only change (phone address bar): keep the stars
  lastWidth = innerWidth;
  canvas.width = innerWidth * devicePixelRatio;
  const count = Math.min(260, Math.floor(innerWidth / 4));
  stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      z: Math.random() * 0.8 + 0.2,   // depth: size, speed, brightness
      t: Math.random() * 6            // twinkle offset
    });
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  for (const s of stars) {
    s.t += 0.02;
    s.y += s.z * 0.25 * devicePixelRatio;
    if (s.y > canvas.height) {
      s.y = 0;
      s.x = Math.random() * canvas.width;
    }
    ctx.globalAlpha = (0.35 + 0.65 * Math.abs(Math.sin(s.t))) * s.z;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.z * 1.3 * devicePixelRatio, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!reduceMotion) requestAnimationFrame(draw);
}

addEventListener("resize", () => {
  resize();
  if (reduceMotion) draw();
});
resize();
draw();
}
