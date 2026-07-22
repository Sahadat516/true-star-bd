import { Module } from '@nestjs/common';
import { OAuthController } from './presentation/oauth.controller';
import { StartAuthorization } from './application/use-cases/start-authorization.use-case';
import { HandleCallback } from './application/use-cases/handle-callback.use-case';
import { ManageLinks } from './application/use-cases/manage-links.use-case';

@Module({
  controllers: [OAuthController],
  providers: [StartAuthorization, HandleCallback, ManageLinks],
  exports: [ManageLinks],
})
export class OauthModule {}
