import { countStars, levelOf } from '@apex/shared';
import { defaultSave, migrate, SAVE_VERSION, type AccountInfo, type SaveData } from '../save/saveStore';
import { setAccountPhoto } from '../ui/helmet';
import { statsConfig } from './config';
import { playerStats, type Fb } from './playerStats';

/**
 * Google sign-in and the cloud save (user: "save player data like their ranked data and game progress").
 *
 * Every player already has an anonymous Firebase account (playerStats.ts): their ranked record is `players/<uid>`.
 * Signing in links Google to that same account, so the uid, and with it the ranked record, stays. If that Google
 * account was already linked on another device, Firebase refuses the link: we sign in to it instead (its uid, its
 * ranked record) and the player picks which progress to keep, the cloud's or this device's.
 *
 * The progress goes to `saves/<uid>` as one JSON string: everything but the settings (per device), ghosts and best
 * laps (large, and a best lap is only kept with its ghost) and the multiplayer record (it lives in players/<uid>;
 * the match log travels). Sent a few seconds after each change, and when the tab is hidden. On page load a newer cloud
 * copy (another device played) replaces this one, unless this device also changed and has more XP.
 */

export interface AccountOwner {
  readonly save: SaveData;
  persist(): void;
  /** Replace the whole save (cloud copy, or a fresh game after signing out). `redraw`: refresh the screen. */
  adoptSave(data: SaveData, redraw: boolean): void;
  /** A race is running (a save can't be swapped under it). */
  racing(): boolean;
}

/** What a save holds, for the "which progress to keep?" choice. */
export interface SaveSummary {
  level: number;
  coins: number;
  cars: number;
  stars: number;
  races: number;
}

export type SignInResult =
  | { kind: 'linked' }
  | { kind: 'cancelled' }
  | { kind: 'error'; message: string }
  | { kind: 'choose'; cloud: SaveSummary; device: SaveSummary; useCloud: () => void; keepDevice: () => Promise<void> };

/** idle: not signed in; saving; saved: the cloud has this save; waiting: changes not sent yet (offline or retrying). */
export type CloudState = 'idle' | 'saving' | 'saved' | 'waiting';

interface CloudDoc {
  v: number;
  data: string;
  t: number;
  xp: number;
}

const PUSH_DELAY_MS = 4000;
const RETRY_MS = 30_000;
/** The database rules refuse bigger saves (the match log is the largest part, a few KB). */
const CLOUD_LIMIT = 200_000;
const CONNECT_TIMEOUT_MS = 15_000;

export function summarize(s: SaveData): SaveSummary {
  return {
    level: levelOf(s.profile.xp).level,
    coins: s.coins,
    cars: s.ownedCars.length,
    stars: s.campaign.stars.reduce((a, m) => a + countStars(m), 0),
    races: s.profile.career.races,
  };
}

/** The part of the save that goes to the cloud. */
function cloudCopy(s: SaveData): string {
  const { settings: _settings, ghosts: _ghosts, bestLaps: _bestLaps, account: _account, mp, ...rest } = s;
  return JSON.stringify({ ...rest, mp: { log: mp.log } });
}

/** A cloud copy made whole again with this device's own parts. */
function fromCloud(doc: CloudDoc, local: SaveData): SaveData {
  const raw = JSON.parse(doc.data) as Record<string, unknown> & { mp?: { log?: unknown } };
  const merged = migrate({
    ...raw,
    settings: local.settings,
    ghosts: local.ghosts,
    bestLaps: local.bestLaps,
    account: local.account,
    mp: { ...local.mp, log: raw.mp?.log ?? local.mp.log },
  });
  if (merged.account) merged.account = { ...merged.account, syncedAt: doc.t, dirty: false };
  return merged;
}

/** Google serves account pictures at 96 px by default; ask for a sharper one. */
function bigPhoto(url: string | null | undefined): string | null {
  if (!url) return null;
  return /=s\d+-c$/.test(url) ? url.replace(/=s\d+-c$/, '=s256-c') : url;
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
}

class Account {
  state: CloudState = 'idle';
  private readonly listeners = new Set<() => void>();
  private started = false;
  private timer = 0;
  private pushing = false;
  /** Changes made since the page opened; a push only clears `dirty` if none came in while it was sending. */
  private edits = 0;
  /** No pushes while the player decides between the cloud's progress and this device's. */
  private holding = false;
  private quiet = false;

  constructor(private readonly owner: AccountOwner) {}

  private get save(): SaveData {
    return this.owner.save;
  }

  get info(): AccountInfo | null {
    return this.save.account;
  }

