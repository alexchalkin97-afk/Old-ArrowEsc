import React, { useState } from 'react';
import { UserProfile, ShopItem } from '../types';
import { getCosmeticsCatalog } from '../data/cosmeticsCatalog';
import { playSound } from '../utils/audio';
import { getUiStyle, isProfileBgLight } from '../utils/uiStyle';

interface CollectionsPanelProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onClose: () => void;
}

type CategoryType = 'theme' | 'skin' | 'sound' | 'particle' | 'background' | 'uistyle';

export default function CollectionsPanel({ profile, onUpdateProfile, onClose }: CollectionsPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('theme');
  const lang = profile.language || 'ru';
  const isEn = lang === 'en';
  const uiStyle = getUiStyle(profile.selectedUiStyle, isProfileBgLight(profile));

  const catalog = getCosmeticsCatalog(lang, profile);

  const categories: { type: CategoryType; label: string; icon: string }[] = [
    { type: 'theme', label: isEn ? 'Themes' : 'Темы', icon: '🎨' },
    { type: 'skin', label: isEn ? 'Arrow Skins' : 'Скины стрелок', icon: '🏹' },
    { type: 'sound', label: isEn ? 'Sound Packs' : 'Звуковые паки', icon: '🔊' },
    { type: 'particle', label: isEn ? 'Particles' : 'Частицы', icon: '✨' },
    { type: 'background', label: isEn ? 'Backgrounds' : 'Фоны', icon: '🖼️' },
    { type: 'uistyle', label: isEn ? 'UI Styles' : 'Стили интерфейса', icon: '📱' },
  ];

  // Calculate stats for all categories
  const getCategoryStats = (type: CategoryType) => {
    const items = catalog.filter((item) => item.type === type);
    const total = items.length;
    const owned = items.filter((item) => item.unlocked).length;
    const pct = total > 0 ? Math.floor((owned / total) * 100) : 0;
    return { owned, total, pct, items };
  };

  const currentStats = getCategoryStats(selectedCategory);

  // Rewards layout definitions
  const milestones = [
    { pct: 25, gems: 10, badge: isEn ? 'Novice' : 'Новичок' },
    { pct: 50, gems: 30, badge: isEn ? 'Collector' : 'Коллекционер' },
    { pct: 75, gems: 80, badge: isEn ? 'Expert' : 'Эксперт' },
    { pct: 100, gems: 250, badge: isEn ? 'Grandmaster' : 'Гроссмейстер' },
  ];

  const handleClaimMilestone = (type: CategoryType, goalPct: number, gems: number) => {
    const stats = getCategoryStats(type);
    if (stats.pct < goalPct) {
      // Not enough progress
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    const claimed = { ...profile.claimedCollectionMilestones };
    if (!claimed[type]) {
      claimed[type] = [];
    }

    if (claimed[type].includes(goalPct)) {
      // Already claimed
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    // Trigger unlock sequence
    playSound('unlock', profile.selectedSoundPack || 'classic');

    const updated = { ...profile };
    updated.gems = (updated.gems || 0) + gems;
    updated.stats.totalGemsEarned = (updated.stats.totalGemsEarned || 0) + gems;

    claimed[type] = [...claimed[type], goalPct];
    updated.claimedCollectionMilestones = claimed;

    // Track for tasks/achievements completion
    if (!updated.tasksProgress) updated.tasksProgress = {};
    updated.tasksProgress.collectionMilestonesClaimed = (updated.tasksProgress.collectionMilestonesClaimed || 0) + 1;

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
        <h1 className={`text-base font-bold uppercase tracking-wider ${uiStyle.textPrimary}`}>{isEn ? 'Collection Book' : 'Альбом коллекций'}</h1>
        
        {/* Placeholder to keep alignment */}
        <div className="w-8 h-8" />
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* Horizontal Category Cards select bar */}
        <div className="grid grid-cols-3 gap-2">
          {categories.map((cat) => {
            const stats = getCategoryStats(cat.type);
            const isSel = selectedCategory === cat.type;
            return (
              <button
                key={cat.type}
                onClick={() => { playSound('tap', profile.selectedSoundPack); setSelectedCategory(cat.type); }}
                className={`p-2.5 rounded-2xl flex flex-col items-center justify-between text-center border transition-all active:scale-95 text-xs ${
                  isSel
                    ? `${uiStyle.btnPrimary} border-transparent shadow-md`
                    : `${uiStyle.card} border-transparent text-slate-400 hover:scale-102`
                }`}
              >
                <span className="text-xl mb-1">{cat.icon}</span>
                <span className="font-extrabold block text-[10px] uppercase truncate w-full">{cat.label}</span>
                <span className="text-[10px] font-mono font-black opacity-80 mt-1">
                  {stats.owned}/{stats.total} ({stats.pct}%)
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Category Completion Track Card */}
        <div className={`border rounded-3xl p-5 space-y-5 shadow-lg ${uiStyle.card}`}>
          <div className="flex justify-between items-center">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest block text-indigo-500">
                {isEn ? 'ACTIVE ALMANAC' : 'ТЕКУЩИЙ АЛЬБОМ'}
              </span>
              <h2 className={`text-lg font-black tracking-tight mt-0.5 ${uiStyle.textPrimary}`}>
                {categories.find((c) => c.type === selectedCategory)?.label}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-indigo-500 font-mono">
                {currentStats.pct}%
              </span>
              <span className={`text-[9px] block font-bold uppercase ${uiStyle.textSecondary}`}>
                {isEn ? 'Completed' : 'Собрано'}
              </span>
            </div>
          </div>

          {/* Progress bar line */}
          <div className="relative pt-1">
            <div className="overflow-hidden h-2.5 text-xs flex rounded-full bg-black/10">
              <div
                style={{ width: `${currentStats.pct}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-600 transition-all duration-500"
              />
            </div>
          </div>

          {/* Milestone Chest Node claims */}
          <div className="space-y-3.5">
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-55">
              🎁 {isEn ? 'COMPLETION REWARDS' : 'НАГРАДЫ ЗА ПРОГРЕСС'}
            </h4>
            
            <div className="grid grid-cols-2 gap-2.5">
              {milestones.map((mil) => {
                const isGoalMet = currentStats.pct >= mil.pct;
                const isClaimed = profile.claimedCollectionMilestones?.[selectedCategory]?.includes(mil.pct) || false;

                let stateStyle = 'opacity-60 saturate-50';
                if (isClaimed) {
                  stateStyle = 'border-emerald-500/25 bg-emerald-50 text-emerald-800';
                } else if (isGoalMet) {
                  stateStyle = 'ring-2 ring-amber-500/20 bg-amber-50 border-amber-400 text-amber-900 shadow-[0_0_8px_rgba(245,158,11,0.15)] animate-pulse';
                }

                return (
                  <div
                    key={mil.pct}
                    className={`border rounded-2xl p-3 flex flex-col justify-between text-left relative transition-all ${uiStyle.card} ${stateStyle}`}
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black font-mono">{mil.pct}%</span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${uiStyle.badge}`}>
                          {mil.badge}
                        </span>
                      </div>
                      <div className="text-[10px] mt-2 font-black space-y-0.5">
                        <div className="text-emerald-600 flex items-center gap-0.5">💎 +{mil.gems}</div>
                      </div>
                    </div>

                    <div className="mt-3">
                      {isClaimed ? (
                        <span className="text-[10px] font-black uppercase text-emerald-600 block text-center py-1">
                          ✓ {isEn ? 'Claimed' : 'Получено'}
                        </span>
                      ) : isGoalMet ? (
                        <button
                          onClick={() => handleClaimMilestone(selectedCategory, mil.pct, mil.gems)}
                          className="w-full py-1 bg-amber-500 hover:bg-amber-600 text-slate-900 text-[10px] font-black uppercase tracking-wider rounded-lg transition active:scale-95 focus:outline-none focus-visible:outline-none cursor-pointer"
                        >
                          🎁 {isEn ? 'Claim' : 'Забрать'}
                        </button>
                      ) : (
                        <span className={`text-[9px] font-bold block text-center py-1 rounded ${uiStyle.badge}`}>
                          🔒 {isEn ? 'Locked' : 'Закрыто'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Item Checklist - Owned vs Missing */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-505">
            📑 {isEn ? 'CATALOG CHECKLIST' : 'КОНТРОЛЬНЫЙ СПИСОК'}
          </h3>

          <div className="space-y-2">
            {currentStats.items.map((item) => {
              // Rarity color mappings
              const isDarkUi = ['ui_chrome', 'ui_golden_dust', 'ui_retro_invader', 'ui_bio_slime', 'ui_brass_punk', 'ui_magma_melt'].includes(profile.selectedUiStyle || 'ui_classic');
              let rarityClass = isDarkUi
                ? 'bg-slate-500/15 text-slate-350 border border-slate-500/30'
                : 'text-slate-500 bg-slate-100 border border-neutral-200';
              if (item.rarity === 'rare') {
                rarityClass = isDarkUi
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                  : 'text-blue-600 bg-blue-50 border border-blue-200';
              } else if (item.rarity === 'epic') {
                rarityClass = isDarkUi
                  ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                  : 'text-purple-600 bg-purple-50 border border-purple-200';
              } else if (item.rarity === 'legendary') {
                rarityClass = isDarkUi
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'text-amber-700 bg-amber-50 border border-amber-200';
              } else if (item.rarity === 'mythic') {
                rarityClass = isDarkUi
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold'
                  : 'text-rose-600 bg-rose-50 border border-rose-200 font-bold';
              }

              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-3 rounded-2xl border ${uiStyle.card} ${
                    item.unlocked ? 'border-indigo-500/10' : 'opacity-60 border-transparent saturate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.unlocked ? 'bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.5)]' : 'bg-zinc-400'}`} />
                    <div>
                      <span className={`text-xs font-bold ${item.unlocked ? uiStyle.textPrimary : `${uiStyle.textSecondary} line-through font-medium`}`}>
                        {item.name}
                      </span>
                      <span className={`text-[8px] uppercase font-extrabold tracking-widest ml-2 px-1 rounded ${rarityClass}`}>
                        {item.rarity || 'common'}
                      </span>
                    </div>
                  </div>

                  <div>
                    {item.unlocked ? (
                      <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-wider">
                        {isEn ? 'OWNED' : 'ЕСТЬ'}
                      </span>
                    ) : (
                      <div className="text-right flex items-center gap-1">
                        <span className={`text-[9px] font-bold block uppercase mr-1 ${uiStyle.textSecondary}`}>
                          {isEn ? 'MISSING' : 'НЕТ'}
                        </span>
                        <span className="text-[10px] font-mono font-black text-emerald-600">
                          💎 {item.cost}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
