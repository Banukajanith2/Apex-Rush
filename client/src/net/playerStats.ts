import { AVATAR_ACCOUNT, EMPTY_STATS, STATS_MIN_GAP_MS, applyOutcome, levelOf, cleanStats, type MpOutcome, type MpStats, type PlayerCard } from '@apex/shared';
import type { SaveData } from '../save/saveStore';
import { statsConfig } from './config';

/**
 * The player's multiplayer record (wins, places, points, streaks).
 *
 * Every result is applied to the save at once (so the UI updates right away, even offline) and queued in
 * `save.mp.pending`. With a Firebase API key configured, the player signs in anonymously (a lasting id per browser,
 * no account) and the queue is written to `players/<uid>` one race at a time. The database rules accept only one
 * valid step per write and at most one per 45 s, so a written record can't be made up. Without a key the record
 * stays on this device.
 */

/** local: no online records configured; connecting; online: everything sent; pending: results waiting to be sent; offline: can't reach the database. */
export type StatsSync = 'local' | 'connecting' | 'online' | 'pending' | 'offline';

export interface StatsChange {
  before: MpStats;
  after: MpStats;
  outcome: MpOutcome;
}

const RETRY_MS = 30_000;

export type Fb = {
  db: import('firebase/database').Database;
  api: typeof import('firebase/database');
  /** The auth module and the signed-in Auth (net/account.ts links Google to it). */
  authApi: typeof import('firebase/auth');
  auth: import('firebase/auth').Auth;
  uid: string;
};

class PlayerStats {
  sync: StatsSync = 'local';
  private readonly listeners = new Set<() => void>();
  private started = false;
  private fb: Fb | null = null;
  private flushing = false;
  private retryTimer = 0;
  /** performance.now() of the last accepted write (the rules want STATS_MIN_GAP_MS between results). */
  private lastWrite = -Infinity;
  private readonly ready: Promise<Fb>;
  private resolveReady!: (fb: Fb) => void;

  constructor(private readonly owner: StatsOwner) {
    this.ready = new Promise((r) => (this.resolveReady = r));
  }

  /** The Firebase handles once signed in (starts the sign-in if needed). Waits through retries while offline. */
  firebase(): Promise<Fb> {
    this.start();
    return this.ready;
  }

  /** Another Firebase user is signed in now (Google account picked on this device, or signed out): load their record. */
  async switchUser(uid: string): Promise<void> {
    if (!this.fb) return;
    this.fb.uid = uid;
    this.lastWrite = -Infinity;
    await this.load();
  }

  private get save(): SaveData {
    return this.owner.save;
  }

  private persist(): void {
    this.owner.persist();
  }

  get stats(): MpStats {
    return this.save.mp.stats;
  }

  get uid(): string | null {
    return this.save.mp.uid;
  }

