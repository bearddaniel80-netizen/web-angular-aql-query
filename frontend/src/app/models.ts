export interface Column { key: string; label?: string; type?: 'date' | 'boolean' | 'number' | 'string' }
export type Row = Record<string, unknown>;
export interface QueryResults { columns: Column[]; results: Row[] }
