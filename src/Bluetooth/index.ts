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
	BluetoothAddressOptions,
	BluetoothCharacteristicOptions,
	BluetoothReadCharacteristicOptions,
	BluetoothSubscribeCharacteristicOptions,
	BluetoothConnectedDevicesOptions,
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

/**
 * Reads a characteristic's value. Any extra params are passed to native as-is.
 * @example
 * wtn.Bluetooth.readCharacteristic({
 *   address: "AA:BB:CC:DD:EE:FF",                                // required
 *   serviceUuid: "0000180f-0000-1000-8000-00805f9b34fb",        // required
 *   characteristicUuid: "00002a19-0000-1000-8000-00805f9b34fb", // required
 *   encoding: "hex",
 * }).then((res) => console.log(res));
 */
export const readCharacteristic = (options: BluetoothReadCharacteristicOptions): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothReadCharacteristicOptions);
	return callBluetooth("readBluetoothCharacteristic", callback, params);
};

/**
 * Lists the Bluetooth devices currently connected. Any params are passed to native as-is.
 * @example
 * wtn.Bluetooth.getConnectedDevices().then((res) => console.log(res));
 */
export const getConnectedDevices = (options: BluetoothConnectedDevicesOptions = {}): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || {};
	return callBluetooth("getConnectedBluetoothDevices", callback, params);
};

/**
 * Discovers the services of a connected device. Any extra params are passed to native as-is.
 * @example
 * wtn.Bluetooth.discoverServices({ address: "AA:BB:CC:DD:EE:FF" }).then((res) => console.log(res));
 */
export const discoverServices = (options: BluetoothAddressOptions): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothAddressOptions);
	return callBluetooth("discoverBluetoothServices", callback, params);
};

/**
 * Subscribes to a characteristic's notifications (it must support notify or indicate).
 * Any extra params are passed to native as-is.
 * @example
 * wtn.Bluetooth.subscribeCharacteristic({
 *   address: "AA:BB:CC:DD:EE:FF",                                // required
 *   serviceUuid: "0000ffa0-0000-1000-8000-00805f9b34fb",        // required
 *   characteristicUuid: "0000ffa3-0000-1000-8000-00805f9b34fb", // required
 *   encoding: "utf8",  // optional: "base64" (default) | "hex" | "utf8"
 *   batchWindowMs: 0,  // optional: 0 = each value separately
 * }).then((res) => console.log(res));
 */
export const subscribeCharacteristic = (
	options: BluetoothSubscribeCharacteristicOptions
): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothSubscribeCharacteristicOptions);
	return callBluetooth("subscribeBluetoothCharacteristic", callback, params);
};

/**
 * Stops a characteristic subscription. Any extra params are passed to native as-is.
 * @example
 * wtn.Bluetooth.unsubscribeCharacteristic({
 *   address: "AA:BB:CC:DD:EE:FF",
 *   serviceUuid: "0000ffa0-0000-1000-8000-00805f9b34fb",
 *   characteristicUuid: "0000ffa3-0000-1000-8000-00805f9b34fb",
 * }).then((res) => console.log(res));
 */
export const unsubscribeCharacteristic = (options: BluetoothCharacteristicOptions): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothCharacteristicOptions);
	return callBluetooth("unsubscribeBluetoothCharacteristic", callback, params);
};

/**
 * Returns the MTU of a connected device. Any extra params are passed to native as-is.
 * @example
 * wtn.Bluetooth.getMtu({ address: "AA:BB:CC:DD:EE:FF" }).then((res) => console.log(res));
 */
export const getMtu = (options: BluetoothAddressOptions): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothAddressOptions);
	return callBluetooth("getBluetoothMtu", callback, params);
};

/**
 * Reads the signal strength (RSSI) of a connected device. Any extra params are passed to native as-is.
 * @example
 * wtn.Bluetooth.readRssi({ address: "AA:BB:CC:DD:EE:FF" }).then((res) => console.log(res));
 */
export const readRssi = (options: BluetoothAddressOptions): Promise<BluetoothResponse> => {
	const { callback, ...params } = options || ({} as BluetoothAddressOptions);
	return callBluetooth("readBluetoothRssi", callback, params);
};
