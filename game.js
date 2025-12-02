// Kiro Golf - Planetary Edition
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ScoreManager Module - Handles score persistence with LocalStorage
const ScoreManager = {
  STORAGE_KEY: 'kiroGolfScores',
  VERSION: 1,

  // Load scores from LocalStorage
  loadScores() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) {
        return this.getDefaultScores();
      }

      const parsed = JSON.parse(data);

      // Validate structure
      if (!parsed || typeof parsed !== 'object' || !parsed.scores) {
        console.warn('Invalid score data structure, resetting to defaults');
        return this.getDefaultScores();
      }

      // Validate each planet's data
      const validatedScores = {};
      for (const planet of ['earth', 'mars', 'jupiter']) {
        if (parsed.scores[planet] &&
            typeof parsed.scores[planet].highScore === 'number' &&
            typeof parsed.scores[planet].lastScore === 'number' &&
            typeof parsed.scores[planet].gamesPlayed === 'number') {
          validatedScores[planet] = parsed.scores[planet];
        } else {
          validatedScores[planet] = {
            highScore: null,
            lastScore: null,
            gamesPlayed: 0
          };
        }
      }

      return {
        version: this.VERSION,
        scores: validatedScores
      };
    } catch (error) {
      console.error('Error loading scores:', error);
      return this.getDefaultScores();
    }
  },

  // Get default score structure
  getDefaultScores() {
    return {
      version: this.VERSION,
      scores: {
        earth: { highScore: null, lastScore: null, gamesPlayed: 0 },
        mars: { highScore: null, lastScore: null, gamesPlayed: 0 },
        jupiter: { highScore: null, lastScore: null, gamesPlayed: 0 }
      }
    };
  },

  // Save current game score
  saveScore(planet, score) {
    try {
      const data = this.loadScores();
      const planetData = data.scores[planet];

      // Update last score
      planetData.lastScore = score;
      planetData.gamesPlayed++;

      // Update high score if this is better (lower is better in golf)
      if (planetData.highScore === null || score < planetData.highScore) {
        planetData.highScore = score;
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.warn('LocalStorage quota exceeded, cannot save score');
      } else {
        console.error('Error saving score:', error);
      }
      return false;
    }
  },

  // Check if current score is a new high score
  isNewHighScore(planet, score) {
    const data = this.loadScores();
    const planetData = data.scores[planet];
    return planetData.highScore === null || score < planetData.highScore;
  },

  // Get high score for a planet
  getHighScore(planet) {
    const data = this.loadScores();
    return data.scores[planet].highScore;
  },

  // Reset all scores (for testing or user request)
  resetScores() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Error resetting scores:', error);
      return false;
    }
  }
};

// VisualEffects Module - Manages animated visual effects (clouds and confetti)
const VisualEffects = {
  clouds: [],
  confettiParticles: [],
  confettiColors: ['#790ECB', '#9B3FE0', '#B87AED', '#ffffff'], // Kiro brand colors

  // Initialize clouds with random positions
  initClouds(count = 5) {
    this.clouds = [];
    for (let i = 0; i < count; i++) {
      this.clouds.push({
        x: Math.random() * canvas.width,
        y: 50 + Math.random() * 200, // Random Y between 50-250
        width: 60 + Math.random() * 80, // Random width 60-140
        height: 30 + Math.random() * 40, // Random height 30-70
        speed: 0.3 + Math.random() * 0.5, // Random speed 0.3-0.8
        opacity: 0.3 + Math.random() * 0.5 // Random opacity 0.3-0.8
      });
    }
  },

  // Update cloud positions
  updateClouds() {
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed;

      // Wrap around when cloud goes off screen
      if (cloud.x > canvas.width + cloud.width) {
        cloud.x = -cloud.width;
      }
    }
  },

  // Render clouds
  renderClouds(ctx) {
    for (const cloud of this.clouds) {
      // Use semi-transparent white/gray
      ctx.fillStyle = `rgba(255, 255, 255, ${cloud.opacity})`;

      // Draw cloud using overlapping circles for a fluffy appearance
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, cloud.height * 0.5, 0, Math.PI * 2);
      ctx.arc(cloud.x + cloud.width * 0.3, cloud.y - cloud.height * 0.2, cloud.height * 0.6, 0, Math.PI * 2);
      ctx.arc(cloud.x + cloud.width * 0.6, cloud.y, cloud.height * 0.5, 0, Math.PI * 2);
      ctx.arc(cloud.x + cloud.width * 0.8, cloud.y + cloud.height * 0.1, cloud.height * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  // Trigger confetti celebration
  triggerConfetti() {
    const particleCount = 50 + Math.floor(Math.random() * 51); // 50-100 particles

    for (let i = 0; i < particleCount; i++) {
      this.confettiParticles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 200, // Spread around center
        y: canvas.height / 3,
        vx: (Math.random() - 0.5) * 10, // Random horizontal velocity
        vy: -5 - Math.random() * 10, // Upward velocity
        color: this.confettiColors[Math.floor(Math.random() * this.confettiColors.length)],
        size: 6 + Math.random() * 8, // Random size 6-14
        rotation: Math.random() * Math.PI * 2, // Random initial rotation
        rotationSpeed: (Math.random() - 0.5) * 0.3, // Random rotation speed
        lifetime: 120 + Math.floor(Math.random() * 60) // 120-180 frames (2-3 seconds at 60fps)
      });
    }
  },

  // Update confetti particles
  updateConfetti() {
    const gravity = 0.3; // Confetti gravity

    for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
      const particle = this.confettiParticles[i];

      // Apply physics
      particle.vy += gravity;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.rotationSpeed;

      // Decrease lifetime
      particle.lifetime--;

      // Remove particle if lifetime expired or off screen
      if (particle.lifetime <= 0 || particle.y > canvas.height) {
        this.confettiParticles.splice(i, 1);
      }
    }
  },

  // Render confetti particles
  renderConfetti(ctx) {
    for (const particle of this.confettiParticles) {
      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);

      // Draw confetti as a rectangle
      ctx.fillStyle = particle.color;
      ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);

      ctx.restore();
    }
  },

  // Check if confetti is active
  isConfettiActive() {
    return this.confettiParticles.length > 0;
  }
};

