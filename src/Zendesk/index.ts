import { platform, registerCb, webToNative, webToNativeIos } from "../utills";
import {
	ZendeskAnalyticsTrackingParams,
	ZendeskConversationFieldsParams,
	ZendeskConversationTagsParams,
	ZendeskLoginParams,
	ZendeskPageViewParams,
	ZendeskResponse,
	ZendeskShowMessagingParams,
	ZendeskUnreadCountParams,
} from "./types";

const NOT_NATIVE_ERROR = "This function will work in Native App Powered By WebToNative";

/**
 * Registers a one-shot listener for `action`, triggers the native call and resolves with the response.
 * Android: `params === null` calls the method with no argument; otherwise params go as one JSON string.
 * iOS: params are spread into the postMessage payload.
 */
const callZendesk = <T extends ZendeskResponse>(action: string, params: object | null = null): Promise<T> => {
	return new Promise((resolve, reject) => {
		if (!["ANDROID_APP", "IOS_APP"].includes(platform)) {
			reject(NOT_NATIVE_ERROR);
			return;
		}

		registerCb(
			(response: T) => {
				if (response.type === action) {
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
			params === null ? webToNative[action]() : webToNative[action](JSON.stringify(params));
		} else if (webToNativeIos) {
			webToNativeIos.postMessage({ action, ...(params || {}) });
		}
	});
};

/* ---------- Functions ---------- */

/**
 * Reports the Zendesk SDK state.
 * @example
 * wtn.Zendesk.getStatus().then((res) => console.log(res));
 */
export const getStatus = (): Promise<ZendeskResponse> => {
	return callZendesk("zendeskGetStatus");
};

/**
 * Logs the user in with a signed JWT.
 * @example
 * wtn.Zendesk.login({ jwt: "YOUR_SIGNED_JWT" }).then((res) => console.log(res));
 */
export const login = (params: ZendeskLoginParams): Promise<ZendeskResponse> => {
	return callZendesk("zendeskLogin", params);
};

/**
 * Logs the user out.
 * @example
 * wtn.Zendesk.logout().then((res) => console.log(res));
 */
export const logout = (): Promise<ZendeskResponse> => {
	return callZendesk("zendeskLogout");
};

/**
 * Opens messaging. screen: recent (default) | list | conversation | new; exitAction: close (default) | list.
 * @example
 * wtn.Zendesk.showMessaging();
 * wtn.Zendesk.showMessaging({ screen: "new", exitAction: "list" });
 * wtn.Zendesk.showMessaging({ screen: "conversation", conversationId: "CONVERSATION_ID" });
 */
export const showMessaging = (params: ZendeskShowMessagingParams = {}): Promise<ZendeskResponse> => {
	return callZendesk("zendeskShowMessaging", params);
};

/**
 * Unread message count: the total, or for one conversation.
 * @example
 * wtn.Zendesk.getUnreadCount().then((res) => console.log(res));
 * wtn.Zendesk.getUnreadCount({ conversationId: "CONVERSATION_ID" });
 */
export const getUnreadCount = (params: ZendeskUnreadCountParams = {}): Promise<ZendeskResponse> => {
	return callZendesk("zendeskGetUnreadCount", params);
};

/**
 * Sets conversation fields: field id → string | number | boolean.
 * @example
 * wtn.Zendesk.setConversationFields({ fields: { "123456": "gold", "789012": 5, "345678": true } });
 */
export const setConversationFields = (params: ZendeskConversationFieldsParams): Promise<ZendeskResponse> => {
	return callZendesk("zendeskSetConversationFields", params);
};

/**
 * Clears the conversation fields set earlier.
 * @example
 * wtn.Zendesk.clearConversationFields();
 */
export const clearConversationFields = (): Promise<ZendeskResponse> => {
	return callZendesk("zendeskClearConversationFields");
};

/**
 * Sets conversation tags.
 * @example
 * wtn.Zendesk.setConversationTags({ tags: ["vip", "beta"] });
 */
export const setConversationTags = (params: ZendeskConversationTagsParams): Promise<ZendeskResponse> => {
	return callZendesk("zendeskSetConversationTags", params);
};

/**
 * Clears the conversation tags set earlier.
 * @example
 * wtn.Zendesk.clearConversationTags();
 */
export const clearConversationTags = (): Promise<ZendeskResponse> => {
	return callZendesk("zendeskClearConversationTags");
};

/**
 * Sends a page view. url must be absolute http(s); pageTitle is optional.
 * @example
 * wtn.Zendesk.sendPageView({ url: location.href, pageTitle: document.title });
 */
export const sendPageView = (params: ZendeskPageViewParams): Promise<ZendeskResponse> => {
	return callZendesk("zendeskSendPageView", params);
};

/**
 * Turns Zendesk analytics tracking on or off.
 * @example
 * wtn.Zendesk.setAnalyticsTracking({ enabled: true }).then((res) => console.log(res));
 */
export const setAnalyticsTracking = (params: ZendeskAnalyticsTrackingParams): Promise<ZendeskResponse> => {
	return callZendesk("zendeskSetAnalyticsTracking", params);
};

/**
 * Reads whether Zendesk analytics tracking is on.
 * @example
 * wtn.Zendesk.getAnalyticsTracking().then((res) => console.log(res));
 */
export const getAnalyticsTracking = (): Promise<ZendeskResponse> => {
	return callZendesk("zendeskGetAnalyticsTracking");
};
