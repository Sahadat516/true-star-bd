import { Module } from '@nestjs/common';
import { MfaController } from './presentation/mfa.controller';
import { EnrollMfa } from './application/use-cases/enroll-mfa.use-case';
import { VerifyMfa } from './application/use-cases/verify-mfa.use-case';
import { DisableMfa } from './application/use-cases/disable-mfa.use-case';
import { GenerateRecoveryCodes } from './application/use-cases/generate-recovery-codes.use-case';

@Module({
  controllers: [MfaController],
  providers: [EnrollMfa, VerifyMfa, DisableMfa, GenerateRecoveryCodes],
  exports: [VerifyMfa],
})
export class MfaModule {}
