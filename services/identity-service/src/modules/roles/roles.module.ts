import { Module } from '@nestjs/common';
import { RolesController } from './presentation/roles.controller';
import { ManageRoles } from './application/use-cases/manage-roles.use-case';

@Module({
  controllers: [RolesController],
  providers: [ManageRoles],
  exports: [ManageRoles],
})
export class RolesModule {}
