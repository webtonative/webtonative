import { BaseResponse } from "../types";
import { GetUserInfoOptions, LoginOptions, SetUserInfoOptions } from "./types";
import { platform, registerCb, webToNative, webToNativeIos } from "../utills";

export const login = (
	userData: Record<string, any>,
	options: LoginOptions = {}
): Promise<BaseResponse> => {
	return new Promise((resolve, reject) => {
		if (!["ANDROID_APP", "IOS_APP"].includes(platform)) {
			reject("This function will work in Native App Powered By WebToNative");
			return;
		}

		registerCb((response: BaseResponse) => {
			const { type } = response;
			if (type === "unifiedLogin") {
				resolve(response);
			}
		}, { key: "unifiedLogin" });

		const data = { ...userData, ...options };

		platform === "ANDROID_APP" && webToNative.unifiedLogin(JSON.stringify(data));

		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "unifiedLogin",
				data,
			});
		}
	});
};
/**
 * Sets the user's info. Options (e.g. syncWithNotification) go in the second object, like `login`.
 * `callback` in the first object is still supported for old users.
 * @example
 * wtn.User.setUserInfo({ name: "V" }, { syncWithNotification: true }).then((res) => console.log(res));
 */
export const setUserInfo = (
	userData: Record<string, any> = {},
	options: SetUserInfoOptions = {}
): Promise<BaseResponse> => {
	const { callback, ...userFields } = userData || {};
	const rest = { ...userFields, ...(options || {}) };

	return new Promise((resolve, reject) => {
		if (!["ANDROID_APP", "IOS_APP"].includes(platform)) {
			reject("This function will work in Native App Powered By WebToNative");
			return;
		}

		registerCb((response: BaseResponse) => {
			const { type } = response;
			if (type === "setUnifiedUserInfo") {
				callback && callback(response);
				resolve(response);
			}
		}, { key: "setUnifiedUserInfo" });

		platform === "ANDROID_APP" && webToNative.setUnifiedUserInfo(JSON.stringify(rest));

		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "setUnifiedUserInfo",
				data: rest,
			});
		}
	});
};
export const getUserInfo = (options: GetUserInfoOptions = {}): Promise<BaseResponse> => {
	const { callback } = options || {};

	return new Promise((resolve, reject) => {
		if (!["ANDROID_APP", "IOS_APP"].includes(platform)) {
			reject("This function will work in Native App Powered By WebToNative");
			return;
		}

		registerCb((response: BaseResponse) => {
			const { type } = response;
			if (type === "getUnifiedUserInfo") {
				callback && callback(response);
				resolve(response);
			}
		}, { key: "getUnifiedUserInfo" });

		platform === "ANDROID_APP" && webToNative.getUnifiedUserInfo();

		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "getUnifiedUserInfo",
			});
		}
	});
};
export const logout = (): void => {
	if (["ANDROID_APP", "IOS_APP"].includes(platform)) {
		platform === "ANDROID_APP" && webToNative.unifiedLogout();

		if (platform === "IOS_APP" && webToNativeIos) {
			webToNativeIos.postMessage({
				action: "unifiedLogout",
			});
		}
	}
};
