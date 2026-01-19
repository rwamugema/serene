import { Controller, Post, Body } from '@nestjs/common';
import { VendorService } from './vendor.service.js';
import { Vendor } from '../database/entities/vendor.entity.js';
import { Roles } from '../auth/decorators/role.decorator.js';
import { Role } from '../database/entities/user.entity.js';

@Controller('api/vendor')
export class VendorController {
  constructor(private readonly vendorService: VendorService) {}

  @Roles([Role.VENDOR])
  @Post()
  create(@Body() createVendorDto: Partial<Vendor>) {
    return this.vendorService.create(createVendorDto);
  }
}
