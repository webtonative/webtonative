import { platform, registerCb, webToNative, webToNativeIos } from "../utills";
import {
	SingularResponse,
	SingularCallback,
	SingularCallbackOptions,
	SingularCustomUserIdOptions,
	SingularUserDetailsOptions,
	SingularGlobalPropertyOptions,
	SingularUnsetGlobalPropertyOptions,
	SingularEventOptions,
	SingularRevenueOptions,
	SingularReferrerShortLinkOptions,
	SingularLimitDataSharingOptions,
	SingularLimitAdvertisingIdentifiersOptions,
	SingularFCMTokenOptions,
} from "./types";

const NOT_NATIVE_ERROR = "This function will work in Native App Powered By WebToNative";

/** Native only receives the keys the caller actually filled in. */
const compact = <T extends Record<string, any>>(payload: T): T => {
	const result = {} as T;
	(Object.keys(payload) as (keyof T)[]).forEach((key) => {
		if (payload[key] !== undefined) result[key] = payload[key];
	});
	return result;
};

/**
 * Registers a one-shot listener for `action`, triggers the native call and resolves with the
 * response (the optional `callback` gets the same response).
 * Android: `androidArgs` are passed positionally, exactly as given.
 * iOS: `iosData` is spread into the postMessage payload.
 */
const callSingular = (
	action: string,
	callback: SingularCallback | undefined,
	androidArgs: any[] = [],
	iosData: Record<string, any> = {}
): Promise<SingularResponse> => {
	return new Promise((resolve, reject) => {
		if (!["ANDROID_APP", "IOS_APP"].includes(platform)) {
			reject(NOT_NATIVE_ERROR);
			return;
		}

		registerCb(
			(response: SingularResponse) => {
				if (response.type === action) {
					callback && callback(response);
					resolve(response);
				}
			},
			{ key: action }
		);

		if (platform === "ANDROID_APP") {
			if (!webToNative[action]) {
				reject(`${action} is not supported in this app version`);
				return;
			}
			webToNative[action](...androidArgs);
		} else if (webToNativeIos) {
			webToNativeIos.postMessage({ action, ...iosData });
		}
	});
};

/* ---------- User ---------- */

/**
 * Sets the Singular custom user id, so events are attributed to your own user.
 * @example Singular.setCustomUserId({ userId: "user_12345" }).then((res) => console.log(res))
 */
export const setCustomUserId = (options: SingularCustomUserIdOptions): Promise<SingularResponse> => {
	const { userId, callback } = options || ({} as SingularCustomUserIdOptions);
	return callSingular("setCustomUserId", callback, [userId], { userId });
};

/**
 * Clears the custom user id previously set — call this on logout.
 * @example Singular.unsetCustomUserId().then((res) => console.log(res))
 */
export const unsetCustomUserId = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("unsetCustomUserId", callback);
};

/**
 * Sets the user's details (at least one field).
 * @example Singular.setUserDetails({ email: "user@example.com", phoneNumber: "+919876543210" })
 *   .then((res) => console.log(res))
 */
export const setUserDetails = (options: SingularUserDetailsOptions): Promise<SingularResponse> => {
	const { callback, ...details } = options || ({} as SingularUserDetailsOptions);
	const params = compact(details);
	return callSingular("setSingularUserDetails", callback, [JSON.stringify(params)], params);
};

/**
 * Clears the user details set with setUserDetails.
 * @example Singular.clearUserDetails().then((res) => console.log(res))
 */
export const clearUserDetails = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("clearSingularUserDetails", callback);
};

/* ---------- Events & revenue ---------- */

/**
 * Logs an event to Singular, optionally with your own attributes or Singular event values.
 * @example Singular.logEvent({ eventName: "sng_add_to_cart", eventJson: { item: "shoes" } })
 *   .then((res) => console.log(res))
 */
export const logEvent = (options: SingularEventOptions): Promise<SingularResponse> => {
	const { eventName, eventJson, eventValues, callback } = options || ({} as SingularEventOptions);
	const params = compact({ eventName, eventJson, eventValues });
	return callSingular("addEventToSingular", callback, [JSON.stringify(params)], params);
};

/**
 * Reports revenue to Singular — pass exactly one of `revenue`, `customRevenue` or `adRevenue`.
 * @example Singular.logRevenue({ revenue: { currency: "USD", amount: 9.99 } })
 * @example Singular.logRevenue({ adRevenue: { adPlatformName: "AdMob", adCurrency: "USD", adRevenue: 0.02 } })
 */
export const logRevenue = (options: SingularRevenueOptions): Promise<SingularResponse> => {
	const { revenue, customRevenue, adRevenue, callback } = options || ({} as SingularRevenueOptions);
	const params = compact({ revenue, customRevenue, adRevenue });
	return callSingular("addRevenueToSingular", callback, [JSON.stringify(params)], params);
};

/* ---------- Attribution ---------- */

/**
 * Builds a referrer short link off a Singular base link, so a user can share it.
 * @example Singular.createReferrerShortLink({ baseLink: "https://sng.link/...", referrerName: "Ada", referrerId: "user_12345" })
 *   .then((res) => console.log(res))
 */
export const createReferrerShortLink = (options: SingularReferrerShortLinkOptions): Promise<SingularResponse> => {
	const { baseLink, referrerName, referrerId, passthroughParams, callback } =
		options || ({} as SingularReferrerShortLinkOptions);
	const params = compact({ baseLink, referrerName, referrerId, passthroughParams });
	return callSingular("createReferrerShortLink", callback, [JSON.stringify(params)], params);
};

