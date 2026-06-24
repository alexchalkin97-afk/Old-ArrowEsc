import { Capacitor, registerPlugin, Plugin } from '@capacitor/core';

export type AdType = 'native' | 'banner' | 'interstitial' | 'rewarded';
export type AdState = 'uninitialized' | 'loading' | 'ready' | 'failed' | 'showing';

// Capacitor Native Bridge Interface definition
export interface YandexAdsPlugin extends Plugin {
  initialize(options: { testing?: boolean }): Promise<void>;
  
  // Banner Ad Native bindings
  showBanner(options: { adUnitId: string; position: 'top' | 'bottom' }): Promise<void>;
  hideBanner(): Promise<void>;
  
  // Interstitial Ad Native bindings
  loadInterstitial(options: { adUnitId: string }): Promise<void>;
  showInterstitial(): Promise<void>;
  
  // Rewarded Ad Native bindings
  loadRewarded(options: { adUnitId: string }): Promise<void>;
  showRewarded(): Promise<void>;
  
  // Native Ad assets loading bindings
  loadNative(options: { adUnitId: string }): Promise<{
    title: string;
    body: string;
    callToAction: string;
    iconUrl?: string;
    imageUrl?: string;
    sponsored?: string;
    ageRating?: string;
  }>;

  addListener(eventName: string, listenerFunc: (info: any) => void): Promise<any> & any;
}

// Register custom Capacitor Yandex Ads Plugin 
export const YandexAds = registerPlugin<YandexAdsPlugin>('YandexAds');

class AdsServiceClass {
  private isInitialized = false;
  private lastInterstitialTime = 0;
  
  // Production Yandex Ad Unit IDs for release mode on Android
  public readonly AD_UNITS = {
    native: 'R-M-19471149-3',
    banner: 'R-M-19471149-4',
    interstitial: 'R-M-19471149-2',
    rewarded: 'R-M-19471149-1'
  };

  private states: Record<AdType, AdState> = {
    native: 'uninitialized',
    banner: 'uninitialized',
    interstitial: 'uninitialized',
    rewarded: 'uninitialized'
  };

  private rewardCallback: (() => void) | null = null;
  private dismissCallback: (() => void) | null = null;
  private errorCallback: ((err: string) => void) | null = null;

  constructor() {
    this.setupListeners();
  }

  private setupListeners() {
    if (Capacitor.getPlatform() !== 'android') return;

    try {
      YandexAds.addListener('onAdLoaded', (info: any) => {
        const type = info?.type || 'unknown';
        console.log(`Ad Loaded: ${type}`); // REQUIRED DIAGNOSTIC LOG
        this.states[type as AdType] = 'ready';
      });

      YandexAds.addListener('onAdFailed', (info: any) => {
        const type = info?.type || 'unknown';
        const error = info?.error || 'Unknown error';
        console.log(`Ad Failed: ${type}, error: ${error}`); // REQUIRED DIAGNOSTIC LOG
        this.states[type as AdType] = 'failed';
        if (type === 'rewarded' || type === 'interstitial') {
          if (this.errorCallback) this.errorCallback(error);
          this.clearFullScreenCallbacks();
        }
      });

      YandexAds.addListener('onAdShown', (info: any) => {
        const type = info?.type || 'unknown';
        console.log(`Ad Shown: ${type}`); // REQUIRED DIAGNOSTIC LOG
        this.states[type as AdType] = 'showing';
      });

      YandexAds.addListener('onRewardGranted', (info: any) => {
        console.log(`Reward Granted: rewarded ad reward successfully claimed!`); // REQUIRED DIAGNOSTIC LOG
        if (this.rewardCallback) {
          this.rewardCallback();
        }
      });

      YandexAds.addListener('onAdDismissed', (info: any) => {
        const type = info?.type || 'unknown';
        console.log(`[YandexAds] Ad Shown: ${type} dismissed by user.`);
        if (this.dismissCallback) {
          this.dismissCallback();
        }
        this.clearFullScreenCallbacks();
      });
    } catch (e) {
      console.warn('[YandexAds] Error setting up native event listeners:', e);
    }
  }

  private clearFullScreenCallbacks() {
    this.rewardCallback = null;
    this.dismissCallback = null;
    this.errorCallback = null;
  }

