import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DragZone } from './drag-zone';
import { REQUIRED_STEPS, WIZARD_VIEWS } from './wizard-config';

interface Item { id: string; label: string }
type Raw = string | { id?: string; label?: string; name?: string };

const build = (source: string, fields: Item[], orderBy: Item[]) =>
  [
    fields.length ? `SELECT ${fields.map((i) => i.label).join(', ')}` : '',
    source ? `FROM ${source}` : '',
    orderBy.length ? `ORDER BY ${orderBy.map((i) => i.label).join(', ')}` : '',
  ].filter(Boolean).join('\n');

@Component({
  selector: 'app-query-wizard',
  imports: [MatDialogModule, MatButtonModule, MatChipsModule, MatProgressBarModule, DragZone],
  styles: `.drop { flex: 1; min-height: 160px; padding: 12px; border: 2px dashed var(--mat-sys-outline); border-radius: 8px; } .col { flex: 1; min-width: 240px; }`,
  template: `
    <h2 mat-dialog-title>Query Builder Wizard</h2>
    <mat-dialog-content>
      <div class="stack">
        <pre style="margin: 0; min-height: 60px">{{ preview() }}</pre>
        <mat-progress-bar mode="determinate" [value]="(progress() / required) * 100" />
        <h3 style="margin: 0">{{ view().label }}{{ view().optional ? ' (Optional)' : '' }} ({{ progress() }} / {{ required }})</h3>
        @if (loading()) { <mat-progress-bar mode="indeterminate" /> }
        @if (error()) { <div class="msg error">{{ error() }}</div> }
        <div class="row" style="align-items: stretch">
          <div class="col">
            <b>{{ step() === 0 ? 'Sources' : 'Fields' }}</b>
            <div class="row">@for (item of items(); track item.id) { <app-drag-zone [item]="item" /> }</div>
          </div>
          <div class="drop" (dragover)="$event.preventDefault()" (drop)="drop($event)">
            <b>Selected</b>
            <mat-chip-set>
              @for (item of dropped(); track item.id) {
                <mat-chip (removed)="remove(item.id)">{{ item.label }}<button matChipRemove aria-label="Remove">×</button></mat-chip>
              }
            </mat-chip-set>
            @if (!dropped().length) { <p>Drag items here</p> }
          </div>
        </div>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button (click)="next()" [disabled]="loading() || !dropped().length || step() >= lastStep">Next</button>
      <button mat-flat-button (click)="ref.close(preview())" [disabled]="loading() || (!view().optional && progress() < required)">Finish</button>
    </mat-dialog-actions>`,
})
export class QueryWizard {
  protected readonly ref = inject<MatDialogRef<QueryWizard, string>>(MatDialogRef);
  protected readonly required = REQUIRED_STEPS;
  protected readonly lastStep = WIZARD_VIEWS.length - 1;

  protected readonly step = signal(0);
  protected readonly items = signal<Item[]>([]);
  protected readonly dropped = signal<Item[]>([]);
  protected readonly source = signal('');
  protected readonly fields = signal<Item[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected readonly view = computed(() => WIZARD_VIEWS[this.step()]);
  protected readonly progress = computed(() => Math.min(this.step(), REQUIRED_STEPS));
  protected readonly preview = computed(() =>
    build(this.source(), this.fields(), this.view().id === 'view-3' ? this.dropped() : []));

  constructor() {
    effect((onCleanup) => {
      const step = this.step();
      const source = this.source();
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      untracked(() => void this.load(step, source, controller.signal));
    });
  }

  private async load(step: number, source: string, signal: AbortSignal) {
    this.loading.set(true);
    this.error.set('');
    this.items.set([]);
    this.dropped.set([]);
    try {
      const url = step === 0 ? '/api/system/list' : `/api/system/fields/${encodeURIComponent(source)}`;
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error('Unable to load wizard items');
      const data = await response.json();
      const values: Raw[] = Array.isArray(data) ? data : data.result ?? data.fields ?? data.sources ?? [];
      const list = values.map((v) => {
        if (typeof v === 'string') return { id: v, label: v };
        const label = String(v.label ?? v.name ?? v.id);
        return { id: String(v.id ?? label), label };
      });
      this.items.set(WIZARD_VIEWS[step].id === 'view-2' ? [{ id: '*', label: '*' }, ...list] : list);
    } catch (err) {
      if (!signal.aborted) this.error.set(err instanceof Error ? err.message : String(err));
    } finally {
      if (!signal.aborted) this.loading.set(false);
    }
  }

  private problem(item: Item): string {
    const id = this.view().id;
    const dropped = this.dropped();
    if (id === 'view-1' && dropped.length) return 'Only one source can be selected.';
    if (id === 'view-2' && item.id === '*' && dropped.length) return 'You cannot select * with other fields.';
    if (id === 'view-2' && dropped.some((d) => d.id === '*')) return 'Remove * before selecting named fields.';
    if (id === 'view-3' && item.id === '*') return '* is not allowed in ORDER BY.';
    return '';
  }

  protected drop(event: DragEvent) {
    event.preventDefault();
    try {
      const item = JSON.parse(event.dataTransfer?.getData('application/json') ?? '') as Item;
      if (this.dropped().some((d) => d.id === item.id)) return;
      const message = this.problem(item);
      this.error.set(message);
      if (!message) this.dropped.update((list) => [...list, item]);
    } catch {
      this.error.set('Invalid drag-and-drop item.');
    }
  }

  protected remove(id: string) { this.dropped.update((list) => list.filter((d) => d.id !== id)); }

  protected next() {
    if (this.view().id === 'view-1') this.source.set(this.dropped()[0].label);
    if (this.view().id === 'view-2') this.fields.set(this.dropped());
    this.step.update((s) => s + 1);
  }
}
