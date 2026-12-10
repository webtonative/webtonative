/**
 * Repository for webtonative javascript sdk. Build your android/ios app from https://webtonative.com.
 * This is in beta phase.
 * @example npm install webtonative
 * import webtonative from "webtonative";
 * const wtn = webtonative();
 */
import { isNativeApp, webToNative, platform, webToNativeIos, registerCb } from "./utills";
export { on, off, once } from "./EventEmitter";
import {
	StatusBarOptions,
	DownloadBlobFileOptions,
	CustomFileDownloadOptions,
	BaseResponse,
	SaveCredentialOptions,
} from "./types";

export const isAndroidApp: boolean = platform === "ANDROID_APP";
export const isIosApp: boolean = platform === "IOS_APP";
export const isAndroidORIosApp: boolean = ["ANDROID_APP", "IOS_APP"].includes(platform);

/**
 * This function hides splash screen
 * @example wtn.hideSplashScreen()
 */
export const hideSplashScreen = (): void => {
	isNativeApp && webToNative.hideSplashScreen && webToNative.hideSplashScreen();
};

export const statusBar = (options: StatusBarOptions): void => {
	if (isNativeApp) {
		if (isAndroidApp) {
			webToNative.statusBar && webToNative.statusBar(JSON.stringify(options));
		} else if (isIosApp) {
			webToNativeIos &&
				webToNativeIos.postMessage({
					action: "statusBar",
					color: options.color,
					style: options.style,
				});
		}
	}
};

export const downloadFile = (downloadUrl: string): void => {
	if (isNativeApp) {
		if (isAndroidApp) {
			// Android implementation
		} else if (isIosApp) {
			webToNativeIos &&
				webToNativeIos.postMessage({
					action: "downloadFile",
					downloadUrl,
				});
		}
	}
};

export const downloadBlobFile = ({
	fileName,
	downloadUrl,
	shareFileAfterDownload = true,
	openFileAfterDownload = false,
}: DownloadBlobFileOptions): void => {
	if (["IOS_APP"].includes(platform)) {
		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "downloadBlobFile",
				fileName,
				url: downloadUrl,
				shareFileAfterDownload,
				openFileAfterDownload,
			});
	}
};

export const customFileDownload = ({
	downloadUrl,
	fileName,
	isBlob,
	mimeType,
	cookies,
	userAgent,
	openFileAfterDownload,
}: CustomFileDownloadOptions): void => {
	if (["ANDROID_APP"].includes(platform)) {
		platform === "ANDROID_APP" &&
			webToNative.downloadFile &&
			webToNative.downloadFile(
				JSON.stringify({
					url: downloadUrl,
					fileName,
					isBlob,
					mimeType,
					cookies,
					userAgent,
					openFileAfterDownload,
				})
			);
	}
};

export const deviceInfo = (): Promise<any> => {
	return new Promise((resolve, reject) => {
		registerCb(
			(results) => {
				if (results && results.type !== undefined && results.type !== "deviceInfo") {
					return;
				}
				if (results) {
					resolve(results);
				} else {
					reject({
						err: "Error getting device info",
					});
				}
			},
			{
				key: "deviceInfo",
			}
		);
		if (platform === "ANDROID_APP") {
			webToNative.getDeviceInfo && webToNative.getDeviceInfo();
		} else if (platform === "IOS_APP") {
			webToNativeIos &&
				webToNativeIos.postMessage({
					action: "deviceInfo",
				});
		} else {
			reject("This function will work in Native App Powered By WebToNative");
		}
	});
};

export const showInAppReview = (): void => {
	isNativeApp && webToNative.showInAppReview && webToNative.showInAppReview();
};

interface GPSEnabledOptions {
	callback?: (response: BaseResponse) => void;
}

export const isDeviceGPSEnabled = (options: GPSEnabledOptions = {}): void => {
	const { callback } = options;
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "isDeviceGPSEnabled") {
					callback && callback(response);
				}
			},
			{ key: "isDeviceGPSEnabled" }
		);

		platform === "ANDROID_APP" &&
			webToNative.isLocationServiceEnabled &&
			webToNative.isLocationServiceEnabled();
	}
};

interface ShareLinkOptions {
	url: string;
}

export const shareLink = ({ url = "" }: ShareLinkOptions): void => {
	if (url) {
		isAndroidApp && webToNative.openShareIntent && webToNative.openShareIntent(url);
		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "share",
				url,
			});
	} else {
		throw "url is mandatory";
	}
};

