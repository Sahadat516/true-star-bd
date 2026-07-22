import { Module } from '@nestjs/common';
import { PasskeysController } from './presentation/passkeys.controller';
import { RegisterPasskey } from './application/use-cases/register-passkey.use-case';
import { AuthenticatePasskey } from './application/use-cases/authenticate-passkey.use-case';
import { ManagePasskeys } from './application/use-cases/manage-passkeys.use-case';

@Module({
  controllers: [PasskeysController],
  providers: [RegisterPasskey, AuthenticatePasskey, ManagePasskeys],
  exports: [AuthenticatePasskey],
})
export class PasskeysModule {}
