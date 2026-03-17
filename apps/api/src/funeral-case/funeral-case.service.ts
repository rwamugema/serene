import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { MailerService } from '../mailer/mailer.service.js';
import { CaseStatus, Role } from '../common/types.js';

@Injectable()
export class FuneralCaseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailer: MailerService,
  ) {}

  // ── Authenticated customer create ──────────────────────────────────────────
  async create(
    customerId: string,
    body: {
      deceasedName: string;
      dateOfPassing: string;
      funeralDate: string;
      funeralTime?: string;
      location: string;
      notes?: string;
    },
  ) {
    return this.prisma.funeralCase.create({
      data: {
        customerId,
        deceasedName: body.deceasedName,
        dateOfPassing: new Date(body.dateOfPassing),
        funeralDate: new Date(body.funeralDate),
        funeralTime: body.funeralTime,
        location: body.location,
        notes: body.notes,
        status: CaseStatus.DRAFT,
      },
    });
  }

  // ── Guest create (no auth) — creates case + items in one go ───────────────
  async createGuest(body: {
    guestName: string;
    guestEmail: string;
    guestPhone?: string;
    deceasedName: string;
    dateOfPassing: string;
    funeralDate: string;
    funeralTime?: string;
    location: string;
    notes?: string;
    items: Array<{
      productId: string;
      selectedVariant?: string;
      measurements?: Record<string, string>;
      customRequest?: string;
    }>;
  }) {
    if (!body.items?.length) {
      throw new BadRequestException('At least one item is required');
    }

    // Validate all products upfront
    const products = await Promise.all(
      body.items.map((item) =>
        this.prisma.product.findUnique({ where: { id: item.productId } }),
      ),
    );

    for (let i = 0; i < body.items.length; i++) {
      const product = products[i];
      const item = body.items[i];
      if (!product) throw new NotFoundException(`Product not found: ${item.productId}`);
      if (product.status !== 'APPROVED') {
        throw new BadRequestException(`Product is not available: ${product.name}`);
      }
      if (product.hasVariants && !item.selectedVariant) {
        throw new BadRequestException(`A variant must be selected for: ${product.name}`);
      }
      if (product.requiresMeasurements && !item.measurements) {
        throw new BadRequestException(`Measurements required for: ${product.name}`);
      }
    }

    // Create case + items in a transaction
    const funeralCase = await this.prisma.$transaction(async (tx) => {
      const created = await tx.funeralCase.create({
        data: {
          guestName: body.guestName,
          guestEmail: body.guestEmail,
          guestPhone: body.guestPhone,
          deceasedName: body.deceasedName,
          dateOfPassing: new Date(body.dateOfPassing),
          funeralDate: new Date(body.funeralDate),
          funeralTime: body.funeralTime,
          location: body.location,
          notes: body.notes,
          status: CaseStatus.ACTIVE,
        },
      });

      await tx.funeralCaseItem.createMany({
        data: body.items.map((item, i) => ({
          funeralCaseId: created.id,
          productId: item.productId,
          vendorId: products[i]!.vendorId,
          selectedVariant: item.selectedVariant,
          measurements: item.measurements ?? undefined,
          customRequest: item.customRequest,
        })),
      });

      return created;
    });

    // Send tracking email (non-blocking — don't fail if email fails)
    this.mailer
      .sendTrackingLink({
        to: body.guestEmail,
        name: body.guestName,
        trackingToken: funeralCase.trackingToken,
        deceasedName: body.deceasedName,
      })
      .catch(() => {
        /* swallow email errors */
      });

    return {
      id: funeralCase.id,
      trackingToken: funeralCase.trackingToken,
      status: funeralCase.status,
      deceasedName: funeralCase.deceasedName,
    };
  }

  // ── Public tracking endpoint ───────────────────────────────────────────────
  async findByTrackingToken(token: string) {
    const funeralCase = await this.prisma.funeralCase.findUnique({
      where: { trackingToken: token },
      include: {
        items: {
          include: {
            product: {
              include: { service: true },
            },
            vendor: { select: { id: true, businessName: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!funeralCase) throw new NotFoundException('Tracking token not found');
    return funeralCase;
  }

  // ── Authenticated customer methods ─────────────────────────────────────────
  async findMyCases(customerId: string) {
    return this.prisma.funeralCase.findMany({
      where: { customerId },
      include: {
        items: {
          include: {
            product: { include: { service: true } },
            vendor: { select: { id: true, businessName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findCaseById(caseId: string, customerId: string) {
    const funeralCase = await this.prisma.funeralCase.findUnique({
      where: { id: caseId },
      include: {
        items: {
          include: {
            product: { include: { service: true } },
            vendor: { select: { id: true, businessName: true } },
          },
        },
      },
    });
    if (!funeralCase) throw new NotFoundException('Funeral case not found');
    if (funeralCase.customerId !== customerId)
      throw new ForbiddenException('Not your funeral case');
    return funeralCase;
  }

  async cancelCase(caseId: string, userId: string, userRole: Role) {
    const funeralCase = await this.prisma.funeralCase.findUnique({
      where: { id: caseId },
    });
    if (!funeralCase) throw new NotFoundException('Funeral case not found');

    if (userRole === Role.CUSTOMER && funeralCase.customerId !== userId) {
      throw new ForbiddenException('Not your funeral case');
    }

    if (funeralCase.status === CaseStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel a completed case');
    }

    return this.prisma.funeralCase.update({
      where: { id: caseId },
      data: { status: CaseStatus.CANCELLED },
    });
  }

  async addItem(
    caseId: string,
    customerId: string,
    body: {
      productId: string;
      selectedVariant?: string;
      measurements?: Record<string, string>;
      customRequest?: string;
    },
  ) {
    const funeralCase = await this.prisma.funeralCase.findUnique({
      where: { id: caseId },
    });
    if (!funeralCase) throw new NotFoundException('Funeral case not found');
    if (funeralCase.customerId !== customerId)
      throw new ForbiddenException('Not your funeral case');
    if (funeralCase.status === CaseStatus.CANCELLED) {
      throw new BadRequestException('Cannot add items to a cancelled case');
    }
    if (funeralCase.status === CaseStatus.COMPLETED) {
      throw new BadRequestException('Cannot add items to a completed case');
    }

    const product = await this.prisma.product.findUnique({
      where: { id: body.productId },
    });
    if (!product) throw new NotFoundException('Product not found');
    if (product.status !== 'APPROVED') {
      throw new BadRequestException('Product is not available');
    }
    if (product.hasVariants && !body.selectedVariant) {
      throw new BadRequestException('A variant must be selected for this product');
    }
    if (product.requiresMeasurements && !body.measurements) {
      throw new BadRequestException('Measurements are required for this product');
    }

    const item = await this.prisma.funeralCaseItem.create({
      data: {
        funeralCaseId: caseId,
        productId: body.productId,
        vendorId: product.vendorId,
        selectedVariant: body.selectedVariant,
        measurements: body.measurements ?? undefined,
        customRequest: body.customRequest,
      },
    });

    if (funeralCase.status === CaseStatus.DRAFT) {
      await this.prisma.funeralCase.update({
        where: { id: caseId },
        data: { status: CaseStatus.ACTIVE },
      });
    }

    return item;
  }

  async removeItem(caseId: string, itemId: string, customerId: string) {
    const funeralCase = await this.prisma.funeralCase.findUnique({
      where: { id: caseId },
    });
    if (!funeralCase) throw new NotFoundException('Funeral case not found');
    if (funeralCase.customerId !== customerId)
      throw new ForbiddenException('Not your funeral case');

    const item = await this.prisma.funeralCaseItem.findUnique({
      where: { id: itemId },
    });
    if (!item || item.funeralCaseId !== caseId)
      throw new NotFoundException('Item not found in this case');

    await this.prisma.funeralCaseItem.delete({ where: { id: itemId } });
    return { message: 'Item removed' };
  }

  // ── Admin methods ──────────────────────────────────────────────────────────
  async adminFindAll(filters: {
    status?: CaseStatus;
    vendorId?: string;
    serviceId?: string;
  }) {
    const where: {
      status?: CaseStatus;
      items?: { some: { vendorId: string } };
    } = {};
    if (filters.status) where.status = filters.status;
    if (filters.vendorId) {
      where.items = { some: { vendorId: filters.vendorId } };
    }
    return this.prisma.funeralCase.findMany({
      where,
      include: {
        customer: { select: { id: true, name: true, email: true } },
        items: {
          include: {
            product: { include: { service: true } },
            vendor: { select: { id: true, businessName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async adminFindById(caseId: string) {
    const funeralCase = await this.prisma.funeralCase.findUnique({
      where: { id: caseId },
      include: {
        customer: {
          select: { id: true, name: true, email: true, phone: true },
        },
        items: {
          include: {
            product: { include: { service: true } },
            vendor: { select: { id: true, businessName: true } },
          },
        },
      },
    });
    if (!funeralCase) throw new NotFoundException('Funeral case not found');
    return funeralCase;
  }
}
