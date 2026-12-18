import { Injectable, computed, inject, signal } from '@angular/core';
import { Store } from './store.service';
import { AppEvent } from '../data/models';
import { EventType } from '../data/constants';
import { addDays, diff, fShort, today } from '../util/dates';

export const evType = (e: AppEvent): EventType => (e.cat === 'Birthday' || e.cat === 'Anniversary' ? 'bd' : e.cat === 'Shoot' ? 'sh' : 'ev');

export interface DueReminder { key: string; e: AppEvent & { id: string }; on: string; days: number }

/** Events, birthdays and their reminders. */
@Injectable({ providedIn: 'root' })
export class EventsService {
  private store = inject(Store);
  readonly all = computed(() => this.store.rows<AppEvent>('e-').filter(e => e.date));
  readonly notifyState = signal(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);

  /** Next date this event happens (yearly events repeat). */
  nextOcc(e: AppEvent) {
    if (!e.yearly) return e.date;
    const t = today();
    let n = t.slice(0, 4) + e.date.slice(4);
    if (n < t) n = +t.slice(0, 4) + 1 + e.date.slice(4);
    return n;
  }
  on(d: string) { return this.all().filter(e => e.date === d || (e.yearly && e.date.slice(5) === d.slice(5) && d >= e.date)); }
  upcoming(limit = 99) {
    const t = today();
    return this.all().map(e => ({ ...e, n: this.nextOcc(e) })).filter(x => x.n >= t).sort((a, b) => a.n.localeCompare(b.n)).slice(0, limit);
  }

  /** Reminders that should show now: from "remind days before" up to the event day. */
  readonly due = computed<DueReminder[]>(() => {
    const t = today(), dis = this.store.settings().dismissed || {};
    return this.all().filter(e => e.remind !== undefined && e.remind !== '').map(e => {
      const on = this.nextOcc(e), days = diff(t, on);
      return { key: e.id + '@' + on, e, on, days };
    }).filter(r => r.days >= 0 && r.days <= +r.e.remind! && !dis[r.key]).sort((a, b) => a.days - b.days);
  });
  dismiss(key: string) { this.store.editSettings(s => (s.dismissed ||= {})[key] = true); }
  label(r: DueReminder) { return r.days === 0 ? 'Today' : r.days === 1 ? 'Tomorrow' : `In ${r.days} days · ${fShort(r.on)}`; }

  async askNotifications() {
    if (typeof Notification === 'undefined') return;
    this.notifyState.set(await Notification.requestPermission());
    this.notifyDue();
  }
  /** While the app is open, show each due reminder once a day as a phone/computer notification. */
  notifyDue() {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const key = 'mmm-notified-' + today();
    const done: string[] = JSON.parse(localStorage.getItem(key) || '[]');
    for (const r of this.due()) {
      if (done.includes(r.key)) continue;
      const body = `${r.e.cat || 'Event'} · ${this.label(r)}${r.e.time ? ' · ' + r.e.time : ''}`;
      navigator.serviceWorker?.getRegistration().then(reg => { if (reg) reg.showNotification(r.e.title, { body, icon: "icon.svg" }); else new Notification(r.e.title, { body }); })
        .catch(() => new Notification(r.e.title, { body }));
      done.push(r.key);
    }
    localStorage.setItem(key, JSON.stringify(done));
    localStorage.removeItem('mmm-notified-' + addDays(today(), -1));
  }
}
