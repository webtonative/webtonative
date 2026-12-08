import { BaseResponse } from "../types";

export interface LoginOptions {
	syncWithNotification?: boolean;
}

export interface SetUserInfoOptions {
	syncWithNotification?: boolean;
}

export interface GetUserInfoOptions {
	/** Old style: still called with the response. Prefer `.then`. */
	callback?: (response: BaseResponse) => void;
}
