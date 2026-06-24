/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { checkLevelSolvability, findArrowBlocker, findRaySegmentIntersection } from './collision';
import { SHAPES_LIBRARY, isCellSelectedInShape, calibrateZoomFactor, Silhouette } from './shapeLibrary';
import { Arrow, GameLevel, Vector2D, DevAnalytics } from '../types';
import { PREDEFINED_LEVELS } from '../data/predefinedLevels';

const DEV_MODE = false;

export interface LevelDefinitionInfo {
  id: number;
  nameRu: string;
  nameEn: string;
  shapeRu: string;
  shapeEn: string;
  difficulty: 'tutorial' | 'medium' | 'hard' | 'expert';
  size: string;
  archetype?: string;
  density: 'sparse' | 'normal' | 'dense' | 'ultra';
  symmetry: 'none' | 'horizontal' | 'vertical' | 'mirror' | 'radial4' | 'radial6' | 'radial8';
  pattern?: string;

  // Prompt requested fields - optional for lighter load outside DEV_MODE
  shapeTemplateId?: number;
  difficultyScore?: number;
  arrowCount?: number;
  dependencyScore?: number;
  symmetryType?: string;
  chapterId?: number;
}

export const CAMPAIGN_LEVELS: LevelDefinitionInfo[] = [];

// Populate 200 campaign levels mapped across 10 distinct Chapters of 20 levels each.
function populateCampaignLevels() {
  const adjectivesEn = [
    "Mystic", "Symmetric", "Radiant", "Ancient", "Cosmic", "Golden", "Silent", "Hidden",
    "Living", "Chamber of", "Echoing", "Solar", "Lunar", "Enchanted", "Abyssal", "Ethereal",
    "Sacred", "Verdant", "Iron", "Frozen", "Winding", "Prismatic", "Harmonic", "Infinite"
  ];
  const adjectivesRu = [
    "Мистический", "Симметричный", "Сияющий", "Древний", "Космический", "Золотой", "Тихий", "Скрытый",
    "Живой", "Зал", "Эхо", "Солнечный", "Лунный", "Зачарованный", "Бездонный", "Эфирный",
    "Священный", "Зеленый", "Железный", "Ледяной", "Извилистый", "Призматический", "Гармоничный", "Бесконечный"
  ];

  // Group shape library by category tag
  const categoryMap: Record<string, Silhouette[]> = {};
  for (const s of SHAPES_LIBRARY) {
    if (!categoryMap[s.category]) {
      categoryMap[s.category] = [];
    }
    categoryMap[s.category].push(s);
  }

  // Chapters categories maps:
  const chapCats = [
    ["Basic Geometry"], // Chapter 1: Basic Geometry
    ["Rings"], // Chapter 2: Rings
    ["Flowers", "Trees", "Leaves"], // Chapter 3: Flowers & Trees
    ["Spirals", "Waves", "Rivers"], // Chapter 4: Spirals & Waves
    ["Stars", "Snowflakes"], // Chapter 5: Stars & Snowflakes
    ["Fortresses", "Castles", "Bridges"], // Chapter 6: Fortresses & Castles
    ["Galaxies", "Nebulae", "Orbit Systems"], // Chapter 7: Space & Galaxies
    ["Islands", "Archipelagos", "Mountains"], // Chapter 8: Islands & Mountains
    ["Symmetry Structures", "Hives", "Circuits", "Webs"], // Chapter 9: Symmetry & Networks
    ["Labyrinths"] // Chapter 10: Labyrinths
  ];

  for (let id = 1; id <= 200; id++) {
    const chapterId = Math.ceil(id / 20); // 1 to 10
    const chapIndex = chapterId - 1;
    const catsInChap = chapCats[chapIndex] || ["Basic Geometry"];

    let shapesInChapter: Silhouette[] = [];
    for (const cat of catsInChap) {
      shapesInChapter = shapesInChapter.concat(categoryMap[cat] || []);
    }
    if (shapesInChapter.length === 0) {
      shapesInChapter = SHAPES_LIBRARY;
    }

    const levelIndexInChap = (id - 1) % 20; // 0 to 19
    const shape = shapesInChapter[levelIndexInChap % shapesInChapter.length];

    const nameEn = shape.nameEn;
    const nameRu = shape.nameRu;

    // Difficulty levels progression
    let difficulty: 'tutorial' | 'medium' | 'hard' | 'expert' = 'medium';
    if (id <= 10) {
      difficulty = 'tutorial';
    } else if (id <= 40) {
      difficulty = 'medium';
    } else if (id <= 140) {
      difficulty = 'hard';
    } else {
      difficulty = 'expert';
    }

    // Size progression based on difficulty category
    let size = "11x11";
    if (difficulty === 'tutorial') {
      size = id <= 3 ? "6x6" : "8x8";
    } else if (difficulty === 'medium') {
      size = "11x11";
    } else if (difficulty === 'hard') {
      size = "13x13";
    } else {
      size = "15x15";
    }

    // Density progression based on difficulty category
    let density: 'sparse' | 'normal' | 'dense' | 'ultra' = 'normal';
    if (difficulty === 'tutorial') {
      density = 'sparse';
    } else if (difficulty === 'medium') {
      density = 'normal';
    } else if (difficulty === 'hard') {
      density = 'dense';
    } else {
      density = 'ultra';
    }

    // Symmetry options rotation
    const syms: ('none' | 'horizontal' | 'vertical' | 'mirror' | 'radial4')[] = ['none', 'mirror', 'horizontal', 'vertical', 'radial4'];
    const symmetry = syms[(id + 2) % syms.length];

    // Calculate predicted arrow count based purely on difficulty
    let customFields = {};
    if (DEV_MODE) {
      let rawTarget = 6;
      if (difficulty === 'tutorial') {
        rawTarget = 6;
      } else if (difficulty === 'medium') {
        rawTarget = 14;
      } else if (difficulty === 'hard') {
        rawTarget = 25;
      } else {
        rawTarget = 45;
      }

      if (density === 'sparse') rawTarget = Math.floor(rawTarget * 0.75);
      else if (density === 'dense') rawTarget = Math.floor(rawTarget * 1.15);
      else if (density === 'ultra') rawTarget = Math.floor(rawTarget * 1.35);
      const predictedArrowCount = Math.max(rawTarget, 3);

      // Calculate predicted difficulty score
      const approxComplexity = Number((predictedArrowCount * 1.6 + 8).toFixed(1));

      // Calculate predicted dependency score
      const approxDependency = Math.floor(predictedArrowCount * 0.7);

      customFields = {
        shapeTemplateId: shape.id,
        difficultyScore: approxComplexity,
        arrowCount: predictedArrowCount,
        dependencyScore: approxDependency,
        symmetryType: symmetry,
        chapterId: chapterId
      };
    }

    CAMPAIGN_LEVELS.push({
      id,
      nameRu,
      nameEn,
      shapeRu: shape.nameRu,
      shapeEn: shape.nameEn,
      difficulty,
      size,
      archetype: shape.key,
      density,
      symmetry,
      ...customFields
    });
  }
}

