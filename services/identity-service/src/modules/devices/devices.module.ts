import { Module } from '@nestjs/common';
import { DevicesController } from './presentation/devices.controller';
import { RegisterDevice } from './application/use-cases/register-device.use-case';

@Module({
  controllers: [DevicesController],
  providers: [RegisterDevice],
  exports: [RegisterDevice],
})
export class DevicesModule {}
