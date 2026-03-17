import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { FulfilmentStatus } from '../common/types.js';

@Injectable()
export class VendorService {
  constructor(private readonly prisma: PrismaService) {}

  async upsertProfile(
    userId: string,
    data: {
      businessName: string;
      address?: string;
      description?: string;
      serviceCategories?: string[];
    },
  ) {
    return this.prisma.vendor.upsert({
      where: { userId },
      update: {
        businessName: data.businessName,
        address: data.address,
        description: data.description,
        serviceCategories: data.serviceCategories ?? [],
      },
      create: {
        userId,
        businessName: data.businessName,
        address: data.address,
        description: data.description,
        serviceCategories: data.serviceCategories ?? [],
      },
    });
  }

  async getMyProfile(userId: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { userId },
      include: { products: true },
    });
    if (!vendor) throw new NotFoundException('Vendor profile not found');
    return vendor;
  }

  async getVendorCaseItems(userId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) throw new NotFoundException('Vendor profile not found');

    return this.prisma.funeralCaseItem.findMany({
      where: { vendorId: vendor.id },
      include: {
        product: true,
        funeralCase: {
          select: {
            id: true,
            deceasedName: true,
            funeralDate: true,
            location: true,
            status: true,
            customer: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });
  }

  async acceptCaseItem(userId: string, itemId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) throw new NotFoundException('Vendor profile not found');

    const item = await this.prisma.funeralCaseItem.findUnique({
      where: { id: itemId },
    });
    if (!item) throw new NotFoundException('Case item not found');
    if (item.vendorId !== vendor.id)
      throw new ForbiddenException('Not your case item');
    if (item.vendorStatus !== FulfilmentStatus.PENDING) {
      throw new BadRequestException('Item is not in PENDING status');
    }

    return this.prisma.funeralCaseItem.update({
      where: { id: itemId },
      data: { vendorStatus: FulfilmentStatus.ACCEPTED },
    });
  }

  async rejectCaseItem(userId: string, itemId: string, reason?: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) throw new NotFoundException('Vendor profile not found');

    const item = await this.prisma.funeralCaseItem.findUnique({
      where: { id: itemId },
    });
    if (!item) throw new NotFoundException('Case item not found');
    if (item.vendorId !== vendor.id)
      throw new ForbiddenException('Not your case item');
    if (item.vendorStatus !== FulfilmentStatus.PENDING) {
      throw new BadRequestException('Item is not in PENDING status');
    }

    return this.prisma.funeralCaseItem.update({
      where: { id: itemId },
      data: {
        vendorStatus: FulfilmentStatus.REJECTED,
        rejectionReason: reason,
      },
    });
  }

  async updateCaseItemStatus(
    userId: string,
    itemId: string,
    status: FulfilmentStatus,
  ) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) throw new NotFoundException('Vendor profile not found');

    const item = await this.prisma.funeralCaseItem.findUnique({
      where: { id: itemId },
    });
    if (!item) throw new NotFoundException('Case item not found');
    if (item.vendorId !== vendor.id)
      throw new ForbiddenException('Not your case item');

    const validTransitions: Record<string, FulfilmentStatus[]> = {
      ACCEPTED: [FulfilmentStatus.IN_PROGRESS],
      IN_PROGRESS: [FulfilmentStatus.READY],
      READY: [FulfilmentStatus.DELIVERED],
    };

    const allowed = validTransitions[item.vendorStatus] ?? [];
    if (!allowed.includes(status)) {
      throw new BadRequestException(
        `Cannot transition from ${item.vendorStatus} to ${status}`,
      );
    }

    const updated = await this.prisma.funeralCaseItem.update({
      where: { id: itemId },
      data: { vendorStatus: status },
    });

    // Check if all items in the funeral case are DELIVERED → complete the case
    if (status === FulfilmentStatus.DELIVERED) {
      const allItems = await this.prisma.funeralCaseItem.findMany({
        where: { funeralCaseId: item.funeralCaseId },
      });
      const allDelivered = allItems.every(
        (i) => i.vendorStatus === FulfilmentStatus.DELIVERED,
      );
      if (allDelivered) {
        await this.prisma.funeralCase.update({
          where: { id: item.funeralCaseId },
          data: { status: 'COMPLETED' },
        });
      }
    }

    return updated;
  }
}
