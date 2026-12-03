import * as webToNative from "./src/index";
import * as OneSignal from "./src/OneSignal";
import VoiceSearch from "./src/VoiceSearch";
import * as Barcode from "./src/barcode";
import * as AdMob from "./src/AdMob";
import { socialLogin } from "./src/SocialLogin/index";
import * as AppsFlyer from "./src/AppsFlyer";
import { inAppPurchase, getAllPurchases, getReceiptData } from "./src/InAppPurchase";
import * as Facebook from "./src/Facebook";
import * as BottomNavigation from "./src/BottomNavigation";
import * as contacts from "./src/NativeContacts";
import * as backgroundLocation from "./src/BackgroundLocation";
import * as screen from "./src/Screen";
import * as clipboard from "./src/Clipboard";
import * as appReview from "./src/AppReview";
import * as Biometric from "./src/Biometric";
import * as ATTConsent from "./src/ATTConsent";
import * as FirebaseAnalytics from "./src/FirebaseAnalytics";
import * as Firebase from "./src/Firebase";
import * as Haptics from "./src/Haptics";
import * as MediaPlayer from "./src/MediaPlayer";
import * as Printing from "./src/Printing";
import * as Notification from "./src/Notification";
import * as Bluetooth from "./src/Bluetooth";
import * as Stripe from "./src/Stripe";
import * as InAppUpdate from "./src/InAppUpdate";
import * as Siri from "./src/Siri";
import * as Beacon from "./src/Beacon";
import * as NativeDatastore from "./src/NativeDatastore";
import * as OrufyConnect from "./src/OrufyConnect";
import * as RevenueCat from "./src/RevenueCat";
import * as Passcode from "./src/Passcode";
import * as MetaAds from "./src/MetaAds";
import * as SafeArea from "./src/SafeArea";
import * as Splash from "./src/Splash";
import * as User from "./src/User";
import * as SendBird from "./src/SendBird";
import * as Auth0 from "./src/Auth0";
import * as Clerk from "./src/Clerk";
import * as Truecaller from "./src/Truecaller";
import * as NFC from "./src/NFC";
import * as AgeSafety from "./src/AgeSafety";
import * as Permission from "./src/Permission";
import * as Sound from "./src/Sound";
import * as Geofencing from "./src/Geofencing";
import * as SmartTV from "./src/SmartTV";
import * as Wallet from "./src/Wallet";
import * as HealthBridge from "./src/HealthBridge";
import * as GameMode from "./src/GameMode";
import * as Calls from "./src/Calls";
import * as LocalNotification from "./src/LocalNotification";
import { webToNativeIos } from "./src/utills";

// Define the window interface to add WTN property
declare global {
	interface Window {
		WTN: typeof webToNative & {
			OneSignal: typeof OneSignal;
			VoiceSearch: typeof VoiceSearch;
			Barcode: typeof Barcode;
			AdMob: typeof AdMob;
			socialLogin: typeof socialLogin;
			inAppPurchase: typeof inAppPurchase;
			getAllPurchases: typeof getAllPurchases;
			getReceiptData: typeof getReceiptData;
			appsflyer: typeof AppsFlyer;
			bottomNavigation: typeof BottomNavigation;
			contacts: typeof contacts;
			screen: typeof screen;
			backgroundLocation: typeof backgroundLocation;
			clipboard: typeof clipboard;
			appReview: typeof appReview;
			Biometric: typeof Biometric;
			ATTConsent: typeof ATTConsent;
			facebook: typeof Facebook;
			firebaseAnalytics: typeof FirebaseAnalytics;
			Firebase: typeof Firebase;
			haptics: typeof Haptics;
			MediaPlayer: typeof MediaPlayer;
			Printing: typeof Printing;
			Notification: typeof Notification;
			Bluetooth: typeof Bluetooth;
			Stripe: typeof Stripe;
			InAppUpdate: typeof InAppUpdate;
			Siri: typeof Siri;
			Beacon: typeof Beacon;
			NativeDatastore: typeof NativeDatastore;
			OrufyConnect: typeof OrufyConnect;
			RevenueCat: typeof RevenueCat;
			Passcode: typeof Passcode;
			MetaAds: typeof MetaAds;
			SafeArea: typeof SafeArea;
			Splash: typeof Splash;
			User: typeof User;
			SendBird: typeof SendBird;
			Auth0: typeof Auth0;
			Clerk: typeof Clerk;
			Truecaller: typeof Truecaller;
			NFC: typeof NFC;
			AgeSafety: typeof AgeSafety;
			Permission: typeof Permission;
			Sound: typeof Sound;
			Geofencing: typeof Geofencing;
			SmartTV: typeof SmartTV;
			Wallet: typeof Wallet;
			HealthBridge: typeof HealthBridge;
			GameMode: typeof GameMode;
			Calls: typeof Calls;
			LocalNotification: typeof LocalNotification;
		};
		WebToNativeInterface: any;
	}
}