// Kiro Brand Colors
const COLORS = {
  purple500: '#790ECB',
  purple400: '#9B3FE0',
  purple300: '#B87AED',
  black900: '#0a0a0a',
  prey900: '#1a1a1a',
  prey750: '#2a2a2a',
  prey700: '#3a3a3a',
  white: '#ffffff',
  prey300: '#b0b0b0'
};

// Game States
const STATES = {
  PLANET_SELECT: 'planet_select',
  START: 'start',
  AIMING: 'aiming',
  CHARGING: 'charging',
  PLAYING: 'playing',
  HOLE_COMPLETE: 'hole_complete',
  GAME_COMPLETE: 'game_complete'
};

// Planets Configuration
const PLANETS = {
  earth: { name: 'Earth', gravity: 1, color: '#4A90E2' },
  mars: { name: 'Mars', gravity: 0.6, color: '#E27B58' },
  jupiter: { name: 'Jupiter', gravity: 2.0, color: '#D4A574' }
};

// Game State
const game = {
  state: STATES.PLANET_SELECT,
  selectedPlanet: null,
  currentHole: 1,
  currentStrokes: 0,
  totalStrokes: 0,
  angle: 0,
  power: 0,
  maxPower: 100,
  powerDirection: 1,
  kiroImage: null,
  imageLoaded: false,
  highScores: {
    earth: null,
    mars: null,
    jupiter: null
  },
  isNewHighScore: false
};

// Player (Kiro character)
const player = {
  x: 100,
  y: 0,
  width: 50,
  height: 50
};

// Ball
const ball = {
  x: 0,
  y: 0,
  radius: 8,
  vx: 0,
  vy: 0,
  isMoving: false,
  friction: 0.98,
  bounceDamping: 0.7
};

// Hole
const hole = {
  x: 0,
  y: 0,
  radius: 15
};

// Obstacles
let obstacles = [];

// Input
const keys = {
  up: false,
  down: false,
  space: false
};

// Constants
const GROUND_Y = 650;

// Level Configurations
const LEVELS = [
  {
    holeX: 1050,
    obstacles: [
      { x: 400, y: GROUND_Y - 80, width: 100, height: 80 },
      { x: 700, y: GROUND_Y - 60, width: 80, height: 60 }
    ]
  },
  {
    holeX: 1000,
    obstacles: [
      { x: 350, y: GROUND_Y - 100, width: 120, height: 100 },
      { x: 600, y: GROUND_Y - 70, width: 90, height: 70 },
      { x: 850, y: GROUND_Y - 50, width: 70, height: 50 }
    ]
  },
  {
    holeX: 1100,
    obstacles: [
      { x: 300, y: GROUND_Y - 90, width: 80, height: 90 },
      { x: 500, y: GROUND_Y - 60, width: 100, height: 60 },
      { x: 750, y: GROUND_Y - 120, width: 90, height: 120 },
      { x: 950, y: GROUND_Y - 70, width: 80, height: 70 }
    ]
  }
];

