class PongGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Game objects
        this.paddle = {
            x: 10,
            y: this.canvas.height / 2 - 50,
            width: 10,
            height: 100,
            dy: 0,
            speed: 6
        };

        this.ai = {
            x: this.canvas.width - 20,
            y: this.canvas.height / 2 - 50,
            width: 10,
            height: 100,
            dy: 0,
            baseSpeed: 4
        };

        this.ball = {
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            radius: 8,
            dx: 5,
            dy: 5,
            speed: 5
        };

        // Game state
        this.gameRunning = false;
        this.score = { player: 0, ai: 0 };
        this.difficulty = 'medium';
        this.difficultySettings = {
            easy: { speed: 3, accuracy: 0.6, reactionTime: 200 },
            medium: { speed: 4, accuracy: 0.75, reactionTime: 100 },
            hard: { speed: 5.5, accuracy: 0.9, reactionTime: 50 },
            expert: { speed: 7, accuracy: 0.98, reactionTime: 0 }
        };

        // Input handling
        this.keys = {};
        this.mouseY = 0;

        // Analytics for AI Coach
        this.gameStats = {
            totalGames: 0,
            wins: 0,
            ballHits: 0,
            reactionTimes: [],
            paddlePositions: [],
            gameStartTime: null
        };

        this.setupEventListeners();
        this.updateCanvas();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (e.key === ' ') {
                e.preventDefault();
                this.toggleGame();
            }
            if (e.key === 'r' || e.key === 'R') {
                this.resetGame();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseY = e.clientY - rect.top;
        });

        document.getElementById('level').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.ai.baseSpeed = this.difficultySettings[this.difficulty].speed;
        });

        document.getElementById('toggleCoach').addEventListener('click', () => {
            const coachContent = document.getElementById('coachContent');
            const btn = document.getElementById('toggleCoach');
            coachContent.classList.toggle('hidden');
            btn.textContent = coachContent.classList.contains('hidden') ? 'Show' : 'Hide';
        });
    }

    toggleGame() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.gameStats.gameStartTime = Date.now();
            document.getElementById('gameStatus').textContent = '▶️ Game Running - SPACE to pause';
        } else {
            this.gameRunning = false;
            document.getElementById('gameStatus').textContent = '⏸️ Game Paused - SPACE to resume';
        }
    }

    resetGame() {
        this.score = { player: 0, ai: 0 };
        this.gameRunning = false;
        this.gameStats.totalGames++;
        this.resetBall();
        this.updateScore();
        document.getElementById('gameStatus').textContent = 'Press SPACE to start';
    }

    resetBall() {
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height / 2;
        this.ball.dx = (Math.random() > 0.5 ? 1 : -1) * this.ball.speed;
        this.ball.dy = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 3 + 2);
    }

    updatePlayerPaddle() {
        // Arrow key movement
        if (this.keys['ArrowUp'] && this.paddle.y > 0) {
            this.paddle.y -= this.paddle.speed;
        }
        if (this.keys['ArrowDown'] && this.paddle.y < this.canvas.height - this.paddle.height) {
            this.paddle.y += this.paddle.speed;
        }

        // Mouse movement
        if (this.mouseY > 0) {
            const targetY = this.mouseY - this.paddle.height / 2;
            if (targetY > 0 && targetY < this.canvas.height - this.paddle.height) {
                this.paddle.y = targetY;
            }
        }
    }

    updateAIPaddle() {
        const settings = this.difficultySettings[this.difficulty];
        const ballCenter = this.ball.y;
        const paddleCenter = this.ai.y + this.ai.height / 2;
        const maxMovementPerFrame = settings.speed;

        // AI prediction: try to estimate where ball will be
        let targetY;
        if (Math.random() < settings.accuracy) {
            targetY = ballCenter;
        } else {
            targetY = paddleCenter + (Math.random() - 0.5) * 100;
        }

        // Smooth AI movement
        if (paddleCenter < targetY) {
            this.ai.y = Math.min(this.ai.y + maxMovementPerFrame, this.canvas.height - this.ai.height);
        } else if (paddleCenter > targetY) {
            this.ai.y = Math.max(this.ai.y - maxMovementPerFrame, 0);
        }
    }

    updateBall() {
        if (!this.gameRunning) return;

        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        // Wall collision (top and bottom)
        if (this.ball.y - this.ball.radius <= 0 || this.ball.y + this.ball.radius >= this.canvas.height) {
            this.ball.dy = -this.ball.dy;
            this.ball.y = Math.max(this.ball.radius, Math.min(this.canvas.height - this.ball.radius, this.ball.y));
        }

        // Paddle collision
        this.checkPaddleCollision(this.paddle, true);
        this.checkPaddleCollision(this.ai, false);

        // Scoring
        if (this.ball.x < 0) {
            this.score.ai++;
            this.resetBall();
            this.updateScore();
        } else if (this.ball.x > this.canvas.width) {
            this.score.player++;
            this.gameStats.wins++;
            this.resetBall();
            this.updateScore();
        }
    }

    checkPaddleCollision(paddle, isPlayer) {
        if (
            this.ball.x - this.ball.radius < paddle.x + paddle.width &&
            this.ball.x + this.ball.radius > paddle.x &&
            this.ball.y > paddle.y &&
            this.ball.y < paddle.y + paddle.height
        ) {
            this.ball.dx = -this.ball.dx * 1.05; // Increase speed slightly
            this.ball.x = isPlayer ? paddle.x + paddle.width + this.ball.radius : paddle.x - this.ball.radius;

            // Add spin based on paddle movement and hit location
            const paddleCenter = paddle.y + paddle.height / 2;
            const hitPos = (this.ball.y - paddleCenter) / (paddle.height / 2);
            this.ball.dy += hitPos * 3;

            if (isPlayer) {
                this.gameStats.ballHits++;
                this.gameStats.paddlePositions.push(this.paddle.y);
            }
        }
    }

    updateScore() {
        document.getElementById('playerScore').textContent = this.score.player;
        document.getElementById('aiScore').textContent = this.score.ai;
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw center line
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.setLineDash([10, 10]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width / 2, 0);
        this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // Draw paddles
        this.drawPaddle(this.paddle, '#00ff88');
        this.drawPaddle(this.ai, '#ff6b9d');

        // Draw ball
        this.ctx.fillStyle = '#ffff00';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw ball trail effect
        this.ctx.fillStyle = 'rgba(255, 255, 0, 0.2)';
        this.ctx.beginPath();
        this.ctx.arc(
            this.ball.x - this.ball.dx * 0.5,
            this.ball.y - this.ball.dy * 0.5,
            this.ball.radius * 0.6,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }

    drawPaddle(paddle, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

        // Draw paddle highlight
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(paddle.x, paddle.y, paddle.width / 2, paddle.height);
    }

    updateCanvas() {
        this.updatePlayerPaddle();
        this.updateAIPaddle();
        this.updateBall();
        this.draw();
        requestAnimationFrame(() => this.updateCanvas());
    }

    getGameStats() {
        return this.gameStats;
    }
}

// Initialize game
const game = new PongGame();