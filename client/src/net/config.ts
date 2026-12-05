/**
 * Multiplayer signaling config. Signaling is only how browsers find each other; the race itself
 * runs peer to peer over WebRTC.
 *
 * Strategy, in order of precedence:
 *   1. `?signaling=firebase|nostr` in the page URL (handy when one of them is down),
 *   2. `VITE_SIGNALING` at build time (`client/.env.local`, see README),
 *   3. the default, `firebase`: the project's own free Firebase Realtime Database. It was chosen over
 *      the public Nostr relays because it doesn't depend on third-party volunteers' servers.
 *
 * Every player in a room must use the same strategy, or they never meet.
 */

export type SignalingStrategy = 'firebase' | 'nostr';

/** The game's Firebase Realtime Database (public by design: security rules limit it to signaling rooms). */
const DEFAULT_FIREBASE_URL = 'https://apex-rush-c9cac-default-rtdb.asia-southeast1.firebasedatabase.app';
/** Shared app namespace for the public strategies. Change it to split players into separate worlds. */
const PUBLIC_APP_ID = 'apex-rush-v1';

export interface NetConfig {
  strategy: SignalingStrategy;
  /** Trystero appId: the database URL for Firebase, a namespace string otherwise. */
  appId: string;
  /** Optional TURN relays, off unless VITE_TURN_URLS is set. */
  turn: { urls: string[]; username?: string; credential?: string }[];
}

function pickStrategy(): SignalingStrategy {
  const fromUrl = new URLSearchParams(location.search).get('signaling');
  const raw = (fromUrl ?? import.meta.env.VITE_SIGNALING ?? 'firebase').toLowerCase();
  return raw === 'nostr' ? 'nostr' : 'firebase';
}

export function netConfig(): NetConfig {
  const strategy = pickStrategy();
  const firebaseUrl = String(import.meta.env.VITE_FIREBASE_URL ?? DEFAULT_FIREBASE_URL).replace(/\/+$/, '');
  const turnUrls = String(import.meta.env.VITE_TURN_URLS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    strategy,
    appId: strategy === 'firebase' ? firebaseUrl : PUBLIC_APP_ID,
    turn: turnUrls.length
      ? [{ urls: turnUrls, username: import.meta.env.VITE_TURN_USERNAME as string | undefined, credential: import.meta.env.VITE_TURN_CREDENTIAL as string | undefined }]
      : [],
  };
}
