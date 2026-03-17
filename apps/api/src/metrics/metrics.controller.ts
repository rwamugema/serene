import { Controller, Get, Req } from '@nestjs/common';
import { MetricsService } from './metrics.service.js';
import { Roles } from '../auth/decorators/role.decorator.js';
import { Role } from '../common/types.js';
import type { Request } from 'express';

@Controller('api/metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Roles([Role.ADMIN])
  @Get('admin')
  getAdminMetrics() {
    return this.metricsService.getAdminMetrics();
  }

  @Roles([Role.VENDOR])
  @Get('vendor')
  getVendorMetrics(@Req() req: Request) {
    const user = req['user'] as { id: string };
    return this.metricsService.getVendorMetrics(user.id);
  }
}
