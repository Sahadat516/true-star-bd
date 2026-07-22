import { DashboardPolicy } from './DashboardPolicy';
import { DashboardLayout } from './DashboardLayout';

export class DashboardValidationService {
  static validate(layout: DashboardLayout) {
    DashboardPolicy.validateLayoutIntegrity(layout);
  }
}\n