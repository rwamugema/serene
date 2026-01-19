import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { Role, Status, User } from '../database/entities/user.entity.js';
import { Public } from './decorators/decorator.js';

@Public()
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('register/vendor')
  async register(@Body() body: Partial<User>) {
    return this.authService.createUser({
      ...body,
      role: Role.VENDOR,
      status: Status.PENDING,
    });
  }

  @Post('register/customer')
  async registerCustomer(@Body() body: Partial<User>) {
    return this.authService.createUser({
      ...body,
      role: Role.CUSTOMER,
      status: Status.ACTIVE,
    });
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.validateUser(body.email, body.password);
  }
}
