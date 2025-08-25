const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const startButton = document.getElementById('startButton');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Jogo
let player, food, obstacles, score, level, isRunning;

// Cores
const COLORS = {
  player: '#00eeffff',
  food: '#ffd23dff',
  obstacle: '#16007aff',
  bg: '#1e1e1e',
};

function startGame() {
  score = 0;
  level = 1;
  isRunning = true;

  player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 20,
    speed: 3,
    dx: 0,
    dy: 0,
    direction: 0
  };

  food = spawnFood();
  obstacles = spawnObstacles(level);
  updateScore();
  gameLoop();
}

function spawnFood() {
  const margin = 50; // margem de segurança da borda
  return {
    x: Math.random() * (canvas.width - margin * 2) + margin,
    y: Math.random() * (canvas.height - margin * 2) + margin,
    radius: 10
  };
}

function spawnObstacles(count) {
  const list = [];
  for (let i = 0; i < count + 2; i++) {
    list.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      w: 50,
      h: 50,
      dx: Math.random() < 0.5 ? 1 : -1,
      dy: Math.random() < 0.5 ? 1 : -1,
      speed: 1 + level * 0.3
    });
  }
  return list;
}

function updateScore() {
  scoreDisplay.textContent = `Pontos: ${score} | Nível: ${level}`;
}

function drawPacman(p) {
  const openMouth = 0.3;
  const angleOffset = Math.atan2(p.dy, p.dx);

  ctx.fillStyle = COLORS.player;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.arc(
    p.x,
    p.y,
    p.radius,
    angleOffset + openMouth,
    angleOffset - openMouth,
    false
  );
  ctx.closePath();
  ctx.fill();
}

function gameLoop() {
  if (!isRunning) return;

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Movimento
  player.x += player.dx * player.speed;
  player.y += player.dy * player.speed;

  // ⛔ Game Over se encostar nas bordas
  if (
    player.x - player.radius <= 0 ||
    player.x + player.radius >= canvas.width ||
    player.y - player.radius <= 0 ||
    player.y + player.radius >= canvas.height
  ) {
    isRunning = false;
    scoreDisplay.textContent += ' — Game Over!';
    return;
  }

  // Desenhar Pac-Man
  drawPacman(player);

  // Desenhar comida
  ctx.fillStyle = COLORS.food;
  ctx.beginPath();
  ctx.arc(food.x, food.y, food.radius, 0, Math.PI * 2);
  ctx.fill();

  // Obstáculos
  obstacles.forEach(obs => {
    obs.x += obs.dx * obs.speed;
    obs.y += obs.dy * obs.speed;

    if (obs.x <= 0 || obs.x + obs.w >= canvas.width) obs.dx *= -1;
    if (obs.y <= 0 || obs.y + obs.h >= canvas.height) obs.dy *= -1;

    ctx.fillStyle = COLORS.obstacle;
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

    // Colisão com jogador
    if (
      player.x + player.radius > obs.x &&
      player.x - player.radius < obs.x + obs.w &&
      player.y + player.radius > obs.y &&
      player.y - player.radius < obs.y + obs.h
    ) {
      isRunning = false;
      scoreDisplay.textContent += ' — Game Over!';
      return;
    }
  });

  // Comer comida
  const dist = Math.hypot(player.x - food.x, player.y - food.y);
  if (dist < player.radius + food.radius) {
    score++;
    player.radius += 1;
    food = spawnFood();
    if (score % 5 === 0) {
      level++;
      player.speed += 0.5;
      obstacles = spawnObstacles(level);
    }
    updateScore();
  }

  requestAnimationFrame(gameLoop);
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;

  const angle = Math.atan2(cy - player.y, cx - player.x);
  player.dx = Math.cos(angle);
  player.dy = Math.sin(angle);
});

startButton.addEventListener('click', startGame);
