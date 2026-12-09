export interface ZendeskResponse {
	type: string;
	success?: boolean;
	error?: string;
	message?: string;
	[key: string]: any;
}

export interface ZendeskLoginParams {
	/** Signed JWT for the user. Required. */
	jwt: string;
}

export type ZendeskMessagingScreen = "recent" | "list" | "conversation" | "new";

export interface ZendeskShowMessagingParams {
	/** Default "recent". */
	screen?: ZendeskMessagingScreen;
	/** What closing the screen does. Default "close". */
	exitAction?: "close" | "list";
	/** Required when screen is "conversation". */
	conversationId?: string;
}

export interface ZendeskUnreadCountParams {
	/** Count for one conversation. Left out: the total. */
	conversationId?: string;
}

export interface ZendeskConversationFieldsParams {
	/** Field id → value. */
	fields: Record<string, string | number | boolean>;
}

export interface ZendeskConversationTagsParams {
	tags: string[];
}

export interface ZendeskPageViewParams {
	/** Absolute http(s) URL. */
	url: string;
	pageTitle?: string;
}

export interface ZendeskAnalyticsTrackingParams {
	/** true turns analytics tracking on, false turns it off. */
	enabled: boolean;
}