  /** What the room shows of this player: id, record, and profile face (the Google picture only if they picked it). */
  card(): PlayerCard {
    const p = this.save.profile;
    const photo = p.avatar === AVATAR_ACCOUNT ? (this.save.account?.photo ?? null) : null;
    return { uid: this.uid, stats: this.stats, face: { avatar: photo ? p.avatar : p.avatar === AVATAR_ACCOUNT ? 0 : p.avatar, photo, level: levelOf(p.xp).level, title: p.title } };
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Sign in and sync, once per page load. Safe to call often. */
  start(): void {
    if (this.started) return;
    this.started = true;
    if (!statsConfig()) {
      this.sync = 'local';
      return;
    }
    this.sync = 'connecting';
    this.changed();
    void this.connect();
  }

  /** One more online race finished (or left). Returns the record before and after for the results screen. */
  record(outcome: MpOutcome): StatsChange {
    const before = { ...this.save.mp.stats };
    const after = applyOutcome(before, outcome);
    this.save.mp.stats = after;
    this.save.mp.pending.push(outcome);
    this.persist();
    if (this.fb) this.sync = 'pending';
    this.changed();
    void this.flush();
    return { before, after, outcome };
  }

  /** The player renamed themselves: the online record carries the name (for a future leaderboard). */
  rename(): void {
    void this.flush();
  }

  private async connect(): Promise<void> {
    const cfg = statsConfig()!;
    try {
      const [{ initializeApp, getApps }, auth, api] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/database')]);
      // A named app: Trystero's signaling uses the default one with only the database URL.
      const app = getApps().find((a) => a.name === 'apex-stats') ?? initializeApp(cfg, 'apex-stats');
      // The popup resolver lets net/account.ts link a Google account (a retry after a failure reuses the Auth).
      let a: import('firebase/auth').Auth;
      try {
        a = auth.initializeAuth(app, { persistence: [auth.indexedDBLocalPersistence, auth.browserLocalPersistence], popupRedirectResolver: auth.browserPopupRedirectResolver });
      } catch {
        a = auth.getAuth(app);
      }
      await a.authStateReady();
      const user = a.currentUser ?? (await auth.signInAnonymously(a)).user;
      const db = api.getDatabase(app);
      this.fb = { db, api, authApi: auth, auth: a, uid: user.uid };
      this.resolveReady(this.fb);
      await this.load();
    } catch (e) {
      console.warn('Multiplayer: player records offline', e);
      this.sync = 'offline';
      this.changed();
      this.retryLater();
    }
  }

  /** Read the online record and show it with the unsent results applied on top. */
  private async load(): Promise<void> {
    const { db, api, uid } = this.fb!;
    const r = api.ref(db, `players/${uid}`);
    const snap = await api.get(r);
    const mp = this.save.mp;
    if (mp.uid !== uid) {
      // First sign-in on this browser: results played before it are sent from the queue.
      mp.uid = uid;
    }
    let base = cleanStats(snap.val());
    if (!snap.exists() || !base) {
      await api.set(r, { ...EMPTY_STATS, name: this.save.playerName.slice(0, 16) || 'Player', t: api.serverTimestamp() });
      base = { ...EMPTY_STATS };
      this.lastWrite = performance.now();
    }
    mp.stats = mp.pending.reduce(applyOutcome, base);
    this.persist();
    this.sync = mp.pending.length ? 'pending' : 'online';
    this.changed();
    await this.flush();
  }

  /** Send queued results, one race per write, then the name if it changed. */
  private async flush(): Promise<void> {
    if (!this.fb || this.flushing) return;
    this.flushing = true;
    const { db, api, uid } = this.fb;
    const r = api.ref(db, `players/${uid}`);
    const mp = this.save.mp;
    try {
      while (mp.pending.length) {
        const wait = this.lastWrite + STATS_MIN_GAP_MS + 1000 - performance.now();
        if (wait > 0) {
          this.retryLater(wait);
          return;
        }
        const snap = await api.get(r);
        const base = cleanStats(snap.val()) ?? { ...EMPTY_STATS };
        const next = applyOutcome(base, mp.pending[0]!);
        await api.set(r, { ...next, name: this.save.playerName.slice(0, 16) || 'Player', t: api.serverTimestamp() });
        this.lastWrite = performance.now();
        mp.pending.shift();
        mp.stats = mp.pending.reduce(applyOutcome, next);
        this.persist();
      }
      const name = this.save.playerName.slice(0, 16) || 'Player';
      const cur = await api.get(api.child(r, 'name'));
      if (cur.val() !== name) await api.update(r, { name });
      this.sync = 'online';
    } catch (e) {
      // Usually the 45 s rule (results closer together than a race can be), or the network: try again later.
      console.info('Multiplayer: player record not saved yet, retrying', e);
      this.lastWrite = performance.now();
      this.sync = 'pending';
      this.retryLater();
    } finally {
      this.flushing = false;
      this.changed();
    }
  }

  private retryLater(ms = RETRY_MS): void {
    clearTimeout(this.retryTimer);
    this.retryTimer = window.setTimeout(() => {
      if (this.fb) void this.flush();
      else void this.connect();
    }, ms);
  }

  private changed(): void {
    for (const fn of this.listeners) fn();
  }
}

/** The App (or a MenuCtx, which is the App): read live, since a progress reset replaces the save object. */
interface StatsOwner {
  readonly save: SaveData;
  persist(): void;
}

let instance: PlayerStats | null = null;

/** The page's one record store. */
export function playerStats(owner: StatsOwner): PlayerStats {
  instance ??= new PlayerStats(owner);
  return instance;
}

export type { PlayerStats };
