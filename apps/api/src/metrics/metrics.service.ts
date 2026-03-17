import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { CaseStatus, FulfilmentStatus, ProductStatus, UserStatus } from '../common/types.js';

@Injectable()
export class MetricsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAdminMetrics() {
    const [totalUsers, pendingVendors, pendingProducts, activeCases] =
      await this.prisma.$transaction((tx: any) =>
        Promise.all([
          tx.user.count(),
          tx.user.count({ where: { role: 'VENDOR', status: UserStatus.PENDING } }),
          tx.product.count({ where: { status: ProductStatus.PENDING } }),
          tx.funeralCase.count({ where: { status: CaseStatus.ACTIVE } }),
        ]),
      );

    return { totalUsers, pendingVendors, pendingProducts, activeCases };
  }

  async getVendorMetrics(userId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) throw new NotFoundException('Vendor profile not found');

    const vendorId = vendor.id;

    const [totalProducts, pendingProducts, activeCases, deliveredItems, pendingItems] =
      await this.prisma.$transaction((tx: any) =>
        Promise.all([
          tx.product.count({ where: { vendorId } }),
          tx.product.count({ where: { vendorId, status: ProductStatus.PENDING } }),
          tx.funeralCaseItem.count({
            where: {
              vendorId,
              funeralCase: { status: CaseStatus.ACTIVE },
            },
          }),
          tx.funeralCaseItem.count({
            where: { vendorId, vendorStatus: FulfilmentStatus.DELIVERED },
          }),
          tx.funeralCaseItem.count({
            where: { vendorId, vendorStatus: FulfilmentStatus.PENDING },
          }),
        ]),
      );

    return { totalProducts, pendingProducts, activeCases, deliveredItems, pendingItems };
  }
}
