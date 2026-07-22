import { Module } from '@nestjs/common';
import { VerificationController } from './presentation/verification.controller';
import { VerificationWorkflow } from './application/workflows/verification.workflow';
import { TokenService } from './domain/services/token.service';

@Module({
  controllers: [VerificationController],
  providers: [VerificationWorkflow, TokenService],
  exports: [VerificationWorkflow],
})
export class VerificationModule {}
