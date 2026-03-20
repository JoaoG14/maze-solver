// =============================================================================
// --- UI / Rendering ---
// =============================================================================

// Determines the CSS class(es) for a single cell.
// Player/enemy carry their path class too so the path background shows through
// under the dot, eliminating the white-strip artifact at cell boundaries.
function getCellClass(row, col, frame, playerPathKeys, enemyPathKeys) {
    const { playerPos, enemyPos, map } = frame;
    const key     = posKey(row, col);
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

// Creates the fixed pool of 225 cell divs once. Call once on page load.
// Subsequent renders only update className — no DOM destruction/recreation.
function initGrid() {
    const grid = document.getElementById('maze-grid');
    grid.innerHTML = '';
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        grid.appendChild(document.createElement('div'));
    }
}

function updateAlgoPanel(frame) {
    const { playerPos, enemyPos, playerPath, enemyPath, turn } = frame;

    const playerSteps = Math.max(0, playerPath.length - 1);
    const enemySteps  = Math.max(0, enemyPath.length - 1);
    const h = manhattanDistance(playerPos.row, playerPos.col, EXIT_ROW, EXIT_COL);

    document.getElementById('stat-player-path').textContent = playerSteps ? `${playerSteps} steps` : 'arrived';
    document.getElementById('stat-player-g').textContent    = turn;
    document.getElementById('stat-player-h').textContent    = h;
    document.getElementById('stat-player-f').textContent    = turn + h;

    document.getElementById('stat-enemy-path').textContent  = enemySteps ? `${enemySteps} steps` : 'caught!';
    document.getElementById('stat-enemy-g').textContent     = turn;
}

function renderCurrentFrame() {
    const frame = state.frames[state.currentFrameIndex];

    const playerPathKeys = new Set(frame.playerPath.map(p => posKey(p.row, p.col)));
    const enemyPathKeys  = new Set(frame.enemyPath.map(p => posKey(p.row, p.col)));

    // Update class names in-place — no DOM clear, no layout flash
    const cells = document.getElementById('maze-grid').children;
    let i = 0;
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            cells[i].className = `cell ${getCellClass(row, col, frame, playerPathKeys, enemyPathKeys)}`;
            i++;
        }
    }

    document.getElementById('turn-counter').textContent = `Turn: ${frame.turn}`;
    updateAlgoPanel(frame);
}

function updateButtonStates() {
    const atStart = state.currentFrameIndex === 0;
    const atEnd   = state.currentFrameIndex === state.frames.length - 1;

    document.getElementById('btn-step-back').disabled = atStart;
    document.getElementById('btn-next-turn').disabled = atEnd && state.gameOver;
    document.getElementById('btn-auto-play').disabled = state.gameOver && atEnd;
}
