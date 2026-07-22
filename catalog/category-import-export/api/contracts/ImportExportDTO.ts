export interface CreateImportJobRequest {
  sourceUri: string;
  isDryRun: boolean;
  mappingProfile: any;
}

export interface CreateExportJobRequest {
  destinationUri: string;
  filters: any;
  mappingProfile: any;
}

export interface JobResponse {
  id: string;
  type: string;
  status: string;
  details: any;
  validationReport: any;
  version: number;
}\n