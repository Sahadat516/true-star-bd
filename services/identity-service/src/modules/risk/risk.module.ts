import { Module } from '@nestjs/common';
import { RiskController } from './presentation/risk.controller';
import { RiskEngine } from './application/engine/risk-engine';
import { ManageRiskPolicies } from './application/use-cases/manage-risk-policies.use-case';

@Module({
  controllers: [RiskController],
  providers: [RiskEngine, ManageRiskPolicies],
  exports: [RiskEngine],
})
export class RiskModule {}
