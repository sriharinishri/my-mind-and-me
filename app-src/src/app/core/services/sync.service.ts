import { Injectable, effect, inject, signal } from '@angular/core';
import type { Firestore, Unsubscribe } from 'firebase/firestore';
import { AuthService } from './auth.service';
import { Store } from './store.service';

/** One diary entry in the cloud: users/{uid}/docs/{id}. The value is kept as JSON text. */
interface CloudDoc { j?: string; u: number; del?: boolean }

const BATCH = 400;   // Firestore allows 500 writes per batch

/**
 * Keeps this device and the cloud (Firestore) in step while signed in.
 * - Every entry is one cloud document; the copy changed most recently wins.
 * - Changes made offline are queued and sent when the internet is back.
 * - Changes from another phone or laptop appear here live.
 */
@Injectable({ providedIn: 'root' })
export class SyncService {
  private auth = inject(AuthService);
  private store = inject(Store);
  private db: Firestore | null = null;
  private fs: typeof import('firebase/firestore') | null = null;

  /** Shown in Settings and at the bottom of each page. */
  readonly status = signal('');
  private uid: string | null = null;
  private stop: Unsubscribe | null = null;
  private pending = new Set<string>();
  private timer: any;
  private firstLoad = true;

  constructor() {
    this.store.onLocalChange(id => { if (this.uid) { this.pending.add(id); this.flushSoon(); } });
    effect(() => { const u = this.auth.user(); this.connect(u?.uid ?? null); });
    addEventListener('online', () => this.uid && this.flushSoon());
    addEventListener('offline', () => this.uid && this.status.set('Offline · will sync when back online'));
  }

  /** Loads the database code the first time it is needed. Offline copies are kept on the device. */
  private async database(): Promise<Firestore | null> {
    if (this.db) return this.db;
    const app = await this.auth.app;
    if (!app) return null;
    this.fs = await import('firebase/firestore');
    this.db = this.fs.initializeFirestore(app, { localCache: this.fs.persistentLocalCache({ tabManager: this.fs.persistentMultipleTabManager() }) });
    return this.db;
  }

  private async connect(uid: string | null) {
    if (uid === this.uid) return;
    this.stop?.(); this.stop = null; this.uid = uid; this.pending.clear(); this.firstLoad = true;
    if (!uid) { this.status.set(''); return; }
    this.status.set('Syncing…');
    const db = await this.database();
    if (!db || this.uid !== uid) return;
    const { collection, onSnapshot } = this.fs!;
    this.stop = onSnapshot(collection(db, 'users', uid, 'docs'), snap => {
      const remote = new Map<string, number>();
      for (const d of snap.docs) {
        const c = d.data() as CloudDoc, id = decodeId(d.id);
        remote.set(id, c.u || 0);
        if ((c.u || 0) > this.store.stamp(id)) this.store.applyRemote(id, c.del ? null : safeParse(c.j), c.u);
      }
      if (this.firstLoad) {
        // First time on this device: send up everything that is newer here or not in the cloud yet.
        this.firstLoad = false;
        for (const id of this.store.knownIds()) if (!remote.has(id) || this.store.stamp(id) > (remote.get(id) || 0)) this.pending.add(id);
        this.flushSoon(0);
      }
      if (!this.pending.size) this.status.set(snap.metadata.fromCache && !navigator.onLine ? 'Offline · will sync when back online' : 'Synced to your account');
    }, () => this.status.set('Could not reach your account. Your entries are still saved on this device.'));
  }

  private flushSoon(ms = 800) {
    clearTimeout(this.timer);
    if (this.pending.size) this.status.set('Syncing…');
    this.timer = setTimeout(() => this.flush(), ms);
  }

  private async flush() {
    if (!this.uid || !this.db || !this.fs || !this.pending.size) return;
    const { doc, writeBatch } = this.fs;
    const ids = [...this.pending]; this.pending.clear();
    try {
      for (let i = 0; i < ids.length; i += BATCH) {
        const b = writeBatch(this.db);
        for (const id of ids.slice(i, i + BATCH)) {
          const v = this.store.get(id), u = this.store.stamp(id) || Date.now();
          const ref = doc(this.db, 'users', this.uid, 'docs', encodeId(id));
          b.set(ref, v === undefined ? { del: true, u } as CloudDoc : { j: JSON.stringify(v), u } as CloudDoc);
        }
        await b.commit();
      }
      if (!this.pending.size) this.status.set(navigator.onLine ? 'Synced to your account' : 'Offline · will sync when back online');
    } catch {
      ids.forEach(id => this.pending.add(id));
      this.status.set('Not synced yet · will try again');
      clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 15000);
    }
  }
}

/** Firestore ids cannot contain "/". */
const encodeId = (id: string) => id.replace(/%/g, '%25').replace(/\//g, '%2F');
const decodeId = (id: string) => id.replace(/%2F/g, '/').replace(/%25/g, '%');
function safeParse(j?: string) { try { return j ? JSON.parse(j) : {}; } catch { return {}; } }