// Load Kiro Image
function loadKiroImage() {
  game.kiroImage = new Image();
  game.kiroImage.onload = () => {
    game.imageLoaded = true;
  };
  game.kiroImage.onerror = () => {
    console.warn('Could not load kiro.png, using fallback');
    game.imageLoaded = false;
  };
  game.kiroImage.src = 'kiro.png';
}

// Initialize Level
function initLevel() {
  const level = LEVELS[game.currentHole - 1];
  player.y = GROUND_Y - player.height;
  hole.x = level.holeX;
  hole.y = GROUND_Y;
  obstacles = level.obstacles.map(obs => ({ ...obs }));

  ball.x = player.x + player.width / 2;
  ball.y = GROUND_Y - ball.radius;
  ball.vx = 0;
  ball.vy = 0;
  ball.isMoving = false;

  game.currentStrokes = 0;
  game.angle = 0;
  game.power = 0;
  game.powerDirection = 1;
  updateScoreDisplay();
}

// Update Score Display
function updateScoreDisplay() {
  document.getElementById('current-hole').textContent = game.currentHole;
  document.getElementById('current-strokes').textContent = game.currentStrokes;
  document.getElementById('total-strokes').textContent = game.totalStrokes;

  // Update high score display
  const highScoreDisplay = document.getElementById('high-score-display');
  const highScoreElement = document.getElementById('high-score');
  if (highScoreDisplay && highScoreElement && game.selectedPlanet) {
    const highScore = game.highScores[game.selectedPlanet];
    if (highScore !== null) {
      highScoreElement.textContent = highScore;
      highScoreDisplay.style.display = 'block';
    } else {
      highScoreDisplay.style.display = 'none';
    }
  }
}

// Input Handlers
document.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowUp') keys.up = true;
  if (e.code === 'ArrowDown') keys.down = true;
  if (e.code === 'Space') {
    e.preventDefault();
    keys.space = true;
    handleSpacePress();
  }
  if (e.code === 'Escape') {
    e.preventDefault();
    handleEscapePress();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowUp') keys.up = false;
  if (e.code === 'ArrowDown') keys.down = false;
  if (e.code === 'Space') {
    keys.space = false;
    handleSpaceRelease();
  }
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  if (game.state === STATES.PLANET_SELECT) {
    handlePlanetClick(mouseX, mouseY);
  } else if (game.state === STATES.START) {
    game.state = STATES.AIMING;
  }
});

function handleSpacePress() {
  if (game.state === STATES.PLANET_SELECT) return;

  if (game.state === STATES.START) {
    game.state = STATES.AIMING;
  } else if (game.state === STATES.AIMING && !ball.isMoving) {
    game.state = STATES.CHARGING;
    game.power = 1;
    game.powerDirection = 1;
  } else if (game.state === STATES.CHARGING) {
    shootBall();
    game.state = STATES.PLAYING;
  } else if (game.state === STATES.HOLE_COMPLETE || game.state === STATES.GAME_COMPLETE) {
    restartLevel();
  }
}

function handleSpaceRelease() {
  // No longer needed for power control
}

function handleEscapePress() {
  // Return to planet selection screen
  game.state = STATES.PLANET_SELECT;
  game.selectedPlanet = null;
  game.currentHole = 1;
  game.totalStrokes = 0;
  game.currentStrokes = 0;
  game.angle = 0;
  game.power = 0;
  game.powerDirection = 1;
}

function handlePlanetClick(mouseX, mouseY) {
  const planetButtons = [
    { name: 'earth', x: 400, y: 300, width: 150, height: 60 },
    { name: 'mars', x: 525, y: 300, width: 150, height: 60 },
    { name: 'jupiter', x: 650, y: 300, width: 150, height: 60 }
  ];

  for (const btn of planetButtons) {
    if (mouseX >= btn.x && mouseX <= btn.x + btn.width &&
        mouseY >= btn.y && mouseY <= btn.y + btn.height) {
      game.selectedPlanet = btn.name;
      game.state = STATES.START;

      // Reset game state for new planet
      game.currentHole = 1;
      game.totalStrokes = 0;
      game.currentStrokes = 0;
      player.x = 100; // Reset Kiro position

      // Load high score for selected planet
      game.highScores[btn.name] = ScoreManager.getHighScore(btn.name);
      game.isNewHighScore = false;

      initLevel();
      break;
    }
  }
}

