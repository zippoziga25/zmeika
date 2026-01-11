const GRID_SIZE = 15;
const INITIAL_SPEED = 150; 
let snake = [{ x: 7, y: 7 }];
let food = {};
let dx = 1;
let dy = 0;
let score = 0;
let gameLoopInterval;
let isGameRunning = false;

const scoreElement = document.getElementById('score');
const bestScoreElement = document.getElementById('best-score');
const boardElement = document.getElementById('game-board');
const resetButton = document.getElementById('reset-button');
const transferButton = document.getElementById('transfer-button'); 

const gameTitleElement = document.querySelector('h1');
const configPanel = document.getElementById('config-panel');
const inputResult = document.getElementById('input-result');
const updateSaveButton = document.getElementById('update-save-button');

const transferPanel = document.getElementById('transfer-panel');
const generateCodeButton = document.getElementById('generate-code-button');
const exportCodeArea = document.getElementById('export-code');
const importCodeArea = document.getElementById('import-code');
const importButton = document.getElementById('import-button');

let clickCount = 0; 
let DEVICE_ID = getDeviceId(); 

// --- ІГРОВА ЛОГІКА ЗМІЙКИ ---

function initializeGame() {
    snake = [{ x: 7, y: 7 }];
    dx = 1;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    clearInterval(gameLoopInterval);
    isGameRunning = false;
    
    loadGameRecord();
    placeFood();
    renderBoard();
}

function startGame() {
    if (isGameRunning) return;
    isGameRunning = true;
    gameLoopInterval = setInterval(moveSnake, INITIAL_SPEED);
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (checkCollision(head)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.textContent = score;
        placeFood();
        updateSpeed();
    } else {
        snake.pop();
    }

    renderBoard();
}

function checkCollision(head) {
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        return true; 
    }
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true; 
        }
    }
    return false;
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoopInterval);
    saveGameRecord(score);
    alert(`Гру закінчено! Ваш рахунок: ${score}.`);
}

function placeFood() {
    let newFood;
    do {
        newFood = { 
            x: Math.floor(Math.random() * GRID_SIZE), 
            y: Math.floor(Math.random() * GRID_SIZE) 
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    food = newFood;
}

function renderBoard() {
    boardElement.innerHTML = '';
    
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.id = `cell-${x}-${y}`;
            boardElement.appendChild(cell);
        }
    }

    // Рендеринг змійки
    snake.forEach((segment, index) => {
        const cell = document.getElementById(`cell-${segment.x}-${segment.y}`);
        if (cell) {
            cell.classList.add('snake');
            if (index === 0) {
                cell.classList.add('snake-head');
            }
        }
    });

    // Рендеринг їжі
    const foodCell = document.getElementById(`cell-${food.x}-${food.y}`);
    if (foodCell) {
        foodCell.classList.add('food');
    }
}

function updateSpeed() {
    // Збільшення швидкості кожні 5 очок (опціонально)
    if (score % 5 === 0 && gameLoopInterval) {
        clearInterval(gameLoopInterval);
        const newSpeed = INITIAL_SPEED - (Math.floor(score / 5) * 10);
        gameLoopInterval = setInterval(moveSnake, Math.max(50, newSpeed));
    }
}

// Управління
document.addEventListener('keydown', (e) => {
    if (!isGameRunning && e.key !== ' ') {
        startGame();
    }
    
    // Блокування руху назад
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
            if (dy !== 1) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
        case 's':
            if (dy !== -1) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
        case 'a':
            if (dx !== 1) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
        case 'd':
            if (dx !== -1) { dx = 1; dy = 0; }
            break;
    }
});


// --- СИСТЕМА ЗБЕРЕЖЕННЯ/РЕКОРДУ ---

function loadGameRecord() {
    const best = localStorage.getItem('snakeBestScore');
    if (best) {
        bestScoreElement.textContent = best;
    } else {
        bestScoreElement.textContent = '0';
    }
}

function saveGameRecord(newScore) {
    const currentBest = parseInt(localStorage.getItem('snakeBestScore') || '0');
    if (newScore > currentBest) {
        localStorage.setItem('snakeBestScore', newScore);
        loadGameRecord();
    }
}

// --- СИСТЕМА ІНДИВІДУАЛЬНОГО КОДУ ПРИСТРОЮ ---

function getDeviceId() {
    let id = localStorage.getItem('snakeDeviceId');
    if (!id) {
        id = Array(16).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase();
        localStorage.setItem('snakeDeviceId', id);
    }
    return id;
}

// --- СИСТЕМА ЕКСПОРТУ (ГЕНЕРАЦІЯ ОДНОРАЗОВОГО ПАРОЛЯ) ---

