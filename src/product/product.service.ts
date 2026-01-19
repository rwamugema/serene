import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Product, Status } from '../database/entities/product.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, User } from '../database/entities/user.entity.js';
import { Vendor } from '../database/entities/vendor.entity.js';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
    @InjectRepository(Vendor) private vendorRepository: Repository<Vendor>,
  ) {}

  async create(body: Partial<Product>): Promise<Product> {
    const product = this.productRepository.create(body);
    return this.productRepository.save(product);
  }

  async findAll(requestUser: User): Promise<Product[]> {
    if (requestUser.role === Role.CUSTOMER) {
      return this.productRepository.find({
        where: { status: Status.AVAILABLE },
      });
    }

    if (requestUser.role === Role.ADMIN) {
      return this.productRepository.find();
    }

    if (requestUser.role === Role.VENDOR) {
      const vendor = await this.vendorRepository.findOne({
        where: { user: { id: requestUser.id } },
      });
      if (!vendor) {
        throw new NotFoundException('Vendor not found for the user');
      }
      return this.productRepository.find({
        where: { vendor: { id: vendor.id } },
      });
    }
    return [];
  }

  async findById(id: string): Promise<Product> {
    if (!id) {
      throw new BadRequestException('Product ID is required');
    }
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['service', 'vendor'],
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async update(id: string, body: Partial<Product>): Promise<Product> {
    if (!id) {
      throw new BadRequestException('Product ID is required');
    }
    if (!body || Object.keys(body).length === 0) {
      throw new BadRequestException('Update data is required');
    }
    const result = await this.productRepository.update(id, body);
    if (result.affected === 0) {
      throw new NotFoundException('Product not found');
    }
    return this.findById(id);
  }

  async findByServiceId(id: string): Promise<Product[]> {
    if (!id) {
      throw new BadRequestException('Service ID is required');
    }
    return this.productRepository.find({
      where: {
        service: {
          id,
        },
      },
    });
  }
}
