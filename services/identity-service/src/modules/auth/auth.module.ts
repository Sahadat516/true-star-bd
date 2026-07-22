import { Module } from '@nestjs/common';
import { AuthController } from './presentation/auth.controller';
import { CredentialController } from './presentation/credential.controller';
import { AuthService } from './application/services/auth.service';
import { Argon2HashProvider } from '../../shared/security/argon2-hash.provider';
import { PasswordPolicy } from './domain/policies/password.policy';
import { ChangePasswordUseCase } from './application/use-cases/change-password.use-case';
import { VerifyPasswordUseCase } from './application/use-cases/verify-password.use-case';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { RegistrationWorkflow } from './application/workflows/registration.workflow';

import { ValidateAuthenticationRequest } from './application/use-cases/validate-authentication-request.use-case';
import { ResolveIdentity } from './application/use-cases/resolve-identity.use-case';
import { EvaluateAccountStatus } from './application/use-cases/evaluate-account-status.use-case';
import { VerifyCredential } from './application/use-cases/verify-credential.use-case';
import { BuildAuthenticationResult } from './application/use-cases/build-authentication-result.use-case';
import { AuthenticateWithPassword } from './application/use-cases/authenticate-with-password.use-case';

import { UsersModule } from '../users/users.module';

import { RiskModule } from '../risk/risk.module';
import { VerificationModule } from '../verification/verification.module';
import { ProfileModule } from '../profile/profile.module';
import { DevicesModule } from '../devices/devices.module';
import { SessionsModule } from '../sessions/sessions.module';

@Module({
  imports: [
    UsersModule,
    RiskModule,
    VerificationModule,
    ProfileModule,
    DevicesModule,
    SessionsModule,
  ],
  controllers: [AuthController, CredentialController],
  providers: [
    AuthService,
    PasswordPolicy,
    ChangePasswordUseCase,
    VerifyPasswordUseCase,
    RegisterUserUseCase,
    RegistrationWorkflow,
    
    ValidateAuthenticationRequest,
    ResolveIdentity,
    EvaluateAccountStatus,
    VerifyCredential,
    BuildAuthenticationResult,
    AuthenticateWithPassword,

    {
      provide: 'IHashProvider',
      useClass: Argon2HashProvider,
    },
  ],
  exports: [AuthService, 'IHashProvider'],
})
export class AuthModule {}
