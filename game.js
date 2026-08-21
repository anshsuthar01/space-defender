const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const livesText = document.getElementById("lives");
const levelText = document.getElementById("level");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScore = document.getElementById("finalScore");

// ===============================
// GAME VARIABLES
// ===============================

let gameRunning = false;
let score = 0;
let lives = 3;
let level = 1;

let bullets = [];
let enemies = [];
let particles = [];
let stars = [];

let keys = {};

let enemyTimer = 0;
let enemyInterval = 70;

// ===============================
// PLAYER
// ===============================

const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 70,
    width: 50,
    height: 45,
    speed: 7,
    cooldown: 0
};

// ===============================
// CREATE STARS
// ===============================

for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 2 + 0.5
    });
}

// ===============================
// KEYBOARD CONTROLS
// ===============================

document.addEventListener("keydown", function (e) {

    keys[e.key.toLowerCase()] = true;

    if (e.code === "Space") {
        e.preventDefault();

        if (gameRunning) {
            shoot();
        }
    }
});

document.addEventListener("keyup", function (e) {
    keys[e.key.toLowerCase()] = false;
});

// ===============================
// START GAME
// ===============================

function startGame() {

    score = 0;
    lives = 3;
    level = 1;

    bullets = [];
    enemies = [];
    particles = [];

    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 70;

    enemyInterval = 70;

    updateHUD();

    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");

    gameRunning = true;

    gameLoop();
}

// ===============================
// GAME OVER
// ===============================

function gameOver() {

    gameRunning = false;

    finalScore.textContent = score;

    gameOverScreen.classList.remove("hidden");
}

// ===============================
// UPDATE HUD
// ===============================

function updateHUD() {

    scoreText.textContent = score;
    levelText.textContent = level;

    livesText.textContent = "";

    for (let i = 0; i < lives; i++) {
        livesText.textContent += "❤️";
    }
}

// ===============================
// PLAYER MOVEMENT
// ===============================

function updatePlayer() {

    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed;
    }

    // Keep player inside screen

    if (player.x < 0) {
        player.x = 0;
    }

    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }

    if (player.cooldown > 0) {
        player.cooldown--;
    }
}

// ===============================
// SHOOT
// ===============================

function shoot() {

    if (player.cooldown > 0) {
        return;
    }

    bullets.push({
        x: player.x + player.width / 2 - 3,
        y: player.y,
        width: 6,
        height: 18,
        speed: 10
    });

    player.cooldown = 12;
}

// ===============================
// UPDATE BULLETS
// ===============================

function updateBullets() {

    for (let i = bullets.length - 1; i >= 0; i--) {

        bullets[i].y -= bullets[i].speed;

        if (bullets[i].y < -20) {
            bullets.splice(i, 1);
        }
    }
}

// ===============================
// CREATE ENEMY
// ===============================

function createEnemy() {

    const size = 40;

    enemies.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        width: size,
        height: size,
        speed: 1.5 + level * 0.4,
        color: getEnemyColor()
    });
}

// ===============================
// ENEMY COLORS
// ===============================

function getEnemyColor() {

    const colors = [
        "#ff3366",
        "#ff9900",
        "#cc33ff",
        "#00ff99"
    ];

    return colors[Math.floor(Math.random() * colors.length)];
}

// ===============================
// UPDATE ENEMIES
// ===============================

function updateEnemies() {

    enemyTimer++;

    if (enemyTimer >= enemyInterval) {

        createEnemy();

        enemyTimer = 0;
    }

    for (let i = enemies.length - 1; i >= 0; i--) {

        const enemy = enemies[i];

        enemy.y += enemy.speed;

        // Enemy reached bottom

        if (enemy.y > canvas.height) {

            enemies.splice(i);

            lives--;

            updateHUD();

            if (lives <= 0) {
                gameOver();
            }
        }
    }
}

// ===============================
// COLLISION DETECTION
// ===============================