export const openUrlInBrowser = (url: string = ""): void => {
	if (url) {
		isAndroidApp && webToNative.openUrlInBrowser && webToNative.openUrlInBrowser(url);
	} else {
		throw "url is mandatory";
	}
};

export const enablePullToRefresh = (status: boolean): void => {
	isAndroidApp && webToNative.enableSwipeRefresh && webToNative.enableSwipeRefresh(status);

	isIosApp &&
		webToNativeIos &&
		webToNativeIos.postMessage({
			action: "setPullToRefresh",
			enable: status,
		});
};

const clear = ({ cacheOnly, reload }: { cacheOnly: boolean; reload: boolean }): void => {
	isAndroidApp &&
		webToNative.clearWebViewCache &&
		webToNative.clearWebViewCache(JSON.stringify({ cacheOnly, reload }));

	isIosApp &&
		webToNativeIos &&
		webToNativeIos.postMessage({
			action: "clearAppCache",
			cacheOnly,
			reload,
		});
};

export const clearAppCache = (reload: boolean = true): void => {
	clear({ cacheOnly: true, reload });
};

export const clearAppData = (reload: boolean = true): void => {
	clear({ cacheOnly: false, reload });
};

export const shareFile = (
	fileUrl: string | null = null,
	fileExtension: string | null = null,
	text: string | null = null
): void => {
	isAndroidApp && webToNative.shareFile && webToNative.shareFile(fileUrl, fileExtension, text);
};

export const closeApp = (): void => {
	isAndroidApp && webToNative.closeApp && webToNative.closeApp();
	isIosApp &&
		webToNativeIos &&
		webToNativeIos.postMessage({
			action: "closeApp",
		});
};

interface DateTimePickerOptions {
	callback?: (response: BaseResponse) => void;
	showDate?: boolean;
	showTime?: boolean;
}

export const showDateTimePicker = (options: DateTimePickerOptions): void => {
	if (["ANDROID_APP"].includes(platform)) {
		const { callback, showDate, showTime } = options;
		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "DATE_TIME_PICKER") {
					callback && callback(response);
				}
			},
			{ key: "DATE_TIME_PICKER" }
		);

		isAndroidApp &&
			webToNative.pickDateTime &&
			webToNative.pickDateTime(
				JSON.stringify({
					showDate,
					showTime,
				})
			);
	}
};

interface PrintFunctionOptions {
	type?: string;
	url?: string;
}

export const printFunction = (options: PrintFunctionOptions): void => {
	if (["ANDROID_APP"].includes(platform)) {
		const { type = "url", url = "" } = options;

		isAndroidApp &&
			webToNative.print &&
			webToNative.print(
				JSON.stringify({
					type,
					url,
				})
			);
	}
};

interface OpenPDFOptions {
	url: string;
	title?: string;
}

export const openPDF = (options: OpenPDFOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { url = "", title = "" } = options || {};

		if (!url) {
			throw "url is mandatory";
		}

		isAndroidApp &&
			webToNative.openPDF &&
			webToNative.openPDF(
				JSON.stringify({
					url,
					title,
				})
			);

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "openPDF",
				url,
				title,
			});
	}
};

export const showMultiPurposeModal = (modalId: string = ""): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		if (!modalId) {
			throw "modalId is mandatory";
		}

		isAndroidApp && webToNative.showMultiPurposeModal && webToNative.showMultiPurposeModal(modalId);

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "showMultiPurposeModal",
				modalId,
			});
	}
};

interface NFCSupportedOptions {
	callback?: (response: BaseResponse) => void;
}

export const nfcSupported = (options: NFCSupportedOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback } = options;
		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "nfcSupported") {
					callback && callback(response);
				}
			},
			{ key: "nfcSupported" }
		);

		isAndroidApp && webToNative.nfcSupported && webToNative.nfcSupported();

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "nfcSupported",
			});
	}
};

interface LoadOfferCardOptions {
	data?: any;
	[key: string]: any;
}

export const loadOfferCard = (options: LoadOfferCardOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		isAndroidApp && webToNative.showOfferCard && webToNative.showOfferCard(JSON.stringify(options));

		if (options.data) {
			options.data = JSON.stringify(options.data);
		}
		isIosApp && webToNativeIos && webToNativeIos.postMessage(options);
	}
};

