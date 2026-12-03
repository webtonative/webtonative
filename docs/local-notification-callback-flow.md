# Local Notifications: callback flow (internal)

How `WTN.LocalNotification` calls reach native and how each reply finds its way back to the call that made it. This replaces the "For function authors" section of `bridge_api_local.md` where the two differ (see [Changes from the spec](#changes-from-the-spec)).

## Why this changed

Callbacks used to be stored under the action name, e.g. `cbObj["localNotificationSchedule"]`. Two calls to the same function in a row broke that:

* The second call overwrote the first call's callback, so the first Promise never settled.
* The second Promise resolved with whichever reply came back first, often the first call's.
* A check on `response.type` can't help, because both replies have the same `type`.

Now every call carries its own id, `W2NCallbackId`, and native sends it back.

## Flow

```
JS                                                   Native
──                                                   ──────
schedule({ id: "task_42", title: "..." })
  W2NCallbackId = "mx76xbi31"
  registerCb(cb, { key: "localNotificationSchedule_mx76xbi31" })
  ───── { ...options, W2NCallbackId: "mx76xbi31" } ─────▶
                                                     does the work
  ◀──── { type: "localNotificationSchedule",
          W2NCallbackId: "mx76xbi31", success: true, ... } ─────
androidCBHook / iosCBHook
  key = type + "_" + W2NCallbackId
  fires only cbObj[key], then deletes it
  cb checks type + W2NCallbackId → resolve(reply)
```

Replies can come back in any order. Each one reaches only its own call.

### `W2NCallbackId`

* Generated in JS: `Date.now()` in base 36 followed by a per-page counter, e.g. `mx76xbi31`, `mx76xbi32`.
* The counter keeps two calls made in the same millisecond apart. The time prefix stops a late reply from before a page reload from matching a new call.
* Internal only. It is not the notification's `id`; `schedule`'s `id` keeps its documented meaning.

### Routing in the shared hook (`src/utills.ts`)

`androidCBHook` and `iosCBHook` share one handler. A reply is routed by the first rule that matches:

| # | Reply has | Goes to | Callback removed after |
|---|---|---|---|
| 1 | `reqType` | `cbObj[reqType]` only | Yes |
| 2 | `type` + `W2NCallbackId`, and that key is registered | `cbObj["<type>_<W2NCallbackId>"]` only | Yes |
| 3 | `type` that is itself a registered key | `cbObj[type]` only | Yes |
| 4 | anything else | every callback (broadcast) | No |

Rule 2 is new. Modules that don't send `W2NCallbackId` never match it, so their behaviour is unchanged.

## Native contract

### Calls

Every call sends `W2NCallbackId`, including methods with no other params.

| Function | Android | iOS `postMessage` |
|---|---|---|
| `schedule(options)` | `localNotificationSchedule(JSON.stringify({ ...options, W2NCallbackId }))` | `{ action: "localNotificationSchedule", ...options, W2NCallbackId }` |
| `cancel(ids)` | `localNotificationCancel(JSON.stringify({ ids, W2NCallbackId }))` | `{ action: "localNotificationCancel", ids, W2NCallbackId }` |
| `cancelAll()` | `localNotificationCancelAll(JSON.stringify({ W2NCallbackId }))` | `{ action: "localNotificationCancelAll", W2NCallbackId }` |
| `getScheduled()` | `localNotificationGetScheduled(JSON.stringify({ W2NCallbackId }))` | `{ action: "localNotificationGetScheduled", W2NCallbackId }` |
| `clear(ids)` | `localNotificationClear(JSON.stringify({ ids, W2NCallbackId }))` | `{ action: "localNotificationClear", ids, W2NCallbackId }` |
| `clearAll()` | `localNotificationClearAll(JSON.stringify({ W2NCallbackId }))` | `{ action: "localNotificationClearAll", W2NCallbackId }` |

Android: every method takes **one String argument**, the JSON above.

### Replies

Send the reply as a JSON string to `androidCBHook` (Android) or `iosCBHook` (iOS):

```json
{
  "type": "localNotificationSchedule",
  "W2NCallbackId": "mx76xbi31",
  "success": true,
  "id": "task_42",
  "nextAt": "2026-12-01T03:30:00Z",
  "exact": false,
  "imageSaved": true
}
```

```json
{
  "type": "localNotificationSchedule",
  "W2NCallbackId": "mx76xbi32",
  "success": false,
  "error": "PERMISSION_DENIED"
}
```

Rules:

1. **Every reply includes `W2NCallbackId`**, including errors, `INVALID_INPUT` and `feature_unavailable`. A reply without it can't be matched, and that call's Promise never settles.
2. **Send `W2NCallbackId` back exactly as received**: same key name (case matters), same string value. Don't convert it to a number.
3. **`type` is the method name**, e.g. `localNotificationCancelAll`.
4. **Don't send `reqType`.** It takes priority over everything else (rule 1 of the routing table), so any value other than `"<type>_<W2NCallbackId>"` sends the reply nowhere. It isn't needed.
5. Reply exactly once per call.

## How the Promise settles

Same as the other Promise modules (e.g. `Calls`):

| Case | Result |
|---|---|
| Called outside the app | Rejects `"This function will work in Native App Powered By WebToNative"` |
| Android method missing (old build) | Rejects `"<action> is not supported in this app version"` |
| iOS build from before this feature | Never replies, so the Promise stays pending. No timeout, on purpose: `schedule` can wait on the permission dialog. |
| Reply with `error: "feature_unavailable"` | Resolves with `error` changed to `"NOT_ENABLED"` |
| Any other reply, success or not | Resolves with the reply unchanged |

## Changes from the spec

Differences from the "For function authors" section of `bridge_api_local.md`:

| Spec | Now |
|---|---|
| Proposed `requestId` | `W2NCallbackId`, always sent and required in every reply |
| No-param methods take no argument on Android | They take one JSON string: `{ "W2NCallbackId": "..." }` |
| `success: false, error: "INVALID_INPUT"` rejects with `message` | Resolves with the reply unchanged |
| Resolve with the reply minus `type` / `requestId` | Resolves with the full reply, including `type` and `W2NCallbackId` |
| `feature_unavailable` → `{ success: false, error: "NOT_ENABLED" }` | Same |

Because of the `INVALID_INPUT` row, the public page's rejection table ("title is required", "invalid trigger", …) doesn't match the JS behaviour: those errors arrive in `.then` with `success: false`. Update the public page, or the JS, before release.

## Files

| File | Change |
|---|---|
| `src/LocalNotification/index.ts` | New. The six functions and `callLocalNotification`, which generates `W2NCallbackId`, registers `<action>_<W2NCallbackId>` and sends the call. |
| `src/LocalNotification/types.ts` | New. Options, trigger, button and response types. |
| `src/utills.ts` | Hook rule 2: route by `type` + `W2NCallbackId`. |
| `client.ts` | Adds `window.WTN.LocalNotification`. The npm path `webtonative/LocalNotification` comes from `buildScript.ts`. |

## Known limitations

* **Android, method missing:** the callback is registered before the Promise rejects, so one unused entry stays in `cbObj`. Same order as `Calls`, kept on purpose.
* **Broadcast replies (rule 4) never remove callbacks.** This doesn't affect LocalNotification, but modules registered without a key (Biometric, SendBird, RevenueCat, …) keep every callback for the whole session, and a repeat call can fire the user's callback more than once. Tracked separately.
