# Yandex Mobile Ads SDK Capacitor Android Integration Guide

This guide describes how to integrate the native Yandex Mobile Ads SDK into your Capacitor Android project, conforming to the interface defined in our high-connected `AdsService.ts`.

---

## 1. Android Dependencies Setup

In your Android project's **`android/app/build.gradle`** file, add the Yandex Mobile Ads SDK to the `dependencies` block:

```groovy
dependencies {
    // ... other capacitor / android dependencies
    
    // Yandex Mobile Ads SDK (Latest Stable v7+)
    implementation 'com.yandex.android:mobileads:7.2.0'
}
```

Ensure your root **`android/build.gradle`** has `mavenCentral()` included in the repositories:

```groovy
allprojects {
    repositories {
        google()
        mavenCentral()
    }
}
```

---

## 2. Manifest and Permission Setup

In your **`android/app/src/main/AndroidManifest.xml`** file, add the required network permissions and configure the App ID if required.

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Permissions required for loading ads -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <application ...>
        <!-- For Yandex Mobile Ads SDK optimization -->
        <meta-data
            android:name="com.yandex.mobileads.APPLICATION_ID"
            android:value="R-M-19471149" />
    </application>
</manifest>
```

---

## 3. Native Kotlin Plugin Implementation (`YandexAdsPlugin.kt`)

Create a new file named `YandexAdsPlugin.kt` at `android/app/src/main/java/your/package/name/YandexAdsPlugin.kt` (replace `your/package/name` with your actual Android package name):

```kotlin
package your.package.name

import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.yandex.mobileads.banner.BannerAdSize
import com.yandex.mobileads.banner.BannerAdView
import com.yandex.mobileads.banner.BannerAdEventListener
import com.yandex.mobileads.common.AdRequest
import com.yandex.mobileads.common.AdRequestError
import com.yandex.mobileads.common.ImpressionData
import com.yandex.mobileads.common.InitializationListener
import com.yandex.mobileads.common.MobileAds
import com.yandex.mobileads.interstitial.InterstitialAd
import com.yandex.mobileads.interstitial.InterstitialAdEventListener
import com.yandex.mobileads.interstitial.InterstitialAdLoadListener
import com.yandex.mobileads.interstitial.InterstitialAdLoader
import com.yandex.mobileads.rewarded.Reward
import com.yandex.mobileads.rewarded.RewardedAd
import com.yandex.mobileads.rewarded.RewardedAdEventListener
import com.yandex.mobileads.rewarded.RewardedAdLoadListener
import com.yandex.mobileads.rewarded.RewardedAdLoader
import com.yandex.mobileads.nativeads.NativeAd
import com.yandex.mobileads.nativeads.NativeAdLoadListener
import com.yandex.mobileads.nativeads.NativeAdLoader
import com.yandex.mobileads.nativeads.NativeAdRequestConfiguration

@CapacitorPlugin(name = "YandexAds")
class YandexAdsPlugin : Plugin() {

    private var bannerAdView: BannerAdView? = null
    private var interstitialAd: InterstitialAd? = null
    private var rewardedAd: RewardedAd? = null
    
    private var interstitialLoader: InterstitialAdLoader? = null
    private var rewardedLoader: RewardedAdLoader? = null
    private var nativeLoader: NativeAdLoader? = null

    @PluginMethod
    fun initialize(call: PluginCall) {
        val activity = activity ?: return call.reject("Activity context is null")
        
        activity.runOnUiThread {
            MobileAds.initialize(activity, object : InitializationListener {
                override fun onInitializationCompleted() {
                    // REQUIRED DIAGNOSTIC LOG
                    println("Ad Loaded: Yandex Mobile Ads SDK successfully loaded natively.")
                    val ret = JSObject()
                    ret.put("status", "initialized")
                    call.resolve(ret)
                }
            })
        }
    }

