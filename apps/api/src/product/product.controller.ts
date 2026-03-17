import { Controller, Post, Body, Get, Param, Patch, Req } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { Roles } from '../auth/decorators/role.decorator.js';
import { Role } from '../common/types.js';
import type { Request } from 'express';
import { Public } from '../auth/decorators/decorator.js';

@Controller('api/product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Roles([Role.VENDOR])
  @Post()
  create(@Body() body: any, @Req() req: Request) {
    const user = req['user'] as { id: string };
    return this.productService.create(body, user.id);
  }

  @Public()
  @Get('public')
  async publicFindAll() {
    return this.productService.publicFindAll();
  }

  @Roles([Role.ADMIN])
  @Get('admin/pending')
  async findPendingProducts() {
    return this.productService.findPendingProducts();
  }

  @Roles([Role.ADMIN])
  @Patch('admin/:id/approve')
  async approveProduct(@Param('id') id: string) {
    return this.productService.approveProduct(id);
  }

  @Roles([Role.ADMIN])
  @Patch('admin/:id/reject')
  async rejectProduct(
    @Param('id') id: string,
    @Body() body: { reason: string },
  ) {
    return this.productService.rejectProduct(id, body.reason);
  }

  @Roles([Role.ADMIN])
  @Patch('admin/:id/deactivate')
  async deactivateProduct(@Param('id') id: string) {
    return this.productService.deactivateProduct(id);
  }

  @Roles([Role.VENDOR, Role.CUSTOMER, Role.ADMIN])
  @Get()
  findAll(@Req() request: Request) {
    return this.productService.findAll(
      request['user'] as { id: string; role: Role },
    );
  }

  @Roles([Role.VENDOR, Role.CUSTOMER, Role.ADMIN])
  @Get('service/:serviceId')
  findByServiceId(@Param('serviceId') serviceId: string) {
    return this.productService.findByServiceId(serviceId);
  }

  @Roles([Role.VENDOR, Role.CUSTOMER, Role.ADMIN])
  @Get(':id')
  findOne(@Param('id') id: string, @Req() request: Request) {
    return this.productService.findById(
      request['user'] as { id: string; role: Role },
      id,
    );
  }

  @Roles([Role.VENDOR])
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Req() req: Request) {
    const user = req['user'] as { id: string };
    return this.productService.update(id, body, user.id);
  }

  @Roles([Role.VENDOR])
  @Patch(':id/disable')
  disableProduct(@Param('id') id: string, @Req() req: Request) {
    const user = req['user'] as { id: string };
    return this.productService.disableProduct(id, user.id);
  }

  @Roles([Role.VENDOR])
  @Patch(':id/enable')
  enableProduct(@Param('id') id: string, @Req() req: Request) {
    const user = req['user'] as { id: string };
    return this.productService.enableProduct(id, user.id);
  }

  @Public()
  @Get('public/:id')
  async publicFindById(@Param('id') id: string) {
    return this.productService.findByIdPublic(id);
  }
}
