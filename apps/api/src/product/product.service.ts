import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { Role, ProductStatus } from '../common/types.js';

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    body: {
      serviceId: string;
      name: string;
      description?: string;
      price?: number;
      imageUrls?: string[];
      hasVariants?: boolean;
      variants?: string[];
      requiresMeasurements?: boolean;
      measurementLabels?: string[];
      allowCustomRequests?: boolean;
    },
    userId: string,
  ) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor)
      throw new NotFoundException(
        'Vendor profile not found. Set up your profile first.',
      );

    const serviceId = body.serviceId;
    if (!serviceId) throw new BadRequestException('serviceId is required');

    return this.prisma.product.create({
      data: {
        vendorId: vendor.id,
        serviceId,
        name: body.name,
        description: body.description,
        price: body.price ?? null,
        imageUrls: body.imageUrls ?? [],
        hasVariants: body.hasVariants ?? false,
        variants: body.variants ?? [],
        requiresMeasurements: body.requiresMeasurements ?? false,
        measurementLabels: body.measurementLabels ?? [],
        allowCustomRequests: body.allowCustomRequests ?? false,
        status: ProductStatus.PENDING,
      },
    });
  }

  async findAll(requestUser: { id: string; role: Role }) {
    if (requestUser.role === Role.CUSTOMER) {
      return this.prisma.product.findMany({
        where: { status: ProductStatus.APPROVED },
        include: { service: true },
      });
    }
    if (requestUser.role === Role.ADMIN) {
      return this.prisma.product.findMany({
        include: { service: true, vendor: true },
      });
    }
    if (requestUser.role === Role.VENDOR) {
      const vendor = await this.prisma.vendor.findUnique({
        where: { userId: requestUser.id },
      });
      if (!vendor) throw new NotFoundException('Vendor profile not found');
      return this.prisma.product.findMany({
        where: { vendorId: vendor.id },
        include: { service: true },
      });
    }
    return [];
  }

  async findById(user: { id: string; role: Role }, id: string) {
    if (user.role === Role.VENDOR) {
      const vendor = await this.prisma.vendor.findUnique({
        where: { userId: user.id },
      });
      if (!vendor) throw new NotFoundException('Vendor not found');
      const product = await this.prisma.product.findFirst({
        where: { id, vendorId: vendor.id },
        include: { service: true },
      });
      if (!product) throw new NotFoundException('Product not found');
      return product;
    }
    if (user.role === Role.ADMIN) {
      const product = await this.prisma.product.findUnique({
        where: { id },
        include: { service: true, vendor: true },
      });
      if (!product) throw new NotFoundException('Product not found');
      return product;
    }
    // CUSTOMER
    const product = await this.prisma.product.findFirst({
      where: { id, status: ProductStatus.APPROVED },
      include: { service: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, body: Record<string, any>, userId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) throw new NotFoundException('Vendor profile not found');

    const product = await this.prisma.product.findFirst({
      where: { id, vendorId: vendor.id },
    });
    if (!product) throw new NotFoundException('Product not found');

    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      'name',
      'description',
      'price',
      'imageUrls',
      'hasVariants',
      'variants',
      'requiresMeasurements',
      'measurementLabels',
      'allowCustomRequests',
      'serviceId',
    ];
    for (const field of allowedFields) {
      if (field in body && body[field] !== undefined) {
        updateData[field] = body[field] as unknown;
      }
    }

    // Revert to PENDING if was APPROVED
    if (product.status === ProductStatus.APPROVED) {
      updateData.status = ProductStatus.PENDING;
      updateData.rejectionReason = null;
    }

    return this.prisma.product.update({
      where: { id },
      data: updateData as Record<string, any>,
    });
  }

  async disableProduct(id: string, userId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) throw new NotFoundException('Vendor profile not found');
    const product = await this.prisma.product.findFirst({
      where: { id, vendorId: vendor.id },
    });
    if (!product) throw new NotFoundException('Product not found');
    return this.prisma.product.update({
      where: { id },
      data: { status: ProductStatus.DEACTIVATED },
    });
  }

  async enableProduct(id: string, userId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { userId } });
    if (!vendor) throw new NotFoundException('Vendor profile not found');
    const product = await this.prisma.product.findFirst({
      where: { id, vendorId: vendor.id },
    });
    if (!product) throw new NotFoundException('Product not found');
    return this.prisma.product.update({
      where: { id },
      data: { status: ProductStatus.PENDING },
    });
  }

  async findByServiceId(serviceId: string) {
    if (!serviceId) throw new BadRequestException('Service ID is required');
    return this.prisma.product.findMany({
      where: { serviceId, status: ProductStatus.APPROVED },
      include: { service: true },
    });
  }

  async publicFindAll() {
    return this.prisma.product.findMany({
      where: { status: ProductStatus.APPROVED },
      include: {
        service: true,
        vendor: { include: { user: { select: { name: true } } } },
      },
    });
  }

  async findByIdPublic(id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, status: ProductStatus.APPROVED },
      include: {
        service: true,
        vendor: { include: { user: { select: { name: true } } } },
      },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  // Admin moderation
  async findPendingProducts() {
    return this.prisma.product.findMany({
      where: { status: ProductStatus.PENDING },
      include: {
        vendor: { include: { user: { select: { name: true, email: true } } } },
        service: true,
      },
    });
  }

  async approveProduct(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    return this.prisma.product.update({
      where: { id },
      data: { status: ProductStatus.APPROVED, rejectionReason: null },
    });
  }

  async rejectProduct(id: string, reason: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    if (!reason) throw new BadRequestException('Rejection reason is required');
    return this.prisma.product.update({
      where: { id },
      data: { status: ProductStatus.REJECTED, rejectionReason: reason },
    });
  }

  async deactivateProduct(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    return this.prisma.product.update({
      where: { id },
      data: { status: ProductStatus.DEACTIVATED },
    });
  }
}
