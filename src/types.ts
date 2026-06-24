/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Vector2D {
  x: number;
  y: number;
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export type ArrowType = 'normal' | 'frozen' | 'locked' | 'fast' | 'bomb' | 'teleport' | 'chain';

export interface Arrow {
  id: string;
  points: Vector2D[]; // Sequence of grid points defining the paths (polylines)
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  type: ArrowType;
  frozenCount?: number; // Frozen arrow requires 1 tap to unfreeze before it can slide
  locked?: boolean;     // Locked arrow must be unlocked by a key or clicking a lock-switch
  speed?: 'normal' | 'fast';
  isBomb?: boolean;
}

export type GameTheme = 'classic' | 'neon' | 'luxury' | 'forest' | 'ice' | 'lava' | 'cyberpunk' | 'galaxy' | string;
export type ArrowSkin = 'default' | 'wood' | 'neon' | 'crystal' | 'metal' | 'cyber' | 'obsidian' | 'golden' | string;
export type SoundPackName = 'classic' | 'retro' | 'arcade' | 'scifi' | 'orchestral' | 'synthwave' | string;
export type ParticlePackName = 'classic' | 'stars' | 'sparks' | 'glitter' | 'supernova' | 'aurora' | string;

export interface ShopItem {
  id: string;
  name: string;
  type: 'theme' | 'skin' | 'sound' | 'particle' | 'background' | 'uistyle';
  cost: number; // Cost in GEMS or COINS
  currency?: 'gems' | 'coins';
  unlocked: boolean;
  value: string; // Corresponding assets/identifier
  description: string;
  requiredLevel?: number; // Player Level requirement
  rarity?: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  rewardCoins?: number; // Legacy coins field, kept optional for compatibility
  rewardXp?: number; // Extra XP reward
  rewardGems: number; // Gems reward (premium progression currency)
  completed: boolean;
}

export interface DailyTask {
  id: string;
  description: string;
  targetCount: number;
  currentCount: number;
  rewardCoins?: number; // Legacy coins field, kept optional for compatibility
  rewardXp?: number; // Extra XP reward
  rewardGems: number; // Gems reward (premium progression currency)
  completed: boolean;
  tier?: 'easy' | 'medium' | 'hard' | 'very_hard'; // Added very_hard
}

export interface UserProfile {
  level: number; // Puzzle stage/level
  playerLevel?: number; // Account Level
  playerXp?: number; // Cumulative Account XP
  coins: number;
  gems?: number; // Premium progression currency
  hearts: number;
  maxHearts: number;
  language?: 'en' | 'ru';
  selectedTheme: GameTheme;
  selectedSkin: ArrowSkin;
  selectedSoundPack: SoundPackName;
  selectedParticlePack: ParticlePackName;
  selectedBackground?: string; // Currently applied background skin
  selectedUiStyle?: string; // Currently applied UI theme variant
  unlockedThemes: GameTheme[];
  unlockedSkins: ArrowSkin[];
  unlockedSoundPacks: SoundPackName[];
  unlockedParticlePacks: ParticlePackName[];
  unlockedBackgrounds?: string[]; // Background packs unlocked by player
  unlockedUiStyles?: string[]; // UI Styles unlocked by player
  unlockedAchievements: string[];
  completedDailyChallengeDate: string | null;
  dailyStreak: number;
  lastDailyStreakClaimDate: string | null;
  lastDailyTasksDate?: string | null;
  tasksProgress: { [key: string]: number };
  
  // Weekly Objectives data
  weeklyProgress?: {
    levelsCompleted: number;
    gemsEarned?: number;
    coinsEarned?: number;
    combosMade: number;
    hardLevelsCompleted: number;
    lastWeeklyReset: string; // "YYYY-MM" or "week-number"
    claimedChallenges: string[]; // List of claimed weekly index keys or IDs
  };

  // Seasonal Progression data
  seasonXp?: number;
  seasonLevel?: number;
  claimedSeasonRewards?: number[]; // level marks already claimed
  hasPremiumPass?: boolean; // Premium golden pass purchase status
  claimedSeasonPremiumRewards?: number[]; // level marks already claimed from golden pass

  // Collection milestones claimed
  claimedCollectionMilestones?: {
    [collectionType: string]: number[]; // list of completed milestones (25, 50, 75, 100)
  };

  noAds?: boolean;
  levelSkips?: number;

  // Optional Endless Mode tracking fields
  endlessLevel?: number;
  endlessStats?: {
    levelsCompleted: number;
    highestReached: number;
    perfectClears: number;
    lastPlayedDate: string;
  };
  endlessHistory?: string[]; // Log of the last 100 generated level fingerprints for persistent anti-repetition

  stats: {
    totalMistakes: number;
    totalMoves: number;
    levelsCompleted: number;
    noMistakeLevels: number;
    totalCoinsEarned: number;
    totalGemsEarned?: number; // Tracks stats
  };
}

export interface DevAnalytics {
  archetype: string;
  retries?: number;
  uniquenessScore?: number;
  similarity?: number;
  complexity?: number;
  isRare?: boolean;
  timeToGenerateMs?: number;
  naturalSolvabilityRate?: number;
  initialArrowCount?: number;
  prunedRate?: number;
  pattern?: string;
  symmetry?: string;
  density?: string;
  difficulty?: string;
}

export interface GameLevel {
  id: number;
  difficulty: 'tutorial' | 'medium' | 'hard' | 'expert';
  gridWidth: number;
  gridHeight: number;
  arrows: Arrow[];
  obstacles?: Vector2D[]; // Obstacle block coordinates inside shape layout
  devAnalytics?: DevAnalytics; // Dev stats instrumented on-the-fly

  // Newly requested campaign level parameters
  shapeTemplateId?: number;
  difficultyScore?: number;
  arrowCount?: number;
  dependencyScore?: number;
  longestDependencyChain?: number;
  solutionDepth?: number;
  branchingFactor?: number;
  blockedExits?: number;
  incorrectMoveOpportunities?: number;
  symmetryType?: string;
  density?: string;
  chapterId?: number;
}
