/* ============================================
   CAMPO MINADO PRO - ENGINE PRINCIPAL
   Algoritmo Completo + Canvas + LocalStorage
   SEO + UX + Mobile + Acessibilidade
   ============================================ */

class MinesweeperGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Configurações de dificuldade
        this.difficulties = {
            easy: { rows: 9, cols: 9, mines: 10, cellSize: 45, label: 'Fácil' },
            medium: { rows: 16, cols: 16, mines: 40, cellSize: 35, label: 'Médio' },
            hard: { rows: 22, cols: 22, mines: 99, cellSize: 28, label: 'Difícil' },
            expert: { rows: 30, cols: 30, mines: 200, cellSize: 22, label: 'Expert' }
        };
        
        this.currentDiff = 'easy';
        this.rows = 9;
        this.cols = 9;
        this.mines = 10;
        this.cellSize = 45;
        
        // Estado do jogo
        this.board = [];
        this.revealed = [];
        this.flagged = [];
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.timer = 0;
        this.timerInterval = null;
        this.score = 0;
        this.flagsRemaining = 10;
        
        // Animações
        this.animations = [];
        this.particles = [];
        this.hoverCell = null;
        
        // Touch / long press para mobile
        this.touchStartTime = 0;
        this.touchTimeout = null;
        this.isLongPress = false;
        this.LONG_PRESS_DURATION = 400; // ms
        
        // Teclado para acessibilidade
        this.keyboardCursor = null; // { row, col }
        this.showKeyboardCursor = false;
        
        // Dark mode detection
        this.isDarkMode = false;
        
        // Cores Material Design
        this.colors = {
            unrevealed: '#e0e0e0',
            unrevealedDark: '#bdbdbd',
            revealed: '#f5f5f5',
            revealedDark: '#1a1a3e',
            mine: '#ff1744',
            flag: '#ff4081',
            flagPole: '#424242',
            border: '#9e9e9e',
            highlight: '#ffffff',
            shadow: '#757575',
            numbers: ['', '#2962ff', '#00c853', '#ff1744', '#651fff', '#ff6d00', '#00b8d4', '#212121', '#757575'],
            hover: 'rgba(98, 0, 234, 0.1)',
            cursorOutline: '#00e5ff'
        };
        
        this.init();
    }
    
    init() {
        this.loadStats();
        this.setupEventListeners();
        this.setupCanvas();
        this.detectDarkMode();
        this.newGame();
    }
    
    detectDarkMode() {
        const theme = document.documentElement.getAttribute('data-theme');
        this.isDarkMode = theme === 'dark';
        // Watch for theme changes
        const observer = new MutationObserver(() => {
            this.isDarkMode = document.documentElement.getAttribute('data-theme') === 'dark';
            this.draw();
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
    
    setupCanvas() {
        const config = this.difficulties[this.currentDiff];
        this.canvas.width = config.cols * config.cellSize + 2;
        this.canvas.height = config.rows * config.cellSize + 2;
    }
    
    setupEventListeners() {
        // Canvas — Mouse
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseleave', () => { this.hoverCell = null; this.draw(); });
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); this.handleRightClick(e); });
        this.canvas.addEventListener('dblclick', (e) => this.handleDoubleClick(e));
        
        // Canvas — Touch (Mobile UX)
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        
        // Canvas — Teclado (Acessibilidade)
        this.canvas.addEventListener('keydown', (e) => this.handleKeyboard(e));
        this.canvas.addEventListener('focus', () => { this.showKeyboardCursor = true; this.draw(); });
        this.canvas.addEventListener('blur', () => { this.showKeyboardCursor = false; this.keyboardCursor = null; this.draw(); });
        
        // Botões
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('overlayRestart').addEventListener('click', () => this.newGame());
        
        // Dificuldade — acessibilidade
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.diff-btn').forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-checked', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-checked', 'true');
                this.currentDiff = btn.dataset.diff;
                this.newGame();
                this.announceToScreenReader(`Dificuldade alterada para ${this.difficulties[this.currentDiff].label}`);
            });
        });
        
        // Controles
        document.getElementById('soundToggle').addEventListener('click', () => {
            const btn = document.getElementById('soundToggle');
            const enabled = btn.classList.toggle('active');
            btn.setAttribute('aria-pressed', enabled.toString());
            btn.setAttribute('aria-label', enabled ? 'Som ativado' : 'Som desativado');
            window.soundEngine.setEnabled(enabled);
        });
        
        document.getElementById('themeToggle').addEventListener('click', () => {
            const html = document.documentElement;
            const current = html.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            
            const icon = document.querySelector('#themeToggle .material-icons');
            icon.textContent = next === 'dark' ? 'light_mode' : 'dark_mode';
            
            const btn = document.getElementById('themeToggle');
            btn.setAttribute('aria-pressed', (next === 'dark').toString());
            btn.setAttribute('aria-label', next === 'dark' ? 'Tema escuro ativado' : 'Tema claro ativado');
            
            this.announceToScreenReader(`Tema ${next === 'dark' ? 'escuro' : 'claro'} ativado`);
        });
        
        // Carregar tema salvo
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
            const icon = document.querySelector('#themeToggle .material-icons');
            icon.textContent = savedTheme === 'dark' ? 'light_mode' : 'dark_mode';
            document.getElementById('themeToggle').setAttribute('aria-pressed', (savedTheme === 'dark').toString());
        }
        
        // Estatísticas
        document.getElementById('statsBtn').addEventListener('click', () => {
            const panel = document.getElementById('statsPanel');
            const isVisible = !panel.classList.contains('hidden');
            panel.classList.toggle('hidden');
            const btn = document.getElementById('statsBtn');
            btn.setAttribute('aria-pressed', (!isVisible).toString());
            this.updateStatsDisplay();
        });
        
        document.getElementById('resetStats').addEventListener('click', () => {
            if (confirm('Tem certeza que deseja resetar todas as estatísticas?')) {
                this.resetStats();
            }
        });
        
        // Ajuda
        document.getElementById('helpBtn').addEventListener('click', () => {
            const modal = new bootstrap.Modal(document.getElementById('helpModal'));
            modal.show();
        });
        
        // Fechar overlay com Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const overlay = document.getElementById('gameOverlay');
                if (!overlay.classList.contains('hidden')) {
                    this.newGame();
                }
            }
        });
    }
    
    // ===== Acessibilidade: Anúncios para leitores de tela =====
    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.className = 'sr-only';
        announcement.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0;';
        announcement.textContent = message;
        document.body.appendChild(announcement);
        setTimeout(() => announcement.remove(), 1000);
    }
    
    // ===== Touch: Long Press para Bandeira no Mobile =====
    handleTouchStart(e) {
        if (this.gameOver || this.gameWon) return;
        e.preventDefault();
        
        const touch = e.touches[0];
        const cell = this.getCellFromTouch(touch);
        if (!cell) return;
        
        this.touchStartTime = Date.now();
        this.isLongPress = false;
        this.hoverCell = cell;
        this.draw();
        
        // Iniciar timer para long press
        this.touchTimeout = setTimeout(() => {
            this.isLongPress = true;
            // Feedback háptico visual — vibrar a célula
            if (navigator.vibrate) navigator.vibrate(30);
            this.handleRightClickAt(cell.row, cell.col);
        }, this.LONG_PRESS_DURATION);
    }
    
    handleTouchMove(e) {
        e.preventDefault();
        // Cancelar long press se o dedo se mover
        if (this.touchTimeout) {
            clearTimeout(this.touchTimeout);
            this.touchTimeout = null;
        }
    }
    
    handleTouchEnd(e) {
        if (this.gameOver || this.gameWon) return;
        e.preventDefault();
        
        // Cancelar timer de long press
        if (this.touchTimeout) {
            clearTimeout(this.touchTimeout);
            this.touchTimeout = null;
        }
        
        if (!this.isLongPress) {
            // Toque curto = clique esquerdo
            const touch = e.changedTouches[0];
            const cell = this.getCellFromTouch(touch);
            if (cell) {
                this.handleClickAt(cell.row, cell.col);
            }
        }
        
        this.hoverCell = null;
        this.draw();
    }
    
    getCellFromTouch(touch) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (touch.clientX - rect.left) * scaleX;
        const y = (touch.clientY - rect.top) * scaleY;
        const col = Math.floor(x / this.cellSize);
        const row = Math.floor(y / this.cellSize);
        
        if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
            return { row, col };
        }
        return null;
    }
    
    // ===== Teclado: Navegação e Ações =====
    handleKeyboard(e) {
        if (!this.keyboardCursor) {
            this.keyboardCursor = { row: 0, col: 0 };
        }
        
        const key = e.key;
        let handled = true;
        
        switch (key) {
            case 'ArrowUp':
                this.keyboardCursor.row = Math.max(0, this.keyboardCursor.row - 1);
                break;
            case 'ArrowDown':
                this.keyboardCursor.row = Math.min(this.rows - 1, this.keyboardCursor.row + 1);
                break;
            case 'ArrowLeft':
                this.keyboardCursor.col = Math.max(0, this.keyboardCursor.col - 1);
                break;
            case 'ArrowRight':
                this.keyboardCursor.col = Math.min(this.cols - 1, this.keyboardCursor.col + 1);
                break;
            case 'Enter':
            case ' ':
                if (e.shiftKey || e.ctrlKey) {
                    this.handleRightClickAt(this.keyboardCursor.row, this.keyboardCursor.col);
                } else {
                    this.handleClickAt(this.keyboardCursor.row, this.keyboardCursor.col);
                }
                break;
            case 'f':
            case 'F':
                this.handleRightClickAt(this.keyboardCursor.row, this.keyboardCursor.col);
                break;
            case 'r':
            case 'R':
                if (e.ctrlKey) return; // não interceptar Ctrl+R
                this.newGame();
                break;
            default:
                handled = false;
        }
        
        if (handled) {
            e.preventDefault();
            this.draw();
        }
    }
    
    handleClickAt(row, col) {
        window.soundEngine.init();
        
        if (this.flagged[row][col]) return;
        if (this.revealed[row][col]) return;
        
        // Primeiro clique
        if (this.firstClick) {
            this.firstClick = false;
            this.placeMines(row, col);
            this.startTimer();
        }
        
        this.revealCell(row, col);
        
        if (this.board[row][col] === -1) {
            this.loseGame();
        } else {
            window.soundEngine.playClick();
            this.checkWin();
        }
        
        this.updateUI();
        this.draw();
    }
    
    handleRightClickAt(row, col) {
        window.soundEngine.init();
        
        if (this.revealed[row][col]) return;
        
        this.flagged[row][col] = !this.flagged[row][col];
        this.flagsRemaining += this.flagged[row][col] ? -1 : 1;
        
        if (this.flagged[row][col]) {
            window.soundEngine.playFlag();
            this.addFlagAnimation(row, col);
            this.announceToScreenReader(`Bandeira colocada. ${this.flagsRemaining} bandeiras restantes.`);
        } else {
            window.soundEngine.playUnflag();
            this.announceToScreenReader(`Bandeira removida. ${this.flagsRemaining} bandeiras restantes.`);
        }
        
        this.updateUI();
        this.draw();
    }
    
    newGame() {
        const config = this.difficulties[this.currentDiff];
        this.rows = config.rows;
        this.cols = config.cols;
        this.mines = config.mines;
        this.cellSize = config.cellSize;
        
        this.setupCanvas();
        
        this.board = Array(this.rows).fill(null).map(() => Array(this.cols).fill(0));
        this.revealed = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
        this.flagged = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
        
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.timer = 0;
        this.score = 0;
        this.flagsRemaining = this.mines;
        this.animations = [];
        this.particles = []
        
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        
        this.updateUI();
        this.hideOverlay();
        this.draw();
        
        window.fireworks.clear();
        
        // Update page title with difficulty
        document.title = `Campo Minado Pro - ${config.label} | Minesweeper Online`;
        
        // Reset keyboard cursor
        this.keyboardCursor = { row: 0, col: 0 };
    }
    
    placeMines(excludeRow, excludeCol) {
        let placed = 0;
        while (placed < this.mines) {
            const r = Math.floor(Math.random() * this.rows);
            const c = Math.floor(Math.random() * this.cols);
            
            if (this.board[r][c] === -1) continue;
            if (r === excludeRow && c === excludeCol) continue;
            
            // Evitar células adjacentes ao primeiro clique
            const dist = Math.abs(r - excludeRow) + Math.abs(c - excludeCol);
            if (dist <= 1) continue;
            
            this.board[r][c] = -1;
            placed++;
        }
        
        // Calcular números
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c] === -1) continue;
                this.board[r][c] = this.countAdjacentMines(r, c);
            }
        }
    }
    
    countAdjacentMines(row, col) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = row + dr;
                const nc = col + dc;
                if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                    if (this.board[nr][nc] === -1) count++;
                }
            }
        }
        return count;
    }
    
    getCellFromEvent(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        const col = Math.floor(x / this.cellSize);
        const row = Math.floor(y / this.cellSize);
        
        if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
            return { row, col };
        }
        return null;
    }
    
    handleMouseMove(e) {
        if (this.gameOver || this.gameWon) return;
        const cell = this.getCellFromEvent(e);
        this.hoverCell = cell;
        this.draw();
    }
    
    handleClick(e) {
        if (this.gameOver || this.gameWon) return;
        const cell = this.getCellFromEvent(e);
        if (!cell) return;
        this.handleClickAt(cell.row, cell.col);
    }
    
    handleRightClick(e) {
        if (this.gameOver || this.gameWon) return;
        const cell = this.getCellFromEvent(e);
        if (!cell) return;
        this.handleRightClickAt(cell.row, cell.col);
    }
    
    handleDoubleClick(e) {
        if (this.gameOver || this.gameWon) return;
        const cell = this.getCellFromEvent(e);
        if (!cell) return;
        
        const { row, col } = cell;
        
        if (!this.revealed[row][col]) return;
        if (this.board[row][col] === 0) return;
        
        // Chord - revelar adjacentes se bandeiras corretas
        const flags = this.countAdjacentFlags(row, col);
        if (flags === this.board[row][col]) {
            let hitMine = false;
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    const nr = row + dr;
                    const nc = col + dc;
                    if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                        if (!this.revealed[nr][nc] && !this.flagged[nr][nc]) {
                            this.revealCell(nr, nc);
                            if (this.board[nr][nc] === -1) hitMine = true;
                        }
                    }
                }
            }
            
            if (hitMine) {
                this.loseGame();
            } else {
                window.soundEngine.playChord();
                this.checkWin();
            }
            
            this.updateUI();
            this.draw();
        }
    }
    
    revealCell(row, col) {
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return;
        if (this.revealed[row][col]) return;
        if (this.flagged[row][col]) return;
        
        this.revealed[row][col] = true;
        this.addRevealAnimation(row, col);
        
        if (this.board[row][col] === 0) {
            // Flood fill
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    this.revealCell(row + dr, col + dc);
                }
            }
        }
    }
    
    countAdjacentFlags(row, col) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = row + dr;
                const nc = col + dc;
                if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                    if (this.flagged[nr][nc]) count++;
                }
            }
        }
        return count;
    }
    
    checkWin() {
        let revealedCount = 0;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.revealed[r][c]) revealedCount++;
            }
        }
        
        if (revealedCount === this.rows * this.cols - this.mines) {
            this.winGame();
        }
    }
    
    winGame() {
        this.gameWon = true;
        this.stopTimer();
        
        // Calcular score
        const baseScore = this.rows * this.cols * 10;
        const timeBonus = Math.max(0, 1000 - this.timer) * 5;
        const diffMultiplier = { easy: 1, medium: 2, hard: 3, expert: 5 }[this.currentDiff];
        this.score = Math.floor((baseScore + timeBonus) * diffMultiplier);
        
        // Salvar estatísticas
        this.saveStats(true);
        
        // Efeitos
        window.soundEngine.playWin();
        window.fireworks.start(6000);
        
        this.showOverlay('🎉', 'Vitória!', `Você desarmou todas as bombas!`, true);
        this.announceToScreenReader(`Vitória! Score: ${this.score}. Tempo: ${this.timer} segundos.`);
        this.draw();
    }
    
    loseGame() {
        this.gameOver = true;
        this.stopTimer();
        
        // Revelar todas as minas
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c] === -1) {
                    this.revealed[r][c] = true;
                }
            }
        }
        
        this.saveStats(false);
        window.soundEngine.playExplosion();
        
        // Shake effect
        document.querySelector('.game-area').classList.add('shake');
        setTimeout(() => {
            document.querySelector('.game-area').classList.remove('shake');
        }, 500);
        
        this.showOverlay('💥', 'Game Over!', 'Você pisou em uma mina!', false);
        this.announceToScreenReader('Game Over! Você pisou em uma mina.');
        this.draw();
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            document.getElementById('timer').textContent = this.timer.toString().padStart(3, '0');
        }, 1000);
    }
    
    stopTimer() {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
    }
    
    updateUI() {
        document.getElementById('timer').textContent = this.timer.toString().padStart(3, '0');
        document.getElementById('flagCounter').textContent = this.flagsRemaining.toString().padStart(3, '0');
        document.getElementById('score').textContent = this.score;
    }
    
    showOverlay(icon, title, message, isWin) {
        const overlay = document.getElementById('gameOverlay');
        document.getElementById('overlayIcon').textContent = icon;
        document.getElementById('overlayTitle').textContent = title;
        document.getElementById('overlayMessage').textContent = message;
        
        // Score display in overlay
        const scoreEl = document.getElementById('overlayScore');
        if (this.score > 0) {
            scoreEl.textContent = `Score: ${this.score} | Tempo: ${this.timer}s`;
            scoreEl.style.display = 'block';
        } else {
            scoreEl.style.display = 'none';
        }
        
        const titleEl = document.getElementById('overlayTitle');
        titleEl.style.color = isWin ? 'var(--success)' : 'var(--danger)';
        
        overlay.classList.remove('hidden');
        
        // Focus the restart button for keyboard users
        setTimeout(() => document.getElementById('overlayRestart').focus(), 100);
    }
    
    hideOverlay() {
        document.getElementById('gameOverlay').classList.add('hidden');
    }
    
    // Animações
    addRevealAnimation(row, col) {
        this.animations.push({
            type: 'reveal',
            row, col,
            progress: 0,
            duration: 15
        });
    }
    
    addFlagAnimation(row, col) {
        this.animations.push({
            type: 'flag',
            row, col,
            progress: 0,
            duration: 20
        });
    }
    
    updateAnimations() {
        for (let i = this.animations.length - 1; i >= 0; i--) {
            const anim = this.animations[i];
            anim.progress++;
            if (anim.progress >= anim.duration) {
                this.animations.splice(i, 1);
            }
        }
    }
    
    // ===== Renderização com suporte a dark mode =====
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Background do canvas
        if (this.isDarkMode) {
            this.ctx.fillStyle = '#0d1117';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                this.drawCell(r, c);
            }
        }
        
        // Desenhar cursor do teclado
        if (this.showKeyboardCursor && this.keyboardCursor) {
            const x = this.keyboardCursor.col * this.cellSize + 1;
            const y = this.keyboardCursor.row * this.cellSize + 1;
            const size = this.cellSize - 2;
            this.ctx.strokeStyle = this.colors.cursorOutline;
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(x, y, size, size);
            
            // Corner indicators for better visibility
            const cornerLen = Math.max(6, size * 0.2);
            this.ctx.lineWidth = 4;
            this.ctx.beginPath();
            // Top-left
            this.ctx.moveTo(x, y + cornerLen); this.ctx.lineTo(x, y); this.ctx.lineTo(x + cornerLen, y);
            // Top-right
            this.ctx.moveTo(x + size - cornerLen, y); this.ctx.lineTo(x + size, y); this.ctx.lineTo(x + size, y + cornerLen);
            // Bottom-left
            this.ctx.moveTo(x, y + size - cornerLen); this.ctx.lineTo(x, y + size); this.ctx.lineTo(x + cornerLen, y + size);
            // Bottom-right
            this.ctx.moveTo(x + size - cornerLen, y + size); this.ctx.lineTo(x + size, y + size); this.ctx.lineTo(x + size, y + size - cornerLen);
            this.ctx.stroke();
        }
        
        this.updateAnimations();
        if (this.animations.length > 0) {
            requestAnimationFrame(() => this.draw());
        }
    }
    
    drawCell(row, col) {
        const x = col * this.cellSize + 1;
        const y = row * this.cellSize + 1;
        const size = this.cellSize - 2;
        
        const isRevealed = this.revealed[row][col];
        const isFlagged = this.flagged[row][col];
        const isMine = this.board[row][col] === -1;
        const isHovered = this.hoverCell && this.hoverCell.row === row && this.hoverCell.col === col;
        
        const dark = this.isDarkMode;
        
        // Fundo
        if (isRevealed) {
            this.ctx.fillStyle = dark ? '#1a2332' : this.colors.revealed;
            this.ctx.fillRect(x, y, size, size);
            
            // Borda sutil
            this.ctx.strokeStyle = dark ? '#2a3342' : '#e0e0e0';
            this.ctx.lineWidth = 0.5;
            this.ctx.strokeRect(x, y, size, size);
        } else {
            // Efeito 3D — célula não revelada
            this.ctx.fillStyle = dark ? '#2a3342' : this.colors.unrevealed;
            this.ctx.fillRect(x, y, size, size);
            
            // Sombra inferior
            this.ctx.fillStyle = dark ? '#1a2332' : this.colors.unrevealedDark;
            this.ctx.fillRect(x, y + size - 2, size, 2);
            this.ctx.fillRect(x + size - 2, y, 2, size);
            
            // Highlight superior
            this.ctx.fillStyle = dark ? '#3a4352' : this.colors.highlight;
            this.ctx.fillRect(x, y, size, 2);
            this.ctx.fillRect(x, y, 2, size);
            
            // Hover
            if (isHovered && !this.gameOver && !this.gameWon) {
                this.ctx.fillStyle = dark ? 'rgba(0, 229, 255, 0.12)' : this.colors.hover;
                this.ctx.fillRect(x, y, size, size);
            }
        }
        
        // Conteúdo
        if (isRevealed) {
            if (isMine) {
                this.drawMine(x, y, size);
            } else if (this.board[row][col] > 0) {
                this.drawNumber(x, y, size, this.board[row][col]);
            }
        } else if (isFlagged) {
            this.drawFlag(x, y, size);
        }
        
        // Animações
        this.animations.forEach(anim => {
            if (anim.row === row && anim.col === col) {
                const progress = anim.progress / anim.duration;
                if (anim.type === 'reveal') {
                    const scale = 0.5 + progress * 0.5;
                    const cx = x + size / 2;
                    const cy = y + size / 2;
                    this.ctx.save();
                    this.ctx.translate(cx, cy);
                    this.ctx.scale(scale, scale);
                    this.ctx.translate(-cx, -cy);
                    this.ctx.restore();
                } else if (anim.type === 'flag') {
                    const rotation = Math.sin(progress * Math.PI * 4) * 0.2 * (1 - progress);
                    const cx = x + size / 2;
                    const cy = y + size / 2;
                    this.ctx.save();
                    this.ctx.translate(cx, cy);
                    this.ctx.rotate(rotation);
                    this.ctx.translate(-cx, -cy);
                }
            }
        });
    }
    
    drawMine(x, y, size) {
        const cx = x + size / 2;
        const cy = y + size / 2;
        const r = size * 0.25;
        
        // Fundo vermelho para minas reveladas
        this.ctx.fillStyle = this.isDarkMode ? 'rgba(255, 23, 68, 0.15)' : 'rgba(255, 23, 68, 0.1)';
        this.ctx.fillRect(x, y, size, size);
        
        // Sombra
        this.ctx.beginPath();
        this.ctx.arc(cx + 1, cy + 1, r, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(0,0,0,0.2)';
        this.ctx.fill();
        
        // Corpo
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, r, 0, Math.PI * 2);
        this.ctx.fillStyle = this.colors.mine;
        this.ctx.fill();
        
        // Brilho
        this.ctx.beginPath();
        this.ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.3, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(255,255,255,0.4)';
        this.ctx.fill();
        
        // Picos
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            const x1 = cx + Math.cos(angle) * r * 0.6;
            const y1 = cy + Math.sin(angle) * r * 0.6;
            const x2 = cx + Math.cos(angle) * r * 1.3;
            const y2 = cy + Math.sin(angle) * r * 1.3;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x1, y1);
            this.ctx.lineTo(x2, y2);
            this.ctx.strokeStyle = this.colors.mine;
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
    }
    
    drawFlag(x, y, size) {
        const cx = x + size / 2;
        const cy = y + size / 2;
        
        // Mastro
        this.ctx.beginPath();
        this.ctx.moveTo(cx, y + size * 0.2);
        this.ctx.lineTo(cx, y + size * 0.8);
        this.ctx.strokeStyle = this.isDarkMode ? '#aaa' : this.colors.flagPole;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        // Base
        this.ctx.beginPath();
        this.ctx.moveTo(cx - size * 0.15, y + size * 0.8);
        this.ctx.lineTo(cx + size * 0.15, y + size * 0.8);
        this.ctx.strokeStyle = this.isDarkMode ? '#aaa' : this.colors.flagPole;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        // Bandeira
        this.ctx.beginPath();
        this.ctx.moveTo(cx, y + size * 0.2);
        this.ctx.lineTo(cx + size * 0.25, y + size * 0.35);
        this.ctx.lineTo(cx, y + size * 0.5);
        this.ctx.closePath();
        this.ctx.fillStyle = this.colors.flag;
        this.ctx.fill();
    }
    
    drawNumber(x, y, size, num) {
        const cx = x + size / 2;
        const cy = y + size / 2;
        
        // Cores adaptadas para dark mode
        const darkNumberColors = ['', '#448aff', '#69f0ae', '#ff5252', '#b388ff', '#ffab40', '#40c4ff', '#e0e0e0', '#9e9e9e'];
        const numColor = this.isDarkMode ? darkNumberColors[num] : this.colors.numbers[num];
        
        this.ctx.font = `bold ${size * 0.55}px 'Orbitron', monospace`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        // Sombra do texto
        this.ctx.fillStyle = this.isDarkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.1)';
        this.ctx.fillText(num.toString(), cx + 1, cy + 1);
        
        this.ctx.fillStyle = numColor;
        this.ctx.fillText(num.toString(), cx, cy);
    }
    
    // LocalStorage - Estatísticas
    loadStats() {
        const saved = localStorage.getItem('minesweeper_stats');
        if (saved) {
            this.stats = JSON.parse(saved);
        } else {
            this.stats = {
                games: 0,
                wins: 0,
                losses: 0,
                bestTime: {},
                totalScore: 0,
                bestScore: 0
            };
        }
    }
    
    saveStats(won) {
        this.stats.games++;
        if (won) {
            this.stats.wins++;
            this.stats.totalScore += this.score;
            if (this.score > this.stats.bestScore) {
                this.stats.bestScore = this.score;
            }
            
            const diff = this.currentDiff;
            if (!this.stats.bestTime[diff] || this.timer < this.stats.bestTime[diff]) {
                this.stats.bestTime[diff] = this.timer;
            }
        } else {
            this.stats.losses++;
        }
        
        localStorage.setItem('minesweeper_stats', JSON.stringify(this.stats));
    }
    
    resetStats() {
        this.stats = {
            games: 0,
            wins: 0,
            losses: 0,
            bestTime: {},
            totalScore: 0,
            bestScore: 0
        };
        localStorage.setItem('minesweeper_stats', JSON.stringify(this.stats));
        this.updateStatsDisplay();
    }
    
    updateStatsDisplay() {
        document.getElementById('totalGames').textContent = this.stats.games;
        document.getElementById('totalWins').textContent = this.stats.wins;
        document.getElementById('totalLosses').textContent = this.stats.losses;
        
        const rate = this.stats.games > 0 ? Math.round((this.stats.wins / this.stats.games) * 100) : 0;
        document.getElementById('winRate').textContent = rate + '%';
        
        const bestTime = this.stats.bestTime[this.currentDiff];
        document.getElementById('bestTime').textContent = bestTime !== undefined ? bestTime + 's' : '--';
        
        document.getElementById('totalScore').textContent = this.stats.totalScore;
    }
}

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.game = new MinesweeperGame();
});