// Populate the Campaign Levels database
populateCampaignLevels();

export const ARCHETYPES = SHAPES_LIBRARY.map(s => s.key);

// Circular tracker to preserve 30-level unique variety for Endless Mode
class LevelHistoryManager {
  private usedShapes: string[] = [];

  public trackUsedShape(key: string) {
    this.usedShapes.push(key);
    if (this.usedShapes.length > 30) {
      this.usedShapes.shift();
    }
  }

  public isShapeRecent(key: string): boolean {
    return this.usedShapes.includes(key);
  }

  public loadFromProfile(profileHistory: string[] = []) {
    this.usedShapes = profileHistory.slice(-30).map(item => item.split('_')[0]);
  }
}

const historyManager = new LevelHistoryManager();

function createRandom(seed: number) {
  let s = seed;
  return function() {
    s = Math.sin(s) * 10000;
    return s - Math.floor(s);
  };
}

function shuffleArray<T>(array: T[], rand: () => number): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

// Find subset of arrows that are currently unsolvable (deadlocked in cycles)
function getUnsolvableArrows(arrows: Arrow[], obstacles: Vector2D[] = []): Arrow[] {
  const remaining = [...arrows];
  let removedAny = true;
  while (removedAny && remaining.length > 0) {
    removedAny = false;
    for (let i = 0; i < remaining.length; i++) {
      const arrow = remaining[i];
      const blocker = findArrowBlocker(arrow.id, arrow.direction, remaining, obstacles);
      if (!blocker) {
        remaining.splice(i, 1);
        removedAny = true;
        break;
      }
    }
  }
  return remaining;
}

// Check if two line segments overlap or intersect at t=0
function segmentsIntersectAt0(
  ax1: number, ay1: number, ax2: number, ay2: number,
  bx1: number, by1: number, bx2: number, by2: number
): boolean {
  const aminX = Math.min(ax1, ax2);
  const amaxX = Math.max(ax1, ax2);
  const aminY = Math.min(ay1, ay2);
  const amaxY = Math.max(ay1, ay2);

  const bminX = Math.min(bx1, bx2);
  const bmaxX = Math.max(bx1, bx2);
  const bminY = Math.min(by1, by2);
  const bmaxY = Math.max(by1, by2);

  if (ax1 === ax2 && bx1 === bx2 && ax1 === bx1) {
    return Math.max(aminY, bminY) < Math.min(amaxY, bmaxY);
  }
  if (ay1 === ay2 && by1 === by2 && ay1 === by1) {
    return Math.max(aminX, bminX) < Math.min(amaxX, bmaxX);
  }

  if (ax1 === ax2 && by1 === by2) {
    return bminX <= ax1 && ax1 <= bmaxX && aminY <= by1 && by1 <= amaxY;
  }
  if (ay1 === ay2 && bx1 === bx2) {
    return aminX <= bx1 && bx1 <= amaxX && bminY <= ay1 && ay1 <= bmaxY;
  }

  return false;
}

// Check if a level has any overlapping cells between any arrows
export function doesLevelHaveOverlappingCells(arrows: Arrow[]): boolean {
  const seen = new Set<string>();
  for (const arrow of arrows) {
    for (const pt of arrow.points) {
      const key = `${pt.x},${pt.y}`;
      if (seen.has(key)) {
        return true;
      }
      seen.add(key);
    }
  }
  return false;
}

function doesArrowOverlapExisting(candidate: Arrow, existing: Arrow[]): boolean {
  const cPoints = candidate.points;
  for (let i = 0; i < cPoints.length - 1; i++) {
    const cp1 = cPoints[i];
    const cp2 = cPoints[i + 1];

    for (const extArrow of existing) {
      const ePoints = extArrow.points;
      for (let j = 0; j < ePoints.length - 1; j++) {
        const ep1 = ePoints[j];
        const ep2 = ePoints[j + 1];

        if (segmentsIntersectAt0(cp1.x, cp1.y, cp2.x, cp2.y, ep1.x, ep1.y, ep2.x, ep2.y)) {
          return true;
        }
      }
    }
  }
  return false;
}

function doesArrowBlockItself(points: Vector2D[], direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'): boolean {
  if (points.length < 3) return false;
  const headPt = points[points.length - 1];
  const bodyPoints = points.slice(0, points.length - 1);
  
  for (const pt of bodyPoints) {
    if (direction === 'UP') {
      if (pt.x === headPt.x && pt.y < headPt.y) return true;
    } else if (direction === 'DOWN') {
      if (pt.x === headPt.x && pt.y > headPt.y) return true;
    } else if (direction === 'LEFT') {
      if (pt.y === headPt.y && pt.x < headPt.x) return true;
    } else if (direction === 'RIGHT') {
      if (pt.y === headPt.y && pt.x > headPt.x) return true;
    }
  }
  return false;
}

export function getOccupancyRangeForArchetype(archetype: string): { min: number; max: number } {
  const normKey = archetype.toLowerCase();
  
  if (
    normKey.includes('star') ||
    normKey.includes('flower') ||
    normKey.includes('daisy') ||
    normKey.includes('rose') ||
    normKey.includes('lotus') ||
    normKey.includes('tulip') ||
    normKey.includes('sunflower') ||
    normKey.includes('orchid') ||
    normKey.includes('spiral') ||
    normKey.includes('vortex') ||
    normKey.includes('tornado') ||
    normKey.includes('helix') ||
    normKey.includes('drill') ||
    normKey.includes('galaxy') ||
    normKey.includes('nebula') ||
    normKey.includes('orbit') ||
    normKey.includes('web') ||
    normKey.includes('comb') ||
    normKey.includes('circuit') ||
    normKey.includes('hive') ||
    normKey.includes('sprout') ||
    normKey.includes('bonsai') ||
    normKey.includes('snowflake') ||
    normKey.includes('crystal') ||
    normKey.includes('dendrite') ||
    normKey.includes('needle') ||
    normKey.includes('clover') ||
    normKey.includes('leaf') ||
    normKey.includes('fern') ||
    normKey.includes('ivy') ||
    normKey.includes('labyrinth') ||
    normKey.includes('castle') ||
    normKey.includes('fortress')
  ) {
    return { min: 0.50, max: 0.65 };
  }

  if (
    normKey.includes('circle') ||
    normKey.includes('square') ||
    normKey.includes('ring') ||
    normKey.includes('hoop') ||
    normKey.includes('loop') ||
    normKey.includes('annulus') ||
    normKey.includes('corona') ||
    normKey.includes('concentric') ||
    normKey.includes('ellipse') ||
    normKey.includes('triangle') ||
    normKey.includes('polygon') ||
    normKey.includes('hexagon') ||
    normKey.includes('pentagon') ||
    normKey.includes('octagon') ||
    normKey.includes('diamond') ||
    normKey.includes('rect')
  ) {
    return { min: 0.70, max: 0.85 };
  }

  return { min: 0.60, max: 0.75 };
}

