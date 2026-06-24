import React from 'react';
import { UserProfile, GameTheme, ArrowSkin, ParticlePackName } from '../types';
import { playSound } from '../utils/audio';
import { getUiStyle, isProfileBgLight } from '../utils/uiStyle';

const SHOW_DEV_TOOLS = false;

interface SeasonTrackPanelProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onClose: () => void;
}

interface SeasonReward {
  level: number;
  freeReward: {
    type: 'gems' | 'theme' | 'skin' | 'particle';
    value: string;
    amount?: number;
    name: string;
  };
  premiumReward?: {
    type: 'gems' | 'theme' | 'skin' | 'particle';
    value: string;
    amount?: number;
    name: string;
  };
}

export default function SeasonTrackPanel({ profile, onUpdateProfile, onClose }: SeasonTrackPanelProps) {
  const lang = profile.language || 'ru';
  const isEn = lang === 'en';
  const uiStyle = getUiStyle(profile.selectedUiStyle, isProfileBgLight(profile));

  const sXp = profile.seasonXp || 0;
  const sLevel = profile.seasonLevel || 1;
  const claimed = profile.claimedSeasonRewards || [];
  const XP_PER_LEVEL = 250;

  // Real Money Checkout States
  const [checkoutVisible, setCheckoutVisible] = React.useState(false);
  const [checkoutStep, setCheckoutStep] = React.useState<'form' | 'loading' | 'success'>('form');
  const [cardNumber, setCardNumber] = React.useState('');
  const [cardExpiry, setCardExpiry] = React.useState('');
  const [cardCvc, setCardCvc] = React.useState('');
  const [paymentError, setPaymentError] = React.useState('');

  // 10 tiers of custom seasonal items
  const rewards: SeasonReward[] = [
    {
      level: 1,
      freeReward: { type: 'gems', value: 'gems', amount: 2, name: isEn ? '2 Gems' : '2 Алмаза' },
      premiumReward: { type: 'gems', value: 'gems', amount: 10, name: isEn ? '10 Gems' : '10 Алмазов' },
    },
    {
      level: 2,
      freeReward: { type: 'gems', value: 'gems', amount: 5, name: isEn ? '5 Gems' : '5 Алмазов' },
      premiumReward: { type: 'gems', value: 'gems', amount: 15, name: isEn ? '15 Gems' : '15 Алмазов' },
    },
    {
      level: 3,
      freeReward: { type: 'particle', value: 'stars', name: isEn ? 'Stars Dust Pack' : 'След «Космические Звезды»' },
      premiumReward: { type: 'theme', value: 'terminal', name: isEn ? 'Retro Terminal Theme' : 'Тема «Ретро Терминал»' },
    },
    {
      level: 4,
      freeReward: { type: 'gems', value: 'gems', amount: 6, name: isEn ? '6 Gems' : '6 Алмазов' },
      premiumReward: { type: 'gems', value: 'gems', amount: 25, name: isEn ? '25 Gems' : '25 Алмазов' },
    },
    {
      level: 5,
      freeReward: { type: 'skin', value: 'wood', name: isEn ? 'Warm Oak wood skin' : 'Деревянные Rustic' },
      premiumReward: { type: 'skin', value: 'neon', name: isEn ? 'Electric Neon arrow style' : 'Неоновые Lightwave' },
    },
    {
      level: 6,
      freeReward: { type: 'gems', value: 'gems', amount: 8, name: isEn ? '8 Gems' : '8 Алмазов' },
      premiumReward: { type: 'particle', value: 'glitter', name: isEn ? 'Rainbow Glitter Trails' : 'Радужные Блестки' },
    },
    {
      level: 7,
      freeReward: { type: 'theme', value: 'pastel', name: isEn ? 'Pastel Dream Theme' : 'Тема «Пастельная Мечта»' },
      premiumReward: { type: 'theme', value: 'luxury', name: isEn ? 'Imperial Luxury theme' : 'Тема «Золотая Роскошь»' },
    },
    {
      level: 8,
      freeReward: { type: 'gems', value: 'gems', amount: 10, name: isEn ? '10 Gems' : '10 Алмазов' },
      premiumReward: { type: 'gems', value: 'gems', amount: 50, name: isEn ? '50 Gems' : '50 Алмазов' },
    },
    {
      level: 9,
      freeReward: { type: 'gems', value: 'gems', amount: 12, name: isEn ? '12 Gems' : '12 Алмазов' },
      premiumReward: { type: 'skin', value: 'obsidian', name: isEn ? 'Volcanic Obsidian Set' : 'Скин «Реактивный Обсидиан»' },
    },
    {
      level: 10,
      freeReward: { type: 'skin', value: 'golden', name: isEn ? 'Imperial Gold Skin' : 'Императорские Золотые стрелы' },
      premiumReward: { type: 'skin', value: 'prestige_cosmic', name: isEn ? 'Mythic Cosmic Skin' : 'Космические Стрелы Престижа' },
    },
  ];

  const pctToNextLevel = Math.min(100, Math.floor((sXp / XP_PER_LEVEL) * 100));

  const handleClaimFreeReward = (reward: SeasonReward) => {
    if (sLevel < reward.level) {
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    if (claimed.includes(reward.level)) {
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    playSound('unlock', profile.selectedSoundPack || 'classic');

    const updated = { ...profile };
    const fre = reward.freeReward;

    // Apply the reward
    if (fre.type === 'gems' && fre.amount) {
      updated.gems = (updated.gems || 0) + fre.amount;
      updated.stats.totalGemsEarned = (updated.stats.totalGemsEarned || 0) + fre.amount;
    } else if (fre.type === 'theme') {
      if (!updated.unlockedThemes.includes(fre.value as GameTheme)) {
        updated.unlockedThemes = [...updated.unlockedThemes, fre.value as GameTheme];
      }
    } else if (fre.type === 'skin') {
      if (!updated.unlockedSkins.includes(fre.value as ArrowSkin)) {
        updated.unlockedSkins = [...updated.unlockedSkins, fre.value as ArrowSkin];
      }
    } else if (fre.type === 'particle') {
      if (!updated.unlockedParticlePacks.includes(fre.value as ParticlePackName)) {
        updated.unlockedParticlePacks = [...updated.unlockedParticlePacks, fre.value as ParticlePackName];
      }
    }

    updated.claimedSeasonRewards = [...claimed, reward.level];
    onUpdateProfile(updated);
  };

  const handleClaimPremiumReward = (reward: SeasonReward) => {
    if (!profile.hasPremiumPass) {
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    if (sLevel < reward.level) {
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    const claimedPremium = profile.claimedSeasonPremiumRewards || [];
    if (claimedPremium.includes(reward.level)) {
      playSound('hit', profile.selectedSoundPack || 'classic');
      return;
    }

    playSound('unlock', profile.selectedSoundPack || 'classic');

    const updated = { ...profile };
    const prem = reward.premiumReward;

    if (prem) {
      if (prem.type === 'gems' && prem.amount) {
        updated.gems = (updated.gems || 0) + prem.amount;
        if (!updated.stats) {
          updated.stats = { totalMistakes: 0, totalMoves: 0, levelsCompleted: 0, noMistakeLevels: 0, totalCoinsEarned: 0, totalGemsEarned: 0 };
        }
        updated.stats.totalGemsEarned = (updated.stats.totalGemsEarned || 0) + prem.amount;
      } else if (prem.type === 'theme') {
        if (!updated.unlockedThemes.includes(prem.value as GameTheme)) {
          updated.unlockedThemes = [...updated.unlockedThemes, prem.value as GameTheme];
        }
      } else if (prem.type === 'skin') {
        if (!updated.unlockedSkins.includes(prem.value as ArrowSkin)) {
          updated.unlockedSkins = [...updated.unlockedSkins, prem.value as ArrowSkin];
        }
      } else if (prem.type === 'particle') {
        if (!updated.unlockedParticlePacks.includes(prem.value as ParticlePackName)) {
          updated.unlockedParticlePacks = [...updated.unlockedParticlePacks, prem.value as ParticlePackName];
        }
      }
    }

    updated.claimedSeasonPremiumRewards = [...claimedPremium, reward.level];
    onUpdateProfile(updated);
  };

  const grantFreeSeasonXpDebug = () => {
    playSound('tap', profile.selectedSoundPack);
    const updated = { ...profile };
    let curXp = (updated.seasonXp || 0) + 125;
    let curLvl = updated.seasonLevel || 1;

    while (curXp >= XP_PER_LEVEL && curLvl < 10) {
      curXp -= XP_PER_LEVEL;
      curLvl += 1;
    }

    updated.seasonXp = curXp;
    updated.seasonLevel = curLvl;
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
          <span className="text-[10px] text-fuchsia-500 font-extrabold uppercase tracking-widest block">
            {isEn ? 'VIBRANT PASS' : 'ПРОПУСК «ГОРИЗОНТ»'}
          </span>
          <h1 className={`text-sm font-black uppercase ${uiStyle.textPrimary}`}>{isEn ? 'Season 1 Progression' : 'Сезон 1: Новая веха'}</h1>
        </div>
        
        {/* Placeholder to keep alignment */}
        <div className="w-8 h-8" />
      </div>

      {/* Seasonal Profile progress card */}
      <div className={`p-5 border-b text-center space-y-3.5 ${uiStyle.card}`}>
        <div className="flex justify-between items-center text-xs px-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-fuchsia-500 to-indigo-600 flex items-center justify-center font-black text-white shadow-md">
              {sLevel}
            </div>
            <div className={`text-left font-bold ${uiStyle.textPrimary}`}>
              <span>{isEn ? 'Season Tier' : 'Уровень Боевого пропуска'}</span>
              <span className={`text-[10px] block font-mono ${uiStyle.textSecondary}`}>
                {sLevel === 10 ? 'MAXED' : `${sXp} / ${XP_PER_LEVEL} Season XP`}
              </span>
            </div>
          </div>
          {sLevel < 10 && (
            <span className={`text-[10px] font-mono font-bold ${uiStyle.textSecondary}`}>
              {XP_PER_LEVEL - sXp} XP {isEn ? 'TO NEXT LEVEL' : 'ДО СЛЕДУЮГО'}
            </span>
          )}
        </div>

        {sLevel < 10 ? (
          <div className={`relative w-full h-3.5 rounded-full overflow-hidden ${isProfileBgLight(profile) ? 'bg-black/10' : 'bg-white/10'}`}>
            <div
              style={{ width: `${pctToNextLevel}%` }}
              className="h-full bg-gradient-to-r from-fuchsia-500 via-pink-500 to-indigo-500 transition-all duration-300 rounded-full"
            />
          </div>
        ) : (
          <div className="py-1 bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-500 rounded-2xl text-[10px] font-extrabold uppercase tracking-widest shadow-md">
            ⭐ {isEn ? 'Maximum Season Tier Completed!' : 'Боевой Пропуск полностью завершен!'} ⭐
          </div>
        )}
      </div>

      {/* Buy Premium / Golden Pass banner */}
      <div className={`mx-4 mt-4 p-4 border rounded-3xl flex justify-between items-center bg-gradient-to-r from-amber-500/10 via-amber-400/10 to-transparent border-amber-500/20`}>
        <div className="space-y-0.5 pr-2">
          <h3 className={`text-xs font-black uppercase flex items-center gap-1.5 text-amber-500`}>
            <span>👑</span> {isEn ? 'Premium Golden Pass' : 'Золотой Пропуск'}
          </h3>
          <p className="text-[10px] text-slate-400 font-medium">
            {isEn 
              ? 'Unlock outstanding premium rewards at each tier!' 
              : 'Откройте супер-награды на каждом уровне!'}
          </p>
        </div>

        {profile.hasPremiumPass ? (
          <div className="px-3 py-1.5 bg-amber-500/25 text-amber-400 border border-amber-500/40 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center gap-1 shrink-0 animate-pulse">
            <span>✓</span> {isEn ? 'ACTIVE' : 'АКТИВЕН'}
          </div>
        ) : (
          <button
            onClick={() => {
              playSound('tap', profile.selectedSoundPack);
              setCheckoutVisible(true);
            }}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:scale-103 active:scale-95 text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-wider shadow-[0_0_12px_rgba(245,158,11,0.35)] transition flex items-center gap-1.5 shrink-0 font-sans"
          >
            💎 {isEn ? '120 GEMS' : '120 АЛМАЗОВ'}
          </button>
        )}
      </div>

      {/* Reward Track Scroll Grid */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        <div className="space-y-3">
          {rewards.map((rew) => {
            const isUnlocked = sLevel >= rew.level;
            const isClaimed = claimed.includes(rew.level);
            const isPremiumClaimed = (profile.claimedSeasonPremiumRewards || []).includes(rew.level);

            return (
              <div
                key={rew.level}
                className={`border rounded-3xl overflow-hidden shadow-lg transition-all ${uiStyle.card} ${
                  isUnlocked 
                    ? `border-indigo-500/25` 
                    : 'opacity-70 border-transparent saturate-50'
                }`}
              >
                {/* Level indicator */}
                <div className={`flex justify-between items-center px-4 py-1.5 border-b ${uiStyle.headerBg}`}>
                  <span className={`text-[10px] font-extrabold uppercase font-mono ${uiStyle.textSecondary}`}>
                    {isEn ? `LEVEL ${rew.level}` : `УРОВЕНЬ ${rew.level}`}
                  </span>
                  
                  {isClaimed && (!rew.premiumReward || isPremiumClaimed || !profile.hasPremiumPass) ? (
                    <span className="text-[9px] text-emerald-500 font-black uppercase tracking-wider">
                      Claimed ✓
                    </span>
                  ) : isUnlocked ? (
                    <span className="text-[9px] text-fuchsia-500 font-black uppercase tracking-widest animate-pulse">
                      Unlocked! 🌟
                    </span>
                  ) : (
                    <span className={`text-[9px] font-black uppercase ${uiStyle.textSecondary}`}>
                      Locked 🔒
                    </span>
                  )}
                </div>

                {/* Free vs Premium side-by-side grids */}
                <div className="grid grid-cols-2 p-3 gap-2.5">
                  {/* FREE PASS REWARD */}
                  <div className={`p-3 border rounded-2xl flex flex-col justify-between text-center relative space-y-3.5 ${uiStyle.card}`}>
                    <span className={`absolute left-2.5 top-2 text-[8px] font-black uppercase px-1.5 py-0.5 rounded font-sans ${uiStyle.badge}`}>
                      {isEn ? 'FREE' : 'БЕСПЛАТНО'}
                    </span>

                    <div className="pt-2">
                      <span className={`text-3xl block select-none rounded-full w-12 h-12 flex items-center justify-center mx-auto font-sans ${isProfileBgLight(profile) ? 'bg-black/5' : 'bg-white/5'}`}>
                        {rew.freeReward.type === 'gems' ? '💎' : '🎁'}
                      </span>
                      <h3 className={`text-xs font-extrabold mt-2 leading-tight ${uiStyle.textPrimary}`}>
                        {rew.freeReward.name}
                      </h3>
                    </div>

                    {isClaimed ? (
                      <span className={`text-[10px] font-bold block py-1 ${uiStyle.textSecondary}`}>
                        ✓ {isEn ? 'Claimed' : 'Получена'}
                      </span>
                    ) : isUnlocked ? (
                      <button
                        onClick={() => handleClaimFreeReward(rew)}
                        className={`w-full py-1 text-[10px] font-black uppercase rounded-xl transition active:scale-95 cursor-pointer focus:outline-none focus-visible:outline-none ${uiStyle.btnPrimary}`}
                      >
                        {isEn ? 'CLAIM' : 'ЗАБРАТЬ'}
                      </button>
                    ) : (
                      <span className={`text-[10px] px-2 py-0.5 rounded block text-center ${uiStyle.badge}`}>
                        🔒 Lvl {rew.level}
                      </span>
                    )}
                  </div>

                  {/* PREMIUM PASS REWARD */}
                  <div className={`p-3 border rounded-2xl flex flex-col justify-between text-center relative space-y-3.5 ${
                    profile.hasPremiumPass ? 'border-amber-500/35 bg-amber-500/5' : 'opacity-80 saturate-75'
                  } ${uiStyle.card}`}>
                    <span className="absolute left-2.5 top-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[8px] font-black uppercase px-1.5 py-0.5 rounded font-sans shadow-sm">
                      {isEn ? 'GOLDEN PASS' : 'ЗОЛОТОЙ'}
                    </span>

                    <div className="pt-2">
                      <span className="text-3xl block select-none bg-amber-500/10 rounded-full w-12 h-12 flex items-center justify-center mx-auto font-sans">
                        {rew.premiumReward?.type === 'gems' ? '💎' : '👑'}
                      </span>
                      <h3 className={`text-xs font-extrabold mt-2 leading-tight ${uiStyle.textPrimary}`}>
                        {rew.premiumReward?.name}
                      </h3>
                    </div>

                    {!profile.hasPremiumPass ? (
                      <span className="text-[9px] text-amber-500 font-extrabold uppercase py-1 tracking-wider bg-amber-500/10 rounded-xl px-1">
                        {isEn ? 'LOCKED (GOLD)' : 'БЛОК. (ЗОЛОТОЙ)'}
                      </span>
                    ) : isPremiumClaimed ? (
                      <span className={`text-[10px] font-bold block py-1 ${uiStyle.textSecondary}`}>
                        ✓ {isEn ? 'Claimed' : 'Получена'}
                      </span>
                    ) : isUnlocked ? (
                      <button
                        onClick={() => handleClaimPremiumReward(rew)}
                        className={`w-full py-1 text-[10px] font-black uppercase rounded-xl transition active:scale-95 cursor-pointer focus:outline-none focus-visible:outline-none bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-extrabold hover:brightness-110`}
                      >
                        {isEn ? 'CLAIM' : 'ЗАБРАТЬ'}
                      </button>
                    ) : (
                      <span className={`text-[10px] px-2 py-0.5 rounded block text-center ${uiStyle.badge}`}>
                        🔒 Lvl {rew.level}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer debug button */}
      {SHOW_DEV_TOOLS && (
        <div className={`p-4 border-t flex justify-center gap-2 ${uiStyle.headerBg}`}>
          <button
            onClick={grantFreeSeasonXpDebug}
            className="text-[9px] text-zinc-500 hover:text-zinc-400 uppercase tracking-widest font-bold"
          >
            ⚡ {isEn ? 'Add 125 Season XP (Developer Test)' : 'Добавить 125 Season XP (Тест)'}
          </button>
        </div>
      )}

      {checkoutVisible && (() => {
        const cost = 120;
        const currentGems = profile.gems || 0;
        const canAfford = currentGems >= cost;

        const handleActivatePass = () => {
          if (!canAfford) {
            playSound('hit', profile.selectedSoundPack);
            setPaymentError(isEn ? 'Not enough Gems!' : 'Недостаточно Альмазов!');
            return;
          }

          setPaymentError('');
          setCheckoutStep('loading');

          setTimeout(() => {
            setCheckoutStep('success');
            playSound('unlock', profile.selectedSoundPack);

            const updatedProfile = { 
              ...profile,
              gems: Math.max(0, currentGems - cost),
              hasPremiumPass: true
            };
            onUpdateProfile(updatedProfile);
            
            setTimeout(() => {
              setCheckoutVisible(false);
              setCheckoutStep('form');
            }, 1200);
          }, 1000);
        };

        return (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
            <div className={`p-6 w-full max-w-[320px] space-y-4 shadow-2xl border flex flex-col justify-between ${uiStyle.card} ${uiStyle.cornerRadius}`}>
              
              {checkoutStep === 'form' && (
                <>
                  <div className="flex justify-between items-center pb-2 border-b border-white/10">
                    <h3 className={`font-black uppercase text-xs tracking-wider ${uiStyle.textPrimary}`}>
                      👑 {isEn ? 'Activate VIP Pass' : 'Активация Золотого Пропуска'}
                    </h3>
                    <button
                      onClick={() => { playSound('tap', profile.selectedSoundPack); setCheckoutVisible(false); }}
                      className="text-slate-400 hover:text-white text-base select-none leading-none px-2 py-1 focus:outline-none"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="text-center py-2 space-y-3">
                    <div className="w-16 h-16 bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 rounded-full flex items-center justify-center text-3xl mx-auto shadow-[0_0_15px_rgba(245,158,11,0.4)] animate-bounce" style={{ animationDuration: '3s' }}>
                      👑
                    </div>
                    <div>
                      <h4 className={`text-xs font-black uppercase ${uiStyle.textPrimary}`}>
                        {isEn ? 'Premium Season Pass' : 'Сезонный Золотой Пропуск'}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                        {isEn 
                          ? 'Unlock exquisite custom layouts, prestige skins, music packs, and bonus diamonds at every single level!' 
                          : 'Откройте уникальные темы, престижные скины, звуки и дополнительные алмазы на каждом уровне!'}
                      </p>
                    </div>

                    <div className="p-3 bg-slate-100 dark:bg-black/40 rounded-2xl border border-slate-200 dark:border-white/10 space-y-1.5 font-sans">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-600 dark:text-slate-300">{isEn ? 'Cost:' : 'Стоимость:'}</span>
                        <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1 font-extrabold">💎 {cost}</span>
                      </div>
                      <div className="flex justify-between text-xs font-bold border-t border-slate-200 dark:border-white/10 pt-1.5">
                        <span className="text-slate-600 dark:text-slate-300">{isEn ? 'Your Balance:' : 'Ваш баланс:'}</span>
                        <span className={`${canAfford ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-450 font-black'} flex items-center gap-1 font-extrabold`}>
                          💎 {currentGems}
                        </span>
                      </div>
                    </div>
                  </div>

                  {paymentError && (
                    <p className="text-[10px] text-center font-black text-rose-450 text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-1 rounded animate-pulse">
                      ⚠️ {paymentError}
                    </p>
                  )}

                  <button
                    onClick={handleActivatePass}
                    disabled={!canAfford}
                    className={`w-full py-3 font-black uppercase text-xs tracking-widest rounded-xl shadow-lg transition-all duration-200 ${
                      canAfford 
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:scale-103 active:scale-97' 
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                    }`}
                  >
                    {canAfford 
                      ? (isEn ? `UNLOCK FOR ${cost} GEMS` : `ОТКРЫТЬ ЗА ${cost} АЛМАЗОВ`)
                      : (isEn ? 'NOT ENOUGH GEMS' : 'НЕ ХВАТАЕТ АЛМАЗОВ')}
                  </button>
                </>
              )}

              {checkoutStep === 'loading' && (
                <div className="flex flex-col items-center justify-center py-12 space-y-4 animate-pulse text-center">
                  <div className="w-12 h-12 rounded-full border-4 border-t-amber-400 border-r-transparent border-slate-705 border-slate-700 animate-spin" />
                  <p className="text-xs text-slate-300 font-extrabold uppercase tracking-widest">
                    {isEn ? 'UNIFYING MATRIX...' : 'АКТИВАЦИЯ ЛИЦЕНЗИИ...'}
                  </p>
                  <p className="text-[9px] text-zinc-500 font-bold font-mono">SECURE TRANSACTION</p>
                </div>
              )}

              {checkoutStep === 'success' && (
                <div className="text-center py-8 space-y-4 animate-fade-in">
                  <div className="w-16 h-16 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full flex items-center justify-center text-3xl mx-auto animate-bounce">
                    ✨
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black uppercase text-amber-450 text-amber-400 tracking-wider">
                      {isEn ? 'PASS UNLOCKED!' : 'ПРОПУСК РАЗБЛОКИРОВАН!'}
                    </h4>
                    <p className="text-xs text-slate-300 font-bold">
                      {isEn ? 'Vibrant Pass is now Active!' : 'Золотой Пропуск успешно активирован!'}
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        );
      })()}
    </div>
  );
}
