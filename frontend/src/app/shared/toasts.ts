import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toasts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toasts" role="status" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <button type="button" class="toast" [attr.data-kind]="t.kind" (click)="toast.dismiss(t.id)">
          <span class="dot"></span>{{ t.text }}
        </button>
      }
    </div>
  `,
  styles: `
    .toasts { position: fixed; z-index: 100; right: 20px; bottom: 20px; display: grid; gap: 8px; max-width: min(380px, calc(100vw - 32px)); }
    .toast {
      display: flex; gap: 10px; align-items: baseline; text-align: left; border: 0; cursor: pointer;
      background: var(--ink); color: var(--paper); font: 400 14px/1.45 var(--sans);
      padding: 13px 16px; border-radius: var(--radius-md); box-shadow: 0 12px 32px -12px rgba(0,0,0,.4);
      animation: rise 260ms cubic-bezier(.2,.7,.2,1);
    }
    .dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--paper); transform: translateY(-1px); }
    [data-kind='success'] .dot { background: #8FC79B; }
    [data-kind='error'] .dot { background: #F08A6C; }
    @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
  `,
})
export class Toasts {
  protected toast = inject(ToastService);
}
