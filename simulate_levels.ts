import { generateLevel } from './src/utils/levelGenerator';
import { checkLevelSolvability, findArrowBlocker } from './src/utils/collision';

console.log("Starting simulation of 10,000 generated levels (ID 10 to 10,009)...");

let solvableCount = 0;
let unsolvableCount = 0;
let totalMutualBlocks2 = 0; // Cycle of size 2 (A blocks B, B blocks A)
let totalCycleLargerCount = 0; // Cycle of size > 2
let deadlocksWithObstacle = 0; // Deadlocked because of a static obstacle

const startId = 10;
const endId = 1009;

for (let id = startId; id <= endId; id++) {
  const level = generateLevel(id);
  const isSolvable = checkLevelSolvability(level.arrows, level.obstacles);

  if (isSolvable) {
    solvableCount++;
  } else {
    unsolvableCount++;

    // Let's analyze the deadlock. Get remaining arrows that cannot escape.
    const remaining = [...level.arrows];
    let removedAny = true;
    while (removedAny && remaining.length > 0) {
      removedAny = false;
      for (let i = 0; i < remaining.length; i++) {
        const arrow = remaining[i];
        const blocker = findArrowBlocker(arrow.id, arrow.direction, remaining, level.obstacles);
        if (!blocker) {
          remaining.splice(i, 1);
          removedAny = true;
          break;
        }
      }
    }

    // Among the remaining deadlocked arrows, let's trace blockers
    const blockerMap = new Map<string, string>(); // arrowId -> blockerArrowId (or 'static_obstacle' / 'none')
    for (const arrow of remaining) {
      const blocker = findArrowBlocker(arrow.id, arrow.direction, remaining, level.obstacles);
      if (blocker) {
        blockerMap.set(arrow.id, blocker.blockedByArrowId);
      }
    }

    // Check if any arrow is blocked by a static obstacle
    let hasObstacleBlock = false;
    for (const [arrowId, blockerId] of blockerMap.entries()) {
      if (blockerId === 'static_obstacle') {
        hasObstacleBlock = true;
      }
    }
    if (hasObstacleBlock) {
      deadlocksWithObstacle++;
    }

    // Find cycles
    const visited = new Set<string>();
    const inDegrees = new Map<string, number>();
    for (const arrow of remaining) {
      inDegrees.set(arrow.id, 0);
    }
    
    // Check for direct mutual blocks (Cycles of size 2: A blocks B, B blocks A)
    const processedCycles = new Set<string>();
    for (const arrow of remaining) {
      const bId = blockerMap.get(arrow.id);
      if (bId && bId !== 'static_obstacle') {
        const bbId = blockerMap.get(bId);
        if (bbId === arrow.id) {
          // Found mutual block!
          const pairKey = [arrow.id, bId].sort().join('-');
          if (!processedCycles.has(pairKey)) {
            processedCycles.add(pairKey);
            totalMutualBlocks2++;
          }
        }
      }
    }

    // Trace any cycle larger than 2
    for (const startArrow of remaining) {
      if (visited.has(startArrow.id)) continue;
      
      const path: string[] = [];
      const pathSet = new Set<string>();
      let currId: string | undefined = startArrow.id;
      
      while (currId && currId !== 'static_obstacle' && !visited.has(currId)) {
        if (pathSet.has(currId)) {
          // Cycle found
          const cycleStartIdx = path.indexOf(currId);
          const cycleLength = path.length - cycleStartIdx;
          if (cycleLength > 2) {
            totalCycleLargerCount++;
          }
          break;
        }
        path.push(currId);
        pathSet.add(currId);
        currId = blockerMap.get(currId);
      }
      
      for (const id of path) {
        visited.add(id);
      }
    }
  }

  // Progress update every 2000 levels
  if ((id - startId + 1) % 2000 === 0) {
    console.log(`Processed ${id - startId + 1} / 10000 levels... Current Unsolvable: ${unsolvableCount}`);
  }
}

console.log("\n--- SIMULATION RESULTS ---");
console.log(`Total Levels Simulated: ${endId - startId + 1}`);
console.log(`Solvable Levels: ${solvableCount} (${((solvableCount / 10000) * 100).toFixed(2)}%)`);
console.log(`Unsolvable Levels: ${unsolvableCount} (${((unsolvableCount / 10000) * 100).toFixed(2)}%)`);
console.log(`Total Deadlocks: ${unsolvableCount}`);
console.log(`- Mutual Blocks (2-cycle deadlocks): ${totalMutualBlocks2}`);
console.log(`- Higher-order Cycles (>2-cycle deadlocks): ${totalCycleLargerCount}`);
console.log(`- Deadlocks caused/involving Static Obstacles: ${deadlocksWithObstacle}`);
console.log("--------------------------");
