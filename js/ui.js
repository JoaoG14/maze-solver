// =============================================================================
// --- UI / Rendering ---
// =============================================================================

// Determines the CSS class for a single cell based on what occupies it.
// Player and enemy take visual priority over path highlights.
function getCellClass(row, col, frame, playerPathKeys, enemyPathKeys) {
    const { playerPos, enemyPos, map } = frame;

    if (row === playerPos.row && col === playerPos.col) return 'cell-player';
    if (row === enemyPos.row  && col === enemyPos.col)  return 'cell-enemy';
    if (map[row][col] === CELL_EXIT)                    return 'cell-exit';
    if (map[row][col] === CELL_WALL)                    return 'cell-wall';

    const key      = posKey(row, col);
    const onPlayer = playerPathKeys.has(key);
    const onEnemy  = enemyPathKeys.has(key);

    if (onPlayer && onEnemy) return 'cell-both-path';
    if (onPlayer)            return 'cell-player-path';
    if (onEnemy)             return 'cell-enemy-path';

    return 'cell-floor';
}

function renderCurrentFrame() {
    const frame = state.frames[state.currentFrameIndex];

    // Build sets for O(1) path membership checks
    const playerPathKeys = new Set(frame.playerPath.map(p => posKey(p.row, p.col)));
    const enemyPathKeys  = new Set(frame.enemyPath.map(p => posKey(p.row, p.col)));

    const grid = document.getElementById('maze-grid');
    grid.innerHTML = '';

    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            const cell      = document.createElement('div');
            const cellClass = getCellClass(row, col, frame, playerPathKeys, enemyPathKeys);
            cell.className  = `cell ${cellClass}`;
            grid.appendChild(cell);
        }
    }

    document.getElementById('turn-counter').textContent = `Turn: ${frame.turn}`;
}

function updateButtonStates() {
    const atStart = state.currentFrameIndex === 0;
    const atEnd   = state.currentFrameIndex === state.frames.length - 1;

    document.getElementById('btn-step-back').disabled = atStart;
    document.getElementById('btn-next-turn').disabled = atEnd && state.gameOver;
    document.getElementById('btn-auto-play').disabled = state.gameOver && atEnd;
}