function collision(a, b) {

    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// ===============================
// CHECK COLLISIONS
// ===============================

function checkCollisions() {

    // Bullet vs Enemy

    for (let i = bullets.length - 1; i >= 0; i--) {

        for (let j = enemies.length - 1; j >= 0; j--) {

            if (collision(bullets[i], enemies[j])) {

                createExplosion(
                    enemies[j].x + enemies[j].width / 2,
                    enemies[j].y + enemies[j].height / 2
                );

                bullets.splice(i, 1);
                enemies.splice(j, 1);

                score += 10;

                // Increase level

                level = Math.floor(score / 100) + 1;

                // Make enemies faster

                enemyInterval = Math.max(25, 70 - level * 4);

                updateHUD();

                break;
            }
        }
    }

    // Player vs Enemy

    for (let i = enemies.length - 1; i >= 0; i--) {

        if (collision(player, enemies[i])) {

            createExplosion(
                player.x + player.width / 2,
                player.y + player.height / 2
            );

            enemies.splice(i);

            lives--;

            updateHUD();

            if (lives <= 0) {
                gameOver();
            }
        }
    }
}

// ===============================
// DRAW STARS
// ===============================

function drawStars() {

    ctx.fillStyle = "white";

    stars.forEach(star => {

        ctx.fillRect(
            star.x,
            star.y,
            star.size,
            star.size
        );

        star.y += star.speed;

        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
}

// ===============================
// DRAW PLAYER
// ===============================

function drawPlayer() {

    ctx.save();

    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 20;

    // Ship body

    ctx.fillStyle = "#00eaff";

    ctx.beginPath();

    ctx.moveTo(
        player.x + player.width / 2,
        player.y
    );

    ctx.lineTo(
        player.x,
        player.y + player.height
    );

    ctx.lineTo(
        player.x + player.width / 2,
        player.y + player.height - 12
    );

    ctx.lineTo(
        player.x + player.width,
        player.y + player.height
    );

    ctx.closePath();

    ctx.fill();

    // Cockpit

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.arc(
        player.x + player.width / 2,
        player.y + 20,
        7,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
}

// ===============================
// DRAW BULLETS
// ===============================

function drawBullets() {

    bullets.forEach(bullet => {

        ctx.save();

        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "#00ffff";

        ctx.fillRect(
            bullet.x,
            bullet.y,
            bullet.width,
            bullet.height
        );

        ctx.restore();
    });
}

// ===============================
// DRAW ENEMIES
// ===============================

function drawEnemies() {

    enemies.forEach(enemy => {

        ctx.save();

        ctx.shadowColor = enemy.color;
        ctx.shadowBlur = 15;

        ctx.fillStyle = enemy.color;

        // Enemy ship

        ctx.beginPath();

        ctx.moveTo(
            enemy.x + enemy.width / 2,
            enemy.y + enemy.height
        );

        ctx.lineTo(
            enemy.x,
            enemy.y
        );

        ctx.lineTo(
            enemy.x + enemy.width,
            enemy.y
        );

        ctx.closePath();

        ctx.fill();

        // Enemy cockpit

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(
            enemy.x + 15,
            enemy.y + 10,
            10,
            8
        );

        ctx.restore();
    });
}

// ===============================
// EXPLOSION PARTICLES
// ===============================

function createExplosion(x, y) {

    for (let i = 0; i < 15; i++) {

        particles.push({
            x: x,
            y: y,
            dx: (Math.random() - 0.5) * 6,
            dy: (Math.random() - 0.5) * 6,
            size: Math.random() * 4 + 2,
            life: 30
        });
    }
}

function updateParticles() {

    for (let i = particles.length - 1; i >= 0; i--) {

        const p = particles[i];

        p.x += p.dx;
        p.y += p.dy;

        p.life--;

        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

function drawParticles() {

    particles.forEach(p => {

        ctx.fillStyle = `rgba(255, ${Math.random() * 200}, 0, ${p.life / 30})`;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    });
}

// ===============================
// DRAW BACKGROUND
// ===============================

function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0,
        0,
        0,
        canvas.height
    );

    gradient.addColorStop(0, "#03051a");
    gradient.addColorStop(1, "#0b0030");

    ctx.fillStyle = gradient;

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );
}

// ===============================
// GAME LOOP
// ===============================

function gameLoop() {

    if (!gameRunning) {
        return;
    }

    // Update

    updatePlayer();
    updateBullets();
    updateEnemies();
    updateParticles();

    checkCollisions();

    // Draw

    drawBackground();
    drawStars();
    drawBullets();
    drawEnemies();
    drawPlayer();
    drawParticles();

    requestAnimationFrame(gameLoop);
}
