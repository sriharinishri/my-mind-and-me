import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { sproutSvg } from './sprout-art';

/** Sprout with an optional speech bubble. */
@Component({
  selector: 'app-sprout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sp', '[class.sm]': 'size() === "sm"', '[class.xs]': 'size() === "xs"' },
  template: `
    @if (say()) { <div class="bubble">{{ say() }}</div> }
    <div class="sp-art" [innerHTML]="art()"></div>
  `,
})
export class SproutComponent {
  private san = inject(DomSanitizer);
  pose = input<string>('book');
  say = input<string>('');
  size = input<'lg' | 'sm' | 'xs'>('lg');
  art = computed(() => this.san.bypassSecurityTrustHtml(sproutSvg(this.pose())));
}
