// =============================================================================
// --- Pathfinding: Shared Utilities ---
// =============================================================================

// Reconstructs a path from start to end using a cameFrom map.
// cameFrom maps a position key to its parent position key (both strings).
// The start node has no entry in cameFrom, which terminates the loop.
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

// Standard A* with Manhattan distance as the heuristic.
// Returns the full path as an array of { row, col } from start to goal,
// or null if no path exists.
function aStarPath(map, startRow, startCol, goalRow, goalCol) {
    const startKey = posKey(startRow, startCol);
    const goalKey  = posKey(goalRow, goalCol);

    const openList = [{ row: startRow, col: startCol }];
    const inOpen   = new Set([startKey]);
    const cameFrom = new Map();                                // key -> parent key
    const gScore   = new Map([[startKey, 0]]);
    const fScore   = new Map([[startKey, manhattanDistance(startRow, startCol, goalRow, goalCol)]]);

    while (openList.length > 0) {
        // Pick the node in openList with the lowest fScore
        openList.sort((a, b) =>
            (fScore.get(posKey(a.row, a.col)) ?? Infinity) -
            (fScore.get(posKey(b.row, b.col)) ?? Infinity)
        );

        const current    = openList.shift();
        const currentKey = posKey(current.row, current.col);
        inOpen.delete(currentKey);

        if (currentKey === goalKey) {
            return reconstructPath(cameFrom, goalRow, goalCol);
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

    return null; // No path found
}

// =============================================================================
// --- Pathfinding: BFS (Enemy finds shortest path to player) ---
// =============================================================================

// Standard BFS guarantees the shortest unweighted path.
// Returns the full path as an array of { row, col } from start to goal,
// or null if no path exists.
function bfsPath(map, startRow, startCol, goalRow, goalCol) {
    const startKey = posKey(startRow, startCol);
    const goalKey  = posKey(goalRow, goalCol);

    const queue    = [{ row: startRow, col: startCol }];
    const visited  = new Set([startKey]);
    const cameFrom = new Map();

    while (queue.length > 0) {
        const current    = queue.shift();
        const currentKey = posKey(current.row, current.col);

        if (currentKey === goalKey) {
            return reconstructPath(cameFrom, goalRow, goalCol);
        }

        for (const [dr, dc] of DIRECTIONS) {
            const neighborRow = current.row + dr;
            const neighborCol = current.col + dc;
            const neighborKey = posKey(neighborRow, neighborCol);

            if (!isWalkable(map, neighborRow, neighborCol)) continue;
            if (visited.has(neighborKey)) continue;

            visited.add(neighborKey);
            cameFrom.set(neighborKey, currentKey);
            queue.push({ row: neighborRow, col: neighborCol });
        }
    }

    return null; // No path found
}
