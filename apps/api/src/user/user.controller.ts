import { Controller, Get, Patch, Param, Body } from '@nestjs/common';
import { UserService } from './user.service.js';
import { Roles } from '../auth/decorators/role.decorator.js';
import { Role } from '../common/types.js';

@Controller('api/user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Roles([Role.ADMIN])
  @Get()
  async findAll() {
    return this.userService.findAll();
  }

  @Roles([Role.ADMIN])
  @Get('vendors/pending')
  async findPendingVendors() {
    return this.userService.findPendingVendors();
  }

  @Roles([Role.ADMIN])
  @Get('vendor/:id')
  async getVendorProfile(@Param('id') id: string) {
    return this.userService.getVendorProfile(id);
  }

  @Roles([Role.ADMIN])
  @Patch('vendor/approve/:id')
  async approveVendor(@Param('id') id: string) {
    return this.userService.approveVendor(id);
  }

  @Roles([Role.ADMIN])
  @Patch('vendor/reject/:id')
  async rejectVendor(
    @Param('id') id: string,
    @Body() body: { reason?: string },
  ) {
    return this.userService.rejectVendor(id, body.reason);
  }

  @Roles([Role.ADMIN])
  @Patch('vendor/suspend/:id')
  async suspendVendor(@Param('id') id: string) {
    return this.userService.suspendVendor(id);
  }

  @Roles([Role.ADMIN])
  @Patch('vendor/reactivate/:id')
  async reactivateVendor(@Param('id') id: string) {
    return this.userService.reactivateVendor(id);
  }
}
