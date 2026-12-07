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

/**
 * Firebase web API key for player stats (Anonymous Auth). Public by design, like the database URL: it only names the
 * project; the database rules decide what a signed-in player may write. Empty: stats are kept on this device only.
 */
const DEFAULT_FIREBASE_API_KEY = 'AIzaSyDobKEPRYNSIkRO985nmC3hPcsjwIJs7lU';

export interface StatsConfig {
  apiKey: string;
  projectId: string;
  databaseURL: string;
  /** Hosts the Google sign-in popup's handler page (its address must be allowed on the API key). */
  authDomain: string;
}

/** Where player records live, or null when no API key is configured (records then stay on this device). */
export function statsConfig(): StatsConfig | null {
  const apiKey = String(import.meta.env.VITE_FIREBASE_API_KEY || DEFAULT_FIREBASE_API_KEY).trim();
  const databaseURL = String(import.meta.env.VITE_FIREBASE_URL || DEFAULT_FIREBASE_URL).replace(/\/+$/, '');
  if (!apiKey) return null;
  // https://<project>-default-rtdb.<region>.firebasedatabase.app or https://<project>.firebaseio.com
  const host = new URL(databaseURL).hostname.split('.')[0]!;
  const projectId = String(import.meta.env.VITE_FIREBASE_PROJECT_ID || host.replace(/-default-rtdb$/, ''));
  return { apiKey, projectId, databaseURL, authDomain: `${projectId}.firebaseapp.com` };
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
