// =============================================================================
// --- Constants ---
// =============================================================================

const GRID_SIZE         = 21;
const CELL_WALL         = 0;
const CELL_FLOOR        = 1;
const CELL_EXIT         = 2;

const PLAYER_START_ROW  = 1;
const PLAYER_START_COL  = 1;
const EXIT_ROW          = 19;
const EXIT_COL          = 19;
const ENEMY_START_ROW   = 11;
const ENEMY_START_COL   = 11;

const AUTOPLAY_DELAY_MS = 500;

const DIRECTIONS = [ [-1, 0], [1, 0], [0, -1], [0, 1] ];

// =============================================================================
// --- State ---
// =============================================================================

// A frame looks like:
// { playerPos, enemyPos, map, turn, playerPath, enemyPath }
// where playerPos/enemyPos are { row, col } and paths are arrays of { row, col }

const state = {
    frames:            [],   // Array of frame objects (full game history)
    currentFrameIndex: 0,    // Which frame the user is currently viewing
    autoPlayInterval:  null, // setInterval handle, or null if stopped
    gameOver:          false,
};

// =============================================================================
// --- Utility Functions ---
// =============================================================================

function posKey(row, col) {
    return `${row},${col}`;
}

function inBounds(row, col) {
    return row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE;
}

function isWalkable(map, row, col) {
    if (!inBounds(row, col)) return false;
    return map[row][col] !== CELL_WALL;
}

function manhattanDistance(rowA, colA, rowB, colB) {
    return Math.abs(rowA - rowB) + Math.abs(colA - colB);
}

function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}
