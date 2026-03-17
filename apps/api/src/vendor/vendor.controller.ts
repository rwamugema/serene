import { Controller, Get, Patch, Body, Param, Req } from '@nestjs/common';
import { VendorService } from './vendor.service.js';
import { Roles } from '../auth/decorators/role.decorator.js';
import { Role, FulfilmentStatus } from '../common/types.js';
import type { Request } from 'express';

@Controller('api/vendor')
export class VendorController {
  constructor(private readonly vendorService: VendorService) {}

  @Roles([Role.VENDOR])
  @Patch('profile')
  async upsertProfile(
    @Req() req: Request,
    @Body()
    body: {
      businessName: string;
      address?: string;
      description?: string;
      serviceCategories?: string[];
    },
  ) {
    const user = req['user'] as { id: string };
    return this.vendorService.upsertProfile(user.id, body);
  }

  @Roles([Role.VENDOR])
  @Get('my')
  async getMyProfile(@Req() req: Request) {
    const user = req['user'] as { id: string };
    return this.vendorService.getMyProfile(user.id);
  }

  @Roles([Role.VENDOR])
  @Get('cases')
  async getVendorCases(@Req() req: Request) {
    const user = req['user'] as { id: string };
    return this.vendorService.getVendorCaseItems(user.id);
  }

  @Roles([Role.VENDOR])
  @Patch('cases/:itemId/accept')
  async acceptCaseItem(@Req() req: Request, @Param('itemId') itemId: string) {
    const user = req['user'] as { id: string };
    return this.vendorService.acceptCaseItem(user.id, itemId);
  }

  @Roles([Role.VENDOR])
  @Patch('cases/:itemId/reject')
  async rejectCaseItem(
    @Req() req: Request,
    @Param('itemId') itemId: string,
    @Body() body: { reason?: string },
  ) {
    const user = req['user'] as { id: string };
    return this.vendorService.rejectCaseItem(user.id, itemId, body.reason);
  }

  @Roles([Role.VENDOR])
  @Patch('cases/:itemId/status')
  async updateCaseItemStatus(
    @Req() req: Request,
    @Param('itemId') itemId: string,
    @Body() body: { status: FulfilmentStatus },
  ) {
    const user = req['user'] as { id: string };
    return this.vendorService.updateCaseItemStatus(
      user.id,
      itemId,
      body.status,
    );
  }
}
