const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game Constants
const CANVAS_WIDTH = 320;
const CANVAS_HEIGHT = 480;

// Set canvas size
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// Game Variables
let frames = 0;
let score = 0;
let gameState = {
    current: 0,
    getReady: 0,
    game: 1,
    over: 2
};

// UI Elements
const scoreElement = document.getElementById('score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreElement = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

// Event Listeners
document.addEventListener('keydown', function (e) {
    if (e.code === 'Space') {
        handleInput();
    }
});

canvas.addEventListener('click', handleInput);

restartBtn.addEventListener('click', resetGame);

function handleInput() {
    switch (gameState.current) {
        case gameState.getReady:
            gameState.current = gameState.game;
            startScreen.classList.remove('active');
            startScreen.classList.add('hidden');
            break;
        case gameState.game:
            bird.flap();
            break;
        case gameState.over:
            // Handled by restart button
            break;
    }
}

function resetGame() {
    bird.reset();
    pipes.reset();
    score = 0;
    scoreElement.innerText = score;
    gameState.current = gameState.getReady;
    gameOverScreen.classList.remove('active');
    gameOverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    startScreen.classList.add('active');
    frames = 0;
}

// Bird Object
const bird = {
    x: 50,
    y: 150,
    w: 34,
    h: 24,
    radius: 12,
    velocity: 0,
    gravity: 0.25,
    jump: 4.6,

    draw: function () {
        ctx.fillStyle = '#FFD700'; // Gold color for bird
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.stroke();

        // Eye
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 6, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(this.x + 8, this.y - 6, 1, 0, Math.PI * 2);
        ctx.fill();
    },

    update: function () {
        // If game is in get ready state, bird floats slowly
        if (gameState.current === gameState.getReady) {
            this.y = 150 + Math.cos(frames / 15) * 5;
        } else {
            this.velocity += this.gravity;
            this.y += this.velocity;

            // Collision with floor
            if (this.y + this.radius >= CANVAS_HEIGHT) {
                this.y = CANVAS_HEIGHT - this.radius;
                gameOver();
            }

            // Collision with ceiling (optional)
            if (this.y - this.radius <= 0) {
                this.y = this.radius;
                this.velocity = 0;
            }
        }
    },

    flap: function () {
        this.velocity = -this.jump;
    },

    reset: function () {
        this.velocity = 0;
        this.y = 150;
    }
};

// Pipes Object
const pipes = {
    position: [],
    w: 52,
    h: 400,
    gap: 100,
    dx: 2,

    draw: function () {
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            let topY = p.y;
            let bottomY = p.y + this.h + this.gap;

            ctx.fillStyle = '#2ecc71'; // Green pipe

            // Top Pipe
            ctx.fillRect(p.x, topY, this.w, this.h);
            ctx.strokeStyle = '#000';
            ctx.strokeRect(p.x, topY, this.w, this.h);

            // Bottom Pipe
            ctx.fillRect(p.x, bottomY, this.w, this.h);
            ctx.strokeRect(p.x, bottomY, this.w, this.h);
        }
    },

    update: function () {
        if (frames % 100 === 0) {
            this.position.push({
                x: CANVAS_WIDTH,
                y: -150 * (Math.random() + 1)
            });
        }

        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            p.x -= this.dx;

            // Remove pipes that have gone off screen
            if (p.x + this.w <= 0) {
                this.position.shift();
                score++;
                scoreElement.innerText = score;
                // Since we removed an element, decrement i to check the next one correctly
                i--;
                continue;
            }

            // Collision Logic
            // Bird is within the pipe's horizontal area
            if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w) {
                // Bird is hitting top pipe OR bird is hitting bottom pipe
                let topPipeBottomY = p.y + this.h;
                let bottomPipeTopY = p.y + this.h + this.gap;

                if (bird.y - bird.radius < topPipeBottomY || bird.y + bird.radius > bottomPipeTopY) {
                    gameOver();
                }
            }
        }
    },

    reset: function () {
        this.position = [];
    }
};

function gameOver() {
    gameState.current = gameState.over;
    finalScoreElement.innerText = score;
    gameOverScreen.classList.remove('hidden');
    gameOverScreen.classList.add('active');
}

// Background (Simple)
function drawBackground() {
    // Already handled by CSS for base color, but we could add clouds here
}

// Game Loop
function loop() {
    // Update
    if (gameState.current === gameState.game || gameState.current === gameState.getReady) {
        bird.update();
    }

    if (gameState.current === gameState.game) {
        pipes.update();
    }

    // Draw
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    pipes.draw();
    bird.draw();

    frames++;
    requestAnimationFrame(loop);
}

loop();
