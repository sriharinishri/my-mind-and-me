import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { stickerSvg } from './sticker-art';

/** A cute kawaii sticker: <app-sticker name="glass" />. Size comes from CSS (default 40px). */
@Component({
  selector: 'app-sticker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'stk', '[class.tilt]': 'tilt()', '[style.width.px]': 'size()', '[style.height.px]': 'size()' },
  template: `<span [innerHTML]="svg()"></span>`,
})
export class StickerComponent {
  private san = inject(DomSanitizer);
  name = input.required<string>();
  size = input<number | null>(null);
  /** Slightly rotated, like a sticker stuck on paper. */
  tilt = input(false);
  svg = computed(() => this.san.bypassSecurityTrustHtml(stickerSvg(this.name())));
}
