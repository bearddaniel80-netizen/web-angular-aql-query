import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navigation } from './navigation/navigation';
import { navigationConfig } from './navigation/navigation.config';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navigation],
  template: `
    <img class="logo" src="https://bearddaniel80-netizen.github.io/web-assets-lib/logo_640x480.png" alt="AQL logo" width="640" height="480" />
    <app-navigation [model]="nav" />
    <main class="page"><router-outlet /></main>`,
  styles: `.logo { display: block; max-width: 100%; height: auto; margin: 0 auto; }`,
})
export class App {
  protected readonly nav = navigationConfig;
}
