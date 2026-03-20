// =============================================================================
// --- Game Logic ---
// =============================================================================

function buildInitialFrame(map, playerPos, enemyPos) {
    const { path: playerPath, explored: playerExplored } =
        aStarPath(map, playerPos.row, playerPos.col, EXIT_ROW, EXIT_COL);
    const { path: enemyPath, explored: enemyExplored } =
        bfsPath(map, enemyPos.row, enemyPos.col, playerPos.row, playerPos.col);

    return {
        playerPos,
        enemyPos,
        map,
        turn:           0,
        playerPath:     playerPath || [],
        enemyPath:      enemyPath  || [],
        playerExplored,
        enemyExplored,
    };
}

function getNextStep(path, currentPos) {
    if (!path || path.length < 2) return currentPos;
    return path[1];
}

function computeNextFrame(previousFrame) {
    const { playerPos, enemyPos, map, turn } = previousFrame;

    const { path: playerPath, explored: playerExplored } =
        aStarPath(map, playerPos.row, playerPos.col, EXIT_ROW, EXIT_COL);
    const { path: enemyPath, explored: enemyExplored } =
        bfsPath(map, enemyPos.row, enemyPos.col, playerPos.row, playerPos.col);

    const newPlayerPos = getNextStep(playerPath, playerPos);
    const newEnemyPos  = getNextStep(enemyPath,  enemyPos);

    return {
        playerPos:      newPlayerPos,
        enemyPos:       newEnemyPos,
        map,
        turn:           turn + 1,
        playerPath:     playerPath || [],
        enemyPath:      enemyPath  || [],
        playerExplored,
        enemyExplored,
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
        messageEl.textContent = 'Jogador escapou! Você venceu!';
        messageEl.className   = 'status-win';
    } else {
        messageEl.textContent = 'Capturado pelo inimigo. Fim de jogo!';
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
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/></svg> Pausar';
    btn.classList.add('active');
}

function stopAutoPlay() {
    if (!state.autoPlayInterval) return;

    clearInterval(state.autoPlayInterval);
    state.autoPlayInterval = null;

    const btn = document.getElementById('btn-auto-play');
    btn.innerHTML = '&#9654; Jogar';
    btn.classList.remove('active');
}

function toggleAutoPlay() {
    if (state.autoPlayInterval) {
        stopAutoPlay();
    } else {
        startAutoPlay();
    }
}
