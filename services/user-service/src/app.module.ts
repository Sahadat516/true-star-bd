import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { UsersModule } from './modules/users/users.module';
import { ProfileModule } from './modules/profile/profile.module';
import { MediaModule } from './modules/media/media.module';
import { PreferencesModule } from './modules/preferences/preferences.module';
import { ConfigurationModule } from './modules/configuration/configuration.module';
import { LocalizationModule } from './modules/localization/localization.module';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    UsersModule,
    ProfileModule,
    MediaModule,
    PreferencesModule,
    ConfigurationModule,
    LocalizationModule,
  ],
})
export class AppModule {}
