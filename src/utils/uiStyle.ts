export interface UiStyleConfig {
  wrapper: string;
  card: string;
  cardHover: string;
  bgWhiteNeutralGap: string; // Background class specifically for widgets which otherwise would use plain white
  badge: string;
  btnPrimary: string;
  btnSecondary: string;
  cornerRadius: string;
  textPrimary: string;
  textSecondary: string;
  headerBg: string;
  tabActive: string;
  tabInactive: string;
  borderAccent: string;
}

export function isProfileBgLight(profile?: { selectedTheme?: string; selectedBackground?: string }): boolean {
  if (!profile) return true;
  const theme = profile.selectedTheme || 'classic';
  const bg = profile.selectedBackground || 'bg_slate';
  const isThemeLight = theme === 'classic' || theme === 'pastel';
  const isBgDefault = !bg || bg === 'bg_slate';
  const isBgCustomLight = bg === 'bg_meadow' || bg === 'bg_parchment';
  return (isThemeLight && isBgDefault) || isBgCustomLight;
}

export function getUiStyle(uiStyleId: string | undefined, isBgLight: boolean = true): UiStyleConfig {
  const style = uiStyleId || 'ui_classic';

  switch (style) {
    case 'ui_sharp':
      return {
        wrapper: isBgLight ? 'bg-zinc-100 text-zinc-950 font-mono' : 'bg-zinc-950 text-zinc-50 font-mono',
        card: isBgLight
          ? 'bg-white border-2 border-zinc-900 rounded-none shadow-none text-zinc-950'
          : 'bg-zinc-900/90 border-2 border-zinc-100 rounded-none shadow-none text-zinc-50 backdrop-blur-md',
        cardHover: isBgLight ? 'hover:bg-zinc-50 border-zinc-900' : 'hover:bg-zinc-800 border-zinc-100',
        bgWhiteNeutralGap: isBgLight
          ? 'bg-white border-2 border-zinc-900 rounded-none'
          : 'bg-zinc-900 border-2 border-zinc-100 rounded-none',
        badge: isBgLight
          ? 'bg-zinc-200 text-zinc-900 border border-zinc-900 rounded-none font-bold text-[9px]'
          : 'bg-zinc-800 text-zinc-50 border border-zinc-100 rounded-none font-bold text-[9px]',
        btnPrimary: isBgLight
          ? 'bg-zinc-900 hover:bg-zinc-800 text-white rounded-none border border-zinc-950 font-black'
          : 'bg-zinc-100 hover:bg-zinc-200 text-black rounded-none border border-zinc-50 font-black',
        btnSecondary: isBgLight
          ? 'bg-white hover:bg-zinc-100 text-zinc-900 rounded-none border border-zinc-900 font-bold'
          : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-50 rounded-none border border-zinc-200 font-bold',
        cornerRadius: 'rounded-none',
        textPrimary: isBgLight ? 'text-zinc-950 font-bold' : 'text-zinc-50 font-bold',
        textSecondary: isBgLight ? 'text-zinc-600' : 'text-zinc-400',
        headerBg: isBgLight ? 'bg-white border-b-2 border-zinc-900' : 'bg-zinc-900 border-b-2 border-zinc-100',
        tabActive: isBgLight
          ? 'bg-zinc-900 text-white shadow-none rounded-none border border-zinc-900'
          : 'bg-zinc-100 text-black shadow-none rounded-none border border-zinc-100',
        tabInactive: isBgLight
          ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500 rounded-none border border-zinc-300'
          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-none border border-zinc-700',
        borderAccent: isBgLight ? 'border-zinc-900' : 'border-zinc-100'
      };

    case 'ui_neumorph':
      const nmBg = isBgLight ? '#e2e8f0' : '#1e293b';
      const nmTextColor = isBgLight ? 'text-slate-800' : 'text-slate-200';
      const nmShadows = isBgLight
        ? '[box-shadow:5px_5px_10px_rgba(163,177,198,0.45),-5px_-5px_10px_rgba(255,255,255,0.85)]'
        : '[box-shadow:5px_5px_10px_rgba(0,0,0,0.5),-5px_-5px_10px_rgba(255,255,255,0.05)]';
      const nmBtnShadows = isBgLight
        ? 'shadow-[3px_3px_6px_rgba(163,177,198,0.45),-3px_-3px_6px_rgba(255,255,255,0.85)] hover:shadow-[inset_2px_2px_5px_rgba(163,177,198,0.5),inset_-2px_-2px_5px_rgba(255,255,255,0.8)]'
        : 'shadow-[3px_3px_6px_rgba(0,0,0,0.4),-3px_-3px_6px_rgba(255,255,255,0.04)] hover:shadow-[inset_2px_2px_5px_rgba(0,0,0,0.5)]';
      return {
        wrapper: `bg-[${nmBg}] ${nmTextColor} font-sans`,
        card: `bg-[${nmBg}] rounded-3xl ${nmShadows} border ${isBgLight ? 'border-slate-100/50' : 'border-slate-800/40'} ${nmTextColor}`,
        cardHover: 'hover:opacity-95',
        bgWhiteNeutralGap: `bg-[${nmBg}] rounded-3xl ${nmShadows} border ${isBgLight ? 'border-slate-100/50' : 'border-slate-800/40'}`,
        badge: isBgLight ? 'bg-slate-300/60 text-slate-700 rounded-full font-bold text-[9px]' : 'bg-slate-800/60 text-slate-300 rounded-full font-bold text-[9px]',
        btnPrimary: `bg-[${nmBg}] text-indigo-400 rounded-full font-bold ${nmBtnShadows} transition-all`,
        btnSecondary: `bg-[${nmBg}] text-slate-300 rounded-full font-bold ${nmBtnShadows} transition-all`,
        cornerRadius: 'rounded-3xl',
        textPrimary: `${nmTextColor} font-extrabold`,
        textSecondary: isBgLight ? 'text-slate-500' : 'text-slate-400',
        headerBg: `bg-[${nmBg}] border-b ${isBgLight ? 'border-slate-300/80' : 'border-slate-850'}`,
        tabActive: 'bg-indigo-600 text-white rounded-full shadow-inner',
        tabInactive: isBgLight ? 'bg-slate-200/75 hover:bg-slate-300/70 text-slate-600 rounded-full' : 'bg-slate-800 hover:bg-slate-700/70 text-slate-400 rounded-full',
        borderAccent: 'border-indigo-400'
      };

    case 'ui_chrome':
      return {
        wrapper: 'bg-gradient-to-b from-slate-950 via-slate-900 to-[#0c111d] text-zinc-100 font-sans',
        card: 'bg-white/5 border border-white/10 text-white backdrop-blur-md rounded-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]',
        cardHover: 'hover:bg-white/10 border-white/20',
        bgWhiteNeutralGap: 'bg-slate-900/70 border border-white/15 rounded-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]',
        badge: 'bg-white/10 text-sky-300 rounded-full border border-sky-400/20 font-bold text-[9px]',
        btnPrimary: 'bg-sky-500 hover:bg-sky-400 text-white font-extrabold rounded-lg shadow-sm shadow-sky-500/20',
        btnSecondary: 'bg-white/15 hover:bg-white/25 text-white rounded-lg',
        cornerRadius: 'rounded-2xl',
        textPrimary: 'text-white font-black',
        textSecondary: 'text-zinc-400',
        headerBg: 'bg-slate-900/90 border-b border-white/10 backdrop-blur-md',
        tabActive: 'bg-sky-500 text-white rounded-full shadow',
        tabInactive: 'bg-white/5 hover:bg-white/10 text-zinc-400 rounded-full',
        borderAccent: 'border-sky-500'
      };

    case 'ui_golden_dust':
      return {
        wrapper: 'bg-[#0f0e0a] text-amber-100 font-sans',
        card: 'bg-[#181611] border border-amber-500/40 text-amber-100 rounded-2xl shadow-[0_0_12px_rgba(245,158,11,0.1)]',
        cardHover: 'hover:border-amber-400/70 hover:bg-[#1f1d16]',
        bgWhiteNeutralGap: 'bg-[#181611] border border-amber-500/45 rounded-2xl shadow-[0_0_12px_rgba(245,158,11,0.15)]',
        badge: 'bg-amber-950/60 text-amber-300 rounded-full border border-amber-600/30 font-bold text-[9px]',
        btnPrimary: 'bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl shadow-[0_0_8px_rgba(245,158,11,0.2)]',
        btnSecondary: 'bg-amber-950 border border-amber-500/30 text-amber-300 rounded-xl',
        cornerRadius: 'rounded-2xl',
        textPrimary: 'text-amber-100 font-extrabold',
        textSecondary: 'text-amber-300/60',
        headerBg: 'bg-[#12110d] border-b border-amber-500/20',
        tabActive: 'bg-amber-500 text-stone-950 rounded-full font-black shadow-md',
        tabInactive: 'bg-[#1f1d16] hover:bg-amber-950/20 text-amber-300/60 rounded-full border border-amber-600/10',
        borderAccent: 'border-amber-500'
      };

    case 'ui_retro_invader':
      return {
        wrapper: 'bg-black text-green-500 font-mono border border-green-500/15 shadow-[inset_0_0_20px_rgba(34,197,94,0.15)]',
        card: 'bg-black border border-green-500/45 text-green-400 rounded-md shadow-none',
        cardHover: 'hover:bg-green-950/20 border-green-400',
        bgWhiteNeutralGap: 'bg-black border border-green-500/65 rounded-lg shadow-none',
        badge: 'bg-green-950/60 text-green-300 border border-green-500/20 rounded-md font-bold text-[9px]',
        btnPrimary: 'bg-green-500 hover:bg-green-400 text-black font-extrabold rounded-none shadow-[0_0_6px_#22c55e]',
        btnSecondary: 'bg-black border border-green-500/50 hover:bg-green-950/40 text-green-400 rounded-none',
        cornerRadius: 'rounded-md',
        textPrimary: 'text-green-400 font-bold',
        textSecondary: 'text-green-700 font-medium',
        headerBg: 'bg-black border-b border-green-500/30 shadow-[inset_0_0_10px_rgba(34,197,94,0.1)]',
        tabActive: 'bg-green-500 text-black rounded-none shadow-[0_0_6px_#22c55e] font-black',
        tabInactive: 'bg-black hover:bg-green-950/20 text-green-600 rounded-none border border-green-900',
        borderAccent: 'border-green-500'
      };

    case 'ui_minimal_slate':
      return {
        wrapper: isBgLight ? 'bg-slate-50 text-slate-700 font-sans' : 'bg-slate-950 text-slate-200 font-sans',
        card: isBgLight
          ? 'bg-white border border-slate-200 text-slate-800 rounded-xl shadow-none'
          : 'bg-slate-900/95 border border-slate-800 text-slate-200 rounded-xl shadow-none backdrop-blur-md',
        cardHover: isBgLight ? 'hover:bg-slate-50 border-slate-300' : 'hover:bg-slate-850 border-slate-700',
        bgWhiteNeutralGap: isBgLight ? 'bg-white border border-slate-200 rounded-xl shadow-none' : 'bg-slate-900/70 border border-slate-800 rounded-xl shadow-none',
        badge: isBgLight ? 'bg-slate-100 text-slate-600 rounded-lg font-bold text-[9px]' : 'bg-slate-800 text-slate-400 rounded-lg font-bold text-[9px]',
        btnPrimary: isBgLight ? 'bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold' : 'bg-slate-200 hover:bg-slate-100 text-slate-900 rounded-lg font-bold',
        btnSecondary: isBgLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg' : 'bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg',
        cornerRadius: 'rounded-xl',
        textPrimary: isBgLight ? 'text-slate-800 font-bold' : 'text-slate-100 font-bold',
        textSecondary: isBgLight ? 'text-slate-500' : 'text-slate-400',
        headerBg: isBgLight ? 'bg-white border-b border-slate-200' : 'bg-slate-900 border-b border-slate-800',
        tabActive: 'bg-indigo-600 text-white rounded-full shadow-sm',
        tabInactive: isBgLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full' : 'bg-slate-800 hover:bg-slate-750 text-slate-400 rounded-full',
        borderAccent: 'border-indigo-600'
      };

    case 'ui_bio_slime':
      return {
        wrapper: 'bg-zinc-950 text-lime-400 font-mono',
        card: 'bg-zinc-900/85 border border-lime-500/40 text-lime-400 rounded-2xl shadow-[0_0_10px_rgba(132,204,22,0.1)]',
        cardHover: 'hover:border-lime-400 hover:bg-zinc-900',
        bgWhiteNeutralGap: 'bg-zinc-900 border border-lime-500/50 rounded-2xl shadow-[0_0_10px_rgba(132,204,22,0.15)]',
        badge: 'bg-[#172e04] text-lime-300 border border-lime-500/20 rounded-md font-bold text-[9px]',
        btnPrimary: 'bg-lime-500 hover:bg-lime-400 text-black font-black rounded-lg shadow-[0_0_8px_#84cc16]',
        btnSecondary: 'bg-zinc-950 border border-lime-500/30 text-lime-400 rounded-lg',
        cornerRadius: 'rounded-2xl',
        textPrimary: 'text-lime-400 font-black',
        textSecondary: 'text-lime-600',
        headerBg: 'bg-zinc-950 border-b-2 border-lime-500/20',
        tabActive: 'bg-lime-500 text-black rounded-full font-black shadow-[0_0_6px_#84cc16]',
        tabInactive: 'bg-zinc-900 hover:bg-zinc-800 text-lime-600 rounded-full border border-lime-900/30',
        borderAccent: 'border-lime-500'
      };

    case 'ui_brass_punk':
      return {
        wrapper: 'bg-[#211812] text-amber-200 font-mono',
        card: 'bg-[#2f2219] border-2 border-amber-800/50 text-amber-100 rounded-2xl shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]',
        cardHover: 'hover:border-amber-700 hover:bg-[#382a1f]',
        bgWhiteNeutralGap: 'bg-[#2f2219] border-2 border-amber-800/60 rounded-2xl shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]',
        badge: 'bg-[#18110b] text-amber-400 border border-amber-800/30 rounded-xl font-bold text-[9px]',
        btnPrimary: 'bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold border-b-2 border-amber-800 rounded-xl shadow-md',
        btnSecondary: 'bg-[#1d140e] border border-amber-800/40 text-amber-200 rounded-xl hover:bg-[#281a11]',
        cornerRadius: 'rounded-2xl',
        textPrimary: 'text-amber-200 font-bold',
        textSecondary: 'text-amber-500',
        headerBg: 'bg-[#19110d] border-b-2 border-amber-800/30',
        tabActive: 'bg-amber-600 text-stone-950 border border-amber-700/50 rounded-full font-bold shadow-md',
        tabInactive: 'bg-[#2f2219] hover:bg-[#3a2a1f] text-amber-500 rounded-full border border-amber-800/20',
        borderAccent: 'border-amber-700'
      };

    case 'ui_magma_melt':
      return {
        wrapper: 'bg-stone-950 text-red-400 font-sans',
        card: 'bg-stone-900 border border-red-500/40 text-red-400 rounded-3xl shadow-[0_0_12px_rgba(239,68,68,0.1)]',
        cardHover: 'hover:border-red-400 hover:bg-stone-800',
        bgWhiteNeutralGap: 'bg-stone-900 border border-red-500/45 rounded-3xl shadow-[0_0_12px_rgba(239,68,68,0.15)]',
        badge: 'bg-red-950/50 text-red-300 border border-red-500/20 rounded-xl font-bold text-[9px]',
        btnPrimary: 'bg-red-600 hover:bg-red-500 text-white font-black rounded-2xl shadow-[0_0_8px_rgba(239,68,68,0.3)]',
        btnSecondary: 'bg-stone-950 border border-red-500/30 text-red-400 rounded-xl',
        cornerRadius: 'rounded-3xl',
        textPrimary: 'text-red-400 font-extrabold',
        textSecondary: 'text-rose-700',
        headerBg: 'bg-stone-950 border-b border-red-500/20',
        tabActive: 'bg-red-600 text-white rounded-full font-extrabold shadow-[0_0_6px_rgba(239,68,68,0.4)]',
        tabInactive: 'bg-stone-900 hover:bg-stone-800 text-red-600 rounded-full border border-red-900/30',
        borderAccent: 'border-red-600'
      };

    case 'ui_classic':
    default:
      return {
        wrapper: isBgLight ? 'bg-slate-50 text-slate-900 font-sans' : 'bg-slate-950 text-slate-50 font-sans',
        card: isBgLight
          ? 'bg-white border border-slate-200 text-slate-800 rounded-2xl shadow-sm'
          : 'bg-slate-900/90 border border-slate-800 text-slate-50 rounded-2xl shadow-sm backdrop-blur-md',
        cardHover: isBgLight ? 'hover:border-slate-300 hover:bg-slate-50/10' : 'hover:border-slate-700 hover:bg-slate-800/10',
        bgWhiteNeutralGap: isBgLight ? 'bg-white border border-slate-200 rounded-2xl shadow-sm' : 'bg-slate-900 border border-slate-800 rounded-2xl shadow-sm',
        badge: isBgLight ? 'bg-slate-100 text-slate-600 rounded-full font-bold text-[9px]' : 'bg-slate-800 text-slate-400 rounded-full font-bold text-[9px]',
        btnPrimary: 'bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold',
        btnSecondary: isBgLight ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-full' : 'bg-indigo-950/50 hover:bg-indigo-900/50 text-indigo-400 rounded-full border border-indigo-900/35',
        cornerRadius: 'rounded-2xl',
        textPrimary: isBgLight ? 'text-slate-800 font-extrabold' : 'text-slate-50 font-extrabold',
        textSecondary: isBgLight ? 'text-slate-500' : 'text-slate-400',
        headerBg: isBgLight ? 'bg-white border-b border-slate-200' : 'bg-slate-900 border-b border-slate-800',
        tabActive: 'bg-indigo-600 text-white rounded-full shadow-sm',
        tabInactive: isBgLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-500' : 'bg-slate-800 hover:bg-slate-700 text-slate-400',
        borderAccent: 'border-indigo-600'
      };
  }
}
