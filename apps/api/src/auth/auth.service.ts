import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role, UserStatus } from '../common/types.js';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../database/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async createUser(data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role?: Role;
    status?: UserStatus;
  }) {
    const alreadyExists = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (alreadyExists) {
      throw new ForbiddenException('User already exists');
    }
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone ?? 'UNKNOWN',
        password: hashedPassword,
        role: data.role ?? Role.CUSTOMER,
        status: data.status ?? UserStatus.ACTIVE,
      },
    });
    const { password: _password, ...result } = user;
    return result;
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; user: object }> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException('User not found');

    const isPasswordValid = await bcrypt.compare(password, user.password ?? '');
    if (!isPasswordValid) throw new ForbiddenException('Invalid credentials');

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload);
    const userInfo = { id: user.id, name: user.name, email: user.email, role: user.role };
    return { accessToken, user: userInfo };
  }
}
