import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OrderStatus, STATUS_LABELS } from '../core/models';

@Component({
  selector: 'app-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="status" [attr.data-s]="status()"><i></i>{{ label() }}</span>`,
  styles: `
    .status {
      display: inline-flex; align-items: center; gap: 7px; font: 500 12px/1 var(--sans);
      padding: 6px 10px 6px 9px; border-radius: 999px; background: var(--paper-2); color: var(--ink-2);
      white-space: nowrap;
    }
    i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    [data-s='PENDING'] { color: var(--warn); background: var(--warn-soft); }
    [data-s='CONFIRMED'] { color: var(--info); background: var(--info-soft); }
    [data-s='SHIPPED'] { color: var(--accent); background: var(--accent-soft); }
    [data-s='DELIVERED'] { color: var(--ok); background: var(--ok-soft); }
    [data-s='CANCELLED'] { color: var(--ink-3); background: var(--paper-2); }
  `,
})
export class StatusBadge {
  readonly status = input.required<OrderStatus>();
  readonly label = computed(() => STATUS_LABELS[this.status()]);
}
