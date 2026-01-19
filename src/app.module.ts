import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './database/database.module.js';
import { UserModule } from './user/user.module.js';
import { DataSourceOptions } from './database/data-source.js';
import { AuthModule } from './auth/auth.module.js';
import { ServiceModule } from './service/service.module.js';
import { ProductModule } from './product/product.module.js';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth/auth.guard.js';
import { RoleGuard } from './auth/role.guard.js';
import { VendorModule } from './vendor/vendor.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      ...DataSourceOptions.options,
    }),
    DatabaseModule,
    UserModule,
    AuthModule,
    ServiceModule,
    ProductModule,
    VendorModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RoleGuard,
    },
  ],
})
export class AppModule {}
