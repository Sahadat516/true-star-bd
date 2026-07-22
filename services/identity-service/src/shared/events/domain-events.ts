export class RegistrationStartedEvent {
  constructor(public readonly correlationId: string, public readonly email: string) {}
}

export class IdentityCreatedEvent {
  constructor(public readonly correlationId: string, public readonly identityId: string) {}
}

export class CredentialCreatedEvent {
  constructor(public readonly correlationId: string, public readonly credentialId: string) {}
}

export class UserCreatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly email: string) {}
}

export class VerificationRequestedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly email: string) {}
}

export class RegistrationCompletedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}

export class AuditLoggedEvent {
  constructor(public readonly correlationId: string, public readonly action: string, public readonly status: string) {}
}


export class VerificationSentEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string) {}
}
export class VerificationCompletedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly target: string) {}
}
export class VerificationExpiredEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string) {}
}
export class VerificationFailedEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string, public readonly reason: string) {}
}


export class AuthenticationStartedEvent {
  constructor(public readonly correlationId: string, public readonly email: string) {}
}
export class AuthenticationSucceededEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}
export class AuthenticationFailedEvent {
  constructor(public readonly correlationId: string, public readonly email: string, public readonly reason: string) {}
}
export class AuthenticationRejectedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly reason: string) {}
}
export class CredentialVerifiedEvent {
  constructor(public readonly correlationId: string, public readonly credentialId: string) {}
}
export class CredentialRejectedEvent {
  constructor(public readonly correlationId: string, public readonly credentialId: string) {}
}


export class TokenIssuedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly jti: string) {}
}
export class TokenValidatedEvent {
  constructor(public readonly correlationId: string, public readonly jti: string) {}
}
export class TokenRotatedEvent {
  constructor(public readonly correlationId: string, public readonly oldJti: string, public readonly newJti: string) {}
}
export class TokenRevokedEvent {
  constructor(public readonly correlationId: string, public readonly jti: string) {}
}
export class RefreshReplayDetectedEvent {
  constructor(public readonly correlationId: string, public readonly familyId: string, public readonly userId: string) {}
}
export class TokenExpiredEvent {
  constructor(public readonly correlationId: string, public readonly jti: string) {}
}


export class SessionCreatedEvent {
  constructor(public readonly correlationId: string, public readonly sessionId: string, public readonly userId: string) {}
}
export class SessionRevokedEvent {
  constructor(public readonly correlationId: string, public readonly sessionId: string) {}
}
export class SessionLoggedOutEvent {
  constructor(public readonly correlationId: string, public readonly sessionId: string) {}
}
export class SessionExpiredEvent {
  constructor(public readonly correlationId: string, public readonly sessionId: string) {}
}
export class DeviceRegisteredEvent {
  constructor(public readonly correlationId: string, public readonly deviceId: string, public readonly userId: string) {}
}
export class DeviceRecognizedEvent {
  constructor(public readonly correlationId: string, public readonly deviceId: string) {}
}
export class DeviceRemovedEvent {
  constructor(public readonly correlationId: string, public readonly deviceId: string) {}
}


export class RecoveryRequestedEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string, public readonly userId: string, public readonly type: string) {}
}
export class RecoveryEmailSentEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string) {}
}
export class RecoveryVerifiedEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string) {}
}
export class PasswordResetCompletedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string) {}
}
export class RecoveryExpiredEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string) {}
}
export class RecoveryRejectedEvent {
  constructor(public readonly correlationId: string, public readonly requestId: string, public readonly reason: string) {}
}


export class MfaEnrollmentStartedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly methodId: string) {}
}
export class MfaEnabledEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly methodId: string) {}
}
export class MfaDisabledEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly methodId: string) {}
}
export class MfaVerifiedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly methodId: string) {}
}
export class RecoveryCodesGeneratedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly batchId: string) {}
}


export class PasskeyRegistrationStartedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly challengeId: string) {}
}
export class PasskeyRegisteredEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly credentialId: string) {}
}
export class PasskeyAuthenticationStartedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly challengeId: string) {}
}
export class PasskeyAuthenticatedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly credentialId: string) {}
}
export class PasskeyAuthenticationFailedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly reason: string) {}
}
export class PasskeyDeletedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly passkeyId: string) {}
}
export class PasskeyRenamedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly passkeyId: string) {}
}
export class CredentialCompromisedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly credentialId: string, public readonly reason: string) {}
}


export class OAuthAuthorizationStartedEvent {
  constructor(public readonly correlationId: string, public readonly provider: string) {}
}
export class ExternalIdentityLinkedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly provider: string) {}
}
export class ExternalIdentityUnlinkedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly provider: string) {}
}
export class ProviderLoginSucceededEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly provider: string) {}
}
export class ProviderLoginFailedEvent {
  constructor(public readonly correlationId: string, public readonly provider: string, public readonly reason: string) {}
}


export class RoleCreatedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string) {}
}
export class RoleUpdatedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string) {}
}
export class RoleDeletedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string) {}
}
export class PermissionGrantedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string, public readonly permissionId: string) {}
}
export class PermissionRevokedEvent {
  constructor(public readonly correlationId: string, public readonly roleId: string, public readonly permissionId: string) {}
}
export class AuthorizationSucceededEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly resource: string, public readonly action: string) {}
}
export class AuthorizationDeniedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string, public readonly resource: string, public readonly action: string, public readonly reason: string) {}
}


export class RiskAssessmentStartedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string | undefined, public readonly context: any) {}
}
export class RiskAssessmentCompletedEvent {
  constructor(public readonly correlationId: string, public readonly assessmentId: string, public readonly action: string, public readonly score: number) {}
}
export class RiskPolicyUpdatedEvent {
  constructor(public readonly correlationId: string, public readonly policyId: string) {}
}
export class RiskChallengeRequiredEvent {
  constructor(public readonly correlationId: string, public readonly userId: string | undefined, public readonly reasons: string[]) {}
}
export class RiskDeniedEvent {
  constructor(public readonly correlationId: string, public readonly userId: string | undefined, public readonly reasons: string[]) {}
}


export class AuditRecordedEvent {
  constructor(public readonly correlationId: string, public readonly auditId: string) {}
}
export class CompliancePolicyCreatedEvent {
  constructor(public readonly correlationId: string, public readonly policyId: string) {}
}
export class CompliancePolicyUpdatedEvent {
  constructor(public readonly correlationId: string, public readonly policyId: string) {}
}
export class RetentionTriggeredEvent {
  constructor(public readonly correlationId: string, public readonly category: string, public readonly rowsPurged: number) {}
}
export class LegalHoldAppliedEvent {
  constructor(public readonly correlationId: string, public readonly holdId: string, public readonly userId: string) {}
}
export class GovernanceActionExecutedEvent {
  constructor(public readonly correlationId: string, public readonly action: string) {}
}
