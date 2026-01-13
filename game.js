const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const ammoEl = document.getElementById('ammo');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const reloadBtn = document.getElementById('reload-btn');

let score = 0;
let level = 1;
let ammo = 10;
let gameRunning = false;
let gamePaused = false;
let fishes = [];
let bullets = [];
let player = { x: canvas.width / 2, y: canvas.height - 50 };

// 鱼类
class Fish {
    constructor(x, y, speed, size, points) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.size = size;
        this.points = points;
        this.direction = Math.random() > 0.5 ? 1 : -1;
    }

    update() {
        this.x += this.speed * this.direction;
        if (this.x < -this.size || this.x > canvas.width + this.size) {
            this.direction *= -1;
        }
        this.y += Math.sin(Date.now() * 0.001 + this.x * 0.01) * 0.5;
    }

    draw() {
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x - this.size/3, this.y - this.size/3, this.size/4, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 子弹类
class Bullet {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.speed = 5;
    }

    update() {
        this.y -= this.speed;
    }

    draw() {
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 初始化游戏
function initGame() {
    fishes = [];
    bullets = [];
    score = 0;
    level = 1;
    ammo = 10;
    updateUI();
    spawnFishes();
}

// 生成鱼
function spawnFishes() {
    for (let i = 0; i < 5 + level; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * (canvas.height / 2);
        const speed = 1 + Math.random() * 2;
        const size = 10 + Math.random() * 20;
        const points = Math.floor(size / 5);
        fishes.push(new Fish(x, y, speed, size, points));
    }
}

// 游戏循环
function gameLoop() {
    if (!gameRunning || gamePaused) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 更新和绘制鱼
    fishes.forEach((fish, index) => {
        fish.update();
        fish.draw();
    });

    // 更新和绘制子弹
    bullets.forEach((bullet, index) => {
        bullet.update();
        bullet.draw();
        if (bullet.y < 0) {
            bullets.splice(index, 1);
        }
    });

    // 碰撞检测
    bullets.forEach((bullet, bIndex) => {
        fishes.forEach((fish, fIndex) => {
            const dx = bullet.x - fish.x;
            const dy = bullet.y - fish.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < fish.size) {
                score += fish.points;
                fishes.splice(fIndex, 1);
                bullets.splice(bIndex, 1);
                if (fishes.length === 0) {
                    level++;
                    spawnFishes();
                }
            }
        });
    });

    updateUI();
    requestAnimationFrame(gameLoop);
}

// 更新UI
function updateUI() {
    scoreEl.textContent = `分数: ${score}`;
    levelEl.textContent = `等级: ${level}`;
    ammoEl.textContent = `弹药: ${ammo}`;
}

// 事件监听
canvas.addEventListener('click', (e) => {
    if (!gameRunning || gamePaused || ammo <= 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    bullets.push(new Bullet(x, y));
    ammo--;
});

startBtn.addEventListener('click', () => {
    if (!gameRunning) {
        initGame();
        gameRunning = true;
        pauseBtn.disabled = false;
        startBtn.disabled = true;
        gameLoop();
    }
});

pauseBtn.addEventListener('click', () => {
    gamePaused = !gamePaused;
    pauseBtn.textContent = gamePaused ? '继续' : '暂停';
});

reloadBtn.addEventListener('click', () => {
    ammo = 10;
    updateUI();
});

// 绘制玩家（渔船）
function drawPlayer() {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(player.x - 20, player.y, 40, 20);
    ctx.fillStyle = '#654321';
    ctx.fillRect(player.x - 10, player.y - 10, 20, 10);
}

// 在游戏循环中调用drawPlayer，但现在简化。