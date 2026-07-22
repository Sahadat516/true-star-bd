import { Module } from '@nestjs/common';
import { PolicyEngine } from './application/engine/policy-engine';

@Module({
  providers: [PolicyEngine],
  exports: [PolicyEngine],
})
export class PoliciesModule {}
