import { Module } from '@nestjs/common';
import { PermissionsController } from './presentation/permissions.controller';
import { ManagePermissions } from './application/use-cases/manage-permissions.use-case';
import { PoliciesModule } from '../policies/policies.module';

@Module({
  imports: [PoliciesModule],
  controllers: [PermissionsController],
  providers: [ManagePermissions],
  exports: [ManagePermissions],
})
export class PermissionsModule {}
