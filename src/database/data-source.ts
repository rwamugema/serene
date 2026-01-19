import { DataSource } from 'typeorm';
import { User } from './entities/user.entity.js';
import { Product } from './entities/product.entity.js';
import { Service } from './entities/service.entity.js';
import { Vendor } from './entities/vendor.entity.js';
import * as dotenv from 'dotenv';

dotenv.config();

export const DataSourceOptions = new DataSource({
  type: 'postgres',
  // url: process.env.DATABASE_URL,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT ?? '') || 5432,
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  database: process.env.DB_NAME,
  synchronize: false,
  entities: [User, Product, Service, Vendor],
  migrations: ['dist/database/migrations/*{.ts,.js}'],
  ssl: {
    rejectUnauthorized: false,
  },
});