interface AddToSiriOptions {
	data?: any;
	[key: string]: any;
}

export const addToSiri = (options: AddToSiriOptions): void => {
	if (["IOS_APP"].includes(platform)) {
		if (options.data) options.data = JSON.stringify(options.data);
		isIosApp && webToNativeIos && webToNativeIos.postMessage(options);
	}
};

export const appFirstLoad = (): Promise<any> => {
	return new Promise((resolve, reject) => {
		registerCb(
			(results: BaseResponse) => {
				const { type } = results;
				if (type === "firstCallWhenAppStarted") {
					if (results) {
						resolve(results);
					} else {
						reject({
							err: "Error getting request",
						});
					}
				}
			},
			{
				key: "firstCallWhenAppStarted",
			}
		);
		if (platform === "ANDROID_APP") {
			webToNative.firstCallWhenAppStarted && webToNative.firstCallWhenAppStarted();
		} else if (platform === "IOS_APP") {
			webToNativeIos &&
				webToNativeIos.postMessage({
					action: "firstCallWhenAppStarted",
				});
		} else {
			reject("This function will work in Native App Powered By WebToNative");
		}
	});
};

interface GetAppStatusOptions {
	keys?: ("app" | "layout" | "components" | "features" | "permissions" | "webView")[];
	callback?: (response: BaseResponse) => void;
}

export const getComponentStatus = (options: GetAppStatusOptions = {}): void => {
	if (isAndroidORIosApp) {
		const { keys, callback } = options;

		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "getComponentStatus") {
					callback && callback(response);
				}
			},
			{ key: "getComponentStatus" }
		);

		if (platform === "ANDROID_APP") {
			const keysJson = keys && keys.length > 0 ? JSON.stringify({ keys }) : null;
			webToNative.getComponentStatus && webToNative.getComponentStatus(keysJson);
		} else if (platform === "IOS_APP") {
			const payload: Record<string, any> = { action: "getComponentStatus" };
			if (keys && keys.length > 0) payload.keys = keys;
			webToNativeIos && webToNativeIos.postMessage(payload);
		}
	}
};

export const forceUpdateCookies = (): void => {
	if (["ANDROID_APP"].includes(platform)) {
		isAndroidApp && webToNative.forceUpdateCookies && webToNative.forceUpdateCookies();
	}
};

interface OpenAppSettingForPermissionOptions {
	callback?: (response: BaseResponse) => void;
	values?: any;
}

/**
 * @deprecated This function is deprecated and will be removed in a future release.
 * Use {@link Permission.open} instead.
 */

export const openAppSettingForPermission = (options: OpenAppSettingForPermissionOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback, values } = options;
		registerCb(
			(response: BaseResponse) => {
				const { type, typeValue } = response;
				if (type === "openAppSettingForPermission") {
					callback && callback(response);
				}
			},
			{ key: "openAppSettingForPermission" }
		);

		isAndroidApp &&
			webToNative.openAppSettingForPermission &&
			webToNative.openAppSettingForPermission(values);

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "openAppSettingForPermission",
				values,
			});
	}
};

interface ShowPermissionOptions {
	callback?: (response: BaseResponse) => void;
	permission?: string;
	openAppSetting?: boolean;
	alertDialogStyle?: any;
}

/**
 * @deprecated This function is deprecated and will be removed in a future release.
 * Use {@link Permission.request} instead.
 */
export const showPermission = (options: ShowPermissionOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback, permission, openAppSetting = false, alertDialogStyle } = options;
		registerCb(
			(response: BaseResponse) => {
				const { type, typeValue } = response;
				if (type === "showPermission" || typeValue === "showPermission") {
					callback && callback(response);
				}
			},
			{ key: "showPermission" }
		);

		isAndroidApp &&
			webToNative.showPermission &&
			webToNative.showPermission(
				JSON.stringify({
					permission,
					openAppSetting,
					alertDialogStyle,
				})
			);

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "showPermission",
				permission,
				openAppSetting,
				alertDialogStyle,
			});
	}
};

interface UpdateAppIconOptions {
	active?: boolean;
	iconName?: string | null;
}

export const updateAppIcon = (options: UpdateAppIconOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { active = false, iconName = null } = options;

		isAndroidApp &&
			webToNative.updateAppIcon &&
			webToNative.updateAppIcon(
				JSON.stringify({
					active,
					iconName,
				})
			);

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "updateAppIcon",
				iconName,
				active,
			});
	}
};

