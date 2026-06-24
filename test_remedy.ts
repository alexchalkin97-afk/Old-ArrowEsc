import { generateLevel } from './src/utils/levelGenerator';
import { checkLevelSolvability, findArrowBlocker } from './src/utils/collision';
import { Arrow, Vector2D } from './src/types';

// Let's implement the solver resolution helper
function guaranteeSolvability(arrows: Arrow[], obstacles: Vector2D[]): Arrow[] {
  let remaining = [...arrows];
  
  while (remaining.length > 0) {
    if (checkLevelSolvability(remaining, obstacles)) {
      return remaining;
    }
    
    // Get the deadlocked ones
    const tempRemaining = [...remaining];
    let removedAny = true;
    while (removedAny && tempRemaining.length > 0) {
      removedAny = false;
      for (let i = 0; i < tempRemaining.length; i++) {
        const arrow = tempRemaining[i];
        const blocker = findArrowBlocker(arrow.id, arrow.direction, tempRemaining, obstacles);
        if (!blocker) {
          tempRemaining.splice(i, 1);
          removedAny = true;
          break;
        }
      }
    }
    
    if (tempRemaining.length === 0) {
      break;
    }
    
    // Remove the first deadlocked arrow to break the cycle!
    const arrowToRemove = tempRemaining[0];
    console.log(`  > Cycle detected. Removing deadlocked arrow containing loop: ${arrowToRemove.id}`);
    remaining = remaining.filter(a => a.id !== arrowToRemove.id);
  }
  
  return remaining;
}

const level = generateLevel(10);
console.log(`Initial Level 10 arrows count: ${level.arrows.length}`);
console.log(`Is initial Level 10 solvable? ${checkLevelSolvability(level.arrows, level.obstacles)}`);

console.log("\nRunning Cycle Resolution...");
const resolvedArrows = guaranteeSolvability(level.arrows, level.obstacles);

console.log(`\nResolved level arrows count: ${resolvedArrows.length}`);
console.log(`Is resolved level solvable? ${checkLevelSolvability(resolvedArrows, level.obstacles)}`);
