// =============================================================================
// --- UI / Rendering ---
// =============================================================================

const MINI_CELL = 17; // px per cell in the algo canvas

function getCellClass(row, col, frame, playerPathKeys, enemyPathKeys) {
    const { playerPos, enemyPos, map } = frame;
    const key      = posKey(row, col);
    const onPlayer = playerPathKeys.has(key);
    const onEnemy  = enemyPathKeys.has(key);

    if (row === playerPos.row && col === playerPos.col) {
        if (onPlayer && onEnemy) return 'cell-player cell-both-path';
        if (onEnemy)             return 'cell-player cell-enemy-path';
        if (onPlayer)            return 'cell-player cell-player-path';
        return 'cell-player';
    }

    if (row === enemyPos.row && col === enemyPos.col) {
        if (onPlayer && onEnemy) return 'cell-enemy cell-both-path';
        if (onPlayer)            return 'cell-enemy cell-player-path';
        if (onEnemy)             return 'cell-enemy cell-enemy-path';
        return 'cell-enemy';
    }

    if (map[row][col] === CELL_EXIT) return 'cell-exit';
    if (map[row][col] === CELL_WALL) return 'cell-wall';

    if (onPlayer && onEnemy) return 'cell-both-path';
    if (onPlayer)            return 'cell-player-path';
    if (onEnemy)             return 'cell-enemy-path';

    return 'cell-floor';
}

// --- Grid DOM ---

function initGrid() {
    const grid = document.getElementById('maze-grid');
    grid.innerHTML = '';
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        grid.appendChild(document.createElement('div'));
    }
}

// --- Canvas helpers ---

function initCanvases() {
    ['canvas-player', 'canvas-enemy'].forEach(id => {
        const canvas = document.getElementById(id);
        const dpr    = window.devicePixelRatio || 1;
        const size   = GRID_SIZE * MINI_CELL;
        canvas.width        = size * dpr;
        canvas.height       = size * dpr;
        canvas.style.width  = size + 'px';
        canvas.style.height = size + 'px';
        canvas.getContext('2d').scale(dpr, dpr);
    });
}

// Draws the algorithm exploration heatmap + path on a mini canvas.
//   explored : Map<posKey, number> — score (A*: f value; BFS: level)
//   path     : array of {row,col}
//   agentPos : {row,col}
//   targetPos: {row,col} or null
//   rgb      : '35,131,226' style string for the accent colour
//   invertHeat: true for A* (lower score = better = more saturated)
function drawAlgoCanvas(canvasId, map, explored, path, agentPos, targetPos, rgb, invertHeat, targetRgb) {
    const canvas = document.getElementById(canvasId);
    const ctx    = canvas.getContext('2d');
    const C      = MINI_CELL;
    const size   = GRID_SIZE * C;

    ctx.clearRect(0, 0, size, size);

    // Normalise heat range
    let minH = Infinity, maxH = -Infinity;
    explored.forEach(v => { if (v < minH) minH = v; if (v > maxH) maxH = v; });
    const heatRange = maxH - minH || 1;

    const pathSet = new Set((path || []).map(p => posKey(p.row, p.col)));

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const x   = c * C;
            const y   = r * C;
            const key = posKey(r, c);

            // Walls
            if (map[r][c] === CELL_WALL) {
                ctx.fillStyle = '#1e1e1c';
                ctx.fillRect(x, y, C, C);
                continue;
            }

            // Exit
            if (map[r][c] === CELL_EXIT) {
                ctx.fillStyle = '#0f7b6c';
                ctx.fillRect(x, y, C, C);
                continue;
            }

            // Floor base
            ctx.fillStyle = '#f7f6f3';
            ctx.fillRect(x, y, C, C);

            // Heatmap overlay for explored cells
            if (explored.has(key) && !pathSet.has(key)) {
                const raw = explored.get(key);
                const t   = invertHeat
                    ? 1 - (raw - minH) / heatRange  // A*: lower f → more saturated
                    : 1 - raw / (maxH || 1);         // BFS: lower level → more saturated
                const alpha = 0.08 + t * 0.38;
                ctx.fillStyle = `rgba(${rgb},${alpha.toFixed(2)})`;
                ctx.fillRect(x, y, C, C);
            }

            // Path cells — solid accent
            if (pathSet.has(key)) {
                ctx.fillStyle = `rgba(${rgb},0.75)`;
                ctx.fillRect(x, y, C, C);
            }

            // Hairline cell border
            ctx.strokeStyle = 'rgba(0,0,0,0.05)';
            ctx.lineWidth   = 0.5;
            ctx.strokeRect(x + 0.25, y + 0.25, C - 0.5, C - 0.5);
        }
    }

    // Target dot
    if (targetPos) {
        const tx   = targetPos.col * C + C / 2;
        const ty   = targetPos.row * C + C / 2;
        const tRgb = targetRgb || rgb;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(tx, ty, C / 2 - 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgb(${tRgb})`;
        ctx.beginPath();
        ctx.arc(tx, ty, C / 2 - 3, 0, Math.PI * 2);
        ctx.fill();
    }

    // Agent dot
    const ax = agentPos.col * C + C / 2;
    const ay = agentPos.row * C + C / 2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ax, ay, C / 2 - 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.beginPath();
    ctx.arc(ax, ay, C / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
}

// --- Stats panel ---

function updateAlgoPanel(frame) {
    const { playerPos, enemyPos, playerPath, enemyPath, turn,
            playerExplored, enemyExplored, map } = frame;

    const playerSteps = Math.max(0, playerPath.length - 1);
    const enemySteps  = Math.max(0, enemyPath.length - 1);

    document.getElementById('stat-player-path').textContent = playerSteps ? `${playerSteps} passos` : 'chegou!';
    document.getElementById('stat-player-g').textContent    = turn;

    document.getElementById('stat-enemy-path').textContent  = enemySteps ? `${enemySteps} passos` : 'capturado!';
    document.getElementById('stat-enemy-g').textContent     = turn;

    // Draw canvases
    drawAlgoCanvas(
        'canvas-player', map,
        playerExplored || new Map(), playerPath,
        playerPos, { row: EXIT_ROW, col: EXIT_COL },
        '35,131,226', true   // A*: invert heat (lower f = better)
    );
    drawAlgoCanvas(
        'canvas-enemy', map,
        enemyExplored || new Map(), enemyPath,
        enemyPos, playerPos,
        '224,62,62', false,   // BFS: lower level = closer to start
        '35,131,226'          // player target shown in blue
    );
}

// --- Main render ---

function renderCurrentFrame() {
    const frame = state.frames[state.currentFrameIndex];

    const playerPathKeys = new Set(frame.playerPath.map(p => posKey(p.row, p.col)));
    const enemyPathKeys  = new Set(frame.enemyPath.map(p => posKey(p.row, p.col)));

    const cells = document.getElementById('maze-grid').children;
    let i = 0;
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            cells[i].className = `cell ${getCellClass(row, col, frame, playerPathKeys, enemyPathKeys)}`;
            i++;
        }
    }

    document.getElementById('turn-counter').textContent = `Turno: ${frame.turn}`;
    updateAlgoPanel(frame);
}

function updateButtonStates() {
    const atStart = state.currentFrameIndex === 0;
    const atEnd   = state.currentFrameIndex === state.frames.length - 1;

    document.getElementById('btn-step-back').disabled = atStart;
    document.getElementById('btn-next-turn').disabled = atEnd && state.gameOver;
    document.getElementById('btn-auto-play').disabled = state.gameOver && atEnd;
}
