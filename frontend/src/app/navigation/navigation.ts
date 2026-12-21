import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import type { NavItem, NavModel } from './navigation.config';

@Component({
  selector: 'app-navigation',
  imports: [MatToolbarModule, MatButtonModule, MatMenuModule, RouterLink, RouterLinkActive],
  styles: `.active { border-bottom: 2px solid currentColor; border-radius: 0; }`,
  template: `
    <mat-toolbar color="primary" role="navigation" [attr.aria-label]="model().label ?? 'Main navigation'">
    <a routerLink="/" class="brand"><img src="https://bearddaniel80-netizen.github.io/web-assets-lib/logo_640x480.png" alt="AQL logo" height="32"></a>
      @for (item of visible(model().items); track item.id) {
        @if (item.children?.length) {
          <button matButton [matMenuTriggerFor]="menu">{{ item.label }} ▾</button>
          <mat-menu #menu="matMenu">
            @for (e of flatten([item]); track e.item.id) {
              <a mat-menu-item [routerLink]="e.item.href ?? ''" [disabled]="!!e.item.disabled" [style.padding-left.px]="16 + e.depth * 16">{{ e.item.label }}</a>
            }
          </mat-menu>
        } @else {
          <a matButton [routerLink]="item.href ?? ''" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: item.href === '/' }" [disabled]="!!item.disabled">{{ item.label }}</a>
        }
      }
    </mat-toolbar>`,
})
export class Navigation {
  readonly model = input.required<NavModel>();
  visible(items: NavItem[] = []): NavItem[] { return items.filter((i) => i.visible !== false); }
  flatten(items: NavItem[] = [], depth = 0): { item: NavItem; depth: number }[] {
    return this.visible(items).flatMap((item) => [{ item, depth }, ...this.flatten(item.children, depth + 1)]);
  }
}
