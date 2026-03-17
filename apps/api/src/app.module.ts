import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/database.module.js';
import { UserModule } from './user/user.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ServiceModule } from './service/service.module.js';
import { ProductModule } from './product/product.module.js';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth/auth.guard.js';
import { RoleGuard } from './auth/role.guard.js';
import { VendorModule } from './vendor/vendor.module.js';
import { FuneralCaseModule } from './funeral-case/funeral-case.module.js';
import { MetricsModule } from './metrics/metrics.module.js';
import { UploadModule } from './upload/upload.module.js';
import { MailerModule } from './mailer/mailer.module.js';

@Module({
  imports: [
    DatabaseModule,
    MailerModule,
    UserModule,
    AuthModule,
    ServiceModule,
    ProductModule,
    VendorModule,
    FuneralCaseModule,
    MetricsModule,
    UploadModule,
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
