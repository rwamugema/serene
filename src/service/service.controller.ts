import { Controller, Post, Body, Get, Param, Patch } from '@nestjs/common';
import { ServiceService } from './service.service.js';
import { Service } from '../database/entities/service.entity.js';
import { Roles } from '../auth/decorators/role.decorator.js';
import { Role } from '../database/entities/user.entity.js';

@Controller('api/service')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Roles([Role.ADMIN])
  @Post()
  async create(@Body() body: Partial<Service>): Promise<Service> {
    const service = await this.serviceService.create(body);
    return service;
  }

  @Roles([Role.ADMIN, Role.VENDOR, Role.CUSTOMER])
  @Get()
  async findAll(): Promise<Service[]> {
    return await this.serviceService.findAll();
  }

  @Roles([Role.ADMIN, Role.VENDOR, Role.CUSTOMER])
  @Get(':id')
  async findById(@Param('id') id: string): Promise<Service> {
    return await this.serviceService.findById(id);
  }

  @Roles([Role.ADMIN])
  @Patch('activate/:id')
  async activateService(@Param('id') id: string): Promise<Service> {
    return await this.serviceService.activateService(id);
  }

  @Roles([Role.ADMIN])
  @Patch('deactivate/:id')
  async deactivateService(@Param('id') id: string): Promise<Service> {
    return await this.serviceService.deactivateService(id);
  }
}
