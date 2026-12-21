import { Component, input } from '@angular/core';
import { DynamicTable } from '../dynamic-table/dynamic-table';
import type { QueryResults } from '../models';

@Component({
  selector: 'app-query-results',
  imports: [DynamicTable],
  template: `<app-dynamic-table caption="Query Results" [columns]="data().columns" [rows]="data().results" />`,
})
export class QueryResultsView {
  readonly data = input.required<QueryResults>();
}
