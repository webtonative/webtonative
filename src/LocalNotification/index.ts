import { platform, registerCb, webToNative, webToNativeIos } from "../utills";
import {
	LocalNotificationExactAlarmOptions,
	LocalNotificationExactAlarmResponse,
	LocalNotificationGetScheduledResponse,
	LocalNotificationResponse,
	LocalNotificationScheduleOptions,
	LocalNotificationScheduleResponse,
} from "./types";

const NOT_NATIVE_ERROR = "This function will work in Native App Powered By Webtonative";

interface PendingCall {
	requestId: string;
	resolve: (value: any) => void;
	reject: (reason: string) => void;
}

/** Calls waiting for a reply, per native action, oldest first. */
const pending: Record<string, PendingCall[]> = {};
let requestCounter = 0;

const nextRequestId = (): string => {
	requestCounter += 1;
	return `ln_req_${Date.now().toString(36)}_${requestCounter}`;
};

/**
 * Settles one pending call from a native reply.
 * Several calls of the same action can be in flight (a `schedule` may wait on an image download
 * or the permission dialog), so the reply is matched on `requestId` when native echoes it back,
 * and otherwise goes to the oldest call still waiting.
 */
const settle = (action: string, reply: any) => {
	const queue = pending[action];
	if (!queue || queue.length === 0) {
		return;
	}
	let index = 0;
	if (reply && reply.requestId) {
		index = -1;
		for (let i = 0; i < queue.length; i++) {
			if (queue[i].requestId === reply.requestId) {
				index = i;
				break;
			}
		}
		if (index === -1) {
			return;
		}
	}
	const [call] = queue.splice(index, 1);

	const { type, requestId, ...result } = reply || ({} as any);

	if (result.success === false && result.error === "INVALID_INPUT") {
		call.reject(result.message);
		return;
	}
	if (result.success === false && result.error === "feature_unavailable") {
		call.resolve({ success: false, error: "NOT_ENABLED" });
		return;
	}
	call.resolve(result);
};

const dispatchers: Record<string, boolean> = {};

/** One long-lived callback per action, so concurrent calls don't overwrite each other's listener. */
const ensureDispatcher = (action: string) => {
	if (dispatchers[action]) {
		return;
	}
	dispatchers[action] = true;
	registerCb(
		(response: any) => {
			if (response && response.type === action) {
				settle(action, response);
			}
		},
		{ key: action, ignoreDelete: true }
	);
};

/**
 * Sends `action` to native and resolves with its reply.
 * - `fnName`: public function name, used in the "not supported" rejection.
 * - `params`: `null` for methods that take no argument on Android.
 * Android gets params as one JSON string; iOS gets them spread into the postMessage payload.
 * `requestId` goes along wherever a payload is sent, so native can echo it back.
 */
const callNative = <T extends LocalNotificationResponse>(
	fnName: string,
	action: string,
	params: Record<string, any> | null
): Promise<T> => {
	return new Promise((resolve, reject) => {
		if (platform !== "ANDROID_APP" && platform !== "IOS_APP") {
			reject(NOT_NATIVE_ERROR);
			return;
		}
		if (platform === "ANDROID_APP" && typeof webToNative[action] !== "function") {
			reject(`${fnName} is not supported in this app version`);
			return;
		}

		const requestId = nextRequestId();
		ensureDispatcher(action);
		(pending[action] = pending[action] || []).push({ requestId, resolve, reject });

		if (platform === "ANDROID_APP") {
			if (params) {
				webToNative[action](JSON.stringify({ ...params, requestId }));
			} else {
				webToNative[action]();
			}
		} else if (webToNativeIos) {
			webToNativeIos.postMessage({ ...(params || {}), requestId, action });
		}
	});
};

/* ---------- Functions ---------- */