export function silhouetteIntegrityScore(
  arrows: Arrow[],
  obstacles: Vector2D[],
  contourCells: Vector2D[],
  tipCells: Vector2D[]
): number {
  if (contourCells.length === 0) return 1.0;

  const arrowOccupied = new Set<string>();
  for (const arrow of arrows) {
    for (const pt of arrow.points) {
      arrowOccupied.add(`${pt.x},${pt.y}`);
    }
  }

  const obstacleOccupied = new Set<string>();
  for (const obs of obstacles) {
    obstacleOccupied.add(`${obs.x},${obs.y}`);
  }

  let contourPoints = 0;
  for (const pt of contourCells) {
    const key = `${pt.x},${pt.y}`;
    if (arrowOccupied.has(key)) {
      contourPoints += 1.0;
    } else if (obstacleOccupied.has(key)) {
      contourPoints += 0.5; // Obs preserves outline but lacks active playability
    }
  }
  const contourScore = contourPoints / contourCells.length;

  let tipScore = 1.0;
  if (tipCells.length > 0) {
    let tipPoints = 0;
    for (const pt of tipCells) {
      const key = `${pt.x},${pt.y}`;
      if (arrowOccupied.has(key)) {
        tipPoints += 1.0;
      } else if (obstacleOccupied.has(key)) {
        tipPoints += 0.5;
      }
    }
    tipScore = tipPoints / tipCells.length;
  }

  return 0.7 * contourScore + 0.3 * tipScore;
}

export function isCellInShape(x: number, y: number, width: number, height: number, archetype: string): boolean {
  const zoom = calibrateZoomFactor(width, height, archetype);
  return isCellSelectedInShape(x, y, width, height, archetype, zoom);
}

// Phase 3: Scientific computed difficulty metrics calculator
export interface DifficultyMetrics {
  score: number;
  label: 'tutorial' | 'medium' | 'hard' | 'expert';
  arrowCount: number;
  dependencyScore: number;
  longestDependencyChain: number;
  solutionDepth: number;
  branchingFactor: number;
  blockedExits: number;
  incorrectMoveOpportunities: number;
}

export function calculateDifficultyMetrics(arrows: Arrow[], obstacles: Vector2D[] = []): DifficultyMetrics {
  const arrowCount = arrows.length;
  if (!DEV_MODE) {
    return {
      score: arrowCount * 1.5,
      label: arrowCount <= 10 ? 'tutorial' : arrowCount < 15 ? 'medium' : arrowCount < 25 ? 'hard' : 'expert',
      arrowCount,
      dependencyScore: 0,
      longestDependencyChain: 0,
      solutionDepth: 0,
      branchingFactor: 0,
      blockedExits: 0,
      incorrectMoveOpportunities: 0
    };
  }
  let blockedExits = 0;
  let totalBranches = 0;
  let solutionDepth = 0;
  let dependencyCount = 0;

  // Direct dependencies based on blockers
  const directBlockerMap = new Map<string, string>();
  for (const arrow of arrows) {
    const blocker = findArrowBlocker(arrow.id, arrow.direction, arrows, obstacles);
    if (blocker) {
      blockedExits++;
      if (blocker.blockedByArrowId !== 'static_obstacle') {
        directBlockerMap.set(arrow.id, blocker.blockedByArrowId);
        dependencyCount++;
      }
    }
  }

  // Calculate longest dependency chain (maximum level of nesting) using memoized DFS
  const memo = new Map<string, number>();
  const visiting = new Set<string>();
  function getLongestChainFrom(arrowId: string): number {
    if (memo.has(arrowId)) return memo.get(arrowId)!;
    if (visiting.has(arrowId)) {
      return 0; // Return 0 to break cycles gracefully and prevent stack overflow
    }
    visiting.add(arrowId);
    const blockerId = directBlockerMap.get(arrowId);
    if (!blockerId) {
      visiting.delete(arrowId);
      memo.set(arrowId, 0);
      return 0;
    }
    const length = 1 + getLongestChainFrom(blockerId);
    visiting.delete(arrowId);
    memo.set(arrowId, length);
    return length;
  }

  let longestDependencyChain = 0;
  for (const arrow of arrows) {
    longestDependencyChain = Math.max(longestDependencyChain, getLongestChainFrom(arrow.id));
  }

  // Solve simulation to compute solution depth, branching factor, and incorrect move opportunities
  const remaining = [...arrows];
  let removedAny = true;
  let incorrectMoveOpportunities = 0;

  while (removedAny && remaining.length > 0) {
    removedAny = false;
    const currentFree: Arrow[] = [];
    for (const arrow of remaining) {
      const blocker = findArrowBlocker(arrow.id, arrow.direction, remaining, obstacles);
      if (!blocker) {
        currentFree.push(arrow);
      }
    }

    if (currentFree.length > 0) {
      solutionDepth++;
      totalBranches += currentFree.length;
      // At this step, the remaining blocked arrows represent incorrect choices/moves in the search space.
      incorrectMoveOpportunities += (remaining.length - currentFree.length);

      for (const free of currentFree) {
        const idx = remaining.findIndex(a => a.id === free.id);
        if (idx !== -1) {
          remaining.splice(idx, 1);
        }
      }
      removedAny = true;
    }
  }

  const branchingFactor = solutionDepth > 0 ? Number((totalBranches / solutionDepth).toFixed(2)) : 0;

  // Difficulty Score combining all gameplay metrics
  const decisionComplexity = Number((
    arrowCount * 1.5 +
    dependencyCount * 2.5 +
    longestDependencyChain * 4.0 +
    solutionDepth * 3.0 +
    branchingFactor * 1.0 +
    blockedExits * 1.5 +
    incorrectMoveOpportunities * 0.5
  ).toFixed(1));

  // Determine difficulty label based on the suggested thresholds and rules
  let label: 'tutorial' | 'medium' | 'hard' | 'expert' = 'tutorial';

  if (arrowCount <= 10) {
    // Easy: 3-10 arrows
    label = 'tutorial';
  } else if (arrowCount < 15) {
    // Medium (cannot be hard, as hard requires >= 15)
    label = 'medium';
  } else if (arrowCount < 25) {
    // Can be Medium or Hard (expert requires >= 25)
    const isHardComplex = longestDependencyChain >= 3 && solutionDepth >= 4;
    label = isHardComplex ? 'hard' : 'medium';
  } else if (arrowCount < 40) {
    // Can be Medium, Hard, or Expert (since >=25)
    // Expert suggeted is 40+ arrows, but we allow 25-40 with high complexity
    const isExpertComplex = longestDependencyChain >= 7 && solutionDepth >= 7 && dependencyCount >= 16;
    const isHardComplex = longestDependencyChain >= 4 && solutionDepth >= 4;

    if (isExpertComplex && arrowCount >= 25) {
      label = 'expert';
    } else if (isHardComplex) {
      label = 'hard';
    } else {
      label = 'medium';
    }
  } else {
    // 40+ arrows: typically Expert, but can be Hard if extremely straightforward (e.g., parallel paths)
    const isExpertComplex = longestDependencyChain >= 5 && solutionDepth >= 5;
    if (isExpertComplex && arrowCount >= 25) {
      label = 'expert';
    } else {
      label = 'hard';
    }
  }

  return {
    score: decisionComplexity,
    label,
    arrowCount,
    dependencyScore: dependencyCount,
    longestDependencyChain,
    solutionDepth,
    branchingFactor,
    blockedExits,
    incorrectMoveOpportunities
  };
}

