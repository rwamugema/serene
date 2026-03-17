import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { Role, UserStatus } from '../common/types.js';
import { Public } from './decorators/decorator.js';

@Public()
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register/vendor')
  async registerVendor(
    @Body()
    body: {
      name: string;
      email: string;
      phone?: string;
      password: string;
    },
  ) {
    return this.authService.createUser({
      ...body,
      role: Role.VENDOR,
      status: UserStatus.PENDING,
    });
  }

  @Post('register/customer')
  async registerCustomer(
    @Body()
    body: {
      name: string;
      email: string;
      phone?: string;
      password: string;
    },
  ) {
    return this.authService.createUser({
      ...body,
      role: Role.CUSTOMER,
      status: UserStatus.ACTIVE,
    });
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.validateUser(body.email, body.password);
  }
}
