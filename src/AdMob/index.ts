import {
	webToNative,
	isNativeApp,
	registerForAbMobCb,
	deRegisterForAbMobCb,
	platform,
	webToNativeIos,
	registerCb,
} from "../utills";
import { CallbackFunction, Platform } from "../types";
import {
	AdMobResponse,
	AdMobCallback,
	BannerAdOptions,
	FullScreenAdOptions,
	RewardsAdOptions,
	RewardedInterstitialAdOptions,
	AdMobIosMessage,
} from "./types";

let adMobCb: AdMobCallback | null = null;

/**
 * This function shows banner ad
 * @param options - Banner ad options
 * @example wtn.bannerAd({
 *  adId: "ca-app-pub-xxx"
 * });
 */
const bannerAd = (options: BannerAdOptions = {}): any => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "showBannerAd",
				adId: options.adId || "",
			} as AdMobIosMessage);
		}
		platform === "ANDROID_APP" && webToNative.showBannerAd(JSON.stringify(options));
		return this;
	}
};

/**
 * This function shows full screen ad
 * @param options - Full screen ad options
 * @example wtn.fullScreenAd({
 *  fullScreenAdCallback:(value)=>{
 *    console.log(value);
 *  }
 * });
 */
const fullScreenAd = (options: FullScreenAdOptions = {}): any => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { fullScreenAdCallback } = options;
		registerForAbMobCb((response: AdMobResponse) => {
			const { status } = response;
			adMobCb && adMobCb(response);
			if (status === "adDismissed") {
				adMobCb = null;
			}
			if (["adDismissed", "adLoadError", "adError"].indexOf(status) > -1) {
				deRegisterForAbMobCb();
			}
		});
		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "showFullScreenAd",
				adId: options.adId || "",
			} as AdMobIosMessage);
		}
		platform === "ANDROID_APP" && webToNative.showFullScreenAd(JSON.stringify(options));
		if (typeof fullScreenAdCallback === "function") {
			adMobCb = fullScreenAdCallback;
		}
		return this;
	}
};

const requestAdmobConsent = (options: { callback: CallbackFunction }): any => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback } = options || {};

		registerForAbMobCb((response: AdMobResponse) => {
			const { status } = response;
			adMobCb && adMobCb(response);
			if (status === "adDismissed") {
				adMobCb = null;
			}
			if (["adDismissed", "adLoadError", "adError"].indexOf(status) > -1) {
				deRegisterForAbMobCb();
			}
		});

		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "requestAdmobConsent",
			});
		}
		platform === "ANDROID_APP" && webToNative.requestAdmobConsent();
		if (typeof callback === "function") {
			adMobCb = callback;
		}
		return this;
	}
};

const checkAdmobConsentStatus = (options: { callback: CallbackFunction }): any => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback } = options || {};

		registerForAbMobCb((response: AdMobResponse) => {
			const { status } = response;
			adMobCb && adMobCb(response);
			if (status === "adDismissed") {
				adMobCb = null;
			}
			if (["adDismissed", "adLoadError", "adError"].indexOf(status) > -1) {
				deRegisterForAbMobCb();
			}
		});

		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "checkAdmobConsentStatus",
			});
		}

		platform === "ANDROID_APP" && webToNative.checkAdmobConsentStatus();
		if (typeof callback === "function") {
			adMobCb = callback;
		}
		return this;
	}
};

// Native accepts only text, so an object is sent as JSON text.
const toText = (value: any): string =>
	value && typeof value === "object" ? JSON.stringify(value) : value || "";

/**
 * This function shows rewards ad
 * @param options - Rewards ad options
 * @example wtn.rewardsAd({
 *  adId: "ca-app-pub-xxx",
 *  userId: "123", // optional, your server receives it as user_id
 *  customData: "order_987", // optional, text or object; your server receives it as custom_data
 *  rewardsAdCallback:(value)=>{
 *    console.log(value);
 *  }
 * });
 */
