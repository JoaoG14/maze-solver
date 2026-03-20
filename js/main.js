// =============================================================================
// --- Event Handlers ---
// =============================================================================

document.getElementById('btn-next-turn').addEventListener('click', () => {
    stopAutoPlay();
    advanceFrame();
});

document.getElementById('btn-step-back').addEventListener('click', () => {
    stopAutoPlay();

    if (state.currentFrameIndex === 0) return;

    state.currentFrameIndex--;
    renderCurrentFrame();
    updateButtonStates();
});

document.getElementById('btn-auto-play').addEventListener('click', () => {
    if (state.gameOver && state.currentFrameIndex === state.frames.length - 1) return;
    toggleAutoPlay();
});

document.getElementById('btn-reset').addEventListener('click', () => {
    initGame(); // cells already exist from initGrid(), renderCurrentFrame() updates them in-place
});

// =============================================================================
// --- Initialization ---
// =============================================================================

function initGame() {
    stopAutoPlay();

    state.frames            = [];
    state.currentFrameIndex = 0;
    state.gameOver          = false;

    const statusEl = document.getElementById('status-message');
    statusEl.textContent = '';
    statusEl.className   = '';

    const map       = generateMaze();
    const playerPos = { row: PLAYER_START_ROW, col: PLAYER_START_COL };
    const { row: eRow, col: eCol } = randomEnemyStart();
    const enemyPos  = findNearestFloor(map, eRow, eCol);

    const initialFrame = buildInitialFrame(map, playerPos, enemyPos);
    state.frames.push(initialFrame);

    renderCurrentFrame();
    updateButtonStates();
}

initGrid();
initCanvases();
initGame();
