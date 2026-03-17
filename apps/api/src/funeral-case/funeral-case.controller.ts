import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  Query,
} from '@nestjs/common';
import { FuneralCaseService } from './funeral-case.service.js';
import { Public } from '../auth/decorators/decorator.js';
import { Roles } from '../auth/decorators/role.decorator.js';
import { Role, CaseStatus } from '../common/types.js';
import type { Request } from 'express';

@Controller('api/funeral-case')
export class FuneralCaseController {
  constructor(private readonly funeralCaseService: FuneralCaseService) {}

  // ── Public: guest checkout (no auth required) ──────────────────────────────
  @Public()
  @Post('guest')
  createGuest(
    @Body()
    body: {
      guestName: string;
      guestEmail: string;
      guestPhone?: string;
      deceasedName: string;
      dateOfPassing: string;
      funeralDate: string;
      funeralTime?: string;
      location: string;
      notes?: string;
      items: Array<{
        productId: string;
        selectedVariant?: string;
        measurements?: Record<string, string>;
        customRequest?: string;
      }>;
    },
  ) {
    return this.funeralCaseService.createGuest(body);
  }

  // ── Public: track by token ─────────────────────────────────────────────────
  @Public()
  @Get('track/:token')
  findByTrackingToken(@Param('token') token: string) {
    return this.funeralCaseService.findByTrackingToken(token);
  }

  // ── Authenticated customer routes ──────────────────────────────────────────
  @Roles([Role.CUSTOMER])
  @Post()
  create(
    @Req() req: Request,
    @Body()
    body: {
      deceasedName: string;
      dateOfPassing: string;
      funeralDate: string;
      funeralTime?: string;
      location: string;
      notes?: string;
    },
  ) {
    const user = req['user'] as { id: string };
    return this.funeralCaseService.create(user.id, body);
  }

  @Roles([Role.CUSTOMER])
  @Get()
  findMyCases(@Req() req: Request) {
    const user = req['user'] as { id: string };
    return this.funeralCaseService.findMyCases(user.id);
  }

  @Roles([Role.CUSTOMER])
  @Get(':id')
  findCaseById(@Req() req: Request, @Param('id') id: string) {
    const user = req['user'] as { id: string };
    return this.funeralCaseService.findCaseById(id, user.id);
  }

  @Roles([Role.CUSTOMER, Role.ADMIN])
  @Patch(':id/cancel')
  cancelCase(@Req() req: Request, @Param('id') id: string) {
    const user = req['user'] as { id: string; role: Role };
    return this.funeralCaseService.cancelCase(id, user.id, user.role);
  }

  @Roles([Role.CUSTOMER])
  @Post(':id/items')
  addItem(
    @Req() req: Request,
    @Param('id') id: string,
    @Body()
    body: {
      productId: string;
      selectedVariant?: string;
      measurements?: Record<string, string>;
      customRequest?: string;
    },
  ) {
    const user = req['user'] as { id: string };
    return this.funeralCaseService.addItem(id, user.id, body);
  }

  @Roles([Role.CUSTOMER])
  @Delete(':id/items/:itemId')
  removeItem(
    @Req() req: Request,
    @Param('id') id: string,
    @Param('itemId') itemId: string,
  ) {
    const user = req['user'] as { id: string };
    return this.funeralCaseService.removeItem(id, itemId, user.id);
  }

  // ── Admin routes ───────────────────────────────────────────────────────────
  @Roles([Role.ADMIN])
  @Get('admin')
  adminFindAll(
    @Query('status') status?: CaseStatus,
    @Query('vendorId') vendorId?: string,
    @Query('serviceId') serviceId?: string,
  ) {
    return this.funeralCaseService.adminFindAll({
      status,
      vendorId,
      serviceId,
    });
  }

  @Roles([Role.ADMIN])
  @Get('admin/:id')
  adminFindById(@Param('id') id: string) {
    return this.funeralCaseService.adminFindById(id);
  }
}
