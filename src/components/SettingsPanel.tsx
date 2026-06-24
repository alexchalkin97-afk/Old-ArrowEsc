/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile, SoundPackName } from '../types';
import { playSound } from '../utils/audio';
import { t, Language } from '../utils/lang';
import { getUiStyle, isProfileBgLight } from '../utils/uiStyle';

interface SettingsPanelProps {
  profile: UserProfile;
  volume: number;
  onVolumeChange: (vol: number) => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export default function SettingsPanel({
  profile,
  volume,
  onVolumeChange,
  onUpdateProfile,
  onResetProgress,
  onClose,
}: SettingsPanelProps) {
  const soundPack = profile.selectedSoundPack;
  const lang = profile.language || 'ru';
  const [adFeedback, setAdFeedback] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const uiStyle = getUiStyle(profile.selectedUiStyle, isProfileBgLight(profile));

  const handleSoundPackSelect = (pack: SoundPackName) => {
    playSound('tap', soundPack);
    if (!profile.unlockedSoundPacks.includes(pack)) {
      const errorMsg = lang === 'ru'
        ? `Заблокировано! Сначала приобретите "${pack}" в магазине косметики.`
        : `Locked! Purchase "${pack}" in the Cosmetic Shop first.`;
      setAdFeedback(errorMsg);
      setTimeout(() => setAdFeedback(null), 3000);
      return;
    }
    const updated = { ...profile, selectedSoundPack: pack };
    onUpdateProfile(updated);
    playSound('tap', pack);
  };

  return (
    <div className={`flex flex-col h-full select-none ${uiStyle.wrapper}`}>
      {/* Header */}
      <div className={`flex justify-between items-center px-4 py-4 border-b ${uiStyle.headerBg}`}>
        <button
          onClick={() => { playSound('tap', soundPack); onClose(); }}
          className="p-1.5 hover:bg-black/10 rounded-full transition focus:outline-none focus-visible:outline-none"
        >
          <svg className={`w-5 h-5 ${uiStyle.textPrimary}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className={`text-lg font-bold tracking-tight ${uiStyle.textPrimary}`}>{t('settingsTitle', lang)}</h1>
        <div className="w-5 h-5" />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {/* Language Selection Section */}
        <div className={`border rounded-2xl p-4 shadow-sm space-y-3 ${uiStyle.card}`}>
          <div>
            <h2 className={`font-extrabold text-sm ${uiStyle.textPrimary}`}>{t('btnLanguage', lang)}</h2>
            <p className={`text-[11px] mt-0.5 ${uiStyle.textSecondary}`}>Choose interface language / Выберите язык интерфейса</p>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-1">
            {(['en', 'ru'] as const).map((l) => {
              const selected = lang === l;
              return (
                <button
                  key={l}
                  onClick={() => {
                    playSound('tap', soundPack);
                    onUpdateProfile({ ...profile, language: l });
                  }}
                  className={`py-2 px-3 border rounded-xl font-bold text-xs transition active:scale-97 text-center focus:outline-none focus-visible:outline-none ${
                    selected
                      ? `text-white border-transparent ${uiStyle.btnPrimary}`
                      : `border-slate-200 text-slate-400 hover:scale-102`
                  }`}
                >
                  {l === 'en' ? '🇬🇧 English' : '🇷🇺 Русский'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Audio Volume Controls */}
        <div className={`border rounded-2xl p-4 shadow-sm space-y-3.5 ${uiStyle.card}`}>
          <div className="flex justify-between items-center">
            <h2 className={`font-extrabold text-sm ${uiStyle.textPrimary}`}>{t('masterVolume', lang)}</h2>
            <span className={`text-xs font-mono font-bold ${uiStyle.textSecondary}`}>{Math.round(volume * 100)}%</span>
          </div>

          <div className="flex items-center gap-3">
            <svg className={`w-5 h-5 ${uiStyle.textSecondary}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className={`flex-1 h-1.5 rounded-lg appearance-none cursor-pointer accent-indigo-500 ${
                isProfileBgLight(profile)
                  ? 'bg-slate-300'
                  : 'bg-white/20 border border-white/5'
              }`}
            />
            <svg className={`w-5 h-5 ${uiStyle.textPrimary}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          </div>
        </div>

        {/* Style Reset Card */}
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

        {/* Reset Progress Card */}
        <div className={`border rounded-2xl p-4 shadow-sm space-y-3.5 ${uiStyle.card}`}>
          <div>
            <h2 className={`font-extrabold text-sm ${uiStyle.textPrimary}`}>
              {lang === 'ru' ? 'Сброс прогресса' : 'Reset Progress'}
            </h2>
            <p className={`text-[11px] mt-0.5 ${uiStyle.textSecondary}`}>
              {lang === 'ru' 
                ? 'Это действие удалит весь игровой прогресс и вернет игру в исходное состояние.' 
                : 'This action will delete all game progress and reset the game to its initial state.'}
            </p>
          </div>

          <button
            onClick={() => {
              playSound('tap', soundPack);
              setShowResetConfirm(true);
            }}
            className={`w-full py-2.5 px-4 font-black uppercase text-xs tracking-wider rounded-xl transition active:scale-98 focus:outline-none focus-visible:outline-none text-white bg-rose-600 hover:bg-rose-700`}
          >
            {lang === 'ru' ? 'Сбросить прогресс' : 'Reset Progress'}
          </button>
        </div>

        {adFeedback && (
          <div className={`text-xs border px-3 py-2 rounded-xl animate-pulse font-medium text-center ${uiStyle.badge}`}>
            🔔 {adFeedback}
          </div>
        )}

        {/* Device Sync Info */}
        <div className={`border rounded-2xl p-4 text-center space-y-1.5 ${uiStyle.card}`}>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">{t('saveDataTitle', lang)}</p>
          <p className={`text-xs leading-normal font-medium max-w-[260px] mx-auto ${uiStyle.textSecondary}`}>
            {t('saveDataDesc', lang)}
          </p>
          <p className="text-[10px] font-mono font-semibold text-indigo-500">
            {t('buildInfo', lang)}
          </p>
        </div>
      </div>

      {showResetConfirm && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className={`p-6 w-full max-w-xs text-center space-y-4 shadow-2xl border ${uiStyle.card} ${uiStyle.cornerRadius}`}>
            <div className="text-4xl">⚠️</div>
            <h3 className={`text-base font-black uppercase tracking-tight ${uiStyle.textPrimary}`}>
              {lang === 'ru' ? 'Вы точно хотите сбросить аккаунт?' : 'Are you sure you want to reset your account?'}
            </h3>
            <p className={`text-xs ${uiStyle.textSecondary} leading-relaxed font-semibold`}>
              {lang === 'ru'
                ? 'Вы потеряете все монеты, алмазы, разблокированную косметику и Золотой Пропуск!'
                : 'You will lose all coins, gems, unlocked cosmetics, and Golden Pass status!'}
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  playSound('unlock', soundPack);
                  setShowResetConfirm(false);
                  onResetProgress();
                }}
                className="w-full py-2.5 text-xs font-black uppercase tracking-wider text-white bg-rose-600 hover:bg-rose-700 rounded-full cursor-pointer focus:outline-none active:scale-95 transition"
              >
                {lang === 'ru' ? 'Да, сбросить аккаунт' : 'Yes, reset account'}
              </button>
              <button
                onClick={() => {
                  playSound('tap', soundPack);
                  setShowResetConfirm(false);
                }}
                className={`w-full py-2.5 text-xs font-black uppercase tracking-wider rounded-full cursor-pointer focus:outline-none active:scale-95 transition ${uiStyle.btnPrimary}`}
              >
                {lang === 'ru' ? 'Отмена' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