  /** Google sign-in needs the Firebase project (an API key). */
  get available(): boolean {
    return statsConfig() !== null;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Page load: show the account picture and, for a linked save, sign in and sync. */
  start(): void {
    if (this.started) return;
    this.started = true;
    setAccountPhoto(this.info?.photo ?? null);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && this.info?.dirty) void this.push();
    });
    if (this.info && this.available) void this.sync();
  }

  /** App.persist calls this before writing the save: a linked save is sent a few seconds later. */
  touched(): void {
    const a = this.info;
    if (!a || this.quiet) return;
    a.dirty = true;
    this.edits++;
    this.schedule(PUSH_DELAY_MS);
  }

  /** Sign in with Google (a popup). Call straight from the click, or the browser may block the popup. */
  async signIn(): Promise<SignInResult> {
    let fb: Fb;
    try {
      fb = await withTimeout(playerStats(this.owner).firebase(), CONNECT_TIMEOUT_MS);
    } catch {
      return { kind: 'error', message: "Can't reach the sign-in service. Check the connection and try again." };
    }
    const A = fb.authApi;
    const provider = new A.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const cur = fb.auth.currentUser;
      const res = cur?.isAnonymous ? await A.linkWithPopup(cur, provider) : await A.signInWithPopup(fb.auth, provider);
      if (res.user.uid !== fb.uid) await playerStats(this.owner).switchUser(res.user.uid);
      this.setInfo(res.user);
      return await this.firstSync();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      if (code === 'auth/credential-already-in-use' || code === 'auth/email-already-in-use') {
        // Linked on another device before: sign in to that account (its uid and ranked record) instead.
        const cred = A.GoogleAuthProvider.credentialFromError(e as Parameters<typeof A.GoogleAuthProvider.credentialFromError>[0]);
        if (!cred) return { kind: 'error', message: 'Sign-in failed. Try again.' };
        try {
          const res = await A.signInWithCredential(fb.auth, cred);
          await playerStats(this.owner).switchUser(res.user.uid);
          this.setInfo(res.user);
          return await this.firstSync();
        } catch (e2) {
          console.warn('Account: sign-in failed', e2);
          return { kind: 'error', message: 'Sign-in failed. Try again.' };
        }
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'auth/user-cancelled') return { kind: 'cancelled' };
      if (code === 'auth/popup-blocked') return { kind: 'error', message: 'The browser blocked the sign-in window. Allow pop-ups for this site and try again.' };
      console.warn('Account: sign-in failed', e);
      return { kind: 'error', message: `Sign-in failed (${code || 'unknown error'}).` };
    }
  }

  /**
   * Sign out: the progress is saved to the account first, then this device starts a new game with a new anonymous
   * player (signing in again brings everything back). Refused while the last changes can't be sent.
   */
  async signOut(): Promise<{ ok: true } | { ok: false; message: string }> {
    if (!this.info) return { ok: true };
    if (this.info.dirty && !(await this.push())) return { ok: false, message: "Your latest progress couldn't be saved to your account (offline?). Try again in a moment." };
    try {
      const fb = await withTimeout(playerStats(this.owner).firebase(), CONNECT_TIMEOUT_MS);
      await fb.authApi.signOut(fb.auth);
      const user = (await fb.authApi.signInAnonymously(fb.auth)).user;
      clearTimeout(this.timer);
      const fresh = defaultSave();
      fresh.settings = this.save.settings;
      this.quietly(() => this.owner.adoptSave(fresh, false));
      setAccountPhoto(null);
      this.state = 'idle';
      this.changed();
      await playerStats(this.owner).switchUser(user.uid);
      return { ok: true };
    } catch (e) {
      console.warn('Account: sign-out failed', e);
      return { ok: false, message: 'Sign-out failed. Try again.' };
    }
  }

  private setInfo(user: import('firebase/auth').User): void {
    const g = user.providerData.find((p) => p.providerId === 'google.com');
    const photo = bigPhoto(g?.photoURL ?? user.photoURL);
    this.save.account = { email: g?.email ?? user.email ?? '', photo, syncedAt: 0, dirty: true };
    setAccountPhoto(photo);
    this.quietly(() => this.owner.persist());
    this.changed();
  }

  private ref(fb: Fb): import('firebase/database').DatabaseReference {
    return fb.api.ref(fb.db, `saves/${fb.uid}`);
  }

  /** Right after signing in: no cloud copy yet = send this one; else the player chooses. */
  private async firstSync(): Promise<SignInResult> {
    const fb = await playerStats(this.owner).firebase();
    let snap;
    try {
      snap = await fb.api.get(this.ref(fb));
    } catch (e) {
      console.warn('Account: cloud save unreadable', e);
      this.state = 'waiting';
      this.changed();
      return { kind: 'linked' };
    }
    if (!snap.exists()) {
      await this.push();
      return { kind: 'linked' };
    }
    const doc = snap.val() as CloudDoc;
    this.holding = true;
    let cloud: SaveSummary;
    try {
      cloud = summarize(fromCloud(doc, this.save));
    } catch {
      // An unreadable cloud copy: keep this device's.
      this.holding = false;
      await this.push();
      return { kind: 'linked' };
    }
    return {
      kind: 'choose',
      cloud,
      device: summarize(this.save),
      useCloud: () => {
        this.holding = false;
        this.adopt(doc, false);
      },
      keepDevice: async () => {
        this.holding = false;
        await this.push();
      },
    };
  }

  /** Page load with a linked save: check the Google account is still signed in here, then sync both ways. */
  private async sync(): Promise<void> {
    try {
      const fb = await withTimeout(playerStats(this.owner).firebase(), CONNECT_TIMEOUT_MS);
      const user = fb.auth.currentUser;
      if (!user || user.isAnonymous) {
        // The browser lost the sign-in (site data cleared): keep the progress here, as a device save.
        this.save.account = null;
        setAccountPhoto(null);
        this.quietly(() => this.owner.persist());
        this.state = 'idle';
        this.changed();
        return;
      }
      const g = user.providerData.find((p) => p.providerId === 'google.com');
      const a = this.info!;
      a.photo = bigPhoto(g?.photoURL ?? user.photoURL) ?? a.photo;
      a.email = g?.email ?? a.email;
      setAccountPhoto(a.photo);
      const snap = await fb.api.get(this.ref(fb));
      if (!snap.exists()) {
        await this.push();
        return;
      }
      const doc = snap.val() as CloudDoc;
      if (doc.t <= a.syncedAt) {
        // Nobody else saved since: send this device's changes, if any.
        if (a.dirty) await this.push();
        else this.setState('saved');
        return;
      }
      // Another device saved since. This device changed too: keep whichever has more XP (every race pays XP).
      if (a.dirty && Math.floor(this.save.profile.xp) > doc.xp) {
        await this.push();
        return;
      }
      if (this.owner.racing()) {
        this.timer = window.setTimeout(() => void this.sync(), RETRY_MS);
        return;
      }
      this.adopt(doc, true);
    } catch (e) {
      console.info('Account: cloud save not reachable, retrying', e);
      this.setState('waiting');
      clearTimeout(this.timer);
      this.timer = window.setTimeout(() => void this.sync(), RETRY_MS);
    }
  }

  private adopt(doc: CloudDoc, redraw: boolean): void {
    const data = fromCloud(doc, this.save);
    this.quietly(() => this.owner.adoptSave(data, redraw));
    setAccountPhoto(data.account?.photo ?? null);
    this.setState('saved');
  }

  /** Send the save. Resolves false if it couldn't be sent (retried later). */
  private async push(): Promise<boolean> {
    if (!this.info || this.holding) return false;
    if (this.pushing) {
      this.schedule(PUSH_DELAY_MS);
      return false;
    }
    this.pushing = true;
    clearTimeout(this.timer);
    this.setState('saving');
    const edits = this.edits;
    try {
      const fb = await withTimeout(playerStats(this.owner).firebase(), CONNECT_TIMEOUT_MS);
      const data = cloudCopy(this.save);
      if (data.length > CLOUD_LIMIT) {
        console.warn(`Account: save too big for the cloud (${data.length} bytes)`);
        this.setState('waiting');
        return false;
      }
      const r = this.ref(fb);
      await fb.api.set(r, { v: SAVE_VERSION, data, t: fb.api.serverTimestamp(), xp: Math.floor(this.save.profile.xp) });
      const t = (await fb.api.get(fb.api.child(r, 't'))).val() as number;
      const a = this.info;
      if (a) {
        a.syncedAt = t;
        if (this.edits === edits) a.dirty = false;
        this.quietly(() => this.owner.persist());
      }
      this.setState(a?.dirty ? 'waiting' : 'saved');
      if (a?.dirty) this.schedule(PUSH_DELAY_MS);
      return true;
    } catch (e) {
      console.info('Account: progress not saved to the cloud yet, retrying', e);
      this.setState('waiting');
      this.schedule(RETRY_MS);
      return false;
    } finally {
      this.pushing = false;
    }
  }

  private schedule(ms: number): void {
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.push(), ms);
  }

  /** Persist without marking the save as changed (our own bookkeeping). */
  private quietly(fn: () => void): void {
    this.quiet = true;
    try {
      fn();
    } finally {
      this.quiet = false;
    }
  }

  private setState(s: CloudState): void {
    this.state = s;
    this.changed();
  }

  private changed(): void {
    for (const fn of this.listeners) fn();
  }
}

let instance: Account | null = null;

/** The page's one account. */
export function account(owner: AccountOwner): Account {
  instance ??= new Account(owner);
  return instance;
}

export type { Account };
