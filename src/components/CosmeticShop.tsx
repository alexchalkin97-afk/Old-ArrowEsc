import React, { useState } from 'react';
import { UserProfile, GameTheme, ArrowSkin, SoundPackName, ParticlePackName, ShopItem } from '../types';
import { getCosmeticsCatalog } from '../data/cosmeticsCatalog';
import { playSound } from '../utils/audio';
import { t } from '../utils/lang';
import { getUiStyle, isProfileBgLight } from '../utils/uiStyle';
import { checkGameplayContrast } from '../utils/contrast';

interface CosmeticShopProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onClose: () => void;
}

type ShopTab = 'theme' | 'skin' | 'sound' | 'particle' | 'background' | 'uistyle';

export default function CosmeticShop({ profile, onUpdateProfile, onClose }: CosmeticShopProps) {
  const showDonationBanners = false; // Toggle to true to restore real money donations
  const [activeTab, setActiveTab] = useState<ShopTab>('theme');
  const [pendingBackgroundItem, setPendingBackgroundItem] = useState<ShopItem | null>(null);
  const [purchasedItemCelebration, setPurchasedItemCelebration] = useState<ShopItem | null>(null);
  const selectedPreviewItem = null;
  const setSelectedPreviewItem = (_item: ShopItem | null) => {};
  
  // Simulated Checkout states
  const [checkoutItem, setCheckoutItem] = useState<'gems' | 'no_ads' | 'premium_pass' | 'skips_pack' | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'loading' | 'success'>('form');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardHolder] = useState('CHALLENGER PLAYER');
  const [paymentError, setPaymentError] = useState('');

  const soundPack = profile.selectedSoundPack;
  const lang = profile.language || 'ru';
  const isEn = lang === 'en';
  const uiStyle = getUiStyle(profile.selectedUiStyle, isProfileBgLight(profile));

  // Load complete dynamic offerings
  const shopItems = getCosmeticsCatalog(lang, profile);
  const filteredItems = shopItems.filter((item) => item.type === activeTab);

  const handleItemPress = (item: ShopItem) => {
    playSound('tap', soundPack);
    const pLevel = profile.playerLevel || 1;

    // Check light/dark theme vs background compatibility
    const isThemeLight = profile.selectedTheme === 'classic' || profile.selectedTheme === 'pastel';
    const isItemBgLight = item.id === 'bg_meadow' || item.id === 'bg_parchment';
    const isMismatch = item.type === 'background' && item.id !== 'bg_slate' && ((isThemeLight && !isItemBgLight) || (!isThemeLight && isItemBgLight));

    if (isMismatch) {
      if (!item.unlocked) {
        if (item.requiredLevel && pLevel < item.requiredLevel) {
          playSound('hit', soundPack);
          return;
        }
        const hasFunds = item.currency === 'coins'
          ? (profile.coins || 0) >= item.cost
          : (profile.gems || 0) >= item.cost;
        if (!hasFunds) {
          playSound('hit', soundPack);
          return;
        }
      }
      setPendingBackgroundItem(item);
      return;
    }

    // 1. Equip logic
    if (item.unlocked) {
      const updatedProfile = { ...profile };

      if (item.type === 'theme') {
        updatedProfile.selectedTheme = item.value as GameTheme;
      } else if (item.type === 'skin') {
        updatedProfile.selectedSkin = item.value as ArrowSkin;
      } else if (item.type === 'sound') {
        updatedProfile.selectedSoundPack = item.value as SoundPackName;
      } else if (item.type === 'particle') {
        updatedProfile.selectedParticlePack = item.value as ParticlePackName;
      } else if (item.type === 'background') {
        updatedProfile.selectedBackground = item.id;
      } else if (item.type === 'uistyle') {
        updatedProfile.selectedUiStyle = item.id;
      }

      onUpdateProfile(updatedProfile);
      playSound('unlock', soundPack);
      return;
    }

    // 2. Buy logic
    // Level boundary check
    if (item.requiredLevel && pLevel < item.requiredLevel) {
      playSound('hit', soundPack);
      return;
    }

    // Cost check and deduction based on correct currency
    if (item.currency === 'coins') {
      const currentCoins = profile.coins || 0;
      if (currentCoins >= item.cost) {
        const updatedProfile = { ...profile };
        updatedProfile.coins = currentCoins - item.cost;
        applyUnlockToProfile(updatedProfile, item);
      } else {
        playSound('hit', soundPack);
      }
    } else {
      const currentGems = profile.gems || 0;
      if (currentGems >= item.cost) {
        const updatedProfile = { ...profile };
        updatedProfile.gems = currentGems - item.cost;
        applyUnlockToProfile(updatedProfile, item);
      } else {
        playSound('hit', soundPack);
      }
    }
  };

  const applyUnlockToProfile = (updatedProfile: UserProfile, item: ShopItem) => {
    if (item.type === 'theme') {
      updatedProfile.unlockedThemes = [...(profile.unlockedThemes || []), item.value as GameTheme];
    } else if (item.type === 'skin') {
      updatedProfile.unlockedSkins = [...(profile.unlockedSkins || []), item.value as ArrowSkin];
    } else if (item.type === 'sound') {
      updatedProfile.unlockedSoundPacks = [...(profile.unlockedSoundPacks || []), item.value as SoundPackName];
    } else if (item.type === 'particle') {
      updatedProfile.unlockedParticlePacks = [...(profile.unlockedParticlePacks || []), item.value as ParticlePackName];
    } else if (item.type === 'background') {
      const bgs = profile.unlockedBackgrounds || [];
      updatedProfile.unlockedBackgrounds = [...bgs, item.id];
    } else if (item.type === 'uistyle') {
      const uis = profile.unlockedUiStyles || [];
      updatedProfile.unlockedUiStyles = [...uis, item.id];
    }

    // Progress collection milestone count stats if needed
    if (!updatedProfile.tasksProgress) updatedProfile.tasksProgress = {};
    updatedProfile.tasksProgress.totalCosmeticsBought = (updatedProfile.tasksProgress.totalCosmeticsBought || 0) + 1;

    onUpdateProfile(updatedProfile);
    playSound('score', soundPack);
    setPurchasedItemCelebration(item);
  };

  const isItemEquipped = (item: ShopItem) => {
    if (item.type === 'theme') return profile.selectedTheme === item.value;
    if (item.type === 'skin') return profile.selectedSkin === item.value;
    if (item.type === 'sound') return profile.selectedSoundPack === item.value;
    if (item.type === 'particle') return profile.selectedParticlePack === item.value;
    if (item.type === 'background') return profile.selectedBackground === item.id;
    if (item.type === 'uistyle') return profile.selectedUiStyle === item.id;
    return false;
  };

  React.useEffect(() => {
    const activeEquippedItem = shopItems.find(
      (item) => item.type === activeTab && isItemEquipped(item)
    );
    if (activeEquippedItem) {
      setSelectedPreviewItem(activeEquippedItem);
    } else {
      const firstOfType = shopItems.find((item) => item.type === activeTab);
      setSelectedPreviewItem(firstOfType || null);
    }
  }, [activeTab, profile.selectedTheme, profile.selectedSkin, profile.selectedSoundPack, profile.selectedParticlePack, profile.selectedBackground, profile.selectedUiStyle]);

  const getTabLabel = (tab: ShopTab) => {
    if (tab === 'theme') return lang === 'ru' ? 'Цветовые темы' : 'Color Themes';
    if (tab === 'skin') return lang === 'ru' ? 'Вид стрелок' : 'Arrow Models';
    if (tab === 'sound') return lang === 'ru' ? 'Звуковые эффекты' : 'Soundpacks';
    if (tab === 'particle') return lang === 'ru' ? 'Шлейфы стрелок' : 'Arrow Trails';
    if (tab === 'background') return lang === 'ru' ? 'Фоновые обои' : 'Background Wallpapers';
    return lang === 'ru' ? 'Оформление окон' : 'UI Window Styles';
  };

  const getCategoryCount = (tab: ShopTab) => {
    const items = shopItems.filter(i => i.type === tab);
    const total = items.length;
    const unlocked = items.filter(i => i.unlocked).length;
    return `${unlocked}/${total}`;
  };

  const getCategoryIcon = (tab: ShopTab) => {
    switch (tab) {
      case 'theme': return '🎨';
      case 'skin': return '🎯';
      case 'sound': return '🔊';
      case 'particle': return '✨';
      case 'background': return '🖼️';
      case 'uistyle': return '⚙️';
      default: return '🎁';
    }
  };

  const checkTabNotification = (tab: ShopTab) => {
    const pLevel = profile.playerLevel || 1;
    const currentCoins = profile.coins || 0;
    const currentGems = profile.gems || 0;
    const items = shopItems.filter((i) => i.type === tab);
    return items.some((item) => {
      if (item.unlocked) return false;
      if (item.requiredLevel && pLevel < item.requiredLevel) return false;
      if (item.currency === 'coins') {
        return currentCoins >= item.cost;
      } else {
        return currentGems >= item.cost;
      }
    });
  };

  const handleCardNumberChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digitsOnly.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  const handleExpiryChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    if (clean.length > 2) {
      setCardExpiry(`${clean.slice(0, 2)}/${clean.slice(2, 4)}`);
    } else {
      setCardExpiry(clean);
    }
  };

  const handleCvcChange = (val: string) => {
    setCardCvc(val.replace(/\D/g, '').slice(0, 3));
  };

  const getTabRounding = (styleId: string | undefined) => {
    if (styleId === 'ui_sharp') return 'rounded-none';
    if (styleId === 'ui_retro_invader') return 'rounded-md';
    return 'rounded-xl';
  };

  const getStyleRingColor = (styleId: string | undefined, isLight: boolean) => {
    switch (styleId) {
      case 'ui_sharp': return isLight ? 'ring-zinc-900/45' : 'ring-zinc-100/40';
      case 'ui_neumorph': return 'ring-indigo-400/45';
      case 'ui_chrome': return 'ring-sky-500/45';
      case 'ui_golden_dust': return 'ring-amber-500/45';
      case 'ui_retro_invader': return 'ring-green-500/40';
      case 'ui_bio_slime': return 'ring-lime-500/44';
      case 'ui_brass_punk': return 'ring-amber-700/45';
      case 'ui_magma_melt': return 'ring-red-600/40';
      case 'ui_minimal_slate': return 'ring-slate-500/40';
      case 'ui_classic':
      default:
        return 'ring-indigo-600/35';
    }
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
          {isEn ? 'Cosmetics Vault' : 'Косметический магазин'}
        </h1>
        
        {/* Placeholder to keep alignment */}
        <div className="w-8 h-8" />
       </div>

      {/* Main content scroll engine containing categories and promos */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">

        {/* Real Money Promo Section (Gems + No Ads + Golden Pass + Skips) as majestic promotional tiles */}
        <div className="space-y-3.5">
          <p className={`text-[9px] font-black uppercase tracking-widest ${uiStyle.textSecondary}`}>
            {isEn ? 'PREMIUM STORE (REAL MONEY)' : 'ПРЕМИУМ УЛУЧШЕНИЯ'}
          </p>
          
          <div className="grid grid-cols-1 gap-3">
            {/* Banner 1: Buy Gems */}
            {showDonationBanners && (
              <div
                onClick={() => {
                  playSound('hit', soundPack);
                }}
                className="p-4 rounded-3xl bg-gradient-to-r from-amber-500/10 via-pink-600/15 to-indigo-600/15 border border-amber-500/20 relative overflow-hidden opacity-50 cursor-not-allowed flex justify-between items-center"
              >
                <div className="absolute top-2 right-2 bg-rose-500 text-white font-extrabold text-[7px] uppercase tracking-widest px-2 py-0.5 rounded-full select-none z-10">
                  {isEn ? 'DISABLED' : 'ОТКЛЮЧЕНО ПОКА'}
                </div>
                <div className="flex gap-3.5 items-center">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-xl flex items-center justify-center border border-amber-500/20 select-none shrink-0" style={{ animationDuration: '3s' }}>
                    💎
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-wider text-amber-500">
                      {isEn ? '+1,000 GEMS PACK' : '+1000 АЛМАЗОВ'}
                    </h3>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                      {isEn ? 'Durable premium coin gems for premium customizations!' : 'Пополнить баланс алмазов для покупки редких скинов и стилей!'}
                    </p>
                    <p className="text-xs font-black text-rose-400 mt-1.5 flex items-center gap-1 font-mono">
                      <span>💳</span> {isEn ? '$2.49 USD' : '199 ₽'}
                    </p>
                  </div>
                </div>
                <span className="hidden xs:inline-block bg-white/5 text-white/40 font-extrabold text-[8px] uppercase tracking-widest px-2.5 py-1 rounded-full shrink-0">
                  {isEn ? 'SOON' : 'СКОРО'}
                </span>
              </div>
            )}

            {/* Banner 2: Disable Ads */}
            {showDonationBanners && (
              <div
                onClick={() => {
                  playSound('hit', soundPack);
                }}
                className={`p-4 rounded-3xl border border-emerald-500/20 relative overflow-hidden opacity-50 cursor-not-allowed flex justify-between items-center`}
              >
                <div className="absolute top-2 right-2 bg-rose-500 text-white font-extrabold text-[7px] uppercase tracking-widest px-2 py-0.5 rounded-full select-none z-10">
                  {isEn ? 'DISABLED' : 'ОТКЛЮЧЕНО ПОКА'}
                </div>
                <div className="flex gap-3.5 items-center">
                  <div className={`w-11 h-11 rounded-2xl text-xl flex items-center justify-center border border-emerald-500/25 shrink-0`}>
                    🚫
                  </div>
                  <div>
                    <h3 className={`text-xs font-black uppercase tracking-wider text-slate-400`}>
                      {isEn ? 'REMOVE ALL ADS' : 'БЕЗ РЕКЛАМЫ (FOREVER)'}
                    </h3>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                      {profile.noAds 
                        ? (isEn ? 'Ad-free activated! Thank you.' : 'Реклама навсегда отключена! Благодарим!')
                        : (isEn ? 'Hide persistent bottom banners and random interstitial ads!' : 'Полное отключение баннеров снизу и любой рекламы за уровни!')}
                    </p>
                    <p className="text-xs font-black mt-1.5 flex items-center gap-1 text-rose-400 font-mono">
                      {profile.noAds 
                        ? '✓ ACTIVE' 
                        : `💳 ${isEn ? '$4.99 USD' : '499 ₽'}`}
                    </p>
                  </div>
                </div>
                {!profile.noAds && (
                  <span className="hidden xs:inline-block bg-white/5 text-white/40 font-extrabold text-[8px] uppercase tracking-widest px-2.5 py-1 rounded-full shrink-0 font-sans">
                    {isEn ? 'SOON' : 'СКОРО'}
                  </span>
                )}
              </div>
            )}

            {/* Banner 3: Premium pass */}
            <div
              onClick={() => {
                playSound('tap', soundPack);
                if (profile.hasPremiumPass) return;
                setCheckoutItem('premium_pass');
                setCheckoutStep('form');
                setPaymentError('');
              }}
              className={`p-4 rounded-3xl border relative overflow-hidden group cursor-pointer transition-all duration-200 active:scale-98 ${
                profile.hasPremiumPass 
                  ? 'bg-amber-500/5 border-amber-500/20 opacity-75 cursor-default' 
                  : 'bg-gradient-to-r from-amber-600/10 via-yellow-450/15 to-amber-500/15 border-amber-500/30 hover:brightness-105 shadow-md'
              } flex justify-between items-center`}
            >
              <div className="flex gap-3.5 items-center">
                <div className={`w-11 h-11 rounded-2xl text-xl flex items-center justify-center border shrink-0 ${
                  profile.hasPremiumPass 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                    : 'bg-amber-500/15 text-amber-500 border-amber-500/20 animate-bounce'
                }`} style={{ animationDuration: '4s' }}>
                  👑
                </div>
                <div>
                  <h3 className={`text-xs font-black uppercase tracking-wider ${profile.hasPremiumPass ? 'text-slate-400' : 'text-amber-400'}`}>
                    {isEn ? 'GOLDEN SEASON PASS' : 'ЗОЛОТОЙ ПРОПУСК'}
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    {profile.hasPremiumPass
                      ? (isEn ? 'Golden pass active! Progress Season Path!' : 'Золотой Пропуск уже Активирован! Путь открыт!')
                      : (isEn ? 'Unlock premium bonus targets & achievements reward list!' : 'Откройте доступ к получению супер-наград Сезонного Пути!')}
                  </p>
                  <p className="text-xs font-black mt-1.5 flex items-center gap-1 text-amber-500 font-mono">
                    {profile.hasPremiumPass 
                      ? '✓ ACTIVE' 
                      : `💎 ${isEn ? '120 GEMS' : '120 АЛМАЗОВ'}`}
                  </p>
                </div>
              </div>
              {!profile.hasPremiumPass && (
                <span className="hidden xs:inline-block bg-white/10 text-white font-extrabold text-[8px] uppercase tracking-widest px-2.5 py-1 rounded-full shrink-0 font-sans">
                  {isEn ? 'BUY' : 'КУПИТЬ'}
                </span>
              )}
            </div>

            {/* Banner 4: Skips count */}
            {showDonationBanners && (
              <div
                onClick={() => {
                  playSound('hit', soundPack);
                }}
                className="p-4 rounded-3xl bg-gradient-to-r from-sky-500/10 via-indigo-650/15 to-teal-500/15 border border-sky-500/20 relative overflow-hidden opacity-50 cursor-not-allowed flex justify-between items-center"
              >
                <div className="absolute top-2 right-2 bg-rose-500 text-white font-extrabold text-[7px] uppercase tracking-widest px-2 py-0.5 rounded-full select-none z-10">
                  {isEn ? 'DISABLED' : 'ОТКЛЮЧЕНО ПОКА'}
                </div>
                <div className="flex gap-3.5 items-center">
                  <div className="w-11 h-11 rounded-2xl bg-sky-500/15 text-xl flex items-center justify-center border border-sky-500/20 select-none shrink-0">
                    ⏭
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-wider text-sky-450 text-sky-400">
                      {isEn ? '+5 LEVEL SKIPS PACK' : 'ПАКЕТ 5 ПРОПУСКОВ'}
                    </h3>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                      {isEn ? 'Instantly skip hardest levels without watching advertisements!' : 'Позволяет мгновенно пройти сложные уровни БЕЗ рекламы!'}
                    </p>
                    <p className="text-xs font-black text-rose-450 mt-1.5 flex items-center gap-1 font-mono">
                      <span>💳</span> {isEn ? '$1.49 USD' : '149 ₽'}
                      {profile.levelSkips !== undefined && profile.levelSkips > 0 && (
                        <span className="text-[10px] text-sky-400 font-bold ml-1 font-sans">(у вас {profile.levelSkips} шт.)</span>
                      )}
                    </p>
                  </div>
                </div>
                <span className="hidden xs:inline-block bg-white/5 text-white/40 font-extrabold text-[8px] uppercase tracking-widest px-2.5 py-1 rounded-full shrink-0 font-sans">
                  {isEn ? 'SOON' : 'СКОРО'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Separator / Category Headline */}
        <div className="space-y-3">
          <p className={`text-[9px] font-black uppercase tracking-widest ${uiStyle.textSecondary}`}>
            {isEn ? 'COSMETICS CATEGORIES' : 'РАЗДЕЛЫ КОСМЕТИКИ'}
          </p>
          
          {/* A gorgeous 3-column / 2-row bento-like navigation grid */}
          <div className="grid grid-cols-3 gap-2">
            {(['theme', 'skin', 'sound', 'particle', 'background', 'uistyle'] as const).map((tab) => {
              const isActive = activeTab === tab;
              const stats = getCategoryCount(tab);
              return (
                <button
                  key={tab}
                  onClick={() => { playSound('tap', soundPack); setActiveTab(tab); }}
                  className={`p-3 border flex flex-col items-center justify-center text-center transition-all duration-200 focus:outline-none focus-visible:outline-none relative group ${getTabRounding(profile.selectedUiStyle)} ${
                    isActive
                      ? `${uiStyle.tabActive} ring-2 ${getStyleRingColor(profile.selectedUiStyle, isProfileBgLight(profile))} scale-[1.02]`
                      : `${uiStyle.tabInactive} border-slate-700/10 hover:scale-[1.02]`
                  }`}
                >
                  {checkTabNotification(tab) && (
                    <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500 border border-slate-900/35 shadow-sm"></span>
                    </span>
                  )}
                  <span className="text-2xl mb-1.5 group-hover:animate-bounce">{getCategoryIcon(tab)}</span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider leading-tight text-center w-full break-words min-h-[28px] flex items-center justify-center">
                    {getTabLabel(tab)}
                  </span>
                  
                  {/* Progress Counter Badge */}
                  <span className={`text-[8px] font-bold font-mono mt-1.5 px-2 py-0.5 rounded-full ${
                    isActive 
                      ? 'bg-black/25 text-white' 
                      : (isProfileBgLight(profile) ? 'bg-slate-200 text-slate-600' : 'bg-white/10 text-slate-300')
                  }`}>
                    {stats}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Restore Standard Style Button Duplicated in Shop */}
        <div className={`border rounded-2xl p-4 shadow-sm space-y-3.5 ${uiStyle.card}`}>
          <div>
            <h2 className={`font-extrabold text-sm ${uiStyle.textPrimary}`}>
              {lang === 'ru' ? 'Полный сброс оформления' : 'Restore Default Style'}
            </h2>
            <p className={`text-[11px] mt-0.5 ${uiStyle.textSecondary}`}>
              {lang === 'ru' 
                ? 'Сброс всех настроек внешнего вида (стиль UI, оформление кнопок, звуки, фон, тему и частицы) к стандартному виду.' 
                : 'Resets all visual customizations (UI style, custom theme, sounds, background, skins, and particles) to standard defaults.'}
            </p>
          </div>

          <button
            onClick={() => {
              playSound('tap', soundPack);
              onUpdateProfile({
                ...profile,
                selectedTheme: 'classic',
                selectedSkin: 'default',
                selectedSoundPack: 'classic',
                selectedParticlePack: 'classic',
                selectedBackground: 'bg_slate',
                selectedUiStyle: 'ui_classic'
              });
            }}
            disabled={
              profile.selectedUiStyle === 'ui_classic' &&
              profile.selectedTheme === 'classic' &&
              profile.selectedSkin === 'default' &&
              profile.selectedSoundPack === 'classic' &&
              profile.selectedParticlePack === 'classic' &&
              (profile.selectedBackground === 'bg_slate' || !profile.selectedBackground)
            }
            className={`w-full py-2.5 px-4 font-black uppercase text-xs tracking-wider rounded-xl transition active:scale-98 focus:outline-none focus-visible:outline-none ${
              (profile.selectedUiStyle === 'ui_classic' &&
              profile.selectedTheme === 'classic' &&
              profile.selectedSkin === 'default' &&
              profile.selectedSoundPack === 'classic' &&
              profile.selectedParticlePack === 'classic' &&
              (profile.selectedBackground === 'bg_slate' || !profile.selectedBackground))
                ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed opacity-50 border border-transparent'
                : `text-white ${uiStyle.btnPrimary}`
            }`}
          >
            {lang === 'ru' ? 'Вернуть стандартный стиль' : 'Restore Standard Style'}
          </button>
        </div>

        {/* INTERACTIVE PREMIUM LIVE PREVIEW PANEL */}
        {selectedPreviewItem && (
          <div className={`p-4 border rounded-3xl ${uiStyle.card} relative overflow-hidden flex flex-col md:flex-row gap-4 items-center justify-between`}>
            {/* Top decorative bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-pink-500 to-amber-500 opacity-75" />
            
            {/* Left Column: Info & Action */}
            <div className="flex-1 space-y-2 min-w-[150px] w-full text-center md:text-left">
              <span className={`text-[8px] font-black tracking-widest uppercase bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/30 ${
                selectedPreviewItem.rarity === 'mythic' ? 'text-rose-450 text-rose-400 border-rose-500/30 bg-rose-500/5' :
                selectedPreviewItem.rarity === 'legendary' ? 'text-amber-450 text-amber-400 border-amber-500/30 bg-amber-500/5' :
                selectedPreviewItem.rarity === 'epic' ? 'text-purple-405 text-purple-400 border-purple-500/30 bg-purple-500/5' :
                selectedPreviewItem.rarity === 'rare' ? 'text-blue-450 text-blue-400 border-blue-500/30 bg-blue-500/5' : 'text-slate-400 border-slate-500/20'
              }`}>
                👁️ {isEn ? 'LIVE PREVIEW:' : 'ИНТЕРАКТИВНЫЙ ПОКАЗ:'} {selectedPreviewItem.rarity || 'common'}
              </span>
              <div>
                <h3 className={`font-black text-sm uppercase tracking-tight ${uiStyle.textPrimary}`}>
                  {selectedPreviewItem.name}
                </h3>
                <p className={`text-[11px] leading-snug mt-0.5 ${uiStyle.textSecondary}`}>
                  {selectedPreviewItem.description}
                </p>
              </div>

              {/* Instant equip / purchase option inside preview panel for maximum user comfort! */}
              <div className="pt-1 select-none flex flex-wrap gap-2 justify-center md:justify-start">
                {isItemEquipped(selectedPreviewItem) ? (
                  <span className="text-[10px] font-black uppercase text-emerald-500 tracking-wider flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                    ✨ {isEn ? 'EQUIPPED & ACTIVE' : 'НАДЕТО И АКТИВНО'}
                  </span>
                ) : selectedPreviewItem.unlocked ? (
                  <button
                    onClick={() => handleItemPress(selectedPreviewItem)}
                    className={`text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-lg active:scale-95 transition ${uiStyle.btnPrimary}`}
                  >
                    🚀 {isEn ? 'EQUIP NOW' : 'НАДЕТЬ СЕЙЧАС'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleItemPress(selectedPreviewItem)}
                    className="text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-lg active:scale-95 transition bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1.5 shadow font-sans"
                  >
                    <span>🔓 {isEn ? 'UNLOCK FOR' : 'ОТКРЫТЬ ЗА'}</span>
                    <span className="font-mono">{selectedPreviewItem.currency === 'coins' ? '🪙' : '💎'}{selectedPreviewItem.cost}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Visual Stage */}
            <div className="w-full md:w-44 h-28 bg-black/40 rounded-2xl border border-white/5 flex items-center justify-center relative overflow-hidden group/stage">
              {/* Grid Background Accent */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:10px_10px]" />
              
              {/* THEME PREVIEW */}
              {selectedPreviewItem.type === 'theme' && (
                <div className="w-full h-full flex items-center justify-center p-2 relative">
                  {/* Miniature Board Representation */}
                  <div className={`w-32 h-20 border rounded-xl overflow-hidden flex flex-col justify-between p-2 relative ${
                    selectedPreviewItem.value === 'neon' ? 'bg-slate-950 border-purple-500/30' :
                    selectedPreviewItem.value === 'luxury' ? 'bg-stone-950 border-amber-500/30' :
                    selectedPreviewItem.value === 'ice' ? 'bg-sky-950 border-sky-400/30' :
                    selectedPreviewItem.value === 'lava' ? 'bg-stone-900 border-red-500/30' :
                    selectedPreviewItem.value === 'galaxy' ? 'bg-slate-950 border-indigo-500/30' :
                    selectedPreviewItem.value === 'cyberpunk' ? 'bg-slate-950 border-pink-500/30 font-mono text-[9px]' :
                    selectedPreviewItem.value === 'forest' ? 'bg-emerald-950 border-emerald-500/30' :
                    selectedPreviewItem.value === 'steampunk' ? 'bg-yellow-950/40 border-amber-700/30' :
                    selectedPreviewItem.value === 'terminal' ? 'bg-black border-green-500/40' :
                    selectedPreviewItem.value === 'royal' ? 'bg-purple-950 border-purple-500/30' : 'bg-slate-900 border-slate-700/30'
                  }`}>
                    {/* Tiny grid lines */}
                    <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 opacity-25">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="border-r border-b border-white/10" />
                      ))}
                    </div>

                    {/* Miniature interactive dots & arrow elements */}
                    <div className="flex justify-between items-center z-10 w-full h-full">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500/40 flex items-center justify-center animate-ping text-[6px]">●</div>
                      {/* Stylized Miniature Arrow */}
                      <svg className="w-8 h-8 fill-none text-amber-400" viewBox="0 0 24 24">
                        <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="w-2 h-2 rounded-full bg-pink-500/50"></div>
                    </div>
                  </div>
                </div>
              )}

              {/* SKIN (ARROW SKIN) PREVIEW */}
              {selectedPreviewItem.type === 'skin' && (
                <div className="w-full h-full flex flex-col items-center justify-center p-2 relative animate-float-slow">
                  <svg className="w-12 h-12 overflow-visible" viewBox="0 0 24 24">
                    {(() => {
                      const sVal = selectedPreviewItem.value;
                      
                      // Render gorgeous SVG arrow coordinates depending on the selected custom Arrow skin!
                      if (sVal === 'neon') {
                        return (
                          <>
                            <path d="M12 2l8 8h-5v12h-6V10H4l8-8z" fill="none" stroke="#ec4899" strokeWidth="2.5" className="filter drop-shadow-[0_0_6px_#ec4899]" />
                            <path d="M12 5l5 5h-3v12h-4V10H7l5-5z" fill="#ec4899" opacity="0.3" />
                          </>
                        );
                      }
                      if (sVal === 'crystal' || sVal === 'prestige_diamond') {
                        return (
                          <>
                            <path d="M12 2l9 7-3 13H6l-3-13 9-7z" fill="rgba(125,211,252,0.2)" stroke="#38bdf8" strokeWidth="2" />
                            <path d="M12 2v20M3 9h18M6 22l6-20 6 20" stroke="#38bdf8" strokeWidth="0.75" strokeDasharray="1 1" />
                            <polygon points="12,6 16,10 12,18 8,10" fill="#ffffff" opacity="0.6" />
                          </>
                        );
                      }
                      if (sVal === 'metal' || sVal === 'titanium') {
                        return (
                          <>
                            <path d="M12 2l8 6-2 3h-4v11H10V11H6l-2-3 8-6z" fill="#475569" stroke="#94a3b8" strokeWidth="2.5" strokeLinejoin="bevel" />
                            <circle cx="12" cy="7" r="1.5" fill="#f1f5f9" />
                            <line x1="12" y1="11" x2="12" y2="20" stroke="#1e293b" strokeWidth="2" />
                          </>
                        );
                      }
                      if (sVal === 'cyber') {
                        return (
                          <>
                            <path d="M12 2l7 6v14H5V8l7-6z" fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="3 1" />
                            <polygon points="12,5 16,9 13,9 13,19 11,19 11,9 8,9" fill="#22d3ee" />
                          </>
                        );
                      }
                      if (sVal === 'obsidian') {
                        return (
                          <>
                            <path d="M12 2l9 9-2 2h-4v9h-6v-9H5l-2-2 9-9z" fill="#0f172a" stroke="#475569" strokeWidth="2" />
                            <polygon points="12,2 17,11 12,9" fill="#1e293b" />
                            <polygon points="12,2 7,11 12,9" fill="#334155" />
                          </>
                        );
                      }
                      if (sVal === 'golden' || sVal === 'prestige_gold') {
                        return (
                          <>
                            <path d="M12 2l8 7-3 2v9l-5 2-5-2v-9l-3-2 8-7z" fill="url(#goldGrad)" stroke="#fbbf24" strokeWidth="2" className="filter drop-shadow-[0_0_5px_rgba(245,158,11,0.5)]" />
                            <circle cx="12" cy="11" r="2" fill="#fff" opacity="0.8" />
                            <defs>
                              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#fbbf24" />
                                <stop offset="50%" stopColor="#d97706" />
                                <stop offset="100%" stopColor="#fef08a" />
                              </linearGradient>
                            </defs>
                          </>
                        );
                      }
                      if (sVal === 'paper') {
                        return (
                          <path d="M12 2L2 22l10-4 10 4L12 2zm0 0v16" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeLinejoin="round" />
                        );
                      }
                      if (sVal === 'feather') {
                        return (
                          <>
                            <line x1="12" y1="2" x2="12" y2="22" stroke="#e2e8f0" strokeWidth="2" />
                            <path d="M12 5c3 1 5 3 6 6-1 0-3-1-6-2M12 9c3 1 5 3 6 6-1 0-3-1-6-2M12 13c3 1 5 3 6 6-1 0-3-1-6-2" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
                            <path d="M12 5c-3 1-5 3-6 6 1 0 3-1 6-2M12 9c-3 1-5 3-6 6 1 0 3-1 6-2M12 13c-3 1-5 3-6 6 1 0 3-1 6-2" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
                          </>
                        );
                      }
                      if (sVal === 'laser') {
                        return (
                          <>
                            <line x1="12" y1="2" x2="12" y2="22" stroke="#ef4444" strokeWidth="3" className="filter drop-shadow-[0_0_8px_#ef4444]" />
                            <polygon points="12,2 18,8 15,8 15,12 9,12 9,8 6,8" fill="#ef4444" />
                          </>
                        );
                      }
                      if (sVal === 'runestone') {
                        return (
                          <>
                            <path d="M6 2h12l4 10-4 10H6l-4-10L6 2z" fill="#44403c" stroke="#78716c" strokeWidth="2" />
                            <path d="M12 6l3 6-3 6-3-6 3-6z" fill="none" stroke="#22d3ee" strokeWidth="1.5" className="animate-pulse" />
                            <text x="12" y="14" fill="#22d3ee" fontSize="7" fontWeight="black" textAnchor="middle" className="font-mono">᚛</text>
                          </>
                        );
                      }
                      if (sVal === 'prestige_plasma') {
                        return (
                          <>
                            <path d="M12 2L4 12h5v10l3-5 3 5v-10h5L12 2z" fill="url(#plasmaGrad)" stroke="#f97316" strokeWidth="2" className="filter drop-shadow-[0_0_8px_#ea580c]" />
                            <defs>
                              <linearGradient id="plasmaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#f43f5e" />
                                <stop offset="60%" stopColor="#f97316" />
                                <stop offset="100%" stopColor="#eab308" />
                              </linearGradient>
                            </defs>
                          </>
                        );
                      }
                      if (sVal === 'prestige_void') {
                        return (
                          <>
                            <circle cx="12" cy="12" r="10" fill="#000" stroke="#8b5cf6" strokeWidth="2" className="filter drop-shadow-[0_0_8px_#a78bfa]" />
                            <path d="M12 5v14M5 12h14" stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="2 2" />
                            <circle cx="12" cy="12" r="4" fill="#a78bfa" className="animate-ping" />
                          </>
                        );
                      }
                      if (sVal === 'prestige_cosmic') {
                        return (
                          <>
                            <ellipse cx="12" cy="12" rx="11" ry="4" fill="none" stroke="#6366f1" strokeWidth="1.5" transform="rotate(-30 12 12)" className="animate-spin-slow" />
                            <polygon points="12,2 18,12 12,9 6,12" fill="#fff" stroke="#818cf8" strokeWidth="1.5" />
                            <circle cx="12" cy="12" r="2" fill="#fff" />
                          </>
                        );
                      }
                      // Default arrow
                      return (
                        <path d="M12 2L4 12h5v10h6V12h5L12 2z" fill="#6366f1" stroke="#4f46e5" strokeWidth="2" />
                      );
                    })()}
                  </svg>
                </div>
              )}

              {/* PROCEDURAL SFX (SOUND) WORKSTATION PREVIEW */}
              {selectedPreviewItem.type === 'sound' && (
                <div className="w-full h-full flex flex-col justify-center items-center p-3 space-y-1.5 shrink-0">
                  <span className="text-[9px] font-black tracking-wider uppercase text-sky-400 mb-0.5">
                    🔊 {isEn ? 'Audition Soundpack' : 'Прослушать аудио'}
                  </span>
                  
                  <div className="grid grid-cols-3 gap-1.5 w-full">
                    {[
                      { ev: 'tap', icon: '🔘', label: isEn ? 'TAP' : 'клик' },
                      { ev: 'score', icon: '💎', label: isEn ? 'SCORE' : 'соед' },
                      { ev: 'win', icon: '🏆', label: isEn ? 'WIN' : 'победа' }
                    ].map((btn) => (
                      <button
                        key={btn.ev}
                        onClick={() => {
                          // Play chosen sound with selected preview soundpack value
                          playSound(btn.ev as any, selectedPreviewItem.value as any);
                        }}
                        className="py-1.5 px-1 bg-white/5 hover:bg-white/12 active:scale-90 border border-white/10 rounded-xl flex flex-col items-center justify-center text-center transition"
                      >
                        <span className="text-xs">{btn.icon}</span>
                        <span className="text-[7.5px] font-black uppercase tracking-wider text-slate-300 mt-0.5">{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TRAIL (PARTICLE) FLOATING DUST PREVIEW */}
              {selectedPreviewItem.type === 'particle' && (
                <div className="w-full h-full flex flex-col justify-center items-center p-4 relative shrink-0">
                  <div className="absolute inset-x-2 py-1 bg-white/2 rounded-full border border-white/5 flex items-center justify-around overflow-hidden w-[90%]">
                    {/* Pulsing projectile spark */}
                    <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 animate-ping" />
                    
                    {/* Render particle names and shapes with beautiful aesthetic styling */}
                    <div className="flex gap-2 items-center text-xs animate-pulse">
                      {selectedPreviewItem.value === 'stars' && <span className="text-amber-400">✨ 🌟 ✨</span>}
                      {selectedPreviewItem.value === 'sparks' && <span className="text-orange-500">🔥 ☄️ 🔥</span>}
                      {selectedPreviewItem.value === 'glitter' && <span className="bg-gradient-to-r from-red-500 via-green-500 to-blue-500 bg-clip-text text-transparent font-black">🌈 💖 💎</span>}
                      {selectedPreviewItem.value === 'supernova' && <span className="text-sky-300">💠 ✵ 💠</span>}
                      {selectedPreviewItem.value === 'aurora' && <span className="text-emerald-400">❇️ 🌌 ❇️</span>}
                      {selectedPreviewItem.value === 'bubbles' && <span className="text-sky-400">🫧 🧼 🫧</span>}
                      {selectedPreviewItem.value === 'leaves' && <span className="text-amber-600">🍁 🍂 🍁</span>}
                      {selectedPreviewItem.value === 'snow' && <span className="text-white">❄️ ❆ ❄️</span>}
                      {selectedPreviewItem.value === 'cyber_pop' && <span className="text-fuchsia-400 font-mono">[■] [□]</span>}
                      {selectedPreviewItem.value === 'pixie' && <span className="text-yellow-300">✴️ ⭐️ ✴️</span>}
                      {selectedPreviewItem.value === 'plasma_fire' && <span className="text-red-500">💥 ♨️ 💥</span>}
                      {selectedPreviewItem.value === 'hearts' && <span className="text-rose-400">❤️ 💖 💜</span>}
                      {selectedPreviewItem.value === 'matrix' && <span className="text-green-500 font-mono">01 10 11</span>}
                      {selectedPreviewItem.value === 'gold_coins' && <span className="text-yellow-400 font-bold">🪙 🪙 🪙</span>}
                      {selectedPreviewItem.value === 'classic' && <span className="text-slate-400">☁️ 🌪️ ☁️</span>}
                    </div>
                  </div>
                  
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-12">
                    {isEn ? 'Cosmetic Particle Drift' : 'Физика следа'}
                  </span>
                </div>
              )}

              {/* BACKGROUND PREVIEW CARD */}
              {selectedPreviewItem.type === 'background' && (
                <div className="w-full h-full flex items-center justify-center p-2.5 shrink-0">
                  <div className={`w-32 h-20 rounded-xl border border-white/10 p-1.5 relative overflow-hidden flex flex-col justify-between ${
                    selectedPreviewItem.id === 'bg_slate' ? 'bg-slate-900 text-white' :
                    selectedPreviewItem.id === 'bg_cosmos' ? 'bg-slate-950 text-indigo-300' :
                    selectedPreviewItem.id === 'bg_matrix' ? 'bg-black text-green-400 font-mono' :
                    selectedPreviewItem.id === 'bg_cafe' ? 'bg-amber-950/30 text-amber-900' :
                    selectedPreviewItem.id === 'bg_grid' ? 'bg-slate-900 border-b-2 border-b-pink-500 text-pink-300' :
                    selectedPreviewItem.id === 'bg_meadow' ? 'bg-emerald-900 text-emerald-100' :
                    selectedPreviewItem.id === 'bg_bamboo' ? 'bg-teal-950 text-teal-300' :
                    selectedPreviewItem.id === 'bg_parchment' ? 'bg-orange-100/90 text-amber-950' :
                    selectedPreviewItem.id === 'bg_aurora' ? 'bg-sky-950 text-emerald-300' :
                    selectedPreviewItem.id === 'bg_lava_ash' ? 'bg-stone-900 text-red-500' : 'bg-slate-900 text-white'
                  }`}>
                    {/* Cute mini display mock */}
                    <div className="text-[7px] font-sans font-black uppercase text-center w-full select-none py-0.5 line-clamp-1 border-b border-white/5">
                      {isEn ? 'GAME SCREEN BACKGROUND' : 'ИГРОВОЙ ФОН'}
                    </div>
                    <div className="flex justify-between items-center text-[7px] font-mono leading-tight select-none">
                      <span>FPS: 120</span>
                      <span>LVL 99</span>
                    </div>
                  </div>
                </div>
              )}

              {/* UI STYLE PREVIEW CARD */}
              {selectedPreviewItem.type === 'uistyle' && (
                <div className="w-full h-full flex flex-col justify-center items-center p-3 space-y-1.5 shrink-0">
                  {/* Little custom styled button with selected style's aesthetics */}
                  <div className={`px-4 py-1.5 border leading-tight text-center font-sans font-extrabold text-[9px] uppercase tracking-wider select-none shrink-0 ${
                    selectedPreviewItem.id === 'ui_sharp' ? 'bg-zinc-900 border-black text-white rounded-none' :
                    selectedPreviewItem.id === 'ui_neumorph' ? 'bg-slate-100 border-slate-300 text-slate-700 shadow-[inset_-2px_-2px_5px_rgba(255,255,255,1),inset_2px_2px_5px_rgba(0,0,0,0.15)] rounded-2xl' :
                    selectedPreviewItem.id === 'ui_chrome' ? 'bg-gradient-to-b from-sky-400 to-sky-600 border-sky-300 text-white font-black shadow-[0_0_8px_#0284c7] rounded-xl' :
                    selectedPreviewItem.id === 'ui_royal_gold' || selectedPreviewItem.id === 'ui_golden_dust' ? 'bg-indigo-950 border-amber-500 text-amber-400 [box-shadow:0_0_8px_rgba(245,158,11,0.4)] rounded-xl' :
                    selectedPreviewItem.id === 'ui_retro_invader' ? 'bg-black border-green-500 text-green-500 font-mono shadow-[0_0_6px_rgba(34,197,94,0.5)] rounded-md' :
                    selectedPreviewItem.id === 'ui_minimal_slate' ? 'bg-slate-800 border-slate-700 text-slate-200 rounded-lg shadow-none' :
                    selectedPreviewItem.id === 'ui_bio_slime' ? 'bg-lime-950 border-lime-500 text-lime-400 [box-shadow:0_0_8px_rgba(132,204,22,0.4)] rounded-xl' :
                    selectedPreviewItem.id === 'ui_brass_punk' ? 'bg-amber-900 border-amber-800 text-amber-200 rounded-md shadow-md font-mono' :
                    selectedPreviewItem.id === 'ui_magma_melt' ? 'bg-stone-950 border-red-500 text-red-500 [box-shadow:0_0_10px_rgba(239,68,68,0.5)] rounded-xl' :
                    'bg-indigo-600 border-indigo-700 text-white rounded-xl'
                  }`}>
                    {isEn ? 'MOCK BUTTON' : 'ЭТАЛОН КНОПКИ'}
                  </div>

                  <span className="text-[7.5px] font-bold text-slate-500 uppercase tracking-widest">
                    {isEn ? 'UI Element Geometry' : 'Геометрия интерфейса'}
                  </span>
                </div>
              )}

            </div>
          </div>
        )}

        {/* Active division header */}
        <div className="flex items-center justify-between pb-1 border-b border-white/5 pt-2">
          <h2 className={`text-xs font-black uppercase tracking-widest ${uiStyle.textPrimary}`}>
            {getCategoryIcon(activeTab)} {getTabLabel(activeTab)}
          </h2>
          <span className={`text-[9px] font-bold font-mono ${uiStyle.textSecondary}`}>
            {isEn ? 'Showing items' : 'Список товаров'}: {filteredItems.length}
          </span>
        </div>

        {/* Filtered cosmetic offerings list */}
        <div className="space-y-3.5">
        {filteredItems.map((item) => {
          const isEquipped = isItemEquipped(item);
          const isPreviewing = selectedPreviewItem?.id === item.id;
          const userLevel = profile.playerLevel || 1;
          const isLvlLocked = item.requiredLevel ? (userLevel < item.requiredLevel) : false;
          
          const canAfford = item.currency === 'coins' 
            ? (profile.coins || 0) >= item.cost
            : (profile.gems || 0) >= item.cost;

          // Rarity colors and card aesthetics
          const isDarkUi = !isProfileBgLight(profile) || ['ui_chrome', 'ui_golden_dust', 'ui_retro_invader', 'ui_bio_slime', 'ui_brass_punk', 'ui_magma_melt'].includes(profile.selectedUiStyle || 'ui_classic');
          
          let rarityClass = isDarkUi
            ? 'bg-slate-500/10 text-slate-350 border border-slate-500/30'
            : 'bg-slate-100 text-slate-600 border border-slate-200';
            
          let customBorderGlow = '';
          
          if (item.rarity === 'rare') {
            rarityClass = isDarkUi
              ? 'bg-blue-500/12 text-blue-450 text-blue-400 border border-blue-500/30 font-bold'
              : 'bg-blue-100 text-blue-800 border border-blue-300 font-bold';
            customBorderGlow = isPreviewing ? 'border-blue-400/85 [box-shadow:0_0_12px_rgba(59,130,246,0.3)]' : '';
          } else if (item.rarity === 'epic') {
            rarityClass = isDarkUi
              ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-purple-300 border border-purple-500/40 font-bold animate-pulse-slow'
              : 'bg-purple-100 text-purple-800 border border-purple-300 font-bold';
            customBorderGlow = isPreviewing ? 'border-purple-400/90 [box-shadow:0_0_15px_rgba(168,85,247,0.35)]' : '';
          } else if (item.rarity === 'legendary') {
            rarityClass = isDarkUi
              ? 'bg-gradient-to-r from-amber-500/35 to-orange-500/35 text-amber-300 border border-amber-500/50 font-black tracking-wider uppercase text-[7.5px]'
              : 'bg-amber-100 text-amber-800 border border-amber-300 font-black tracking-wider uppercase text-[7.5px]';
            customBorderGlow = isPreviewing ? 'border-amber-400/95 [box-shadow:0_0_18px_rgba(245,158,11,0.4)]' : '';
          } else if (item.rarity === 'mythic') {
            rarityClass = isDarkUi
              ? 'bg-gradient-to-r from-rose-500/35 via-violet-500/35 to-indigo-500/35 text-rose-300 border border-rose-500/50 font-black tracking-widest uppercase text-[7.5px]'
              : 'bg-rose-100 text-rose-800 border border-rose-300 font-black tracking-widest uppercase text-[7.5px]';
            customBorderGlow = isPreviewing ? 'border-rose-450/95 [box-shadow:0_0_22px_rgba(244,63,94,0.55)] animate-subtle-glow' : '';
          }

          // Compute contrast warning for skins and backgrounds dynamically
          let contrastInfo: any = null;
          if (item.type === 'skin') {
            contrastInfo = checkGameplayContrast(item.value as ArrowSkin, profile.selectedBackground || 'bg_slate');
          } else if (item.type === 'background') {
            contrastInfo = checkGameplayContrast((profile.selectedSkin as ArrowSkin) || 'default', item.id);
          }

          return (
            <div
              key={item.id}
              onClick={() => {
                // Instantly equip or initiate purchase on card click instead of previewing!
                handleItemPress(item);
                playSound('tap', soundPack);
              }}
              className={`flex items-center justify-between p-4 cursor-pointer shadow-sm transition-all duration-250 active:scale-99 focus:outline-none focus-visible:outline-none ${uiStyle.card} hover:brightness-105 ${
                isEquipped ? `ring-2 ${getStyleRingColor(profile.selectedUiStyle, isProfileBgLight(profile))} ${uiStyle.borderAccent}` : ''
              }`}
            >
              <div className="flex-1 pr-3 text-left">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className={`font-black text-sm uppercase tracking-tight ${uiStyle.textPrimary}`}>
                    {item.name}
                  </h3>
                  
                  <span className={`text-[8.5px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${rarityClass}`}>
                    {item.rarity || 'common'}
                  </span>

                  {contrastInfo && !contrastInfo.pass && (
                    <span className="text-[8.5px] font-black tracking-widest px-2 py-0.5 rounded-full uppercase bg-rose-550 bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-0.5 animate-pulse">
                      ⚠️ {isEn ? 'LOW CONTRAST' : 'КОНТРАСТ ⚠️'}
                    </span>
                  )}

                  {isEquipped && (
                    <span className={`text-[8.5px] font-black tracking-widest px-2 py-0.5 rounded-full uppercase border ${
                      isProfileBgLight(profile)
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30'
                    }`}>
                      {isEn ? 'ACTIVE' : 'АКТИВНО'}
                    </span>
                  )}

                  {isPreviewing && (
                    <span className="text-[8.5px] font-black tracking-widest px-2 py-0.5 rounded-full uppercase bg-violet-500/15 text-violet-300 border border-violet-500/30 flex items-center gap-0.5">
                      👁️ {isEn ? 'PREVIEW' : 'ПОКАЗ'}
                    </span>
                  )}
                </div>
                <p className={`text-xs mt-1 leading-snug ${uiStyle.textSecondary}`}>
                  {item.description}
                </p>
                {contrastInfo && !contrastInfo.pass && (
                  <div className="mt-2 text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20 leading-tight">
                    {isEn ? contrastInfo.warning : contrastInfo.warningRu}
                  </div>
                )}
              </div>

              <div onClick={(e) => {
                // Prevent card clicks from triggering preview select when actions are pressed
                e.stopPropagation();
              }}>
                {isEquipped ? (
                  <div className={`px-4 py-1.5 text-xs font-black border uppercase tracking-wider text-center ${uiStyle.cornerRadius} ${
                    isProfileBgLight(profile)
                      ? 'bg-slate-100 text-slate-700 border-slate-300'
                      : 'bg-slate-800/40 text-slate-300 border-slate-700'
                  }`}>
                    {isEn ? 'Active' : 'Надето'}
                  </div>
                ) : item.unlocked ? (
                  <button 
                    onClick={() => handleItemPress(item)}
                    className={`text-xs font-black px-4 py-1.5 uppercase tracking-wider rounded-xl transition active:scale-95 focus:outline-none focus-visible:outline-none ${uiStyle.btnSecondary}`}
                  >
                    {isEn ? 'Equip' : 'Надеть'}
                  </button>
                ) : isLvlLocked ? (
                  <span className={`flex items-center gap-0.5 px-3 py-1.5 rounded-full text-[10px] font-bold font-mono ${uiStyle.badge}`}>
                    🔒 Lvl {item.requiredLevel}
                  </span>
                ) : (
                  <button
                    disabled={!canAfford}
                    onClick={() => handleItemPress(item)}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-black transition-all active:scale-95 font-sans ${
                      canAfford
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_2px_10px_rgba(16,185,129,0.3)]'
                        : (isProfileBgLight(profile)
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/30')
                    }`}
                  >
                    <span>{item.currency === 'coins' ? '🪙' : '💎'}</span>
                    <span className="font-mono">{item.cost}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>

      {/* Simulated Secure Checkout Modal for Gem Pass purchase */}
      {checkoutItem && (() => {
        const cost = 120;
        const currentGems = profile.gems || 0;
        const canAfford = currentGems >= cost;

        const handleActivatePass = () => {
          if (checkoutItem === 'premium_pass') {
            if (!canAfford) {
              playSound('hit', soundPack);
              setPaymentError(isEn ? 'Not enough Gems!' : 'Недостаточно Альмазов!');
              return;
            }

            setPaymentError('');
            setCheckoutStep('loading');

            setTimeout(() => {
              setCheckoutStep('success');
              playSound('unlock', soundPack);

              const updatedProfile = { 
                ...profile,
                gems: Math.max(0, currentGems - cost),
                hasPremiumPass: true
              };
              onUpdateProfile(updatedProfile);
              
              setTimeout(() => {
                setCheckoutItem(null);
                setCheckoutStep('form');
              }, 1200);
            }, 1000);
          }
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
                      onClick={() => { playSound('tap', soundPack); setCheckoutItem(null); }}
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
                      <div className="flex justify-between text-xs font-bold font-sans">
                        <span className="text-slate-600 dark:text-slate-300">{isEn ? 'Cost:' : 'Стоимость:'}</span>
                        <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1 font-extrabold font-sans">💎 {cost}</span>
                      </div>
                      <div className="flex justify-between text-xs font-bold border-t border-slate-200 dark:border-white/10 pt-1.5 font-sans">
                        <span className="text-slate-600 dark:text-slate-300">{isEn ? 'Your Balance:' : 'Ваш баланс:'}</span>
                        <span className={`${canAfford ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-450 font-black'} flex items-center gap-1 font-extrabold font-sans`}>
                          💎 {currentGems}
                        </span>
                      </div>
                    </div>
                  </div>

                  {paymentError && (
                    <p className="text-[10px] text-center font-black text-rose-450 text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-1 rounded animate-pulse font-sans">
                      ⚠️ {paymentError}
                    </p>
                  )}

                  <button
                    onClick={handleActivatePass}
                    disabled={!canAfford}
                    className={`w-full py-3 font-black uppercase text-xs tracking-widest rounded-xl shadow-lg transition-all duration-200 font-sans ${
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
                <div className="flex flex-col items-center justify-center py-12 space-y-4 animate-pulse text-center font-sans">
                  <div className="w-12 h-12 rounded-full border-4 border-t-amber-400 border-r-transparent border-slate-700 animate-spin" />
                  <p className="text-xs text-slate-300 font-extrabold uppercase tracking-widest">
                    {isEn ? 'UNIFYING MATRIX...' : 'АКТИВАЦИЯ ЛИЦЕНЗИИ...'}
                  </p>
                  <p className="text-[9px] text-zinc-500 font-bold font-mono">SECURE TRANSACTION</p>
                </div>
              )}

              {checkoutStep === 'success' && (
                <div className="text-center py-8 space-y-4 animate-fade-in font-sans">
                  <div className="w-16 h-16 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full flex items-center justify-center text-3xl mx-auto animate-bounce">
                    ✨
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black uppercase text-amber-450 text-amber-400 tracking-wider">
                      {isEn ? 'PASS UNLOCKED!' : 'ПРОПУСК РАЗБЛОКИРОВАН!'}
                    </h4>
                    <p className="text-xs text-slate-300 font-bold border-slate-700">
                      {isEn ? 'Vibrant Pass is now Active!' : 'Золотой Пропуск успешно активирован!'}
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        );
      })()}
      {pendingBackgroundItem && (() => {
        const isCurrentThemeLight = profile.selectedTheme === 'classic' || profile.selectedTheme === 'pastel';
        const targetTheme = isCurrentThemeLight ? 'neon' : 'classic';
        const targetThemeName = isEn 
          ? (targetTheme === 'neon' ? 'Neon Cyberpunk' : 'Classic Slate') 
          : (targetTheme === 'neon' ? 'Киберпанк Неон' : 'Классический Металл');

        const warningDescription = isCurrentThemeLight
          ? (isEn 
              ? 'Your active design theme is light. On a dark background, light-themed arrows will be nearly invisible, making gameplay extremely difficult. We recommend switching to a suitable dark theme to preserve visibility.\n\n(The recommended theme will be unlocked for free!)' 
              : 'У вас установлена светлая тема. На темном фоне стрелки будут практически невидимы, что сделает прохождение очень трудным. Рекомендуем переключить тему на подходящую темную для сохранения видимости.\n\n(Рекомендуемая тема будет открыта совершенно бесплатно!)')
          : (isEn 
              ? 'Your active design theme is dark with glowing arrows. On a light background, these arrows will be nearly invisible. We recommend switching to a suitable light theme to preserve visibility.\n\n(The recommended theme will be unlocked for free!)' 
              : 'У вас установлена темная тема со светящимися стрелками. На светлом фоне такие стрелки будут почти невидимы. Рекомендуем переключить тему на подходящую светлую для сохранения видимости.\n\n(Рекомендуемая тема будет открыта совершенно бесплатно!)');

        return (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-6 z-50 animate-fade-in animate-none">
            <div className={`p-6 w-full max-w-[280px] text-center space-y-4 shadow-2xl border ${uiStyle.card} ${uiStyle.cornerRadius} relative`}>
              <div className="w-11 h-11 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto text-amber-500 text-lg animate-pulse border border-amber-500/25">
                ⚠️
              </div>
              <h3 className={`font-black uppercase text-xs tracking-wider ${uiStyle.textPrimary}`}>
                {isEn ? 'Theme Incompatibility' : 'Несовместимость темы'}
              </h3>
              <p className="text-[10px] leading-relaxed text-slate-350 whitespace-pre-line">
                {warningDescription}
              </p>
              <div className="space-y-1.5 pt-1.5">
                <button
                  onClick={() => {
                    const item = pendingBackgroundItem;
                    const updatedProfile = { ...profile };
                    
                    // Deduct gems and unlock item if not unlocked
                    if (!item.unlocked) {
                      if (item.currency === 'coins') {
                        updatedProfile.coins = Math.max(0, (profile.coins || 0) - item.cost);
                      } else {
                        updatedProfile.gems = Math.max(0, (profile.gems || 0) - item.cost);
                      }
                      const bgs = profile.unlockedBackgrounds || [];
                      updatedProfile.unlockedBackgrounds = [...bgs, item.id];
                      if (!updatedProfile.tasksProgress) updatedProfile.tasksProgress = {};
                      updatedProfile.tasksProgress.totalCosmeticsBought = (updatedProfile.tasksProgress.totalCosmeticsBought || 0) + 1;
                    }
                    
                    // Select background
                    updatedProfile.selectedBackground = item.id;

                    // Switch theme
                    updatedProfile.selectedTheme = targetTheme;
                    if (!updatedProfile.unlockedThemes) updatedProfile.unlockedThemes = [];
                    if (!updatedProfile.unlockedThemes.includes(targetTheme)) {
                      updatedProfile.unlockedThemes = [...updatedProfile.unlockedThemes, targetTheme];
                    }

                    onUpdateProfile(updatedProfile);
                    playSound(item.unlocked ? 'unlock' : 'score', soundPack);
                    setPendingBackgroundItem(null);
                  }}
                  className={`w-full py-2 px-3 text-[10px] font-black uppercase tracking-wider transition active:scale-95 flex items-center justify-center text-center ${uiStyle.btnPrimary} ${uiStyle.cornerRadius}`}
                >
                  {isEn ? `Apply & Switch to ${targetThemeName}` : `Применить и включить ${targetThemeName}`}
                </button>
                <button
                  onClick={() => {
                    playSound('tap', soundPack);
                    setPendingBackgroundItem(null);
                  }}
                  className={`w-full py-2 px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 border border-slate-700 hover:text-white transition active:scale-95 ${uiStyle.cornerRadius}`}
                >
                  {isEn ? 'Decline Background' : 'Не применять фон'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Grand Purchase Celebration Overlay */}
      {purchasedItemCelebration && (
        <div className="absolute inset-0 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-6 z-50 text-center font-sans">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-500/25 via-transparent to-transparent animate-pulse-slow pointer-events-none" />
          
          <div className="space-y-6 max-w-xs animate-float-slow">
            {/* Radiant Special Ring */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 mx-auto flex items-center justify-center text-4xl shadow-[0_0_40px_rgba(245,158,11,0.5)] border border-amber-300 relative">
              <div className="absolute inset-0 rounded-full border border-dashed border-amber-200/50 animate-spin-slow" />
              <span>{getCategoryIcon(purchasedItemCelebration.type)}</span>
            </div>

            <div className="space-y-2.5">
              <span className={`text-[8.5px] font-black tracking-widest text-amber-400 uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30`}>
                🌟 {purchasedItemCelebration.rarity || 'common'} {purchasedItemCelebration.type} 🌟
              </span>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                {isEn ? 'UNLOCKED' : 'ОТКРЫТО'}
              </h2>
              <h3 className="text-base font-extrabold text-amber-200">
                {purchasedItemCelebration.name}
              </h3>
              <p className="text-xs text-slate-400 leading-snug">
                {purchasedItemCelebration.description}
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  const updatedProfile = { ...profile };
                  if (purchasedItemCelebration.type === 'theme') {
                    updatedProfile.selectedTheme = purchasedItemCelebration.value as GameTheme;
                  } else if (purchasedItemCelebration.type === 'skin') {
                    updatedProfile.selectedSkin = purchasedItemCelebration.value as ArrowSkin;
                  } else if (purchasedItemCelebration.type === 'sound') {
                    updatedProfile.selectedSoundPack = purchasedItemCelebration.value as SoundPackName;
                  } else if (purchasedItemCelebration.type === 'particle') {
                    updatedProfile.selectedParticlePack = purchasedItemCelebration.value as ParticlePackName;
                  } else if (purchasedItemCelebration.type === 'background') {
                    updatedProfile.selectedBackground = purchasedItemCelebration.id;
                  } else if (purchasedItemCelebration.type === 'uistyle') {
                    updatedProfile.selectedUiStyle = purchasedItemCelebration.id;
                  }
                  onUpdateProfile(updatedProfile);
                  playSound('unlock', soundPack);
                  setPurchasedItemCelebration(null);
                }}
                className="w-full py-3 bg-gradient-to-r from-amber-50 via-yellow-500 to-amber-600 hover:brightness-110 active:scale-95 text-xs font-black uppercase text-slate-950 tracking-wider rounded-xl shadow-[0_4px_25px_rgba(245,158,11,0.4)] transition"
              >
                {isEn ? 'EQUIP NOW ⚡' : 'НАДЕТЬ СЕЙЧАС ⚡'}
              </button>
              <button
                onClick={() => {
                  playSound('tap', soundPack);
                  setPurchasedItemCelebration(null);
                }}
                className="w-full py-2.5 border border-white/10 hover:bg-white/5 active:scale-95 text-xs font-black uppercase text-slate-400 hover:text-white tracking-wider rounded-xl transition"
              >
                {isEn ? 'LATER' : 'ОТЛОЖИТЬ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
