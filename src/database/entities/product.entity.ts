import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import type { Service } from './service.entity.js';
import type { Vendor } from './vendor.entity.js';

export enum Status {
  AVAILABLE = 'AVAILABLE',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
  DISCONTINUED = 'DISCONTINUED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity()
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @ManyToOne('Service', (service: Service) => service.products)
  service: Service;

  @Column({ nullable: true })
  description?: string;

  @Column('decimal')
  price: number;

  @Column()
  type: string;

  @Column()
  imageUrl: string;

  @Column({ type: 'enum', enum: Status, default: Status.AVAILABLE })
  status: Status;

  @Column()
  requireMeasurement: boolean;

  @Column()
  allowCustomerRequest: boolean;

  @ManyToOne('Vendor', (vendor: Vendor) => vendor.products)
  vendor: Vendor;

  @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column('timestamp', {
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
