/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, GameLevel, GameTheme, ArrowSkin, SoundPackName, ParticlePackName } from './types';
import { generateLevel, CAMPAIGN_LEVELS } from './utils/levelGenerator';
import { playSound } from './utils/audio';
import GameBoard from './components/GameBoard';
import { RotateCcw, Settings, HelpCircle, Gift } from 'lucide-react';
import CosmeticShop from './components/CosmeticShop';
import AchievementsPanel from './components/AchievementsPanel';
import DailyTasksPanel from './components/DailyTasksPanel';
import CollectionsPanel from './components/CollectionsPanel';
import WeeklyChallengesPanel from './components/WeeklyChallengesPanel';
import SeasonTrackPanel from './components/SeasonTrackPanel';
import SettingsPanel from './components/SettingsPanel';
import { AdBanner, YandexAdWidget } from './components/AdBanner';
import { AdsService } from './utils/AdsService';
import { Capacitor } from '@capacitor/core';
import { getUiStyle, isProfileBgLight } from './utils/uiStyle';
import { t, Language } from './utils/lang';
import { getCosmeticsCatalog } from './data/cosmeticsCatalog';

const CHAPTERS = [
  { id: 1, nameEn: "Basic Geometry", nameRu: "Базовая геометрия", range: [1, 20], icon: "📐" },
  { id: 2, nameEn: "Rings", nameRu: "Кольца", range: [21, 40], icon: "⭕" },
  { id: 3, nameEn: "Flowers & Trees", nameRu: "Цветы и деревья", range: [41, 60], icon: "🌸" },
  { id: 4, nameEn: "Spirals & Waves", nameRu: "Спирали и волны", range: [61, 80], icon: "🌀" },
  { id: 5, nameEn: "Stars & Snowflakes", nameRu: "Звезды и снежинки", range: [81, 100], icon: "⭐️" },
  { id: 6, nameEn: "Fortresses & Castles", nameRu: "Крепости и замки", range: [101, 120], icon: "🏰" },
  { id: 7, nameEn: "Space & Galaxies", nameRu: "Космос и галактики", range: [121, 140], icon: "🌌" },
  { id: 8, nameEn: "Islands & Mountains", nameRu: "Острова и горы", range: [141, 160], icon: "⛰️" },
  { id: 9, nameEn: "Symmetry & Networks", nameRu: "Симметрия и сети", range: [161, 180], icon: "🪞" },
  { id: 10, nameEn: "Labyrinths", nameRu: "Лабиринты", range: [181, 200], icon: "🕸️" }
];

const LOCAL_STORAGE_KEY = 'arrow_puzzle_escape_profile';
const SHOW_DEV_TOOLS = false;

const getActiveChapterId = (level: number): number => {
  const ch = CHAPTERS.find(c => level >= c.range[0] && level <= c.range[1]);
  return ch ? ch.id : CHAPTERS[CHAPTERS.length - 1].id;
};

const getInitialLanguage = (): Language => {
  return 'ru'; // Russian is the primary main language of the game
};

const DEFAULT_PROFILE: UserProfile = {
  level: 1,
  playerLevel: 1,
  playerXp: 0,
  coins: 0,
  gems: 0, 
  hearts: 5,
  maxHearts: 5,
  language: getInitialLanguage(),
  selectedTheme: 'classic',
  selectedSkin: 'default',
  selectedSoundPack: 'classic',
  selectedParticlePack: 'classic',
  selectedBackground: 'bg_slate',
  selectedUiStyle: 'ui_classic',
  unlockedThemes: ['classic'],
  unlockedSkins: ['default'],
  unlockedSoundPacks: ['classic'],
  unlockedParticlePacks: ['classic'],
  unlockedBackgrounds: ['bg_slate'],
  unlockedUiStyles: ['ui_classic'],
  unlockedAchievements: [],
  completedDailyChallengeDate: null,
  noAds: false,
  levelSkips: 0,
  dailyStreak: 0,
  lastDailyStreakClaimDate: null,
  lastDailyTasksDate: null,
  tasksProgress: {},
  seasonXp: 0,
  seasonLevel: 1,
  claimedSeasonRewards: [],
  claimedCollectionMilestones: {},
  weeklyProgress: {
    levelsCompleted: 0,
    coinsEarned: 0,
    combosMade: 0,
    hardLevelsCompleted: 0,
    lastWeeklyReset: new Date().toISOString().split('T')[0],
    claimedChallenges: []
  },
  stats: {
    totalMistakes: 0,
    totalMoves: 0,
    levelsCompleted: 0,
    noMistakeLevels: 0,
    totalCoinsEarned: 0,
    totalGemsEarned: 0,
  },
};

// Notification indicators check helpers
function checkDailyNotifications(profile: UserProfile): boolean {
  const todayStr = new Date().toISOString().split('T')[0];
  if (profile.lastDailyStreakClaimDate !== todayStr) {
    return true; // Streak reward claimable
  }
  const tasksProgress = profile.tasksProgress || {};
  const currentUnlocked = profile.unlockedAchievements || [];

  const list = [
    { id: "task_complete_5", completed: (tasksProgress.normalLevelsCompleted || 0) >= 5 },
    { id: "task_earn_5_gems", completed: (tasksProgress.gemsEarnedToday || 0) >= 5 },
    { id: "task_use_combo_1", completed: (tasksProgress.combosMadeToday || 0) >= 1 },
    { id: "task_complete_10", completed: (tasksProgress.normalLevelsCompleted || 0) >= 10 },
    { id: "task_no_heart_loss_5", completed: (tasksProgress.noHeartLossWinsToday || 0) >= 5 },
    { id: "task_use_combo_5", completed: (tasksProgress.combosMadeToday || 0) >= 5 },
    { id: "task_earn_10_gems", completed: (tasksProgress.gemsEarnedToday || 0) >= 10 },
    { id: "task_complete_15", completed: (tasksProgress.normalLevelsCompleted || 0) >= 15 },
    { id: "task_perfect_10", completed: (tasksProgress.perfectLevelsCompleted || 0) >= 10 },
    { id: "task_make_combo_10_arrow", completed: (tasksProgress.maxComboSizeToday || 0) >= 10 },
    { id: "task_complete_hard_5", completed: (tasksProgress.hardLevelsCompletedToday || 0) >= 5 },
    { id: "task_earn_20_gems", completed: (tasksProgress.gemsEarnedToday || 0) >= 20 },
    { id: "task_expert_perfect_3", completed: (tasksProgress.expertPerfectCompleted || 0) >= 3 },
    { id: "task_combo_chain_x5", completed: (tasksProgress.combosMadeX5 || 0) >= 5 },
    { id: "task_complete_25_levels", completed: (tasksProgress.totalLevelsCompletedToday || 0) >= 25 }
  ];

  return list.some(task => task.completed && !currentUnlocked.includes(`claimed_${task.id}`));
}

function checkWeeklyNotifications(profile: UserProfile): boolean {
  const weekly = profile.weeklyProgress || {
    levelsCompleted: 0,
    gemsEarned: 0,
    combosMade: 0,
    hardLevelsCompleted: 0,
    claimedChallenges: [],
  };

  const list = [
    { id: 'weekly_levels_100', target: 100, current: weekly.levelsCompleted || 0 },
    { id: 'weekly_gems_50', target: 50, current: weekly.gemsEarned || 0 },
    { id: 'weekly_combos_50', target: 50, current: weekly.combosMade || 0 },
    { id: 'weekly_hard_20', target: 20, current: weekly.hardLevelsCompleted || 0 },
  ];

  const claimed = weekly.claimedChallenges || [];
  return list.some(chal => chal.current >= chal.target && !claimed.includes(chal.id));
}

function checkShopNotifications(profile: UserProfile): boolean {
  const catalog = getCosmeticsCatalog(profile.language || 'ru', profile);
  const pLevel = profile.playerLevel || 1;
  const currentCoins = profile.coins || 0;
  const currentGems = profile.gems || 0;

  return catalog.some(item => {
    if (item.unlocked) return false;
    if (item.requiredLevel && pLevel < item.requiredLevel) return false;
    if (item.currency === 'coins') {
      return currentCoins >= item.cost;
    } else {
      return currentGems >= item.cost;
    }
  });
}

function checkCollectionsNotifications(profile: UserProfile): boolean {
  const catalog = getCosmeticsCatalog(profile.language || 'ru', profile);
  const categories: ('theme' | 'skin' | 'sound' | 'particle' | 'background' | 'uistyle')[] = [
    'theme', 'skin', 'sound', 'particle', 'background', 'uistyle'
  ];
  
  const claimed = profile.claimedCollectionMilestones || {};

  return categories.some(cat => {
    const items = catalog.filter(item => item.type === cat);
    const total = items.length;
    const owned = items.filter(item => item.unlocked).length;
    const pct = total > 0 ? Math.floor((owned / total) * 100) : 0;
    
    const milestones = [25, 50, 75, 100];
    const catClaimed = claimed[cat] || [];
    return milestones.some(m => pct >= m && !catClaimed.includes(m));
  });
}

function checkAchievementsNotifications(profile: UserProfile): boolean {
  const stats = profile.stats || { levelsCompleted: 0, totalGemsEarned: 0 };
  const unlockedThemesCount = profile.unlockedThemes?.length || 0;
  const unlockedSkinsCount = profile.unlockedSkins?.length || 0;
  const unlockedSoundsCount = profile.unlockedSoundPacks?.length || 0;
  const unlockedParticlesCount = profile.unlockedParticlePacks?.length || 0;
  const unlockedBackgroundsCount = profile.unlockedBackgrounds?.length || 0;
  const unlockedUiStylesCount = profile.unlockedUiStyles?.length || 0;

  const totalCosmeticsUnlocked =
    unlockedThemesCount +
    unlockedSkinsCount +
    unlockedSoundsCount +
    unlockedParticlesCount +
    unlockedBackgroundsCount +
    unlockedUiStylesCount;

  const currentUnlocked = profile.unlockedAchievements || [];

  const list = [
    { id: 'ach_level_100', completed: (stats.levelsCompleted || 0) >= 100 },
    { id: 'ach_level_500', completed: (stats.levelsCompleted || 0) >= 500 },
    { id: 'ach_level_1000', completed: (stats.levelsCompleted || 0) >= 1000 },
    { id: 'ach_level_5000', completed: (stats.levelsCompleted || 0) >= 5000 },
    { id: 'ach_gems_100', completed: (stats.totalGemsEarned || 0) >= 100 },
    { id: 'ach_gems_1000', completed: (stats.totalGemsEarned || 0) >= 1000 },
    { id: 'ach_all_themes', completed: unlockedThemesCount >= 20 },
    { id: 'ach_all_sounds', completed: unlockedSoundsCount >= 15 },
    { id: 'ach_all_collections', completed: totalCosmeticsUnlocked >= 90 },
  ];

  return list.some(ach => ach.completed && !currentUnlocked.includes(ach.id));
}

