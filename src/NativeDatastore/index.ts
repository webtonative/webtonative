import { platform, registerCb, webToNative, webToNativeIos } from "../utills";
import {
	IAppDataCB,
	IAppDataCBWithValue,
	ICloudSyncResponse,
	IDeleteAppDataOptions,
	IDisableCloudSyncOptions,
	IEnableCloudSyncOptions,
	IGetAppDataOptions,
	ISetAppDataOptions,
} from "./type";

const NOT_NATIVE_ERROR = "This function will work in Native App Powered By WebToNative";

/**
 * Registers a one-shot listener for `action`, calls native and resolves with the response.
 * `callback` (old style) is still called with the response, before the Promise resolves.
 * Android: `androidArg` is passed as-is. iOS: `iosParams` are spread into the postMessage payload.
 */
const callDatastore = <T>(
	action: string,
	androidArg: string | undefined,
	iosParams: Record<string, any>,
	callback?: (response: T) => void
): Promise<T> => {
	return new Promise((resolve, reject) => {
		if (!["ANDROID_APP", "IOS_APP"].includes(platform)) {
			reject(NOT_NATIVE_ERROR);
			return;
		}

		registerCb((response) => {
			const { type } = response;
			if (type === action) {
				callback && callback(response);
				resolve(response);
			}
		}, { key: action });

		if (platform === "ANDROID_APP") {
			if (!webToNative[action]) {
				reject(`${action} is not supported in this app version`);
				return;
			}
			webToNative[action](androidArg);
		} else if (webToNativeIos) {
			webToNativeIos.postMessage({ action, ...iosParams });
		}
	});
};

/**
 * Saves a value on the device.
 * @example
 * wtn.NativeDatastore.setAppData({ keyName: "theme", value: "dark" }).then((res) => console.log(res));
 */
export const setAppData = (options: ISetAppDataOptions = {}): Promise<IAppDataCBWithValue> => {
	const { callback, keyName, value } = options;
	return callDatastore("setAppData", JSON.stringify({ keyName, value }), { keyName, value }, callback);
};

/**
 * Reads a value saved on the device.
 * @example
 * wtn.NativeDatastore.getAppData({ keyName: "theme" }).then((res) => console.log(res.value));
 */
export const getAppData = (options: IGetAppDataOptions = {}): Promise<IAppDataCBWithValue> => {
	const { callback, keyName } = options;
	return callDatastore("getAppData", keyName, { keyName }, callback);
};

/**
 * Deletes a value saved on the device.
 * @example
 * wtn.NativeDatastore.deleteAppData({ keyName: "theme" }).then((res) => console.log(res));
 */
export const deleteAppData = (options: IDeleteAppDataOptions = {}): Promise<IAppDataCB> => {
	const { callback, keyName } = options;
	return callDatastore("deleteAppData", keyName, { keyName }, callback);
};

/**
 * Saves a value in the cloud.
 * @example
 * wtn.NativeDatastore.setCloudData({ keyName: "theme", value: "dark" }).then((res) => console.log(res));
 */
export const setCloudData = (options: ISetAppDataOptions = {}): Promise<IAppDataCBWithValue> => {
	const { callback, keyName, value } = options;
	return callDatastore("setCloudData", JSON.stringify({ keyName, value }), { keyName, value }, callback);
};

/**
 * Reads a value saved in the cloud.
 * @example
 * wtn.NativeDatastore.getCloudData({ keyName: "theme" }).then((res) => console.log(res.value));
 */
export const getCloudData = (options: IGetAppDataOptions = {}): Promise<IAppDataCBWithValue> => {
	const { callback, keyName } = options;
	return callDatastore("getCloudData", keyName, { keyName }, callback);
};

/**
 * Deletes a value saved in the cloud.
 * @example
 * wtn.NativeDatastore.deleteCloudData({ keyName: "theme" }).then((res) => console.log(res));
 */
export const deleteCloudData = (options: IDeleteAppDataOptions = {}): Promise<IAppDataCB> => {
	const { callback, keyName } = options;
	return callDatastore("deleteCloudData", keyName, { keyName }, callback);
};

/**
 * Registers a one-shot listener for `action`, calls the Android bridge and resolves with the response.
 * Android only — rejects on iOS and on websites.
 * `arg` is passed as-is; omit it for methods that must be called with no argument.
 */
const callCloudSync = (action: string, arg?: string): Promise<ICloudSyncResponse> => {
	return new Promise((resolve, reject) => {
		if (platform !== "ANDROID_APP") {
			reject(
				platform === "IOS_APP"
					? `${action} is only available on Android`
					: "This function will work in Native App Powered By WebToNative"
			);
			return;
		}

		registerCb(
			(response: ICloudSyncResponse) => {
				if (response.type === action) {
					resolve(response);
				}
			},
			{ key: action }
		);

		if (!webToNative[action]) {
			reject(`${action} is not supported in this app version`);
			return;
		}
		arg !== undefined ? webToNative[action](arg) : webToNative[action]();
	});
};

/**
 * Turns on cloud sync (Android only). Pass `selectAccount: true` to explicitly switch the Google account.
 * @example
 * wtn.NativeDatastore.enableCloudSync().then((res) => console.log(res));
 * wtn.NativeDatastore.enableCloudSync({ selectAccount: true }).then((res) => console.log(res));
 */
export const enableCloudSync = (options: IEnableCloudSyncOptions = {}): Promise<ICloudSyncResponse> => {
	return callCloudSync(
		"enableCloudSync",
		options.selectAccount ? JSON.stringify({ selectAccount: true }) : undefined
	);
};

/**
 * Turns off cloud sync (Android only). `deleteRemote: true` also deletes the synced cloud data.
 * @example
 * wtn.NativeDatastore.disableCloudSync({ deleteRemote: false }).then((res) => console.log(res));
 */
export const disableCloudSync = (options: IDisableCloudSyncOptions = {}): Promise<ICloudSyncResponse> => {
	const { deleteRemote = false } = options;
	return callCloudSync("disableCloudSync", JSON.stringify({ deleteRemote }));
};

/**
 * Returns the current cloud sync status (Android only).
 * @example
 * wtn.NativeDatastore.getCloudSyncStatus().then((res) => console.log(res));
 */
export const getCloudSyncStatus = (): Promise<ICloudSyncResponse> => {
	return callCloudSync("getCloudSyncStatus");
};
