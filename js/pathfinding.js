// =============================================================================
// --- Pathfinding: Shared Utilities ---
// =============================================================================

function reconstructPath(cameFrom, endRow, endCol) {
    const path = [];
    let currentKey = posKey(endRow, endCol);

    while (currentKey !== undefined) {
        const [row, col] = currentKey.split(',').map(Number);
        path.unshift({ row, col });
        currentKey = cameFrom.get(currentKey);
    }

    return path;
}

// =============================================================================
// --- Pathfinding: A* (Player finds shortest path to exit) ---
// =============================================================================

// Returns { path, explored } where explored is a Map<posKey, fScore>
// for every node that was fully processed. Lower f = closer to optimal.
function aStarPath(map, startRow, startCol, goalRow, goalCol) {
    const startKey = posKey(startRow, startCol);
    const goalKey  = posKey(goalRow, goalCol);

    const openList = [{ row: startRow, col: startCol }];
    const inOpen   = new Set([startKey]);
    const cameFrom = new Map();
    const gScore   = new Map([[startKey, 0]]);
    const fScore   = new Map([[startKey, manhattanDistance(startRow, startCol, goalRow, goalCol)]]);
    const explored = new Map(); // key → f score at time of processing

    while (openList.length > 0) {
        openList.sort((a, b) =>
            (fScore.get(posKey(a.row, a.col)) ?? Infinity) -
            (fScore.get(posKey(b.row, b.col)) ?? Infinity)
        );

        const current    = openList.shift();
        const currentKey = posKey(current.row, current.col);
        inOpen.delete(currentKey);
        explored.set(currentKey, fScore.get(currentKey) ?? 0);

        if (currentKey === goalKey) {
            return { path: reconstructPath(cameFrom, goalRow, goalCol), explored };
        }

        for (const [dr, dc] of DIRECTIONS) {
            const neighborRow = current.row + dr;
            const neighborCol = current.col + dc;

            if (!isWalkable(map, neighborRow, neighborCol)) continue;

            const neighborKey = posKey(neighborRow, neighborCol);
            const tentativeG  = (gScore.get(currentKey) ?? Infinity) + 1;
            const existingG   = gScore.get(neighborKey) ?? Infinity;

            if (tentativeG >= existingG) continue;

            cameFrom.set(neighborKey, currentKey);
            gScore.set(neighborKey, tentativeG);
            fScore.set(neighborKey, tentativeG + manhattanDistance(neighborRow, neighborCol, goalRow, goalCol));

            if (!inOpen.has(neighborKey)) {
                openList.push({ row: neighborRow, col: neighborCol });
                inOpen.add(neighborKey);
            }
        }
    }

    return { path: null, explored };
}

// =============================================================================
// --- Pathfinding: BFS (Enemy finds shortest path to player) ---
// =============================================================================

// Returns { path, explored } where explored is a Map<posKey, level>
// for every visited node. Level = BFS distance from the start position.
function bfsPath(map, startRow, startCol, goalRow, goalCol) {
    const startKey = posKey(startRow, startCol);
    const goalKey  = posKey(goalRow, goalCol);

    const queue    = [{ row: startRow, col: startCol, level: 0 }];
    const visited  = new Set([startKey]);
    const cameFrom = new Map();
    const explored = new Map([[startKey, 0]]); // key → BFS level

    while (queue.length > 0) {
        const { row, col, level } = queue.shift();
        const currentKey = posKey(row, col);

        if (currentKey === goalKey) {
            return { path: reconstructPath(cameFrom, goalRow, goalCol), explored };
        }

        for (const [dr, dc] of DIRECTIONS) {
            const neighborRow = row + dr;
            const neighborCol = col + dc;
            const neighborKey = posKey(neighborRow, neighborCol);

            if (!isWalkable(map, neighborRow, neighborCol)) continue;
            if (visited.has(neighborKey)) continue;

            visited.add(neighborKey);
            cameFrom.set(neighborKey, currentKey);
            explored.set(neighborKey, level + 1);
            queue.push({ row: neighborRow, col: neighborCol, level: level + 1 });
        }
    }

    return { path: null, explored };
}
