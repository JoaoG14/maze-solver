// =============================================================================
// --- Game Logic ---
// =============================================================================

function buildInitialFrame(map, playerPos, enemyPos) {
    const playerPath = aStarPath(map, playerPos.row, playerPos.col, EXIT_ROW, EXIT_COL);
    const enemyPath  = bfsPath(map, enemyPos.row, enemyPos.col, playerPos.row, playerPos.col);

    return {
        playerPos,
        enemyPos,
        map,
        turn:       0,
        playerPath: playerPath || [],
        enemyPath:  enemyPath  || [],
    };
}

// Returns the next { row, col } along a path, or stays put if no path exists.
function getNextStep(path, currentPos) {
    if (!path || path.length < 2) return currentPos;
    return path[1]; // path[0] is the current position, path[1] is one step forward
}

// Computes the next frame by moving both actors one step along their paths.
// Paths are recalculated fresh each turn.
function computeNextFrame(previousFrame) {
    const { playerPos, enemyPos, map, turn } = previousFrame;

    // Compute fresh paths from current positions
    const playerPath = aStarPath(map, playerPos.row, playerPos.col, EXIT_ROW, EXIT_COL);
    const enemyPath  = bfsPath(map, enemyPos.row, enemyPos.col, playerPos.row, playerPos.col);

    // Move each actor one step along their path
    const newPlayerPos = getNextStep(playerPath, playerPos);
    const newEnemyPos  = getNextStep(enemyPath, enemyPos);

    return {
        playerPos:  newPlayerPos,
        enemyPos:   newEnemyPos,
        map:        map,
        turn:       turn + 1,
        playerPath: playerPath || [],
        enemyPath:  enemyPath  || [],
    };
}

function checkWinLose(frame) {
    const { playerPos, enemyPos } = frame;

    const playerAtExit      = playerPos.row === EXIT_ROW && playerPos.col === EXIT_COL;
    const enemyCaughtPlayer = enemyPos.row === playerPos.row && enemyPos.col === playerPos.col;

    if (playerAtExit)      return 'win';
    if (enemyCaughtPlayer) return 'lose';

    return null;
}

// Advances the game by one turn: computes next frame, appends it to history,
// renders, and checks win/lose.
function processTurn() {
    if (state.gameOver) return;

    const lastFrame = state.frames[state.frames.length - 1];
    const newFrame  = computeNextFrame(lastFrame);

    state.frames.push(newFrame);
    state.currentFrameIndex = state.frames.length - 1;

    renderCurrentFrame();
    updateButtonStates();

    const result = checkWinLose(newFrame);
    if (result) {
        endGame(result);
    }
}

// Advances the viewer one step: steps through existing frames if available,
// otherwise computes a new frame.
function advanceFrame() {
    const atEnd = state.currentFrameIndex === state.frames.length - 1;

    if (atEnd && state.gameOver) return;

    if (atEnd) {
        processTurn();
    } else {
        state.currentFrameIndex++;
        renderCurrentFrame();
        updateButtonStates();
    }
}

function endGame(result) {
    state.gameOver = true;
    stopAutoPlay();

    const messageEl = document.getElementById('status-message');

    if (result === 'win') {
        messageEl.textContent = 'Player escaped! You win!';
        messageEl.className   = 'status-win';
    } else {
        messageEl.textContent = 'Caught by the enemy. Game over!';
        messageEl.className   = 'status-lose';
    }

    updateButtonStates();
}

// =============================================================================
// --- Auto Play ---
// =============================================================================

function startAutoPlay() {
    if (state.autoPlayInterval) return;

    state.autoPlayInterval = setInterval(() => {
        const atEnd = state.currentFrameIndex === state.frames.length - 1;

        if (atEnd && state.gameOver) {
            stopAutoPlay();
            return;
        }

        advanceFrame();
    }, AUTOPLAY_DELAY_MS);

    const btn = document.getElementById('btn-auto-play');
    btn.innerHTML = '&#9646;&#9646; Pause';
    btn.classList.add('active');
}

function stopAutoPlay() {
    if (!state.autoPlayInterval) return;

    clearInterval(state.autoPlayInterval);
    state.autoPlayInterval = null;

    const btn = document.getElementById('btn-auto-play');
    btn.innerHTML = '&#9654; Auto Play';
    btn.classList.remove('active');
}

function toggleAutoPlay() {
    if (state.autoPlayInterval) {
        stopAutoPlay();
    } else {
        startAutoPlay();
    }
}