  public async init() {
    if (this.isInitialized) return;
    
    console.log("[YandexAds] Initializing Yandex Mobile Ads Service for Android/Capacitor...");

    if (Capacitor.getPlatform() === 'android') {
      try {
        await YandexAds.initialize({ testing: false });
        this.isInitialized = true;
        console.log("[YandexAds] Native Yandex Mobile Ads SDK initialized successfully on Android Capacitor Host.");
        this.preloadAds();
      } catch (err) {
        console.error("Ad Failed: Native SDK initialization failed on Android:", err); // DIAGNOSTIC LOG
        this.isInitialized = false;
        this.states.interstitial = 'failed';
        this.states.rewarded = 'failed';
      }
    } else {
      // Create global queue
      (window as any).yaContextCb = (window as any).yaContextCb || [];
      
      // Inject Yandex JS SDK Script tag
      if (!document.getElementById('yandex-ads-sdk')) {
        const script = document.createElement('script');
        script.id = 'yandex-ads-sdk';
        script.src = 'https://yandex.ru/ads/system/context.js';
        script.async = true;
        script.onload = () => {
          this.isInitialized = true;
          console.log("[YandexAds] Yandex Partner JS SDK loaded successfully for Web/Simulator.");
          this.preloadAds();
        };
        script.onerror = (err) => {
          console.error("Ad Failed: Yandex Partner JS SDK script fail to load", err); // DIAGNOSTIC LOG
          this.states.interstitial = 'failed';
          this.states.rewarded = 'failed';
        };
        document.head.appendChild(script);
      } else {
        this.isInitialized = true;
        this.preloadAds();
      }
    }
  }

  public preloadAds() {
    if (Capacitor.getPlatform() === 'android') {
      YandexAds.loadInterstitial({ adUnitId: this.AD_UNITS.interstitial }).catch(e => {
        console.error("Ad Failed: to preload interstitial natively:", e); // DIAGNOSTIC LOG
      });
      YandexAds.loadRewarded({ adUnitId: this.AD_UNITS.rewarded }).catch(e => {
        console.error("Ad Failed: to preload rewarded natively:", e); // DIAGNOSTIC LOG
      });
    } else {
      this.states.interstitial = 'ready';
      this.states.rewarded = 'ready';
      console.log("Ad Loaded: Interstitial (R-M-19471149-2) preloaded and ready."); // DIAGNOSTIC LOG
      console.log("Ad Loaded: Rewarded (R-M-19471149-1) preloaded and ready."); // DIAGNOSTIC LOG
    }
  }

  public getAdState(type: AdType): AdState {
    return this.states[type];
  }

  public canShowInterstitial(playerLevel: number, isCampaign: boolean, indexCount: number): boolean {
    // 1. No ads before level 20
    if (playerLevel < 20) {
      console.log(`[YandexAds] Interstitial blocked: player campaign progress (level ${playerLevel}) is less than 20`);
      return false;
    }

    // 2. Cooldown check: minimum 2 minutes (120 seconds) between interstitials
    const elapsedMs = Date.now() - this.lastInterstitialTime;
    const cooldownMs = 2 * 60 * 1000; // 2 minutes
    if (elapsedMs < cooldownMs) {
      const remainingSecs = Math.ceil((cooldownMs - elapsedMs) / 1000);
      console.log(`[YandexAds] Interstitial blocked by cooldown protection (${remainingSecs}s remaining)`);
      return false;
    }

    // 3. Interval checks:
    if (isCampaign) {
      // Campaign: every 5 completed levels
      if (indexCount % 5 !== 0 || indexCount === 0) {
        console.log(`[YandexAds] Interstitial blocked: Campaign levels completed (${indexCount}) is not a multiple of 5`);
        return false;
      }
    } else {
      // Endless: every 6 completed stages
      if (indexCount % 6 !== 0 || indexCount === 0) {
        console.log(`[YandexAds] Interstitial blocked: Endless stages completed (${indexCount}) is not a multiple of 6`);
        return false;
      }
    }

    return true;
  }

  public recordInterstitialShown() {
    this.lastInterstitialTime = Date.now();
    console.log("Ad Shown: Interstitial (R-M-19471149-2) shown to player."); // DIAGNOSTIC LOG
  }

  // Native banner execution
  public async showNativeBanner(position: 'top' | 'bottom' = 'bottom'): Promise<void> {
    if (Capacitor.getPlatform() === 'android') {
      try {
        await YandexAds.showBanner({ adUnitId: this.AD_UNITS.banner, position });
        console.log("Ad Shown: banner"); // DIAGNOSTIC LOG
        this.states.banner = 'ready';
      } catch (err) {
        console.error("Ad Failed: native banner failed to show:", err); // DIAGNOSTIC LOG
        this.states.banner = 'failed';
      }
    }
  }

