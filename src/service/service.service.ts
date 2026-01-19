import { BadRequestException, Injectable } from '@nestjs/common';
import { Service } from '../database/entities/service.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(Service) private serviceRepository: Repository<Service>,
  ) {}
  async create(body: Partial<Service>): Promise<Service> {
    if (!body || Object.keys(body).length === 0) {
      throw new BadRequestException('Service data is required');
    }
    const service = this.serviceRepository.create(body);
    return this.serviceRepository.save(service);
  }

  async findAll(): Promise<Service[]> {
    return this.serviceRepository.find();
  }

  async findById(id: string): Promise<Service> {
    if (!id) {
      throw new BadRequestException('Service ID is required');
    }
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: ['products'],
    });
    if (!service) {
      throw new BadRequestException('Service not found');
    }
    return service;
  }

  async activateService(id: string): Promise<Service> {
    if (!id) {
      throw new BadRequestException('Service ID is required');
    }
    const service = await this.findById(id);
    service.isActive = true;
    return this.serviceRepository.save(service);
  }

  async deactivateService(id: string): Promise<Service> {
    if (!id) {
      throw new BadRequestException('Service ID is required');
    }
    const service = await this.findById(id);
    service.isActive = false;
    return this.serviceRepository.save(service);
  }
}
