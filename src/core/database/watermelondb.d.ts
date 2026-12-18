/** @format */
/**
 * Ambient type declarations for WatermelonDB.
 *
 * `@nozbe/watermelondb` is installed in Phase 2; these declarations keep the
 * v1 schema strongly typed in the meantime using the real WatermelonDB schema
 * builder API (`appSchema` + `tableSchema`).
 */
declare module '@nozbe/watermelondb' {
  export type ColumnType = 'string' | 'number' | 'boolean';

  export interface ColumnSchema {
    name: string;
    type: ColumnType;
    isIndexed?: boolean;
    isOptional?: boolean;
    default?: string | number | boolean;
  }

  export interface TableSchema {
    name: string;
    columns: ColumnSchema[];
  }

  export interface AppSchema {
    version: number;
    tables: TableSchema[];
  }

  export interface TableSchemaOptions {
    name: string;
    columns: ColumnSchema[];
  }

  export interface AppSchemaOptions {
    version: number;
    tables: TableSchema[];
  }

  export function tableSchema(options: TableSchemaOptions): TableSchema;
  export function appSchema(options: AppSchemaOptions): AppSchema;
}
