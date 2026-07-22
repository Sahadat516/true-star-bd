import { Module } from '@nestjs/common';
import { RecoveryController } from './presentation/recovery.controller';
import { RequestRecovery } from './application/use-cases/request-recovery.use-case';
import { VerifyRecovery } from './application/use-cases/verify-recovery.use-case';
import { ResetPassword } from './application/use-cases/reset-password.use-case';

// Bring in dependencies
import { SessionsModule } from '../sessions/sessions.module';
import { AuthModule } from '../auth/auth.module'; // For IHashProvider and PasswordPolicy

@Module({
  imports: [SessionsModule, AuthModule],
  controllers: [RecoveryController],
  providers: [RequestRecovery, VerifyRecovery, ResetPassword],
})
export class RecoveryModule {}
