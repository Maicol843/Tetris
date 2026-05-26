const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 24;
const SHAPES = [
    [],
    [[1, 1, 1, 1]],
    [[1, 1, 1], [0, 1, 0]],
    [[1, 1, 1], [1, 0, 0]],
    [[1, 1, 1], [0, 0, 1]],
    [[1, 1, 0], [0, 1, 1]],
    [[0, 1, 1], [1, 1, 0]],
    [[1, 1], [1, 1]]
];
const COLORS = ['none', '#00f0f0', '#a000f0', '#f0a000', '#0000f0', '#f00000', '#00f000', '#f0f000'];

class TetrisGame {
    constructor() {
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.startTime = 0;
        this.timerInterval = null;
        this.gameInterval = null;
        this.totalSeconds = 0;
        this.currentPiece = null;
        this.canvas = document.getElementById('tetris');
        this.ctx = this.canvas.getContext('2d');
        this.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.initButtons();
    }
    initButtons() {
        var _a, _b;
        (_a = document.getElementById('btn-start')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', () => this.start());
        (_b = document.getElementById('btn-restart')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', () => this.start());
        document.addEventListener('keydown', (e) => this.handleInput(e));
    }
    start() {
        document.getElementById('start-screen').style.display = 'none';
        document.getElementById('game-over-screen').style.display = 'none';
        document.getElementById('game-container').style.display = 'flex';
        this.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.totalSeconds = 0;
        this.updateDOMStats();
        this.startTime = Date.now();
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => this.updateClock(), 1000);
        this.spawnPiece();
        this.resetGameSpeed();
    }
    resetGameSpeed() {
        if (this.gameInterval) clearInterval(this.gameInterval);
        const speed = Math.max(100, 1000 - (this.level - 1) * 100);
        this.gameInterval = setInterval(() => this.drop(), speed);
    }
    updateClock() {
        this.totalSeconds++;
        const mins = Math.floor(this.totalSeconds / 60).toString().padStart(2, '0');
        const secs = (this.totalSeconds % 60).toString().padStart(2, '0');
        document.getElementById('time').innerText = `${mins}:${secs}`;
    }
    spawnPiece() {
        const id = Math.floor(Math.random() * 7) + 1;
        this.currentPiece = {
            shape: SHAPES[id],
            colorIndex: id,
            x: Math.floor(COLS / 2) - Math.floor(SHAPES[id][0].length / 2),
            y: 0
        };
        if (this.checkCollision(this.currentPiece.x, this.currentPiece.y, this.currentPiece.shape)) {
            this.gameOver();
        }
    }
    checkCollision(nx, ny, shape) {
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const targetX = nx + c;
                    const targetY = ny + r;
                    if (targetX < 0 || targetX >= COLS || targetY >= ROWS) return true;
                    if (targetY >= 0 && this.grid[targetY][targetX]) return true;
                }
            }
        }
        return false;
    }
    drop() {
        if (!this.currentPiece) return;
        if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.shape)) {
            this.currentPiece.y++;
        } else {
            this.lockPiece();
            this.clearLines();
            this.spawnPiece();
        }
        this.draw();
    }
    lockPiece() {
        if (!this.currentPiece) return;
        const { shape, colorIndex, x, y } = this.currentPiece;
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c] && y + r >= 0) {
                    this.grid[y + r][x + c] = colorIndex;
                }
            }
        }
    }
    clearLines() {
        let cleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (this.grid[r].every(val => val > 0)) {
                this.grid.splice(r, 1);
                this.grid.unshift(Array(COLS).fill(0));
                cleared++;
                r++;
            }
        }
        if (cleared > 0) {
            const pointsMap = [0, 100, 300, 500, 800];
            this.score += pointsMap[cleared] * this.level;
            this.lines += cleared;
            const newLevel = Math.floor(this.lines / 10) + 1;
            if (newLevel !== this.level) {
                this.level = newLevel;
                this.resetGameSpeed();
            }
            this.updateDOMStats();
        }
    }
    handleInput(e) {
        if (!this.currentPiece || document.getElementById('game-container').style.display !== 'flex') return;
        switch (e.key) {
            case 'ArrowLeft':
                if (!this.checkCollision(this.currentPiece.x - 1, this.currentPiece.y, this.currentPiece.shape))
                    this.currentPiece.x--;
                break;
            case 'ArrowRight':
                if (!this.checkCollision(this.currentPiece.x + 1, this.currentPiece.y, this.currentPiece.shape))
                    this.currentPiece.x++;
                break;
            case 'ArrowDown':
                this.drop();
                break;
            case 'ArrowUp':
                this.rotatePiece();
                break;
        }
        this.draw();
    }
    rotatePiece() {
        if (!this.currentPiece) return;
        const shape = this.currentPiece.shape;
        const rotated = shape[0].map((_, i) => shape.map(row => row[i]).reverse());
        if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y, rotated)) {
            this.currentPiece.shape = rotated;
        }
    }
    updateDOMStats() {
        document.getElementById('score').innerText = this.score.toString();
        document.getElementById('level').innerText = this.level.toString();
    }
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (this.grid[r][c] > 0) {
                    this.drawBlock(c, r, this.grid[r][c]);
                }
            }
        }
        if (this.currentPiece) {
            const { shape, colorIndex, x, y } = this.currentPiece;
            for (let r = 0; r < shape.length; r++) {
                for (let c = 0; c < shape[r].length; c++) {
                    if (shape[r][c]) {
                        this.drawBlock(x + c, y + r, colorIndex);
                    }
                }
            }
        }
    }
    drawBlock(x, y, colorIndex) {
        this.ctx.fillStyle = COLORS[colorIndex];
        this.ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        this.ctx.strokeStyle = '#111';
        this.ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    }
    gameOver() {
        clearInterval(this.timerInterval);
        clearInterval(this.gameInterval);
        document.getElementById('game-container').style.display = 'none';
        document.getElementById('game-over-screen').style.display = 'block';
        document.getElementById('final-score').innerText = this.score.toString();
        this.saveAndShowScores();
    }
    saveAndShowScores() {
        const timeStr = document.getElementById('time').innerText;
        const newRecord = {
            score: this.score,
            time: timeStr,
            date: new Date().toLocaleDateString()
        };
        let scores = JSON.parse(localStorage.getItem('tetris_scores') || '[]');
        scores.push(newRecord);
        scores.sort((a, b) => b.score - a.score);
        scores = scores.slice(0, 5);
        localStorage.setItem('tetris_scores', JSON.stringify(scores));
        const tbody = document.getElementById('high-scores-body');
        tbody.innerHTML = '';
        scores.forEach((s, idx) => {
            tbody.innerHTML += `
                <tr>
                    <th scope="row">${idx + 1}</th>
                    <td class="text-warning fw-bold">${s.score}</td>
                    <td>${s.time}</td>
                    <td class="text-muted small">${s.date}</td>
                </tr>
            `;
        });
    }
}
window.addEventListener('DOMContentLoaded', () => {
    new TetrisGame();
});