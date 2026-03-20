// =============================================================================
// --- Maze Generation (Recursive Backtracking) ---
// =============================================================================

// Cells live at odd (row, col) positions in the 15x15 grid.
// The algorithm starts at (1,1), jumps 2 steps at a time, and carves
// the wall between the current cell and the newly visited cell.
// This guarantees every odd-coordinate cell is reachable from (1,1).

function generateMaze() {
    const map = Array.from({ length: GRID_SIZE }, () =>
        Array(GRID_SIZE).fill(CELL_WALL)
    );

    carveMaze(map, PLAYER_START_ROW, PLAYER_START_COL);

    // Place the exit after carving so it doesn't get overwritten
    map[EXIT_ROW][EXIT_COL] = CELL_EXIT;

    return map;
}

function carveMaze(map, row, col) {
    map[row][col] = CELL_FLOOR;

    const shuffledDirs = shuffle(DIRECTIONS);

    for (const [dr, dc] of shuffledDirs) {
        const nextRow = row + dr * 2;
        const nextCol = col + dc * 2;

        if (!inBounds(nextRow, nextCol)) continue;
        if (map[nextRow][nextCol] !== CELL_WALL) continue;

        // Carve the wall cell between current and next
        map[row + dr][col + dc] = CELL_FLOOR;

        carveMaze(map, nextRow, nextCol);
    }
}

// Returns a random passage cell (odd row + col) outside the first quadrant
// (top-left), so the enemy never starts near the player.
function randomEnemyStart() {
    const oddCount = Math.floor(GRID_SIZE / 2); // odd indices per axis
    const half     = GRID_SIZE / 2;
    let row, col;
    do {
        row = Math.floor(Math.random() * oddCount) * 2 + 1;
        col = Math.floor(Math.random() * oddCount) * 2 + 1;
    } while (row < half && col < half);
    return { row, col };
}

// Find the nearest floor cell to a target position using BFS.
// Used to place the enemy on a valid cell even if the center is a wall.
function findNearestFloor(map, targetRow, targetCol) {
    if (map[targetRow][targetCol] === CELL_FLOOR) {
        return { row: targetRow, col: targetCol };
    }

    const queue   = [{ row: targetRow, col: targetCol }];
    const visited = new Set([posKey(targetRow, targetCol)]);

    while (queue.length > 0) {
        const { row, col } = queue.shift();

        for (const [dr, dc] of DIRECTIONS) {
            const newRow = row + dr;
            const newCol = col + dc;
            const key    = posKey(newRow, newCol);

            if (!inBounds(newRow, newCol)) continue;
            if (visited.has(key)) continue;

            visited.add(key);

            if (map[newRow][newCol] === CELL_FLOOR) {
                return { row: newRow, col: newCol };
            }

            queue.push({ row: newRow, col: newCol });
        }
    }

    return { row: PLAYER_START_ROW, col: PLAYER_START_COL }; // fallback
}