/* ---------- Privacy ---------- */

/**
 * Records that the user opted in to tracking.
 * @example Singular.trackingOptIn().then((res) => console.log(res))
 */
export const trackingOptIn = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("trackingOptIn", callback);
};

/**
 * Marks this user as under 13, so Singular handles their data accordingly.
 * @example Singular.trackingUnder13().then((res) => console.log(res))
 */
export const trackingUnder13 = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("trackingUnder13", callback);
};

/**
 * Records the user's CCPA choice on sharing their data downstream.
 * @example Singular.setShouldLimitDataSharing({ shouldLimit: true }).then((res) => console.log(res))
 */
export const setShouldLimitDataSharing = (options: SingularLimitDataSharingOptions): Promise<SingularResponse> => {
	const { shouldLimit, callback } = options || ({} as SingularLimitDataSharingOptions);
	return callSingular("setShouldLimitDataSharing", callback, [shouldLimit], {
		shouldLimitDataSharing: shouldLimit,
	});
};

/**
 * Reads whether data sharing is currently limited for this user.
 * @example Singular.getShouldLimitDataSharing().then((res) => console.log(res))
 */
export const getShouldLimitDataSharing = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("getShouldLimitDataSharing", callback);
};

/**
 * Turns limiting of advertising identifiers (IDFA / GAID) on or off.
 * @example Singular.setLimitAdvertisingIdentifiers({ enabled: true }).then((res) => console.log(res))
 */
export const setLimitAdvertisingIdentifiers = (
	options: SingularLimitAdvertisingIdentifiersOptions
): Promise<SingularResponse> => {
	const { enabled, callback } = options || ({} as SingularLimitAdvertisingIdentifiersOptions);
	return callSingular("setLimitAdvertisingIdentifiers", callback, [enabled], { enabled });
};

/**
 * Stops all Singular tracking until tracking is resumed.
 * @example Singular.stopAllTracking().then((res) => console.log(res))
 */
export const stopAllTracking = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("stopAllTracking", callback);
};

/**
 * Resumes tracking after stopAllTracking.
 * @example Singular.resumeAllTracking().then((res) => console.log(res))
 */
export const resumeAllTracking = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("resumeAllTracking", callback);
};

/**
 * Reads whether tracking is currently stopped.
 * @example Singular.isAllTrackingStopped().then((res) => console.log(res))
 */
export const isAllTrackingStopped = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("isAllTrackingStopped", callback);
};

/* ---------- Global properties ---------- */

/**
 * Attaches a global property that rides along with every event sent afterwards.
 * @example Singular.setGlobalProperty({ key: "plan", value: "pro", overrideExisting: true })
 *   .then((res) => console.log(res))
 */
export const setGlobalProperty = (options: SingularGlobalPropertyOptions): Promise<SingularResponse> => {
	const { key, value, overrideExisting = true, callback } =
		options || ({} as SingularGlobalPropertyOptions);
	return callSingular("setGlobalPropertyToSingular", callback, [key, value, overrideExisting], {
		key,
		value,
		overrideExisting,
	});
};

/**
 * Removes a single global property.
 * @example Singular.unsetGlobalProperty({ key: "plan" }).then((res) => console.log(res))
 */
export const unsetGlobalProperty = (options: SingularUnsetGlobalPropertyOptions): Promise<SingularResponse> => {
	const { key, callback } = options || ({} as SingularUnsetGlobalPropertyOptions);
	return callSingular("unsetGlobalPropertyToSingular", callback, [key], { key });
};

/**
 * Removes every global property at once.
 * @example Singular.clearGlobalProperties().then((res) => console.log(res))
 */
export const clearGlobalProperties = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("clearGlobalPropertiesToSingular", callback);
};

/**
 * Reads back every global property currently attached to Singular events.
 * @example Singular.getGlobalProperties().then((res) => console.log(res))
 */
export const getGlobalProperties = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("getGlobalPropertiesToSingular", callback);
};

/* ---------- Device ---------- */

/**
 * Returns the Singular device id (SDID).
 * @example Singular.getSDID().then((res) => console.log(res))
 */
export const getSDID = (options: SingularCallbackOptions = {}): Promise<SingularResponse> => {
	const { callback } = options || {};
	return callSingular("getSingularSDID", callback);
};

/**
 * Hands Singular the FCM device token used for push (Android only — rejects on iOS).
 * @example Singular.setFCMDeviceToken({ token: "<fcm token>" }).then((res) => console.log(res))
 */
export const setFCMDeviceToken = (options: SingularFCMTokenOptions): Promise<SingularResponse> => {
	if (platform === "IOS_APP") {
		return Promise.reject("setFCMDeviceToken is only available on Android");
	}
	const { token, callback } = options || ({} as SingularFCMTokenOptions);
	return callSingular("setFCMDeviceToken", callback, [token]);
};

export default {
	setCustomUserId,
	unsetCustomUserId,
	setUserDetails,
	clearUserDetails,
	logEvent,
	logRevenue,
	createReferrerShortLink,
	trackingOptIn,
	trackingUnder13,
	setShouldLimitDataSharing,
	getShouldLimitDataSharing,
	setLimitAdvertisingIdentifiers,
	stopAllTracking,
	resumeAllTracking,
	isAllTrackingStopped,
	setGlobalProperty,
	unsetGlobalProperty,
	clearGlobalProperties,
	getGlobalProperties,
	getSDID,
	setFCMDeviceToken,
};
