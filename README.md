# mobile-ai-chat — React Native / Expo chat client with a server-side AI key

A small Expo app that talks to a Claude-backed endpoint. It exists to demonstrate one
specific thing properly rather than many things loosely: **a mobile AI client that never
carries the API key**, with the cost and abuse controls living on the server where they
can actually be enforced.

Runs on a real phone through Expo Go, and in the browser through `react-native-web`.

## The point: the key is not in the app

A mobile binary is not a secret store. Anyone can pull the bundle off a device and read
whatever string you compiled into it, so an app that calls Anthropic or OpenAI directly
has effectively published your key.

This client holds no key. It posts the conversation to an endpoint on a server I control:

```
const API = "https://docchat-sigma.vercel.app/api/mobilechat";
```

That endpoint holds the key and applies the limits that matter for a public AI surface:

| Control | Why it is there |
| --- | --- |
| Rate limit per caller (Upstash) | A public AI endpoint is a bill someone else can run up |
| Message history clamped | Caps both size and turn count so one caller cannot send a novel |
| `maxOutputTokens: 512` | Output is the expensive side; cap it per call, not per day |
| Claude Haiku | Cheapest model that is good enough for short phone-screen answers |
| Graceful failure | Network and provider errors return a readable message, not a crash |

Reading the client alone will not show you this — that is the design. The client is
deliberately boring, and everything worth defending sits behind it.

## What is in here

| File | Purpose |
| --- | --- |
| `App.tsx` | The whole app: message list, composer, send/loading/error states |
| `app.json` | Expo config — iOS tablet support, Android adaptive icons, web favicon |
| `index.ts` | Entry point |

`App.tsx` uses the pieces a React developer has to swap in on native: `View` and `Text`
instead of `div` and `span`, `FlatList` with a ref for scroll-to-end, `SafeAreaView` for
the notch, and `KeyboardAvoidingView` with a different behaviour on iOS and Android.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone, or press `w` to open the web build.

## Honest scope

This is a focused demo, not a product. It has a single screen, no authentication, and no
message persistence — close the app and the conversation is gone. The API endpoint it
points at is my own live deployment, so the app works out of the box but the backend is
not in this repository.

What it does show is the pattern I would use on a paid mobile AI build: a thin client, the
key and the limits on the server, and honest handling of the failure paths.

## License

MIT — see `LICENSE`.
