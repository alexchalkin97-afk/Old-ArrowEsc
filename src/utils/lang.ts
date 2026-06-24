/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'en' | 'ru';

export const translations = {
  en: {
    // Menu screen
    appName: "Arrow Escape",
    appSubtitle: "Classic slide untangling escape puzzle",
    playLevel: "Play Level",
    dailiesTasks: "Dailies / Tasks",
    cosmeticsShop: "Cosmetics Shop",
    trophies: "Trophies",
    settings: "Settings",

    // General game terms
    level: "Level",
    coins: "Coins",
    hearts: "Hearts",
    completed: "Completed",
    equipped: "Equipped",
    unlocked: "Unlocked",
    claimed: "Claimed",
    claimTodayStreak: "CLAIM TODAY'S STREAK REWARD",
    comeBackTomorrow: "COME BACK TOMORROW",
    streakClaimed: "Streak Claimed!",
    bonusChallenge: "Bonus Challenge Arena",
    bonusChallengeDesc: "Launch a procedurally crafted level on custom difficulty!",
    playEasy: "Play Easy Arena",
    playMedium: "Play Medium Arena",
    playHard: "Play Hard Arena",

    // Shop terms
    shopTitle: "Cosmetic Shop",
    shopSubtitle: "Unlock custom themes, skins, sound packs, and visual effects",
    tabThemes: "Themes",
    tabSkins: "Styles",
    tabProceduralSFX: "Sounds",
    btnEquip: "Equip",
    btnUnlocked: "Equipped",

    // Themes name & desc
    theme_classic: "Classic Slate Theme",
    theme_classic_desc: "High-contrast minimalist default",
    theme_neon: "Cyberpunk Violet Visuals",
    theme_neon_desc: "Bright synthwave neon and grid styling",
    theme_luxury: "Golden Luxury Visuals",
    theme_luxury_desc: "Deep gold accents on warm stone dark palette",

    // Skins name & desc
    skin_default: "Default Aero Arrows",
    skin_default_desc: "Classic visual form",
    skin_wood: "Rustic Timber Arrows",
    skin_wood_desc: "Crafted organic styling",
    skin_neon: "Neon Lightwave Arrows",
    skin_neon_desc: "Pulsing neon core vectors",
    skin_crystal: "Crystalline Glaze Arrows",
    skin_crystal_desc: "Glittering crystal light rays",
    skin_metal: "Heavy Polished Metal Arrows",
    skin_metal_desc: "Brushed industrial steel form",

    // Achievements panel
    trophiesTitle: "Trophies & achievements",
    trophiesSubtitle: "Earn trophies by completing historic gameplay milestones",
    btnClaimReward: "Claim Reward",
    ach_lvl_10_title: "Rookie Breaker",
    ach_lvl_10_desc: "Reach Level 10 of the puzzle escape",
    ach_lvl_100_title: "Grand Choreographer",
    ach_lvl_100_desc: "Reach Level 100 of the puzzle escape",
    ach_no_mistake_title: "Untouchable",
    ach_no_mistake_desc: "Complete 20 levels without a single heart collision",
    ach_coins_title: "Gold Hoarder",
    ach_coins_desc: "Collect 1,000 total coins over your lifetime",
    ach_all_themes_title: "World Traveler",
    ach_all_themes_desc: "Unlock Classic, Cyberpunk, and Golden Luxury themes",

    // Tasks descriptions
    task_levels: "Complete 3 levels in normal mode",
    task_hint: "Use a hint to find a cleared path",
    task_perfect: "Complete a level with 0 mistake collisions",
    task_coins: "Accumulate 30 bonus coins in puzzle play",

    // Settings
    settingsTitle: "Settings",
    masterVolume: "Master Volume",
    synthPackTitle: "Dynamic Synthesizer Pack",
    synthPackDesc: "Choose real-time procedural synthesizers",
    admobTitle: "Google AdMob Controller",
    admobDesc: "Production-ready monetization SDK triggers. Simulate rewarded and interstitial placement.",
    btnWatchRewarded: "Watch Rewarded Ad",
    btnTriggerInterstitial: "Trigger Interstitial Ad",
    saveDataTitle: "Save Data Profile",
    saveDataDesc: "Progress is automatically synchronized to device secure local storage and responsive for offline play.",
    btnLanguage: "Language",
    buildInfo: "Build: Production Arrow Escape v1.0.4 - Port 3000",

    // Overlays
    levelCleared: "Level Cleared!",
    slideChoreography: "Excellent slide choreography",
    clearBounty: "Clear Bounty",
    mistakeBonus: "Mistake Bonus",
    btnDoubleCoinsAd: "🪙 Double Coins Ad",
    btnNextLevel: "Next Level",
    gameOver: "Game Over!",
    outOfHearts: "You ran out of active hearts! Revive using rewarded placement or restart the level.",
    btnReviveAd: "Revive Menu (+1 ❤️ Ad)",
    btnRestart: "Restart Level",
    btnSkipLevelAd: "⏭ Skip Level Ad",

    // Gameboard buttons
    btnShowHUD: "Show Paths",
    btnHideHUD: "Hide Paths",
    btnRecenter: "Recenter Camera",
    btnFreeHintAd: "💡 Free Hint (Ad)",
    btnSkipLvlAd: "⏭ Skip Level (Ad)",
    btnReset: "Reset",
    btnUndo: "Undo Move",
    resetConfirm: "Are you sure you want to reset current level's progress?",
    cancel: "Cancel",
  },
  ru: {
    // Menu screen
    appName: "Arrow Escape",
    appSubtitle: "Классическая головоломка с распутыванием стрелок",
    playLevel: "Играть - Уровень",
    dailiesTasks: "Задания / Серии",
    cosmeticsShop: "Магазин",
    trophies: "Достижения",
    settings: "Настройки",

    // General game terms
    level: "Уровень",
    coins: "Монеты",
    hearts: "Жизни",
    completed: "Выполнено",
    equipped: "Используется",
    unlocked: "Разблокировано",
    claimed: "Получено",
    claimTodayStreak: "ЗАБРАТЬ СЕГОДНЯШНЮЮ НАГРАДУ",
    comeBackTomorrow: "ПРИХОДИТЕ ЗАВТРА",
    streakClaimed: "Серия получена!",
    bonusChallenge: "Бонусная Арена",
    bonusChallengeDesc: "Запустите процедурно созданный уровень на выбранной сложности!",
    playEasy: "Легкая Арена",
    playMedium: "Средняя Арена",
    playHard: "Сложная Арена",

    // Shop terms
    shopTitle: "Магазин косметики",
    shopSubtitle: "Открывайте кастомные темы, стили стрелок, звуковые паки и эффекты",
    tabThemes: "Темы",
    tabSkins: "Стили",
    tabProceduralSFX: "Звуки",
    btnEquip: "Использовать",
    btnUnlocked: "Используется",

    // Themes name & desc
    theme_classic: "Классическая Slate",
    theme_classic_desc: "Минималистичный высококонтрастный дизайн",
    theme_neon: "Киберпанк Неон",
    theme_neon_desc: "Яркие неоновые оттенки и декоративная сетка",
    theme_luxury: "Золотой Luxury",
    theme_luxury_desc: "Глубокие золотые элементы на темном фоне",

    // Skins name & desc
    skin_default: "Стандартные Aero",
    skin_default_desc: "Классическая форма со стрелками",
    skin_wood: "Деревянные Rustic",
    skin_wood_desc: "Экологичный органический дизайн",
    skin_neon: "Неоновые Lightwave",
    skin_neon_desc: "Светящиеся пульсирующие векторные трубки",
    skin_crystal: "Хрустальные Crystalline",
    skin_crystal_desc: "Блестящие кристальные грани",
    skin_metal: "Стальные Металлические",
    skin_metal_desc: "Шлифованная индустриальная сталь",

    // Achievements panel
    trophiesTitle: "Трофеи и Рекорды",
    trophiesSubtitle: "Получайте награды за выполнение долгосрочных игровых целей",
    btnClaimReward: "Забрать награду",
    ach_lvl_10_title: "Начинающий мастер",
    ach_lvl_10_desc: "Достигнуть 10-го уровня лабиринта",
    ach_lvl_100_title: "Гранд-хореограф",
    ach_lvl_100_desc: "Достигнуть 100-го уровня лабиринта",
    ach_no_mistake_title: "Неприкасаемый",
    ach_no_mistake_desc: "Пройти 20 уровней без единого столкновения",
    ach_coins_title: "Золотой Слиток",
    ach_coins_desc: "Собрать суммарно 1000 монет за все время",
    ach_all_themes_title: "Мировой Путешественник",
    ach_all_themes_desc: "Открыть темы: Классическую, Киберпанк и Золотую Luxury",

    // Tasks descriptions
    task_levels: "Пройти 3 уровня в обычном режиме",
    task_hint: "Использовать подсказку во время игры",
    task_perfect: "Пройти уровень без ошибок и столкновений",
    task_coins: "Накопить 30 бонусных монет в процессе игры",

    // Settings
    settingsTitle: "Настройки",
    masterVolume: "Общая громкость",
    synthPackTitle: "Процедурный синтезатор",
    synthPackDesc: "Выберите звуковой движок генерации аудио",
    admobTitle: "Контроллер Google AdMob",
    admobDesc: "Готовые к продакшену триггеры SDK монетизации. СимуляцияRewarded и Interstitial рекламы.",
    btnWatchRewarded: "Посмотреть Reward-рекламу",
    btnTriggerInterstitial: "Посмотреть Interstitial",
    saveDataTitle: "Сохранение прогресса",
    saveDataDesc: "Прогресс игры автоматически сохраняется локально и доступен без подключения к сети.",
    btnLanguage: "Язык интерфейса",
    buildInfo: "Сборка: Production Arrow Escape v1.0.4 - Порт 3000",

    // Overlays
    levelCleared: "Уровень пройден!",
    slideChoreography: "Отличная хореография скольжения",
    clearBounty: "Награда за уровень",
    mistakeBonus: "Бонус аккуратности",
    btnDoubleCoinsAd: "🪙 Удвоить за рекламу",
    btnNextLevel: "Следующий уровень",
    gameOver: "Игра окончена!",
    outOfHearts: "У вас закончились активные жизни! Вы можете ожить, посмотрев рекламу, или перезапустить уровень.",
    btnReviveAd: "Ожить (+1 ❤️ за рекламу)",
    btnRestart: "Перезапустить заново",
    btnSkipLevelAd: "⏭ Пропустить за рекламу",

    // Gameboard buttons
    btnShowHUD: "Показать пути",
    btnHideHUD: "Скрыть пути",
    btnRecenter: "Камеру в центр",
    btnFreeHintAd: "💡 Подсказка\nза рекламу",
    btnSkipLvlAd: "⏭ Пропустить\nза рекламу",
    btnReset: "Сброс",
    btnUndo: "Отменить ход",
    resetConfirm: "Вы уверены, что хотите сбросить прогресс текущего уровня?",
    cancel: "Отмена",
  }
};

export function t(key: keyof (typeof translations)['en'], lang: Language): string {
  const dict = translations[lang] || translations['ru'];
  return dict[key] || translations['en'][key] || String(key);
}
