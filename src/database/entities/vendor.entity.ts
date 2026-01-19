import {
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Entity,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Product } from './product.entity.js';
import { User } from './user.entity.js';

@Entity()
export class Vendor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, (user) => user.vendor, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column({ nullable: true })
  address: string;

  @Column()
  businessName: string;

  @OneToMany(() => Product, (product) => product.vendor)
  products: Product[];

  @Column('timestamp', { default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column('timestamp', {
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
