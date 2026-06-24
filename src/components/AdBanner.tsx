import React, { useEffect, useState, useRef } from 'react';
import { AdsService } from '../utils/AdsService';
import { Capacitor } from '@capacitor/core';

interface YandexAdProps {
  type: 'banner' | 'native' | 'interstitial' | 'rewarded';
  className?: string;
}

interface NativeAdAssets {
  title: string;
  body: string;
  callToAction: string;
  iconUrl?: string;
  imageUrl?: string;
  sponsored?: string;
  ageRating?: string;
}

export const YandexAdWidget: React.FC<YandexAdProps> = ({ type, className = '' }) => {
  const isAndroid = Capacitor.getPlatform() === 'android';
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerId] = useState(() => `yandex-rtb-${type}-${Math.round(Math.random() * 1000000)}`);
  
  const [nativeAssets, setNativeAssets] = useState<NativeAdAssets | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    AdsService.init();

    if (isAndroid) {
      if (type === 'native') {
        setLoading(true);
        AdsService.loadNativeAdAssets()
          .then((assets) => {
            if (assets && assets.title) {
              setNativeAssets(assets);
              console.log("Ad Loaded: native"); // REQUIRED DIAGNOSTIC LOG
              console.log("Ad Shown: native"); // REQUIRED DIAGNOSTIC LOG
              setFailed(false);
            } else {
              setFailed(true);
              console.log("Ad Failed: native, error: Assets empty"); // REQUIRED DIAGNOSTIC LOG
            }
            setLoading(false);
          })
          .catch((err) => {
            console.error("Ad Failed: native, error: ", err); // REQUIRED DIAGNOSTIC LOG
            setFailed(true);
            setLoading(false);
          });
      } else if (type === 'banner') {
        const showNativeBannerOnly = async () => {
          setLoading(true);
          try {
            await AdsService.showNativeBanner('bottom');
            console.log("Ad Loaded: banner"); // REQUIRED DIAGNOSTIC LOG
            console.log("Ad Shown: banner"); // REQUIRED DIAGNOSTIC LOG
            setFailed(false);
          } catch (e) {
            console.error("Ad Failed: banner, error: ", e); // REQUIRED DIAGNOSTIC LOG
            setFailed(true);
          }
          setLoading(false);
        };
        showNativeBannerOnly();
        return () => {
          AdsService.hideNativeBanner().catch(() => {});
        };
      } else {
        setLoading(false);
      }
    } else {
      // Web Environment: standard script rendering for banner/native types
      if (type === 'banner' || type === 'native') {
        const timer = setTimeout(() => {
          if (containerRef.current) {
            AdsService.renderWidget(
              type, 
              containerId, 
              () => {
                console.log(`Ad Loaded: ${type}`); // REQUIRED DIAGNOSTIC LOG
                console.log(`Ad Shown: ${type}`); // REQUIRED DIAGNOSTIC LOG
                setLoading(false);
                setFailed(false);
              },
              (err: any) => {
                console.error(`Ad Failed: ${type}, error: `, err); // REQUIRED DIAGNOSTIC LOG
                setFailed(true);
                setLoading(false);
              }
            );
          }
        }, 120);
        return () => clearTimeout(timer);
      } else {
        setLoading(false);
      }
    }
  }, [type, containerId, isAndroid]);

  // Handle native ad click interaction helper
  const handleNativeAdClick = () => {
    console.log("Ad Shown: User clicked on Native Ad call to action");
    // Interface to allow triggering Capacitor intent
    try {
      if (isAndroid) {
        (window as any).YandexAds?.handleNativeClick?.() || window.open("https://yandex.ru", "_blank");
      } else {
        window.open("https://yandex.ru", "_blank");
      }
    } catch (e) {
      console.warn("Could not handle native click:", e);
    }
  };

  if (type === 'native' && nativeAssets) {
    // Beautiful, high-end React inline Native Advertisement block
    return (
      <div className={`w-full max-w-sm rounded-2xl bg-slate-900 border border-white/5 p-4 flex flex-col space-y-3 shadow-2xl animate-fade-in ${className}`}>
        {/* Ad Title, Rating and Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            {nativeAssets.iconUrl ? (
              <img 
                src={nativeAssets.iconUrl} 
                alt="Ad Icon" 
                className="w-11 h-11 rounded-xl shadow-inner object-cover border border-white/10"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-orange-500/15 flex items-center justify-center text-orange-400 font-extrabold text-sm border border-orange-500/10">
                AD
              </div>
            )}
            <div>
              <div className="flex items-center space-x-1.5">
                <h4 className="text-xs font-black text-white/90 truncate max-w-[160px] tracking-wide font-sans leading-none">
                  {nativeAssets.title}
                </h4>
                {nativeAssets.ageRating && (
                  <span className="text-[8px] font-extrabold text-white/40 border border-white/15 px-1 py-0.25 rounded">
                    {nativeAssets.ageRating}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-white/40 mt-1 font-mono font-medium leading-none">
                {nativeAssets.sponsored || "Sponsor Advertisement"}
              </p>
            </div>
          </div>
          <span className="text-[8px] font-black tracking-widest text-orange-400 uppercase bg-orange-500/10 px-1.5 py-0.5 rounded border border-orange-500/10">
            Ad
          </span>
        </div>

        {/* Ad Body */}
        <p className="text-[11px] text-white/70 font-sans leading-relaxed tracking-wide font-medium">
          {nativeAssets.body}
        </p>

        {/* Ad Cover Image if present */}
        {nativeAssets.imageUrl && (
          <div className="w-full h-32 overflow-hidden rounded-xl border border-white/5 bg-black/20">
            <img 
              src={nativeAssets.imageUrl} 
              alt="Ad Banner" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {/* CTA Button */}
        <button
          onClick={handleNativeAdClick}
          className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 active:scale-98 transition text-stone-950 font-black text-xs uppercase tracking-widest rounded-xl shadow-md focus:outline-none focus:ring-0 leading-none cursor-pointer"
        >
          {nativeAssets.callToAction || "Learn More"}
        </button>
      </div>
    );
  }


  // Fallback / Loading UI or standard Web script holder
  return (
    <div 
      id={`yandex-ad-container-${type}`}
      className={`w-full flex justify-center items-center overflow-hidden transition-all duration-300 select-none ${
        type === 'native' ? 'min-h-[80px]' : 'min-h-[50px]'
      } ${className}`}
    >
      {isAndroid && type === 'banner' ? (
        // Native Banner is positioned natively below/above the app window, show safe subtle game footer spacer in HTML view
        <div className="w-full h-1 bg-transparent" />
      ) : (
        <div 
          ref={containerRef} 
          id={containerId} 
          className="w-full h-full flex items-center justify-center text-[9px] font-medium tracking-wide text-white/45 bg-white/5 border border-white/5 py-3 rounded-xl min-h-[50px]"
        >
          {loading ? (
            <span className="animate-pulse">Loading Sponsor Advertisements...</span>
          ) : failed ? (
            <span className="text-white/20">Sponsored Promotion Slot</span>
          ) : (
            <span className="animate-pulse text-emerald-400/90">Sponsor Presentation Slot</span>
          )}
        </div>
      )}
    </div>
  );
};

// Backward-compatible export targeting old AdBanner imports
interface AdBannerProps {
  language?: 'en' | 'ru';
  theme?: string;
  onAdClicked?: () => void;
}

export const AdBanner: React.FC<AdBannerProps> = () => {
  return null;
};
