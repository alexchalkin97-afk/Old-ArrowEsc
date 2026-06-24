import { generateLevel } from './src/utils/levelGenerator';

console.log("Running check on predefined and dynamically generated campaign levels (1 to 200)...");
for (let id = 1; id <= 200; id++) {
  try {
    const t0 = Date.now();
    const level = generateLevel(id);
    const duration = Date.now() - t0;
    if (duration > 100) {
      console.log(`Level ${id} generated with ${level.arrows.length} arrows and ${level.obstacles.length} obstacles in ${duration}ms`);
    }
  } catch (err: any) {
    console.error(`❌ CRITICAL: Generation failed for level ${id}!`, err);
    process.exit(1);
  }
}
console.log("✅ All levels 1 to 200 generated successfully without any exceptions or hangs!");