function checkSeasonNotifications(profile: UserProfile): boolean {
  const sLevel = profile.seasonLevel || 1;
  const claimed = profile.claimedSeasonRewards || [];
  const claimedPremium = profile.claimedSeasonPremiumRewards || [];

  for (let lvl = 1; lvl <= 10; lvl++) {
    if (sLevel >= lvl) {
      if (!claimed.includes(lvl)) return true;
      if (profile.hasPremiumPass && !claimedPremium.includes(lvl)) return true;
    }
  }
  return false;
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [currentScreen, setCurrentScreen] = useState<'menu' | 'play' | 'daily' | 'shop' | 'achievements' | 'settings' | 'collections' | 'weekly' | 'season' | 'levels'>('menu');
  const [lastScreenBeforeSettings, setLastScreenBeforeSettings] = useState<'menu' | 'play' | 'daily' | 'shop' | 'achievements' | 'settings' | 'collections' | 'weekly' | 'season' | 'levels'>('menu');
  
  const openSettings = () => {
    setLastScreenBeforeSettings(currentScreen);
    setCurrentScreen('settings');
  };

  const [currentPlayingLevelId, setCurrentPlayingLevelId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [volume, setVolume] = useState<number>(0.8);
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('arrow_escape_muted');
      const isMuted = saved === 'true';
      (window as any).gameVolume = isMuted ? 0 : 0.8;
      return isMuted;
    } catch (e) {
      return false;
    }
  });

  const toggleMuted = () => {
    setMuted((prev) => {
      const next = !prev;
      (window as any).gameVolume = next ? 0 : 0.8;
      try {
        localStorage.setItem('arrow_escape_muted', String(next));
      } catch (e) {}
      playSound('tap', profile.selectedSoundPack);
      return next;
    });
  };

  const [currentLevel, setCurrentLevel] = useState<GameLevel | null>(null);
  const [isPlayingEndless, setIsPlayingEndless] = useState<boolean>(false);

  // Gameplay session variables
  const [sessionHearts, setSessionHearts] = useState<number>(5);
  const [mistakesThisLevel, setMistakesThisLevel] = useState<number>(0);
  const [showWinOverlay, setShowWinOverlay] = useState<boolean>(false);
  const [showGameOverOverlay, setShowGameOverOverlay] = useState<boolean>(false);
  const [showCampaignCompleteOverlay, setShowCampaignCompleteOverlay] = useState<boolean>(false);
  const [hintTriggerCount, setHintTriggerCount] = useState<number>(0);
  const [hintUsedThisLevel, setHintUsedThisLevel] = useState<boolean>(false);
  const [gameBoardKey, setGameBoardKey] = useState<number>(0);
  const [activeChallengeDifficulty, setActiveChallengeDifficulty] = useState<'easy' | 'medium' | 'hard' | null>(null);
  const [activeChallengeLevelId, setActiveChallengeLevelId] = useState<number | null>(null);
  const [coinsWonThisLevel, setCoinsWonThisLevel] = useState<number>(15);
  const [xpWonThisLevel, setXpWonThisLevel] = useState<number>(10);
  const [gemsWonThisLevelState, setGemsWonThisLevelState] = useState<number>(0);
  const [seasonXpWonThisLevel, setSeasonXpWonThisLevel] = useState<number>(10);

  const [runHeartBuys, setRunHeartBuys] = useState<number>(0);

  const [screenTaps, setScreenTaps] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleScreenPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newTap = {
      id: Date.now() + Math.random(),
      x,
      y,
    };
    
    setScreenTaps((prev) => [...prev, newTap]);
    
    setTimeout(() => {
      setScreenTaps((prev) => prev.filter((t) => t.id !== newTap.id));
    }, 450);
  };

  // Economy, streak timers, chests, and player profile levelup alerts
  const [levelStartTime, setLevelStartTime] = useState<number>(0);
  const [showLevelUpOverlay, setShowLevelUpOverlay] = useState<boolean>(false);
  const [levelUpReward, setLevelUpReward] = useState<{ oldLevel: number; newLevel: number } | null>(null);
  const [earnedChest, setEarnedChest] = useState<'bronze' | 'silver' | 'gold' | null>(null);
  const [chestRewards, setChestRewards] = useState<{coins: number, xp: number, gems: number, unlockedItem?: {type: string, value: string, name: string}} | null>(null);

  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [showGiftModal, setShowGiftModal] = useState<boolean>(false);
  const [isLevelCoinsDoubled, setIsLevelCoinsDoubled] = useState<boolean>(false);

  // Yandex Ad overlays states
  const [admobSim, setAdmobSim] = useState<{
    type: 'rewarded' | 'interstitial' | null;
    timeLeft: number;
    completed: boolean;
    rewardType?: 'hearts' | 'skip' | 'hint' | 'double_coins' | 'direct_coins';
    onCloseCallback?: () => void;
  }>({ type: null, timeLeft: 0, completed: false });

  // Load profile from save and handle daily resets
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      const todayStr = new Date().toISOString().split('T')[0];

      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.stats) parsed.stats = DEFAULT_PROFILE.stats;
        if (parsed.playerLevel === undefined) parsed.playerLevel = 1;
        if (parsed.playerXp === undefined) parsed.playerXp = 0;

        // Seed missing progression fields for backward compatibility
        if (parsed.gems === undefined) parsed.gems = 0;
        if (!parsed.unlockedBackgrounds) parsed.unlockedBackgrounds = ['bg_slate'];
        if (!parsed.selectedBackground) parsed.selectedBackground = 'bg_slate';
        if (!parsed.unlockedUiStyles) parsed.unlockedUiStyles = ['ui_classic'];
        if (!parsed.selectedUiStyle) parsed.selectedUiStyle = 'ui_classic';
        if (parsed.seasonXp === undefined) parsed.seasonXp = 0;
        if (parsed.seasonLevel === undefined) parsed.seasonLevel = 1;
        if (!parsed.claimedSeasonRewards) parsed.claimedSeasonRewards = [];
        if (!parsed.claimedCollectionMilestones) parsed.claimedCollectionMilestones = {};
        if (!parsed.weeklyProgress) {
          parsed.weeklyProgress = {
            levelsCompleted: 0,
            coinsEarned: 0,
            combosMade: 0,
            hardLevelsCompleted: 0,
            lastWeeklyReset: todayStr,
            claimedChallenges: []
          };
        }

        // Missing a day resets the Daily Login Streak back to 0!
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (parsed.lastDailyStreakClaimDate && 
            parsed.lastDailyStreakClaimDate !== todayStr && 
            parsed.lastDailyStreakClaimDate !== yesterdayStr) {
          parsed.dailyStreak = 0;
        }

        // Check for daily task date change to reset daily progress & clear claimed_task flags
        if (!parsed.lastDailyTasksDate || parsed.lastDailyTasksDate !== todayStr) {
          parsed.tasksProgress = {};
          parsed.lastDailyTasksDate = todayStr;
          if (parsed.unlockedAchievements) {
            parsed.unlockedAchievements = parsed.unlockedAchievements.filter(
              (ach: string) => !ach.startsWith('claimed_task_')
            );
          }
        }

        if (!parsed.tasksProgress) parsed.tasksProgress = DEFAULT_PROFILE.tasksProgress;
        
        // Force cheat removed to grant 0 starting resources
        parsed.coins = parsed.coins || 0;
        parsed.gems = parsed.gems || 0;
        parsed.playerLevel = Math.max(parsed.playerLevel || 1, 1);
        parsed.level = Math.max(parsed.level || 1, 1);

        // Synchronize tutorial across campaign and endless modes!
        if (parsed.level > 5) {
          parsed.endlessLevel = Math.max(parsed.endlessLevel || 1, 6);
        }
        if ((parsed.endlessLevel || 1) > 5) {
          parsed.level = Math.max(parsed.level || 1, 6);
        }

        setProfile(parsed);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(parsed));
      } else {
        const initialProfile = { ...DEFAULT_PROFILE, lastDailyTasksDate: todayStr };
        setProfile(initialProfile);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialProfile));
      }
    } catch (e) {
      console.warn("Could not load player profile, resetting:", e);
    }
  }, []);

  // Save profile helper and central Level-Up arbiter
  const updateProfile = (updated: UserProfile) => {
    // Implement campaign/endless mode tutorial completion synchronization!
    if (updated.level > 5) {
      updated.endlessLevel = Math.max(updated.endlessLevel || 1, 6);
    }
    if ((updated.endlessLevel || 1) > 5) {
      updated.level = Math.max(updated.level || 1, 6);
    }

    let pLevel = updated.playerLevel || 1;
    let pXp = updated.playerXp || 0;
    const getXpNeededForLevel = (lvl: number) => 100 + (lvl - 1) * 50;

    let levelSwell = false;
    while (pXp >= getXpNeededForLevel(pLevel)) {
      pXp -= getXpNeededForLevel(pLevel);
      pLevel += 1;
      levelSwell = true;
    }

    updated.playerLevel = pLevel;
    updated.playerXp = pXp;

    if (levelSwell) {
      playSound('score', updated.selectedSoundPack || 'classic');
      setLevelUpReward({
        oldLevel: profile.playerLevel || 1,
        newLevel: pLevel
      });
      setShowLevelUpOverlay(true);
    }

    setProfile(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to persist save state:", e);
    }
  };

  // Build active level and record level start timestamp
  useEffect(() => {
    if (currentScreen === 'play') {
      if (isPlayingEndless) {
        const endlessLvlId = profile.endlessLevel || 1;
        const gLvl = generateLevel(100000 + endlessLvlId, profile.endlessHistory);
        setCurrentLevel(gLvl);
      } else if (activeChallengeDifficulty === null) {
        const activeLvlId = currentPlayingLevelId || profile.level;
        if (!currentPlayingLevelId) {
          setCurrentPlayingLevelId(activeLvlId);
        }
        const gLvl = generateLevel(activeLvlId);
        setCurrentLevel(gLvl);
      } else {
        const fakeLvlLvl = generateLevel(activeChallengeLevelId || 11);
        setCurrentLevel(fakeLvlLvl);
      }
      setSessionHearts(5);
      setMistakesThisLevel(0);
      setRunHeartBuys(0);
      setShowWinOverlay(false);
      setShowGameOverOverlay(false);
      setLevelStartTime(Date.now());
      setIsLevelCoinsDoubled(false);
      setHintUsedThisLevel(false);
    }
  }, [currentScreen, currentPlayingLevelId, activeChallengeDifficulty, activeChallengeLevelId, isPlayingEndless, profile.endlessLevel, gameBoardKey]);

  // Set up volume
  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    // Custom volume logic can connect to window global configs
    (window as any).gameVolume = vol;
  };

  const handleResetProgress = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const initialProfile = { 
      ...DEFAULT_PROFILE, 
      language: profile.language, // Keep current language
      lastDailyTasksDate: todayStr,
      hasPremiumPass: false, // RESET PREMIUM BATTLE PASS AS REQUESTED
      claimedSeasonPremiumRewards: [], // Reset premium rewards claimed list
      // Ensure all initial values are strictly reset
      coins: 0,
      gems: 0,
      seasonXp: 0,
      seasonLevel: 1,
      claimedSeasonRewards: [],
      unlockedAchievements: [],
      stats: {
        totalMistakes: 0,
        totalMoves: 0,
        levelsCompleted: 0,
        noMistakeLevels: 0,
        totalCoinsEarned: 0,
        totalGemsEarned: 0,
      }
    };
    setProfile(initialProfile);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialProfile));
    setCurrentScreen('menu');
  };

  // AD MOB SIMULATOR TICKER
  useEffect(() => {
    // Disable automatic countdown on native Android as full-screen native overlay is in control
    if (Capacitor.getPlatform() === 'android') return;

    let timerId: number;
    if (admobSim.type !== null && admobSim.timeLeft > 0) {
      timerId = window.setInterval(() => {
        setAdmobSim((prev) => ({
          ...prev,
          timeLeft: prev.timeLeft - 1,
          completed: prev.timeLeft - 1 <= 0,
        }));
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [admobSim.type, admobSim.timeLeft]);

  // Launch Yandex Mobile Ad
  const triggerAdMobSim = (
    type: 'rewarded' | 'interstitial', 
    rewardType?: 'hearts' | 'skip' | 'hint' | 'double_coins' | 'direct_coins',
    onCloseCallback?: () => void
  ) => {
    // Proactively initialize Yandex SDK
    AdsService.init();

    const isAndroid = Capacitor.getPlatform() === 'android';

    if (isAndroid) {
      // Native Android Yandex Ads presentation flow
      if (type === 'interstitial') {
        setAdmobSim({
          type: 'interstitial',
          timeLeft: 0,
          completed: true,
          rewardType,
          onCloseCallback
        });
        
        AdsService.showNativeInterstitial(
          () => {
            // Dismissed callback -> call closeAdMobSim success path
            setAdmobSim(prev => ({ ...prev, completed: true }));
            closeAdMobSim();
          },
          (err) => {
            console.error("Ad Failed: interstitial, error: ", err);
            closeAdMobSim();
          }
        );
      } else {
        // Rewarded native format
        setAdmobSim({
          type: 'rewarded',
          timeLeft: 3, // Loader display
          completed: false,
          rewardType,
          onCloseCallback
        });

        let earnedReward = false;
        AdsService.showNativeRewarded(
          () => {
            // Reward Granted Callback
            earnedReward = true;
          },
          () => {
            // Dismissed/Closed callback
            setAdmobSim(prev => ({ ...prev, completed: earnedReward }));
            closeAdMobSim();
          },
          (err) => {
            console.error("Ad Failed: rewarded, error: ", err);
            closeAdMobSim();
          }
        );
      }
    } else {
      // Standard beautiful Web Simulation countdown with 15s/5s for browser verification
      const initialTime = type === 'rewarded' ? 15 : 5;

      setAdmobSim({
        type,
        timeLeft: initialTime,
        completed: false,
        rewardType,
        onCloseCallback
      });

      if (type === 'interstitial') {
        AdsService.recordInterstitialShown();
      } else {
        console.log("Ad Shown: Rewarded (R-M-19471149-1) showing to player. Reward requires watching full 15s sequence.");
      }
    }
  };

  const closeAdMobSim = () => {
    const isSuccess = admobSim.completed;

    if (admobSim.type === 'rewarded') {
      if (isSuccess) {
        // Log reward granted
        console.log("Reward Granted: Rewarded (R-M-19471149-1) ad completed successfully!");
        
        playSound('score', profile.selectedSoundPack);
        const updated = { ...profile };

        if (!admobSim.rewardType || admobSim.rewardType === 'direct_coins') {
          // Configurable reward coins amount
          const rewardAmount = 100;
          updated.coins = (updated.coins || 0) + rewardAmount;
          if (!updated.stats.totalCoinsEarned) updated.stats.totalCoinsEarned = 0;
          updated.stats.totalCoinsEarned += rewardAmount;
          updateProfile(updated);
        } else if (admobSim.rewardType === 'hearts') {
          setSessionHearts((prev) => Math.min(prev + 1, profile.maxHearts));
          setShowGameOverOverlay(false);
        } else if (admobSim.rewardType === 'skip') {
          if (updated.level < 200) {
            updated.level += 1;
            updateProfile(updated);
            setCurrentScreen('menu');
          } else {
            setShowCampaignCompleteOverlay(true);
          }
        } else if (admobSim.rewardType === 'hint') {
          setHintTriggerCount((p) => p + 1);
          setHintUsedThisLevel(true);
          if (!updated.tasksProgress) updated.tasksProgress = {};
          updated.tasksProgress.hintsUsed = (updated.tasksProgress.hintsUsed || 0) + 1;
          updateProfile(updated);
        } else if (admobSim.rewardType === 'double_coins') {
          const rewardAmount = coinsWonThisLevel > 0 ? coinsWonThisLevel : 50;
          if (!isLevelCoinsDoubled) {
            updated.coins += rewardAmount;
            if (!updated.stats.totalCoinsEarned) updated.stats.totalCoinsEarned = 0;
            updated.stats.totalCoinsEarned += rewardAmount;
            updateProfile(updated);
            setIsLevelCoinsDoubled(true);
          }
        }
      } else {
        // Log ad closed without completion / skip action
        console.log("Ad Failed: Rewarded ad watched was skipped or closed before completion. No reward granted.");
      }
    }

    if (admobSim.onCloseCallback) {
      admobSim.onCloseCallback();
    }

    setAdmobSim({ type: null, timeLeft: 0, completed: false });
  };

  // PLAY GAME ACTIONS
  const handleMoveSuccess = (bonusCoins?: number, comboSize?: number) => {
    // Record stats
    const updated = { ...profile };
    updated.stats.totalMoves += 1;
    if (!updated.tasksProgress) updated.tasksProgress = {};
    updated.tasksProgress.movesMadeToday = (updated.tasksProgress.movesMadeToday || 0) + 1;
    
    // Reward bonus coins for chain reactions
    if (bonusCoins && bonusCoins > 0) {
      updated.coins += bonusCoins;
      if (!updated.stats.totalCoinsEarned) updated.stats.totalCoinsEarned = 0;
      updated.stats.totalCoinsEarned += bonusCoins;
      updated.tasksProgress.coinsEarnedToday = (updated.tasksProgress.coinsEarnedToday || 0) + bonusCoins;
    }

    if (comboSize && comboSize > 0) {
      updated.tasksProgress.combosMadeToday = (updated.tasksProgress.combosMadeToday || 0) + 1;
      updated.tasksProgress.totalCombosMade = (updated.tasksProgress.totalCombosMade || 0) + 1;
      updated.tasksProgress.maxComboSizeToday = Math.max(updated.tasksProgress.maxComboSizeToday || 0, comboSize);

      if (comboSize >= 3) {
        if (!updated.weeklyProgress) {
          updated.weeklyProgress = {
            levelsCompleted: 0,
            coinsEarned: 0,
            combosMade: 0,
            hardLevelsCompleted: 0,
            lastWeeklyReset: new Date().toISOString().split('T')[0],
            claimedChallenges: []
          };
        }
        updated.weeklyProgress.combosMade = (updated.weeklyProgress.combosMade || 0) + 1;
      }

      if (comboSize >= 5) {
        updated.tasksProgress.combosMadeX5 = (updated.tasksProgress.combosMadeX5 || 0) + 1;
      }
    }
    
    updateProfile(updated);
  };

  const handleUndoMove = (refundCoins: number, comboSize?: number) => {
    const updated = { ...profile };
    // Revert move count
    updated.stats.totalMoves = Math.max(0, updated.stats.totalMoves - 1);
    if (!updated.tasksProgress) updated.tasksProgress = {};
    updated.tasksProgress.movesMadeToday = Math.max(0, (updated.tasksProgress.movesMadeToday || 0) - 1);

    // Revert coins if any was added
    if (refundCoins > 0) {
      updated.coins = Math.max(0, updated.coins - refundCoins);
      if (updated.stats.totalCoinsEarned) {
        updated.stats.totalCoinsEarned = Math.max(0, updated.stats.totalCoinsEarned - refundCoins);
      }
      updated.tasksProgress.coinsEarnedToday = Math.max(0, (updated.tasksProgress.coinsEarnedToday || 0) * 1 - refundCoins);
    }

    if (comboSize && comboSize > 0) {
      updated.tasksProgress.combosMadeToday = Math.max(0, (updated.tasksProgress.combosMadeToday || 0) - 1);
      updated.tasksProgress.totalCombosMade = Math.max(0, (updated.tasksProgress.totalCombosMade || 0) - 1);
      
      if (comboSize >= 3 && updated.weeklyProgress) {
        updated.weeklyProgress.combosMade = Math.max(0, (updated.weeklyProgress.combosMade || 0) - 1);
      }
      if (comboSize >= 5) {
        updated.tasksProgress.combosMadeX5 = Math.max(0, (updated.tasksProgress.combosMadeX5 || 0) - 1);
      }
    }

    updateProfile(updated);
  };

  const handleMoveFailure = () => {
    setSessionHearts((prev) => {
      const next = prev - 1;
      const updated = { ...profile };
      updated.stats.totalMistakes += 1;

      if (next <= 0) {
        // Reset consecutive victory streak on level defeat
        updated.stats.winStreak = 0;
        playSound('lose', profile.selectedSoundPack);
        setShowGameOverOverlay(true);
      }
      updateProfile(updated);
      return next;
    });
    setMistakesThisLevel((m) => m + 1);
  };

  // Chest generation utility
  const triggerChestReward = (tier: 'bronze' | 'silver' | 'gold') => {
    playSound('score', profile.selectedSoundPack || 'classic');
    let coins = 0;
    let xp = 0;
    let gems = 0;
    let itemToUnlock: {type: string, value: string, name: string} | undefined = undefined;

    if (tier === 'bronze') {
      coins = Math.floor(Math.random() * 50) + 50; // 50-100
      xp = Math.floor(Math.random() * 20) + 30; // 30-50
      gems = Math.random() < 0.3 ? 1 : 0; // Small random premium chance
      // 10% item unlock chance
      if (Math.random() < 0.1) {
        itemToUnlock = { type: 'skin', value: 'pointer', name: 'Pointer Skin' };
      }
    } else if (tier === 'silver') {
      coins = Math.floor(Math.random() * 150) + 150; // 150-300
      xp = Math.floor(Math.random() * 50) + 50; // 50-100
      gems = Math.floor(Math.random() * 3) + 1; // 1-3 Gems flat
      // 25% item unlock chance
      if (Math.random() < 0.25) {
        itemToUnlock = { type: 'sound', value: 'retro', name: 'Retro Beats soundpack' };
      }
    } else {
      coins = Math.floor(Math.random() * 400) + 400; // 400-800
      xp = Math.floor(Math.random() * 150) + 100; // 100-250
      
      const isLegendary = Math.random() < 0.1; // 10% chance
      gems = isLegendary ? (Math.floor(Math.random() * 16) + 10) : (Math.floor(Math.random() * 3) + 3); // 10-25 or 3-5

      // 50% item unlock chance
      if (Math.random() < 0.5) {
        itemToUnlock = { type: 'theme', value: 'luxury', name: 'Luxury Gold theme' };
      }
    }

    setEarnedChest(tier);
    setChestRewards({ coins, xp, gems, unlockedItem: itemToUnlock });
  };

  const getBackgroundClass = (bgId: string | undefined): string => {
    if (!bgId) return '';
    switch (bgId) {
      case 'bg_slate': return 'bg-slate-900 text-white';
      case 'bg_cosmos': return 'bg-gradient-to-b from-indigo-950 via-slate-950 to-black text-white';
      case 'bg_matrix': return 'bg-gradient-to-b from-stone-950 via-slate-950 to-black text-emerald-400 font-mono';
      case 'bg_cafe': return 'bg-gradient-to-b from-amber-950/45 via-stone-900 to-amber-900/15 text-amber-100';
      case 'bg_grid': return 'bg-gradient-to-b from-slate-900 via-indigo-950 to-violet-900 text-cyan-300';
      case 'bg_meadow': return 'bg-gradient-to-br from-emerald-50 via-green-100 to-emerald-200 text-emerald-900';
      case 'bg_bamboo': return 'bg-gradient-to-br from-[#0c181c] via-[#05222d] to-black text-teal-200';
      case 'bg_parchment': return 'bg-gradient-to-b from-[#fdf6e2] via-[#f7ebd0] to-[#ecdcae] text-[#5c4033]';
      case 'bg_aurora': return 'bg-gradient-to-b from-teal-950 via-slate-900 to-[#020512] text-teal-300';
      case 'bg_lava_ash': return 'bg-gradient-to-b from-red-950 via-neutral-950 to-black text-red-200';
      default: return '';
    }
  };

  const isBgLight = () => {
    const theme = profile.selectedTheme;
    const bg = profile.selectedBackground;
    const isThemeLight = theme === 'classic' || theme === 'pastel';
    const isBgDefault = !bg || bg === 'bg_slate';
    const isBgCustomLight = bg === 'bg_meadow' || bg === 'bg_parchment';
    return (isThemeLight && isBgDefault) || isBgCustomLight;
  };

  const getUiStyleClass = (uiId: string | undefined): string => {
    const isLight = isBgLight();
    if (!uiId) return isLight ? 'rounded-2xl border-slate-200' : 'rounded-2xl border-slate-800 bg-slate-900/60';
    switch (uiId) {
      case 'ui_classic':
        return isLight ? 'rounded-2xl border-slate-200' : 'rounded-2xl border-slate-800/85 bg-slate-900/65 backdrop-blur-sm';
      case 'ui_sharp':
        return isLight ? 'rounded-none border-2 border-slate-700 font-mono shadow-none' : 'rounded-none border-2 border-zinc-100 font-mono shadow-none bg-zinc-900/80 backdrop-blur-sm';
      case 'ui_neumorph':
        return isLight ? 'rounded-3xl border border-slate-100/50 shadow-[6px_6px_12px_rgba(148,163,184,0.3),-6px_-6px_12px_rgba(255,255,255,0.85)]' : 'rounded-3xl border border-slate-800 bg-[#1e293b]/75 backdrop-blur-sm shadow-[6px_6px_12px_rgba(0,0,0,0.4),-6px_-6px_12px_rgba(255,255,255,0.03)]';
      case 'ui_chrome':
        return 'rounded-2xl border border-white/20 bg-white/5 backdrop-blur-md shadow-[inset_1px_1px_1px_rgba(255,255,255,0.2)]';
      case 'ui_golden_dust':
        return 'rounded-2xl border border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.15)]';
      case 'ui_retro_invader':
        return 'rounded-lg border-2 border-green-500/30 font-mono';
      case 'ui_minimal_slate':
        return isLight ? 'rounded-xl border border-slate-800/20' : 'rounded-xl border border-slate-800 bg-slate-900/70 backdrop-blur-sm';
      case 'ui_bio_slime':
        return 'rounded-2xl border border-lime-500/30';
      case 'ui_brass_punk':
        return 'rounded-2xl border-2 border-amber-800/40 text-amber-200 bg-stone-900/40';
      case 'ui_magma_melt':
        return 'rounded-3xl border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]';
      default:
        return isLight ? 'rounded-2xl border-slate-200' : 'rounded-2xl border-slate-800 bg-slate-900/60';
    }
  };

  const handleLevelComplete = () => {
    // Determine active difficulty mapping
    const curDiff = activeChallengeDifficulty || currentLevel?.difficulty || 'tutorial';
    
    // Core base Coin and XP payouts
    let baseAward = 5;
    let xpAward = 10;

    if (curDiff === 'medium') {
      baseAward = 7;
      xpAward = 15;
    } else if (curDiff === 'hard') {
      baseAward = 10;
      xpAward = 20;
    } else if (curDiff === 'expert') {
      baseAward = 15;
      xpAward = 30;
    }

    // Skill-based bonus points
    const noMistakeBonus = mistakesThisLevel === 0 ? 5 : 0;
    const perfectLevelBonus = (mistakesThisLevel === 0 && hintTriggerCount === 0) ? 10 : 0;
    
    // Fast Completion Check (< 25 seconds)
    const levelDurationSec = (Date.now() - levelStartTime) / 1000;
    const isFast = levelDurationSec < 25;
    const fastCompletionBonus = isFast ? 5 : 0;

    // Victory Streak Milestone (Every 5 wins gets +15 coins)
    const currentStreak = (profile.stats.winStreak || 0) + 1;
    const hasStreakMilestone = currentStreak > 0 && currentStreak % 5 === 0;
    const streakBonus = hasStreakMilestone ? 15 : 0;

    // Compile total rewards won this specific level
    const totalWon = baseAward + noMistakeBonus + perfectLevelBonus + fastCompletionBonus + streakBonus;

    setCoinsWonThisLevel(totalWon);
    setXpWonThisLevel(xpAward);

    const updated = { ...profile };
    updated.coins += totalWon;
    updated.playerXp = (updated.playerXp || 0) + xpAward;

    // 1. Premium Gems drop arbitrations: 5% chance of rolling a rare 1-2 gems prize!
    let randomGemDrop = 0;
    if (Math.random() < 0.05) {
      randomGemDrop = Math.random() < 0.8 ? 1 : 2;
      updated.gems = (updated.gems || 0) + randomGemDrop;
      if (!updated.stats.totalGemsEarned) updated.stats.totalGemsEarned = 0;
      updated.stats.totalGemsEarned += randomGemDrop;
    }
    setGemsWonThisLevelState(randomGemDrop);

    // 2. Battle Pass Season XP awards
    let seasonXpAward = 10;
    if (curDiff === 'medium') seasonXpAward = 15;
    else if (curDiff === 'hard') seasonXpAward = 20;
    else if (curDiff === 'expert') seasonXpAward = 30;

    setSeasonXpWonThisLevel(seasonXpAward);

    let sXp = (updated.seasonXp || 0) + seasonXpAward;
    let sLvl = updated.seasonLevel || 1;
    const SEASON_MAX_LEVEL = 10;
    const XP_PER_SEASON_LEVEL = 250;

    while (sXp >= XP_PER_SEASON_LEVEL && sLvl < SEASON_MAX_LEVEL) {
      sXp -= XP_PER_SEASON_LEVEL;
      sLvl += 1;
      playSound('unlock', updated.selectedSoundPack || 'classic');
    }
    updated.seasonXp = sXp;
    updated.seasonLevel = sLvl;

    // 3. Weekly Challenge milestones counters
    if (!updated.weeklyProgress) {
      updated.weeklyProgress = {
        levelsCompleted: 0,
        coinsEarned: 0,
        combosMade: 0,
        hardLevelsCompleted: 0,
        lastWeeklyReset: new Date().toISOString().split('T')[0],
        claimedChallenges: []
      };
    }
    updated.weeklyProgress.levelsCompleted = (updated.weeklyProgress.levelsCompleted || 0) + 1;
    updated.weeklyProgress.coinsEarned = (updated.weeklyProgress.coinsEarned || 0) + totalWon;
    if (curDiff === 'hard' || curDiff === 'expert') {
      updated.weeklyProgress.hardLevelsCompleted = (updated.weeklyProgress.hardLevelsCompleted || 0) + 1;
    }

    // Only progress main game layout of campaign levels if NOT a Daily challenge arena run, and only if clearing highest unlocked level up to length
    if (isPlayingEndless) {
      updated.endlessLevel = (updated.endlessLevel || 1) + 1;
      if (!updated.endlessStats) {
        updated.endlessStats = {
          levelsCompleted: 0,
          highestReached: 1,
          perfectClears: 0,
          lastPlayedDate: new Date().toISOString().split('T')[0]
        };
      }
      updated.endlessStats.levelsCompleted = (updated.endlessStats.levelsCompleted || 0) + 1;
      updated.endlessStats.highestReached = Math.max(updated.endlessStats.highestReached || 1, updated.endlessLevel);
      if (mistakesThisLevel === 0) {
        updated.endlessStats.perfectClears = (updated.endlessStats.perfectClears || 0) + 1;
      }
      updated.endlessStats.lastPlayedDate = new Date().toISOString().split('T')[0];

      // Save fingerprint in profile history to guarantee 100% endless level anti-repetition uniqueness
      if (currentLevel?.devAnalytics?.archetype) {
        const fpKey = `${currentLevel.devAnalytics.archetype}_${currentLevel.gridWidth}x${currentLevel.gridHeight}_${currentLevel.arrows.length}`;
        if (!updated.endlessHistory) updated.endlessHistory = [];
        if (!updated.endlessHistory.includes(fpKey)) {
          updated.endlessHistory = [...updated.endlessHistory, fpKey].slice(-100);
        }
      }
    } else if (activeChallengeDifficulty === null) {
      const activeLvlId = currentPlayingLevelId || profile.level;
      if (activeLvlId === profile.level && profile.level < CAMPAIGN_LEVELS.length) {
        updated.level += 1;
      }
    }
    
    updated.stats.levelsCompleted += 1;
    updated.stats.winStreak = currentStreak; // Increment victory streak

    if (!updated.stats.totalCoinsEarned) updated.stats.totalCoinsEarned = 0;
    updated.stats.totalCoinsEarned += totalWon;

    if (mistakesThisLevel === 0) {
      updated.stats.noMistakeLevels += 1;
    }

    // Daily progress increments
    if (!updated.tasksProgress) updated.tasksProgress = {};
    updated.tasksProgress.totalLevelsCompletedToday = (updated.tasksProgress.totalLevelsCompletedToday || 0) + 1;

    if (activeChallengeDifficulty === null) {
      updated.tasksProgress.normalLevelsCompleted = (updated.tasksProgress.normalLevelsCompleted || 0) + 1;
    } else {
      updated.tasksProgress.customArenasCompleted = (updated.tasksProgress.customArenasCompleted || 0) + 1;
      if (activeChallengeDifficulty === 'medium') {
        updated.tasksProgress.mediumArenasCompleted = (updated.tasksProgress.mediumArenasCompleted || 0) + 1;
      } else if (activeChallengeDifficulty === 'hard') {
        updated.tasksProgress.hardArenasCompleted = (updated.tasksProgress.hardArenasCompleted || 0) + 1;
      }
    }

    // Record total hard levels completed for hard tasks
    if (curDiff === 'hard' || curDiff === 'expert') {
      updated.tasksProgress.hardLevelsCompletedToday = (updated.tasksProgress.hardLevelsCompletedToday || 0) + 1;
    }

    updated.tasksProgress.coinsEarnedToday = (updated.tasksProgress.coinsEarnedToday || 0) + totalWon;

    if (mistakesThisLevel === 0) {
      updated.tasksProgress.perfectLevelsCompleted = (updated.tasksProgress.perfectLevelsCompleted || 0) + 1;
      if (curDiff === 'expert') {
        updated.tasksProgress.expertPerfectCompleted = (updated.tasksProgress.expertPerfectCompleted || 0) + 1;
      }
    }

    // Execute save profile (updates level thresholds and triggers alert popup if true)
    updateProfile(updated);

    // Progression Chest check (Bronze = 10 comps, Silver = 25 comps, Gold = 50 comps)
    const runGoal = updated.stats.levelsCompleted;
    let foundChestToken = false;
    if (runGoal > 0) {
      if (runGoal % 50 === 0) {
        triggerChestReward('gold');
        foundChestToken = true;
      } else if (runGoal % 25 === 0) {
        triggerChestReward('silver');
        foundChestToken = true;
      } else if (runGoal % 10 === 0) {
        triggerChestReward('bronze');
        foundChestToken = true;
      }
    }

    setShowWinOverlay(true);

    // Play AdMob Simulator with tuned frequency and level-gate
    const activeLvlId = currentPlayingLevelId || updated.level;
    const isPremium = updated.noAds || updated.hasPremiumPass;
    if (activeLvlId >= 21 && !isPremium) {
      // Much lower frequency for new players to protect retention (runGoal % 15 instead of 8)
      const frequency = activeLvlId <= 50 ? 15 : (activeLvlId <= 100 ? 12 : 8);
      if (runGoal > 0 && runGoal % frequency === 0) {
        setTimeout(() => {
          triggerAdMobSim('interstitial');
        }, 1200);
      }
    }
  };

  const playCustomChallenge = (difficulty: 'easy' | 'medium' | 'hard') => {
    // Keep high difficulties locked until user completes relevant sections of the campaign
    if (difficulty === 'medium' && (profile.level || 1) < 21) return;
    if (difficulty === 'hard' && (profile.level || 1) < 66) return;

    // Instantly generate and start play of a customized challenge arena!
    playSound('tap', profile.selectedSoundPack);

    setActiveChallengeDifficulty(difficulty);

    // Dynamic clean random seed for unique layout procedurals
    const randomLevelId = Math.floor(Math.random() * 50000) + 2000;
    setActiveChallengeLevelId(randomLevelId);

    const fakeLvlLvl = generateLevel(randomLevelId, undefined, difficulty);
    setCurrentLevel(fakeLvlLvl);

    setSessionHearts(5);
    setMistakesThisLevel(0);
    setShowWinOverlay(false);
    setShowGameOverOverlay(false);
    setCurrentScreen('play');
  };

  // BACKGROUND GRADIENT MANAGER BASED ON ACTIVE THEME
  const getAppStyleTheme = (currentTheme: GameTheme, selectedBg?: string) => {
    if (selectedBg && selectedBg !== 'bg_slate') {
      return getBackgroundClass(selectedBg);
    }
    switch (currentTheme) {
      case 'neon':
        return 'bg-gradient-to-b from-indigo-950 via-zinc-950 to-purple-950 text-white selection:bg-purple-500';
      case 'luxury':
        return 'bg-gradient-to-b from-stone-900 via-stone-950 to-amber-950 text-amber-100 selection:bg-amber-600';
      case 'forest':
        return 'bg-gradient-to-b from-emerald-950 via-slate-950 to-teal-950 text-teal-100';
      case 'ice':
        return 'bg-gradient-to-b from-sky-950 via-slate-950 to-indigo-950 text-sky-100';
      case 'lava':
        return 'bg-gradient-to-b from-stone-950 via-neutral-950 to-red-950 text-red-100';
      case 'cyberpunk':
        return 'bg-gradient-to-b from-indigo-950 via-zinc-950 to-fuchsia-950 text-fuchsia-100';
      case 'galaxy':
        return 'bg-gradient-to-b from-zinc-950 via-slate-950 to-indigo-950 text-violet-100';
      case 'pastel':
        return 'bg-gradient-to-b from-rose-100 via-pink-100 to-indigo-200 text-indigo-900 selection:bg-pink-200';
      case 'steampunk':
        return 'bg-gradient-to-b from-[#2d1a0c] via-stone-900 to-[#1e1108] text-amber-200';
      case 'terminal':
        return 'bg-gradient-to-b from-black via-zinc-950 to-zinc-900 text-green-400 font-mono';
      case 'royal':
        return 'bg-gradient-to-b from-purple-950 via-zinc-950 to-slate-950 text-purple-200';
      case 'autumn':
        return 'bg-gradient-to-b from-[#3a1a05] via-neutral-950 to-[#230f02] text-orange-200';
      case 'desert':
        return 'bg-gradient-to-b from-[#1c2c30] via-slate-950 to-[#0e1618] text-teal-200';
      case 'candy':
        return 'bg-gradient-to-b from-pink-500/20 via-rose-950/40 to-indigo-950/20 text-pink-100';
      case 'ocean':
        return 'bg-gradient-to-b from-sky-950 via-blue-950 to-indigo-950 text-sky-200';
      case 'haunted':
        return 'bg-gradient-to-b from-violet-950 via-zinc-950 to-stone-950 text-violet-300';
      case 'ancient':
        return 'bg-gradient-to-b from-slate-900 via-stone-900 to-[#121c21] text-teal-300';
      case 'chalkboard':
        return 'bg-zinc-900 text-stone-100 border-2 border-stone-800';
      case 'vaporwave':
        return 'bg-gradient-to-b from-fuchsia-950 via-purple-950 to-cyan-950 text-pink-300';
      case 'classic':
      default:
        return 'bg-gradient-to-b from-indigo-50 via-slate-50 to-slate-100 text-slate-800 selection:bg-indigo-200';
    }
  };

  const getSubMenuButtonStyle = (theme: GameTheme) => {
    if (profile.selectedUiStyle && profile.selectedUiStyle !== 'ui_classic') {
      const uiStyle = getUiStyle(profile.selectedUiStyle, isBgLight());
      return `p-4 h-full ${uiStyle.card} hover:${uiStyle.cardHover} ${uiStyle.textPrimary} flex flex-col items-center justify-center text-center gap-1.5 transition active:scale-97 cursor-pointer border ${uiStyle.cornerRadius}`;
    }
    switch (theme) {
      case 'neon':
        return 'p-4 bg-violet-950/40 hover:bg-violet-900/50 backdrop-blur-md border border-violet-500/40 text-cyan-400 rounded-2xl flex flex-col items-center text-center gap-1.5 shadow-[0_0_10px_rgba(168,85,247,0.15)] transition active:scale-97 cursor-pointer';
      case 'luxury':
        return 'p-4 bg-stone-900/60 hover:bg-stone-900/80 backdrop-blur-md border border-amber-500/30 text-amber-300 rounded-2xl flex flex-col items-center text-center gap-1.5 shadow-[0_0_10px_rgba(245,158,11,0.08)] transition active:scale-97 cursor-pointer';
      case 'forest':
        return 'p-4 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/35 text-emerald-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'ice':
        return 'p-4 bg-sky-950/40 hover:bg-sky-900/50 border border-sky-500/35 text-sky-200 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'lava':
        return 'p-4 bg-stone-900/80 hover:bg-stone-900/90 border border-red-500/35 text-red-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'cyberpunk':
        return 'p-4 bg-purple-950/50 hover:bg-purple-900/60 border border-fuchsia-500/40 text-fuchsia-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'galaxy':
        return 'p-4 bg-slate-950/50 hover:bg-indigo-950/50 border border-indigo-500/35 text-violet-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'pastel':
        return 'p-4 bg-white/60 hover:bg-pink-100/80 border border-pink-200 text-pink-800 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'steampunk':
        return 'p-4 bg-amber-950/20 hover:bg-stone-800 border border-amber-800/40 text-amber-200 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'terminal':
        return 'p-4 bg-black hover:bg-zinc-950 border border-green-500/30 text-green-400 font-mono rounded-lg flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'royal':
        return 'p-4 bg-indigo-950/45 hover:bg-indigo-900/50 border border-purple-500/30 text-purple-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'autumn':
        return 'p-4 bg-amber-950/30 hover:bg-amber-900/35 border border-orange-500/30 text-orange-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'desert':
        return 'p-4 bg-stone-900/40 hover:bg-[#121c21] border border-teal-500/30 text-teal-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'candy':
        return 'p-4 bg-pink-500/10 hover:bg-pink-500/15 border border-pink-400/35 text-pink-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'ocean':
        return 'p-4 bg-sky-950/50 hover:bg-sky-900/50 border border-sky-400/35 text-sky-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'haunted':
        return 'p-4 bg-violet-950/20 hover:bg-violet-950/30 border border-violet-500/30 text-violet-400 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'ancient':
        return 'p-4 bg-stone-900/40 hover:bg-stone-800 border border-stone-700/40 text-teal-400 rounded-xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'chalkboard':
        return 'p-4 bg-zinc-800/80 hover:bg-zinc-800 border border-stone-600/30 text-white rounded-lg flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'vaporwave':
        return 'p-4 bg-pink-950/25 hover:bg-pink-900/30 border border-cyan-400/40 text-pink-300 rounded-2xl flex flex-col items-center text-center gap-1.5 transition active:scale-97 cursor-pointer';
      case 'classic':
      default:
        return 'p-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl flex flex-col items-center text-center gap-1.5 shadow-sm transition active:scale-97 cursor-pointer';
    }
  };

  const uiStyle = getUiStyle(profile.selectedUiStyle, isBgLight());
  const uiFontClass = uiStyle.wrapper.includes('font-mono') ? 'font-mono' : 'font-sans';

  return (
    <div className={`min-h-screen w-full flex items-center justify-center p-0 md:p-6 bg-slate-900 overflow-hidden`}>
      {/* Mobile Device simulated housing card container */}
      <div 
        onPointerDownCapture={handleScreenPointerDown}
        className={`w-full max-w-md h-screen md:h-[820px] md:rounded-[40px] md:shadow-2xl overflow-hidden relative flex flex-col tracking-tight select-none transition-all duration-300 md:border-8 md:border-slate-800 ${uiFontClass} ${getAppStyleTheme(profile.selectedTheme, profile.selectedBackground)}`}
      >
        {/* Visual Tap Markers and Ripple Overlay */}
        <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
          <AnimatePresence>
            {screenTaps.map((tap) => {
              const isLight = isProfileBgLight(profile);
              return (
                <div
                  key={tap.id}
                  className="absolute pointer-events-none"
                  style={{ left: tap.x, top: tap.y }}
                >
                  {/* Central Core Dot */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0.9 }}
                    animate={{ scale: 1, opacity: 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className={`w-3.5 h-3.5 rounded-full absolute -translate-x-1/2 -translate-y-1/2 shadow-[0_0_4px_rgba(0,0,0,0.15)] ${isLight ? "bg-slate-700/80" : "bg-white"}`}
                  />
                  {/* Outer Wave 1 */}
                  <motion.div
                    initial={{ scale: 0.1, opacity: 0.8 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    transition={{ duration: 0.42, ease: "easeOut" }}
                    className={`w-8 h-8 rounded-full border-2 absolute -translate-x-1/2 -translate-y-1/2 ${isLight ? "border-slate-650/50 shadow-[0_0_6px_rgba(51,65,85,0.2)]" : "border-white/60 shadow-[0_0_6px_rgba(255,255,255,0.3)]"}`}
                  />
                  {/* Outer Wave 2 */}
                  <motion.div
                    initial={{ scale: 0.1, opacity: 0.5 }}
                    animate={{ scale: 3.5, opacity: 0 }}
                    transition={{ duration: 0.52, ease: "easeOut" }}
                    className={`w-8 h-8 rounded-full border absolute -translate-x-1/2 -translate-y-1/2 ${isLight ? "border-slate-500/25" : "border-white/30"}`}
                  />
                </div>
              );
            })}
          </AnimatePresence>
        </div>
        
        {/* Dynamic header navbar */}
        <div className="flex justify-between items-center px-5 py-4 z-20">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('shop'); }}
                className={`flex items-center gap-1 shadow-sm px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer transition-all duration-200 active:scale-95 focus:outline-none focus-visible:outline-none ${
                  profile.selectedUiStyle === 'ui_neumorph'
                    ? 'bg-[#e2e8f0] text-slate-800 shadow-[2px_2px_4px_rgba(163,177,198,0.4),-2px_-2px_4px_rgba(255,255,255,0.85)] hover:shadow-[inset_1px_1px_3px_rgba(163,177,198,0.45),inset_-1px_-1px_3px_rgba(255,255,255,0.8)] border border-slate-100/30'
                    : isBgLight()
                      ? 'bg-slate-100/85 hover:bg-slate-200/90 border border-slate-300 text-slate-800 shadow-[0_1px_2.5px_rgba(0,0,0,0.06)]'
                      : 'bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/20 text-white'
                }`}
                title={profile.language === 'ru' ? 'Открыть магазин для покупки монет' : 'Open Shop to purchase coins'}
              >
                <span className="text-amber-500 animate-pulse">🪙</span>
                <span className="font-mono tracking-tight">{profile.coins}</span>
              </button>
              <button
                onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('shop'); }}
                className={`flex items-center gap-1 shadow-sm px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer transition-all duration-200 active:scale-95 focus:outline-none focus-visible:outline-none ${
                  profile.selectedUiStyle === 'ui_neumorph'
                    ? 'bg-[#e2e8f0] text-slate-800 shadow-[2px_2px_4px_rgba(163,177,198,0.4),-2px_-2px_4px_rgba(255,255,255,0.85)] hover:shadow-[inset_1px_1px_3px_rgba(163,177,198,0.45),inset_-1px_-1px_3px_rgba(255,255,255,0.8)] border border-slate-100/30'
                    : isBgLight()
                      ? 'bg-slate-100/85 hover:bg-slate-200/90 border border-slate-300 text-slate-800 shadow-[0_1px_2.5px_rgba(0,0,0,0.06)]'
                      : 'bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/20 text-white'
                }`}
                title={profile.language === 'ru' ? 'Открыть магазин косметики' : 'Open Cosmetic Shop'}
              >
                <span className="text-emerald-400">💎</span>
                <span className="font-mono tracking-tight">{profile.gems || 0}</span>
              </button>
            </div>

            <div className="flex-1" />

            {/* Right Controls: Prominent Theme-Aware Sound Button with matching design */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => { playSound('tap', profile.selectedSoundPack); setShowHelpModal(true); }}
                className={`w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200 active:scale-90 shadow-sm border focus:outline-none focus-visible:outline-none ${
                  profile.selectedUiStyle === 'ui_neumorph'
                    ? 'bg-[#e2e8f0] text-slate-700 shadow-[2px_2px_4px_rgba(163,177,198,0.4),-2px_-2px_4px_rgba(255,255,255,0.85)] hover:shadow-[inset_1px_1px_3px_rgba(163,177,198,0.45),inset_-1px_-1px_3px_rgba(255,255,255,0.8)] border border-slate-100/30'
                    : isBgLight()
                      ? 'bg-slate-100/85 hover:bg-slate-200/90 border-slate-300 text-slate-700 shadow-[0_1px_2.5px_rgba(0,0,0,0.06)]'
                      : 'bg-white/10 border-white/15 hover:bg-white/20 backdrop-blur-sm text-white'
                }`}
                title={profile.language === 'ru' ? "Руководство к игре" : "Game Manual"}
              >
                <HelpCircle className="w-4.5 h-4.5 text-current" />
              </button>

              <button
                onClick={toggleMuted}
                className={`w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200 active:scale-90 shadow-sm border focus:outline-none focus-visible:outline-none ${
                  profile.selectedUiStyle === 'ui_neumorph'
                    ? 'bg-[#e2e8f0] text-slate-700 shadow-[2px_2px_4px_rgba(163,177,198,0.4),-2px_-2px_4px_rgba(255,255,255,0.85)] hover:shadow-[inset_1px_1px_3px_rgba(163,177,198,0.45),inset_-1px_-1px_3px_rgba(255,255,255,0.8)] border border-slate-100/30'
                    : isBgLight()
                      ? 'bg-slate-100/85 hover:bg-slate-200/90 border-slate-300 text-slate-700 shadow-[0_1px_2.5px_rgba(0,0,0,0.06)]'
                      : 'bg-white/10 border-white/15 hover:bg-white/20 backdrop-blur-sm text-white'
                }`}
                title={muted ? (profile.language === 'ru' ? "Включить звук" : "Unmute Sound") : (profile.language === 'ru' ? "Выключить звук" : "Mute Sound")}
              >
                {muted ? (
                  <svg className="w-4 h-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6L4.5 9H1.5v6h3l4.5 3.75V5.25z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                  </svg>
                )}
              </button>

              <button
                onClick={() => { playSound('tap', profile.selectedSoundPack); setShowGiftModal(true); }}
                className="w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200 hover:scale-110 active:scale-95 bg-rose-600 border border-rose-500 text-white shadow-[0_0_12px_rgba(244,63,94,0.7)] animate-bounce shrink-0 focus:outline-none focus-visible:outline-none"
                style={{ animationDuration: '2s' }}
                title={profile.language === 'ru' ? "Бесплатные подарки (AdMob)" : "Free Gifts (AdMob)"}
              >
                <Gift className="w-4.5 h-4.5 text-white" />
              </button>

              <button
                onClick={() => {
                  playSound('tap', profile.selectedSoundPack);
                  openSettings();
                }}
                className={`w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200 active:scale-90 shadow-sm border focus:outline-none focus-visible:outline-none ${
                  profile.selectedUiStyle === 'ui_neumorph'
                    ? 'bg-[#e2e8f0] text-slate-700 shadow-[2px_2px_4px_rgba(163,177,198,0.4),-2px_-2px_4px_rgba(255,255,255,0.85)] hover:shadow-[inset_1px_1px_3px_rgba(163,177,198,0.45),inset_-1px_-1px_3px_rgba(255,255,255,0.8)] border border-slate-100/30'
                    : isBgLight()
                      ? 'bg-slate-100/85 hover:bg-slate-200/90 border-slate-300 text-slate-700 shadow-[0_1px_2.5px_rgba(0,0,0,0.06)]'
                      : 'bg-white/10 border-white/15 hover:bg-white/20 backdrop-blur-sm text-white'
                }`}
                title={profile.language === 'ru' ? "Настройки игры" : "Game Settings"}
              >
                <Settings className="w-4 h-4 text-current" />
              </button>
            </div>
          </div>

        {/* SCREEN ORCHESTRATION LAYER */}
        <div className="flex-1 w-full z-10 overflow-hidden flex flex-col">
          {currentScreen === 'menu' && (
            <div className="flex-1 flex flex-col justify-between p-6 overflow-y-auto">
              
              {/* Launcher/Vibe Area */}
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 my-2">
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300 overflow-hidden relative ${
                  profile.selectedUiStyle !== 'ui_classic'
                    ? `${uiStyle.card} border-2`
                    : (profile.selectedTheme === 'neon'
                      ? 'bg-zinc-950/40 border border-fuchsia-500/20 text-fuchsia-400 shadow-[0_0_15px_rgba(244,63,94,0.08)]'
                      : profile.selectedTheme === 'luxury'
                        ? 'bg-stone-950/40 border border-amber-500/20 text-amber-400'
                        : isBgLight()
                          ? 'bg-slate-100/80 border border-slate-200/80 text-indigo-600'
                          : 'bg-white/5 backdrop-blur-xs border border-white/10 text-white')
                }`}>
                  {/* Style block for high-accuracy CSS keyframe execution */}
                  <style>{`
                    @keyframes single-arrow-loop {
                      0% {
                        transform: translateX(-65px);
                        opacity: 0;
                      }
                      8% {
                        opacity: 0.1;
                      }
                      35% {
                        transform: translateX(0px);
                        opacity: 1;
                      }
                      65% {
                        transform: translateX(0px);
                        opacity: 1;
                      }
                      92% {
                        opacity: 0.1;
                      }
                      100% {
                        transform: translateX(65px);
                        opacity: 0;
                      }
                    }

                    .anim-single-arrow {
                      animation: single-arrow-loop 2.2s ease-in-out infinite;
                      transform-origin: center;
                    }
                  `}</style>

                  {/* Highly polished, minimalist, and adaptive monochrome single-arrow puzzle logo */}
                  <svg className="w-12 h-12" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Smooth custom horizontal escaping arrow */}
                    <g className="anim-single-arrow">
                      {/* Arrow Shaft */}
                      <path d="M 16 32 L 48 32" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                      {/* Arrow Head */}
                      <path d="M 40 24 L 48 32 L 40 40" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  </svg>
                </div>
                <div>
                  <h1 className={`text-2xl font-black uppercase tracking-tight ${
                    isBgLight() ? 'text-slate-950' : 'text-white'
                  }`}>{t('appName', profile.language || 'ru')}</h1>
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${
                    isBgLight() ? 'text-slate-600' : 'text-slate-300'
                  } mt-0.5`}>
                    {t('appSubtitle', profile.language || 'ru')}
                  </p>
                  
                  {/* Account level progress indicator pill */}
                  <div className={`mt-2.5 inline-flex items-center gap-1.5 ${
                    isBgLight()
                      ? 'bg-slate-200/60 border border-slate-300 text-slate-800 animate-none'
                      : 'bg-white/10 border border-white/10 text-white backdrop-blur-xs'
                  } px-3 py-1 rounded-full text-[10px] font-black font-mono tracking-wider`}>
                    ⭐ LVL {profile.playerLevel || 1} • {profile.playerXp || 0}/{100 + ((profile.playerLevel || 1) - 1) * 50} XP
                  </div>
                </div>
              </div>

              {/* Navigation grids */}
              <div className="space-y-3.5 w-full mt-4">
                {/* Dual Primary Navigation Buttons */}
                <div className="grid grid-cols-2 gap-3 w-full">
                  {/* Primary Campaign Button - Opens level map */}
                  <button
                    onClick={() => {
                      playSound('tap', profile.selectedSoundPack);
                      setCurrentScreen('levels');
                    }}
                    className={`py-3.5 font-black text-sm uppercase tracking-widest text-center shadow-md transition active:scale-97 border-b-4 focus:outline-none focus-visible:outline-none cursor-pointer ${uiStyle.cornerRadius} ${
                      profile.selectedUiStyle !== 'ui_classic'
                        ? `${uiStyle.btnPrimary} border`
                        : (profile.selectedTheme === 'neon'
                          ? 'bg-gradient-to-r from-pink-500 to-indigo-600 text-white border-pink-700 hover:from-pink-600 hover:to-indigo-700'
                          : profile.selectedTheme === 'luxury'
                            ? 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-600 text-stone-900 border-amber-800 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                            : 'bg-indigo-600 text-white border-indigo-800 hover:bg-indigo-700')
                    }`}
                  >
                    <span className="text-lg">▶</span>
                    <br />
                    <span>{profile.language === 'ru' ? 'КАМПАНИЯ' : 'CAMPAIGN'}</span>
                  </button>

                  {/* Endless Mode Button - Launches endless gameplay directly */}
                  <button
                    onClick={() => {
                      playSound('tap', profile.selectedSoundPack);
                      setIsPlayingEndless(true);
                      setCurrentScreen('play');
                    }}
                    className={`py-3.5 font-black text-sm uppercase tracking-widest text-center shadow-md transition active:scale-97 border-b-4 focus:outline-none focus-visible:outline-none cursor-pointer ${uiStyle.cornerRadius} ${
                      profile.selectedUiStyle !== 'ui_classic'
                        ? 'bg-slate-800 text-slate-200 border-slate-900 hover:bg-slate-700 border'
                        : (profile.selectedTheme === 'neon'
                          ? 'bg-purple-950/80 text-purple-200 border-purple-900 hover:bg-purple-900/80'
                          : profile.selectedTheme === 'luxury'
                            ? 'bg-stone-900 text-amber-500 border-stone-950 hover:bg-stone-800 shadow-[0_0_10px_rgba(0,0,0,0.3)] border'
                            : 'bg-slate-700 text-white border-slate-900 hover:bg-slate-600')
                    }`}
                  >
                    <span className="text-lg">♾️</span>
                    <br />
                    <span>{profile.language === 'ru' ? 'БЕСКОНЕЧНЫЙ' : 'ENDLESS'}</span>
                  </button>
                </div>

                {/* Seasonal Battle Pass Bento Card */}
                <button
                  onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('season'); }}
                  className="w-full p-4 bg-gradient-to-tr from-indigo-950/90 via-slate-950 to-indigo-950/95 border border-indigo-500/25 rounded-2xl text-left shadow-lg flex justify-between items-center transition hover:border-indigo-400/40 active:scale-97 cursor-pointer relative overflow-hidden"
                >
                  {checkSeasonNotifications(profile) && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-gradient-to-r from-amber-500 via-rose-500 to-red-500 text-[8px] xs:text-[9px] font-black text-white px-2 py-0.5 rounded-full animate-pulse uppercase tracking-wider shadow">
                      <span>🎁</span> {profile.language === 'ru' ? 'ЗАБРАТЬ НАГРАДУ' : 'CLAIM REWARD'}
                    </div>
                  )}
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-fuchsia-400 font-extrabold uppercase tracking-widest block">
                      {profile.language === 'ru' ? 'СЕЗОННЫЙ ПРОПУСК' : 'VIBRANT PASS S1'}
                    </span>
                    <h3 className="text-sm font-black text-white uppercase tracking-tight">
                      {profile.language === 'ru' ? 'Путь к Совершенству' : 'Path of Perfection'}
                    </h3>
                    <p className="text-[10px] text-indigo-300 font-mono font-bold mt-0.5">
                      {profile.language === 'ru' ? `Уровень ${profile.seasonLevel || 1} • ${profile.seasonXp || 0}/250 XP` : `Tier ${profile.seasonLevel || 1} • ${profile.seasonXp || 0}/250 XP`}
                    </p>
                  </div>
                  <span className="text-3xl animate-bounce">⭐</span>
                </button>



                {/* Sub Menu Categories - Grid of 6 Bento buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('daily'); }}
                    className={`${getSubMenuButtonStyle(profile.selectedTheme)} focus:outline-none focus-visible:outline-none relative`}
                  >
                    {checkDailyNotifications(profile) && (
                      <span className="absolute top-2 right-2 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500 border border-slate-900 shadow"></span>
                      </span>
                    )}
                    <span className="text-lg">📆</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-current">{t('dailiesTasks', profile.language || 'ru')}</span>
                  </button>

                  <button
                    onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('shop'); }}
                    className={`${getSubMenuButtonStyle(profile.selectedTheme)} focus:outline-none focus-visible:outline-none relative`}
                  >
                    {checkShopNotifications(profile) && (
                      <span className="absolute top-2 right-2 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500 border border-slate-900 shadow"></span>
                      </span>
                    )}
                    <span className="text-lg">🛒</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-current">{t('cosmeticsShop', profile.language || 'ru')}</span>
                  </button>

                  <button
                    onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('weekly'); }}
                    className={`${getSubMenuButtonStyle(profile.selectedTheme)} focus:outline-none focus-visible:outline-none relative`}
                  >
                    {checkWeeklyNotifications(profile) && (
                      <span className="absolute top-2 right-2 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500 border border-slate-900 shadow"></span>
                      </span>
                    )}
                    <span className="text-lg">⏰</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-current">{profile.language === 'ru' ? 'Недельные' : 'Weekly Goals'}</span>
                  </button>

                  <button
                    onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('collections'); }}
                    className={`${getSubMenuButtonStyle(profile.selectedTheme)} focus:outline-none focus-visible:outline-none relative`}
                  >
                    {checkCollectionsNotifications(profile) && (
                      <span className="absolute top-2 right-2 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-violet-500 border border-slate-900 shadow"></span>
                      </span>
                    )}
                    <span className="text-lg">📑</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-current">{profile.language === 'ru' ? 'Альбом' : 'Collection Book'}</span>
                  </button>

                  <button
                    onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('achievements'); }}
                    className={`${getSubMenuButtonStyle(profile.selectedTheme)} focus:outline-none focus-visible:outline-none relative`}
                  >
                    {checkAchievementsNotifications(profile) && (
                      <span className="absolute top-2 right-2 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-slate-900 shadow"></span>
                      </span>
                    )}
                    <span className="text-lg">🏅</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-current">{t('trophies', profile.language || 'ru')}</span>
                  </button>

                  <button
                    onClick={() => { playSound('tap', profile.selectedSoundPack); setCurrentScreen('settings'); }}
                    className={`${getSubMenuButtonStyle(profile.selectedTheme)} focus:outline-none focus-visible:outline-none`}
                  >
                    <span className="text-lg">⚙️</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-current">{t('settings', profile.language || 'ru')}</span>
                  </button>
                </div>

                {/* Yandex Native Ad Placement - Main Menu Only */}
                {!profile.noAds && (
                  <YandexAdWidget type="native" className="mt-5 shrink-0" />
                )}
              </div>
            </div>
          )}

          {currentScreen === 'levels' && (
            <div className="flex-1 flex flex-col overflow-hidden select-none relative h-full">
              {/* Header (Matching style of CosmeticShop header) */}
              <div className={`sticky top-0 z-30 flex justify-between items-center px-4 py-4 border-b shrink-0 ${uiStyle.headerBg} backdrop-blur-md`}>
                <button
                  onClick={() => {
                    playSound('tap', profile.selectedSoundPack);
                    setCurrentScreen('menu');
                  }}
                  className="p-1.5 rounded-full transition focus:outline-none focus-visible:outline-none hover:bg-black/10"
                >
                  <svg className={`w-5 h-5 ${uiStyle.textPrimary}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h1 className={`text-base font-black uppercase tracking-wider ${uiStyle.textPrimary}`}>
                  {profile.language === 'ru' ? 'Выбор Уровня' : 'Level Selection'}
                </h1>
                
                {/* Dev test unlock all button */}
                <button
                  onClick={() => {
                    playSound('unlock', profile.selectedSoundPack);
                    const updated: UserProfile = { 
                      ...profile, 
                      level: CAMPAIGN_LEVELS.length,
                      coins: Math.max(profile.coins, 100000),
                      gems: Math.max(profile.gems, 2500),
                      levelSkips: Math.max(profile.levelSkips || 0, 10)
                    };
                    setProfile(updated);
                    try {
                      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
                    } catch (e) {
                      console.error("Failed to persist save state:", e);
                    }
                  }}
                  className="px-2.5 py-1 text-[10px] sm:text-xs font-black uppercase text-amber-500 hover:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/50 rounded-xl transition duration-200 active:scale-95 cursor-pointer flex items-center gap-1 shadow-xs"
                >
                  <span>🔓</span>
                  <span>{profile.language === 'ru' ? 'Открыть всё' : 'Unlock All'}</span>
                </button>
              </div>

              {/* Scrollable list/grid container */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                {/* Chapters Carousel horizontal scroll */}
                <div className="space-y-2">
                  <p className={`text-[9px] font-extrabold uppercase tracking-widest ${uiStyle.textSecondary}`}>
                    {profile.language === 'ru' ? 'Главы и Категории' : 'Chapters & Categories'}
                  </p>
                  <div className="flex gap-3 overflow-x-auto pb-3.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent snap-x snap-mandatory">
                    {CHAPTERS.map((ch) => {
                      const effectiveChapterId = selectedChapterId !== null ? selectedChapterId : getActiveChapterId(profile.level);
                      const isChActive = effectiveChapterId === ch.id;
                      
                      // Calculate completed levels inside this chapter
                      let compCount = 0;
                      const chSize = ch.range[1] - ch.range[0] + 1;
                      for (let i = ch.range[0]; i <= ch.range[1]; i++) {
                        if (i < profile.level) compCount++;
                      }
                      const isChLocked = profile.level < ch.range[0];
                      const lightBg = isBgLight();

                      return (
                        <button
                          key={ch.id}
                          disabled={isChLocked}
                          onClick={() => {
                            playSound('tap', profile.selectedSoundPack);
                            setSelectedChapterId(ch.id);
                          }}
                          className={`snap-start p-3.5 sm:p-4 border rounded-2xl text-left flex flex-col shrink-0 w-[165px] sm:w-[195px] h-[135px] sm:h-[145px] justify-between transition-all duration-200 relative select-none ${
                            isChLocked 
                              ? (lightBg ? 'border-slate-200 bg-slate-100/70 text-slate-400 cursor-not-allowed' : 'border-slate-850/60 bg-slate-950/20 text-slate-500 opacity-60 cursor-not-allowed')
                              : isChActive
                                ? 'border-transparent bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white shadow-lg shadow-indigo-500/15 ring-4 ring-indigo-500/25 cursor-pointer transform scale-[1.03] z-10'
                                : (lightBg ? 'border-slate-200 bg-gradient-to-br from-white to-slate-50 hover:border-slate-300 text-slate-800 shadow-sm cursor-pointer transform hover:scale-[1.01]' : 'border-slate-800 bg-slate-900/45 hover:border-slate-700/80 text-slate-300 cursor-pointer transform hover:scale-[1.01]')
                          }`}
                        >
                          <div className="w-full">
                            <div className="flex justify-between items-center w-full">
                              <div className="flex gap-2 items-center">
                                <span className="text-base">{ch.icon}</span>
                                <span className={`text-[9px] font-black tracking-widest uppercase ${isChActive ? 'text-indigo-200' : isChLocked ? (lightBg ? 'text-slate-400' : 'text-slate-550') : (lightBg ? 'text-indigo-600' : 'text-indigo-400')}`}>
                                  {profile.language === 'ru' ? `Гл. ${ch.id}` : `Ch. ${ch.id}`}
                                </span>
                              </div>
                              {isChLocked ? (
                                <span className={`text-[10px] ${lightBg ? 'text-slate-400' : 'text-slate-550'}`}>🔒</span>
                              ) : compCount === chSize ? (
                                <span className="text-xs text-emerald-400 animate-bounce">🏆</span>
                              ) : null}
                            </div>
                            
                            <p className={`text-xs sm:text-[13px] font-extrabold leading-snug tracking-tight whitespace-normal line-clamp-2 select-none mt-2 h-9 flex items-center ${isChActive ? 'text-white' : isChLocked ? (lightBg ? 'text-slate-400' : 'text-slate-550') : (lightBg ? 'text-slate-900' : 'text-slate-300')}`}>
                              {profile.language === 'ru' ? ch.nameRu : ch.nameEn}
                            </p>
                          </div>

                          <div className="w-full mt-2">
                            <div className={`flex justify-between items-center text-[8.5px] font-extrabold mb-1 font-mono tracking-wider ${isChActive ? 'text-indigo-200' : isChLocked ? (lightBg ? 'text-slate-400' : 'text-slate-550') : (lightBg ? 'text-indigo-600' : 'text-indigo-400')}`}>
                              {isChLocked ? (
                                <span className={`${lightBg ? 'text-slate-400' : 'text-slate-550'} uppercase text-[8px] flex items-center gap-1`}>
                                  {profile.language === 'ru' ? 'Закрыто' : 'Locked'}
                                </span>
                              ) : (
                                <span className={compCount === chSize ? (lightBg ? 'text-emerald-600 font-black' : 'text-emerald-400') : isChActive ? 'text-indigo-200' : (lightBg ? 'text-slate-700' : 'text-slate-300')}>
                                  {compCount}/{chSize} ({Math.round((compCount / chSize) * 100)}%)
                                </span>
                              )}
                            </div>
                            <div className={`w-full border h-[6px] rounded-full overflow-hidden p-[1px] ${isChActive ? 'bg-indigo-950/40 border-indigo-900/30' : lightBg ? 'bg-slate-100 border-slate-200/80' : 'bg-slate-950/85 border-slate-800/40'}`}>
                              <div 
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isChLocked 
                                    ? 'bg-slate-300 opacity-50' 
                                    : compCount === chSize 
                                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400' 
                                      : isChActive
                                        ? 'bg-white'
                                        : 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                                }`}
                                style={{ width: `${(compCount / chSize) * 100}%` }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-850/60 pt-2 space-y-2">
                  <p className={`text-[10px] font-black uppercase tracking-widest ${uiStyle.textSecondary}`}>
                    {(() => {
                      const effectiveChapterId = selectedChapterId !== null ? selectedChapterId : getActiveChapterId(profile.level);
                      const activeCh = CHAPTERS.find(c => c.id === effectiveChapterId) || CHAPTERS[0];
                      const chComp = (() => {
                        let cnt = 0;
                        for (let i = activeCh.range[0]; i <= activeCh.range[1]; i++) {
                          if (i < profile.level) cnt++;
                        }
                        return cnt;
                      })();
                      const chSize = activeCh.range[1] - activeCh.range[0] + 1;
                      return profile.language === 'ru' 
                        ? `Глава ${effectiveChapterId}: Испытания (${chComp}/${chSize})` 
                        : `Chapter ${effectiveChapterId}: Challenges (${chComp}/${chSize})`;
                    })()}
                  </p>
                  
                  {/* Grid map of levels for current active chapter */}
                  <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 pb-[84px]">
                    {(() => {
                      const effectiveChapterId = selectedChapterId !== null ? selectedChapterId : getActiveChapterId(profile.level);
                      const activeCh = CHAPTERS.find(c => c.id === effectiveChapterId) || CHAPTERS[0];
                      const chapterLevels = CAMPAIGN_LEVELS.filter(lvl => lvl.id >= activeCh.range[0] && lvl.id <= activeCh.range[1]);
                      
                      return chapterLevels.map((campaignLvl) => {
                        const isLocked = campaignLvl.id > profile.level;
                        const isCompleted = campaignLvl.id < profile.level;
                        const isActive = campaignLvl.id === profile.level;
                        const lightBg = isBgLight();
                        
                        // Difficulty badge style
                        let diffColor = 'bg-slate-500/10 text-slate-400';
                        if (campaignLvl.difficulty === 'tutorial') diffColor = 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/20';
                        else if (campaignLvl.difficulty === 'medium') diffColor = 'bg-blue-500/15 text-blue-400 border border-blue-500/20';
                        else if (campaignLvl.difficulty === 'hard') diffColor = 'bg-amber-500/15 text-amber-500 border border-amber-500/20';
                        else if (campaignLvl.difficulty === 'expert') diffColor = 'bg-rose-500/15 text-rose-500 border border-rose-500/20';

                        const nameText = profile.language === 'ru' ? campaignLvl.nameRu : campaignLvl.nameEn;
                        const shapeText = profile.language === 'ru' ? campaignLvl.shapeRu : campaignLvl.shapeEn;

                        return (
                          <button
                            key={campaignLvl.id}
                            disabled={isLocked}
                            onClick={() => {
                              playSound('tap', profile.selectedSoundPack);
                              setIsPlayingEndless(false);
                              setCurrentPlayingLevelId(campaignLvl.id);
                              setCurrentScreen('play');
                            }}
                            className={`relative flex flex-col justify-between p-3 border transition-all text-left group rounded-xl ${
                              isLocked 
                                ? (lightBg ? 'opacity-40 bg-slate-100/60 border-slate-200 cursor-not-allowed' : 'opacity-40 bg-slate-900/10 border-slate-800 cursor-not-allowed')
                                : isActive
                                  ? `${uiStyle.card} border-indigo-500 shadow-md shadow-indigo-500/10 scale-100 ring-2 ring-indigo-500/40 cursor-pointer hover:border-indigo-400 duration-200`
                                  : isCompleted
                                    ? `${uiStyle.card} border-emerald-500/30 hover:border-emerald-500/60 shadow-xs cursor-pointer`
                                    : `${uiStyle.card} ${lightBg ? 'border-slate-200 hover:border-slate-350' : 'border-slate-700/60 hover:border-slate-500'} cursor-pointer`
                            }`}
                          >
                            {/* Top row ID & status */}
                            <div className="flex justify-between items-start w-full mb-1">
                              <span className={`text-[10px] font-black font-mono tracking-wider ${isActive ? 'text-indigo-500' : isCompleted ? (lightBg ? 'text-emerald-600' : 'text-emerald-400') : uiStyle.textSecondary}`}>
                                LVL {campaignLvl.id}
                              </span>
                              
                              {isLocked ? (
                                <span className="text-[10px]">🔒</span>
                              ) : isCompleted ? (
                                <span className={`text-[10px] font-bold ${lightBg ? 'text-emerald-600' : 'text-emerald-400'}`}>✓</span>
                              ) : isActive ? (
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                              ) : null}
                            </div>

                            {/* Main Level Title */}
                            <div className="mt-1 flex-1 flex flex-col justify-end">
                              <span className={`text-xs font-black truncate max-w-full ${isActive ? (lightBg ? 'text-indigo-700 font-extrabold' : 'text-indigo-200') : uiStyle.textPrimary}`}>
                                {nameText.replace(/^[^:]+:\s*/, '')}
                              </span>
                              
                              {/* Shape tag */}
                              <span className={`text-[9px] font-medium truncate max-w-full mt-0.5 flex items-center gap-1 ${lightBg ? 'text-slate-600' : 'text-slate-400'}`}>
                                <span className={`inline-block w-1.5 h-1.5 rounded-xs ${lightBg ? 'bg-slate-400/50' : 'bg-slate-500/30'}`} />
                                {shapeText}
                              </span>
                            </div>

                            {/* Grid Dimensions and Difficulty badges */}
                            <div className="mt-2.5 flex items-center justify-between w-full text-[8.5px] font-bold font-sans">
                              <span className={`font-mono text-[8px] ${lightBg ? 'text-slate-500' : 'text-slate-500'}`}>{campaignLvl.size}</span>
                              <span className={`px-1.5 py-0.5 rounded-sm uppercase text-[7px] tracking-wider font-extrabold ${diffColor}`}>
                                {campaignLvl.difficulty}
                              </span>
                            </div>
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentScreen === 'play' && currentLevel && (
            <div className="flex-1 flex flex-col justify-between p-3 xs:p-4 pb-1.5 overflow-hidden">
              
              {/* Back, Restart and Level Title Controls - Compact layout */}
              <div className="flex justify-between items-center mb-2 xs:mb-3 px-1">
                {/* Rounded Back Button */}
                <button
                  onClick={() => {
                    playSound('tap', profile.selectedSoundPack);
                    setCurrentScreen(activeChallengeDifficulty !== null ? 'daily' : (isPlayingEndless ? 'menu' : 'levels'));
                    setActiveChallengeDifficulty(null);
                    setActiveChallengeLevelId(null);
                  }}
                  className={`w-8 h-8 flex items-center justify-center ${
                    profile.selectedUiStyle === 'ui_neumorph'
                      ? 'bg-[#e2e8f0] text-slate-700 shadow-[2px_2px_4px_rgba(163,177,198,0.4),-2px_-2px_4px_rgba(255,255,255,0.8)] hover:shadow-[inset_1px_1px_3px_rgba(163,177,198,0.4),inset_-1px_-1px_3px_rgba(255,255,255,0.7)] border border-slate-100/35'
                      : isBgLight()
                        ? 'bg-slate-100/90 border border-slate-300 text-slate-700 hover:bg-slate-200/90'
                        : 'bg-white/10 border border-white/15 hover:bg-white/20 text-white'
                  } rounded-full shadow-sm transition active:scale-90 focus:outline-none focus-visible:outline-none`}
                >
                  <svg className="w-4 h-4 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                {/* Level Title + Hearts text combined horizontally - ultra compact */}
                <div className="text-center flex-1 flex justify-center mx-1">
                  <div className={`flex items-center gap-2 px-3 py-1 ${
                    profile.selectedUiStyle === 'ui_neumorph'
                      ? 'bg-[#e2e8f0] text-slate-800 [box-shadow:inset_2px_2px_4px_rgba(163,177,198,0.35),inset_-2px_-2px_4px_rgba(255,255,255,0.85)] border border-slate-100/35'
                      : isBgLight()
                        ? 'bg-slate-100/90 border border-slate-300 text-slate-800'
                        : 'bg-white/15 backdrop-blur-md text-white border border-white/10'
                  } rounded-full shadow-sm`}>
                    <span className="text-[10px] xs:text-xs font-black tracking-tight shrink-0 select-none">
                      {activeChallengeDifficulty !== null
                        ? (profile.language === 'ru' ? `Арена: ${activeChallengeDifficulty === 'easy' ? 'Легкая' : activeChallengeDifficulty === 'medium' ? 'Средняя' : 'Сложная'}` : `Arena: ${activeChallengeDifficulty.toUpperCase()}`)
                        : isPlayingEndless
                          ? (profile.language === 'ru' ? `Бесконечный Этап ${profile.endlessLevel || 1}` : `Endless Stage ${profile.endlessLevel || 1}`)
                          : `${t('level', profile.language || 'ru')} ${currentPlayingLevelId || profile.level}`}
                    </span>
                    <span className="w-[1px] h-3.5 bg-current opacity-20 shrink-0" />
                    {/* Horizontal sleek hearts list next to title */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const filled = i < sessionHearts;
                        return (
                          <svg
                            key={`heart-${i}`}
                            className={`w-3.5 h-3.5 xs:w-4 xs:h-4 transition-all duration-300 ${
                              filled ? 'scale-100 filter drop-shadow-[0_1.5px_3px_rgba(255,92,119,0.3)] animate-pulse' : 'scale-90 opacity-25 grayscale'
                            }`}
                            viewBox="0 0 24 24"
                            fill={filled ? '#ff5c77' : '#c3d1f6'}
                          >
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                          </svg>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Inline Controls (Restart Button) */}
                <div className="flex items-center gap-1.5 inline-flex">
                  <button
                    onClick={() => {
                      playSound('tap', profile.selectedSoundPack);
                      setSessionHearts(5);
                      setMistakesThisLevel(0);
                      setRunHeartBuys(0);
                      setShowWinOverlay(false);
                      setShowGameOverOverlay(false);
                      setLevelStartTime(Date.now());
                      setIsLevelCoinsDoubled(false);
                      setHintUsedThisLevel(false);
                      setGameBoardKey((prev) => prev + 1);
                    }}
                    className={`w-8 h-8 flex items-center justify-center ${
                      profile.selectedUiStyle === 'ui_neumorph'
                        ? 'bg-[#e2e8f0] text-slate-700 shadow-[2px_2px_4px_rgba(163,177,198,0.4),-2px_-2px_4px_rgba(255,255,255,0.8)] hover:shadow-[inset_1px_1px_3px_rgba(163,177,198,0.4),inset_-1px_-1px_3px_rgba(255,255,255,0.7)] border border-slate-100/35'
                        : isBgLight()
                          ? 'bg-slate-100/90 border border-slate-300 text-slate-700 hover:bg-slate-200/90'
                          : 'bg-white/10 border border-white/15 hover:bg-white/20 text-white'
                    } rounded-full shadow-sm transition active:scale-90 focus:outline-none focus-visible:outline-none`}
                    title={profile.language === 'ru' ? "Перезапустить" : "Restart"}
                  >
                    <RotateCcw className="w-4 h-4 text-current" strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {/* Interactive game vector board */}
              <GameBoard
                key={`${gameBoardKey}-${currentLevel?.id || 'none'}`}
                level={currentLevel}
                theme={profile.selectedTheme}
                skin={profile.selectedSkin}
                soundPack={profile.selectedSoundPack}
                particlePack={profile.selectedParticlePack}
                onMoveSuccess={handleMoveSuccess}
                onUndoMove={handleUndoMove}
                onMoveFailure={handleMoveFailure}
                onLevelComplete={handleLevelComplete}
                useHintTrigger={hintTriggerCount}
                language={profile.language || 'ru'}
                uiStyleClass={getUiStyleClass(profile.selectedUiStyle)}
                isBgLight={isBgLight()}
                uiStyleId={profile.selectedUiStyle}
                backgroundId={profile.selectedBackground || 'bg_slate'}
              />



              {/* Help & Rewarded Buttons - Compact layout design */}
              <div className="flex gap-2.5 mt-2.5 xs:mt-3 px-1">
                {!hintUsedThisLevel && (
                  <button
                    onClick={() => triggerAdMobSim('rewarded', 'hint')}
                    className={`flex-1 py-1.5 text-[9px] xs:text-[10px] font-black uppercase tracking-wider transition active:scale-95 flex flex-col items-center justify-center text-center whitespace-pre-line leading-snug min-h-[2.5rem] focus:outline-none focus-visible:outline-none ${
                      profile.selectedUiStyle !== 'ui_classic'
                        ? `${uiStyle.btnSecondary} border`
                        : 'bg-indigo-600/10 border border-indigo-500/25 hover:bg-indigo-600/20 text-indigo-500 rounded-xl'
                    }`}
                  >
                    {t('btnFreeHintAd', profile.language || 'ru')}
                  </button>
                )}
                <button
                  onClick={() => {
                    if (profile.levelSkips && profile.levelSkips > 0) {
                      playSound('score', profile.selectedSoundPack || 'classic');
                      const updated = { ...profile };
                      if (updated.level < 200) {
                        updated.level += 1;
                        updated.levelSkips = Math.max(0, (profile.levelSkips || 0) - 1);
                        updateProfile(updated);
                        setCurrentScreen('menu');
                      } else {
                        setShowCampaignCompleteOverlay(true);
                      }
                    } else {
                      triggerAdMobSim('rewarded', 'skip');
                    }
                  }}
                  className={`flex-1 py-1.5 text-[9px] xs:text-[10px] font-black uppercase tracking-wider transition active:scale-95 flex flex-col items-center justify-center text-center whitespace-pre-line leading-snug min-h-[2.5rem] focus:outline-none focus-visible:outline-none ${
                    profile.selectedUiStyle !== 'ui_classic'
                      ? `${uiStyle.btnPrimary}`
                      : 'bg-amber-500/10 border border-amber-500/25 hover:bg-amber-500/20 text-amber-500 rounded-xl'
                  }`}
                >
                  {profile.levelSkips && profile.levelSkips > 0
                    ? (profile.language === 'ru'
                        ? `⏭ Пропустить\n(${profile.levelSkips} шт.)`
                        : `⏭ Skip Level\n(${profile.levelSkips} Left)`)
                    : t('btnSkipLvlAd', profile.language || 'ru')}
                </button>
              </div>
            </div>
          )}

          {currentScreen === 'shop' && (
            <CosmeticShop
              profile={profile}
              onUpdateProfile={updateProfile}
              onClose={() => setCurrentScreen('menu')}
            />
          )}

          {currentScreen === 'weekly' && (
            <WeeklyChallengesPanel
              profile={profile}
              onUpdateProfile={updateProfile}
              onClose={() => setCurrentScreen('menu')}
            />
          )}

          {currentScreen === 'collections' && (
            <CollectionsPanel
              profile={profile}
              onUpdateProfile={updateProfile}
              onClose={() => setCurrentScreen('menu')}
            />
          )}

          {currentScreen === 'season' && (
            <SeasonTrackPanel
              profile={profile}
              onUpdateProfile={updateProfile}
              onClose={() => setCurrentScreen('menu')}
            />
          )}

          {currentScreen === 'achievements' && (
            <AchievementsPanel
              profile={profile}
              onUpdateProfile={updateProfile}
              onClose={() => setCurrentScreen('menu')}
            />
          )}

          {currentScreen === 'daily' && (
            <DailyTasksPanel
              profile={profile}
              onUpdateProfile={updateProfile}
              onPlayChallenge={playCustomChallenge}
              onClose={() => setCurrentScreen('menu')}
            />
          )}

          {currentScreen === 'settings' && (
            <SettingsPanel
              profile={profile}
              volume={volume}
              onVolumeChange={handleVolumeChange}
              onUpdateProfile={updateProfile}
              onResetProgress={handleResetProgress}
              onClose={() => setCurrentScreen(lastScreenBeforeSettings)}
            />
          )}


        </div>

        {/* OVERLAY INTERACTIVE POPUPS */}

        {/* Level Win Success Popups Overlay */}
        {showWinOverlay && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm z-30 flex items-center justify-center p-6 animate-fade-in text-current">
            <div className={`p-6 w-full max-w-xs text-center space-y-4 shadow-2xl border ${uiStyle.card} ${uiStyle.cornerRadius}`}>
              <div className="text-4xl">🎉</div>
              <div>
                <h2 className={`text-xl font-extrabold uppercase tracking-tight ${uiStyle.textPrimary}`}>{t('levelCleared', profile.language || 'ru')}</h2>
                <p className={`text-xs ${uiStyle.textSecondary} font-medium mt-1`}>{t('slideChoreography', profile.language || 'ru')}</p>
              </div>

              {/* Detailed Breakdown list */}
              <div className={`border p-4 text-left space-y-2 text-xs ${uiStyle.bgWhiteNeutralGap} ${uiStyle.cornerRadius} ${uiStyle.textSecondary}`}>
                <div className="flex justify-between items-center font-bold">
                  <span>{profile.language === 'ru' ? 'Базовая награда' : 'Base Level Award'}:</span>
                  <div className="flex gap-2">
                    <span className="text-amber-500 font-bold">🪙 +{activeChallengeDifficulty === 'easy' ? 5 : activeChallengeDifficulty === 'medium' ? 7 : activeChallengeDifficulty === 'hard' ? 10 : 5}</span>
                    <span className="text-indigo-500 font-black">+{xpWonThisLevel} XP</span>
                  </div>
                </div>

                {mistakesThisLevel === 0 && (
                  <div className="flex justify-between items-center text-emerald-500">
                    <span className="font-semibold">✨ {profile.language === 'ru' ? 'Без ошибок' : 'No Mistakes'}:</span>
                    <span className="font-bold">🪙 +5</span>
                  </div>
                )}

                {mistakesThisLevel === 0 && hintTriggerCount === 0 && (
                  <div className="flex justify-between items-center text-indigo-500 font-black">
                    <span className="font-semibold">🏆 {profile.language === 'ru' ? 'Идеально' : 'Perfect Gold'}:</span>
                    <span className="font-bold">🪙 +10</span>
                  </div>
                )}

                {((Date.now() - levelStartTime) < 25000) && (
                  <div className="flex justify-between items-center text-amber-500">
                    <span className="font-semibold">⚡ {profile.language === 'ru' ? 'Скоростной спуск' : 'Time Rush (<25s)'}:</span>
                    <span className="font-bold">🪙 +5</span>
                  </div>
                )}

                {((profile.stats.winStreak || 0) % 5 === 0) && (profile.stats.winStreak || 0) > 0 && (
                  <div className="flex justify-between items-center text-fuchsia-500">
                    <span className="font-semibold">🔥 {profile.language === 'ru' ? 'Серия побед (5x)' : 'Winning Streak (5x)'}:</span>
                    <span className="font-bold">🪙 +15</span>
                  </div>
                )}

                <div className="border-t border-slate-200/20 my-1 pt-1 flex justify-between items-center text-[11px] font-semibold">
                  <span>{profile.language === 'ru' ? 'Сезонный пропуск' : 'Pass Progression'}:</span>
                  <span className="text-fuchsia-400 font-bold">⭐ +{seasonXpWonThisLevel} S-XP</span>
                </div>

                {gemsWonThisLevelState > 0 && (
                  <div className="flex justify-between items-center text-[11px] font-black text-teal-400 bg-teal-500/10 border border-teal-500/20 p-2.5 rounded-lg animate-pulse">
                    <span>✨ {profile.language === 'ru' ? 'Редкий Дроп!' : 'Rare Drop Reward!'}:</span>
                    <span className="text-emerald-400">💎 +{gemsWonThisLevelState} {profile.language === 'ru' ? 'алмаз' : 'Gem'}</span>
                  </div>
                )}

                <div className="border-t border-slate-200/20 my-1 pt-1.5 flex justify-between items-center font-bold">
                  <span>{profile.language === 'ru' ? 'Всего монет' : 'Grand Total'}:</span>
                  <span className="text-amber-500 font-black flex flex-col items-end">
                    <span>🪙 +{isLevelCoinsDoubled ? coinsWonThisLevel * 2 : coinsWonThisLevel}</span>
                    {isLevelCoinsDoubled && (
                      <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-wide">
                        ({profile.language === 'ru' ? 'включая х2 бонус' : 'including x2 bonus'})
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Double coins trigger */}
              <button
                disabled={isLevelCoinsDoubled}
                onClick={() => triggerAdMobSim('rewarded', 'double_coins')}
                className={`w-full py-2.5 text-xs font-black uppercase tracking-wider transition focus:outline-none focus-visible:outline-none flex items-center justify-center gap-1.5 ${uiStyle.cornerRadius} ${
                  isLevelCoinsDoubled
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 cursor-not-allowed font-extrabold'
                    : 'bg-amber-500 hover:bg-amber-600 text-stone-950 active:scale-95'
                }`}
              >
                {isLevelCoinsDoubled ? (
                  <>
                    <span>✅</span>
                    <span>{profile.language === 'ru' ? 'СУПЕР-УДВОЕНИЕ АКТИВИРОВАНО!' : 'SUPER DOUBLE ACTIVATED!'}</span>
                  </>
                ) : (
                  t('btnDoubleCoinsAd', profile.language || 'ru')
                )}
              </button>

              <button
                onClick={() => {
                  playSound('tap', profile.selectedSoundPack);
                  setShowWinOverlay(false);

                  const handleTransition = () => {
                    if (activeChallengeDifficulty !== null) {
                      setCurrentScreen('daily');
                      setActiveChallengeDifficulty(null);
                      setActiveChallengeLevelId(null);
                    } else if (isPlayingEndless) {
                      // Endless state transition - trigger a new level board generation
                      setGameBoardKey(prev => prev + 1);
                    } else {
                      const activeLvlId = currentPlayingLevelId || profile.level;
                      if (activeLvlId < CAMPAIGN_LEVELS.length) {
                        setCurrentPlayingLevelId(activeLvlId + 1);
                      } else {
                        setCurrentScreen('levels');
                      }
                    }
                  };

                  // Check if player qualifies for an Interstitial ad on level completion
                  const isCampaign = activeChallengeDifficulty === null && !isPlayingEndless;
                  const qualifiesCampaign = isCampaign && AdsService.canShowInterstitial(profile.level, true, profile.stats.levelsCompleted);
                  const qualifiesEndless = isPlayingEndless && AdsService.canShowInterstitial(profile.level, false, profile.endlessStats?.levelsCompleted || 0);

                  if (qualifiesCampaign || qualifiesEndless) {
                    triggerAdMobSim('interstitial', undefined, handleTransition);
                  } else {
                    handleTransition();
                  }
                }}
                className={`w-full py-2.5 text-xs font-black uppercase tracking-wider transition active:scale-95 focus:outline-none focus-visible:outline-none ${uiStyle.btnPrimary} ${uiStyle.cornerRadius}`}
              >
                {activeChallengeDifficulty !== null 
                  ? (profile.language === 'ru' ? 'В карту арены' : 'Back to Arenas') 
                  : isPlayingEndless
                    ? (profile.language === 'ru' ? 'Следующий этап' : 'Next Stage')
                    : (currentPlayingLevelId || profile.level) >= CAMPAIGN_LEVELS.length
                      ? (profile.language === 'ru' ? 'К выбору уровней' : 'Back to level list')
                      : t('btnNextLevel', profile.language || 'ru')}
              </button>
            </div>
          </div>
        )}

        {/* Game Over / Out of Hearts Defeat Popups Overlay */}
        {showGameOverOverlay && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm z-30 flex items-center justify-center p-6 text-current">
            <div className={`p-6 w-full max-w-xs text-center space-y-4 shadow-2xl border ${uiStyle.card} ${uiStyle.cornerRadius}`}>
              <div className="text-4xl">💔</div>
              <div>
                <h2 className={`text-xl font-extrabold uppercase tracking-tight ${uiStyle.textPrimary}`}>{t('gameOver', profile.language || 'ru')}</h2>
                <p className={`text-xs ${uiStyle.textSecondary} font-medium mt-1 leading-snug`}>{t('outOfHearts', profile.language || 'ru')}</p>
              </div>

              {/* Revive by watching Ad */}
              <button
                onClick={() => triggerAdMobSim('rewarded', 'hearts')}
                className={`w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black uppercase tracking-widest shadow-sm transition active:scale-95 focus:outline-none focus-visible:outline-none ${uiStyle.cornerRadius}`}
              >
                {t('btnReviveAd', profile.language || 'ru')}
              </button>

              {/* Pay Coins */}
              <button
                disabled={profile.coins < 100 || runHeartBuys >= 3}
                onClick={() => {
                  playSound('score', profile.selectedSoundPack);
                  const updated = { ...profile };
                  updated.coins -= 100;
                  updateProfile(updated);
                  setSessionHearts((prev) => Math.min(prev + 1, profile.maxHearts));
                  setRunHeartBuys((prev) => prev + 1);
                  setShowGameOverOverlay(false);
                }}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 focus:outline-none focus-visible:outline-none ${
                  profile.coins >= 100 && runHeartBuys < 3
                    ? `bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/30 active:scale-95 ${uiStyle.cornerRadius}`
                    : `bg-slate-300/10 text-slate-500 border border-transparent cursor-not-allowed ${uiStyle.cornerRadius}`
                }`}
              >
                {profile.language === 'ru' 
                  ? `🪙 Жизнь за 100 монет (${runHeartBuys}/3)` 
                  : `🪙 Heart for 100 Coins (${runHeartBuys}/3)`}
              </button>

              {/* Start Over / Restart Level directly from Game Over overlay */}
              <button
                onClick={() => {
                  playSound('tap', profile.selectedSoundPack);
                  setSessionHearts(5);
                  setMistakesThisLevel(0);
                  setRunHeartBuys(0);
                  setShowWinOverlay(false);
                  setShowGameOverOverlay(false);
                  setIsLevelCoinsDoubled(false);
                  setLevelStartTime(Date.now());
                  setGameBoardKey((prev) => prev + 1);
                }}
                className={`w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-black uppercase tracking-widest shadow-sm transition active:scale-95 focus:outline-none focus-visible:outline-none ${uiStyle.cornerRadius}`}
              >
                🔄 {profile.language === 'ru' ? 'Начать заново' : 'Start Over / Restart'}
              </button>

              <button
                onClick={() => {
                  playSound('tap', profile.selectedSoundPack);
                  setShowGameOverOverlay(false);
                  setCurrentScreen('menu');
                }}
                className={`w-full py-2 bg-slate-500/10 text-current text-xs font-semibold rounded-lg hover:bg-slate-500/20 transition focus:outline-none focus-visible:outline-none ${uiStyle.cornerRadius}`}
              >
                {profile.language === 'ru' ? 'Выход в меню' : 'Quit to Menu'}
              </button>
            </div>
          </div>
        )}

        {/* Campaign Complete Celebration Overlay */}
        {showCampaignCompleteOverlay && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-35 flex items-center justify-center p-6 text-current">
            <div className={`p-6 w-full max-w-sm text-center space-y-4 shadow-2xl border ${uiStyle.card} ${uiStyle.cornerRadius}`}>
              <div className="text-5xl animate-bounce">🏆</div>
              <div>
                <h2 className={`text-xl font-black uppercase tracking-tight ${uiStyle.textPrimary}`}>
                  {profile.language === 'ru' ? 'Кампания Завершена!' : 'Campaign Completed!'}
                </h2>
                <p className={`text-xs ${uiStyle.textSecondary} font-semibold mt-2 leading-relaxed`}>
                  {profile.language === 'ru'
                    ? 'Поздравляем! Вы прошли все 200 этапов кампании. Теперь вы настоящий мастер! Испытайте себя в Бесконечном Режиме или откройте новые стили в Магазине!'
                    : 'Congratulations! You have cleared all 200 campaign levels. You are now a true master! Challenge yourself in Endless Mode or customize your escape with new items from the Shop!'}
                </p>
              </div>

              <div className="space-y-2 mt-4 col-flex">
                <button
                  onClick={() => {
                    playSound('score', profile.selectedSoundPack);
                    setShowCampaignCompleteOverlay(false);
                    setIsPlayingEndless(true);
                    setCurrentScreen('play');
                  }}
                  className={`w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition active:scale-95 focus:outline-none focus-visible:outline-none ${uiStyle.cornerRadius}`}
                >
                  🚀 {profile.language === 'ru' ? 'Бесконечный режим' : 'Endless Mode'}
                </button>

                <button
                  onClick={() => {
                    playSound('tap', profile.selectedSoundPack);
                    setShowCampaignCompleteOverlay(false);
                    setCurrentScreen('shop');
                  }}
                  className={`w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black uppercase tracking-widest transition active:scale-95 focus:outline-none focus-visible:outline-none ${uiStyle.cornerRadius}`}
                >
                  🛍️ {profile.language === 'ru' ? 'Магазин' : 'Cosmetic Shop'}
                </button>

                <button
                  onClick={() => {
                    playSound('tap', profile.selectedSoundPack);
                    setShowCampaignCompleteOverlay(false);
                    setCurrentScreen('menu');
                  }}
                  className={`w-full py-2 bg-slate-500/15 hover:bg-slate-500/25 text-current text-xs font-bold transition focus:outline-none focus-visible:outline-none ${uiStyle.cornerRadius}`}
                >
                  {profile.language === 'ru' ? 'Вернуться в меню' : 'Back to Menu'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* HELP / HOW TO PLAY MODAL */}
        {showHelpModal && (
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md z-30 flex items-center justify-center p-4 animate-fade-in text-slate-800">
            <div className="bg-white p-5 w-full max-w-sm flex flex-col max-h-[85vh] shadow-[0_25px_60px_rgba(15,23,42,0.15)] border border-slate-200/90 rounded-2xl">
              {/* Header */}
              <div className="flex justify-between items-center pb-3 border-b border-slate-100 shrink-0">
                <h3 className="text-base font-black uppercase tracking-tight text-slate-800 flex items-center gap-2">
                  <span>❓</span>
                  <span>{profile.language === 'ru' ? 'Руководство к игре' : 'Game Manual'}</span>
                </h3>
                <button
                  onClick={() => { playSound('tap', profile.selectedSoundPack); setShowHelpModal(false); }}
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition active:scale-90 font-bold focus:outline-none focus-visible:outline-none"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto py-4 pr-1 space-y-4 text-xs scrollbar-thin scrollbar-thumb-slate-200">
                {/* How to Play */}
                <div className="space-y-1 bg-blue-50/60 border border-blue-100 p-3 rounded-2xl">
                  <h4 className="font-extrabold text-blue-600 flex items-center gap-1.5 w-full">
                    <span>🎮</span>
                    <span>{profile.language === 'ru' ? 'Как играть?' : 'How to Play?'}</span>
                  </h4>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    {profile.language === 'ru' 
                      ? 'Нажимайте на стрелки, чтобы они улетали в направлении указателя. Цель уровня — полностью очистить поле. Если на пути стрелки есть преграда, произойдет столкновение.'
                      : 'Tap any arrow to launch it. The objective is to clear all arrows from the board. If another arrow blocks its trajectory, a harmless collision occurs.'}
                  </p>
                </div>

                {/* Combos */}
                <div className="space-y-1 bg-rose-50/60 border border-rose-100 p-3 rounded-2xl">
                  <h4 className="font-extrabold text-rose-600 flex items-center gap-1.5 w-full">
                    <span>🔥</span>
                    <span>{profile.language === 'ru' ? 'Красные Комбо-цепочки' : 'Red Combo Chains'}</span>
                  </h4>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    {profile.language === 'ru'
                      ? 'Красные стрелки — особенные комбо-стрелки! При запуске красной стрелки, если она во время движения задевает хвост или касается головы любой другой стрелки на поле, та сразу активируется и летит следом. Это запускает непрерывную цепную реакцию по всем задетым стрелкам (не только по красным)! Большие комбо-цепочки приносят щедрые бонусы золота 🪙!'
                      : 'Bright red arrows are chain reaction boosters! When a red arrow glides and touches any other arrow, it activates the next one instantly, unleashing a massive chain reaction across all hit arrows on the board (not just red ones)! Stringing together large combinations grants massive rewards of gold 🪙!'}
                  </p>
                </div>

                {/* Quests & Seasons */}
                <div className="space-y-1 bg-indigo-50/60 border border-indigo-100 p-3 rounded-2xl">
                  <h4 className="font-extrabold text-indigo-600 flex items-center gap-1.5 w-full">
                    <span>📋</span>
                    <span>{profile.language === 'ru' ? 'Задачи и Сезоны' : 'Quests & Seasons'}</span>
                  </h4>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    {profile.language === 'ru'
                      ? 'Заглядывайте в ежедневные задания и испытания. Они дают ценные монеты 🪙, редкие алмазы 💎 и очки опыта ⭐, продвигающие вас по ветке Сезонного Пропуска (Season Pass) с крутыми наградами.'
                      : 'Check the Daily Tasks and Weekly Arenas. Completing them yields generous coins 🪙, precious Gems 💎, and XP ⭐ that raises your Season Pass tier for legendary rewards.'}
                  </p>
                </div>

                {/* Shop */}
                <div className="space-y-1 bg-amber-50/60 border border-amber-100 p-3 rounded-2xl">
                  <h4 className="font-extrabold text-amber-600 flex items-center gap-1.5 w-full">
                    <span>🛍️</span>
                    <span>{profile.language === 'ru' ? 'Магазин и Кастомизация' : 'Cosmetics Customization'}</span>
                  </h4>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    {profile.language === 'ru'
                      ? 'В Магазине вы можете открыть захватывающие Неоновые, Золотые и Лесные цветовые темы, сменить скины стрелок, приобрести новые саундпаки и восстановить запас энергии / жизней.'
                      : 'Visit the Shop to acquire sci-fi neon themes, purchase new physical arrow styles, upgrade sound effects, and safely buy missing hearts to keep playing.'}
                  </p>
                </div>
              </div>

              {/* Footer CTA */}
              <button
                onClick={() => { playSound('tap', profile.selectedSoundPack); setShowHelpModal(false); }}
                className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider shadow-md transition active:scale-95 shrink-0 focus:outline-none focus-visible:outline-none flex items-center justify-center rounded-full"
              >
                {profile.language === 'ru' ? 'Всё ясно, играть!' : 'Got it, let\'s play!'}
              </button>
            </div>
          </div>
        )}

        {/* REWARD GIFT CENTER MODAL (ADMOB CONTROLLER) */}
        {showGiftModal && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-30 flex items-center justify-center p-4 animate-fade-in text-slate-800 dark:text-slate-100">
            <div className={`p-5 w-full max-w-sm flex flex-col max-h-[90vh] shadow-[0_25px_60px_rgba(15,23,42,0.15)] border ${uiStyle.card} ${uiStyle.cornerRadius}`}>
              {/* Header */}
              <div className="flex justify-between items-center pb-3 border-b border-slate-200/20 shrink-0">
                <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2 text-rose-500">
                  <span className="animate-bounce">🎁</span>
                  <span>{profile.language === 'ru' ? 'Центр подарков и наград' : 'Gift & Reward Center'}</span>
                </h3>
                <button
                  onClick={() => { playSound('tap', profile.selectedSoundPack); setShowGiftModal(false); }}
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-black/10 hover:bg-black/20 text-current transition active:scale-90 font-bold focus:outline-none focus-visible:outline-none"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Gift Items */}
              <div className="flex-1 overflow-y-auto py-4 pr-1 space-y-4 text-xs scrollbar-thin scrollbar-thumb-slate-200">
                <p className={`text-[11px] leading-normal font-medium mt-0.5 ${uiStyle.textSecondary}`}>
                  {profile.language === 'ru' 
                    ? 'Добро пожаловать в центр бесплатных наград! Здесь вы можете посмотреть, как работает монетизация AdMob в игре.' 
                    : 'Welcome to the free gifts dashboard! Explore how the AdMob monetization and sponsor slots reward players.'}
                </p>

                {/* 1. REAL YANDEX BANNER AD SLOT */}
                <div className={`border rounded-xl p-3 flex flex-col items-center gap-2.5 text-center bg-slate-100/50 dark:bg-slate-900/40 relative overflow-hidden ${uiStyle.card}`}>
                  <span className="bg-rose-500/10 text-rose-500 border border-rose-500/20 font-extrabold px-2 py-0.5 rounded text-[8px] uppercase tracking-wider">
                    {profile.language === 'ru' ? 'Рекламный Спонсор (YANDEX BANNER)' : 'Yandex Ad Sponsor'}
                  </span>
                  
                  {/* Real Yandex Banner Widget */}
                  <YandexAdWidget type="banner" className="my-1.5 shrink-0" />
                  
                  <p className={`text-[10px] sm:text-[11px] font-medium leading-normal ${uiStyle.textSecondary}`}>
                    {profile.language === 'ru'
                      ? 'Баннерная реклама Yandex автоматически адаптируется под размер вашего экрана и помогает поддерживать проект.'
                      : 'Yandex adaptive banner automatically scales to match your viewport, supporting gameplay updates.'}
                  </p>
                </div>

                {/* 2. REAL YANDEX REWARDED AD - WATCH AD FOR COINS */}
                <div className={`border rounded-xl p-3 flex flex-col justify-between gap-3 text-left ${uiStyle.card}`}>
                  <div>
                    <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 font-extrabold px-2 py-0.5 rounded text-[8px] uppercase tracking-wider">
                      {profile.language === 'ru' ? 'Смотреть рекламу (YANDEX REWARDED)' : 'Yandex Rewarded'}
                    </span>
                    <h4 className="text-xs font-black uppercase tracking-tight text-amber-500 mt-2">
                      {profile.language === 'ru' ? '🪙 СМОТРЕТЬ РЕКЛАМУ ЗА МОНЕТЫ' : '🪙 WATCH AD FOR COINS'}
                    </h4>
                    <p className={`text-[10px] sm:text-[11px] font-medium leading-relaxed mt-1.5 ${uiStyle.textSecondary}`}>
                      {profile.language === 'ru'
                        ? 'Посмотрите короткий спонсорский ролик без возможности пропуска и мгновенно получите 100 золотых монет на свой игровой баланс!'
                        : 'Watch a full-length sponsor advertisement clip to instantly receive a bonus reward of 100 Gold Coins directly!'}
                    </p>
                  </div>
                  
                  <button
                    onClick={() => {
                      setShowGiftModal(false);
                      triggerAdMobSim('rewarded', 'direct_coins');
                    }}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-black uppercase tracking-wider rounded-lg shadow-sm transition active:scale-98 focus:outline-none focus-visible:outline-none flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>📺</span>
                    <span>{profile.language === 'ru' ? 'СМОТРЕТЬ РЕКЛАМУ ЗА МОНЕТЫ' : 'WATCH AD FOR COINS'}</span>
                  </button>
                </div>

              </div>

              {/* Footer Button */}
              <button
                onClick={() => { playSound('tap', profile.selectedSoundPack); setShowGiftModal(false); }}
                className={`w-full py-2.5 text-xs font-black uppercase tracking-wider shadow-sm transition active:scale-95 shrink-0 focus:outline-none focus-visible:outline-none ${uiStyle.btnPrimary}`}
              >
                {profile.language === 'ru' ? 'Выход' : 'Close Center'}
              </button>
            </div>
          </div>
        )}

        {/* YANDEX FULLSCREEN AD OVERLAY */}
        {admobSim.type !== null && (
          <div className="absolute inset-0 bg-slate-950 z-40 flex flex-col justify-between p-6 text-white text-center animate-fade-in select-none">
            {/* Header with Close Controller */}
            <div className="flex justify-between items-center z-10">
              <span className="text-[10px] font-mono border border-white/10 bg-white/5 py-1 px-2.5 rounded text-white/50 uppercase tracking-wider">
                {profile.language === 'ru' ? 'Реклама от Яндекса' : 'Yandex Ad Service'}
              </span>
              
              <button
                onClick={closeAdMobSim}
                className={`text-xs font-black tracking-wide px-4 py-1.5 rounded-full shadow-sm transition active:scale-95 focus:outline-none focus-visible:outline-none ${
                  admobSim.completed
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-stone-950 font-black'
                    : 'bg-white/10 hover:bg-white/20 text-white/80'
                }`}
              >
                {admobSim.completed ? (
                  profile.language === 'ru' ? 'Забрать Награду [X]' : 'Claim Reward [X]'
                ) : (
                  profile.language === 'ru' ? 'Пропустить [X]' : 'Skip Ad [X]'
                )}
              </button>
            </div>

            {/* Real Yandex Ad Component Container */}
            <div className="flex-1 flex flex-col items-center justify-center space-y-5 my-4">
              <div className="w-full max-w-sm rounded-2xl bg-white/5 p-4 border border-white/5 shadow-inner">
                <YandexAdWidget type={admobSim.type} className="w-full" />
              </div>

              {/* Progress counter status */}
              <div className="space-y-2 w-full max-w-xs mx-auto">
                <div className="flex justify-between items-center text-[10px] font-mono text-white/40 px-1">
                  <span>{admobSim.type === 'rewarded' ? 'Rewarded Ad' : 'Interstitial Ad'}</span>
                  <span>{admobSim.timeLeft > 0 ? `${admobSim.timeLeft}s` : 'Completed'}</span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-1000 ease-linear rounded-full"
                    style={{ 
                      width: `${
                        ((admobSim.type === 'rewarded' ? 15 : 5) - admobSim.timeLeft) * 
                        (100 / (admobSim.type === 'rewarded' ? 15 : 5))
                      }%` 
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Bottom rewards instructions and tips */}
            <div className="border-t border-white/5 pt-3">
              {admobSim.type === 'rewarded' ? (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest animate-pulse">
                    {admobSim.completed 
                      ? (profile.language === 'ru' ? '🎉 Награда Готова к активации!' : '🎉 Reward is Ready to claim!') 
                      : (profile.language === 'ru' ? '📺 Идет просмотр спонсорской рекламы...' : '📺 Playing sponsor video...')}
                  </p>
                  <p className="text-[9px] text-white/35 font-mono">
                    {profile.language === 'ru'
                      ? 'Не закрывайте рекламу раньше времени, иначе награда сгорит!'
                      : 'Closing before the timer ends will cancel your reward.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest leading-normal">
                    {admobSim.completed 
                      ? (profile.language === 'ru' ? '✨ Переход завершен! Вы можете продолжить' : '✨ Transit ready! You can dismiss now') 
                      : (profile.language === 'ru' ? 'Загрузка следующего уровня...' : 'Preparing next stage...')}
                  </p>
                  <p className="text-[9px] text-white/35 font-mono">
                    {profile.language === 'ru'
                      ? 'Спасибо за поддержку нашей игры!'
                      : 'Thanks for playing and supporting our game!'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Level Up Celebration Card Overlay */}
        {showLevelUpOverlay && levelUpReward && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-40 flex items-center justify-center p-6 text-white animate-fade-in">
            <div className="bg-gradient-to-tr from-indigo-900 via-slate-900 to-indigo-950 rounded-[32px] p-8 w-full max-w-xs text-center space-y-6 border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.255)]">
              <div className="relative">
                <div className="text-5xl animate-bounce">🌟</div>
                <div className="absolute -inset-2 bg-indigo-500 rounded-full blur-[20px] opacity-25 -z-10 animate-pulse" />
              </div>

              <div className="space-y-1">
                <h2 className="text-xl font-black uppercase tracking-widest text-indigo-400">
                  {profile.language === 'ru' ? 'НОВЫЙ УРОВЕНЬ!' : 'PLAYER LEVEL UP!'}
                </h2>
                <p className="text-xs text-indigo-200/60 font-medium">
                  {profile.language === 'ru' ? 'Вы повысили свой ранг' : 'Your progression level increased'}
                </p>
              </div>

              <div className="flex items-center justify-center gap-4 text-center">
                <div className="bg-slate-800/85 border border-slate-700 w-16 py-3.5 rounded-2xl">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">OLD</span>
                  <span className="text-lg font-black text-slate-300 font-mono">{levelUpReward.oldLevel}</span>
                </div>
                <div className="text-xl font-black text-indigo-400">➔</div>
                <div className="bg-indigo-950/80 border border-indigo-500 w-16 py-3.5 rounded-2xl shadow-[0_0_8px_rgba(99,102,241,0.2)]">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block font-sans">NEW</span>
                  <span className="text-xl font-black text-white font-mono">{levelUpReward.newLevel}</span>
                </div>
              </div>

              <div className="bg-white/5 border border-white/5 p-3.5 rounded-2xl text-left space-y-1">
                <h4 className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest font-sans">
                  {profile.language === 'ru' ? '🔓 В МАГАЗИНЕ ДОСТУПНО:' : '🔓 ACCESS GRANTED:'}
                </h4>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {profile.language === 'ru' 
                    ? 'Новые премиальные скины стрелок и музыка в магазине косметики!' 
                    : 'New cosmetic arrow skins & premium environments unlocked in the Shop!'}
                </p>
              </div>

              <button
                onClick={() => {
                  playSound('score', profile.selectedSoundPack || 'classic');
                  setShowLevelUpOverlay(false);
                }}
                className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-xl transition shadow-lg active:scale-97 cursor-pointer focus:outline-none focus-visible:outline-none"
              >
                {profile.language === 'ru' ? 'ОТЛИЧНО!' : 'AWESOME!'}
              </button>
            </div>
          </div>
        )}

        {/* Progression Reward Chest Overlay */}
        {earnedChest && chestRewards && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-45 flex items-center justify-center p-6 text-white animate-fade-in">
            <div className="bg-gradient-to-tr from-slate-900 via-zinc-950 to-slate-900 rounded-[32px] p-8 w-full max-w-xs text-center space-y-6 border border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
              
              <div className="space-y-1">
                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full font-sans ${
                  earnedChest === 'gold' 
                    ? 'bg-amber-500 text-slate-950 shadow-[0_0_8px_rgba(245,158,11,0.4)]' 
                    : earnedChest === 'silver' 
                      ? 'bg-slate-300 text-slate-800' 
                      : 'bg-amber-800 text-amber-100'
                }`}>
                  {profile.language === 'ru' ? `${earnedChest} СУНДУК` : `${earnedChest} CHEST`}
                </span>
                <h2 className="text-xl font-black uppercase tracking-widest text-slate-200 mt-2">
                  {profile.language === 'ru' ? 'СУНДУК С ПРИЗОМ!' : 'CHEST UNLOCKED!'}
                </h2>
              </div>

              <div className="my-5 relative group">
                <span className="text-6xl select-none filter drop-shadow-[0_0_12px_rgba(245,158,11,0.3)] animate-pulse block">
                  {earnedChest === 'gold' ? '👑' : earnedChest === 'silver' ? '💎' : '📦'}
                </span>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-sans">
                  {profile.language === 'ru' ? 'СОДЕРЖИМОЕ:' : 'REWARDS UNCOVERED:'}
                </p>
                
                <div className="bg-slate-800/65 border border-slate-700/50 rounded-2xl p-4 space-y-2 text-left">
                  <div className="flex justify-between items-center text-xs text-white">
                    <span className="font-semibold text-slate-400">{profile.language === 'ru' ? 'Золотые монеты' : 'Gold Coins'}:</span>
                    <span className="font-extrabold text-amber-400">🪙 +{chestRewards.coins}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-white font-mono">
                    <span className="font-semibold text-slate-400 font-sans">{profile.language === 'ru' ? 'Опыт игрока' : 'Experience'}:</span>
                    <span className="font-black text-indigo-400">+{chestRewards.xp} XP</span>
                  </div>
                  {chestRewards.gems > 0 && (
                    <div className="flex justify-between items-center text-xs text-white font-mono">
                      <span className="font-semibold text-slate-400 font-sans">{profile.language === 'ru' ? 'Премиум алмазы' : 'Premium Gems'}:</span>
                      <span className="font-black text-emerald-400">💎 +{chestRewards.gems}</span>
                    </div>
                  )}
                  {chestRewards.unlockedItem && (
                    <div className="border-t border-slate-700 pt-2 text-[11px] text-slate-300 text-center leading-normal">
                      <span className="text-emerald-400 font-bold block">✨ {profile.language === 'ru' ? 'БОНУСНЫЙ ПРЕДМЕТ!' : 'EXCLUSIVE COSMETIC!'}</span>
                      <p className="font-extrabold text-white mt-0.5">{chestRewards.unlockedItem.name}</p>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => {
                  playSound('score', profile.selectedSoundPack || 'classic');
                  
                  // Apply chest earnings in state database
                  const updated = { ...profile };
                  updated.coins += chestRewards.coins;
                  updated.playerXp = (updated.playerXp || 0) + chestRewards.xp;
                  
                  if (chestRewards.gems > 0) {
                    updated.gems = (updated.gems || 0) + chestRewards.gems;
                    if (!updated.stats.totalGemsEarned) updated.stats.totalGemsEarned = 0;
                    updated.stats.totalGemsEarned += chestRewards.gems;
                  }

                  if (chestRewards.unlockedItem) {
                    const item = chestRewards.unlockedItem;
                    if (item.type === 'theme' && !updated.unlockedThemes.includes(item.value as GameTheme)) {
                      updated.unlockedThemes = [...updated.unlockedThemes, item.value as GameTheme];
                    } else if (item.type === 'skin' && !updated.unlockedSkins.includes(item.value as ArrowSkin)) {
                      updated.unlockedSkins = [...updated.unlockedSkins, item.value as ArrowSkin];
                    } else if (item.type === 'sound' && !updated.unlockedSoundPacks.includes(item.value as SoundPackName)) {
                      updated.unlockedSoundPacks = [...updated.unlockedSoundPacks, item.value as SoundPackName];
                    }
                  }

                  updateProfile(updated);
                  setEarnedChest(null);
                  setChestRewards(null);
                }}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition shadow-lg active:scale-97 cursor-pointer focus:outline-none focus-visible:outline-none font-sans"
              >
                {profile.language === 'ru' ? 'ЗАБРАТЬ ВСЕ' : 'CLAIM ALL'}
              </button>
            </div>
          </div>
        )}


      </div>
    </div>
  );
}
