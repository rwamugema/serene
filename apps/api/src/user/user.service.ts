import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { UserStatus } from '../common/types.js';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findPendingVendors() {
    return this.prisma.user.findMany({
      where: { role: 'VENDOR', status: UserStatus.PENDING },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        vendor: {
          select: {
            id: true,
            businessName: true,
            address: true,
            description: true,
            serviceCategories: true,
          },
        },
      },
    });
  }

  async approveVendor(id: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.APPROVED },
    });
    return { message: 'Vendor approved successfully' };
  }

  async rejectVendor(
    id: string,
    reason?: string,
  ): Promise<{ message: string; reason?: string }> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.REJECTED },
    });
    return { message: 'Vendor rejected', reason };
  }

  async suspendVendor(id: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.SUSPENDED },
    });
    return { message: 'Vendor suspended successfully' };
  }

  async reactivateVendor(id: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.update({
      where: { id },
      data: { status: UserStatus.APPROVED },
    });
    return { message: 'Vendor reactivated successfully' };
  }

  async getVendorProfile(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        vendor: {
          include: {
            products: true,
          },
        },
      },
    });
    if (!user) throw new NotFoundException('Vendor not found');
    return user;
  }
}