function generateTransferPassword(recordValue) {
    let firstFive = '';
    for (let i = 0; i < 5; i++) {
        firstFive += Math.floor(Math.random() * 10).toString();
    }

    const totalDigits = 16;
    let sumMod7 = 0; 
    let remainingDigits = '';
    
    for (let i = 0; i < totalDigits - 1; i++) {
        const digit = Math.floor(Math.random() * 10);
        remainingDigits += digit.toString();
        sumMod7 += digit;
    }
    
    const recordDigits = recordValue.toString().padStart(3, '0');
    remainingDigits += recordDigits;
    for (const char of recordDigits) {
        sumMod7 += parseInt(char);
    }

    let controlDigit = (7 - (sumMod7 % 7)) % 7;
    
    const finalPassword = firstFive + remainingDigits + controlDigit.toString();
    
    return finalPassword;
}

generateCodeButton.addEventListener('click', () => {
    const record = localStorage.getItem('snakeBestScore');
    if (!record) {
        exportCodeArea.value = "Помилка: Немає збереженого рекорду для експорту.";
        return;
    }
    const scoreValue = parseInt(record);

    // Обмеження: Змійка навряд чи набере рахунок > 999. Якщо більше, може бути помилка.
    if (scoreValue > 999) {
         exportCodeArea.value = "Помилка: Рахунок занадто високий для поточного алгоритму.";
         return;
    }

    const password = generateTransferPassword(scoreValue);
    
    exportCodeArea.value = `${DEVICE_ID}\n${password}`;
    alert("Код успішно згенеровано! Скопіюйте його.");
});


// --- СИСТЕМА ІМПОРТУ (ВАЛІДАЦІЯ) ---

function validateTransferPassword(password) {
    if (password.length !== 24) return false; 
    
    const checkString = password.substring(5); 
    
    let sum = 0;
    for (let i = 0; i < checkString.length; i++) {
        sum += parseInt(checkString[i], 10);
    }

    return (sum % 7 === 0);
}

importButton.addEventListener('click', () => {
    const code = importCodeArea.value.trim();
    const lines = code.split('\n');

    if (lines.length !== 2) {
        alert("Помилка: Невірний формат коду. Потрібно два рядки.");
        return;
    }
    
    const importedPassword = lines[1].trim();

    if (!validateTransferPassword(importedPassword)) {
        alert("Помилка: Пароль не пройшов перевірку контрольної суми. Код недійсний.");
        return;
    }

    const recordSubstring = importedPassword.substring(importedPassword.length - 4, importedPassword.length - 1);
    const newRecord = parseInt(recordSubstring, 10); 
    
    if (isNaN(newRecord) || newRecord < 0) {
        alert("Помилка: Не вдалося витягти дійсний рекорд із пароля.");
        return;
    }
    
    localStorage.setItem('snakeBestScore', newRecord);
    loadGameRecord();
    
    alert(`Рекорд успішно перенесено! Новий найкращий рахунок: ${newRecord} очок.`);
    transferPanel.style.display = 'none';
});


// --- ОБРОБНИКИ КЛІКІВ ТА МОДАЛЬНІ ВІКНА ---

gameTitleElement.addEventListener('click', () => {
    clickCount++;
    setTimeout(() => {
        clickCount = 0; 
    }, 500); 

    if (clickCount >= 3) {
        configPanel.style.display = 'block';
        clickCount = 0; 
        
        const best = localStorage.getItem('snakeBestScore');
        inputResult.value = best ? parseInt(best) : '0';
    }
});

transferButton.addEventListener('click', () => {
    transferPanel.style.display = 'block';
});

document.querySelectorAll('.close-button').forEach(button => {
    button.addEventListener('click', (event) => {
        const modalId = event.target.dataset.modal || (event.target.closest('.modal') ? event.target.closest('.modal').id : null);
        if (modalId) {
            document.getElementById(modalId).style.display = 'none';
        }
    });
});

window.addEventListener('click', (event) => {
    if (event.target === configPanel) {
        configPanel.style.display = 'none';
    }
    if (event.target === transferPanel) {
        transferPanel.style.display = 'none';
    }
});

updateSaveButton.addEventListener('click', () => {
    const newScore = parseInt(inputResult.value);
    
    if (newScore >= 0) {
        localStorage.setItem('snakeBestScore', newScore);
        loadGameRecord();
        alert(`Збережений рахунок (${newScore} очок) успішно оновлено!`);
        configPanel.style.display = 'none';
    } else {
        alert('Будь ласка, введіть дійсний рахунок (число більше або рівне 0).');
    }
});

resetButton.addEventListener('click', initializeGame);
initializeGame();