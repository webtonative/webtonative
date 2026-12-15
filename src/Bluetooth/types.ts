export interface BluetoothResponse {
	type: string;
	status?: string;
	devices?: BluetoothDevice[];
	[key: string]: any;
}

export interface BluetoothDevice {
	name?: string;
	address?: string;
	[key: string]: any;
}

export interface BluetoothCallback {
	(response: BluetoothResponse): void;
}

export interface BluetoothScanOptions {
	callback?: BluetoothCallback;
	[key: string]: any;
}

export interface BluetoothPairOptions {
	callback?: BluetoothCallback;
	address?: string;
	timeout?: number;
	[key: string]: any;
}

export interface BluetoothUnpairOptions {
	callback?: BluetoothCallback;
	address?: string;
	[key: string]: any;
}

export interface BluetoothPairParams {
	address?: string;
	timeout?: number;
}

export interface BluetoothUnpairParams {
	address?: string;
	[key: string]: any;
}

export interface BluetoothWriteParams {
	characteristicUuid: string;
	value: string;
	encoding: "utf8" | "hex" | "base64";
	withResponse: boolean;
	address: string;
	serviceUuid: string;
	[key: string]: any;
}

export interface BluetoothWriteOptions extends BluetoothWriteParams {
	callback?: BluetoothCallback;
}

export interface BluetoothConnectParams {
	address: string;
	connectionType: string;
	timeoutMs?: number;
	[key: string]: any;
}

export interface BluetoothDisconnectParams {
	address: string;
	connectionType?: string;
	[key: string]: any;
}

export interface BluetoothConnectOptions extends BluetoothConnectParams {
	callback?: BluetoothCallback;
}

export interface BluetoothDisconnectOptions extends BluetoothDisconnectParams {
	callback?: BluetoothCallback;
}