/**
 * Shows a notification now, or schedules it once or on repeat. Asks for the notification permission
 * the first time if it hasn't been answered yet.
 * Rejects (with a string) when the options are wrong; resolves with `success: false` and `error`
 * when it couldn't be done for another reason.
 * @example
 * wtn.LocalNotification.schedule({
 *   id: "task_42",
 *   title: "Submit your report",
 *   body: "Due today at 6 PM",
 *   trigger: { type: "date", at: "2026-12-01T09:00:00+05:30" },
 * }).then((res) => {
 *   if (!res.success) { console.error(res.error); return; }
 *   console.log(res.id, res.nextAt);
 * });
 */
export const schedule = (options: LocalNotificationScheduleOptions): Promise<LocalNotificationScheduleResponse> => {
	return callNative<LocalNotificationScheduleResponse>("schedule", "localNotificationSchedule", { ...(options || {}) });
};

/**
 * Cancels scheduled notifications by id. Ones already shown stay until you clear them. Unknown ids are ignored.
 * @example
 * wtn.LocalNotification.cancel(["task_42"]).then((res) => console.log(res.success));
 */
export const cancel = (ids: string[]): Promise<LocalNotificationResponse> => {
	return callNative("cancel", "localNotificationCancel", { ids });
};

/**
 * Cancels everything the app scheduled with these functions. Push notifications aren't affected.
 * @example
 * wtn.LocalNotification.cancelAll().then((res) => console.log(res.success));
 */
export const cancelAll = (): Promise<LocalNotificationResponse> => {
	return callNative("cancelAll", "localNotificationCancelAll", null);
};

/**
 * Lists the notifications that are still waiting to be shown.
 * @example
 * wtn.LocalNotification.getScheduled().then((res) => console.log(res.notifications));
 */
export const getScheduled = (): Promise<LocalNotificationGetScheduledResponse> => {
	return callNative<LocalNotificationGetScheduledResponse>("getScheduled", "localNotificationGetScheduled", null);
};

/**
 * Removes notifications that are already showing, by id. Future repeats still show.
 * @example
 * wtn.LocalNotification.clear(["task_42"]).then((res) => console.log(res.success));
 */
export const clear = (ids: string[]): Promise<LocalNotificationResponse> => {
	return callNative("clear", "localNotificationClear", { ids });
};

/**
 * Removes every local notification that is showing. Push notifications stay.
 * @example
 * wtn.LocalNotification.clearAll().then((res) => console.log(res.success));
 */
export const clearAll = (): Promise<LocalNotificationResponse> => {
	return callNative("clearAll", "localNotificationClearAll", null);
};

const EXACT_ALARM = "localNotificationRequestExactAlarm";

/**
 * Android only. Opens the "Alarms & reminders" settings screen so notifications scheduled with
 * `exact: true` fire on time (needed on Android 12+). Call it from a button tap, not on every page load.
 * The reply comes before the user decides: `allowed: false` means it wasn't allowed yet and the
 * screen was opened. Check `exact` in the next `schedule()` reply to see the result.
 * Does nothing on iOS and in a browser (the callback isn't called).
 * @example
 * wtn.LocalNotification.requestExactAlarm({
 *   callback: (res) => {
 *     if (!res.success) console.log("Failed:", res.error);
 *     else if (res.allowed) console.log("Exact alarms already allowed");
 *     else console.log("Settings screen opened, user can allow it there");
 *   },
 * });
 */
export const requestExactAlarm = (options: LocalNotificationExactAlarmOptions = {}): void => {
	// Android only: iOS has no "Alarms & reminders" permission
	if (platform !== "ANDROID_APP") return;

	const { callback } = options || {};

	// App version without this method
	if (typeof webToNative[EXACT_ALARM] !== "function") {
		callback && callback({ type: EXACT_ALARM, success: false, error: "NOT_SUPPORTED" });
		return;
	}

	registerCb(
		(response: LocalNotificationExactAlarmResponse) => {
			if (response && response.type === EXACT_ALARM) callback && callback(response);
		},
		{ key: EXACT_ALARM, ignoreDelete: true } // other replies must not remove this callback
	);

	webToNative[EXACT_ALARM]();
};