    // --- BANNER ADS ---
    @PluginMethod
    fun showBanner(call: PluginCall) {
        val adUnitId = call.getString("adUnitId") ?: return call.reject("adUnitId is required")
        val position = call.getString("position", "bottom") ?: "bottom"
        val activity = activity ?: return call.reject("Activity context is null")

        activity.runOnUiThread {
            try {
                if (bannerAdView != null) {
                    val parent = bannerAdView?.parent as? FrameLayout
                    parent?.removeView(bannerAdView)
                    bannerAdView?.destroy()
                }

                val adView = BannerAdView(activity)
                adView.setAdUnitId(adUnitId)
                adView.setAdSize(BannerAdSize.stickySize(activity, 320))
                
                adView.setBannerAdEventListener(object : BannerAdEventListener {
                    override fun onAdLoaded() {
                        // REQUIRED DIAGNOSTIC LOG
                        println("Ad Loaded: banner")
                        val notify = JSObject()
                        notify.put("type", "banner")
                        notify.put("adUnitId", adUnitId)
                        notifyListeners("onAdLoaded", notify)
                    }

                    override fun onAdFailedToLoad(error: AdRequestError) {
                        // REQUIRED DIAGNOSTIC LOG
                        println("Ad Failed: banner, error: " + error.description)
                        val notify = JSObject()
                        notify.put("type", "banner")
                        notify.put("error", error.description)
                        notifyListeners("onAdFailed", notify)
                    }

                    override fun onAdClicked() {
                        val notify = JSObject()
                        notify.put("type", "banner")
                        notifyListeners("onAdClicked", notify)
                    }

                    override fun onLeftApplication() {}
                    override fun onReturnedToApplication() {}
                    override fun onImpression(impressionData: ImpressionData?) {
                        // REQUIRED DIAGNOSTIC LOG
                        println("Ad Shown: banner")
                        val notify = JSObject()
                        notify.put("type", "banner")
                        notifyListeners("onAdShown", notify)
                    }
                })

                val layoutParams = FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.WRAP_CONTENT
                )
                
                layoutParams.gravity = if (position == "top") Gravity.TOP else Gravity.BOTTOM
                
                activity.addContentView(adView, layoutParams)
                bannerAdView = adView

                val adRequest = AdRequest.Builder().build()
                adView.loadAd(adRequest)
                call.resolve()
            } catch (e: Exception) {
                call.reject("Failed to show banner: " + e.message)
            }
        }
    }

    @PluginMethod
    fun hideBanner(call: PluginCall) {
        val activity = activity ?: return call.reject("Activity context is null")
        activity.runOnUiThread {
            bannerAdView?.let { adView ->
                val parent = adView.parent as? FrameLayout
                parent?.removeView(adView)
                adView.destroy()
                bannerAdView = null
            }
            call.resolve()
        }
    }

    // --- INTERSTITIAL ADS ---
    @PluginMethod
    fun loadInterstitial(call: PluginCall) {
        val adUnitId = call.getString("adUnitId") ?: return call.reject("adUnitId is required")
        val activity = activity ?: return call.reject("Activity context is null")

        activity.runOnUiThread {
            interstitialLoader = InterstitialAdLoader(activity).apply {
                setAdLoadListener(object : InterstitialAdLoadListener {
                    override fun onAdLoaded(ad: InterstitialAd) {
                        interstitialAd = ad
                        // REQUIRED DIAGNOSTIC LOG
                        println("Ad Loaded: interstitial")
                        val notify = JSObject()
                        notify.put("type", "interstitial")
                        notifyListeners("onAdLoaded", notify)
                        call.resolve()
                    }

                    override fun onAdFailedToLoad(error: AdRequestError) {
                        // REQUIRED DIAGNOSTIC LOG
                        println("Ad Failed: interstitial, error: " + error.description)
                        val notify = JSObject()
                        notify.put("type", "interstitial")
                        notify.put("error", error.description)
                        notifyListeners("onAdFailed", notify)
                        call.reject(error.description)
                    }
                })
            }

            val adRequestConfiguration = com.yandex.mobileads.interstitial.InterstitialAdRequestConfiguration.Builder(adUnitId).build()
            interstitialLoader?.loadAd(adRequestConfiguration)
        }
    }

    @PluginMethod
    fun showInterstitial(call: PluginCall) {
        val activity = activity ?: return call.reject("Activity context is null")
        val ad = interstitialAd ?: return call.reject("Interstitial ad not preloaded. Call loadInterstitial first.")

        activity.runOnUiThread {
            ad.setAdEventListener(object : InterstitialAdEventListener {
                override fun onAdShown() {
                    // REQUIRED DIAGNOSTIC LOG
                    println("Ad Shown: interstitial")
                    val notify = JSObject()
                    notify.put("type", "interstitial")
                    notifyListeners("onAdShown", notify)
                }

                override fun onAdFailedToShow(error: com.yandex.mobileads.common.AdError) {
                    // REQUIRED DIAGNOSTIC LOG
                    println("Ad Failed: interstitial show failed, error: " + error.description)
                    val notify = JSObject()
                    notify.put("type", "interstitial")
                    notify.put("error", error.description)
                    notifyListeners("onAdFailed", notify)
                    call.reject(error.description)
                }

                override fun onAdDismissed() {
                    val notify = JSObject()
                    notify.put("type", "interstitial")
                    notifyListeners("onAdDismissed", notify)
                    interstitialAd = null
                }

                override fun onAdClicked() {}
                override fun onImpression(impressionData: ImpressionData?) {}
            })
            ad.show(activity)
            call.resolve()
        }
    }

    // --- REWARDED ADS ---
    @PluginMethod
    fun loadRewarded(call: PluginCall) {
        val adUnitId = call.getString("adUnitId") ?: return call.reject("adUnitId is required")
        val activity = activity ?: return call.reject("Activity context is null")

        activity.runOnUiThread {
            rewardedLoader = RewardedAdLoader(activity).apply {
                setAdLoadListener(object : RewardedAdLoadListener {
                    override fun onAdLoaded(ad: RewardedAd) {
                        rewardedAd = ad
                        // REQUIRED DIAGNOSTIC LOG
                        println("Ad Loaded: rewarded")
                        val notify = JSObject()
                        notify.put("type", "rewarded")
                        notifyListeners("onAdLoaded", notify)
                        call.resolve()
                    }

                    override fun onAdFailedToLoad(error: AdRequestError) {
                        // REQUIRED DIAGNOSTIC LOG
                        println("Ad Failed: rewarded, error: " + error.description)
                        val notify = JSObject()
                        notify.put("type", "rewarded")
                        notify.put("error", error.description)
                        notifyListeners("onAdFailed", notify)
                        call.reject(error.description)
                    }
                })
            }

            val adRequestConfiguration = com.yandex.mobileads.rewarded.RewardedAdRequestConfiguration.Builder(adUnitId).build()
            rewardedLoader?.loadAd(adRequestConfiguration)
        }
    }

    @PluginMethod
    fun showRewarded(call: PluginCall) {
        val activity = activity ?: return call.reject("Activity context is null")
        val ad = rewardedAd ?: return call.reject("Rewarded ad not preloaded. Call loadRewarded first.")

        activity.runOnUiThread {
            ad.setAdEventListener(object : RewardedAdEventListener {
                override fun onAdShown() {
                    // REQUIRED DIAGNOSTIC LOG
                    println("Ad Shown: rewarded")
                    val notify = JSObject()
                    notify.put("type", "rewarded")
                    notifyListeners("onAdShown", notify)
                }

                override fun onAdFailedToShow(error: com.yandex.mobileads.common.AdError) {
                    // REQUIRED DIAGNOSTIC LOG
                    println("Ad Failed: rewarded show failed, error: " + error.description)
                    val notify = JSObject()
                    notify.put("type", "rewarded")
                    notify.put("error", error.description)
                    notifyListeners("onAdFailed", notify)
                    call.reject(error.description)
                }

                override fun onRewarded(reward: Reward) {
                    // REQUIRED DIAGNOSTIC LOG
                    println("Reward Granted")
                    val notify = JSObject()
                    notify.put("type", "rewarded")
                    notify.put("rewardAmount", reward.amount)
                    notify.put("rewardType", reward.type)
                    notifyListeners("onRewardGranted", notify)
                }

                override fun onAdDismissed() {
                    val notify = JSObject()
                    notify.put("type", "rewarded")
                    notifyListeners("onAdDismissed", notify)
                    rewardedAd = null
                }

                override fun onAdClicked() {}
                override fun onImpression(impressionData: ImpressionData?) {}
            })
            ad.show(activity)
            call.resolve()
        }
    }

    // --- NATIVE ADS (ASSETS HANDOVER TO WEBVIEW) ---
    @PluginMethod
    fun loadNative(call: PluginCall) {
        val adUnitId = call.getString("adUnitId") ?: return call.reject("adUnitId is required")
        val activity = activity ?: return call.reject("Activity context is null")

        activity.runOnUiThread {
            nativeLoader = NativeAdLoader(activity).apply {
                setAdLoadListener(object : NativeAdLoadListener {
                    override fun onAdLoaded(nativeAd: NativeAd) {
                        try {
                            val assets = nativeAd.adAssets
                            val result = JSObject()
                            
                            result.put("title", assets.title ?: "Sponsor Offer")
                            result.put("body", assets.body ?: "Support the game studio by exploring this sponsor placement.")
                            result.put("callToAction", assets.callToAction ?: "Unlock")
                            result.put("iconUrl", assets.icon?.url)
                            result.put("imageUrl", assets.image?.url)
                            result.put("sponsored", assets.sponsored)
                            result.put("ageRating", assets.ageRating)

                            // REQUIRED DIAGNOSTIC LOG
                            println("Ad Loaded: native")
                            call.resolve(result)
                        } catch (e: Exception) {
                            call.reject("Parsing native assets failed: " + e.message)
                        }
                    }

                    override fun onAdFailedToLoad(error: AdRequestError) {
                        // REQUIRED DIAGNOSTIC LOG
                        println("Ad Failed: native, error: " + error.description)
                        call.reject(error.description)
                    }
                })
            }

            val requestConfig = NativeAdRequestConfiguration.Builder(adUnitId).build()
            nativeLoader?.loadAd(requestConfig)
        }
    }
}
```

---

## 4. Capacitor Plugin Registration on Android

In your **`MainActivity.java`** or **`MainActivity.kt`** file, make sure the custom `YandexAdsPlugin` is registered with Capacitor during initialization:

```kotlin
package your.package.name

import android.os.Bundle
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState);
        
        // Register the custom Capacitor Plugin
        registerPlugin(YandexAdsPlugin::class.java)
    }
}
```

---

## 5. Security & Proguard Configuration for Release Builds

Yandex Mobile Ads SDK uses optimization tools. To ensure it executes safely in your release builds without class minimization issues, add the following rules to your **`proguard-rules.pro`** file:

```proguard
# Yandex Mobile Ads Proguard Rules
-keep class com.yandex.mobileads.** { *; }
-dontwarn com.yandex.mobileads.**

# Keep Capacitor Plugin bindings
-keep class your.package.name.YandexAdsPlugin { *; }
```
