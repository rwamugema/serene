import { Module } from '@nestjs/common';
import { FuneralCaseController } from './funeral-case.controller.js';
import { FuneralCaseService } from './funeral-case.service.js';

@Module({
  controllers: [FuneralCaseController],
  providers: [FuneralCaseService],
})
export class FuneralCaseModule {}
