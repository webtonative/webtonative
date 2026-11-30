export interface SingularResponse {
	type: string;
	success?: boolean;
	data?: Record<string, any>;
	error?: { code: string; message: string };
	[key: string]: any;
}

export interface SingularCallback {
	(response: SingularResponse): void;
}

/** Every call takes at least an optional callback. */
export interface SingularCallbackOptions {
	callback?: SingularCallback;
}

export interface SingularCustomUserIdOptions extends SingularCallbackOptions {
	/** The id Singular should attribute this user by */
	userId: string;
}

/** At least one field is required. */
export interface SingularUserDetailsOptions extends SingularCallbackOptions {
	email?: string;
	phoneNumber?: string;
	emailSTD?: string;
	emailNoDots?: string;
	phoneE164?: string;
	phoneDigits?: string;
}

export interface SingularGlobalPropertyOptions extends SingularCallbackOptions {
	key: string;
	value: string;
	/** Replaces the value when the key is already set. Defaults to true. */
	overrideExisting?: boolean;
}

export interface SingularUnsetGlobalPropertyOptions extends SingularCallbackOptions {
	key: string;
}

export interface SingularEventOptions extends SingularCallbackOptions {
	eventName: string;
	/** Free form attributes sent along with the event */
	eventJson?: Record<string, any>;
	/** Singular standard event values */
	eventValues?: any[];
}

export interface SingularEventParams {
	eventName: string;
	eventJson?: Record<string, any>;
	eventValues?: any[];
}

/**
 * Purchase revenue. `currency` and `amount` are required. Of the optional groups, the first one
 * present is used: Google Play receipt (`originalJson` + `signature`), then the product fields
 * (all five together), then `jsonPayload` (only when `attributes` is not sent).
 */
export interface SingularRevenue {
	/** 3-letter ISO 4217, e.g. "USD" */
	currency: string;
	/** >= 0 */
	amount: number;
	originalJson?: string;
	signature?: string;
	productSKU?: string;
	productName?: string;
	productCategory?: string;
	productPrice?: number;
	productQuantity?: number;
	jsonPayload?: Record<string, any>;
	attributes?: Record<string, any>;
}

/** Revenue reported against an event name of your own. */
export interface SingularCustomRevenue extends SingularRevenue {
	eventName: string;
}

/** Revenue coming from an ad network mediation callback. */
export interface SingularAdRevenue {
	/** e.g. "AdMob" */
	adPlatformName: string;
	adCurrency: string;
	adRevenue: number;
	networkName?: string;
	adType?: string;
	adGroupType?: string;
	impressionId?: string;
	adPlacementName?: string;
	adUnitId?: string;
	adUnitName?: string;
	adGroupId?: string;
	adGroupName?: string;
	adGroupPriority?: string;
	AdPrecision?: string;
	AdPlacementId?: string;
	shouldLimitDataSharing?: boolean;
}

/** Exactly one of `revenue`, `customRevenue` or `adRevenue`. */
export type SingularRevenueOptions = SingularCallbackOptions &
	(
		| { revenue: SingularRevenue; customRevenue?: never; adRevenue?: never }
		| { customRevenue: SingularCustomRevenue; revenue?: never; adRevenue?: never }
		| { adRevenue: SingularAdRevenue; revenue?: never; customRevenue?: never }
	);

export interface SingularReferrerShortLinkOptions extends SingularCallbackOptions {
	/** The Singular link the short link is built from */
	baseLink: string;
	referrerName: string;
	referrerId: string;
	/** Extra params carried through to the app on install */
	passthroughParams?: Record<string, any>;
}

export interface SingularReferrerShortLinkParams {
	baseLink: string;
	referrerName: string;
	referrerId: string;
	passthroughParams?: Record<string, any>;
}

export interface SingularLimitDataSharingOptions extends SingularCallbackOptions {
	/** true stops Singular sharing this user's data downstream */
	shouldLimit: boolean;
}

export interface SingularLimitAdvertisingIdentifiersOptions extends SingularCallbackOptions {
	enabled: boolean;
}

export interface SingularFCMTokenOptions extends SingularCallbackOptions {
	token: string;
}

export interface SingularIosMessage {
	action: string;
	userId?: string;
	key?: string;
	value?: string;
	overrideExisting?: boolean;
	eventName?: string;
	eventJson?: Record<string, any>;
	eventValues?: any[];
	revenue?: SingularRevenue;
	customRevenue?: SingularCustomRevenue;
	adRevenue?: SingularAdRevenue;
	baseLink?: string;
	referrerName?: string;
	referrerId?: string;
	passthroughParams?: Record<string, any>;
	shouldLimit?: boolean;
	token?: string;
}
