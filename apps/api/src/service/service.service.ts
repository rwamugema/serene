import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';

@Injectable()
export class ServiceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(body: { name: string; description?: string }) {
    if (!body || !body.name) {
      throw new BadRequestException('Service name is required');
    }
    return this.prisma.service.create({ data: body });
  }

  async findAll() {
    return this.prisma.service.findMany();
  }

  async findById(id: string) {
    if (!id) throw new BadRequestException('Service ID is required');
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: { products: { where: { status: 'APPROVED' } } },
    });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async activateService(id: string) {
    if (!id) throw new BadRequestException('Service ID is required');
    const service = await this.prisma.service.findUnique({ where: { id } });
    if (!service) throw new NotFoundException('Service not found');
    return this.prisma.service.update({
      where: { id },
      data: { isActive: true },
    });
  }

  async deactivateService(id: string) {
    if (!id) throw new BadRequestException('Service ID is required');
    const service = await this.prisma.service.findUnique({ where: { id } });
    if (!service) throw new NotFoundException('Service not found');
    return this.prisma.service.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