const rewardsAd = (options: RewardsAdOptions = {}): any => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { rewardsAdCallback } = options;
		registerForAbMobCb((response: AdMobResponse) => {
			const { status } = response;
			adMobCb && adMobCb(response);
			if (status === "adDismissed") {
				adMobCb = null;
			}
			if (["adDismissed", "adLoadError", "adError"].indexOf(status) > -1) {
				deRegisterForAbMobCb();
			}
		});
		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "showRewardAd",
				adId: options.adId || "",
				userId: options.userId || "",
				customData: toText(options.customData),
			} as AdMobIosMessage);
		}
		platform === "ANDROID_APP" &&
			webToNative.showRewardsAd(
				JSON.stringify({ ...options, customData: toText(options.customData) })
			);
		if (typeof rewardsAdCallback === "function") {
			adMobCb = rewardsAdCallback;
		}
		return this;
	}
};

/**
 * This function shows rewarded interstitial ad
 * @param options - Rewarded interstitial ad options
 * @example wtn.rewardedInterstitialAd({
 *  adId: "ca-app-pub-xxx",
 *  userId: "123", // optional, your server receives it as user_id
 *  customData: "order_987", // optional, text or object; your server receives it as custom_data
 *  rewardedInterstitialAdCallback:(value)=>{
 *    console.log(value);
 *  }
 * });
 */
const rewardedInterstitialAd = (options: RewardedInterstitialAdOptions = {}): any => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { rewardedInterstitialAdCallback } = options;
		registerForAbMobCb((response: AdMobResponse) => {
			const { status } = response;
			adMobCb && adMobCb(response);
			if (status === "adDismissed") {
				adMobCb = null;
			}
			if (["adDismissed", "adLoadError", "adError"].indexOf(status) > -1) {
				deRegisterForAbMobCb();
			}
		});
		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "showRewardedInterstitialAd",
				adId: options.adId || "",
				userId: options.userId || "",
				customData: toText(options.customData),
			} as AdMobIosMessage);
		}
		platform === "ANDROID_APP" &&
			webToNative.showRewardedInterstitialAd(
				JSON.stringify({ ...options, customData: toText(options.customData) })
			);
		if (typeof rewardedInterstitialAdCallback === "function") {
			adMobCb = rewardedInterstitialAdCallback;
		}
		return this;
	}
};

const checkAdmobPrivacyFormRequired =(options: { callback: (val: any) => any }): any => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback } = options || {};
		registerForAbMobCb((response: AdMobResponse) => {
			const { status } = response;
			adMobCb && adMobCb(response);
			if (status === "adDismissed") {
				adMobCb = null;
			}
			if (["adDismissed", "adLoadError", "adError"].indexOf(status) > -1) {
				deRegisterForAbMobCb();
			}
		});
		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "checkAdmobPrivacyFormRequired",
			} as AdMobIosMessage);
		}
		platform === "ANDROID_APP" && webToNative.checkAdmobPrivacyFormRequired();
		if (typeof callback === "function") {
			adMobCb = callback;
		}
		return this;
	}
};
const requestAdmobPrivacyForm = (options: { callback: (val: any) => any }): any => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback } = options || {};
		registerForAbMobCb((response: AdMobResponse) => {
			const { status } = response;
			adMobCb && adMobCb(response);
			if (status === "adDismissed") {
				adMobCb = null;
			}
			if (["adDismissed", "adLoadError", "adError"].indexOf(status) > -1) {
				deRegisterForAbMobCb();
			}
		});
		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "requestAdmobPrivacyForm",
			} as AdMobIosMessage);
		}
		platform === "ANDROID_APP" && webToNative.requestAdmobPrivacyForm();
		if (typeof callback === "function") {
			adMobCb = callback;
		}
		return this;
	}
};

export {
	bannerAd,
	fullScreenAd,
	rewardsAd,
	rewardedInterstitialAd,
	requestAdmobConsent,
	checkAdmobConsentStatus,
	requestAdmobPrivacyForm,
	checkAdmobPrivacyFormRequired,
};
