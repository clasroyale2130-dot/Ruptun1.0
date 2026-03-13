const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const hpBar = document.getElementById("hp-bar");
const gemText = document.getElementById("gem-count");

// Referência das Imagens
const imgP = document.getElementById("img-player");
const imgE = document.getElementById("img-enemy");
const imgG = document.getElementById("img-gem");
const imgD = document.getElementById("img-door");

const MAP_WIDTH = 5000;
canvas.width = window.innerWidth;
canvas.height = window.innerHeight - 100;

const gravity = 0.8;
const floorY = canvas.height - 40;
let cameraX = 0;

let player = {
    x: 100, y: 100, w: 50, h: 60,
    velX: 0, velY: 0, speed: 6, jumpForce: 15,
    hp: 100, grounded: false, gems: 0,
    isAttacking: false, attackTimer: 0
};

let gems = [
    { x: 800, y: floorY - 120, w: 40, h: 40, collected: false },
    { x: 1800, y: floorY - 180, w: 40, h: 40, collected: false },
    { x: 2800, y: floorY - 120, w: 40, h: 40, collected: false },
    { x: 4200, y: floorY - 220, w: 40, h: 40, collected: false }
];

let door = { x: 4800, y: floorY - 110, w: 70, h: 110, open: false };

let platforms = [];
for (let i = 0; i < 25; i++) {
    platforms.push({ x: 400 + (i * 200), y: floorY - 90, w: 100, h: 15 });
}

let enemies = [];
for (let i = 0; i < 15; i++) {
    let sx = 900 + (i * 350);
    enemies.push({ x: sx, y: floorY - 45, w: 45, h: 45, speed: 2, range: 120, startX: sx });
}

let keys = { left: false, right: false };

// FUNÇÃO CHAVE: Desenha imagem se existir, senão desenha bloco
function desenharEntidade(img, x, y, w, h, corFallback) {
    if (img && img.src && img.complete && img.naturalWidth !== 0) {
        ctx.drawImage(img, x, y, w, h);
    } else {
        ctx.fillStyle = corFallback;
        ctx.fillRect(x, y, w, h);
    }
}

function update() {
    player.velY += gravity;
    player.grounded = false;

    if (keys.left) player.velX = -player.speed;
    else if (keys.right) player.velX = player.speed;
    else player.velX = 0;

    player.x += player.velX;
    player.y += player.velY;

    if (player.y + player.h > floorY) {
        player.y = floorY - player.h; player.velY = 0; player.grounded = true;
    }

    platforms.forEach(p => {
        if (player.x < p.x + p.w && player.x + player.w > p.x &&
            player.y < p.y + p.h && player.y + player.h > p.y) {
            if (player.velY > 0 && player.y + player.h - player.velY <= p.y) {
                player.y = p.y - player.h; player.velY = 0; player.grounded = true;
            }
        }
    });

    if (player.isAttacking) {
        player.attackTimer--;
        if (player.attackTimer <= 0) player.isAttacking = false;
    }

    enemies.forEach((en, i) => {
        en.x += en.speed;
        if (Math.abs(en.x - en.startX) > en.range) en.speed *= -1;
        if (player.x < en.x + en.w && player.x + player.w > en.x &&
            player.y < en.y + en.h && player.y + player.h > en.y) {
            if (player.isAttacking) enemies.splice(i, 1);
            else { player.hp -= 0.3; hpBar.style.width = player.hp + "%"; }
        }
    });

    gems.forEach(g => {
        if (!g.collected && player.x < g.x + g.w && player.x + player.w > g.x &&
            player.y < g.y + g.h && player.y + player.h > g.y) {
            g.collected = true; player.gems++;
            gemText.innerText = `💎: ${player.gems} / 4`;
            if (player.gems >= 4) door.open = true;
        }
    });

    cameraX = player.x - canvas.width / 2;
    cameraX = Math.max(0, Math.min(cameraX, MAP_WIDTH - canvas.width));

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-cameraX, 0);

    // Chão e Plataformas
    ctx.fillStyle = "red"; ctx.fillRect(0, floorY, MAP_WIDTH, 40);
    ctx.fillStyle = "#8b4513"; platforms.forEach(p => ctx.fillRect(p.x, p.y, p.w, p.h));

    // Porta e Joias usando a função de imagem
    desenharEntidade(imgD, door.x, door.y, door.w, door.h, door.open ? "yellow" : "#555");
    gems.forEach(g => { if(!g.collected) desenharEntidade(imgG, g.x, g.y, g.w, g.h, "#00ff88"); });
    
    // Inimigos e Player
    enemies.forEach(en => desenharEntidade(imgE, en.x, en.y, en.w, en.h, "green"));
    desenharEntidade(imgP, player.x, player.y, player.w, player.h, "white");

    if (player.isAttacking) {
        ctx.fillStyle = "silver";
        ctx.fillRect(player.x + (player.velX >= 0 ? 50 : -20), player.y + 25, 25, 10);
    }

    ctx.restore();
}

const bind = (id, type) => {
    const el = document.getElementById(id);
    el.addEventListener("touchstart", (e) => {
        e.preventDefault();
        if (type === "jump" && player.grounded) player.velY = -player.jumpForce;
        else if (type === "attack") { player.isAttacking = true; player.attackTimer = 15; }
        else keys[type] = true;
    });
    el.addEventListener("touchend", (e) => { e.preventDefault(); keys[type] = false; });
};

bind("btn-left", "left"); bind("btn-right", "right");
bind("btn-jump", "jump"); bind("btn-attack", "attack");

update();
