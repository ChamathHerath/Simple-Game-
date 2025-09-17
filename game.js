// Game setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const playerHealthBar = document.getElementById('playerHealthBar');
const enemyHealthBar = document.getElementById('enemyHealthBar');
const gameStatus = document.getElementById('gameStatus');

// Game state
let gameState = 'playing'; // 'playing', 'victory', 'defeat'
let keys = {};

// Player object
const player = {
    x: 100,
    y: 300,
    width: 40,
    height: 40,
    speed: 5,
    health: 100,
    maxHealth: 100,
    color: '#4CAF50',
    lastAttackTime: 0,
    attackCooldown: 400, // milliseconds
    attackRange: 65,
    attackDamage: 20
};

// Enemy object
const enemy = {
    x: 650,
    y: 300,
    width: 40,
    height: 40,
    speed: 0.8,
    health: 80,
    maxHealth: 80,
    color: '#f44336',
    lastAttackTime: 0,
    attackCooldown: 2500,
    attackRange: 45,
    attackDamage: 8,
    direction: 1,
    aiTimer: 0
};

// Attack effects
let attackEffects = [];

// Event listeners for keyboard input
document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    
    // Handle spacebar attack
    if (e.code === 'Space' && gameState === 'playing') {
        e.preventDefault();
        playerAttack();
    }
    
    // Handle restart
    if (e.code === 'KeyR' && (gameState === 'victory' || gameState === 'defeat')) {
        e.preventDefault();
        restartGame();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// Player movement
function updatePlayer() {
    if (gameState !== 'playing') return;
    
    // Handle movement
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
}

// Enemy AI
function updateEnemy() {
    if (gameState !== 'playing') return;
    
    enemy.aiTimer += 16; // Assuming 60 FPS
    
    // Give player a 3-second grace period at start
    if (enemy.aiTimer < 3000) return;
    
    // Simple AI: Move towards player and attack when close
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Move towards player if not in attack range, but with some randomness
    if (distance > enemy.attackRange) {
        let moveX = (dx / distance) * enemy.speed;
        let moveY = (dy / distance) * enemy.speed;
        
        // Add some randomness to movement to make it less predictable
        if (Math.random() < 0.1) {
            moveX += (Math.random() - 0.5) * 2;
            moveY += (Math.random() - 0.5) * 2;
        }
        
        // Keep enemy within bounds
        enemy.x = Math.max(0, Math.min(canvas.width - enemy.width, enemy.x + moveX));
        enemy.y = Math.max(0, Math.min(canvas.height - enemy.height, enemy.y + moveY));
    }
    
    // Attack if close enough and cooldown is ready
    if (distance <= enemy.attackRange && Date.now() - enemy.lastAttackTime > enemy.attackCooldown) {
        enemyAttack();
    }
}

// Player attack function
function playerAttack() {
    if (Date.now() - player.lastAttackTime < player.attackCooldown) return;
    
    player.lastAttackTime = Date.now();
    
    // Check if enemy is in range
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance <= player.attackRange) {
        // Deal damage to enemy
        enemy.health -= player.attackDamage;
        enemy.health = Math.max(0, enemy.health);
        
        // Create attack effect
        createAttackEffect(player.x + player.width / 2, player.y + player.height / 2, '#4CAF50');
        
        // Check if enemy is defeated
        if (enemy.health <= 0) {
            gameState = 'victory';
            gameStatus.textContent = 'Victory! You defeated the enemy! Press R to restart.';
            gameStatus.className = 'game-status victory';
        }
    }
    
    updateHealthBars();
}

