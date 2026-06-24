/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProfile, DailyTask } from '../types';
import { playSound } from '../utils/audio';
import { t } from '../utils/lang';
import { getUiStyle, isProfileBgLight } from '../utils/uiStyle';

interface DailyTasksPanelProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onPlayChallenge: (difficulty: 'easy' | 'medium' | 'hard') => void;
  onClose: () => void;
}

export default function DailyTasksPanel({
  profile,
  onUpdateProfile,
  onPlayChallenge,
  onClose,
}: DailyTasksPanelProps) {
  const soundPack = profile.selectedSoundPack;
  const lang = profile.language || 'ru';
  const uiStyle = getUiStyle(profile.selectedUiStyle, isProfileBgLight(profile));

  // Retrieve current tasks progress
  const tasksProgress = profile.tasksProgress || {};

  // Formulate dynamic descriptions mirroring active language selection
  const dailyTasks: DailyTask[] = [
    // EASY TASKS TIER
    {
      id: "task_complete_5",
      description: lang === 'ru' ? 'Пройти 5 обычных уровней' : 'Complete 5 levels in normal mode',
      targetCount: 5,
      currentCount: tasksProgress.normalLevelsCompleted || 0,
      rewardXp: 20,
      rewardGems: 1,
      completed: (tasksProgress.normalLevelsCompleted || 0) >= 5,
      tier: 'easy'
    },
    {
      id: "task_earn_5_gems",
      description: lang === 'ru' ? 'Заработать 5 алмазов за день' : 'Earn 5 gems today',
      targetCount: 5,
      currentCount: tasksProgress.gemsEarnedToday || 0,
      rewardXp: 20,
      rewardGems: 1,
      completed: (tasksProgress.gemsEarnedToday || 0) >= 5,
      tier: 'easy'
    },
    {
      id: "task_use_combo_1",
      description: lang === 'ru' ? 'Выполнить комбо-эффект' : 'Perform 1 combo chain',
      targetCount: 1,
      currentCount: tasksProgress.combosMadeToday || 0,
      rewardXp: 15,
      rewardGems: 1,
      completed: (tasksProgress.combosMadeToday || 0) >= 1,
      tier: 'easy'
    },

    // MEDIUM TASKS TIER
    {
      id: "task_complete_10",
      description: lang === 'ru' ? 'Пройти 10 обычных уровней' : 'Complete 10 levels in normal mode',
      targetCount: 10,
      currentCount: tasksProgress.normalLevelsCompleted || 0,
      rewardXp: 50,
      rewardGems: 2,
      completed: (tasksProgress.normalLevelsCompleted || 0) >= 10,
      tier: 'medium'
    },
    {
      id: "task_no_heart_loss_5",
      description: lang === 'ru' ? 'Пройти 5 уровней без потери сердец' : 'Win 5 levels without losing any hearts',
      targetCount: 5,
      currentCount: tasksProgress.noHeartLossWinsToday || 0,
      rewardXp: 60,
      rewardGems: 3,
      completed: (tasksProgress.noHeartLossWinsToday || 0) >= 5,
      tier: 'medium'
    },
    {
      id: "task_use_combo_5",
      description: lang === 'ru' ? 'Выполнить 5 комбо-цепочек' : 'Perform 5 combo chains',
      targetCount: 5,
      currentCount: tasksProgress.combosMadeToday || 0,
      rewardXp: 50,
      rewardGems: 2,
      completed: (tasksProgress.combosMadeToday || 0) >= 5,
      tier: 'medium'
    },
    {
      id: "task_earn_10_gems",
      description: lang === 'ru' ? 'Заработать 10 алмазов за день' : 'Earn 10 gems today',
      targetCount: 10,
      currentCount: tasksProgress.gemsEarnedToday || 0,
      rewardXp: 40,
      rewardGems: 2,
      completed: (tasksProgress.gemsEarnedToday || 0) >= 10,
      tier: 'medium'
    },

    // HARD TASKS TIER
    {
      id: "task_complete_15",
      description: lang === 'ru' ? 'Пройти 15 обычных уровней' : 'Complete 15 levels in normal mode',
      targetCount: 15,
      currentCount: tasksProgress.normalLevelsCompleted || 0,
      rewardXp: 100,
      rewardGems: 5,
      completed: (tasksProgress.normalLevelsCompleted || 0) >= 15,
      tier: 'hard'
    },
    {
      id: "task_perfect_10",
      description: lang === 'ru' ? 'Завершить 10 уровней идеально' : 'Finish 10 levels perfectly (0 mistakes)',
      targetCount: 10,
      currentCount: tasksProgress.perfectLevelsCompleted || 0,
      rewardXp: 120,
      rewardGems: 8,
      completed: (tasksProgress.perfectLevelsCompleted || 0) >= 10,
      tier: 'hard'
    },
    {
      id: "task_make_combo_10_arrow",
      description: lang === 'ru' ? 'Выполнить комбо на 10+ стрелок' : 'Perform a 10-arrow combo chain',
      targetCount: 10,
      currentCount: tasksProgress.maxComboSizeToday || 0,
      rewardXp: 100,
      rewardGems: 6,
      completed: (tasksProgress.maxComboSizeToday || 0) >= 10,
      tier: 'hard'
    },
    {
      id: "task_complete_hard_5",
      description: lang === 'ru' ? 'Пройти 5 сложных уровней (Hard/Expert)' : 'Complete 5 Hard/Expert levels',
      targetCount: 5,
      currentCount: tasksProgress.hardLevelsCompletedToday || 0,
      rewardXp: 110,
      rewardGems: 6,
      completed: (tasksProgress.hardLevelsCompletedToday || 0) >= 5,
      tier: 'hard'
    },
    {
      id: "task_earn_20_gems",
      description: lang === 'ru' ? 'Заработать 20 алмазов за день' : 'Earn 20 gems today',
      targetCount: 20,
      currentCount: tasksProgress.gemsEarnedToday || 0,
      rewardXp: 150,
      rewardGems: 5,
      completed: (tasksProgress.gemsEarnedToday || 0) >= 20,
      tier: 'hard'
    },

    // VERY HARD TASKS TIER (rewards premium Gems!)
    {
      id: "task_expert_perfect_3",
      description: lang === 'ru' ? 'Завершить 3 экспертных уровня идеально' : 'Finish 3 Expert levels perfectly (0 mistakes)',
      targetCount: 3,
      currentCount: tasksProgress.expertPerfectCompleted || 0,
      rewardXp: 150,
      rewardGems: 10,
      completed: (tasksProgress.expertPerfectCompleted || 0) >= 3,
      tier: 'very_hard'
    },
    {
      id: "task_combo_chain_x5",
      description: lang === 'ru' ? 'Выполнить комбо-эффекты на 5+ стрелок 5 раз' : 'Execute a 5-arrow combo chain 5 times',
      targetCount: 5,
      currentCount: tasksProgress.combosMadeX5 || 0,
      rewardXp: 120,
      rewardGems: 12,
      completed: (tasksProgress.combosMadeX5 || 0) >= 5,
      tier: 'very_hard'
    },
    {
      id: "task_complete_25_levels",
      description: lang === 'ru' ? 'Пройти 25 любых уровней за день' : 'Complete 25 total levels of any difficulty today',
      targetCount: 25,
      currentCount: tasksProgress.totalLevelsCompletedToday || 0,
      rewardXp: 200,
      rewardGems: 15,
      completed: (tasksProgress.totalLevelsCompletedToday || 0) >= 25,
      tier: 'very_hard'
    }
  ];

  const claimStreakReward = () => {
    playSound('score', soundPack);

    const updated = { ...profile };
    // Streak rewards: Day 1: 1, Day 2: 2, Day 3: 3, Day 4: 4, Day 5: 5, Day 6: 8, Day 7: 15 (Special Chest)
    const rewardGemsMap = [1, 2, 3, 4, 5, 8, 15];
    const rewardXpMap = [10, 20, 30, 45, 60, 80, 250];
    const index = profile.dailyStreak % 7;
    
    const gemsWon = rewardGemsMap[index];
    const xpWon = rewardXpMap[index];

    updated.gems = (updated.gems || 0) + gemsWon;
    updated.playerXp = (updated.playerXp || 0) + xpWon;
    updated.dailyStreak += 1;
    updated.lastDailyStreakClaimDate = new Date().toISOString().split('T')[0];

    if (!updated.stats.totalGemsEarned) updated.stats.totalGemsEarned = 0;
    updated.stats.totalGemsEarned += gemsWon;

    // Special Day 7 reward: Unlock rare gold frame UI if not already unlocked
    if (index === 6) {
      const uis = updated.unlockedUiStyles || [];
      if (!uis.includes('ui_golden_dust')) {
        updated.unlockedUiStyles = [...uis, 'ui_golden_dust'];
      }
    }

    onUpdateProfile(updated);
  };

  const handleClaimTask = (task: DailyTask) => {
    playSound('score', soundPack);

    const updated = { ...profile };
    updated.playerXp = (updated.playerXp || 0) + (task.rewardXp || 0);
    updated.gems = (updated.gems || 0) + (task.rewardGems || 0);

    if (!updated.stats.totalGemsEarned) updated.stats.totalGemsEarned = 0;
    updated.stats.totalGemsEarned += task.rewardGems;

    // Track completed tasks to prevent claiming repeatedly
    if (!updated.unlockedAchievements) updated.unlockedAchievements = [];
    updated.unlockedAchievements = [...updated.unlockedAchievements, `claimed_${task.id}`];

    // Propagate gem earned stats to achievements checklist
    if (!updated.tasksProgress) updated.tasksProgress = {};
    updated.tasksProgress.gemsEarnedToday = (updated.tasksProgress.gemsEarnedToday || 0) + task.rewardGems;

    if (updated.weeklyProgress) {
      updated.weeklyProgress.gemsEarned = (updated.weeklyProgress.gemsEarned || 0) + task.rewardGems;
    }

    onUpdateProfile(updated);
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const alreadyClaimedToday = profile.lastDailyStreakClaimDate === todayStr;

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
        <h1 className={`text-lg font-bold tracking-tight ${uiStyle.textPrimary}`}>{lang === 'ru' ? 'Игровая Станция' : 'Daily Station'}</h1>
        
        {/* Placeholder to keep alignment */}
        <div className="w-8 h-8" />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Daily Streak Calendar Card */}
        <div className={`border p-4 shadow-sm space-y-3.5 ${uiStyle.card}`}>
          <div className="flex justify-between items-center text-left">
            <div>
              <h2 className={`font-extrabold text-sm ${uiStyle.textPrimary}`}>{lang === 'ru' ? '7-дневная серия входов' : '7-Day Loyalty Streak'}</h2>
              <p className={`text-[11px] mt-0.5 ${uiStyle.textSecondary}`}>{lang === 'ru' ? 'Каждый день награды больше!' : 'Consecutive logins build bigger prize draws'}</p>
            </div>
            <div className={`text-right text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap leading-none h-fit ${uiStyle.badge}`}>
              {lang === 'ru' ? `Серия: ${profile.dailyStreak} дн` : `Streak: ${profile.dailyStreak} Days`}
            </div>
          </div>

          {/* Grid representation */}
          <div className="grid grid-cols-7 gap-1.5">
            {[1, 2, 3, 4, 5, 8, 15].map((gems, idx) => {
              const currentDayIndex = profile.dailyStreak % 7;
              const isClaimed = idx < currentDayIndex;
              const isAvailable = idx === currentDayIndex && !alreadyClaimedToday;

              return (
                <div
                  key={`day-${idx}`}
                  className={`flex flex-col items-center justify-between p-2 rounded-xl border text-center transition ${
                    isClaimed
                      ? (isProfileBgLight(profile)
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                          : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40')
                      : isAvailable
                        ? (isProfileBgLight(profile)
                            ? 'bg-indigo-50 border-indigo-400 text-indigo-900 shadow-[0_0_8px_rgba(99,102,241,0.25)] animate-pulse'
                            : 'bg-indigo-950/40 border-indigo-500/50 text-indigo-300 shadow-[0_0_8px_rgba(99,102,241,0.35)] animate-pulse')
                        : (isProfileBgLight(profile)
                            ? 'bg-black/5 text-slate-400 border-neutral-200'
                            : 'bg-white/5 text-slate-500 border-slate-800')
                  }`}
                >
                  <span className="text-[10px] font-bold">D{idx + 1}</span>
                  <div className="my-1.5">
                    {idx === 6 ? (
                      <span className="text-sm">🎁</span>
                    ) : (
                      <span className="text-[11px]">💎</span>
                    )}
                  </div>
                  <span className="text-[9px] font-black font-mono">+{gems}</span>
                </div>
              );
            })}
          </div>

          <button
            onClick={claimStreakReward}
            disabled={alreadyClaimedToday}
            className={`w-full py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-widest text-center transition shadow-sm focus:outline-none focus-visible:outline-none ${
              alreadyClaimedToday
                ? (isProfileBgLight(profile)
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700/30')
                : `${uiStyle.btnPrimary}`
            }`}
          >
            {alreadyClaimedToday 
              ? (lang === 'ru' ? 'Награда получена' : 'Already Claimed Today') 
              : (lang === 'ru' ? 'Забрать ежедневную награду' : 'Claim Daily Reward Gems')}
          </button>
        </div>

        {/* Daily Challenge Arenas */}
        <div className="space-y-2 text-left">
          <h2 className={`font-extrabold text-xs uppercase tracking-widest px-1 ${uiStyle.textSecondary}`}>
            {lang === 'ru' ? 'Процедурные Арены' : 'Procedural Arenas'}
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {(['easy', 'medium', 'hard'] as const).map((diff) => {
              const rewards = { easy: 1, medium: 2, hard: 3 };
              const xpRewards = { easy: 10, medium: 15, hard: 20 };
              const colors = {
                easy: 'bg-emerald-500 text-white',
                medium: 'bg-amber-500 text-white',
                hard: 'bg-rose-500 text-white',
              };

              const isLocked = (diff === 'medium' && (profile.level || 1) < 21) || (diff === 'hard' && (profile.level || 1) < 66);
              const lockRequirement = diff === 'medium' 
                ? (lang === 'ru' ? 'Ур. 21+' : 'Lvl 21+') 
                : (lang === 'ru' ? 'Ур. 66+' : 'Lvl 66+');

              const difficultyLabel = () => {
                if (diff === 'easy') return lang === 'ru' ? 'Легко' : 'Easy';
                if (diff === 'medium') return lang === 'ru' ? 'Средне' : 'Medium';
                return lang === 'ru' ? 'Сложно' : 'Hard';
              };

              return (
                <div
                  key={diff}
                  onClick={() => {
                    if (isLocked) {
                      playSound('tap', soundPack);
                      return;
                    }
                    playSound('tap', soundPack); 
                    onPlayChallenge(diff);
                  }}
                  className={`flex flex-col items-center justify-between p-3 border rounded-2xl text-center shadow-sm transition h-fit min-h-[120px] focus:outline-none focus-visible:outline-none ${uiStyle.card} border-transparent ${
                    isLocked 
                      ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-900/30' 
                      : 'cursor-pointer active:scale-97 hover:scale-102'
                  }`}
                >
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${isLocked ? 'bg-slate-500 text-slate-200' : colors[diff]}`}>
                    {difficultyLabel()}
                  </span>
                  <div className={`text-center my-1.5 space-y-0.5 ${isLocked ? 'text-slate-500' : ''}`}>
                    <div className={`text-[10px] font-black flex items-center justify-center gap-0.5 ${isLocked ? 'text-slate-500' : uiStyle.textPrimary}`}>
                      💎 {rewards[diff]}
                    </div>
                    <div className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${isLocked ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : uiStyle.badge}`}>
                      +{xpRewards[diff]} XP
                    </div>
                  </div>
                  <span className={`text-[10px] font-extrabold font-sans flex items-center gap-0.5 ${isLocked ? 'text-slate-500' : uiStyle.textPrimary + ' opacity-80 hover:opacity-100'}`}>
                    {isLocked ? `🔒 ${lockRequirement}` : (lang === 'ru' ? 'Играть' : 'Play')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Tasks checklist */}
        <div className="space-y-4 text-left">
          <h2 className={`font-extrabold text-xs uppercase tracking-widest px-1 ${uiStyle.textSecondary}`}>
            {lang === 'ru' ? 'Список ежедневных заданий' : 'Daily Tasks Checklist'}
          </h2>
          
          {['easy', 'medium', 'hard', 'very_hard'].map((tier) => {
            const tierTasks = dailyTasks.filter((t) => t.tier === tier);
            const tierTitle = tier === 'easy' 
              ? (lang === 'ru' ? '🟢 Простые Задания' : '🟢 Easy Tasks')
              : tier === 'medium'
                ? (lang === 'ru' ? '🔵 Средние Задания' : '🔵 Medium Tasks')
                : tier === 'hard'
                  ? (lang === 'ru' ? '🔴 Сложные Задания' : '🔴 Hard Tasks')
                  : (lang === 'ru' ? '💎 Особо Сложные Задания' : '💎 Very Hard Challenge Tasks');

            return (
              <div key={tier} className="space-y-2">
                <h3 className={`text-[10px] font-bold uppercase tracking-wider px-1 ${uiStyle.textSecondary}`}>
                  {tierTitle}
                </h3>
                <div className="space-y-2">
                  {tierTasks.map((task) => {
                    const claimedTag = `claimed_${task.id}`;
                    const hasClaimed = profile.unlockedAchievements?.includes(claimedTag);
                    const isCompleted = task.completed;
                    const isClaimable = isCompleted && !hasClaimed;
                    const barPercent = Math.min(100, Math.round((task.currentCount / task.targetCount) * 100));

                    return (
                      <div
                        key={task.id}
                        className={`p-3.5 border rounded-2xl shadow-sm flex items-center justify-between gap-4 transition ${uiStyle.card} ${
                          hasClaimed
                            ? 'opacity-50 saturate-50'
                            : isClaimable
                              ? `ring-1 ring-indigo-400 ${uiStyle.borderAccent}`
                              : ''
                        }`}
                      >
                        <div className="flex-1 space-y-1.5 min-w-0">
                          <p className={`font-bold text-xs leading-snug break-words ${uiStyle.textPrimary}`}>
                            {task.description}
                          </p>
                          <div className="flex items-center gap-2">
                            <div className={`h-1.5 flex-1 rounded-full overflow-hidden max-w-[120px] ${isProfileBgLight(profile) ? 'bg-black/10' : 'bg-white/10'}`}>
                              <div
                                className={`h-full rounded-full ${hasClaimed ? 'bg-zinc-400' : 'bg-indigo-600'}`}
                                style={{ width: `${barPercent}%` }}
                              />
                            </div>
                            <span className={`text-[10px] font-mono font-bold ${uiStyle.textSecondary}`}>
                              {task.currentCount}/{task.targetCount}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          {hasClaimed ? (
                            <span className={`text-xs font-semibold ${uiStyle.textSecondary}`}>{lang === 'ru' ? 'Готово' : 'Done'}</span>
                          ) : isClaimable ? (
                            <button
                              onClick={() => handleClaimTask(task)}
                              className={`py-1.5 px-3 font-bold text-[10px] uppercase tracking-wider rounded-lg transition focus:outline-none focus-visible:outline-none ${uiStyle.btnPrimary}`}
                            >
                              {lang === 'ru' ? `Получить` : `Claim`}
                            </button>
                          ) : (
                            <>
                              <div className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap font-mono my-0.5 ${uiStyle.badge}`}>
                                💎 {task.rewardGems}
                              </div>
                              <div className={`text-[9px] font-black px-2.5 py-0.5 rounded-full font-mono ${uiStyle.badge}`}>
                                +{task.rewardXp} XP
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
