import { Component } from '@angular/core';
import { Carousel } from '../carousel/carousel';
import { SYSTEM_MENU } from '../carousel/menu-models';
import { QueryResultsView } from '../query-results/query-results';

@Component({
  selector: 'app-system-source',
  imports: [Carousel, QueryResultsView],
  template: `
    <app-carousel [menuItems]="items">
      <ng-template let-data><app-query-results [data]="data" /></ng-template>
    </app-carousel>`,
})
export class SystemSource {
  protected readonly items = SYSTEM_MENU;
}