// Assign to window.WTN
window.WTN = webToNative as any;

window.WTN.OneSignal = OneSignal;
window.WTN.VoiceSearch = VoiceSearch;
window.WTN.Barcode = Barcode;
window.WTN.AdMob = AdMob;
window.WTN.socialLogin = socialLogin;
window.WTN.inAppPurchase = inAppPurchase;
window.WTN.getAllPurchases = getAllPurchases;
window.WTN.getReceiptData = getReceiptData;
window.WTN.appsflyer = AppsFlyer;
window.WTN.bottomNavigation = BottomNavigation;
window.WTN.contacts = contacts;
window.WTN.screen = screen;
window.WTN.backgroundLocation = backgroundLocation;
window.WTN.clipboard = clipboard;
window.WTN.appReview = appReview;
window.WTN.Biometric = Biometric;
window.WTN.ATTConsent = ATTConsent;
window.WTN.facebook = Facebook;
window.WTN.firebaseAnalytics = FirebaseAnalytics;
window.WTN.Firebase = Firebase;
window.WTN.haptics = Haptics;
window.WTN.MediaPlayer = MediaPlayer;
window.WTN.Printing = Printing;
window.WTN.Notification = Notification;
window.WTN.Bluetooth = Bluetooth;
window.WTN.Stripe = Stripe;
window.WTN.InAppUpdate = InAppUpdate;
window.WTN.Siri = Siri;
window.WTN.Beacon = Beacon;
window.WTN.NativeDatastore = NativeDatastore;
window.WTN.OrufyConnect = OrufyConnect;
window.WTN.RevenueCat = RevenueCat;
window.WTN.Passcode = Passcode;
window.WTN.MetaAds = MetaAds;
window.WTN.SafeArea = SafeArea;
window.WTN.Splash = Splash;
window.WTN.User = User;
window.WTN.SendBird = SendBird;
window.WTN.Auth0 = Auth0;
window.WTN.Clerk = Clerk;
window.WTN.Truecaller = Truecaller;
window.WTN.NFC = NFC;
window.WTN.AgeSafety = AgeSafety;
window.WTN.Permission = Permission;
window.WTN.Sound = Sound;
window.WTN.Geofencing = Geofencing;
window.WTN.SmartTV = SmartTV;
window.WTN.Wallet = Wallet;
window.WTN.HealthBridge = HealthBridge;
window.WTN.GameMode = GameMode;
window.WTN.Calls = Calls;
window.WTN.LocalNotification = LocalNotification;


if (window && window.WebToNativeInterface && window.WebToNativeInterface.getAndroidVersion) {
	window.navigator.share = function (obj: any) {
		return new Promise((resolve, reject) => {
			window.WebToNativeInterface.openShareIntent(obj.url);
			resolve();
		});
	};
} else if (window.WTN.isIosApp) {
	window.navigator.share = function (obj: any) {
		return new Promise((resolve, reject) => {
			webToNativeIos &&
				webToNativeIos?.postMessage({
					action: "share",
					url: obj.url,
				});
			resolve();
		});
	};
}

// Export the WTN object as default
export default window.WTN;
