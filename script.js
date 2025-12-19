// بيانات المستويات (Levels Data)
const levels = [
    // المستوى الأول (بسيط)
    {
        rows: 5,
        cols: 5,
        playerStart: [2, 2], // الصف 2، العمود 2
        targets: [[0, 0], [0, 4], [4, 0], [4, 4]],
        walls: []
    },
    // المستوى الثاني (متوسط)
    {
        rows: 6,
        cols: 6,
        playerStart: [1, 1],
        targets: [[0, 5], [5, 0], [2, 3], [3, 2]],
        walls: [[1, 3], [1, 4], [4, 1], [4, 2]]
    }
    // يمكنك إضافة المزيد من المستويات هنا!
];

let currentLevel = 0;
let playerPos = [0, 0];
let moves = 0;
let targetsLeft = 0;

// عناصر DOM
const gameGrid = document.getElementById('game-grid');
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const winScreen = document.getElementById('win-screen');
const startButton = document.getElementById('start-button');
const nextLevelButton = document.getElementById('next-level-button');
const resetButton = document.getElementById('reset-button');

// --- وظائف التحكم في اللعبة ---

function startGame() {
    startScreen.classList.remove('active');
    gameScreen.classList.add('active');
    loadLevel(currentLevel);
}

function loadLevel(levelIndex) {
    // إعداد المتغيرات للمستوى الجديد
    const level = levels[levelIndex];
    playerPos = [...level.playerStart];
    targetsLeft = level.targets.length;
    moves = 0;

    // تحديث الواجهة
    document.getElementById('level-display').textContent = `المستوى: ${levelIndex + 1}`;
    document.getElementById('moves-display').textContent = `الحركات: 0`;
    winScreen.classList.remove('active');
    gameScreen.classList.add('active');

    // بناء شبكة اللعب
    buildGrid(level);
    drawPlayer();
}

function buildGrid(level) {
    gameGrid.innerHTML = '';
    gameGrid.style.gridTemplateColumns = `repeat(${level.cols}, 1fr)`;

    const allElements = new Array(level.rows).fill(0).map(() => new Array(level.cols).fill('empty'));

    // إضافة الحوائط
    level.walls.forEach(([r, c]) => {
        allElements[r][c] = 'wall';
    });

    // إضافة الأهداف (Targets)
    level.targets.forEach(([r, c]) => {
        allElements[r][c] = 'target';
    });
    
    // رسم الشبكة في DOM
    for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell', allElements[r][c]);
            cell.dataset.row = r;
            cell.dataset.col = c;
            gameGrid.appendChild(cell);
        }
    }
}

function drawPlayer() {
    // إزالة اللاعب من مكانه القديم
    document.querySelectorAll('.player').forEach(p => p.remove());

    // إضافة اللاعب في مكانه الجديد
    const cell = document.querySelector(`.cell[data-row="${playerPos[0]}"][data-col="${playerPos[1]}"]`);
    if (cell) {
        const playerElement = document.createElement('div');
        playerElement.classList.add('player');
        cell.appendChild(playerElement);

        // فحص ما إذا كان اللاعب على الهدف
        if (cell.classList.contains('target')) {
            cell.classList.remove('target');
            targetsLeft--;
            checkWin();
        }
    }
}

function movePlayer(direction) {
    const level = levels[currentLevel];
    let [r, c] = playerPos;
    let originalR = r;
    let originalC = c;

    let dr = 0, dc = 0;
    if (direction === 'Up') dr = -1;
    else if (direction === 'Down') dr = 1;
    else if (direction === 'Left') dc = -1;
    else if (direction === 'Right') dc = 1;

    // ميكانيك "Ice Slide": التحرك حتى الاصطدام
    while (true) {
        let nextR = r + dr;
        let nextC = c + dc;

        // 1. فحص حدود الشبكة
        if (nextR < 0 || nextR >= level.rows || nextC < 0 || nextC >= level.cols) {
            break; // توقف عند الحافة
        }

        // 2. فحص الحوائط
        const wallHit = level.walls.some(([wr, wc]) => wr === nextR && wc === nextC);
        if (wallHit) {
            break; // توقف عند الحائط
        }

        // التحرك خطوة للأمام
        r = nextR;
        c = nextC;
    }

    // إذا تحرك اللاعب فعلاً
    if (r !== originalR || c !== originalC) {
        playerPos = [r, c];
        moves++;
        document.getElementById('moves-display').textContent = `الحركات: ${moves}`;
        drawPlayer();
    }
}

function checkWin() {
    if (targetsLeft === 0) {
        // فوز!
        gameScreen.classList.remove('active');
        winScreen.classList.add('active');
        document.getElementById('final-moves').textContent = moves;

        if (currentLevel + 1 >= levels.length) {
            nextLevelButton.textContent = 'إنهاء اللعبة (لا يوجد المزيد من المستويات)';
            nextLevelButton.disabled = true;
        } else {
            nextLevelButton.textContent = 'المستوى التالي';
            nextLevelButton.disabled = false;
        }
    }
}

// --- معالجات الأحداث (Event Listeners) ---

// البدء
startButton.addEventListener('click', startGame);

// المستوى التالي
nextLevelButton.addEventListener('click', () => {
    currentLevel++;
    loadLevel(currentLevel);
});

// إعادة المحاولة
resetButton.addEventListener('click', () => {
    loadLevel(currentLevel);
});

// التحكم بلوحة المفاتيح
document.addEventListener('keydown', (event) => {
    if (gameScreen.classList.contains('active')) {
        let direction = null;
        if (event.key === 'ArrowUp') direction = 'Up';
        else if (event.key === 'ArrowDown') direction = 'Down';
        else if (event.key === 'ArrowLeft') direction = 'Left';
        else if (event.key === 'ArrowRight') direction = 'Right';

        if (direction) {
            event.preventDefault(); // منع تمرير الصفحة
            movePlayer(direction);
        }
    }
});