interface DisableScreenshotOptions {
	ssKey?: boolean;
}

export const disableScreenshot = (options: DisableScreenshotOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { ssKey = false } = options;

		isAndroidApp && webToNative.disableScreenshotForPage?.(ssKey);

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "disableScreenshotForPage",
				ssKey,
			});
	}
};

interface CustomBackHandlingOptions {
	enable?: boolean;
}

export const customBackHandling = (options: CustomBackHandlingOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { enable = false } = options;
		isAndroidApp &&
			webToNative.customBackHandling &&
			webToNative.customBackHandling(JSON.stringify({ enable }));
		isIosApp &&
			webToNativeIos &&
			webToNativeIos?.postMessage({
				action: "customBackHandling",
				enable,
			});
	}
};

interface GetSafeAreaOptions {
	callback?: (response: BaseResponse) => void;
}
/**
 * @deprecated This function is deprecated and will be removed in a future release.
 * Use {@link SafeArea.getSafeArea} instead for ANDROID and IOS both.
 */
export const getSafeArea = (options: GetSafeAreaOptions): void => {
	if (["IOS_APP"].includes(platform)) {
		const { callback } = options;
		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "getSafeArea") {
					callback && callback(response);
				}
			},
			{ key: "getSafeArea" }
		);

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "getSafeArea",
			});
	}
};

interface GetAddOnStatusOptions {
	callback?: (response: BaseResponse) => void;
	addOnName?: string;
}

export const getAddOnStatus = (options: GetAddOnStatusOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback, addOnName } = options;
		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "getAddOnStatus") {
					callback && callback(response);
				}
			},
			{ key: "getAddOnStatus" }
		);

		isAndroidApp &&
			webToNative.getAddOnStatus &&
			webToNative.getAddOnStatus(
				JSON.stringify({
					addOnName,
				})
			);

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "getAddOnStatus",
				addOnName,
			});
	}
};

interface CheckPermissionOptions {
	callback?: (response: BaseResponse) => void;
	permissionName?: string[];
}

/**
 * @deprecated This function is deprecated and will be removed in a future release.
 * Use {@link Permission.check} instead.
 */

export const checkPermission = (options: CheckPermissionOptions): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		const { callback, permissionName } = options;

		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "checkPermission") {
					callback && callback(response);
				}
			},
			{ key: "checkPermission" }
		);

		isAndroidApp &&
			webToNative.checkPermission &&
			webToNative.checkPermission(JSON.stringify(permissionName));

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "checkPermission",
				permissionName,
			});
	}
};

interface SetOrientationOptions {
	orientation?: string;
	forceOrientation?: boolean;
}

export const setOrientation = (options: SetOrientationOptions): void => {
	if (["ANDROID_APP"].includes(platform)) {
		const { orientation, forceOrientation = false } = options;

		isAndroidApp &&
			webToNative.setOrientation &&
			webToNative.setOrientation(
				JSON.stringify({
					orientation,
					forceOrientation,
				})
			);
	}
};

interface NativeComponentsOptions {
	components?: string[];
}

export const hideNativeComponents = (options?: NativeComponentsOptions): void => {
	if (isAndroidORIosApp) {
		const { components } = options || {};

		isAndroidApp &&
			webToNative.hideNativeComponents &&
			webToNative.hideNativeComponents(JSON.stringify(options));
		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "hideNativeComponents",
				components,
			});
	}
};

export const showNativeComponents = (options?: NativeComponentsOptions): void => {
	if (isAndroidORIosApp) {
		const { components } = options || {};

		isAndroidApp &&
			webToNative.showNativeComponents &&
			webToNative.showNativeComponents(JSON.stringify(options));
		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "showNativeComponents",
				components,
			});
	}
};

interface RegisterNotificationOptions {
	callback?: (response: BaseResponse) => void;
}

export const registerNotification = (options?: RegisterNotificationOptions): void => {
	if (isAndroidORIosApp) {
		const { callback } = options || {};

		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "registerNotification") {
					callback && callback(response);
				}
			},
			{ key: "registerNotification" }
		);

		isAndroidApp && webToNative.registerNotification && webToNative.registerNotification();
		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "registerNotification",
			});
	}
};

interface IOptions {
	color?: string;
}
export const setNavigationBarColor = (options: IOptions = {}): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		platform === "ANDROID_APP" && webToNative.setNavigationBarColor(JSON.stringify(options));

		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "setNavigationBarColor",
				options,
			});
		}
	}
};