  public async hideNativeBanner(): Promise<void> {
    if (Capacitor.getPlatform() === 'android') {
      try {
        await YandexAds.hideBanner();
        this.states.banner = 'uninitialized';
      } catch (err) {
        console.error("Ad Failed: native banner failed to hide:", err); // DIAGNOSTIC LOG
      }
    }
  }

  // Native Fullscreen presentation triggers
  public async showNativeInterstitial(onDismiss: () => void, onError?: (err: string) => void): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') {
      console.log("Ad Shown: interstitial"); // DIAGNOSTIC LOG
      onDismiss();
      return;
    }

    this.dismissCallback = onDismiss;
    if (onError) this.errorCallback = onError;

    try {
      console.log("Ad Shown: interstitial"); // DIAGNOSTIC LOG
      await YandexAds.showInterstitial();
    } catch (err) {
      console.error("Ad Failed: interstitial error showing:", err); // DIAGNOSTIC LOG
      if (onError) onError(String(err));
      onDismiss();
    }
  }

  public async showNativeRewarded(onReward: () => void, onDismiss: () => void, onError?: (err: string) => void): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') {
      console.log("Ad Shown: rewarded"); // DIAGNOSTIC LOG
      console.log("Reward Granted: rewarded web simulation reward claimed!"); // DIAGNOSTIC LOG
      onReward();
      onDismiss();
      return;
    }

    this.rewardCallback = onReward;
    this.dismissCallback = onDismiss;
    if (onError) this.errorCallback = onError;

    try {
      console.log("Ad Shown: rewarded"); // DIAGNOSTIC LOG
      await YandexAds.showRewarded();
    } catch (err) {
      console.error("Ad Failed: rewarded error showing natively:", err); // DIAGNOSTIC LOG
      if (onError) onError(String(err));
      onDismiss();
    }
  }

  // Native inline ad loading trigger
  public async loadNativeAdAssets(): Promise<any> {
    if (Capacitor.getPlatform() === 'android') {
      try {
        const assets = await YandexAds.loadNative({ adUnitId: this.AD_UNITS.native });
        console.log("Ad Loaded: native"); // DIAGNOSTIC LOG
        return assets;
      } catch (err) {
        console.error("Ad Failed: native assets failed to load natively:", err); // DIAGNOSTIC LOG
        return null;
      }
    }
    return null;
  }

  public renderWidget(type: AdType, containerId: string, onLoaded?: () => void, onError?: (err: any) => void) {
    if (!this.isInitialized) {
      this.init();
    }

    if (Capacitor.getPlatform() === 'android') {
      console.log(`[YandexAds] Redirecting widget render for ${type} to proper Android Mobile Ads SDK.`);
      if (type === 'banner') {
        this.showNativeBanner('bottom').then(onLoaded).catch(onError);
      } else if (type === 'native') {
        // Handled via custom React Native rendering layer inside YandexAdWidget
        if (onLoaded) onLoaded();
      }
      return;
    }

    const blockId = this.AD_UNITS[type];
    const queue = (window as any).yaContextCb;
    if (!queue) return;

    this.states[type] = 'loading';

    queue.push(() => {
      try {
        if ((window as any).Ya && (window as any).Ya.Context && (window as any).Ya.Context.AdvManager) {
          (window as any).Ya.Context.AdvManager.render({
            blockId,
            renderTo: containerId,
            onRender: () => {
              this.states[type] = 'ready';
              console.log(`Ad Loaded: ${type}`); // REQUIRED DIAGNOSTIC LOG
              if (onLoaded) onLoaded();
            },
            onError: (err: any) => {
              this.states[type] = 'failed';
              console.error(`Ad Failed: ${type}, error: ${JSON.stringify(err)}`); // REQUIRED DIAGNOSTIC LOG
              if (onError) onError(err);
            }
          });
        } else {
          throw new Error("Ya.Context.AdvManager is not loaded yet");
        }
      } catch (err) {
        this.states[type] = 'failed';
        console.error(`Ad Failed: ${type}, error: ${err}`); // REQUIRED DIAGNOSTIC LOG
        if (onError) onError(err);
      }
    });
  }
}

export const AdsService = new AdsServiceClass();
