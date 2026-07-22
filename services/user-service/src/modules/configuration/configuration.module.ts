import { Module } from '@nestjs/common';
import { ConfigurationController } from './presentation/configuration.controller';

@Module({
  controllers: [ConfigurationController]
})
export class ConfigurationModule {}
