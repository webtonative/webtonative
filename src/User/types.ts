import { BaseResponse } from "../types";

export interface LoginOptions {
	syncWithNotification?: boolean;
}

export interface SetUserInfoOptions {
	/** Old style: still called with the response. Prefer `.then`. */
	callback?: (response: BaseResponse) => void;
	[key: string]: any;
}

export interface GetUserInfoOptions {
	/** Old style: still called with the response. Prefer `.then`. */
	callback?: (response: BaseResponse) => void;
}
