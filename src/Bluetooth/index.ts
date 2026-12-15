import { platform, registerCb, webToNative, webToNativeIos } from "../utills";
import {
	BluetoothCallback,
	BluetoothScanOptions,
	BluetoothPairOptions,
	BluetoothUnpairOptions,
	BluetoothResponse,
	BluetoothWriteOptions,
	BluetoothConnectOptions,
	BluetoothDisconnectOptions,
} from "./types";

/**
 * Calls a Bluetooth bridge method. Registers a one-shot listener for the response
 * whose `type` is `responseType` (defaults to `action`), calls the optional `callback` with it
 * and resolves the returned promise with it.
 * Android: `params` is sent as one JSON string; when omitted the method is called with no argument.
 * iOS: `iosParams` (defaults to `params`) is sent as `data` in the postMessage payload.
 * Rejects on websites and on Android app versions without the method.
 */
const callBluetooth = (
	action: string,
	callback?: BluetoothCallback,
	params?: object,
	responseType: string = action,
	iosParams: object | undefined = params
): Promise<BluetoothResponse> => {
	return new Promise((resolve, reject) => {
		if (!["ANDROID_APP", "IOS_APP"].includes(platform)) {
			reject("This function will work in Native App Powered By WebToNative");
			return;
		}

		registerCb(
			(response: BluetoothResponse) => {
				if (response.type === responseType) {
					callback && callback(response);
					resolve(response);
				}
			},
			{ key: responseType }
		);

		if (platform === "ANDROID_APP") {
			if (!webToNative[action]) {
				reject(`${action} is not supported in this app version`);
				return;
			}
			params ? webToNative[action](JSON.stringify(params)) : webToNative[action]();
		} else if (webToNativeIos) {
			webToNativeIos.postMessage({
				action,
				data: iosParams || {},
			});
		}
	});
};

/**
 * For functions that existed before promise support: callers that only pass `callback` never
 * attach `.catch`, so the rejection (website / old app) is marked handled to keep the old
 * silent behaviour. Callers using `.then().catch()` still receive it.
 */
const legacy = (promise: Promise<BluetoothResponse>): Promise<BluetoothResponse> => {
	promise.catch(() => {});
	return promise;
};

/**
 * Starts scanning for Bluetooth devices.
 * @example
 * wtn.Bluetooth.startBluetoothScan({ callback: (res) => console.log(res) })
 *   .then((res) => console.log(res));
 */
export const startBluetoothScan = (options: BluetoothScanOptions = {}): Promise<BluetoothResponse> => {
	const { callback, ...rest } = options || {};
	return legacy(callBluetooth("startBluetoothScan", callback, undefined, "startBluetoothScan", rest));
};

/**
 * Pairs with a Bluetooth device. `timeout` defaults to 10.
 * @example
 * wtn.Bluetooth.pairDevice({ address: "AA:BB:CC:DD:EE:FF", callback: (res) => console.log(res) })
 *   .then((res) => console.log(res));
 */
export const pairDevice = (options: BluetoothPairOptions = {}): Promise<BluetoothResponse> => {
	const { callback, timeout = 10, ...rest } = options || {};
	return legacy(callBluetooth("pairWithDevice", callback, { timeout, ...rest }));
};

/**
 * Unpairs from a Bluetooth device.
 * @example
 * wtn.Bluetooth.unpairDevice({ address: "AA:BB:CC:DD:EE:FF", callback: (res) => console.log(res) })
 *   .then((res) => console.log(res));
 */
export const unpairDevice = (options: BluetoothUnpairOptions = {}): Promise<BluetoothResponse> => {
	const { callback, ...rest } = options || {};
	return legacy(callBluetooth("unpairDevice", callback, rest));
};

/**
 * Writes a value to a characteristic of a connected Bluetooth device.
 * @example
 * wtn.Bluetooth.write({
 *   address: "AA:BB:CC:DD:EE:FF",
 *   serviceUuid: "6e400001-b5a3-f393-e0a9-e50e24dcca9e",
 *   characteristicUuid: "6e400002-b5a3-f393-e0a9-e50e24dcca9e",
 *   value: "hello",
 *   encoding: "utf8",
 *   withResponse: true,
 *   callback: (res) => console.log(res), // optional
 * }).then((res) => console.log(res));
 */
export const write = (options: BluetoothWriteOptions): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothWriteOptions);
	return callBluetooth("bluetoothWrite", callback, params);
};

/**
 * Connects to a Bluetooth device. Any extra params are passed to native as-is.
 * @example
 * wtn.Bluetooth.connectDevice({
 *   address: "AA:BB:CC:DD:EE:FF",   // required
 *   connectionType: "ble",          // required
 *   timeoutMs: 15000,               // optional
 *   callback: (res) => console.log(res), // optional
 * }).then((res) => console.log(res));
 */
export const connectDevice = (options: BluetoothConnectOptions): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothConnectOptions);
	return callBluetooth("connectBluetoothDevice", callback, params);
};

/**
 * Disconnects a Bluetooth device. Any extra params are passed to native as-is.
 * @example
 * wtn.Bluetooth.disconnectDevice({
 *   address: "11:22:33:44:55:66",   // required
 *   connectionType: "serial",
 *   callback: (res) => console.log(res), // optional
 * }).then((res) => console.log(res));
 */
export const disconnectDevice = (options: BluetoothDisconnectOptions): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothDisconnectOptions);
	return callBluetooth("disconnectBluetoothDevice", callback, params);
};
