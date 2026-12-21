import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-getting-started',
  imports: [MatProgressSpinnerModule],
  template: `
    @if (error()) { <div class="msg error">{{ error() }}</div> }
    @else if (html()) { <div [innerHTML]="html()"></div> }
    @else { <mat-spinner diameter="32" aria-label="Loading" /> }`,
})
export class GettingStarted {
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly html = signal<SafeHtml | null>(null);
  protected readonly error = signal('');

  constructor() {
    const controller = new AbortController();
    inject(DestroyRef).onDestroy(() => controller.abort());
    fetch('/api/index', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const json = response.headers.get('content-type')?.includes('application/json');
        return json ? String(await response.json()) : response.text();
      })
      // Same trust model as before: the server's HTML is rendered as is.
      .then((text) => this.html.set(this.sanitizer.bypassSecurityTrustHtml(text)))
      .catch((err: unknown) => { if (!controller.signal.aborted) this.error.set(err instanceof Error ? err.message : String(err)); });
  }
}
