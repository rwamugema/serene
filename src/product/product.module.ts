import { Module } from '@nestjs/common';
import { ProductController } from './product.controller.js';
import { ProductService } from './product.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../database/entities/product.entity.js';
import { Vendor } from '../database/entities/vendor.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Vendor])],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}
