import { Reflector } from '@nestjs/core';
import { Role } from '../../common/types.js';

export const Roles = Reflector.createDecorator<Role[]>();
