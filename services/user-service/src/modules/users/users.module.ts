import { Module } from '@nestjs/common';
import { UsersController } from './presentation/users.controller';
import { CreateUserDomain } from './application/use-cases/create-user.use-case';
import { GetUser } from './application/use-cases/get-user.use-case';
import { ManageUserLifecycle } from './application/use-cases/manage-lifecycle.use-case';
import { IdentityEventHandlerService } from './application/services/identity-event-handler.service';

@Module({
  controllers: [UsersController],
  providers: [
    CreateUserDomain, 
    GetUser, 
    ManageUserLifecycle, 
    IdentityEventHandlerService
  ],
})
export class UsersModule {}
