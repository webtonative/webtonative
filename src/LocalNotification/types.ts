export type LocalNotificationWeekday = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export type LocalNotificationTrigger =
	/** Once, at that moment. `at`: ISO string (an offset is respected) or timestamp in ms. */
	| { type: "date"; at: string | number }
	/** Once, after `seconds` (min 1). */
	| { type: "delay"; seconds: number }
	/** Every day at `time` ("HH:mm"), device local time. */
	| { type: "daily"; time: string }
	/** On `weekdays` at `time` ("HH:mm"), device local time. */
	| { type: "weekly"; time: string; weekdays: LocalNotificationWeekday[] }
	/** Every month on `day` (1–31) at `time` ("HH:mm"). Shorter months use their last day. */
	| { type: "monthly"; day: number; time: string }
	/** Repeats every `seconds` (min 60). */
	| { type: "interval"; seconds: number };

export interface LocalNotificationButton {
	/** Unique within the notification. Max 32 characters. */
	id: string;
	/** Keep it to 20 characters or fewer. */
	label: string;
	action: "open_url" | "dismiss";
	/** Required for `open_url`. Same rules as `launchUrl`. */
	url?: string;
	/** iOS only: shows the button in red. Default `false`. */
	destructive?: boolean;
}

export interface LocalNotificationScheduleOptions {
	/** Letters, numbers, `_` and `-`, max 64. Scheduling an existing id replaces it. Default: generated. */
	id?: string;
	/** Max 100 characters. */
	title: string;
	/** Max 500 characters. */
	body?: string;
	/** `https://` URL or a path inside the HTML bundle. Downloaded when you call `schedule`. */
	imageUrl?: string;
	/** Opened when the notification is tapped. Default: the app's home URL. */
	launchUrl?: string;
	/** When to show it. Default: show now. */
	trigger?: LocalNotificationTrigger;
	/** Up to 3. */
	buttons?: LocalNotificationButton[];
	/** Name of a sound added in the Custom Sound add-on. Default: the system sound. */
	sound?: string;
	/** Stacks related notifications together. */
	group?: string;
	/** `"high"` shows a heads-up banner on Android and is time sensitive on iOS. Default `"default"`. */
	priority?: "default" | "high";
	/** Android only. Fires at the exact time when the user allows exact alarms. Default `false`. */
	exact?: boolean;
	/** Show the notification while the app is open. Default `true`. */
	showInForeground?: boolean;
}

export type LocalNotificationError =
	| "NOT_ENABLED"
	| "PERMISSION_DENIED"
	| "LIMIT_REACHED"
	| "INVALID_TRIGGER_TIME"
	| "SOUND_NOT_FOUND"
	| "UNKNOWN";

export interface LocalNotificationResponse {
	/** `false` when nothing was done; see `error`. */
	success: boolean;
	/** Only when `success` is `false`. */
	error?: LocalNotificationError | string;
	/** Details for your logs when `error` is `UNKNOWN`. */
	message?: string;
	[key: string]: any;
}

export interface LocalNotificationScheduleResponse extends LocalNotificationResponse {
	/** The id you passed, or the generated one. */
	id?: string;
	/** Next time it will show, ISO 8601 in UTC. `null` when shown now. */
	nextAt?: string | null;
	/** `true` only on Android when you asked for `exact` and the user allows exact alarms. */
	exact?: boolean;
	/** `false` when the image couldn't be downloaded; the notification is scheduled without it. */
	imageSaved?: boolean;
}

export interface LocalNotificationScheduled {
	id: string;
	title: string;
	body?: string;
	launchUrl?: string;
	/** As you sent it. */
	trigger?: LocalNotificationTrigger;
	/** ISO 8601 in UTC. */
	nextAt: string | null;
}

export interface LocalNotificationGetScheduledResponse extends LocalNotificationResponse {
	notifications?: LocalNotificationScheduled[];
}

export interface LocalNotificationExactAlarmResponse {
	type: "localNotificationRequestExactAlarm";
	success: boolean;
	/** `true` when exact alarms are already allowed (or Android 11 and below). `false`: the settings screen was opened. */
	allowed?: boolean;
	/** `NOT_ENABLED`, `feature_unavailable`, `NOT_SUPPORTED` or `UNKNOWN`. Only when `success` is `false`. */
	error?: string;
	message?: string;
	[key: string]: any;
}

export interface LocalNotificationExactAlarmOptions {
	callback?: (response: LocalNotificationExactAlarmResponse) => void;
}
