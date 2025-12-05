// Create stars
const starsContainer = document.getElementById('stars');
for (let i = 0; i < 100; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.width = Math.random() * 3 + 'px';
    star.style.height = star.style.width;
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 3 + 's';
    starsContainer.appendChild(star);
}

// Show space invader after 30 seconds (adjusted earlier)
const spaceInvader = document.getElementById('spaceInvader');
setTimeout(() => {
    spaceInvader.classList.add('show');
}, 10000);

// Terminal functionality
const terminalOverlay = document.getElementById('terminalOverlay');
const terminalInput = document.getElementById('terminalInput');
const terminalOutput = document.getElementById('terminalOutput');
const terminalClose = document.getElementById('terminalClose');
const homePage = document.getElementById('homePage');
const gamePage = document.getElementById('gamePage');
const backBtn = document.getElementById('backBtn');

let commandHistory = [];

// Open terminal when clicking space invader
spaceInvader.addEventListener('click', () => {
    spaceInvader.classList.remove('show');
    terminalOverlay.classList.add('active');
    terminalInput.focus();
});

// Close terminal
terminalClose.addEventListener('click', () => {
    terminalOverlay.classList.remove('active');
});

// Terminal commands
const commands = {
    help: () => {
        return `
            <div class="terminal-line" style="color: #ffff00;">Available commands:</div>
            <div class="terminal-line">  help     - Show this help message</div>
            <div class="terminal-line">  launch   - Launch the Snake game</div>
            <div class="terminal-line">  about    - About CHROMATIC Gaming</div>
            <div class="terminal-line">  clear    - Clear terminal screen</div>
        `;
    },
    launch: () => {
        setTimeout(() => {
            terminalOverlay.classList.remove('active');
            homePage.classList.add('hidden');
            gamePage.classList.add('active');
            window.scrollTo(0, 0);
            startGame();
        }, 1000);
        return `
            <div class="terminal-line terminal-success">Initializing Snake game...</div>
            <div class="terminal-line terminal-success">Loading game assets...</div>
            <div class="terminal-line terminal-success">Launch successful! 🐍</div>
        `;
    },
    about: () => {
        return `
            <div class="terminal-line" style="color: #ff00ff;">╔════════════════════════════════════════╗</div>
            <div class="terminal-line" style="color: #ff00ff;">║   CHROMATIC GAMING PORTAL v1.0        ║</div>
            <div class="terminal-line" style="color: #ff00ff;">╚════════════════════════════════════════╝</div>
            <div class="terminal-line">Built for retro gaming enthusiasts</div>
            <div class="terminal-line">Bringing back the golden age of arcade</div>
        `;
    },
    clear: () => {
        terminalOutput.innerHTML = '';
        return '';
    }
};

// Handle terminal input
terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const command = terminalInput.value.trim().toLowerCase();
        
        // Add command to output
        const commandLine = document.createElement('div');
        commandLine.className = 'terminal-line';
        commandLine.innerHTML = `<span class="terminal-prompt">guest@chromatic:~$</span> ${command}`;
        terminalOutput.appendChild(commandLine);

        // Execute command
        if (command === '') {
            // Do nothing for empty command
        } else if (commands[command]) {
            const result = commands[command]();
            if (result) {
                const resultDiv = document.createElement('div');
                resultDiv.innerHTML = result;
                terminalOutput.appendChild(resultDiv);
            }
        } else {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'terminal-line terminal-error';
            errorDiv.innerHTML = `Command not found: ${command}<br><span style="color: #ffff00;">Type "help" for available commands.</span>`;
            terminalOutput.appendChild(errorDiv);
        }

        // Clear input
        terminalInput.value = '';

        // Scroll to bottom
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }
});

// Page Navigation
backBtn.addEventListener('click', () => {
    gamePage.classList.remove('active');
    homePage.classList.remove('hidden');
    window.scrollTo(0, 0);
    
    // Reset game if playing
    if (gameActive) {
        gameActive = false;
        gameStarted = false;
        placeholder.style.display = 'flex';
        canvas.style.display = 'none';
        gameOverDiv.style.display = 'none';
    }
});

