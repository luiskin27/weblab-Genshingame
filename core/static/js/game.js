class GenshinJumpGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.screens = {
            start: document.getElementById('startScreen'),
            game: document.getElementById('gameScreen'),
            gameOver: document.getElementById('gameOverScreen')
        };

        this.playerName = '';
        this.difficulty = 'easy';
        this.score = 0;
        this.gameActive = false;
        this.soundsUnlocked = false;

        this.groundLevel = this.canvas.height - 100;

        this.player = {
            x: 180, y: this.groundLevel - 100, width: 90, height: 100,
            speed: 8, isJumping: false, jumpPower: 20, gravity: 1.0, velocityY: 0,
            isAttacking: false, attackCooldown: 0
        };

        this.enemies = [];
        this.stars = [];
        this.keys = {};

        this.difficultySettings = {
            easy: { enemySpeed: 3.0, enemySpawnRate: 300, maxEnemies: 1, maxStars: 50 },
            medium: { enemySpeed: 4.5, enemySpawnRate: 190, maxEnemies: 3, maxStars: 70 },
            hard: { enemySpeed: 6.0, enemySpawnRate: 140, maxEnemies: 5, maxStars: 70 }
        };

        this.currentSettings = this.difficultySettings[this.difficulty];

        // === ЗВУКИ ===
        this.sounds = {
            background: new Audio('/static/sounds/background_music.mp3'),
            click: new Audio('/static/sounds/click.mp3'),
            attack: new Audio('/static/sounds/attack.mp3'),
            menu: new Audio('/static/sounds/menu.mp3')
        };
        this.sounds.menu.loop = true;
        this.sounds.menu.volume = 0.4;

        Object.values(this.sounds).forEach(s => {
            s.volume = 0.7;
            s.preload = 'auto';
        });

        this.loadAssets();
        this.setupEventListeners();
    }

    loadAssets() {
        const imgSources = { player: '/static/img/hero.png', enemy: '/static/img/enemy.png', star: '/static/img/star.png' };
        let loaded = 0;
        const total = Object.keys(imgSources).length;

        Object.keys(imgSources).forEach(key => {
            const img = new Image();
            img.src = imgSources[key];
            img.onload = () => {
                this.images = this.images || {};
                this.images[key] = img;
                if (++loaded === total) this.showScreen('start');
            };
            img.onerror = () => this.createPlaceholder(key, ++loaded, total);
        });
    }

    createPlaceholder(key, loaded, total) {
        const size = key === 'star' ? 50 : (key === 'enemy' ? 80 : 90);
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = key === 'star' ? '#FFD700' : (key === 'enemy' ? '#FF3333' : '#3388FF');
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = 'white';
        ctx.font = '16px Arial';
        ctx.fillText(key.toUpperCase(), 8, size/2 + 6);
        this.images[key] = canvas;
        if (loaded === total) this.showScreen('start');
    }

    setupEventListeners() {
        const unlockAudio = () => {
            if (this.soundsUnlocked) return;
            this.soundsUnlocked = true;
            document.removeEventListener('click', unlockAudio);
            document.removeEventListener('keydown', unlockAudio);
        };
        document.addEventListener('click', unlockAudio);
        document.addEventListener('keydown', unlockAudio);

        document.getElementById('playerName').addEventListener('input', (e) => {
            this.playerName = e.target.value.trim();
            document.getElementById('startButton').disabled = !this.playerName;
        });

        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.difficulty = btn.dataset.difficulty;
                this.currentSettings = this.difficultySettings[this.difficulty];
            });
        });

        document.getElementById('startButton').addEventListener('click', () => {
            const name = document.getElementById('playerName').value.trim();
            if (!name) {
                alert("Введи имя!");
                return;
            }
            this.playerName = name;
            this.playSound(this.sounds.click);
            this.startGame();
        });

        document.getElementById('leaderboardBtn').addEventListener('click', () => {
            this.playSound(this.sounds.click);
            window.location.href = '/leaderboard/';
        });

        document.getElementById('mainMenuBtn').addEventListener('click', () => {
            this.playSound(this.sounds.click);
            this.showScreen('start');
        });

        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            this.keys[key] = true;

            if (key === ' ' && !this.player.isJumping && this.gameActive) {
                e.preventDefault();
                this.player.velocityY = -this.player.jumpPower;
                this.player.isJumping = true;
            }

            if (key === 'f' && this.gameActive && this.player.attackCooldown <= 0) {
                this.attack();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    playSound(audio) {
        if (!this.soundsUnlocked || !audio) return;
        audio.currentTime = 0;
        const promise = audio.play();
        if (promise !== undefined) {
            promise.catch(err => console.warn("Звук заблокирован:", err));
        }
    }

    attack() {
        this.player.attackCooldown = 28;
        this.player.isAttacking = true;
        this.playSound(this.sounds.attack);
        setTimeout(() => this.player.isAttacking = false, 350);
        this.enemies = this.enemies.filter(e => {
            const dist = Math.abs((this.player.x + this.player.width) - e.x);
            return dist > 110;
        });
    }

    startGame() {
        this.score = 0;
        this.enemies = [];
        this.stars = [];
        this.gameActive = true;
        this.player.x = 180;
        this.player.y = this.groundLevel - this.player.height;
        this.player.isJumping = false;
        this.player.velocityY = 0;
        this.updateScoreDisplay();
        this.showScreen('game');
        this.playSound(this.sounds.background);
        this.gameLoop();
    }

    showScreen(screenName) {
        Object.values(this.screens).forEach(s => s.classList.remove('active'));
        this.screens[screenName].classList.add('active');

        if (screenName === 'start') {
            this.sounds.background.pause();
            this.playSound(this.sounds.menu);
        } else if (screenName === 'game') {
            this.sounds.menu.pause();
            this.playSound(this.sounds.background);
        } else {
            this.sounds.menu.pause();
            this.sounds.background.pause();
        }
    }

    updateScoreDisplay() {
        document.getElementById('starCount').textContent = this.score;
        document.getElementById('finalStars').textContent = this.score;
    }

    gameLoop() {
        if (!this.gameActive) return;
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }

    update() {
        if (this.keys['a'] && this.player.x > 0) this.player.x -= this.player.speed;
        if (this.keys['d'] && this.player.x < this.canvas.width - this.player.width) this.player.x += this.player.speed;

        if (this.player.isJumping) {
            this.player.velocityY += this.player.gravity;
            this.player.y += this.player.velocityY;
            if (this.player.y >= this.groundLevel - this.player.height) {
                this.player.y = this.groundLevel - this.player.height;
                this.player.isJumping = false;
                this.player.velocityY = 0;
            }
        }

        if (this.player.attackCooldown > 0) this.player.attackCooldown--;

        if (this.enemies.length < this.currentSettings.maxEnemies && Math.random() < 1 / this.currentSettings.enemySpawnRate) {
            this.spawnEnemy();
        }

        if (this.score < this.currentSettings.maxStars && Math.random() < 1 / 85) {
            this.spawnStar();
        }

        this.enemies.forEach((e, i) => {
            e.x -= this.currentSettings.enemySpeed;
            if (e.x < -120) this.enemies.splice(i, 1);
        });

        this.stars.forEach((s, i) => {
            s.y += 3.5;
            if (s.y > this.canvas.height) this.stars.splice(i, 1);
        });

        this.checkCollisions();
    }

    spawnEnemy() {
        this.enemies.push({ x: this.canvas.width + 80, y: this.groundLevel - 80, width: 80, height: 80 });
    }

    spawnStar() {
        this.stars.push({ x: Math.random() * (this.canvas.width - 50) + 25, y: -50, width: 50, height: 50 });
    }

    checkCollisions() {
        this.stars = this.stars.filter(star => {
            if (this.collides(this.player, star)) {
                this.score++;
                this.updateScoreDisplay();
                return false;
            }
            return true;
        });

        for (let enemy of this.enemies) {
            if (this.collides(this.player, enemy)) {
                if (this.player.y + this.player.height < enemy.y + 25) {
                    enemy.x = this.canvas.width + 300;
                } else {
                    this.gameOver();
                    return;
                }
            }
        }
    }

    collides(a, b) {
        return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
    }

    gameOver() {
        this.gameActive = false;
        this.sounds.background.pause();

        console.log("Game Over! Имя:", this.playerName, "Звёзд:", this.score);

        if (!this.playerName || this.playerName.trim() === '') {
            this.playerName = "Гость";
        }

        this.submitScore();
        this.showScreen('gameOver');
    }

    async submitScore() {
        if (!this.playerName || this.score === undefined) {
            console.error("Нет имени или счёта!");
            return;
        }

        try {
            console.log("Отправляю на сервер...");
            const response = await fetch('/api/scores/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    player_name: this.playerName.trim(),
                    score: this.score,
                    difficulty: this.difficulty
                })
            });

            if (response.ok) {
                console.log("Рекорд сохранён!");
            } else {
                const error = await response.text();
                console.error("Ошибка сервера:", response.status, error);
            }
        } catch (err) {
            console.error("Ошибка сети:", err);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = 'rgba(139, 115, 85, 0.25)';
        this.ctx.fillRect(0, this.groundLevel, this.canvas.width, this.canvas.height - this.groundLevel);

        this.ctx.drawImage(this.images.player, this.player.x, this.player.y, this.player.width, this.player.height);

        if (this.player.isAttacking) {
            this.ctx.fillStyle = 'rgba(255, 80, 80, 0.5)';
            this.ctx.fillRect(this.player.x + this.player.width, this.player.y + 30, 80, 50);
        }

        this.enemies.forEach(e => this.ctx.drawImage(this.images.enemy, e.x, e.y, e.width, e.height));
        this.stars.forEach(s => this.ctx.drawImage(this.images.star, s.x, s.y, s.width, s.height));
    }
}

// ВАЖНО: ЭТА СТРОКА — ВНЕ КЛАССА!
window.addEventListener('load', () => new GenshinJumpGame());