// Shoot Ball
function shootBall() {
  const angleRad = (game.angle * Math.PI) / 180;
  const powerMultiplier = 0.15; // Adjust this to control ball speed
  const powerFactor = game.power * powerMultiplier;

  ball.vx = Math.cos(angleRad) * powerFactor;
  ball.vy = Math.sin(angleRad) * powerFactor;
  ball.isMoving = true;

  game.currentStrokes++;
  game.totalStrokes++;
  updateScoreDisplay();

  game.power = 0;
}

// Restart Level
function restartLevel() {
  if (game.state === STATES.GAME_COMPLETE) {
    // Return to planet selection after completing all holes
    game.state = STATES.PLANET_SELECT;
    game.selectedPlanet = null;
    game.currentHole = 1;
    game.totalStrokes = 0;
    game.currentStrokes = 0;
    game.angle = 0;
    game.power = 0;
    game.powerDirection = 1;
  } else {
    game.state = STATES.AIMING;
    initLevel();
  }
}

// Update Game Logic
function update() {
  // Update clouds continuously across all game states
  VisualEffects.updateClouds();

  // Update confetti if active
  VisualEffects.updateConfetti();

  if (game.state === STATES.AIMING) {
    // Adjust angle (360 degrees)
    if (keys.up) game.angle = (game.angle - 2 + 360) % 360;
    if (keys.down) game.angle = (game.angle + 2) % 360;
  }

  if (game.state === STATES.CHARGING) {
    // Oscillate power between 1 and 100 (slower)
    game.power += game.powerDirection * 1.5;

    if (game.power >= game.maxPower) {
      game.power = game.maxPower;
      game.powerDirection = -1;
    } else if (game.power <= 1) {
      game.power = 1;
      game.powerDirection = 1;
    }
  }

  if (game.state === STATES.PLAYING && ball.isMoving) {
    const gravity = PLANETS[game.selectedPlanet].gravity;

    // Apply gravity
    ball.vy += gravity * 0.5;

    // Update position
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Apply friction when on ground
    if (ball.y + ball.radius >= GROUND_Y) {
      ball.y = GROUND_Y - ball.radius;
      ball.vy *= -ball.bounceDamping;
      ball.vx *= ball.friction;

      if (Math.abs(ball.vy) < 0.5) {
        ball.vy = 0;
      }
      if (Math.abs(ball.vx) < 0.1) {
        ball.vx = 0;
      }
    }

    // Wall collisions
    if (ball.x - ball.radius <= 0) {
      ball.x = ball.radius;
      ball.vx *= -ball.bounceDamping;
    }
    if (ball.x + ball.radius >= canvas.width) {
      ball.x = canvas.width - ball.radius;
      ball.vx *= -ball.bounceDamping;
    }

    // Obstacle collisions
    for (const obs of obstacles) {
      if (checkBallObstacleCollision(ball, obs)) {
        resolveBallObstacleCollision(ball, obs);
      }
    }

    // Check if ball in hole (on ground level with gravity pull)
    const distToHole = Math.sqrt((ball.x - hole.x) ** 2 + (ball.y - hole.y) ** 2);

    // Ball rolls into hole if close enough and on ground
    if (distToHole < hole.radius * 2 && ball.y + ball.radius >= GROUND_Y - 5) {
      // Apply gravity pull towards hole center
      const pullStrength = 0.5;
      const dx = hole.x - ball.x;
      const dy = GROUND_Y - ball.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 0.1) {
        ball.vx += (dx / dist) * pullStrength;
        ball.vy += (dy / dist) * pullStrength;
      }

      // Check if ball is in the hole
      if (distToHole < hole.radius * 0.8) {
        ball.isMoving = false;
        ball.vx = 0;
        ball.vy = 0;
        if (game.currentHole < 3) {
          game.currentHole++;
          game.state = STATES.HOLE_COMPLETE;
        } else {
          // Game complete - save score
          game.isNewHighScore = ScoreManager.isNewHighScore(game.selectedPlanet, game.totalStrokes);
          ScoreManager.saveScore(game.selectedPlanet, game.totalStrokes);

          // Update high score in game state
          if (game.isNewHighScore) {
            game.highScores[game.selectedPlanet] = game.totalStrokes;
            // Trigger confetti celebration for new high score
            VisualEffects.triggerConfetti();
          }

          game.state = STATES.GAME_COMPLETE;
        }
        return; // Exit early to prevent state change
      }
    }

    // Check if ball stopped (only if not near hole)
    if (distToHole > hole.radius * 2 && Math.abs(ball.vx) < 0.1 && Math.abs(ball.vy) < 0.1 && ball.y + ball.radius >= GROUND_Y - 1) {
      ball.vx = 0;
      ball.vy = 0;
      ball.isMoving = false;

      // Move Kiro character to where the ball stopped
      player.x = ball.x - player.width / 2;
      player.y = GROUND_Y - player.height;

      game.state = STATES.AIMING;
    }
  }
}

