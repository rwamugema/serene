import { Controller, Get, Post, Body } from '@nestjs/common';

import { UserService } from './user.service.js';
import { Role, User } from '../database/entities/user.entity.js';
import { Roles } from '../auth/decorators/role.decorator.js';

@Controller('api/user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Roles([Role.ADMIN])
  @Post()
  async create(@Body() createUserDto: Partial<User>) {
    return await this.userService.create(createUserDto);
  }

  @Roles([Role.ADMIN])
  @Get()
  async findAll(): Promise<User[]> {
    return await this.userService.findAll();
  }
}
