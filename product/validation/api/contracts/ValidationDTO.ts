export interface ValidateProductRequest {
  targetId: string;
  payload: any;
  ruleSetData: any;
}

export interface ValidationReportResponse {
  targetId: string;
  isPublishReady: boolean;
  summary: { total: number; passed: number; failed: number; blockers: number; warnings: number };
  results: any[];
}\n