// Collision Detection
function checkBallObstacleCollision(ball, obs) {
  const closestX = Math.max(obs.x, Math.min(ball.x, obs.x + obs.width));
  const closestY = Math.max(obs.y, Math.min(ball.y, obs.y + obs.height));
  const distX = ball.x - closestX;
  const distY = ball.y - closestY;
  return (distX * distX + distY * distY) < (ball.radius * ball.radius);
}

function resolveBallObstacleCollision(ball, obs) {
  const ballCenterX = ball.x;
  const ballCenterY = ball.y;
  const obsCenterX = obs.x + obs.width / 2;
  const obsCenterY = obs.y + obs.height / 2;

  const dx = ballCenterX - obsCenterX;
  const dy = ballCenterY - obsCenterY;

  // Check if ball can clear obstacle from top
  const ballSpeed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
  const isComingFromAbove = ball.vy > 0 && ballCenterY < obs.y;

  if (isComingFromAbove && ballSpeed > 3) {
    // Ball has enough speed to potentially clear the obstacle
    return;
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    ball.vx *= -ball.bounceDamping;
    if (dx > 0) {
      ball.x = obs.x + obs.width + ball.radius;
    } else {
      ball.x = obs.x - ball.radius;
    }
  } else {
    ball.vy *= -ball.bounceDamping;
    if (dy > 0) {
      ball.y = obs.y + obs.height + ball.radius;
    } else {
      ball.y = obs.y - ball.radius;
    }
  }
}

