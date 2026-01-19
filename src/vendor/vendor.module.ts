import { Module } from '@nestjs/common';
import { VendorService } from './vendor.service.js';
import { VendorController } from './vendor.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vendor } from '../database/entities/vendor.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Vendor])],
  controllers: [VendorController],
  providers: [VendorService],
})
export class VendorModule {}
