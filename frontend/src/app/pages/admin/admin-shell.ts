import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell">
      <aside class="side">
        <span class="eyebrow side__title">Back-office</span>
        <nav aria-label="Administration">
          <a routerLink="/admin" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">
            <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>
            Tableau de bord
          </a>
          <a routerLink="/admin/produits" routerLinkActive="on">
            <svg viewBox="0 0 24 24"><path d="M4 8l8-4 8 4-8 4-8-4Z" /><path d="M4 8v8l8 4 8-4V8" /><path d="M12 12v8" /></svg>
            Produits &amp; stock
          </a>
          <a routerLink="/admin/commandes" routerLinkActive="on">
            <svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></svg>
            Commandes
          </a>
          <a routerLink="/admin/categories" routerLinkActive="on">
            <svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /></svg>
            Catégories
          </a>
        </nav>
        <a routerLink="/" class="side__shop">Voir la boutique ↗</a>
      </aside>
      <section class="content">
        <router-outlet />
      </section>
    </div>
  `,
  styles: `
    .shell { display: grid; grid-template-columns: 240px minmax(0, 1fr); min-height: calc(100dvh - 68px); }
    .side { border-right: 1px solid var(--line-soft); padding: 28px 16px; display: flex; flex-direction: column; gap: 16px; position: sticky; top: 68px; height: calc(100dvh - 68px); }
    .side__title { padding: 0 12px; }
    nav { display: grid; gap: 2px; }
    nav a { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 8px; font-size: 14px; color: var(--ink-2); text-decoration: none; transition: background 140ms, color 140ms; }
    nav a:hover { background: var(--paper-2); color: var(--ink); }
    nav a.on { background: var(--ink); color: var(--paper); }
    svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round; flex: none; }
    .side__shop { margin-top: auto; padding: 0 12px; font-size: 13px; color: var(--ink-3); text-decoration: none; }
    .side__shop:hover { color: var(--ink); }
    .content { padding: 36px clamp(16px, 3.5vw, 48px) 80px; min-width: 0; }
    @media (max-width: 900px) {
      .shell { grid-template-columns: 1fr; }
      .side { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--line-soft); padding: 12px var(--gutter); }
      .side__title, .side__shop { display: none; }
      nav { display: flex; overflow-x: auto; scrollbar-width: none; }
      nav a { white-space: nowrap; }
      .content { padding-top: 28px; }
    }
  `,
})
export class AdminShell {}
