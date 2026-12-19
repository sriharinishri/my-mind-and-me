import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MoodService } from '../../core/services/mood.service';
import { Store } from '../../core/services/store.service';
import { CycleService } from '../../core/services/cycle.service';
import { EventsService } from '../../core/services/events.service';
import { FLOWS, SYMS } from '../../core/data/constants';
import { addDays, daysInMonth, diff, fDM, fLong, fMonth, fShort, pad, parse, shiftMonth, today } from '../../core/util/dates';
import { BindDirective } from '../../shared/bind.directive';
import { HeroComponent } from '../../shared/ui.components';
import { WeightPanelComponent } from '../fitness/weight-panel.component';
import { SizesPanelComponent } from '../fitness/sizes-panel.component';
import { PeriodEditComponent } from './period-edit.component';
import { SPROUT_FOR } from '../../shared/sprout/sprout-art';

type View = 'cal' | 'hist' | 'body';

/** Cycle: calendar with estimates, full period history, and weight / body sizes. */
@Component({
  selector: 'app-cycle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, RouterLink, BindDirective, HeroComponent, WeightPanelComponent, SizesPanelComponent, PeriodEditComponent],
  templateUrl: './cycle.component.html',
})
export class CycleComponent {
  private store = inject(Store);
  private moodSvc = inject(MoodService);
  cycle = inject(CycleService);
  private events = inject(EventsService);
  sp = SPROUT_FOR['cycle'];
  t = today();
  view = signal<View>('cal');
  month = signal(this.t.slice(0, 7));
  sel = signal(this.t);
  editing = signal<string | null>(null);
  views: [View, string][] = [['cal', 'Calendar'], ['hist', 'History'], ['body', 'Weight & body']];
  flows = FLOWS; syms = SYMS;
  fDM = fDM; fLong = fLong; fMonth = fMonth; fShort = fShort; shiftMonth = shiftMonth; addDays = addDays;

  C = computed(() => this.cycle.info());
  today = computed(() => ({ cd: this.cycle.cycleDay(this.t, this.C()), next: this.C().next, inDays: this.C().next ? diff(this.t, this.C().next!) : 0 }));
  cells = computed(() => {
    const m = this.month(), C = this.C(), lead = (parse(m + '-01').getDay() + 6) % 7, docs = this.store.docs();
    const out: any[] = Array(lead).fill(null);
    for (let i = 1; i <= daysInMonth(m); i++) {
      const d = m + '-' + pad(i), mk = this.cycle.mark(d, C), o = docs['d-' + d];
      const has = !!(o && (o.cycleNote || o.cravings || Object.values(o.sym || {}).some(Boolean)));
      const lab = ({ per: 'recorded period day', pp: 'estimated period', fert: 'estimated fertile day', ovu: 'estimated ovulation' } as any)[mk.k || ''] || '';
      out.push({ d, n: i, k: mk.k || '', has, lab });
    }
    return out;
  });

  /* selected day */
  id = computed(() => 'd-' + this.sel());
  o = computed(() => this.store.doc(this.id()));
  selMark = computed(() => this.cycle.mark(this.sel(), this.C()));
  selCd = computed(() => this.cycle.cycleDay(this.sel(), this.C()));
  openPeriod = computed(() => this.C().ps.filter(p => !p.end && p.start <= this.sel()).pop());
  status = computed(() => {
    const m = this.selMark();
    return ({ per: `Period day ${m.n} (recorded)`, pp: 'Period estimated', fert: 'Fertile window (estimate)', ovu: 'Ovulation (estimate)' } as any)[m.k || ''] || (this.selCd() ? 'Cycle day ' + this.selCd() : 'No cycle data');
  });
  mood = computed(() => this.moodSvc.of(this.o().mood));
  selEvents = computed(() => this.events.on(this.sel()));

  /* history */
  hist = computed(() => {
    const C = this.C(), ps = C.ps;
    const rows = ps.map((p, i) => {
      const gap = i ? diff(ps[i - 1].start, p.start) : null;
      return { p, i, gap, len: p.end ? diff(p.start, p.end) + 1 : null, dv: gap != null && C.hasAvg ? gap - C.avg : null };
    }).reverse();
    const gaps = rows.filter(r => r.gap != null).slice(0, 12).reverse(), mx = Math.max(45, ...gaps.map(r => r.gap!));
    return { rows, gaps: gaps.map(r => ({ ...r, w: (r.gap! / mx) * 100, from: ps[r.i - 1].start })), avgPos: (C.avg / mx) * 100 };
  });

  start() { this.cycle.start(this.sel()); }
  end() { this.cycle.end(this.sel()); }
  sinceLast() { return this.C().last ? diff(this.C().last!.start, this.t) : 0; }
}
