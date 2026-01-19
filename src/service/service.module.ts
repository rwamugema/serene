import { Module } from '@nestjs/common';
import { ServiceController } from './service.controller.js';
import { ServiceService } from './service.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from '../database/entities/service.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Service])],
  controllers: [ServiceController],
  providers: [ServiceService],
})
export class ServiceModule {}
