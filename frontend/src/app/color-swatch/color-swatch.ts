import { Component, input } from '@angular/core';

@Component({
  selector: 'app-color-swatch',
  host: { '[style.background]': 'color()', '[title]': 'title()', '[class.selected]': 'selected()' },
  styles: `:host { display: inline-block; width: 24px; height: 24px; border-radius: 3px; vertical-align: middle; } :host(.selected) { outline: 2px solid; }`,
  template: '',
})
export class ColorSwatch {
  readonly color = input.required<string>();
  readonly title = input('');
  readonly selected = input(false);
}
