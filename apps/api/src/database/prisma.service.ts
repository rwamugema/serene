import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

@Injectable()
export class PrismaService implements OnModuleInit {
  private readonly _prisma: InstanceType<typeof PrismaClient>;

  constructor() {
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
    const adapter = new PrismaPg(pool);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    this._prisma = new (PrismaClient as any)({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this._prisma.$connect();
  }

  get user() {
    return this._prisma.user;
  }

  get vendor() {
    return this._prisma.vendor;
  }

  get service() {
    return this._prisma.service;
  }

  get product() {
    return this._prisma.product;
  }

  get funeralCase() {
    return this._prisma.funeralCase;
  }

  get funeralCaseItem() {
    return this._prisma.funeralCaseItem;
  }

  async $transaction<T>(
    fn: (tx: Omit<PrismaService, '$transaction'>) => Promise<T>,
  ): Promise<T> {
    return this._prisma.$transaction((tx: any) => fn(tx));
  }
}