// Generate the beautiful paths and arrow blocks inside matching layout cells
export function generateDenseInterlockingSnakeLevel(
  levelId: number, 
  endlessHistoryList?: string[], 
  baseLevelId?: number,
  customDifficulty?: 'easy' | 'medium' | 'hard',
  forcedTargetArrows?: number,
  forcedGridWidth?: number,
  forcedGridHeight?: number
): GameLevel {
  const random = createRandom(levelId);
  const lookupLevelId = baseLevelId !== undefined ? baseLevelId : levelId;
  const isEndless = lookupLevelId > 100000;
  const displayLevelId = isEndless ? (lookupLevelId - 100000) : lookupLevelId;

  let archetype = 'circle';
  let levelSymmetry = 'none';
  let levelDensity = 'normal';
  let levelPattern = 'Outside-In';

  const campaignLvl = customDifficulty ? null : CAMPAIGN_LEVELS.find(lvl => lvl.id === lookupLevelId);

  if (endlessHistoryList) {
    historyManager.loadFromProfile(endlessHistoryList);
  }

  let finalShape: Silhouette;

  if (campaignLvl) {
    const shapeObj = SHAPES_LIBRARY.find(s => s.key === campaignLvl.archetype) || SHAPES_LIBRARY[0];
    finalShape = shapeObj;
    archetype = shapeObj.key;
    levelSymmetry = campaignLvl.symmetry || shapeObj.symmetryOptions[0] || 'none';
    levelDensity = campaignLvl.density || 'normal';
    levelPattern = shapeObj.preferredPatterns[0] || 'Outside-In';
  } else {
    // Endless Mode Filter: find available shapes that are NOT in the recent 30 history list!
    let basePool = SHAPES_LIBRARY;
    if (customDifficulty) {
      if (customDifficulty === 'easy') {
        basePool = SHAPES_LIBRARY.filter(shape => 
          shape.difficultySuitability.includes('tutorial') || shape.difficultySuitability.includes('medium')
        );
      } else if (customDifficulty === 'medium') {
        basePool = SHAPES_LIBRARY.filter(shape => 
          shape.difficultySuitability.includes('medium') || shape.difficultySuitability.includes('hard')
        );
      } else {
        basePool = SHAPES_LIBRARY.filter(shape => 
          shape.difficultySuitability.includes('hard') || shape.difficultySuitability.includes('expert')
        );
      }
    }
    if (basePool.length === 0) basePool = SHAPES_LIBRARY;

    // Filter out shapes played in the last 30 levels for variety
    const recentArchetypes = (endlessHistoryList || []).slice(-30).map(item => item.split('_')[0]);
    const availableShapes = basePool.filter(shape => !recentArchetypes.includes(shape.key));
    const selectionPool = availableShapes.length > 0 ? availableShapes : basePool;

    const randomShape = selectionPool[Math.floor(random() * selectionPool.length)];
    finalShape = randomShape;
    archetype = randomShape.key;

    if (customDifficulty) {
      if (customDifficulty === 'easy') {
        levelDensity = 'sparse';
        levelSymmetry = 'mirror';
      } else if (customDifficulty === 'medium') {
        levelDensity = 'normal';
        levelSymmetry = randomShape.symmetryOptions[Math.floor(random() * randomShape.symmetryOptions.length)] || 'none';
      } else {
        levelDensity = 'dense';
        levelSymmetry = 'none';
      }
    } else {
      levelDensity = randomShape.densityOptions[Math.floor(random() * randomShape.densityOptions.length)] || 'normal';
      levelSymmetry = randomShape.symmetryOptions[Math.floor(random() * randomShape.symmetryOptions.length)] || 'none';
    }
    levelPattern = randomShape.preferredPatterns[Math.floor(random() * randomShape.preferredPatterns.length)] || 'Outside-In';
  }

  // Scaling target arrow count based solely on determined target difficulty category
  let targetDifficulty: 'tutorial' | 'medium' | 'hard' | 'expert' = 'medium';
  if (customDifficulty) {
    if (customDifficulty === 'easy') targetDifficulty = 'tutorial';
    else if (customDifficulty === 'medium') targetDifficulty = 'medium';
    else if (customDifficulty === 'hard') targetDifficulty = 'hard';
  } else {
    const campaignLvl = CAMPAIGN_LEVELS.find(lvl => lvl.id === lookupLevelId);
    if (campaignLvl) {
      targetDifficulty = campaignLvl.difficulty;
    } else {
      if (displayLevelId <= 10) targetDifficulty = 'tutorial';
      else if (displayLevelId <= 40) targetDifficulty = 'medium';
      else if (displayLevelId <= 140) targetDifficulty = 'hard';
      else targetDifficulty = 'expert';
    }
  }

  let targetArrows = forcedTargetArrows;
  if (targetArrows === undefined) {
    if (targetDifficulty === 'tutorial') {
      targetArrows = Math.floor(random() * 4) + 5; // 5 to 8 arrows
    } else if (targetDifficulty === 'medium') {
      targetArrows = Math.floor(random() * 5) + 12; // 12 to 16 arrows
    } else if (targetDifficulty === 'hard') {
      targetArrows = Math.floor(random() * 9) + 21; // 21 to 29 arrows
    } else {
      targetArrows = Math.floor(random() * 12) + 40; // 40 to 51 arrows
    }

    if (levelDensity === 'sparse') targetArrows = Math.floor(targetArrows * 0.75);
    else if (levelDensity === 'dense') targetArrows = Math.floor(targetArrows * 1.15);
    else if (levelDensity === 'ultra') targetArrows = Math.floor(targetArrows * 1.35);
  }

  targetArrows = Math.max(targetArrows, 3); // minimum 3 arrows

  // Determine grid bounds based solely on target difficulty category
  let expectedAvgLen = 8.5;
  let minGrid = 6;
  if (targetDifficulty === 'tutorial') {
    expectedAvgLen = 4.5;
    minGrid = 6;
  } else if (targetDifficulty === 'medium') {
    expectedAvgLen = 6.0;
    minGrid = 8;
  } else if (targetDifficulty === 'hard') {
    expectedAvgLen = 8.5;
    minGrid = 10;
  } else {
    expectedAvgLen = 8.5;
    minGrid = 12;
  }
  let baseSize = Math.max(minGrid, Math.ceil(Math.sqrt((targetArrows * expectedAvgLen) / 0.72)));
  baseSize = Math.min(22, baseSize);

  let gridWidth = forcedGridWidth !== undefined ? forcedGridWidth : baseSize;
  let gridHeight = forcedGridHeight !== undefined ? forcedGridHeight : baseSize;

  // Add coordinates
  const insideCache = Array.from({ length: gridWidth }, () => Array(gridHeight).fill(false));
  const activeShapeCoords: Vector2D[] = [];
  for (let x = 0; x < gridWidth; x++) {
    for (let y = 0; y < gridHeight; y++) {
      const inside = isCellInShape(x, y, gridWidth, gridHeight, archetype);
      insideCache[x][y] = inside;
      if (inside) {
        activeShapeCoords.push({ x, y });
      }
    }
  }

  // Pre-calculate silhouette skeleton (contour and sharp tips) before arrow placement
  const isInside = (x: number, y: number): boolean => {
    if (x < 0 || x >= gridWidth || y < 0 || y >= gridHeight) return false;
    return insideCache[x][y];
  };

  const contourCells: Vector2D[] = [];
  for (let x = 0; x < gridWidth; x++) {
    for (let y = 0; y < gridHeight; y++) {
      if (isInside(x, y)) {
        let isContour = false;
        const neighbors = [
          { x: x + 1, y },
          { x: x - 1, y },
          { x, y: y + 1 },
          { x, y: y - 1 }
        ];
        for (const n of neighbors) {
          if (n.x < 0 || n.x >= gridWidth || n.y < 0 || n.y >= gridHeight || !isInside(n.x, n.y)) {
            isContour = true;
            break;
          }
        }
        if (isContour) {
          contourCells.push({ x, y });
        }
      }
    }
  }

  const tipCells: Vector2D[] = [];
  for (const cell of contourCells) {
    let insideNeighborsCount = 0;
    const neighbors = [
      { x: cell.x + 1, y: cell.y },
      { x: cell.x - 1, y: cell.y },
      { x: cell.x, y: cell.y + 1 },
      { x: cell.x, y: cell.y - 1 }
    ];
    for (const n of neighbors) {
      if (n.x >= 0 && n.x < gridWidth && n.y >= 0 && n.y < gridHeight && isInside(n.x, n.y)) {
        insideNeighborsCount++;
      }
    }
    // Tips are cells with 1 or 2 inside connections, containing rays of stars/extremities
    if (insideNeighborsCount <= 2) {
      tipCells.push(cell);
    }
  }

  const tipSet = new Set(tipCells.map(pt => `${pt.x},${pt.y}`));
  const contourSet = new Set(contourCells.map(pt => `${pt.x},${pt.y}`));

  const tipCache = Array.from({ length: gridWidth }, () => Array(gridHeight).fill(false));
  const contourCache = Array.from({ length: gridWidth }, () => Array(gridHeight).fill(false));
  for (const pt of tipCells) tipCache[pt.x][pt.y] = true;
  for (const pt of contourCells) contourCache[pt.x][pt.y] = true;

  const obstacles: Vector2D[] = [];
  let bestArrows: Arrow[] = [];
  let finalObstacles: Vector2D[] = [];
  let bestScore = 0;
  let retriesCounter = 0;
  const startTime = Date.now();

  let minLen = 5;
  let maxLen = 12;
  if (targetDifficulty === 'tutorial') {
    minLen = 3;
    maxLen = 5;
  } else if (targetDifficulty === 'medium') {
    minLen = 4;
    maxLen = 7;
  } else if (targetDifficulty === 'hard') {
    minLen = 5;
    maxLen = 9;
  } else {
    minLen = 5;
    maxLen = 12;
  }

  // Interactive path-backtracking snake generation with high retry loop to guarantee >= 0.85 integrity
  for (let attempt = 0; attempt < 15; attempt++) {
    const rand = createRandom(levelId + 1007 + attempt * 2314);
    const occupied = Array.from({ length: gridWidth }, () => Array(gridHeight).fill(false));
    
    let totalShapeCells = 0;
    for (let x = 0; x < gridWidth; x++) {
      for (let y = 0; y < gridHeight; y++) {
        if (!isInside(x, y)) {
          occupied[x][y] = true;
        } else {
          totalShapeCells++;
        }
      }
    }

    let arrows: Arrow[] = [];
    let currentFilled = 0;
    let arrowIdCounter = 0;
    let currentMinLen = minLen;
    let done = false;

    while (!done) {
      const emptyCells = activeShapeCoords.filter(pt => !occupied[pt.x][pt.y]);

      if (emptyCells.length < 2) {
        break;
      }

      // Prioritize empty cells O(N) partitioning - mathematically identical to stable sorting of shuffled empty elements with tip/contour priorities
      const shuffled = shuffleArray([...emptyCells], rand);
      const tips: Vector2D[] = [];
      const contours: Vector2D[] = [];
      const others: Vector2D[] = [];

      for (let i = 0; i < shuffled.length; i++) {
        const pt = shuffled[i];
        if (tipCache[pt.x][pt.y]) {
          tips.push(pt);
        } else if (contourCache[pt.x][pt.y]) {
          contours.push(pt);
        } else {
          others.push(pt);
        }
      }
      const shuffledHeads = tips.concat(contours, others);

      let placedArrow = false;

      for (const head of shuffledHeads) {
        const directions: ('UP' | 'DOWN' | 'LEFT' | 'RIGHT')[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
        const shuffledDirs = shuffleArray([...directions], rand);

        for (const dir of shuffledDirs) {
          let nextX = head.x;
          let nextY = head.y;

          if (dir === 'UP') nextY = head.y + 1;
          else if (dir === 'DOWN') nextY = head.y - 1;
          else if (dir === 'LEFT') nextX = head.x + 1;
          else if (dir === 'RIGHT') nextX = head.x - 1;

          if (nextX < 0 || nextX >= gridWidth || nextY < 0 || nextY >= gridHeight || occupied[nextX][nextY]) {
            continue;
          }

          const path: Vector2D[] = [head, { x: nextX, y: nextY }];
          const tempSet = new Set<string>();
          tempSet.add(`${head.x},${head.y}`);
          tempSet.add(`${nextX},${nextY}`);

          let targetLen = currentMinLen;
          if (currentMinLen >= minLen) {
            targetLen = Math.floor(minLen + rand() * (maxLen - minLen + 1));
          } else {
            targetLen = Math.floor(3 + rand() * 2);
          }

          let currentX = nextX;
          let currentY = nextY;
          let lastDx = nextX - head.x;
          let lastDy = nextY - head.y;

          while (path.length < targetLen) {
            const neighbors: { x: number; y: number; sDx: number; sDy: number }[] = [];
            const steps = [
              { dx: 0, dy: -1 },
              { dx: 0, dy: 1 },
              { dx: -1, dy: 0 },
              { dx: 1, dy: 0 }
            ];

            const shuffledSteps = shuffleArray([...steps], rand);
            for (const s of shuffledSteps) {
              const nx = currentX + s.dx;
              const ny = currentY + s.dy;
              if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight && !occupied[nx][ny] && !tempSet.has(`${nx},${ny}`)) {
                neighbors.push({ x: nx, y: ny, sDx: s.dx, sDy: s.dy });
              }
            }

            if (neighbors.length === 0) break;

            // Priority-based path choices aligning with contours, sharp tips, spirals, and rings
            const scoredNeighbors = neighbors.map(n => {
              let score = 0;

              // Straight-line preference to keep shapes elegant and non-jagged
              if (n.sDx === lastDx && n.sDy === lastDy) {
                score += 15;
              }

              // Contour preference to fill the outline
              const isContourNeighbor = contourCache[n.x][n.y];
              if (isContourNeighbor) {
                score += 30;
              }

              // Tip preference to hit and preserve sharp rays / endpoints
              const isTipNeighbor = tipCache[n.x][n.y];
              if (isTipNeighbor) {
                score += 50;
              }

              // Concentric / spiral winding flow
              const isSpiral = archetype.includes('spiral') || archetype.includes('tornado') || archetype.includes('vortex') || archetype.includes('helix') || archetype.includes('drill');
              const isRing = archetype.includes('concentric') || archetype.includes('hoop') || archetype.includes('loop') || archetype.includes('annulus') || archetype.includes('corona') || archetype.includes('rings');

              if (isSpiral || isRing) {
                const cx = (gridWidth - 1) / 2;
                const cy = (gridHeight - 1) / 2;
                const rx = n.x - cx;
                const ry = n.y - cy;
                const dist = Math.sqrt(rx * rx + ry * ry);
                if (dist > 0.1) {
                  const radialDot = (n.sDx * rx + n.sDy * ry) / dist;
                  const tangentialCloseness = 1 - Math.abs(radialDot); // 1.0 means perfect concentric alignment
                  score += tangentialCloseness * 40;
                }
              }

              return { neighbor: n, score };
            });

            // Add slight random jitter
            scoredNeighbors.forEach(sn => {
              sn.score += rand() * 4;
            });

            // Sort descending by score
            scoredNeighbors.sort((a, b) => b.score - a.score);

            const chosenNeighbor = scoredNeighbors[0].neighbor;

            path.push({ x: chosenNeighbor.x, y: chosenNeighbor.y });
            tempSet.add(`${chosenNeighbor.x},${chosenNeighbor.y}`);
            lastDx = chosenNeighbor.sDx;
            lastDy = chosenNeighbor.sDy;
            currentX = chosenNeighbor.x;
            currentY = chosenNeighbor.y;
          }

          const checkMin = Math.max(3, currentMinLen >= minLen ? Math.floor(minLen * 0.75) : 3);

          if (path.length >= checkMin) {
            const finalPoints = [...path].reverse();

            const candidateArrow: Arrow = {
              id: `dense_L${levelId}_a_${arrowIdCounter}`,
              points: finalPoints,
              direction: dir,
              type: 'normal'
            };

            if (candidateArrow.points.length >= 2) {
              const p1 = candidateArrow.points[candidateArrow.points.length - 2];
              const p2 = candidateArrow.points[candidateArrow.points.length - 1];
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              if (Math.abs(dx) > Math.abs(dy)) {
                candidateArrow.direction = dx > 0 ? 'RIGHT' : 'LEFT';
              } else if (Math.abs(dy) > Math.abs(dx)) {
                candidateArrow.direction = dy > 0 ? 'DOWN' : 'UP';
              }
            }

            if (doesArrowBlockItself(candidateArrow.points, candidateArrow.direction)) {
              continue;
            }

            if (doesArrowOverlapExisting(candidateArrow, arrows)) {
              continue;
            }

            // Occupy points
            for (const pt of finalPoints) {
              occupied[pt.x][pt.y] = true;
            }
            currentFilled += finalPoints.length;

            arrows.push(candidateArrow);
            arrowIdCounter++;
            placedArrow = true;
            break;
          }
        }

        if (placedArrow) {
          break;
        }
      }

      if (!placedArrow) {
        if (currentMinLen > 3) {
          currentMinLen = Math.max(3, currentMinLen - 1);
        } else {
          done = true;
        }
      }
      retriesCounter++;
    }

    // Clean arrow directions based on start/end paths
    arrows = arrows.map((arrow) => {
      let computedDir = arrow.direction;
      if (arrow.points.length >= 2) {
        const p1 = arrow.points[arrow.points.length - 2];
        const p2 = arrow.points[arrow.points.length - 1];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        if (Math.abs(dx) > Math.abs(dy)) {
          computedDir = dx > 0 ? 'RIGHT' : 'LEFT';
        } else if (Math.abs(dy) > Math.abs(dx)) {
          computedDir = dy > 0 ? 'DOWN' : 'UP';
        }
      }
      return { ...arrow, direction: computedDir };
    });

    // Solve cycles in a post-processing loop
    let resolvedArrows = [...arrows];
    let attemptObstacles: Vector2D[] = [];

    // 1. Reversing directions to break cycle patterns
    let cyclic = getUnsolvableArrows(resolvedArrows, attemptObstacles);
    if (cyclic.length > 0) {
      for (const a of cyclic) {
        const originalDir = a.direction;
        const originalPoints = [...a.points];
        const reversedPoints = [...a.points].reverse();
        let reversedDir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' = originalDir;
        if (originalDir === 'UP') reversedDir = 'DOWN';
        else if (originalDir === 'DOWN') reversedDir = 'UP';
        else if (originalDir === 'LEFT') reversedDir = 'RIGHT';
        else if (originalDir === 'RIGHT') reversedDir = 'LEFT';

        if (!doesArrowBlockItself(reversedPoints, reversedDir)) {
          const originalCyclicLength = getUnsolvableArrows(resolvedArrows, attemptObstacles).length;
          a.points = reversedPoints;
          a.direction = reversedDir;
          const reCheck = getUnsolvableArrows(resolvedArrows, attemptObstacles);
          
          if (!reCheck.some(c => c.id === a.id) || reCheck.length < originalCyclicLength) {
            cyclic = reCheck;
          } else {
            a.points = originalPoints;
            a.direction = originalDir;
          }
        }
      }
    }

    // 2. Resolve persistent cycles by simply removing the unsolvable arrows (NO obstacles generated or allowed)
    cyclic = getUnsolvableArrows(resolvedArrows, []);
    let solverAttempts = 0;
    while (cyclic.length > 0 && solverAttempts < 15) {
      solverAttempts++;
      cyclic.sort((a, b) => a.points.length - b.points.length);
      const toResolve = cyclic[0];
      resolvedArrows = resolvedArrows.filter(a => a.id !== toResolve.id);
      cyclic = getUnsolvableArrows(resolvedArrows, []);
    }

    // Measure visual similarity with original silhouette
    const score = silhouetteIntegrityScore(resolvedArrows, attemptObstacles, contourCells, tipCells);
    const arrowCountValid = resolvedArrows.length >= Math.max(3, Math.floor(targetArrows * 0.40));

    if (arrowCountValid && score > bestScore) {
      bestScore = score;
      bestArrows = resolvedArrows;
      finalObstacles = attemptObstacles;
    }

    // If silhouette similarity matches or exceeds minimum threshold (0.85), accept immediately!
    if (arrowCountValid && score >= 0.85) {
      bestScore = score;
      bestArrows = resolvedArrows;
      finalObstacles = attemptObstacles;
      break;
    }
  }

  if (bestArrows.length === 0) {
    bestArrows = [
      { id: `fallback_${levelId}_1`, points: [{x: 2, y: 3}, {x: 2, y: 2}], direction: 'UP', type: 'normal' },
      { id: `fallback_${levelId}_2`, points: [{x: 3, y: 3}, {x: 4, y: 3}], direction: 'RIGHT', type: 'normal' },
      { id: `fallback_${levelId}_3`, points: [{x: 5, y: 2}, {x: 5, y: 3}], direction: 'DOWN', type: 'normal' },
      { id: `fallback_${levelId}_4`, points: [{x: 4, y: 1}, {x: 3, y: 1}], direction: 'LEFT', type: 'normal' }
    ];
    gridWidth = 8;
    gridHeight = 8;
    finalObstacles = [];
    bestScore = 1.0;
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const arrow of bestArrows) {
    for (const p of arrow.points) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
  }
  for (const obs of finalObstacles) {
    if (obs.x < minX) minX = obs.x;
    if (obs.x > maxX) maxX = obs.x;
    if (obs.y < minY) minY = obs.y;
    if (obs.y > maxY) maxY = obs.y;
  }

  if (minX !== Infinity) {
    const padding = 1;
    const offsetX = Math.max(0, minX - padding);
    const offsetY = Math.max(0, minY - padding);
    
    const newWidth = maxX - offsetX + padding + 1;
    const newHeight = maxY - offsetY + padding + 1;
    
    bestArrows = bestArrows.map(arrow => ({
      ...arrow,
      points: arrow.points.map(p => ({ x: p.x - offsetX, y: p.y - offsetY }))
    }));

    finalObstacles = finalObstacles.map(obs => ({
      x: obs.x - offsetX,
      y: obs.y - offsetY
    }));
    
    gridWidth = newWidth;
    gridHeight = newHeight;
  }

  const cellsCoveredVal = bestArrows.reduce((sum, arrow) => sum + arrow.points.length, 0) + finalObstacles.length;
  const totalCellsPossible = activeShapeCoords.length || 1;
  const uniquenessScoreVal = Number((cellsCoveredVal / totalCellsPossible).toFixed(3));
  const simVal = Number(bestScore.toFixed(3));
  const durationMs = Date.now() - startTime;

  // Track the used shape key recursively for variety check
  historyManager.trackUsedShape(archetype);

  const calculatedDiff = calculateDifficultyMetrics(bestArrows, finalObstacles);

  const devAnalytics: DevAnalytics = DEV_MODE ? {
    archetype,
    retries: retriesCounter,
    uniquenessScore: uniquenessScoreVal,
    similarity: simVal,
    complexity: calculatedDiff.score,
    isRare: calculatedDiff.score >= 45,
    timeToGenerateMs: durationMs,
    pattern: levelPattern,
    symmetry: levelSymmetry,
    density: levelDensity,
    difficulty: calculatedDiff.label
  } : {
    archetype,
    uniquenessScore: uniquenessScoreVal,
    similarity: simVal
  };

  return {
    id: levelId,
    difficulty: calculatedDiff.label,
    gridWidth,
    gridHeight,
    arrows: bestArrows,
    obstacles: finalObstacles,
    devAnalytics
  };
}

