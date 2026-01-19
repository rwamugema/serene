import { Injectable } from '@nestjs/common';
import { Vendor } from '../database/entities/vendor.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class VendorService {
  constructor(
    @InjectRepository(Vendor) private vendorRepository: Repository<Vendor>,
  ) {}
  async create(createVendorDto: Partial<Vendor>) {
    const product = this.vendorRepository.create(createVendorDto);
    return this.vendorRepository.save(product);
  }
}
