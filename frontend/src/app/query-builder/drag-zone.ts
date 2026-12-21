import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-drag-zone',
  imports: [MatButtonModule],
  template: `<button mat-stroked-button draggable="true" style="cursor: grab" (dragstart)="start($event)">{{ item().label }}</button>`,
})
export class DragZone {
  readonly item = input.required<{ id: string; label: string }>();
  protected start(event: DragEvent) {
    event.dataTransfer?.setData('application/json', JSON.stringify(this.item()));
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
  }
}