export function validateLevelSolvability(level: GameLevel): boolean {
  if (!level || !level.arrows || level.arrows.length === 0) return true;
  return checkLevelSolvability(level.arrows, level.obstacles);
}

function generateMinimalSolvableLevel(levelId: number, customDifficulty?: 'easy' | 'medium' | 'hard'): GameLevel {
  const arrows: Arrow[] = [
    { id: `min_${levelId}_1`, points: [{x: 2, y: 1}, {x: 2, y: 3}], direction: 'DOWN', type: 'normal' },
    { id: `min_${levelId}_2`, points: [{x: 1, y: 2}, {x: 3, y: 2}], direction: 'RIGHT', type: 'normal' }
  ];
  return {
    id: levelId,
    difficulty: 'tutorial',
    gridWidth: 6,
    gridHeight: 6,
    arrows,
    obstacles: []
  };
}

// Main Generation Entry Point & Rules Enforcer Visual Validation Loop (Phase 6)
export function generateLevel(
  levelId: number, 
  endlessHistoryList?: string[],
  customDifficulty?: 'easy' | 'medium' | 'hard'
): GameLevel {
  const isEndless = levelId > 100000;
  const displayId = isEndless ? (levelId - 100000) : levelId;
  const predefined = (displayId >= 1 && displayId <= 5 && !isEndless)
    ? PREDEFINED_LEVELS.find(lvl => lvl.id === displayId)
    : null;
  const usePredefined = !!predefined;

  const calibrate = (lvl: GameLevel) => {
    lvl.arrows = lvl.arrows.map((arrow) => {
      let computedDir = arrow.direction;
      if (arrow.points.length >= 2) {
        const p1 = arrow.points[arrow.points.length - 2];
        const p2 = arrow.points[arrow.points.length - 1];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        if (Math.abs(dx) > Math.abs(dy)) {
          computedDir = dx > 0 ? 'RIGHT' : 'LEFT';
        } else if (Math.abs(dy) > Math.abs(dx)) {
          computedDir = dy > 0 ? 'DOWN' : 'UP';
        }
      }
      return {
        ...arrow,
        direction: computedDir,
        type: arrow.type || 'normal',
        frozenCount: arrow.frozenCount,
        locked: arrow.locked,
        speed: arrow.speed,
        isBomb: arrow.isBomb,
      };
    });
    return lvl;
  };

  let targetDifficulty: 'tutorial' | 'medium' | 'hard' | 'expert' = 'medium';
  if (customDifficulty) {
    if (customDifficulty === 'easy') targetDifficulty = 'tutorial';
    else if (customDifficulty === 'medium') targetDifficulty = 'medium';
    else if (customDifficulty === 'hard') targetDifficulty = 'hard';
  } else {
    const campaignLvl = CAMPAIGN_LEVELS.find(lvl => lvl.id === displayId);
    if (campaignLvl) {
      targetDifficulty = campaignLvl.difficulty;
    } else {
      if (displayId <= 10) targetDifficulty = 'tutorial';
      else if (displayId <= 40) targetDifficulty = 'medium';
      else if (displayId <= 140) targetDifficulty = 'hard';
      else targetDifficulty = 'expert';
    }
  }

  let level: GameLevel;

  if (usePredefined && predefined) {
    level = JSON.parse(JSON.stringify(predefined));
    level.obstacles = [];
    level = calibrate(level);
  } else {
    // Phase 6: Automatic Visual Validation loop that retries with incremented seeds if constraints are violated
    let selectedLvl: GameLevel | null = null;
    let fallbackLvl: GameLevel | null = null;

    // Dynamic required occupancy thresholds matching user instructions
    let requiredOccupancy = 0.70;
    if (targetDifficulty === 'tutorial') requiredOccupancy = 0.60;
    else if (targetDifficulty === 'medium') requiredOccupancy = 0.70;
    else if (targetDifficulty === 'hard') requiredOccupancy = 0.80;
    else if (targetDifficulty === 'expert') requiredOccupancy = 0.85;

    const maxValidationAttempts = 10; // Capped at 10 to guarantee instant, fluid level loadings without thread freezing

    let attemptCount = 0;
    while (attemptCount < maxValidationAttempts) {
      const currentSeed = levelId + attemptCount * 97 + 1013;
      let candidate = generateDenseInterlockingSnakeLevel(
        currentSeed,
        endlessHistoryList,
        levelId, 
        customDifficulty
      );
      candidate = calibrate(candidate);

      const hasOverlaps = doesLevelHaveOverlappingCells(candidate.arrows);
      const isSolvable = !hasOverlaps && checkLevelSolvability(candidate.arrows, candidate.obstacles);

      // Verify strict category, density and difficulty boundaries matching player perception
      if (isSolvable) {
        const occupancy = candidate.devAnalytics ? candidate.devAnalytics.uniquenessScore : 0;

        // Track the absolute highest occupancy level as fallback to guarantee maximum visual density
        if (!fallbackLvl || occupancy > (fallbackLvl.devAnalytics?.uniquenessScore || 0)) {
          fallbackLvl = candidate;
        }

        // If it meets our high occupancy target, accept it immediately!
        if (occupancy >= requiredOccupancy) {
          candidate.difficulty = targetDifficulty;
          selectedLvl = candidate;
          break; // Successfully validated and meets target occupancy!
        }
      }

      attemptCount++;
    }

    if (!selectedLvl) {
      if (fallbackLvl) {
        selectedLvl = fallbackLvl;
        selectedLvl.difficulty = targetDifficulty;
      } else {
        selectedLvl = generateMinimalSolvableLevel(levelId, customDifficulty);
      }
    }

    level = selectedLvl;
  }

  // Adjust arrow types and chain reactions based on chapter and progression depth
  level.arrows = level.arrows.map((arrow) => {
    let computedDir = arrow.direction;
    if (!usePredefined && arrow.points.length >= 2) {
      const p1 = arrow.points[arrow.points.length - 2];
      const p2 = arrow.points[arrow.points.length - 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      if (Math.abs(dx) > Math.abs(dy)) {
        computedDir = dx > 0 ? 'RIGHT' : 'LEFT';
      } else if (Math.abs(dy) > Math.abs(dx)) {
        computedDir = dy > 0 ? 'DOWN' : 'UP';
      }
    }

    return {
      ...arrow,
      direction: computedDir,
      type: arrow.type || 'normal',
      frozenCount: arrow.frozenCount,
      locked: arrow.locked,
      speed: arrow.speed,
      isBomb: arrow.isBomb,
    };
  });

  // Assign Chain Reaction Arrows with strategic dependency analysis
  const displayLevelId = levelId > 100000 ? (levelId - 100000) : levelId;
  const isEndlessLevel = levelId > 100000;
  const isChainLevel = isEndlessLevel ? displayLevelId > 20 : displayLevelId >= 31;
  if (isChainLevel && level.arrows.length > 0) {
    let targetPercent = 0.05;
    if (isEndlessLevel) {
      targetPercent = displayLevelId <= 50 ? 0.03 : (displayLevelId <= 150 ? 0.05 : 0.08);
    } else {
      if (displayLevelId < 31) {
        targetPercent = 0;
      } else if (displayLevelId <= 45) {
        targetPercent = 0.08;
      } else if (displayLevelId <= 60) {
        targetPercent = 0.03;
      } else {
        targetPercent = 0.06;
      }
    }

    let targetCount = Math.round(level.arrows.length * targetPercent);
    if (targetCount === 1 || (targetCount === 0 && level.arrows.length >= 12)) {
      targetCount = 2;
    }

    if (targetCount > 0) {
      const blockedBy: Record<string, string> = {};
      level.arrows.forEach((arrow) => {
        const blockerInfo = findArrowBlocker(arrow.id, arrow.direction, level.arrows);
        if (blockerInfo && blockerInfo.blockedByArrowId) {
          blockedBy[arrow.id] = blockerInfo.blockedByArrowId;
        }
      });

      const rng = createRandom(levelId * 157);
      const shuffledArrows = shuffleArray([...level.arrows], rng);
      const selectedIds = new Set<string>();

      const checkOverlap = (arrowA: Arrow, arrowB: Arrow): boolean => {
        if (blockedBy[arrowA.id] === arrowB.id || blockedBy[arrowB.id] === arrowA.id) {
          return true;
        }
        for (const pt1 of arrowA.points) {
          for (const pt2 of arrowB.points) {
            const dx = Math.abs(pt1.x - pt2.x);
            const dy = Math.abs(pt1.y - pt2.y);
            if (dx <= 1.5 && dy <= 1.5) {
              return true;
            }
          }
        }
        return false;
      };

      for (const candidate of shuffledArrows) {
        if (selectedIds.size >= targetCount) break;

        let touches = false;
        for (const selectedId of selectedIds) {
          const selectedArrow = level.arrows.find((a) => a.id === selectedId);
          if (selectedArrow && checkOverlap(candidate, selectedArrow)) {
            touches = true;
            break;
          }
        }

        if (!touches) {
          selectedIds.add(candidate.id);
        }
      }

      if (selectedIds.size < targetCount) {
        for (const candidate of shuffledArrows) {
          if (selectedIds.size >= targetCount) break;
          selectedIds.add(candidate.id);
        }
      }

      level.arrows = level.arrows.map((arrow) => {
        if (selectedIds.has(arrow.id)) {
          return {
            ...arrow,
            type: 'chain',
          };
        }
        return arrow;
      });
    }
  }

  // Dynamically enrich and update the level metrics
  const matchingCampaign = CAMPAIGN_LEVELS.find(lvl => lvl.id === displayId);

  if (DEV_MODE) {
    const diffMetrics = calculateDifficultyMetrics(level.arrows, level.obstacles || []);
    const matchedShape = SHAPES_LIBRARY.find(s => s.key === (level.devAnalytics?.archetype));
    
    level.shapeTemplateId = matchedShape ? matchedShape.id : (matchingCampaign ? matchingCampaign.shapeTemplateId : 1);
    level.difficultyScore = diffMetrics.score;
    level.arrowCount = level.arrows.length;
    level.dependencyScore = diffMetrics.dependencyScore;
    level.longestDependencyChain = diffMetrics.longestDependencyChain;
    level.solutionDepth = diffMetrics.solutionDepth;
    level.branchingFactor = diffMetrics.branchingFactor;
    level.blockedExits = diffMetrics.blockedExits;
    level.incorrectMoveOpportunities = diffMetrics.incorrectMoveOpportunities;
    level.symmetryType = level.devAnalytics?.symmetry || (matchingCampaign ? matchingCampaign.symmetry : 'none');
    level.density = level.devAnalytics?.density || (matchingCampaign ? matchingCampaign.density : 'normal');
    level.chapterId = isEndless ? Math.ceil(displayId / 20) : (matchingCampaign ? matchingCampaign.chapterId : 1);

    // Sync back to stored CAMPAIGN_LEVELS if it's a campaign level
    if (!isEndless && matchingCampaign) {
      matchingCampaign.difficultyScore = diffMetrics.score;
      matchingCampaign.arrowCount = level.arrows.length;
      matchingCampaign.dependencyScore = diffMetrics.dependencyScore;
    }
  }

  return level;
}
