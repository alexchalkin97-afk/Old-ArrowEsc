import { generateLevel } from './src/utils/levelGenerator';
import { checkLevelSolvability, findArrowBlocker, arrowToSegments } from './src/utils/collision';

const level = generateLevel(10);
console.log(`Level 10 generated: ${level.arrows.length} arrows, obstacles: ${level.obstacles.length}`);

for (const arrow of level.arrows) {
  const head = arrow.points[arrow.points.length - 1];
  const blocker = findArrowBlocker(arrow.id, arrow.direction, level.arrows, level.obstacles);
  console.log(`Arrow ${arrow.id}: dir=${arrow.direction}, head=(${head.x},${head.y}), points=${JSON.stringify(arrow.points)}`);
  if (blocker) {
    console.log(`  Blocked by: ${blocker.blockedByArrowId} at distance ${blocker.distance}`);
  } else {
    console.log(`  FREE TO ESCAPE!`);
  }
}

const solvable = checkLevelSolvability(level.arrows, level.obstacles);
console.log(`Is level 10 solvable? ${solvable}`);
