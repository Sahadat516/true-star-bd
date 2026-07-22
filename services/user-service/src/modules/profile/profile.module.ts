import { Module } from '@nestjs/common';
import { ProfileController } from './presentation/profile.controller';
import { GetProfile } from './application/use-cases/get-profile.use-case';
import { UpdateProfile } from './application/use-cases/update-profile.use-case';
import { CalculateProfileCompletion } from './application/use-cases/calculate-completion.use-case';
import { ManageProfileLifecycle } from './application/use-cases/manage-profile-lifecycle.use-case';

@Module({
  controllers: [ProfileController],
  providers: [
    GetProfile,
    UpdateProfile,
    CalculateProfileCompletion,
    ManageProfileLifecycle
  ],
})
export class ProfileModule {}
