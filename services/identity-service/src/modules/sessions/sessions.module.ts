import { Module } from '@nestjs/common';
import { SessionsController } from './presentation/sessions.controller';
import { CreateSession } from './application/use-cases/create-session.use-case';
import { RevokeSession } from './application/use-cases/revoke-session.use-case';
import { LogoutSession } from './application/use-cases/logout-session.use-case';

@Module({
  controllers: [SessionsController],
  providers: [CreateSession, RevokeSession, LogoutSession],
  exports: [CreateSession],
})
export class SessionsModule {}
