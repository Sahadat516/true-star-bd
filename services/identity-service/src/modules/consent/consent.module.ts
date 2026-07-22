import { Module } from '@nestjs/common';
import { ConsentController } from './presentation/consent.controller';
import { ConsentService } from './application/services/consent.service';

@Module({
  controllers: [ConsentController],
  providers: [ConsentService],
  exports: [ConsentService],
})
export class ConsentModule {}