interface IPinchToZoom {
	state?: boolean;
}
export const pinchToZoom = (options: IPinchToZoom = {}): void => {
	const { state = false } = options;
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		platform === "ANDROID_APP" && webToNative.pinchToZoom(state);

		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "pinchToZoom",
				state,
			});
		}
	}
};

export const removeAllNotifications = (options?: {
	callback?: (response: BaseResponse) => void;
}): void => {
	if (isAndroidORIosApp) {
		const { callback } = options || {};

		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "removeAllNotifications") {
					callback && callback(response);
				}
			},
			{ key: "removeAllNotifications" }
		);

		isAndroidApp && webToNative.removeAllNotifications();

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "removeAllNotifications",
			});
	}
};

export const getDevicePhoneNumber = (options?: {
	callback?: (response: BaseResponse) => void;
}): void => {
	if (isAndroidORIosApp) {
		const { callback } = options || {};

		registerCb(
			(response: BaseResponse) => {
				const { type } = response;
				if (type === "getDevicePhoneNumber") {
					callback && callback(response);
				}
			},
			{ key: "getDevicePhoneNumber" }
		);

		isAndroidApp && webToNative.getDevicePhoneNumber();

		isIosApp &&
			webToNativeIos &&
			webToNativeIos.postMessage({
				action: "getDevicePhoneNumber",
			});
	}
};

/**
 * Saves a username / password to the iOS Keychain (iOS only).
 * Calls `callback` (optional) and resolves the returned promise with the native response.
 * @example
 * wtn.saveCredential({
 *   username: "user@example.com",
 *   password: "secret",
 *   callback: (res) => console.log(res),
 * }).then((res) => console.log(res));
 */
export const saveCredential = (options: SaveCredentialOptions): Promise<BaseResponse> => {
	return new Promise((resolve, reject) => {
		if (!isIosApp) {
			reject(
				isAndroidApp
					? "saveCredential is only available on iOS"
					: "This function will work in Native App Powered By WebToNative"
			);
			return;
		}

		const { callback, username, password } = options || ({} as SaveCredentialOptions);

		registerCb(
			(response: BaseResponse) => {
				if (response.type === "saveCredential") {
					callback && callback(response);
					resolve(response);
				}
			},
			{ key: "saveCredential" }
		);

		webToNativeIos &&
			webToNativeIos.postMessage({
				action: "saveCredential",
				username,
				password,
			});
	});
};



/**
 * Returns the URL to load a file from. Synchronous.
 * - iOS app: what `window.__wtnLocalAsset(link)` returns: `wtn-asset://local/...` (bundled image,
 *   video, audio), `blob:https://...` (other bundled files), or `link` when the file isn't bundled.
 * - Android app, browser, server-side rendering: `link`, unchanged.
 * @example
 * img.src = wtn.assetUrl("img/banner.jpg");
 */
export const assetUrl = (link: string): string => {
	if (
		platform === "IOS_APP" &&
		typeof window !== "undefined" &&
		typeof (window as any).__wtnLocalAsset === "function"
	) {
		return (window as any).__wtnLocalAsset(link); // iOS app
	}
	return link; // Android app, browser
}

export { platform, isNativeApp };

export default {
	isAndroidApp,
	isIosApp,
	hideSplashScreen,
	statusBar,
	deviceInfo,
	showInAppReview,
	shareLink,
	platform,
	isNativeApp,
	isDeviceGPSEnabled,
	openUrlInBrowser,
	enablePullToRefresh,
	shareFile,
	clearAppCache,
	closeApp,
	showDateTimePicker,
	downloadBlobFile,
	customFileDownload,
	printFunction,
	openPDF,
	showMultiPurposeModal,
	loadOfferCard,
	appFirstLoad,
	getComponentStatus,
	addToSiri,
	showPermission,
	forceUpdateCookies,
	updateAppIcon,
	disableScreenshot,
	getSafeArea,
	getAddOnStatus,
	setOrientation,
	checkPermission,
	openAppSettingForPermission,
	customBackHandling,
	hideNativeComponents,
	showNativeComponents,
	registerNotification,
	setNavigationBarColor,
	pinchToZoom,
	removeAllNotifications,
	clearAppData,
	getDevicePhoneNumber,
	saveCredential,
	assetUrl,
};
