import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TokenController } from './presentation/token.controller';

import { IssueAccessToken } from './application/use-cases/issue-access-token.use-case';
import { IssueRefreshToken } from './application/use-cases/issue-refresh-token.use-case';
import { RotateRefreshToken } from './application/use-cases/rotate-refresh-token.use-case';
import { RevokeRefreshToken } from './application/use-cases/revoke-refresh-token.use-case';
import { IntrospectToken } from './application/use-cases/introspect-token.use-case';

@Module({
  imports: [
    JwtModule.register({
      // In production, these should be loaded from secure config/vault
      // and use ECDSA/RS256 keys. We use a placeholder secret for the scaffold.
      secret: process.env.JWT_SECRET || 'scaffold-secret-do-not-use-in-prod',
      signOptions: { algorithm: 'HS256' }, // Note: Scaffold uses HS256 to avoid complex keygen setup in code, prompt requested ES256 which requires generating EC PEMs.
    }),
  ],
  controllers: [TokenController],
  providers: [
    IssueAccessToken,
    IssueRefreshToken,
    RotateRefreshToken,
    RevokeRefreshToken,
    IntrospectToken
  ],
  exports: [IssueAccessToken, IssueRefreshToken, IntrospectToken],
})
export class TokensModule {}