// Enemy attack function
function enemyAttack() {
    enemy.lastAttackTime = Date.now();
    
    // Deal damage to player
    player.health -= enemy.attackDamage;
    player.health = Math.max(0, player.health);
    
    // Create attack effect
    createAttackEffect(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#f44336');
    
    // Check if player is defeated
    if (player.health <= 0) {
        gameState = 'defeat';
        gameStatus.textContent = 'Defeat! The enemy has defeated you! Press R to restart.';
        gameStatus.className = 'game-status defeat';
    }
    
    updateHealthBars();
}

// Create visual attack effect
function createAttackEffect(x, y, color) {
    attackEffects.push({
        x: x,
        y: y,
        radius: 5,
        maxRadius: 30,
        color: color,
        alpha: 1,
        timer: 0
    });
}

// Update attack effects
function updateAttackEffects() {
    for (let i = attackEffects.length - 1; i >= 0; i--) {
        const effect = attackEffects[i];
        effect.timer += 16;
        
        // Expand radius and fade out
        effect.radius = (effect.timer / 300) * effect.maxRadius;
        effect.alpha = 1 - (effect.timer / 300);
        
        // Remove effect when done
        if (effect.timer >= 300) {
            attackEffects.splice(i, 1);
        }
    }
}

// Update health bars
function updateHealthBars() {
    const playerHealthPercent = (player.health / player.maxHealth) * 100;
    const enemyHealthPercent = (enemy.health / enemy.maxHealth) * 100;
    
    playerHealthBar.style.width = playerHealthPercent + '%';
    enemyHealthBar.style.width = enemyHealthPercent + '%';
}

// Draw functions
function drawPlayer() {
    // Draw player shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(player.x + 2, player.y + 2, player.width, player.height);
    
    // Draw player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Draw player border
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x, player.y, player.width, player.height);
    
    // Draw player eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(player.x + 8, player.y + 10, 6, 6);
    ctx.fillRect(player.x + 26, player.y + 10, 6, 6);
    
    // Draw player pupils
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + 10, player.y + 12, 2, 2);
    ctx.fillRect(player.x + 28, player.y + 12, 2, 2);
}

function drawEnemy() {
    // Draw enemy shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(enemy.x + 2, enemy.y + 2, enemy.width, enemy.height);
    
    // Draw enemy
    ctx.fillStyle = enemy.color;
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    
    // Draw enemy border
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
    
    // Draw enemy eyes (red)
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(enemy.x + 8, enemy.y + 10, 6, 6);
    ctx.fillRect(enemy.x + 26, enemy.y + 10, 6, 6);
    
    // Draw enemy pupils
    ctx.fillStyle = '#000';
    ctx.fillRect(enemy.x + 10, enemy.y + 12, 2, 2);
    ctx.fillRect(enemy.x + 28, enemy.y + 12, 2, 2);
}

function drawAttackEffects() {
    attackEffects.forEach(effect => {
        ctx.save();
        ctx.globalAlpha = effect.alpha;
        ctx.strokeStyle = effect.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    });
}

function drawBackground() {
    // Draw arena background
    const gradient = ctx.createRadialGradient(canvas.width/2, canvas.height/2, 0, canvas.width/2, canvas.height/2, 400);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw arena grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let x = 0; x < canvas.width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y < canvas.height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// Game loop
function gameLoop() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    drawBackground();
    
    // Update game objects
    updatePlayer();
    updateEnemy();
    updateAttackEffects();
    
    // Draw game objects
    drawPlayer();
    drawEnemy();
    drawAttackEffects();
    
    // Continue game loop
    requestAnimationFrame(gameLoop);
}

// Initialize game
function initGame() {
    // Reset game state
    gameState = 'playing';
    
    // Reset player
    player.x = 100;
    player.y = 300;
    player.health = player.maxHealth;
    player.lastAttackTime = 0;
    
    // Reset enemy
    enemy.x = 650;
    enemy.y = 300;
    enemy.health = enemy.maxHealth;
    enemy.lastAttackTime = 0;
    enemy.aiTimer = 0;
    
    // Clear attack effects
    attackEffects = [];
    
    // Update UI
    updateHealthBars();
    gameStatus.textContent = '';
    gameStatus.className = 'game-status';
    
    gameLoop();
}

// Restart game function
function restartGame() {
    initGame();
}

// Start the game when page loads
window.addEventListener('load', initGame);