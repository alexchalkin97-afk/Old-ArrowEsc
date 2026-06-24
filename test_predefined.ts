import { PREDEFINED_LEVELS } from './src/data/predefinedLevels';
PREDEFINED_LEVELS.forEach((lvl) => {
  console.log(`Predefined Level ${lvl.id}: ${lvl.gridWidth}x${lvl.gridHeight}, Arrows count: ${lvl.arrows.length}`);
  lvl.arrows.forEach((arr) => {
    console.log(`  Arrow ${arr.id}: dir=${arr.direction}, type=${arr.type}, pts=${JSON.stringify(arr.points)}`);
  });
});
