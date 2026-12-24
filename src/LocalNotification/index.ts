import { platform, registerCb, webToNative, webToNativeIos } from "../utills";
import {
	LocalNotificationGetScheduledResponse,
	LocalNotificationRequestExactAlarmResponse,
	LocalNotificationResponse,
	LocalNotificationScheduleOptions,
	LocalNotificationScheduleResponse,
} from "./types";

const NOT_NATIVE_ERROR = "This function will work in Native App Powered By WebToNative";

let callSeq = 0;

/** Internal id sent with every call so native can reply to that exact call. */
const createW2NCallbackId = (): string => `${Date.now().toString(36)}${++callSeq}`;

/**
 * Registers a one-shot listener keyed `<action>_<W2NCallbackId>`, triggers the native call and
 * resolves with the reply.
 * Native must echo `W2NCallbackId` in the reply; the shared hook in utills routes it to the
 * `<type>_<W2NCallbackId>` listener, fires only that one and then removes it.
 * The listener also checks `type` and `W2NCallbackId` itself, so a reply never settles another
 * call of the same function, even when replies come back out of order.
 * Android: params (with W2NCallbackId) are sent as one JSON string.
 * iOS: params (with W2NCallbackId) are spread into the postMessage payload.
 * Failures resolve too, with `success: false`. Android builds without the module reply
 * `{ success: false, error: "feature_unavailable" }`; that is resolved with `error: "NOT_ENABLED"`.
 */
const callLocalNotification = <T extends LocalNotificationResponse>(
	action: string,
	params: object = {}
): Promise<T> => {
	return new Promise((resolve, reject) => {
		if (!["ANDROID_APP", "IOS_APP"].includes(platform)) {
			reject(NOT_NATIVE_ERROR);
			return;
		}

		const W2NCallbackId = createW2NCallbackId();

		registerCb(
			(response: T) => {
				// type alone can't tell two calls of the same action apart; W2NCallbackId can.
				if (response.type === action && response.W2NCallbackId === W2NCallbackId) {
					if (response.success === false && response.error === "feature_unavailable") {
						(response as LocalNotificationResponse).error = "NOT_ENABLED";
					}
					resolve(response);
				}
			},
			{ key: `${action}_${W2NCallbackId}` }
		);

		const payload = { ...params, W2NCallbackId };

		if (platform === "ANDROID_APP") {
			if (!webToNative[action]) {
				reject(`${action} is not supported in this app version`);
				return;
			}
			webToNative[action](JSON.stringify(payload));
		} else if (webToNativeIos) {
			webToNativeIos.postMessage({ action, ...payload });
		}
	});
};

/* ---------- Functions ---------- */

/**
 * Shows a notification now, or schedules it once or on repeat.
 * Asks for the notification permission the first time.
 * @example
 * wtn.LocalNotification.schedule({
 *   id: "task_42",
 *   title: "Submit your report",
 *   trigger: { type: "date", at: "2026-12-01T09:00:00+05:30" },
 * }).then((res) => console.log(res.id, res.nextAt));
 */
export const schedule = (options: LocalNotificationScheduleOptions): Promise<LocalNotificationScheduleResponse> => {
	return callLocalNotification<LocalNotificationScheduleResponse>("localNotificationSchedule", options);
};

/**
 * Cancels scheduled notifications by id. Ones already shown stay until cleared.
 * @example
 * wtn.LocalNotification.cancel(["task_42"]).then((res) => console.log(res.success));
 */
export const cancel = (ids: string[]): Promise<LocalNotificationResponse> => {
	return callLocalNotification("localNotificationCancel", { ids });
};

/**
 * Cancels everything the app scheduled with these functions. Push notifications aren't affected.
 * @example
 * wtn.LocalNotification.cancelAll().then((res) => console.log(res.success));
 */
export const cancelAll = (): Promise<LocalNotificationResponse> => {
	return callLocalNotification("localNotificationCancelAll");
};

/**
 * Lists the notifications still waiting to be shown.
 * @example
 * wtn.LocalNotification.getScheduled().then((res) => console.log(res.notifications));
 */
export const getScheduled = (): Promise<LocalNotificationGetScheduledResponse> => {
	return callLocalNotification<LocalNotificationGetScheduledResponse>("localNotificationGetScheduled");
};

/**
 * Removes notifications that are already showing, by id. Future repeats still show.
 * @example
 * wtn.LocalNotification.clear(["task_42"]).then((res) => console.log(res.success));
 */
export const clear = (ids: string[]): Promise<LocalNotificationResponse> => {
	return callLocalNotification("localNotificationClear", { ids });
};

/**
 * Removes every local notification that is showing. Push notifications stay.
 * @example
 * wtn.LocalNotification.clearAll().then((res) => console.log(res.success));
 */
export const clearAll = (): Promise<LocalNotificationResponse> => {
	return callLocalNotification("localNotificationClearAll");
};

/**
 * Android only. Asks the user to allow exact alarms (Android 12+), so notifications scheduled
 * with `exact: true` show at the exact time. Opens the system settings screen when needed and
 * resolves with `granted` once the user comes back. Already allowed, or below Android 12:
 * resolves with `granted: true` straight away.
 * iOS always delivers at the exact time, so it resolves with `granted: true` without a native call.
 * @example
 * wtn.LocalNotification.requestExactAlarm().then((res) => console.log(res.granted));
 */
export const requestExactAlarm = (): Promise<LocalNotificationRequestExactAlarmResponse> => {
	if (platform === "IOS_APP") {
		return Promise.resolve({ type: "localNotificationRequestExactAlarm", success: true, granted: true });
	}
	return callLocalNotification<LocalNotificationRequestExactAlarmResponse>("localNotificationRequestExactAlarm");
};
