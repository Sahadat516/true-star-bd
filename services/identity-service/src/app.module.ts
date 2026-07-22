import { Module } from '@nestjs/common';
import { TokensModule } from './modules/tokens/tokens.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { SessionsModule } from './modules/sessions/sessions.module';
import { DevicesModule } from './modules/devices/devices.module';
import { RolesModule } from './modules/roles/roles.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { PoliciesModule } from './modules/policies/policies.module';
import { OauthModule } from './modules/oauth/oauth.module';
import { PasskeysModule } from './modules/passkeys/passkeys.module';
import { MfaModule } from './modules/mfa/mfa.module';
import { AuditModule } from './modules/audit/audit.module';
import { RiskModule } from './modules/risk/risk.module';
import { VerificationModule } from './modules/verification/verification.module';
import { RecoveryModule } from './modules/recovery/recovery.module';
import { ProfileModule } from './modules/profile/profile.module';
import { ConsentModule } from './modules/consent/consent.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    TokensModule,
    EventEmitterModule.forRoot(),
    AuthModule,
    UsersModule,
    SessionsModule,
    DevicesModule,
    RolesModule,
    PermissionsModule,
    PoliciesModule,
    OauthModule,
    PasskeysModule,
    MfaModule,
    AuditModule,
    RiskModule,
    VerificationModule,
    RecoveryModule,
    ProfileModule,
    ConsentModule,
    AdminModule
  ],
})
export class AppModule {}
