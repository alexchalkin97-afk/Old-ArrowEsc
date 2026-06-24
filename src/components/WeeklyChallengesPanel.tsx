import React from 'react';
import { UserProfile } from '../types';
import { playSound } from '../utils/audio';
import { getUiStyle, isProfileBgLight } from '../utils/uiStyle';

const SHOW_DEV_TOOLS = false;

interface WeeklyChallengesPanelProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onClose: () => void;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  target: number;
  currentValue: number;
  rewardXp: number;
  rewardGems: number;
}

export default function WeeklyChallengesPanel({ profile, onUpdateProfile, onClose }: WeeklyChallengesPanelProps) {
  const lang = profile.language || 'ru';
  const isEn = lang === 'en';
  const uiStyle = getUiStyle(profile.selectedUiStyle, isProfileBgLight(profile));

  // Seed default weekly stats if they don't exist
  const weekly = profile.weeklyProgress || {
    levelsCompleted: 0,
    gemsEarned: 0,
    combosMade: 0,
    hardLevelsCompleted: 0,
    lastWeeklyReset: new Date().toISOString().split('T')[0],
    claimedChallenges: [],
  };

  const challenges: Challenge[] = [
    {
      id: 'weekly_levels_100',
      title: isEn ? 'Endurance Master' : 'Мастер выносливости',
      description: isEn ? 'Complete 100 puzzle levels of any difficulty' : 'Пройдите 100 уровней головоломки любой сложности',
      target: 100,
      currentValue: weekly.levelsCompleted || 0,
      rewardXp: 500,
      rewardGems: 40,
    },
    {
      id: 'weekly_gems_50',
      title: isEn ? 'Diamond Collector' : 'Алмазный магнат',
      description: isEn ? 'Earn 50 premium Gems through levels and tasks' : 'Соберите 50 алмазов за неделю через уровни или задания',
      target: 50,
      currentValue: weekly.gemsEarned || 0,
      rewardXp: 300,
      rewardGems: 25,
    },
    {
      id: 'weekly_combos_50',
      title: isEn ? 'Combo Champion' : 'Король комбо-цепей',
      description: isEn ? 'Perform 50 combos of size x3 or greater' : 'Выполните 50 комбо размером x3 или больше',
      target: 50,
      currentValue: weekly.combosMade || 0,
      rewardXp: 200,
      rewardGems: 15,
    },
    {
      id: 'weekly_hard_20',
      title: isEn ? 'Apex Conqueror' : 'Покоритель вершин',
      description: isEn ? 'Slam and solve 20 Hard or Expert Arena challenges' : 'Пройдите 20 сложной или экспертной арены',
      target: 20,
      currentValue: weekly.hardLevelsCompleted || 0,
      rewardXp: 750,
      rewardGems: 60,
    },
  ];

  const handleClaim = (chal: Challenge) => {
    if (chal.currentValue < chal.target) {
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    const claimed = [...(weekly.claimedChallenges || [])];
    if (claimed.includes(chal.id)) {
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    playSound('unlock', profile.selectedSoundPack || 'classic');

    const updated = { ...profile };
    updated.gems = (updated.gems || 0) + chal.rewardGems;
    updated.playerXp = (updated.playerXp || 0) + chal.rewardXp;

    if (!updated.stats.totalGemsEarned) updated.stats.totalGemsEarned = 0;
    updated.stats.totalGemsEarned += chal.rewardGems;

    // Log the gems earned to the active week progress too!
    const newWeeklyProgress = {
      ...weekly,
      gemsEarned: (weekly.gemsEarned || 0) + chal.rewardGems,
      claimedChallenges: [...claimed, chal.id],
    };
    updated.weeklyProgress = newWeeklyProgress;

    onUpdateProfile(updated);
  };

  const handleResetDebug = () => {
    playSound('tap', profile.selectedSoundPack || 'classic');
    const updated = { ...profile };
    updated.weeklyProgress = {
      levelsCompleted: 0,
      gemsEarned: 0,
      combosMade: 0,
      hardLevelsCompleted: 0,
      lastWeeklyReset: new Date().toISOString().split('T')[0],
      claimedChallenges: [],
    };
    onUpdateProfile(updated);
  };

  return (
    <div className={`flex flex-col h-full select-none ${uiStyle.wrapper}`}>
      {/* Header */}
      <div className={`flex justify-between items-center px-4 py-4 border-b ${uiStyle.headerBg}`}>
        <button
          onClick={() => { playSound('tap', profile.selectedSoundPack); onClose(); }}
          className="p-1.5 hover:bg-black/10 rounded-full transition focus:outline-none focus-visible:outline-none"
        >
          <svg className={`w-5 h-5 ${uiStyle.textPrimary}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="text-center">
          <h1 className={`text-xs uppercase tracking-widest font-extrabold ${uiStyle.textSecondary}`}>{isEn ? 'Progression Track' : 'Лига достижений'}</h1>
          <h2 className={`text-sm font-black ${uiStyle.textPrimary}`}>{isEn ? 'Weekly Objectives' : 'Еженедельные задания'}</h2>
        </div>
        <div className={`flex items-center gap-1.5 font-mono font-bold text-xs px-2.5 py-1 rounded-full ${uiStyle.badge}`}>
          <span>⏰</span> 7d
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        {/* Helper Tip Card */}
        <div className={`p-4 border rounded-3xl space-y-1 ${uiStyle.card}`}>
          <h4 className="text-[10px] font-black tracking-widest uppercase text-indigo-500">
            {isEn ? 'LONG TERM BONUSES' : 'КРУПНЫЕ ПРИЗЫ'}
          </h4>
          <p className={`text-xs leading-snug ${uiStyle.textSecondary}`}>
            {isEn 
              ? 'These targets reset weekly. Complete them to earn massive Premium Gems to unlock elite shop cosmetics!' 
              : 'Эти цели сбрасываются каждую неделю. Выполняйте их, чтобы получить кучу алмазов для элитных покупок в магазине!'}
          </p>
        </div>

        {/* Challenges list */}
        <div className="space-y-3.5">
          {challenges.map((chal) => {
            const pct = Math.min(100, Math.floor((chal.currentValue / chal.target) * 100));
            const isCompleted = chal.currentValue >= chal.target;
            const isClaimed = weekly.claimedChallenges?.includes(chal.id) || false;

            return (
              <div
                key={chal.id}
                className={`p-4 rounded-3xl border transition-all ${uiStyle.card} ${
                  isClaimed
                    ? `opacity-50 saturate-50 ${isProfileBgLight(profile) ? 'border-slate-200' : 'border-slate-800'}`
                    : isCompleted
                      ? `ring-1 ring-emerald-500/30 ${uiStyle.borderAccent}`
                      : ''
                }`}
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="space-y-1">
                    <h3 className={`font-bold text-sm ${uiStyle.textPrimary}`}>{chal.title}</h3>
                    <p className={`text-xs leading-normal pr-2 ${uiStyle.textSecondary}`}>{chal.description}</p>
                  </div>
                  
                  {isClaimed ? (
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full whitespace-nowrap ${uiStyle.badge}`}>
                      Claimed
                    </span>
                  ) : isCompleted ? (
                    <button
                      onClick={() => handleClaim(chal)}
                      className="whitespace-nowrap px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-green-400 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl transition hover:scale-105 active:scale-95 focus:outline-none focus-visible:outline-none"
                    >
                      🎁 {isEn ? 'Claim' : 'Забрать'}
                    </button>
                  ) : (
                    <span className={`whitespace-nowrap text-[10px] font-black font-mono ${uiStyle.textSecondary}`}>
                      {chal.currentValue} / {chal.target}
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="mt-4 space-y-1.5">
                  <div className={`w-full rounded-full h-1.5 overflow-hidden ${isProfileBgLight(profile) ? 'bg-black/10' : 'bg-white/10'}`}>
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${isClaimed ? 'bg-zinc-400' : isCompleted ? 'bg-emerald-500' : 'bg-gradient-to-r from-emerald-500 to-indigo-500'}`}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className={`font-bold uppercase ${uiStyle.textSecondary}`}>{pct}% {isEn ? 'Completed' : 'Головоломка'}</span>
                    
                    {/* Rewards capsule list */}
                    <div className="flex gap-2 font-mono font-black">
                      <span className="text-emerald-500">💎 +{chal.rewardGems}</span>
                      <span className="text-indigo-500">+{chal.rewardXp} XP</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer reset button for testing purposes */}
      {SHOW_DEV_TOOLS && (
        <div className={`p-4 border-t flex justify-center ${uiStyle.headerBg}`}>
          <button
            onClick={handleResetDebug}
            className="text-[9px] text-zinc-500 hover:text-zinc-400 uppercase tracking-widest font-bold"
          >
            ⚙️ {isEn ? 'Reset Weekly statistics (Developer Test)' : 'Сбросить еженедельную статистику (Тест)'}
          </button>
        </div>
      )}
    </div>
  );
}