// Render
function render() {
  // Clear canvas
  ctx.fillStyle = COLORS.black900;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (game.state === STATES.PLANET_SELECT) {
    renderPlanetSelect();
    return;
  }

  // Draw clouds (background layer, before everything else)
  VisualEffects.renderClouds(ctx);

  // Draw ground
  const planetColor = PLANETS[game.selectedPlanet].color;
  ctx.fillStyle = planetColor;
  ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);

  // Draw obstacles
  ctx.fillStyle = COLORS.prey700;
  for (const obs of obstacles) {
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    ctx.strokeStyle = COLORS.prey300;
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
  }

  // Draw hole (on ground)
  ctx.fillStyle = COLORS.black900;
  ctx.beginPath();
  ctx.arc(hole.x, hole.y, hole.radius, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = COLORS.purple500;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(hole.x, hole.y, hole.radius, 0, Math.PI);
  ctx.stroke();

  // Draw flag at hole
  ctx.strokeStyle = COLORS.purple500;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hole.x, hole.y);
  ctx.lineTo(hole.x, hole.y - 40);
  ctx.stroke();
  ctx.fillStyle = COLORS.purple500;
  ctx.beginPath();
  ctx.moveTo(hole.x, hole.y - 40);
  ctx.lineTo(hole.x + 20, hole.y - 30);
  ctx.lineTo(hole.x, hole.y - 20);
  ctx.fill();

  // Draw player (Kiro)
  if (game.imageLoaded) {
    ctx.drawImage(game.kiroImage, player.x, player.y, player.width, player.height);
  } else {
    ctx.fillStyle = COLORS.purple500;
    ctx.fillRect(player.x, player.y, player.width, player.height);
  }

  // Draw ball
  ctx.fillStyle = COLORS.white;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.purple300;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Draw aiming line
  if ((game.state === STATES.AIMING || game.state === STATES.CHARGING) && !ball.isMoving) {
    const angleRad = (game.angle * Math.PI) / 180;
    const lineLength = 80;
    const endX = ball.x + Math.cos(angleRad) * lineLength;
    const endY = ball.y + Math.sin(angleRad) * lineLength;

    ctx.strokeStyle = COLORS.purple400;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(ball.x, ball.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw arrow head
    const arrowSize = 10;
    ctx.fillStyle = COLORS.purple400;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - arrowSize * Math.cos(angleRad - Math.PI / 6),
      endY - arrowSize * Math.sin(angleRad - Math.PI / 6)
    );
    ctx.lineTo(
      endX - arrowSize * Math.cos(angleRad + Math.PI / 6),
      endY - arrowSize * Math.sin(angleRad + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
  }

  // Draw confetti (foreground layer, before UI text)
  VisualEffects.renderConfetti(ctx);

  // Draw power meter
  if (game.state === STATES.CHARGING) {
    const meterX = ball.x - 50;
    const meterY = ball.y - 40;
    const meterWidth = 100;
    const meterHeight = 15;

    ctx.fillStyle = COLORS.prey700;
    ctx.fillRect(meterX, meterY, meterWidth, meterHeight);

    const powerWidth = (game.power / game.maxPower) * meterWidth;
    ctx.fillStyle = COLORS.purple500;
    ctx.fillRect(meterX, meterY, powerWidth, meterHeight);

    ctx.strokeStyle = COLORS.white;
    ctx.lineWidth = 2;
    ctx.strokeRect(meterX, meterY, meterWidth, meterHeight);

    ctx.fillStyle = COLORS.white;
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(game.power)}%`, ball.x, meterY - 5);
  }

  // Draw UI messages
  if (game.state === STATES.START) {
    drawCenteredText('Press SPACE or click to start!', canvas.height / 2, '32px', COLORS.purple500);
  } else if (game.state === STATES.HOLE_COMPLETE) {
    drawCenteredText(`Hole ${game.currentHole - 1} Complete!`, 250, '36px', COLORS.purple500);
    drawCenteredText(`Strokes: ${game.currentStrokes}`, 300, '24px', COLORS.white);
    drawCenteredText('Press SPACE for next hole', 350, '20px', COLORS.prey300);
  } else if (game.state === STATES.GAME_COMPLETE) {
    drawCenteredText('Game Complete!', 250, '48px', COLORS.purple500);
    drawCenteredText(`Total Strokes: ${game.totalStrokes}`, 320, '32px', COLORS.white);

    // Show new high score message if applicable
    if (game.isNewHighScore) {
      drawCenteredText('🎉 NEW HIGH SCORE! 🎉', 370, '28px', COLORS.purple400);
    }

    drawCenteredText('Press SPACE to return to planet selection', 420, '20px', COLORS.prey300);
  } else if (game.state === STATES.AIMING) {
    ctx.fillStyle = COLORS.prey300;
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('↑↓ Adjust angle | Press SPACE to start power meter | ESC to quit', 20, canvas.height - 20);
  } else if (game.state === STATES.CHARGING) {
    ctx.fillStyle = COLORS.prey300;
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Press SPACE again to lock power and shoot! | ESC to quit', 20, canvas.height - 20);
  }
}

function renderPlanetSelect() {
  drawCenteredText('KIRO GOLF', 150, '48px', COLORS.purple500);
  drawCenteredText('Select Your Planet', 220, '28px', COLORS.white);

  const buttons = [
    { name: 'earth', x: 400, y: 300, planet: PLANETS.earth },
    { name: 'mars', x: 525, y: 300, planet: PLANETS.mars },
    { name: 'jupiter', x: 650, y: 300, planet: PLANETS.jupiter }
  ];

  for (const btn of buttons) {
    ctx.fillStyle = btn.planet.color;
    ctx.fillRect(btn.x, btn.y, 150, 60);

    ctx.strokeStyle = COLORS.purple500;
    ctx.lineWidth = 3;
    ctx.strokeRect(btn.x, btn.y, 150, 60);

    ctx.fillStyle = COLORS.white;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btn.planet.name, btn.x + 75, btn.y + 30);

    ctx.font = '14px sans-serif';
    ctx.fillText(`Gravity: ${btn.planet.gravity}`, btn.x + 75, btn.y + 50);

    // Display high score for this planet
    const highScore = ScoreManager.getHighScore(btn.name);
    if (highScore !== null) {
      ctx.fillStyle = COLORS.purple300;
      ctx.font = '12px sans-serif';
      ctx.fillText(`Best: ${highScore}`, btn.x + 75, btn.y + 75);
    }
  }
}

function drawCenteredText(text, y, fontSize, color) {
  ctx.fillStyle = color;
  ctx.font = `${fontSize} sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, canvas.width / 2, y);
}

// Game Loop
function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

// Initialize Game
loadKiroImage();
VisualEffects.initClouds(5); // Initialize 5 clouds
gameLoop();