// Snake Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const placeholder = document.getElementById('placeholder');
const gameOverDiv = document.getElementById('gameOver');
const finalScoreDiv = document.getElementById('finalScore');
const screen = document.getElementById('screen');

let gameStarted = false;
let gameActive = false;
let snake = [{x: 10, y: 10}];
let food = {x: 15, y: 15};
let direction = {x: 1, y: 0};
let nextDirection = {x: 1, y: 0};
let score = 0;
const gridSize = 20;
let tileSize;

function initGame() {
    const size = canvas.parentElement.offsetWidth;
    canvas.width = size;
    canvas.height = size;
    tileSize = size / gridSize;
}

function startGame() {
    // Always (re)start a fresh game to ensure 'launch' works
    gameStarted = true;
    placeholder.style.display = 'none';
    canvas.style.display = 'block';             
    initGame();
    resetGame();
    gameOverDiv.style.display = 'none';
    gameActive = true;
    gameLoop();
}

function resetGame() {
    snake = [{x: 10, y: 10}];
    direction = {x: 1, y: 0};
    nextDirection = {x: 1, y: 0};
    score = 0;
    placeFood();
}

function placeFood() {
    food = {
        x: Math.floor(Math.random() * gridSize),
        y: Math.floor(Math.random() * gridSize)
    };
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            placeFood();
            break;
        }
    }
}

function gameLoop() {
    if (!gameActive) return;

    direction = nextDirection;

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
        endGame();
        return;
    }

    for (let segment of snake) {
        if (segment.x === head.x && segment.y === head.y) {
            endGame();
            return;
        }
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        placeFood();
    } else {
        snake.pop();
    }

    draw();
    setTimeout(gameLoop, 150);
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#111';
    for (let i = 0; i <= gridSize; i++) {
        ctx.beginPath();
        ctx.moveTo(i * tileSize, 0);
        ctx.lineTo(i * tileSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * tileSize);
        ctx.lineTo(canvas.width, i * tileSize);
        ctx.stroke();
    }

    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#00ff00' : '#00cc00';
        ctx.fillRect(
            segment.x * tileSize + 1,
            segment.y * tileSize + 1,
            tileSize - 2,
            tileSize - 2
        );
    });

    ctx.fillStyle = '#ff0000';
    ctx.fillRect(
        food.x * tileSize + 1,
        food.y * tileSize + 1,
        tileSize - 2,
        tileSize - 2
    );

    ctx.fillStyle = '#00ffff';
    ctx.font = `${tileSize}px "Courier New"`;
    ctx.fillText(`SCORE: ${score}`, tileSize, tileSize * 1.5);
}

function endGame() {
    gameActive = false;
    finalScoreDiv.textContent = `SCORE: ${score}`;
    gameOverDiv.style.display = 'block';
}

function changeDirection(newDir) {
    if (newDir.x === -direction.x && newDir.y === -direction.y) return;
    if (newDir.x !== 0 || newDir.y !== 0) {
        nextDirection = newDir;
    }
}

screen.addEventListener('click', startGame);

document.getElementById('btnUp').addEventListener('click', () => changeDirection({x: 0, y: -1}));
document.getElementById('btnDown').addEventListener('click', () => changeDirection({x: 0, y: 1}));
document.getElementById('btnLeft').addEventListener('click', () => changeDirection({x: -1, y: 0}));
document.getElementById('btnRight').addEventListener('click', () => changeDirection({x: 1, y: 0}));

document.addEventListener('keydown', (e) => {
    if (!gameStarted) {
        if (e.key === ' ' || e.key === 'Enter') {
            startGame();
        }
        return;
    }
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
            e.preventDefault();
            changeDirection({x: 0, y: -1});
            break;
        case 'ArrowDown':
        case 's':
            e.preventDefault();
            changeDirection({x: 0, y: 1});
            break;
        case 'ArrowLeft':
        case 'a':
            e.preventDefault();
            changeDirection({x: -1, y: 0});
            break;
        case 'ArrowRight':
        case 'd':
            e.preventDefault();
            changeDirection({x: 1, y: 0});
            break;
    }
});

window.addEventListener('load', initGame);
window.addEventListener('resize', () => {
    if (gameStarted) {
        initGame();
        draw();
    }
});
