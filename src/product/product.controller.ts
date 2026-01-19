import { Controller, Post, Body, Get, Param, Patch, Req } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { Product } from '../database/entities/product.entity.js';
import { Roles } from '../auth/decorators/role.decorator.js';
import { Role, User } from '../database/entities/user.entity.js';
import type { Request } from 'express';

@Controller('api/product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Roles([Role.VENDOR])
  @Post()
  create(@Body() createProductDto: Partial<Product>): Promise<Product> {
    return this.productService.create(createProductDto);
  }

  @Roles([Role.VENDOR, Role.CUSTOMER, Role.ADMIN])
  @Get()
  findAll(@Req() request: Request): Promise<Product[]> {
    return this.productService.findAll(request['user'] as User);
  }

  @Roles([Role.VENDOR, Role.CUSTOMER, Role.ADMIN])
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findById(id);
  }

  @Roles([Role.VENDOR])
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductDto: Partial<Product>) {
    return this.productService.update(id, updateProductDto);
  }

  @Roles([Role.VENDOR, Role.CUSTOMER, Role.ADMIN])
  @Get('service/:id')
  findByServiceId(@Param('id') id: string) {
    return this.productService.findByServiceId(id);
  }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.productService.remove(+id);
  // }
}
