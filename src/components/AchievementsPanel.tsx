import React from 'react';
import { UserProfile, Achievement } from '../types';
import { playSound } from '../utils/audio';
import { t } from '../utils/lang';
import { getUiStyle, isProfileBgLight } from '../utils/uiStyle';

interface AchievementsPanelProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onClose: () => void;
}

export default function AchievementsPanel({ profile, onUpdateProfile, onClose }: AchievementsPanelProps) {
  const soundPack = profile.selectedSoundPack;
  const lang = profile.language || 'ru';
  const isEn = lang === 'en';
  const uiStyle = getUiStyle(profile.selectedUiStyle, isProfileBgLight(profile));

  // Calculate total unlocked cosmetics across all categories to see if they got everything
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

  // Reworked Achievements List - Designed for months of gameplay
  const achievementsList: Achievement[] = [
    {
      id: 'ach_level_100',
      title: isEn ? 'Centenary Escape' : 'Век лабиринтов',
      description: isEn ? 'Complete 100 total puzzle levels in your lifetime' : 'Завершить 100 уровней головоломок за всё время',
      targetCount: 100,
      currentCount: profile.stats?.levelsCompleted || 0,
      rewardXp: 150,
      rewardGems: 15,
      completed: (profile.stats?.levelsCompleted || 0) >= 100,
    },
    {
      id: 'ach_level_500',
      title: isEn ? 'Pentaclassical Runner' : 'Пятизвездочный беглец',
      description: isEn ? 'Complete 500 total puzzle levels' : 'Завершить 500 уровней за всё время',
      targetCount: 500,
      currentCount: profile.stats?.levelsCompleted || 0,
      rewardXp: 500,
      rewardGems: 75,
      completed: (profile.stats?.levelsCompleted || 0) >= 500,
    },
    {
      id: 'ach_level_1000',
      title: isEn ? 'Primal Maze Deity' : 'Истинное Божество лабиринта',
      description: isEn ? 'Complete 1,000 total levels of arrow escape' : 'Завершить 1000 сложнейших лабиринтов',
      targetCount: 1000,
      currentCount: profile.stats?.levelsCompleted || 0,
      rewardXp: 1000,
      rewardGems: 180,
      completed: (profile.stats?.levelsCompleted || 0) >= 1000,
    },
    {
      id: 'ach_level_5000',
      title: isEn ? 'Absolute Legend' : 'Абсолютная Легенда Времени',
      description: isEn ? 'Complete extreme 5,000 total puzzle levels' : 'Завершить экстремальные 5000 уровней в игре',
      targetCount: 5000,
      currentCount: profile.stats?.levelsCompleted || 0,
      rewardXp: 5000,
      rewardGems: 1000,
      completed: (profile.stats?.levelsCompleted || 0) >= 5000,
    },
    {
      id: 'ach_gems_100',
      title: isEn ? 'Spark Of Fortune' : 'Искра Сверхприбыли',
      description: isEn ? 'Earn 100 total lifetime premium gems' : 'Собрать суммарно 100 драгоценных алмазов',
      targetCount: 100,
      currentCount: profile.stats?.totalGemsEarned || 0,
      rewardXp: 200,
      rewardGems: 20,
      completed: (profile.stats?.totalGemsEarned || 0) >= 100,
    },
    {
      id: 'ach_gems_1000',
      title: isEn ? 'Treasurer Of Infinity' : 'Алмазный Казначей',
      description: isEn ? 'Earn 1,000 total lifetime premium gems' : 'Собрать суммарно 1,000 драгоценных алмазов',
      targetCount: 1000,
      currentCount: profile.stats?.totalGemsEarned || 0,
      rewardXp: 1200,
      rewardGems: 150,
      completed: (profile.stats?.totalGemsEarned || 0) >= 1000,
    },
    {
      id: 'ach_all_themes',
      title: isEn ? 'Sovereign Architect' : 'Архитектор Эпох',
      description: isEn ? 'Unlock all 20 premium visual themes from the vault' : 'Разблокировать все 20 уникальных тем оформления',
      targetCount: 20,
      currentCount: unlockedThemesCount,
      rewardXp: 800,
      rewardGems: 50,
      completed: unlockedThemesCount >= 20,
    },
    {
      id: 'ach_all_sounds',
      title: isEn ? 'Soundscape Maestro' : 'Маэстро Звукового Пейзажа',
      description: isEn ? 'Unlock all 15 procedural audio sound packs' : 'Разблокировать все 15 звуковых паков',
      targetCount: 15,
      currentCount: unlockedSoundsCount,
      rewardXp: 600,
      rewardGems: 40,
      completed: unlockedSoundsCount >= 15,
    },
    {
      id: 'ach_all_collections',
      title: isEn ? 'Unrivaled Museum Master' : 'Легендарный Хранитель Музея',
      description: isEn ? 'Master your collection: unlock all 90 items in the game' : 'Разблокировать все 90 предметов во всех коллекциях',
      targetCount: 90,
      currentCount: totalCosmeticsUnlocked,
      rewardXp: 10000,
      rewardGems: 500,
      completed: totalCosmeticsUnlocked >= 90,
    },
  ];

  const handleClaim = (ach: Achievement) => {
    playSound('score', soundPack);
    const updated = { ...profile };
    updated.unlockedAchievements = [...profile.unlockedAchievements, ach.id];
    updated.gems = (updated.gems || 0) + (ach.rewardGems || 0);
    updated.playerXp = (updated.playerXp || 0) + (ach.rewardXp || 0);

    updated.stats.totalGemsEarned = (updated.stats.totalGemsEarned || 0) + (ach.rewardGems || 0);

    onUpdateProfile(updated);
  };

  return (
    <div className={`flex flex-col h-full select-none ${uiStyle.wrapper}`}>
      {/* Header */}
      <div className={`flex justify-between items-center px-4 py-4 border-b ${uiStyle.headerBg}`}>
        <button
          onClick={() => { playSound('tap', soundPack); onClose(); }}
          className={`p-1.5 rounded-full transition focus:outline-none focus-visible:outline-none hover:bg-black/10`}
        >
          <svg className={`w-5 h-5 ${uiStyle.textPrimary}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className={`text-base font-black uppercase tracking-wider ${uiStyle.textPrimary}`}>
          {isEn ? 'Legendary Trophies' : 'Зал славы достижений'}
        </h1>
        
        {/* Placeholder to keep alignment */}
        <div className="w-8 h-8" />
      </div>

      {/* Stats block */}
      <div className={`p-4 border-b text-center flex justify-around text-xs ${uiStyle.headerBg}`}>
        <div>
          <span className={`block uppercase text-[9px] font-bold ${uiStyle.textSecondary}`}>{isEn ? 'Completed' : 'Пройдено'}</span>
          <span className={`text-xl font-black font-mono ${uiStyle.textPrimary}`}>
            {profile.unlockedAchievements?.filter(id => id.startsWith('ach_'))?.length || 0} / {achievementsList.length}
          </span>
        </div>
        <div className="w-px bg-current opacity-20" />
        <div>
          <span className={`block uppercase text-[9px] font-bold ${uiStyle.textSecondary}`}>{isEn ? 'Unlocked Cosmetics' : 'Разблокировано'}</span>
          <span className={`text-xl font-black font-mono ${uiStyle.textPrimary}`}>
            {totalCosmeticsUnlocked} / 90
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
        {/* Endless Mode Career Stats Card */}
        <div className={`p-4 border border-indigo-500/30 rounded-2xl ${uiStyle.card} bg-gradient-to-br from-indigo-500/5 to-purple-500/5 shadow-sm space-y-3.5`}>
          <div className="flex items-center gap-2">
            <span className="text-lg">🏆</span>
            <div>
              <h2 className={`text-xs font-black uppercase tracking-wider ${uiStyle.textPrimary}`}>
                {isEn ? 'Endless Mode Career Records' : 'Бесконечный режим — Заслуги'}
              </h2>
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mt-0.5">
                {isEn ? 'No Hand-Holding • Limitless Mazes' : 'Без ограничений • Честная игра'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center pt-1">
            <div className={`p-2.5 rounded-xl bg-slate-950/10 border border-slate-500/10`}>
              <span className={`block uppercase text-[8px] font-extrabold ${uiStyle.textSecondary}`}>{isEn ? 'Max Stage' : 'Макс. этап'}</span>
              <span className="text-xs xs:text-sm font-black font-mono text-purple-400">
                ⭐ {profile.endlessStats?.highestReached || 1}
              </span>
            </div>
            <div className={`p-2.5 rounded-xl bg-slate-950/10 border border-slate-500/10`}>
              <span className={`block uppercase text-[8px] font-extrabold ${uiStyle.textSecondary}`}>{isEn ? 'Solved Stages' : 'Пройдено'}</span>
              <span className="text-xs xs:text-sm font-black font-mono text-indigo-400">
                🧩 {profile.endlessStats?.levelsCompleted || 0}
              </span>
            </div>
            <div className={`p-2.5 rounded-xl bg-slate-950/10 border border-slate-500/10`}>
              <span className={`block uppercase text-[8px] font-extrabold ${uiStyle.textSecondary}`}>{isEn ? 'Perfects' : 'Идеально'}</span>
              <span className="text-xs xs:text-sm font-black font-mono text-emerald-400">
                ✨ {profile.endlessStats?.perfectClears || 0}
              </span>
            </div>
          </div>
        </div>

        {achievementsList.map((ach) => {
          const isClaimed = profile.unlockedAchievements.includes(ach.id);
          const isReadyToClaim = ach.completed && !isClaimed;
          const progressPercent = Math.min(100, Math.round((ach.currentCount / ach.targetCount) * 100));

          return (
            <div
              key={ach.id}
              className={`p-4 border transition space-y-3 ${uiStyle.card} ${
                isClaimed
                  ? 'opacity-60 saturate-50'
                  : isReadyToClaim
                    ? `ring-2 ring-indigo-500/30 ${uiStyle.borderAccent}`
                    : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className={`font-extrabold text-sm flex items-center gap-1.5 flex-wrap ${uiStyle.textPrimary}`}>
                    {ach.title}
                    {isClaimed && (
                      <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${uiStyle.badge}`}>
                        {t('claimed', lang)}
                      </span>
                    )}
                  </h3>
                  <p className={`text-xs mt-1 mr-2 leading-relaxed ${uiStyle.textSecondary}`}>
                    {ach.description}
                  </p>
                </div>

                <div className="text-right flex flex-col items-end gap-1.5 shrink-0 select-none">
                  <div className={`text-[10px] font-bold flex items-center gap-1 px-2.5 py-1 rounded-full whitespace-nowrap font-mono ${uiStyle.badge}`}>
                    💎 +{ach.rewardGems}
                  </div>
                  {ach.rewardXp && (
                    <div className={`text-[9px] font-black px-2.5 py-0.5 rounded-full whitespace-nowrap font-mono ${uiStyle.badge}`}>
                      +{ach.rewardXp} XP
                    </div>
                  )}
                </div>
              </div>

              {/* Progress bar container */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-bold uppercase">
                  <span className={uiStyle.textSecondary}>{lang === 'ru' ? 'Прогресс' : 'Progress'}</span>
                  <span className={`font-mono ${uiStyle.textSecondary}`}>{ach.currentCount} / {ach.targetCount} ({progressPercent}%)</span>
                </div>
                <div className={`h-2 w-full rounded-full overflow-hidden ${isProfileBgLight(profile) ? 'bg-black/10' : 'bg-white/10'}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${isClaimed ? 'bg-zinc-400' : 'bg-indigo-600'}`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Action buttons */}
              {isReadyToClaim && (
                <button
                  onClick={() => handleClaim(ach)}
                  className={`w-full mt-1.5 py-2 font-black text-xs uppercase tracking-widest rounded-xl transition shadow-md active:scale-98 focus:outline-none focus-visible:outline-none ${uiStyle.btnPrimary}`}
                >
                  {t('btnClaimReward', lang)}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
