import { ImportExportAggregate } from '../domain/ImportExportAggregate';

export interface ImportExportRepository {
  findById(id: string): Promise<ImportExportAggregate | null>;
  save(aggregate: ImportExportAggregate): Promise<void>;
}\n