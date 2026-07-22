import { AdministrationId } from './ValueObjects';

export class CategoryAdministration {
  public futureLocalization: Record<string, any> = {};
  public futureSEO: Record<string, any> = {};
  public futureImportExport: Record<string, any> = {};

  constructor(
    public readonly id: AdministrationId,
    public ownerId: string,
    public internalNotes: string = ''
  ) {}
}\n