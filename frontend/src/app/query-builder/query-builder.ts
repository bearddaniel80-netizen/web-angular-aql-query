import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { ColorSwatch } from '../color-swatch/color-swatch';
import { TextDialog } from '../dialogs/text-dialog';
import { QueryResultsView } from '../query-results/query-results';
import type { QueryResults } from '../models';
import { QueryWizard } from './wizard';

const POLL_INTERVAL = 2000;
const MAX_EXECUTION_TIME = 5 * 60 * 1000;
const STATUS = {
  completed: { color: 'green', label: 'Successful' },
  failed: { color: 'red', label: 'Failed' },
  cancelled: { color: 'yellow', label: 'Cancelled' },
  running: { color: '#999', label: 'Running' },
};
type Status = keyof typeof STATUS;
interface Entry { id: string; timestamp: string; query: string; status: Status }

const delay = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const aborted = () => new DOMException('Aborted', 'AbortError');
    if (signal.aborted) return reject(aborted());
    const abort = () => { clearTimeout(timer); reject(aborted()); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, ms);
    signal.addEventListener('abort', abort, { once: true });
  });

@Component({
  selector: 'app-query-builder',
  imports: [FormsModule, DatePipe, MatButtonModule, MatFormFieldModule, MatInputModule, MatTableModule, ColorSwatch, QueryResultsView],
  styles: `tr.mat-mdc-row { cursor: pointer; }`,
  template: `
    <div class="stack">
      <mat-form-field appearance="outline">
        <mat-label>AQL Query</mat-label>
        <textarea matInput rows="6" placeholder="Enter your query..." [ngModel]="query()" (ngModelChange)="query.set($event)" [disabled]="loading()"></textarea>
      </mat-form-field>
      <div class="row">
        <button mat-stroked-button (click)="openWizard()" [disabled]="loading()">Wizard</button>
        <button mat-flat-button (click)="run()" [disabled]="loading() || !query().trim()">{{ loading() ? 'Running...' : 'Run Query' }}</button>
        <button mat-button (click)="cancel()" [disabled]="!loading()">Cancel</button>
      </div>
      @if (status()) { <div class="msg">{{ status() }}</div> }
      @if (error()) { <div class="msg error">{{ error() }}</div> }

      <h3>Query History</h3>
      <div class="row" style="gap: 16px">
        @for (s of legend; track s.label) { <span><app-color-swatch [color]="s.color" [title]="s.label" /> {{ s.label }}</span> }
      </div>
      <table mat-table [dataSource]="history()">
        <ng-container matColumnDef="timestamp"><th mat-header-cell *matHeaderCellDef>Timestamp</th><td mat-cell *matCellDef="let e">{{ e.timestamp | date: 'medium' }}</td></ng-container>
        <ng-container matColumnDef="query">
          <th mat-header-cell *matHeaderCellDef>Query</th>
          <td mat-cell *matCellDef="let e"><a href="#" (click)="full($event, e.query)">{{ e.query.length > 10 ? e.query.slice(0, 10) + '...' : e.query }}</a></td>
        </ng-container>
        <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let e"><app-color-swatch [color]="colorOf(e.status)" [title]="e.status" /></td></ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let e; columns: cols" (click)="query.set(e.query)"></tr>
        <tr class="mat-row" *matNoDataRow><td class="mat-cell" colspan="3">No query history available.</td></tr>
      </table>

      @if (results(); as r) { <app-query-results [data]="r" /> }
    </div>`,
})
export class QueryBuilder {
  private readonly dialog = inject(MatDialog);
  private controller: AbortController | null = null;

  protected readonly cols = ['timestamp', 'query', 'status'];
  protected readonly legend = Object.values(STATUS);

  protected readonly query = signal('');
  protected readonly results = signal<QueryResults | null>(null);
  protected readonly loading = signal(false);
  protected readonly status = signal('');
  protected readonly error = signal('');
  protected readonly history = signal<Entry[]>([]);

  constructor() { inject(DestroyRef).onDestroy(() => this.controller?.abort()); }

  protected colorOf(status: Status): string { return STATUS[status].color; }

  private mark(id: string, status: Status) {
    this.history.update((list) => list.map((e) => (e.id === id ? { ...e, status } : e)));
  }

  protected async run() {
    const query = this.query();
    if (!query.trim() || this.loading()) return;
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const { signal } = controller;
    const id = crypto.randomUUID();
    const started = Date.now();

    this.loading.set(true);
    this.error.set('');
    this.results.set(null);
    this.status.set('Submitting query...');
    this.history.update((list) => [{ id, timestamp: new Date().toISOString(), query, status: 'running' }, ...list]);

    try {
      const post = await fetch(`/api/query/submit/${encodeURIComponent(query)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
      });
      if (!post.ok) throw new Error('Query submission failed');
      const job = await post.json();
      if (!job.jobId) throw new Error('Missing job ID');
      this.status.set(`Query submitted: ${job.jobId}`);

      for (;;) {
        if (Date.now() - started > MAX_EXECUTION_TIME) throw new Error('Query execution timed out');
        await delay(POLL_INTERVAL, signal);
        const response = await fetch(`/api/query/results/${encodeURIComponent(job.jobId)}`, { signal });
        if (!response.ok) throw new Error('Unable to retrieve query results');
        const data = await response.json();
        if (data.status === 'completed') {
          this.results.set({ columns: data.columns ?? [], results: data.results ?? [] });
          this.mark(id, 'completed');
          this.status.set('Query completed successfully.');
          break;
        }
        if (data.status === 'failed') throw new Error(data.error || 'Query failed');
        if (!['pending', 'running', 'queued'].includes(data.status)) throw new Error(`Unknown status: ${data.status}`);
        this.status.set(`Query ${data.status}...`);
      }
    } catch (err) {
      if (signal.aborted) this.mark(id, 'cancelled');
      else {
        this.mark(id, 'failed');
        this.error.set(err instanceof Error ? err.message : String(err));
        this.status.set('Query failed.');
      }
    } finally {
      if (this.controller === controller) {
        this.controller = null;
        this.loading.set(false);
      }
    }
  }

  protected cancel() {
    this.controller?.abort();
    this.controller = null;
    this.loading.set(false);
    this.status.set('Query cancelled.');
  }

  protected full(event: Event, text: string) {
    event.preventDefault();
    event.stopPropagation();
    this.dialog.open(TextDialog, { width: '720px', data: { title: 'Full Query', text } });
  }

  protected openWizard() {
    this.dialog.open(QueryWizard, { width: '860px', maxWidth: '95vw' }).afterClosed().subscribe((q) => { if (q) this.query.set(q); });
  }
}
